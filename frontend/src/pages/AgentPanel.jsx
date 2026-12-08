import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const { trackingId, status } = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const { parcel } = await api(`/parcels/${encodeURIComponent(trackingId.trim())}/status`, {
        method: 'PATCH', token, body: { status },
      });
      setMessage(`${parcel.destinationCity} parcel moved to ${parcel.status}.`);
    } catch (failure) {
      if (failure.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(failure.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return <section className="narrow"><h1>Agent panel</h1>
    <form className="card" onSubmit={submit}>
      <h2>Update delivery status</h2>
      <label>Tracking ID<input name="trackingId" required placeholder="Paste the parcel’s tracking ID" /></label>
      <label>Next status<select name="status">
        <option>in-transit</option><option>out-for-delivery</option><option>delivered</option>
      </select></label>
      <button disabled={saving}>{saving ? 'Updating…' : 'Update parcel'}</button>
      {message && <p role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  </section>;
}
