import { useState } from 'react';
import { formatRating } from './forms.js';

const scores = [1, 2, 3, 4, 5];

export function StoreRatingCard({ store, onSave }) {
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const score = draft ?? store.myRating ?? 0;

  async function submit(event) {
    event.preventDefault();
    if (!scores.includes(score)) {
      setError('Select a rating from 1 to 5 stars.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave(store, score);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="panel store-card">
      <h2>{store.name}</h2>
      <p className="store-address">{store.address}</p>
      <dl className="store-ratings">
        <div><dt>Overall rating</dt><dd>{formatRating(store.averageRating)}</dd></div>
        <div><dt>Your rating</dt><dd>{store.myRating == null ? 'Not rated' : store.myRating + ' / 5'}</dd></div>
      </dl>
      <form className="rating-form" onSubmit={submit}>
        <fieldset disabled={busy}>
          <legend>{store.myRating == null ? 'Rate this store' : 'Change your rating'}</legend>
          <div className="stars">
            {scores.map((value) => (
              <label key={value}>
                <input className="star-input" type="radio" name={'score-' + store.id} value={value}
                  aria-label={value === 1 ? '1 star' : value + ' stars'}
                  checked={score === value} onChange={() => { setDraft(value); setError(''); }} />
                <span className={score >= value ? 'filled' : ''} aria-hidden="true">{score >= value ? '★' : '☆'}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="error rating-error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : store.myRating == null ? 'Submit rating' : 'Update rating'}</button>
      </form>
    </article>
  );
}
