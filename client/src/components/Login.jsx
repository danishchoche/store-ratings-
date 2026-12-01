import { useState } from 'react';
import { request } from '../api/request.js';
import { validEmail } from './forms.js';

export function Login({ onLogin, notice }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = form.get('email').trim();
    const password = form.get('password');
    if (!validEmail(email) || !password) {
      setError('Enter a valid email address and your password.');
      return;
    }

    setError('');
    setBusy(true);
    try {
      const session = await request('/auth/login', { method: 'POST', body: { email, password } });
      await onLogin(session);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-screen">
      <section className="login-card">
        <div className="brand"><span className="brand-mark" aria-hidden="true">★</span><span>Store Ratings</span></div>
        <h1>Sign in</h1>
        {notice && <p className="notice" role="status">{notice}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <form className="form-stack" onSubmit={submit}>
          <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">New here? <a href="#signup">Create an account</a></p>
      </section>
    </main>
  );
}
