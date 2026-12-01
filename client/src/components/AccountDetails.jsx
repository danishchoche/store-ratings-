import { formatRating, roles } from './forms.js';

export function AccountDetails({ user }) {
  return (
    <dl className="details">
      <div><dt>Name</dt><dd>{user.name}</dd></div>
      <div><dt>Email</dt><dd>{user.email}</dd></div>
      <div><dt>Role</dt><dd>{roles[user.role]}</dd></div>
      <div><dt>Address</dt><dd>{user.address}</dd></div>
      {user.role === 'owner' && <>
        <div><dt>Assigned store</dt><dd>{user.storeName || 'Unassigned'}</dd></div>
        {user.storeId && <div><dt>Average rating</dt><dd>{formatRating(user.averageRating)}</dd></div>}
      </>}
    </dl>
  );
}
