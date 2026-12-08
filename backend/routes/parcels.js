const router = require('express').Router();
const { randomUUID } = require('node:crypto');
const { Customer, Hub, Parcel, flow } = require('../models');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const hub = await Hub.findOne({ _id: originHubId, isOperational: true });
  if (!hub) return res.status(400).json({ success: false, message: 'Choose an operational origin hub.' });
  const customer = await Customer.findById(req.user.id);
  if (!customer) return res.status(401).json({ success: false, message: 'Customer account is unavailable.' });
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const parcel = await Parcel.create({
    trackingId: `SP-${randomUUID()}`,
    customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge,
  });
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, email: customer.email,
  });
  res.status(201).json({ success: true, parcel });
});

router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 }).populate('originHubId', 'name city');
  res.json({ success: true, parcels });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findOne({ trackingId: req.params.id });
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
  if (String(parcel.customerId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Only the owner can cancel this parcel.' });
  }
  const cancelled = await Parcel.findOneAndUpdate(
    { _id: parcel.id, status: 'booked' },
    { status: 'cancelled' }, { returnDocument: 'after', runValidators: true },
  );
  if (!cancelled) return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
  res.json({ success: true, parcel: cancelled });
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const parcel = await Parcel.findOne({ trackingId: req.params.id });
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
  const current = flow.indexOf(parcel.status);
  const { status } = req.body ?? {};
  if (current < 0 || current === flow.length - 1 || status !== flow[current + 1]) {
    return res.status(400).json({ success: false, message: 'Select the next delivery status in order.' });
  }
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, status: parcel.status },
    { status }, { returnDocument: 'after', runValidators: true },
  );
  if (!updated) return res.status(400).json({ success: false, message: 'Parcel status changed. Check its current status and try again.' });
  res.json({ success: true, parcel: updated });
});

module.exports = router;
