const { setTimeout: delay } = require('node:timers/promises');
const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
    await delay(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId}`);
  } catch (error) {
    console.error('[NOTIFY] failed', trackingId, error.message);
  }
});
