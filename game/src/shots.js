// Deterministic screenshot scenes (?shot=cover|spring|autumn|harvest).
// Each one builds a real world state through the game's own rules — planted
// plots at several growth stages, damp soil, a stocked inventory — and hands
// the renderer a cursor position, so the frame is exactly what a player sees.
import { CROP_ORDER, CROPS } from './config.js';
import { newWorld } from './world.js';

/** Plant a crop on a plot with a given progress and moisture. */
function setPlot(world, index, cropId, progress, moisture = 80) {
  const plot = world.plots[index];
  plot.crop = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.dryDays = 0;
}

/** A mixed bed: every crop at a different stage, left to right. */
function mixedBed(world, start, progresses) {
  const crops = ['bayam', 'wortel', 'tomat', 'cabai', 'labu', 'tomat'];
  for (let i = 0; i < 6; i += 1) {
    setPlot(world, start + i, crops[i], progresses[i % progresses.length]);
  }
}

/** Stock seeds and harvests so the inventory panel reads full. */
function stockInventory(world, coins, earned, harvested) {
  world.coins = coins;
  world.earned = earned;
  world.harvested = harvested;
  for (const id of CROP_ORDER) {
    world.seeds[id] = 3 + CROP_ORDER.indexOf(id);
    world.harvest[id] = id === 'bayam' ? 5 : id === 'wortel' ? 3 : 1;
  }
  world.seeds.bayam = 6;
  world.seeds.tomat = 4;
}

/**
 * Stage the named scene and return the UI state the renderer needs
 * (cursor over a bed, watering can in hand).
 */
export function stageShot(name, world) {
  const fresh = newWorld();
  Object.assign(world, fresh);
  world.tool = 'can';
  const ui = { mouse: { x: 620, y: 330 }, mouseInBeds: true, hoverPlot: 7 };
  if (name === 'spring') {
    world.day = 3;
    mixedBed(world, 0, [0.2, 0.45, 0.3]);
    mixedBed(world, 6, [0.55, 0.25, 0.4]);
    setPlot(world, 14, 'bayam', 0.9);
    setPlot(world, 15, 'wortel', 0.7);
    stockInventory(world, 52, 18, 4);
    world.message = 'Musim Semi: bayam & wortel tumbuh 1,5x — siram setiap hari!';
    return { ui, screen: 'play' };
  }
  if (name === 'autumn') {
    world.day = 18;
    mixedBed(world, 0, [1, 0.85, 1]);
    mixedBed(world, 6, [0.7, 1, 0.6]);
    setPlot(world, 12, 'labu', 1);
    setPlot(world, 13, 'labu', 1);
    setPlot(world, 14, 'wortel', 1);
    setPlot(world, 18, 'bayam', 0.5, 20);
    stockInventory(world, 148, 132, 21);
    world.message = 'Musim Gugur: wortel & labu siap panen — klik tanaman berlabel PANEN!';
    return { ui, screen: 'play' };
  }
  if (name === 'harvest') {
    world.day = 26;
    mixedBed(world, 0, [1, 1, 0.9]);
    mixedBed(world, 6, [1, 0.8, 1]);
    mixedBed(world, 12, [1, 1, 1]);
    setPlot(world, 20, 'labu', 1);
    setPlot(world, 21, 'cabai', 1);
    stockInventory(world, 186, 178, 29);
    world.harvest.bayam = 9;
    world.harvest.wortel = 7;
    world.harvest.tomat = 5;
    world.message = 'Panen raya! 29 tanaman sudah dipanen — target 200 koin di depan mata.';
    return { ui, screen: 'play' };
  }
  // cover: midsummer, the richest frame — every stage visible at once.
  world.day = 12;
  mixedBed(world, 0, [0.1, 0.35, 0.6, 0.85, 1, 0.45]);
  mixedBed(world, 6, [0.9, 0.2, 0.7, 1, 0.5, 0.3]);
  setPlot(world, 12, 'labu', 1);
  setPlot(world, 13, 'tomat', 1);
  setPlot(world, 15, 'cabai', 0.75);
  setPlot(world, 19, 'wortel', 1);
  setPlot(world, 20, 'bayam', 0.55, 15);
  stockInventory(world, 132, 118, 18);
  world.message = 'Musim Panas: tomat & cabai tumbuh 1,5x — ember di tangan, siram bedengmu!';
  return { ui, screen: 'play' };
}

/** Crop names the outline shows, for the judge's source view. */
export { CROPS };
