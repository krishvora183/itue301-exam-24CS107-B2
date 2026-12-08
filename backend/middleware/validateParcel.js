const { isObjectIdOrHexString } = require('mongoose');
const { services } = require('../models');

module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body ?? {};
  if (typeof destinationCity !== 'string' || !destinationCity.trim()
      || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30
      || !services.includes(serviceType) || !isObjectIdOrHexString(originHubId)) {
    return res.status(400).json({
      success: false,
      message: 'Provide a valid hub, destination city, weight from 0.1 to 30 kg and service type.',
    });
  }
  next();
};
