import { useState } from 'react';
import { SITE_URL, store } from '../data/store';
import { LogoImage } from '../components/Logo';
import { errMsg } from './ui';

/** Correo del administrador: el panel solo pide la contraseña. */
const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined) || 'glampingpaihuen@gmail.com';
import { InstallButton } from './InstallButton';

export function LoginPage({ onLogin }: { onLogin: (user: string) => void }) {
  const demo = store.mode === 'demo';
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [otherEmail, setOtherEmail] = useState(false);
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
        {!demo && otherEmail && (
          <label className="a-field">
            <span className="a-label">Correo</span>
            <input className="a-input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        )}
        <label className="a-field">
          <span className="a-label">Contraseña</span>
          <input className="a-input" type="password" autoFocus autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {demo && <p className="a-hint">Modo demostración (sin Supabase).</p>}
        {error && <p className="a-error">{error}</p>}
        {!demo && !otherEmail && error && (
          <button type="button" className="a-login-other" onClick={() => { setOtherEmail(true); setEmail(''); }}>Entrar con otro correo</button>
        )}
        <button className="a-btn a-btn--primary a-btn--block" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <InstallButton variant="login" />
        <a href={SITE_URL} className="a-login-back">Ver la página web →</a>
      </form>
    </div>
  );
}
