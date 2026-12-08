const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Customer } = require('../models');

function profile({ id, name, email, role }) {
  return { id, name, email, role };
}

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body ?? {};
  if (typeof name !== 'string' || typeof email !== 'string'
      || typeof password !== 'string' || password.length < 8
      || Buffer.byteLength(password) > 72
      || (phone !== undefined && typeof phone !== 'string')) {
    return res.status(400).json({ success: false, message: 'Enter a name, email and password of at least 8 characters and at most 72 bytes.' });
  }
  const customer = await Customer.create({ name, email, password: await bcrypt.hash(password, 10), phone });
  res.status(201).json({ success: true, customer: profile(customer) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const customer = typeof email === 'string'
    ? await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password')
    : null;
  if (!customer || typeof password !== 'string' || Buffer.byteLength(password) > 72
      || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, customer: profile(customer), token });
});

module.exports = router;
