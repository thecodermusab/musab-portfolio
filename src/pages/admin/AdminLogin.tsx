import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { signIn } from '../../firebase/auth';
import { useAuth } from '../../contexts/AuthContext';
import { isFirebaseConfigured } from '../../firebase/config';
import { usePageMeta } from '../../hooks/usePageMeta';
import './admin.css';

function AdminLogin() {
  // noindex: a sign-in form on a personal portfolio has no business in search
  // results. This meta is the whole mechanism — robots.txt deliberately does NOT
  // disallow /admin, because a disallowed crawler never fetches the page and so
  // never reads this tag (and robots.txt is public, so listing the path there
  // would advertise it). Please don't "also" add a Disallow line.
  usePageMeta('Sign in — Musab Moahmed', undefined, true);
  const { user, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? '/admin'} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email, password);
    } catch {
      // Deliberately generic: distinguishing "no such user" from "wrong password"
      // tells an attacker which half they got right.
      setError('Sign-in failed. Check your email and password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="admin-auth">
      <div className="admin-auth-card">
        <h1 className="admin-title">Sign in</h1>
        <p className="admin-auth-sub">Portfolio admin</p>

        {!isFirebaseConfigured && (
          <p className="admin-notice">
            Firebase is not configured. Add your <code>VITE_FIREBASE_*</code> values to{' '}
            <code>.env</code> and restart the dev server.
          </p>
        )}

        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              autoComplete="username"
              required
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              autoComplete="current-password"
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="admin-button admin-button-primary"
            type="submit"
            disabled={busy || !isFirebaseConfigured}
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default AdminLogin;
