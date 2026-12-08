const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'gray',
};

export default function ParcelCard({
  trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, cancelling,
}) {
  return <article className="card parcel">
    <div className="row"><h2>{destinationCity}</h2><span className={`pill ${statusColors[status]}`}>{status}</span></div>
    <p className="tracking">{trackingId}</p>
    <div className="row">
      <p>{weightKg} kg · {serviceType === 'express' ? <span className="pill orange">EXPRESS</span> : 'Standard'}</p>
      <strong>₹{charge}</strong>
    </div>
    {status === 'booked' && <button className="outline" disabled={cancelling} onClick={() => onCancel(trackingId)}>
      {cancelling ? 'Cancelling…' : 'Cancel'}
    </button>}
  </article>;
}
