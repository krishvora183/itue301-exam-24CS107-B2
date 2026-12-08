require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const { Customer, Hub, Parcel } = require('./models');
require('./listeners/notificationListener');

const app = express();
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));
app.use(errorHandler);

async function start() {
  const { MONGO_URI, JWT_SECRET, PORT = 4000 } = process.env;
  if (!MONGO_URI || !JWT_SECRET) throw new Error('Configure MONGO_URI and JWT_SECRET in backend/.env.');
  await mongoose.connect(MONGO_URI);
  await Promise.all([Customer.init(), Hub.init(), Parcel.init()]);
  app.listen(Number(PORT), () => console.log(`SwiftParcel API listening on port ${PORT}`));
}

start().catch(async (error) => {
  console.error('[START]', error.name, error.message === 'Configure MONGO_URI and JWT_SECRET in backend/.env.'
    ? error.message : 'Check the database connection and server configuration.');
  await mongoose.disconnect();
  process.exitCode = 1;
});
