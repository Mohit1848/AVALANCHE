"""Local prototype accounts and opaque, server-side sessions."""
import hashlib
import hmac
import re
import secrets
import sqlite3
import time
from pathlib import Path
from fastapi import APIRouter, Cookie, HTTPException, Response
from pydantic import BaseModel, Field

router = APIRouter(prefix='/auth', tags=['Authentication'])
DB_PATH = Path(__file__).resolve().parents[2] / 'data' / 'accounts.db'
COOKIE = 'avalanche_session'
SESSION_SECONDS = 7 * 24 * 60 * 60


def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.execute('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt BLOB NOT NULL, password_hash BLOB NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)')
    return db


class Credentials(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=128)


def normalize_email(email):
    email = email.strip().lower()
    if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', email):
        raise HTTPException(422, 'Enter a valid email address.')
    return email


def password_hash(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1, dklen=32)


def begin_session(db, user_id, response):
    token = secrets.token_urlsafe(32)
    db.execute('DELETE FROM sessions WHERE expires < ?', (int(time.time()),))
    db.execute('INSERT INTO sessions VALUES (?, ?, ?)', (hashlib.sha256(token.encode()).hexdigest(), user_id, int(time.time()) + SESSION_SECONDS))
    db.commit()
    response.set_cookie(COOKIE, token, httponly=True, samesite='lax', max_age=SESSION_SECONDS, path='/')


@router.post('/signup', status_code=201)
def signup(credentials: Credentials, response: Response):
    email = normalize_email(credentials.email)
    salt = secrets.token_bytes(16)
    with connect() as db:
        try:
            cursor = db.execute('INSERT INTO users (email, salt, password_hash) VALUES (?, ?, ?)', (email, salt, password_hash(credentials.password, salt)))
        except sqlite3.IntegrityError:
            raise HTTPException(409, 'An account with this email already exists.') from None
        begin_session(db, cursor.lastrowid, response)
    return {'email': email}


@router.post('/login')
def login(credentials: Credentials, response: Response):
    email = normalize_email(credentials.email)
    with connect() as db:
        user = db.execute('SELECT id, salt, password_hash FROM users WHERE email = ?', (email,)).fetchone()
        salt = user[1] if user else bytes(16)
        computed = password_hash(credentials.password, salt)
        if not user or not hmac.compare_digest(computed, user[2]):
            raise HTTPException(401, 'Invalid email or password.')
        begin_session(db, user[0], response)
    return {'email': email}


@router.get('/session')
def session(avalanche_session: str | None = Cookie(default=None)):
    if not avalanche_session:
        raise HTTPException(401, 'Not signed in.')
    digest = hashlib.sha256(avalanche_session.encode()).hexdigest()
    with connect() as db:
        user = db.execute('SELECT users.email FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires > ?', (digest, int(time.time()))).fetchone()
    if not user:
        raise HTTPException(401, 'Session expired.')
    return {'email': user[0]}


@router.post('/logout')
def logout(response: Response, avalanche_session: str | None = Cookie(default=None)):
    if avalanche_session:
        with connect() as db:
            db.execute('DELETE FROM sessions WHERE token_hash = ?', (hashlib.sha256(avalanche_session.encode()).hexdigest(),))
    response.delete_cookie(COOKIE, path='/', samesite='lax')
    return {'ok': True}
