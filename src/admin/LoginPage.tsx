import { useState } from 'react';
import { SITE_URL, store } from '../data/store';
import { LogoImage } from '../components/Logo';
import { errMsg } from './ui';
import { InstallButton } from './InstallButton';

export function LoginPage({ onLogin }: { onLogin: (user: string) => void }) {
  const demo = store.mode === 'demo';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await store.signIn(email.trim(), password);
      onLogin((await store.getUser()) ?? email);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="a-login">
      <form className="a-login-card" onSubmit={submit}>
        <LogoImage light height={96} />
        <h1 className="sr-only">Hotel Rosalinda</h1>
        <p className="a-login-sub">Panel de administración</p>
        {!demo && (
          <label className="a-field">
            <span className="a-label">Correo</span>
            <input className="a-input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        )}
        <label className="a-field">
          <span className="a-label">Contraseña</span>
          <input className="a-input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {demo && <p className="a-hint">Modo demostración (sin Supabase).</p>}
        {error && <p className="a-error">{error}</p>}
        <button className="a-btn a-btn--primary a-btn--block" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <InstallButton variant="login" />
        <a href={SITE_URL} className="a-login-back">Ver la página web →</a>
      </form>
    </div>
  );
}
