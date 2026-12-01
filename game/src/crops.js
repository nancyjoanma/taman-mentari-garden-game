// Crop growth rules: season factors, growth stages, soil moisture.
// A crop's progress runs 0..1; stage is what the player sees in the bed.
import { CROPS, SEASONS, MOISTURE_GOOD } from './config.js';

/** Growth multiplier for a crop in a season: favoured 1.5x, winter 0.5x unless hardy. */
export function seasonFactor(cropId, seasonIndex) {
  const season = SEASONS[seasonIndex];
  if (season.favoured.includes(cropId)) return 1.5;
  if (season.id === 'dingin' && !CROPS[cropId].hardy) return 0.5;
  return 1;
}

/** Daily growth of one plot: needs damp soil; dry soil grows nothing. */
export function dailyGrowth(plot, seasonIndex) {
  if (!plot.crop) return 0;
  const wet = plot.moisture >= MOISTURE_GOOD ? 1 : plot.moisture > 0 ? 0.5 : 0;
  return (wet * seasonFactor(plot.crop, seasonIndex)) / CROPS[plot.crop].days;
}

/** Visible stage 0..4 from progress: seed, sprout, growing, mature, ready. */
export function growthStage(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.75) return 3;
  if (progress >= 0.45) return 2;
  if (progress >= 0.15) return 1;
  return 0;
}

export const STAGE_NAMES = ['Benih', 'Kecambah', 'Tumbuh', 'Hampir panen', 'Siap panen'];

/** One-line summary of a plot for tooltips and the overnight report. */
export function plotSummary(plot) {
  if (!plot.crop) return plot.moisture > 0 ? 'Petak kosong, tanah lembap' : 'Petak kosong, tanah kering';
  const crop = CROPS[plot.crop];
  const stage = STAGE_NAMES[growthStage(plot.progress)];
  const dry = plot.moisture <= 0 ? ' — kering!' : plot.moisture < MOISTURE_GOOD ? ' — hampir kering' : '';
  return `${crop.name}: ${stage} (${Math.round(plot.progress * 100)}%)${dry}`;
}
