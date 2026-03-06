const router   = require('express').Router();
const Resource = require('../models/Resource');

// GET /api/resources
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find();
    res.json({ success: true, count: resources.length, resources });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/resources/seed — populate sample data
router.post('/seed', async (req, res) => {
  try {
    await Resource.deleteMany({});
    const data = require('../data/resources.json');
    const resources = await Resource.insertMany(data);
    res.json({ success: true, message: `✅ Seeded ${resources.length} resources`, resources });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/resources/:id — update availability
router.patch('/:id', async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
