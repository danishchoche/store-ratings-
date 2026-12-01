import { useCallback, useEffect, useState } from 'react';
import { request } from './api/request.js';
import { Login } from './components/Login.jsx';
import { Signup } from './components/Signup.jsx';
import { AdminDashboard } from './pages/AdminDashboard.jsx';
import { UserDashboard } from './pages/UserDashboard.jsx';
import { OwnerDashboard } from './pages/OwnerDashboard.jsx';

const tokenKey = 'store-ratings-token';
const previousTokenKey = 'store-ratings-admin-token';
const dashboards = {
  admin: { Component: AdminDashboard, home: 'overview' },
  user: { Component: UserDashboard, home: 'browse' },
  owner: { Component: OwnerDashboard, home: 'owner' },
};

function currentPage() {
  return window.location.hash.slice(1);
}

function storedToken() {
  return sessionStorage.getItem(tokenKey) ?? sessionStorage.getItem(previousTokenKey);
}

export function App() {
  const [token, setToken] = useState(storedToken);
  const [account, setAccount] = useState(null);
  const [page, setPage] = useState(currentPage);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  const endSession = useCallback((message) => {
    sessionStorage.removeItem(tokenKey);
    sessionStorage.removeItem(previousTokenKey);
    window.location.hash = 'signin';
    setPage('signin');
    setToken(null);
    setAccount(null);
    setNotice(message);
    setError('');
  }, []);

  const api = useCallback(async (path, options) => {
    try {
      return await request(path, { ...options, token });
    } catch (failure) {
      if (failure.status === 401 && !options?.signal?.aborted && storedToken() === token) {
        endSession('Your session has ended. Sign in again.');
      }
      throw failure;
    }
  }, [token, endSession]);

  useEffect(() => {
    if (!token || account) return;
    const controller = new AbortController();
    api('/auth/me', { signal: controller.signal })
      .then(({ user }) => {
        if (controller.signal.aborted) return;
        if (Object.hasOwn(dashboards, user.role)) setAccount(user);
        else endSession('This account does not have dashboard access.');
      })
      .catch((failure) => {
        if (!controller.signal.aborted && failure.status !== 401) setError(failure.message);
      });
    return () => controller.abort();
  }, [account, token, api, endSession, retry]);

  useEffect(() => {
    const update = () => setPage(currentPage());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  async function startSession({ token: newToken, user }) {
    if (!Object.hasOwn(dashboards, user.role)) {
      await request('/auth/logout', { method: 'POST', token: newToken });
      throw new Error('This account does not have dashboard access.');
    }
    sessionStorage.setItem(tokenKey, newToken);
    sessionStorage.removeItem(previousTokenKey);
    const landing = dashboards[user.role].home;
    window.location.hash = landing;
    setPage(landing);
    setToken(newToken);
    setAccount(user);
    setNotice('');
  }

  async function logout() {
    setSigningOut(true);
    setError('');
    try {
      await api('/auth/logout', { method: 'POST' });
      endSession('You have signed out.');
    } catch (failure) {
      if (failure.status !== 401) setError(failure.message);
    } finally {
      setSigningOut(false);
    }
  }

  if (!token) {
    return page === 'signup'
      ? <Signup onSignup={() => endSession('Account created. Sign in to get started.')} />
      : <Login onLogin={startSession} notice={notice} />;
  }
  if (!account) {
    return (
      <main className="login-screen">
        <section className="login-card">
          <h1>Store Ratings</h1>
          {error ? <>
            <p className="error" role="alert">{error}</p>
            <button className="secondary" onClick={() => { setError(''); setRetry(retry + 1); }}>Retry</button>
          </> : <p role="status">Checking your session…</p>}
          {error && <button className="plain" onClick={() => endSession('Sign in to continue.')}>Return to sign in</button>}
        </section>
      </main>
    );
  }

  const { Component: Dashboard } = dashboards[account.role];
  return <Dashboard
    account={account}
    api={api}
    route={page}
    error={error}
    signingOut={signingOut}
    onLogout={logout}
    onPasswordChange={() => endSession('Password updated. Sign in with your new password.')}
  />;
}
