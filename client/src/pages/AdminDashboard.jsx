import { Overview } from './Overview.jsx';
import { Users } from './Users.jsx';
import { Stores } from './Stores.jsx';
import { Profile } from './Profile.jsx';

const sections = {
  overview: { title: 'Overview', icon: '▦', description: 'Platform activity at a glance.' },
  users: { title: 'Users', icon: '♙', description: 'Manage accounts and access roles.' },
  stores: { title: 'Stores', icon: '▤', description: 'Manage store listings and owner assignments.' },
  profile: { title: 'Profile', icon: '◉', description: 'View your account and update your password.' },
};

export function AdminDashboard({ account, api, route, error, signingOut, onLogout, onPasswordChange }) {
  const page = Object.hasOwn(sections, route) ? route : 'overview';
  const section = sections[page];

  return (
    <div className="layout">
      <aside className="sidebar">
        <a href="#overview" className="brand"><span className="brand-mark" aria-hidden="true">★</span><span>Store Ratings<small>Admin dashboard</small></span></a>
        <nav aria-label="Dashboard navigation">
          {Object.entries(sections).map(([key, item]) => (
            <a key={key} href={'#' + key} aria-current={page === key ? 'page' : undefined}>
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.title}
            </a>
          ))}
        </nav>
        <div className="sidebar-account">
          <span className="avatar" aria-hidden="true">{account.name.slice(0, 1).toUpperCase()}</span>
          <div><strong>{account.name}</strong><small>Administrator</small></div>
          <button onClick={onLogout} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
        </div>
      </aside>
      <main className="workspace">
        <header className="page-heading"><h1>{section.title}</h1><p>{section.description}</p></header>
        {error && <p className="error" role="alert">{error}</p>}
        {page === 'overview' && <Overview api={api} />}
        {page === 'users' && <Users api={api} />}
        {page === 'stores' && <Stores api={api} />}
        {page === 'profile' && <Profile api={api} user={account} onPasswordChange={onPasswordChange} />}
      </main>
    </div>
  );
}
