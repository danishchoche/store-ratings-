import { useState } from 'react';
import { passwordHint, profileError, roles, validPassword } from './forms.js';

export function RecordForm({ kind, owners = [], onSave, onCancel }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isStore = kind === 'store';

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim();
    const email = fields.get('email').trim();
    const address = fields.get('address').trim();
    const password = fields.get('password');
    const role = kind === 'owner' ? 'owner' : fields.get('role');
    const owner = fields.get('ownerId');
    const invalidProfile = profileError({ name, email, address });
    if (invalidProfile) {
      setError(invalidProfile);
      return;
    }
    if (!isStore && !validPassword(password)) {
      setError(passwordHint);
      return;
    }
    if (owner && !owners.some(({ id }) => id === Number(owner))) {
      setError('Choose an available store owner.');
      return;
    }

    setBusy(true);
    setError('');
    const payload = { name, email, address };
    if (isStore && owner) payload.ownerId = Number(owner);
    if (!isStore) Object.assign(payload, { role, password });
    try {
      await onSave(payload);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel editor">
      <h2>{isStore ? 'Add store' : kind === 'owner' ? 'Create Store Owner account' : 'Add user'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={submit} className="form-grid">
        <label>{isStore ? 'Store name' : 'Full name'}<input name="name" required autoFocus aria-describedby="name-help" />
          <small id="name-help">20–60 characters</small>
        </label>
        <label>Email<input name="email" type="email" maxLength={254} required /></label>
        <label className="wide">Address<textarea name="address" rows="2" required aria-describedby="address-help" />
          <small id="address-help">Up to 400 characters</small>
        </label>
        {kind === 'user' && <label>Role<select name="role" defaultValue="user">
          {Object.entries(roles).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label>}
        {!isStore && <label>Password<input name="password" type="password" autoComplete="new-password" required aria-describedby="password-help" />
          <small id="password-help">{passwordHint}</small>
        </label>}
        {isStore && <label>Store Owner<select name="ownerId" defaultValue="">
          <option value="">Unassigned</option>
          {owners.map((item) => <option value={item.id} key={item.id}>{item.name} ({item.email})</option>)}
        </select></label>}
        <div className="actions wide">
          <button className="primary" disabled={busy}>{busy ? 'Saving…' : isStore ? 'Save store' : 'Create account'}</button>
          <button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
