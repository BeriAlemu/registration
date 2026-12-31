// Server-side list of teams. Keep the ids and names in sync with src/data/teams.jsx.
const TEAMS = Object.freeze({
  action: 'Action Team',
  'bible-study': 'Bible Study Team',
  choir: 'Choir Team',
  holistic: 'Holistic Team',
  literature: 'Literature Team',
  prayer: 'Prayer Team',
  shepherd: 'Shepherds Team',
  ds: 'Digital Strategy Team',
});

// How many teams one person may choose.
const MAX_TEAMS = 2;

module.exports = { TEAMS, MAX_TEAMS };
