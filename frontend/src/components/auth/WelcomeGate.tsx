import { useEffect, useState, type FormEvent } from 'react';
import { Mountain, ArrowRight, Eye, EyeOff, X } from 'lucide-react';
import App from '../../App';
import './welcome.css';

const apiBase = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:8001`;

export function WelcomeGate() {
  const [isOpen, setIsOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBase}/auth/session`, { credentials: 'include', signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(() => setSignedIn(true))
      .catch(() => { if (!controller.signal.aborted) setSignedIn(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(''); setBusy(true);
    try {
      const response = await fetch(`${apiBase}/auth/${mode}`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data.detail === 'string' ? data.detail : 'Please check your details and try again.');
      }
      setPassword(''); setSignedIn(true); setIsOpen(false);
    } catch (err) { setError(err instanceof TypeError ? 'Cannot reach the server. Please start the backend and try again.' : (err as Error).message); }
    finally { setBusy(false); }
  }

  async function logout() {
    try { const response = await fetch(`${apiBase}/auth/logout`, { method: 'POST', credentials: 'include' }); if (!response.ok) throw new Error(); }
    catch { setError('Could not sign out. Please check your connection.'); setIsOpen(true); return; }
    setEmail(''); setSignedIn(false);
  }

  return <>
    <App onSignIn={signedIn ? undefined : () => { setError(''); setIsOpen(true); }} onSignOut={signedIn ? logout : undefined} />
    {isOpen && <div className="auth-overlay" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
    <section className="welcome-card">
      <button type="button" className="auth-close" aria-label="Close sign in" onClick={() => { setIsOpen(false); setPassword(''); }}><X size={20} /></button>
      <div className="welcome-mark"><Mountain size={25} /></div>
      <p className="welcome-eyebrow">MOUNTAIN RISK INTELLIGENCE</p>
      <h1 id="welcome-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      <p className="welcome-copy">{mode === 'login' ? 'Sign in to explore mountain conditions and risk insights.' : 'Get started with your mountain risk dashboard.'}</p>
      <div className="auth-tabs" role="group" aria-label="Account options">
        <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
        <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); }}>Sign up</button>
      </div>
      <form onSubmit={submit}>
        <label htmlFor="auth-email">Email address</label>
        <input id="auth-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required maxLength={254} autoFocus />
        <label htmlFor="auth-password">Password</label>
        <div className="password-field"><input id="auth-password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-note">Local prototype account · Research decision support</p>
    </section>
  </div>}
  </>;
}
