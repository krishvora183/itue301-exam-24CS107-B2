const router = require('express').Router();
const NodeCache = require('node-cache');
const { Hub } = require('../models');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const cache = new NodeCache({ stdTTL: 60 });
const cacheKey = 'hubs:all';
let cacheVersion = 0;

router.get('/', async (req, res) => {
  const cached = cache.get(cacheKey);
  if (cached) return res.set('X-Cache', 'HIT').json({ success: true, hubs: cached });
  const version = cacheVersion;
  const hubs = await Hub.find().sort({ name: 1 }).lean();
  // A query started before a toggle must never refill the cache with stale data.
  if (version === cacheVersion) cache.set(cacheKey, hubs);
  res.set('X-Cache', 'MISS').json({ success: true, hubs });
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id, [
    { $set: { isOperational: { $not: ['$isOperational'] } } },
  ], { returnDocument: 'after', updatePipeline: true });
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found.' });
  cacheVersion += 1;
  cache.del(cacheKey);
  res.json({ success: true, hub });
});

module.exports = router;
