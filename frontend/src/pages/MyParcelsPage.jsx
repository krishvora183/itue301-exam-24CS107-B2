import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import ParcelCard from '../components/ParcelCard';

const statuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('');
  const [cancelling, setCancelling] = useState('');

  useEffect(() => {
    if (role !== 'customer') return;
    const controller = new AbortController();
    api('/parcels/my', { token, signal: controller.signal })
      .then(({ parcels }) => setParcels(parcels))
      .catch((failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, role, logout, navigate]);

  async function cancel(trackingId) {
    setCancelling(trackingId);
    setActionError('');
    try {
      const { parcel } = await api(`/parcels/${encodeURIComponent(trackingId)}/cancel`, { token, method: 'PATCH' });
      setParcels((current) => current.map((item) => item.trackingId === trackingId
        ? { ...parcel, originHubId: item.originHubId } : item));
    } catch (failure) {
      if (failure.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setActionError(failure.message);
      }
    } finally {
      setCancelling('');
    }
  }

  if (role !== 'customer') return <section><h1>My parcels</h1><p>Sign in as a customer to see your bookings.</p></section>;

  const visible = parcels.filter((parcel) => !filter || parcel.status === filter);
  return <section>
    <div className="row page-heading"><div><h1>My parcels</h1><Link to="/book">Book a parcel →</Link></div>
      <label>Filter by status<select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">All</option>
        {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
      </select></label>
    </div>
    {loading && <p role="status">Loading your parcels…</p>}
    {error && <p role="alert" className="error">{error}</p>}
    {actionError && <p role="alert" className="error">{actionError}</p>}
    {!loading && !error && (visible.length ? <div className="grid">
      {visible.map((parcel) => <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancel} cancelling={cancelling === parcel.trackingId} />)}
    </div> : <p className="card">{filter ? 'No parcels match this status.' : 'You have no parcels yet.'}</p>)}
  </section>;
}
