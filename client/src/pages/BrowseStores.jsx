import { useState } from 'react';
import { useResource } from '../api/useResource.js';
import { Resource } from '../components/Resource.jsx';
import { StoreRatingCard } from '../components/StoreRatingCard.jsx';

export function BrowseStores({ api }) {
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState('');
  const [searchError, setSearchError] = useState('');
  const stores = useResource(api, '/stores' + (query ? '?' + query : ''), revision, true);
  const refresh = () => setRevision((value) => value + 1);

  function search(event) {
    event.preventDefault();
    const filters = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.includes('\0') || value.length > 400) {
        setSearchError('Search terms must be at most 400 characters.');
        return;
      }
      if (value.trim()) filters.set(key, value.trim());
    }
    setSearchError('');
    setNotice('');
    setQuery(filters.toString());
    refresh();
  }

  function reset() {
    setSearchError('');
    setNotice('');
    setQuery('');
    refresh();
  }

  async function saveRating(store, score) {
    await api('/stores/' + store.id + '/rating', { method: 'PUT', body: { score } });
    setNotice('Rating saved for ' + store.name + '.');
    refresh();
  }

  return (
    <>
      <section className="panel store-search">
        {searchError && <p className="error" role="alert">{searchError}</p>}
        <form className="filters browse-filters" onSubmit={search} onReset={reset} aria-label="Find stores">
          <label>Store name<input name="name" type="search" maxLength={400} /></label>
          <label>Address<input name="address" type="search" maxLength={400} /></label>
          <label>Sort by<select name="sortBy" defaultValue="name">
            <option value="name">Name</option>
            <option value="address">Address</option>
            <option value="averageRating">Overall rating</option>
            <option value="myRating">Your rating</option>
          </select></label>
          <label>Order<select name="order" defaultValue="asc">
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select></label>
          <div className="actions"><button className="primary">Search</button><button className="secondary" type="reset">Reset</button></div>
        </form>
      </section>
      {notice && <p className="notice" role="status">{notice}</p>}
      {stores.refreshing && <p className="feedback" role="status">Refreshing stores…</p>}
      <Resource result={stores} label="stores" onRetry={refresh}>
        {({ stores: items }) => items.length ? (
          <div className="store-grid">
            {items.map((store) => <StoreRatingCard key={store.id} store={store} onSave={saveRating} />)}
          </div>
        ) : (
          <p className="feedback empty-stores">{query ? 'No stores match this search.' : 'No stores have been registered yet.'}</p>
        )}
      </Resource>
    </>
  );
}
