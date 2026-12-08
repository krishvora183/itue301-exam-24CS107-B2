import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hubError, setHubError] = useState('');
  const [originHubId, setOrigin] = useState('');
  const [destinationCity, setDestination] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setService] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal })
      .then(({ hubs }) => setHubs(hubs))
      .catch(() => { if (!controller.signal.aborted) setHubError('Unable to load hubs. Refresh to retry.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const weightKg = Number(weight);
  const estimate = weightKg >= 0.1 && weightKg <= 30
    ? Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setTrackingId('');
    try {
      const { parcel } = await api('/parcels', {
        token, method: 'POST', body: { originHubId, destinationCity, weightKg, serviceType },
      });
      setTrackingId(parcel.trackingId);
      setDestination('');
      setWeight('');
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

  return <section className="narrow">
    <h1>Book a parcel</h1>
    <form className="card" onSubmit={submit}>
      <label>Origin hub<select required value={originHubId} onChange={(e) => setOrigin(e.target.value)} disabled={loading}>
        <option value="">{loading ? 'Loading hubs…' : 'Choose a hub'}</option>
        {hubs.map((hub) => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
          {hub.name} · {hub.city}{hub.isOperational ? '' : ' (closed)'}
        </option>)}
      </select></label>
      <label>Destination city<input required value={destinationCity} onChange={(e) => setDestination(e.target.value)} /></label>
      <label>Weight (kg)<input required type="number" min="0.1" max="30" step="any" value={weight} onChange={(e) => setWeight(e.target.value)} /></label>
      <label>Service type<select value={serviceType} onChange={(e) => setService(e.target.value)}>
        <option value="standard">Standard</option><option value="express">Express</option>
      </select></label>
      <output className="estimate">Estimated charge: {estimate === null ? '—' : `₹${estimate}`}</output>
      {(hubError || error) && <p role="alert" className="error">{hubError || error}</p>}
      <button disabled={saving || loading || !!hubError}>{saving ? 'Booking…' : 'Confirm booking'}</button>
      {trackingId && <div role="status"><p>Booked. Tracking ID <strong className="tracking">{trackingId}</strong></p><Link to="/my-parcels">View my parcels →</Link></div>}
    </form>
  </section>;
}
