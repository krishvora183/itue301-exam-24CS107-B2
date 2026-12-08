const { Schema, model } = require('mongoose');

const roles = ['customer', 'agent', 'admin'];
const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const services = ['standard', 'express'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const customerSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: emailPattern },
  password: { type: String, required: true, select: false },
  phone: String,
  role: { type: String, enum: roles, default: 'customer' },
}, { timestamps: true });

const hubSchema = new Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true },
}, { timestamps: true });

const parcelSchema = new Schema({
  trackingId: { type: String, required: true, unique: true },
  customerId: { type: Schema.Types.ObjectId, required: true, ref: 'Customer' },
  originHubId: { type: Schema.Types.ObjectId, required: true, ref: 'Hub' },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: services, default: 'standard' },
  charge: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...flow, 'cancelled'], default: 'booked' },
}, { timestamps: true });
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = {
  Customer: model('Customer', customerSchema, 'Customer'),
  Hub: model('Hub', hubSchema, 'Hub'),
  Parcel: model('Parcel', parcelSchema, 'Parcel'),
  flow, services,
};
