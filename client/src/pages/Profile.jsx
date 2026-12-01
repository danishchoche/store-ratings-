import { useState } from 'react';
import { AccountDetails } from '../components/AccountDetails.jsx';
import { passwordHint, validPassword } from '../components/forms.js';

export function Profile({ api, user, onPasswordChange }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const currentPassword = fields.get('currentPassword');
    const newPassword = fields.get('newPassword');
    if (!currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (!validPassword(newPassword)) {
      setError(passwordHint);
      return;
    }
    if (newPassword !== fields.get('confirmPassword')) {
      setError('New passwords must match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api('/auth/password', { method: 'PATCH', body: { currentPassword, newPassword } });
      onPasswordChange();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profile-grid">
      <section className="panel editor">
        <h2>Account information</h2>
        <AccountDetails user={user} />
      </section>
      <section className="panel editor">
        <h2>Change password</h2>
        {error && <p className="error" role="alert">{error}</p>}
        <form className="form-stack" onSubmit={submit}>
          <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
          <label>New password<input name="newPassword" type="password" autoComplete="new-password" required aria-describedby="new-password-help" />
            <small id="new-password-help">{passwordHint}</small>
          </label>
          <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" required /></label>
          <div><button className="primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></div>
        </form>
      </section>
    </div>
  );
}
