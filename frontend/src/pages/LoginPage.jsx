import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function LoginPage({ agentOnly = false }) {
  const { login, token, role, customer } = useAuth();
  const navigate = useNavigate();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (register) await api('/auth/register', { method: 'POST', body });
      const { email, password } = body;
      const session = await api('/auth/login', { method: 'POST', body: { email, password } });
      if (agentOnly && session.customer.role !== 'agent') {
        setError('Use an agent account to sign in here.');
        return;
      }
      login(session);
      navigate(session.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  if (token && (!agentOnly || role === 'agent')) return <section className="card narrow">
    <h1>Welcome, {customer.name}</h1>
    <Link to={role === 'agent' ? '/agent' : '/my-parcels'}>Continue to your dashboard →</Link>
  </section>;

  return <section className="login-layout">
    <div className="intro">
      <h1>{agentOnly ? 'Agent sign-in' : 'Book and track your parcels.'}</h1>
      <p>{agentOnly ? 'Sign in to update parcel delivery status.' : 'Manage shipments from booking to delivery.'}</p>
    </div>
    <form className="card" onSubmit={submit}>
      <h2>{agentOnly ? 'Agent account' : register ? 'Create your account' : 'Sign in'}</h2>
      {register && <label>Name<input name="name" autoComplete="name" required /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      {register && <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>}
      <label>Password<input name="password" type="password" minLength={8} autoComplete={register ? 'new-password' : 'current-password'} required /></label>
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      {!agentOnly && <button type="button" className="outline" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>
        {register ? 'Use an existing account' : 'Create an account'}
      </button>}
      {agentOnly ? <Link to="/">Customer sign-in</Link> : <Link to="/agent-login">Agent sign-in</Link>}
    </form>
  </section>;
}
