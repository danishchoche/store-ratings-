import { useState } from 'react';
import { request } from '../api/request.js';
import { passwordHint, profileError, validPassword } from './forms.js';

export function Signup({ onSignup }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = {
      name: fields.get('name').trim(),
      email: fields.get('email').trim(),
      address: fields.get('address').trim(),
      password: fields.get('password'),
    };
    const invalid = profileError(body) || (!validPassword(body.password) ? passwordHint : '');
    if (invalid) {
      setError(invalid);
      return;
    }

    setError('');
    setBusy(true);
    try {
      await request('/auth/signup', { method: 'POST', body });
      onSignup();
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
        <h1>Create an account</h1>
        {error && <p className="error" role="alert">{error}</p>}
        <form className="form-stack" onSubmit={submit}>
          <label>Full name<input name="name" autoComplete="name" required aria-describedby="signup-name-help" />
            <small id="signup-name-help">20–60 characters</small>
          </label>
          <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>Address<textarea name="address" autoComplete="street-address" rows="2" required aria-describedby="signup-address-help" />
            <small id="signup-address-help">Up to 400 characters</small>
          </label>
          <label>Password<input name="password" type="password" autoComplete="new-password" required aria-describedby="signup-password-help" />
            <small id="signup-password-help">{passwordHint}</small>
          </label>
          <button className="primary" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already registered? <a href="#signin">Sign in</a></p>
      </section>
    </main>
  );
}
