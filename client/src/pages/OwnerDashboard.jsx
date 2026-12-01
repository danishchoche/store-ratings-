import { AccountLayout } from '../components/AccountLayout.jsx';
import { OwnerRatings } from './OwnerRatings.jsx';
import { Profile } from './Profile.jsx';

export function OwnerDashboard({ account, api, route, error, signingOut, onLogout, onPasswordChange }) {
  const onProfile = route === 'profile';

  return (
    <AccountLayout home="#owner" homeLabel="My store" navigationLabel="Store Owner navigation"
      onProfile={onProfile} error={error} signingOut={signingOut} onLogout={onLogout}>
      {onProfile
        ? <Profile api={api} user={account} onPasswordChange={onPasswordChange} />
        : <OwnerRatings api={api} />}
    </AccountLayout>
  );
}
