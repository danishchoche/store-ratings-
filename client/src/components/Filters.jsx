export function Filters({ type, onChange }) {
  const isUsers = type === 'users';
  return (
    <form className="filters" onSubmit={(event) => {
      event.preventDefault();
      const query = new URLSearchParams();
      for (const [key, value] of new FormData(event.currentTarget)) {
        if (value.trim()) query.set(key, value.trim());
      }
      onChange(query.toString());
    }} onReset={() => onChange('')}>
      <label>Name<input name="name" type="search" maxLength={400} /></label>
      <label>Email<input name="email" type="search" maxLength={400} /></label>
      <label>Address<input name="address" type="search" maxLength={400} /></label>
      {isUsers && (
        <label>Role<select name="role" defaultValue="">
          <option value="">All roles</option>
          <option value="admin">Administrator</option>
          <option value="user">Normal User</option>
          <option value="owner">Store Owner</option>
        </select></label>
      )}
      <label>Sort by<select name="sortBy" defaultValue="name">
        <option value="name">Name</option>
        <option value="email">Email</option>
        {!isUsers && <><option value="address">Address</option><option value="averageRating">Rating</option></>}
      </select></label>
      <label>Order<select name="order" defaultValue="asc">
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select></label>
      <div className="actions"><button className="primary">Apply</button><button className="secondary" type="reset">Reset</button></div>
    </form>
  );
}
