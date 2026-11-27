import { useEffect, useState, type FormEvent } from 'react';
import { Mountain, ArrowRight, Eye, EyeOff } from 'lucide-react';
import App from '../../App';
import './welcome.css';

const apiBase = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:8001`;

export function WelcomeGate() {
  const [stage, setStage] = useState<'intro' | 'auth' | 'checking' | 'dashboard'>('intro');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (stage !== 'checking') return;
    const controller = new AbortController();
    fetch(`${apiBase}/auth/session`, { credentials: 'include', signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(() => setStage('dashboard'))
      .catch(() => { if (!controller.signal.aborted) setStage('auth'); });
    return () => controller.abort();
  }, [stage]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(''); setBusy(true);
    try {
      const response = await fetch(`${apiBase}/auth/${mode}`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data.detail === 'string' ? data.detail : 'Please check your details and try again.');
      }
      setPassword(''); setStage('dashboard');
    } catch (err) { setError(err instanceof TypeError ? 'Cannot reach the server. Please start the backend and try again.' : (err as Error).message); }
    finally { setBusy(false); }
  }

  async function logout() {
    try { const response = await fetch(`${apiBase}/auth/logout`, { method: 'POST', credentials: 'include' }); if (!response.ok) throw new Error(); }
    catch { setError('Could not sign out. Please check your connection.'); return; }
    setEmail(''); setStage('auth');
  }

  if (stage === 'dashboard') return <App onSignOut={logout} />;
  if (stage === 'intro') return <main className="intro-screen">
    <video className="intro-video" autoPlay muted playsInline onEnded={() => setStage('checking')} onError={() => setStage('checking')} aria-label="Mountain Risk Intelligence introduction">
      <source src="/intro.mp4" type="video/mp4" />
    </video>
    <button className="skip-intro" type="button" onClick={() => setStage('checking')}>Skip intro <ArrowRight size={16} /></button>
  </main>;
  if (stage === 'checking') return <main className="welcome-screen"><p className="welcome-loading" role="status">Preparing your dashboard…</p></main>;
  return <main className="welcome-screen">
    <section className="welcome-card" aria-labelledby="welcome-title">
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
        <input id="auth-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required maxLength={254} />
        <label htmlFor="auth-password">Password</label>
        <div className="password-field"><input id="auth-password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-note">Local prototype account · Research decision support</p>
    </section>
  </main>;
}
