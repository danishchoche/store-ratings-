import { useState } from 'react';
import { useResource } from '../api/useResource.js';
import { AccountDetails } from '../components/AccountDetails.jsx';
import { Filters } from '../components/Filters.jsx';
import { RecordForm } from '../components/RecordForm.jsx';
import { Resource } from '../components/Resource.jsx';
import { roles } from '../components/forms.js';

function focusDetails(heading) {
  heading?.focus();
}

export function Users({ api }) {
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const list = useResource(api, '/admin/users' + (query ? '?' + query : ''), revision);
  const details = useResource(api, selected ? '/admin/users/' + selected : null, revision);
  const refresh = () => setRevision((value) => value + 1);

  async function save(body) {
    const { user } = await api('/admin/users', { method: 'POST', body });
    setNotice('Created account for ' + user.name + '.');
    setAdding(false);
    refresh();
  }

  return (
    <>
      {notice && <p className="notice" role="status">{notice}</p>}
      {adding && <RecordForm kind="user" onSave={save} onCancel={() => setAdding(false)} />}
      {selected && <section className="panel editor">
        <div className="panel-header">
          <h2 tabIndex={-1} ref={focusDetails}>User details</h2>
          <button className="secondary" onClick={() => setSelected(null)}>Close details</button>
        </div>
        <Resource result={details} label="user details" onRetry={refresh}>
          {({ user }) => <AccountDetails user={user} />}
        </Resource>
      </section>}
      <section className="panel">
        <div className="panel-header"><h2>User accounts</h2><button className="primary" onClick={() => {
          setAdding(true);
          setSelected(null);
          setNotice('');
        }}>Add user</button></div>
        <Filters type="users" onChange={setQuery} />
        <Resource result={list} label="users" onRetry={refresh}>{({ users }) => users.length ? (
          <div className="table-scroll" tabIndex="0" role="region" aria-label="User accounts table">
            <table>
              <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Address</th><th scope="col">Role</th><th scope="col">Actions</th></tr></thead>
              <tbody>{users.map((user) => (
                <tr key={user.id}>
                  <th scope="row">{user.name}</th><td>{user.email}</td><td>{user.address}</td>
                  <td><span className={'role ' + user.role}>{roles[user.role]}</span></td>
                  <td><button className="plain" aria-label={'View details for ' + user.name} onClick={() => {
                    setSelected(user.id);
                    setAdding(false);
                  }}>View details</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="feedback">No users match these filters.</p>}</Resource>
      </section>
    </>
  );
}
