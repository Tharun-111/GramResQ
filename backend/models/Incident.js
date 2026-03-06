const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  incidentType: {
    type: String, required: true,
    enum: ['Fire', 'Road Accident', 'Flood', 'Power Outage', 'Medical Emergency', 'Water Leak']
  },
  severity:    { type: String, required: true, enum: ['Low', 'Medium', 'High'] },
  description: { type: String, required: true, trim: true },
  latitude:    { type: Number, required: true },
  longitude:   { type: Number, required: true },
  priority:    { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status:      {
    type: String,
    enum: ['Reported', 'Assigned', 'In Progress', 'Resolved'],
    default: 'Reported'
  },
  assignedResource: { type: String, default: null },
  recommendations:  [String],
  reportedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  imageUrl:         { type: String, default: null },
  createdAt:        { type: Date, default: Date.now }
});

module.exports = mongoose.model('Incident', IncidentSchema);
