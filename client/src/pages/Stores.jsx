import { useState } from 'react';
import { useResource } from '../api/useResource.js';
import { Filters } from '../components/Filters.jsx';
import { RecordForm } from '../components/RecordForm.jsx';
import { Resource } from '../components/Resource.jsx';
import { formatRating } from '../components/forms.js';

function AssignmentForm({ store, owners, onSave, onCancel }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const ownerId = Number(new FormData(event.currentTarget).get('ownerId'));
    if (!owners.some((owner) => owner.id === ownerId)) {
      setError('Choose an available Store Owner.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onSave(ownerId);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel editor">
      <h2>Assign owner</h2>
      <p className="muted">{store.name}</p>
      {error && <p className="error" role="alert">{error}</p>}
      {owners.length === 0 && <p className="muted">Create a Store Owner account to assign to this store.</p>}
      <form className="form-stack" onSubmit={submit}>
        <label>Store Owner<select name="ownerId" required defaultValue={store.ownerId ?? ''} autoFocus>
          <option value="" disabled>Choose an owner</option>
          {owners.map((owner) => <option value={owner.id} key={owner.id}>{owner.name} ({owner.email})</option>)}
        </select></label>
        <div className="actions">
          <button className="primary" disabled={busy || !owners.length}>{busy ? 'Saving…' : 'Save assignment'}</button>
          <button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </section>
  );
}

export function Stores({ api }) {
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState('');
  const list = useResource(api, '/admin/stores' + (query ? '?' + query : ''), revision);
  const ownerList = useResource(api, '/admin/users?role=owner', revision);
  const needsAvailability = editor?.kind === 'store' || editor?.kind === 'assignment';
  const allStores = useResource(api, needsAvailability && query ? '/admin/stores' : null, revision);
  const assignments = query ? allStores : list;
  const owners = ownerList.data?.users ?? [];
  const availableOwners = owners.filter(({ id }) => !assignments.data?.stores.some(
    ({ ownerId, id: storeId }) => ownerId === id && storeId !== editor?.store?.id,
  ));
  const refresh = () => setRevision((value) => value + 1);

  function open(nextEditor) {
    setNotice('');
    setEditor(nextEditor);
  }

  function saved(message) {
    setEditor(null);
    setNotice(message);
    refresh();
  }

  async function addStore(body) {
    const { store } = await api('/admin/stores', { method: 'POST', body });
    saved('Added ' + store.name + '.');
  }

  async function addOwner(body) {
    const { user } = await api('/admin/users', { method: 'POST', body });
    saved('Created Store Owner account for ' + user.name + '. Choose Assign owner on a store to link it.');
  }

  async function assignOwner(ownerId) {
    await api('/admin/stores/' + editor.store.id + '/owner', {
      method: 'PATCH', body: { ownerId },
    });
    saved('Store owner assignment saved.');
  }

  return (
    <>
      {notice && <p className="notice" role="status">{notice}</p>}
      {editor?.kind === 'owner' && <RecordForm kind="owner" onSave={addOwner} onCancel={() => setEditor(null)} />}
      {needsAvailability && (!ownerList.data || !assignments.data ? (
        <section className="panel editor">
          <Resource result={ownerList.error ? ownerList : assignments.error ? assignments : { loading: true }} label="available owners" onRetry={refresh}>
            {() => null}
          </Resource>
          <button className="secondary" onClick={() => setEditor(null)}>Cancel</button>
        </section>
      ) : editor.kind === 'store' ? (
        <RecordForm kind="store" owners={availableOwners} onSave={addStore} onCancel={() => setEditor(null)} />
      ) : (
        <AssignmentForm key={editor.store.id} store={editor.store} owners={availableOwners} onSave={assignOwner} onCancel={() => setEditor(null)} />
      ))}
      <section className="panel">
        <div className="panel-header">
          <h2>Store listings</h2>
          <div className="actions">
            <button className="secondary" onClick={() => open({ kind: 'owner' })}>Create owner account</button>
            <button className="primary" onClick={() => open({ kind: 'store' })}>Add store</button>
          </div>
        </div>
        <Filters type="stores" onChange={setQuery} />
        <Resource result={list} label="stores" onRetry={refresh}>{({ stores }) => stores.length ? (
          <div className="table-scroll" tabIndex="0" role="region" aria-label="Store listings table">
            <table>
              <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Address</th><th scope="col">Rating</th><th scope="col">Owner</th><th scope="col">Actions</th></tr></thead>
              <tbody>{stores.map((store) => (
                <tr key={store.id}>
                  <th scope="row">{store.name}</th><td>{store.email}</td><td>{store.address}</td>
                  <td className="rating">{formatRating(store.averageRating)}</td>
                  <td>{store.ownerId == null ? 'Unassigned' : owners.find(({ id }) => id === store.ownerId)?.name ?? 'Owner #' + store.ownerId}</td>
                  <td><button className="plain" aria-label={'Assign owner for ' + store.name} onClick={() => open({ kind: 'assignment', store })}>Assign owner</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="feedback">No stores match these filters.</p>}</Resource>
      </section>
    </>
  );
}
