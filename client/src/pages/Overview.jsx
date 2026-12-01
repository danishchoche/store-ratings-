import { useState } from 'react';
import { useResource } from '../api/useResource.js';
import { Resource } from '../components/Resource.jsx';

const metrics = [
  { key: 'users', label: 'Total users', icon: '♙', style: 'green' },
  { key: 'stores', label: 'Total stores', icon: '▤', style: 'blue' },
  { key: 'ratings', label: 'Submitted ratings', icon: '★', style: 'gold' },
];

export function Overview({ api }) {
  const [revision, setRevision] = useState(0);
  const totals = useResource(api, '/admin/dashboard', revision);
  return (
    <>
      <div className="metric-grid">
        {metrics.map(({ key, label, icon, style }) => (
          <section className="panel metric" key={key}>
            <span className={'metric-icon ' + style} aria-hidden="true">{icon}</span>
            <h2>{label}</h2>
            <p>{totals.data ? totals.data[key].toLocaleString() : '—'}</p>
          </section>
        ))}
      </div>
      <Resource result={totals} label="dashboard totals" onRetry={() => setRevision(revision + 1)}>{() => null}</Resource>
      <section className="panel quick-links">
        <h2>Management</h2>
        <div>
          <a href="#users"><strong>Manage users</strong><span>View accounts and create users.</span></a>
          <a href="#stores"><strong>Manage stores</strong><span>View listings and assign store owners.</span></a>
        </div>
      </section>
    </>
  );
}
