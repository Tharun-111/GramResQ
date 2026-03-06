/**
 * RESQAI — Rule-Based AI Priority Engine
 * Priority Score = Type Risk + Severity Score + Population Density Bonus
 */

const TYPE_RISK = {
  'Fire': 4,
  'Medical Emergency': 4,
  'Flood': 3,
  'Road Accident': 3,
  'Power Outage': 2,
  'Water Leak': 1
};

const SEVERITY_SCORE = { High: 3, Medium: 2, Low: 1 };

const DENSITY_BONUS = {
  'Fire': 2,
  'Medical Emergency': 2,
  'Flood': 1,
  'Road Accident': 1,
  'Power Outage': 1,
  'Water Leak': 0
};

const RECOMMENDATIONS = {
  'Fire':              ['Dispatch nearest Fire Truck immediately', 'Alert nearby hospitals', 'Evacuate 500m radius', 'Notify fire department HQ'],
  'Medical Emergency': ['Send closest Ambulance', 'Notify hospital Emergency Room', 'Dispatch Police for crowd control', 'Alert nearest clinic'],
  'Flood':             ['Deploy Rescue Team', 'Issue public flood alert', 'Coordinate with municipality', 'Open relief shelters'],
  'Road Accident':     ['Dispatch Ambulance', 'Notify Traffic Police', 'Alert nearest hospital', 'Clear emergency lane'],
  'Power Outage':      ['Dispatch Repair Team', 'Check grid substation', 'Issue power advisory', 'Notify TNEB control room'],
  'Water Leak':        ['Send Repair Team', 'Shut off water supply valve', 'Notify affected residents', 'Contact CMWSSB']
};

/**
 * Calculate priority level from incident type + severity
 */
function calculatePriority(incidentType, severity) {
  const score =
    (TYPE_RISK[incidentType]    || 2) +
    (SEVERITY_SCORE[severity]   || 1) +
    (DENSITY_BONUS[incidentType]|| 0);

  if (score >= 8) return 'Critical';
  if (score >= 6) return 'High';
  if (score >= 4) return 'Medium';
  return 'Low';
}

/**
 * Haversine distance between two lat/lng points (returns km)
 */
function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Get AI-generated recommendations for an incident type
 */
function getRecommendations(incidentType, priority) {
  const base = RECOMMENDATIONS[incidentType] || ['Assess situation', 'Dispatch appropriate unit', 'Monitor status'];
  if (priority === 'Critical') return ['⚠ CRITICAL — IMMEDIATE RESPONSE REQUIRED', ...base];
  return base;
}

/**
 * Get the ideal resource type for an incident
 */
function getIdealResourceType(incidentType) {
  const map = {
    'Fire':              'Fire Truck',
    'Medical Emergency': 'Ambulance',
    'Road Accident':     'Ambulance',
    'Flood':             'Ambulance',
    'Power Outage':      'Repair Team',
    'Water Leak':        'Repair Team'
  };
  return map[incidentType] || 'Police Unit';
}

module.exports = { calculatePriority, getDistance, getRecommendations, getIdealResourceType };
