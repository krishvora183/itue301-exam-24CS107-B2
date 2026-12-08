require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const { Hub } = require('./models');

const hubs = [
  { name: 'Changa Dispatch', city: 'Changa', pincode: '388421', isOperational: true },
  { name: 'Anand Central', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Vadodara East', city: 'Vadodara', pincode: '390019', isOperational: false },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const hub of hubs) {
      await Hub.updateOne({ name: hub.name, city: hub.city }, { $set: hub }, { upsert: true, runValidators: true });
    }
    console.log('Seeded 3 hubs, including 1 closed hub.');
  } catch (error) {
    console.error('Hub seed failed. Check MONGO_URI and database access.', error.name);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
