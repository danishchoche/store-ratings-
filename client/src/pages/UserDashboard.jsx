import { AccountLayout } from '../components/AccountLayout.jsx';
import { BrowseStores } from './BrowseStores.jsx';
import { Profile } from './Profile.jsx';

export function UserDashboard({ account, api, route, error, signingOut, onLogout, onPasswordChange }) {
  const onProfile = route === 'profile';

  return (
    <AccountLayout home="#browse" homeLabel="Browse stores" navigationLabel="User navigation"
      onProfile={onProfile} error={error} signingOut={signingOut} onLogout={onLogout}>
      {onProfile
        ? <Profile api={api} user={account} onPasswordChange={onPasswordChange} />
        : <BrowseStores api={api} />}
    </AccountLayout>
  );
}
