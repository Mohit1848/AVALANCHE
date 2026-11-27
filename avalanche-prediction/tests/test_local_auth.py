from fastapi.testclient import TestClient
from api.main import app
from api.routes import auth


def test_signup_login_session_and_logout(tmp_path, monkeypatch):
    monkeypatch.setattr(auth, 'DB_PATH', tmp_path / 'accounts.db')
    client = TestClient(app)
    credentials = {'email': 'person@example.com', 'password': 'long-password'}
    assert client.get('/auth/session').status_code == 401
    response = client.post('/auth/signup', json=credentials)
    assert response.status_code == 201
    assert 'HttpOnly' in response.headers['set-cookie']
    assert client.get('/auth/session').json()['email'] == credentials['email']
    assert client.post('/auth/signup', json=credentials).status_code == 409
    assert client.post('/auth/logout').status_code == 200
    assert client.get('/auth/session').status_code == 401
    assert client.post('/auth/login', json={**credentials, 'password': 'wrong-password'}).status_code == 401
    assert client.post('/auth/login', json=credentials).status_code == 200
    with auth.connect() as db:
        stored = db.execute('SELECT password_hash FROM users').fetchone()[0]
    assert b'long-password' not in stored
