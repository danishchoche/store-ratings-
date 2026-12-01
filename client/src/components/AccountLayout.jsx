export function AccountLayout({ home, homeLabel, navigationLabel, onProfile, error, signingOut, onLogout, children }) {
  return (
    <>
      <header className="user-header">
        <div className="user-header-inner">
          <a href={home} className="brand"><span className="brand-mark" aria-hidden="true">★</span>Store Ratings</a>
          <nav aria-label={navigationLabel}>
            <a href={home} aria-current={onProfile ? undefined : 'page'}>{homeLabel}</a>
            <a href="#profile" aria-current={onProfile ? 'page' : undefined}>Profile</a>
          </nav>
          <button className="secondary" onClick={onLogout} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
        </div>
      </header>
      <main className="user-workspace">
        <header className="page-heading"><h1>{onProfile ? 'Profile' : homeLabel}</h1></header>
        {error && <p className="error" role="alert">{error}</p>}
        {children}
      </main>
    </>
  );
}
