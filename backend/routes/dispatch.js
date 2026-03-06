const router   = require('express').Router();
const Incident = require('../models/Incident');
const Resource = require('../models/Resource');
const { getDistance, getIdealResourceType } = require('../middleware/aiEngine');

// POST /api/dispatch
router.post('/', async (req, res) => {
  try {
    const { incidentId, resourceType } = req.body;

    const incident = await Incident.findById(incidentId);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });

    const type = resourceType || getIdealResourceType(incident.incidentType);
    const available = await Resource.find({ type, availability: true });

    if (!available.length)
      return res.status(404).json({ message: `No available ${type} units` });

    // Find nearest resource using Haversine distance
    let nearest = available[0];
    let minDist = Infinity;
    for (const r of available) {
      const d = getDistance(incident.latitude, incident.longitude, r.latitude, r.longitude);
      if (d < minDist) { minDist = d; nearest = r; }
    }

    const distance = minDist.toFixed(2);
    const eta      = Math.round(minDist / 0.5); // ~30 km/h average speed

    // Update resource status
    await Resource.findByIdAndUpdate(nearest._id, { availability: false, status: 'Deployed' });

    // Update incident
    await Incident.findByIdAndUpdate(incidentId, {
      assignedResource: nearest.name, status: 'Assigned'
    });

    res.json({
      success: true,
      message: `${nearest.name} dispatched successfully`,
      resource: nearest,
      distance: `${distance} km`,
      eta: `${eta} minutes`
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
