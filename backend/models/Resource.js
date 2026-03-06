const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  type:       {
    type: String, required: true,
    enum: ['Ambulance', 'Police Unit', 'Fire Truck', 'Repair Team']
  },
  latitude:   { type: Number, required: true },
  longitude:  { type: Number, required: true },
  availability: { type: Boolean, default: true },
  status:     {
    type: String,
    enum: ['Available', 'Deployed', 'Maintenance'],
    default: 'Available'
  }
});

module.exports = mongoose.model('Resource', ResourceSchema);
