// Taman Mentari — garden configuration: canvas size, crops, seasons, economy.
// Every number the game balances on lives here so the other files stay small.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 200;
export const START_COINS = 40;

/** The five crops. days: days of good watering to ripen. price: seed cost. sell: coins per harvest. */
export const CROPS = {
  bayam: { id: 'bayam', name: 'Bayam', color: '#2e9e4f', fruit: '#7ed491', days: 2, price: 2, sell: 6, hardy: true },
  wortel: { id: 'wortel', name: 'Wortel', color: '#e07b2a', fruit: '#ff8c42', days: 3, price: 3, sell: 10, hardy: false },
  tomat: { id: 'tomat', name: 'Tomat', color: '#d43d2a', fruit: '#e8442e', days: 4, price: 4, sell: 14, hardy: false },
  cabai: { id: 'cabai', name: 'Cabai', color: '#c22e4e', fruit: '#e63956', days: 5, price: 5, sell: 18, hardy: false },
  labu: { id: 'labu', name: 'Labu', color: '#d98a1f', fruit: '#f5a623', days: 6, price: 6, sell: 24, hardy: false },
};
export const CROP_ORDER = ['bayam', 'wortel', 'tomat', 'cabai', 'labu'];

/** Seasons in order. favoured: crops that grow 1.5x in this season. */
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#7ec850', favoured: ['bayam', 'wortel'], tip: 'Bayam & wortel tumbuh 1,5x' },
  { id: 'panas', name: 'Panas', color: '#f2b705', favoured: ['tomat', 'cabai'], tip: 'Tomat & cabai tumbuh 1,5x' },
  { id: 'gugur', name: 'Gugur', color: '#d97b29', favoured: ['wortel', 'labu'], tip: 'Wortel & labu tumbuh 1,5x' },
  { id: 'dingin', name: 'Dingin', color: '#7fb3d5', favoured: ['bayam'], tip: 'Dingin: semua lambat, bayam tahan' },
];

/** Garden beds: 4 beds, each 3 columns by 2 rows of plots. */
export const BEDS = 4;
export const BED_COLS = 3;
export const BED_ROWS = 2;
export const PLOTS = BEDS * BED_COLS * BED_ROWS;

/** Watering and soil. */
export const WATER_ADD = 60;
export const MOISTURE_DECAY = 30;
export const MOISTURE_GOOD = 30;

export const TOOLS = {
  can: { id: 'can', name: 'Ember Siram', key: '6' },
  harvest: { id: 'harvest', name: 'Panen', key: 'H' },
};
