// Garden world state: plots, inventory, coins, days and seasons.
// All rules live here: plant, water, harvest, buy seed, end the day.
import {
  CROPS, CROP_ORDER, SEASONS, PLOTS, DAYS_PER_SEASON, TOTAL_DAYS,
  START_COINS, GOAL_COINS, WATER_ADD, MOISTURE_DECAY,
} from './config.js';
import { dailyGrowth, growthStage } from './crops.js';

export function newPlot() {
  return { crop: null, progress: 0, moisture: 0, dryDays: 0 };
}

export function newWorld() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) { seeds[id] = 0; harvest[id] = 0; }
  seeds.bayam = 4;
  seeds.wortel = 3;
  seeds.tomat = 2;
  return {
    day: 1, coins: START_COINS, earned: 0, harvested: 0,
    seeds, harvest,
    plots: Array.from({ length: PLOTS }, () => newPlot()),
    tool: 'bayam', message: 'Pilih benih, klik petak untuk menanam. Ember menyiram, klik panen saat siap.',
    overnight: null, over: false, won: false,
  };
}

export function seasonIndex(world) {
  return Math.min(SEASONS.length - 1, Math.floor((world.day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(world) {
  return ((world.day - 1) % DAYS_PER_SEASON) + 1;
}

/** Plant the selected seed on an empty plot. Returns true when it worked. */
export function plantSeed(world, plotIndex) {
  const plot = world.plots[plotIndex];
  const cropId = world.tool;
  if (plot.crop || !CROPS[cropId]) return false;
  if (world.seeds[cropId] <= 0) {
    world.message = `Benih ${CROPS[cropId].name} habis — beli di panel kiri.`;
    return false;
  }
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 20);
  plot.dryDays = 0;
  world.message = `${CROPS[cropId].name} ditanam. Siram agar tumbuh cepat.`;
  return true;
}

/** Water a plot with the can: soil stays damp into the next day. */
export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  plot.moisture = Math.min(100, plot.moisture + WATER_ADD);
  plot.dryDays = 0;
  world.message = plot.crop
    ? `${CROPS[plot.crop].name} disiram — tanah lembap.`
    : 'Tanah disiram, siap ditanami.';
  return true;
}

/** Harvest a ripe crop: coins in, harvest inventory up. */
export function harvestPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot.crop || plot.progress < 1) return false;
  const crop = CROPS[plot.crop];
  world.coins += crop.sell;
  world.earned += crop.sell;
  world.harvest[plot.crop] += 1;
  world.harvested += 1;
  world.message = `${crop.name} dipanen! +${crop.sell} koin.`;
  world.plots[plotIndex] = newPlot();
  return true;
}

/** Click a plot with the current tool: harvest when ripe, else plant or water. */
export function useToolOnPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (plot.crop && plot.progress >= 1) return harvestPlot(world, plotIndex);
  if (world.tool === 'can') return waterPlot(world, plotIndex);
  if (world.tool === 'harvest') {
    world.message = plot.crop ? 'Belum siap panen — tunggu hingga 100%.' : 'Tidak ada yang dipanen di sini.';
    return false;
  }
  return plantSeed(world, plotIndex);
}

/** Buy one seed of a crop when the player can afford it. */
export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.price) {
    world.message = `Koin kurang untuk benih ${crop.name} (${crop.price} koin).`;
    return false;
  }
  world.coins -= crop.price;
  world.seeds[cropId] += 1;
  world.message = `Beli 1 benih ${crop.name} (${crop.price} koin).`;
  return true;
}

/** End the day: grow every watered crop, dry the soil, advance the season. */
export function endDay(world) {
  if (world.over) return;
  const season = seasonIndex(world);
  let grew = 0;
  let ripened = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    const before = growthStage(plot.progress);
    plot.progress = Math.min(1, plot.progress + dailyGrowth(plot, season));
    if (plot.progress > 0 && plot.progress < 1) grew += 1;
    if (before < 4 && growthStage(plot.progress) === 4) ripened += 1;
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
    if (plot.moisture <= 0) { plot.dryDays += 1; thirsty += 1; } else plot.dryDays = 0;
  }
  world.day += 1;
  const nextSeason = seasonIndex(world);
  const changed = nextSeason !== season;
  world.overnight = {
    grew, ripened, thirsty,
    seasonChanged: changed,
    seasonName: SEASONS[nextSeason].name,
    day: world.day,
  };
  world.message = changed
    ? `Musim berganti ke ${SEASONS[nextSeason].name}! ${SEASONS[nextSeason].tip}.`
    : `${grew} tanaman tumbuh, ${ripened} siap panen, ${thirsty} petak kering.`;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    world.won = world.coins >= GOAL_COINS;
  }
}

/** Reset for a fresh game. */
export function resetWorld(world) {
  const fresh = newWorld();
  Object.assign(world, fresh);
}
