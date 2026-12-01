import { useState } from 'react';
import { useResource } from '../api/useResource.js';
import { Resource } from '../components/Resource.jsx';
import { formatRating } from '../components/forms.js';

export function OwnerRatings({ api }) {
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const dashboard = useResource(api, '/owner/dashboard' + (query ? '?' + query : ''), revision);
  const store = dashboard.data?.store;
  const refresh = () => setRevision((value) => value + 1);

  function sortRatings(event) {
    event.preventDefault();
    const sort = new URLSearchParams(new FormData(event.currentTarget));
    setQuery(sort.toString());
    refresh();
  }

  if (dashboard.data && !store) {
    return <section className="panel editor">
      <h2>No store assigned</h2>
      <p className="muted">Ask an administrator to assign your account to a store.</p>
    </section>;
  }

  return (
    <>
      {store && <div className="owner-metrics">
        <section className="panel metric owner-store">
          <h2>{store.name}</h2>
          <p>{store.address}</p>
        </section>
        <section className="panel metric">
          <h2>Average rating</h2>
          <p className="owner-score">{formatRating(store.averageRating)}</p>
        </section>
        <section className="panel metric">
          <h2>Total ratings</h2>
          <p>{dashboard.data.users.length.toLocaleString()}</p>
        </section>
      </div>}
      <section className="panel">
        <div className="panel-header"><h2>User ratings</h2></div>
        <form onSubmit={sortRatings} className="owner-sort" aria-label="Sort ratings">
          <label>Sort by<select name="sortBy" defaultValue="name">
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="score">Rating</option>
          </select></label>
          <label>Order<select name="order" defaultValue="asc">
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select></label>
          <button className="primary">Apply sort</button>
        </form>
        <Resource result={dashboard} label="store ratings" onRetry={refresh}>{({ users }) => users.length ? (
          <div className="table-scroll" tabIndex="0" role="region" aria-label="User ratings table">
            <table className="owner-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Rating</th></tr></thead>
              <tbody>{users.map(({ id, name, email, score }) => (
                <tr key={id}><th scope="row">{name}</th><td>{email}</td><td className="rating">{score} / 5</td></tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="feedback">No users have rated this store yet.</p>}</Resource>
      </section>
    </>
  );
}
