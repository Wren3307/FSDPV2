import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, useAuth } from '../auth.jsx';
import { Field, Notice } from '../forms.jsx';
import { PageShell } from '../Layout.jsx';

const ROLES = [
  ['student', 'Student'],
  ['instructor', 'Instructor'],
];

/** The shared login form. `role` is fixed for the admin page; otherwise visitors switch between roles. */
export function LoginForm({ fixedRole, onLoggedIn }) {
  const [role, setRole] = useState(fixedRole ?? 'student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    const { ok, data } = await api('/auth/login', { method: 'POST', body: { email, password, role } });
    setBusy(false);
    if (ok) onLoggedIn(data.user);
    else {
      setError(data.error ?? 'You could not be logged in. Try again.');
      setPassword('');
    }
  }

  return (
    <form className="panel login-form" onSubmit={submit} noValidate>
      {!fixedRole && (
        <fieldset className="role-switch">
          <legend>Log in as</legend>
          {ROLES.map(([key, label]) => (
            <label key={key} className={role === key ? 'is-on' : undefined}>
              <input type="radio" name="role" value={key} checked={role === key} onChange={() => { setRole(key); setError(''); }} />
              {label}
            </label>
          ))}
        </fieldset>
      )}
      <Field name="email" label="Email">
        <input id="email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field name="password" label="Password">
        <input id="password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      {error && <Notice>{error}</Notice>}
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'Logging in' : `Log in${fixedRole ? '' : ` as ${role === 'student' ? 'a student' : 'an instructor'}`}`}
      </button>
    </form>
  );
}

// FP-30: instructors start on today's classes, the job they do most at the dojo; members start on their account.
const homeFor = (user) => (user.role === 'instructor' ? '/attendance' : '/account');

export default function Login() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  if (user && user.role !== 'admin') return <Navigate to={homeFor(user)} replace />;

  return (
    <PageShell title="Log in" narrow>
      <p className="page-lead">Students and instructors log in here. Choose which one you are first.</p>
      <LoginForm onLoggedIn={(u) => { setUser(u); navigate(homeFor(u)); }} />
      <p className="page-aside">
        No account yet? <Link to="/signup">Sign up for free</Link>.<br />
        Forgot your password? Call Headquarters on <a href="tel:+6565131588">(+65) 6513 1588</a>.
      </p>
    </PageShell>
  );
}
