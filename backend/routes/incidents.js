const router   = require('express').Router();
const Incident = require('../models/Incident');
const { calculatePriority, getRecommendations } = require('../middleware/aiEngine');
const { protect } = require('../middleware/auth');

// POST /api/incidents — create new incident (AI-scored)
router.post('/', async (req, res) => {
  try {
    const { incidentType, severity, description, latitude, longitude } = req.body;
    const priority        = calculatePriority(incidentType, severity);
    const recommendations = getRecommendations(incidentType, priority);

    const incident = await Incident.create({
      incidentType, severity, description, latitude, longitude,
      priority, recommendations
    });
    res.status(201).json({ success: true, incident });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/incidents — list all incidents (newest first)
router.get('/', async (req, res) => {
  try {
    const incidents = await Incident.find().sort({ createdAt: -1 });
    res.json({ success: true, count: incidents.length, incidents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/incidents/:id
router.get('/:id', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    res.json({ success: true, incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/incidents/update-status/:id
router.patch('/update-status/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const incident = await Incident.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    res.json({ success: true, incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/incidents/:id
router.delete('/:id', async (req, res) => {
  try {
    await Incident.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Incident deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
