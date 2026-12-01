export function Resource({ result, label, onRetry, children }) {
  if (result.loading) return <p className="feedback" role="status">Loading {label}…</p>;
  if (result.error) {
    return <div className="feedback">
      <p className="error" role="alert">{result.error}</p>
      <button className="secondary" onClick={onRetry}>Retry</button>
    </div>;
  }
  return result.data ? children(result.data) : null;
}
