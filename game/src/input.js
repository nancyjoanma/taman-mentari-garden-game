// Keyboard and mouse input: pick tools, click plots, buy seeds, end the day.
// Geometry helpers here are shared with render.js so clicks land where drawn.
import { CROP_ORDER, TOOLS } from './config.js';
import { buySeed, endDay, resetWorld, useToolOnPlot } from './world.js';

/** Layout rectangles the renderer draws and input reads, in canvas pixels. */
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  leftPanel: { x: 0, y: 64, w: 224, h: 656 },
  rightPanel: { x: 1056, y: 64, w: 224, h: 656 },
  beds: { x: 224, y: 64, w: 832, h: 576 },
  toolbar: { x: 0, y: 720, w: 1280, h: 80 },
};

/** Plot rectangles: 4 beds in a 2x2 grid, each bed 3 cols x 2 rows. */
export function plotRects() {
  const rects = [];
  const bedW = 396;
  const bedH = 268;
  const gapX = 16;
  const gapY = 16;
  for (let bed = 0; bed < 4; bed += 1) {
    const bx = LAYOUT.beds.x + 8 + (bed % 2) * (bedW + gapX);
    const by = LAYOUT.beds.y + 8 + Math.floor(bed / 2) * (bedH + gapY);
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        rects.push({
          x: bx + 8 + col * 128, y: by + 8 + row * 122, w: 120, h: 114,
          bed, row, col,
        });
      }
    }
  }
  return rects;
}

/** Seed-row rectangles in the left inventory panel (one per crop). */
export function seedRowRects() {
  return CROP_ORDER.map((id, i) => ({ id, x: 12, y: 218 + i * 52, w: 200, h: 46 }));
}

/** Toolbar tool buttons along the bottom bar. */
export function toolButtonRects() {
  const tools = [...CROP_ORDER, 'can'];
  return tools.map((id, i) => ({ id, x: 16 + i * 150, y: 732, w: 140, h: 56 }));
}

export function endDayButtonRect() {
  return { x: 1088, y: 732, w: 176, h: 56 };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

/** Translate a canvas pixel into a plot index, or -1 when it hits no plot. */
export function plotAt(px, py) {
  const rects = plotRects();
  for (let i = 0; i < rects.length; i += 1) {
    if (pointInRect(px, py, rects[i])) return i;
  }
  return -1;
}

/** Handle one canvas click: tools, seed shop, end-day button, plots. */
export function handleClick(world, px, py, sfx) {
  if (world.over) {
    resetWorld(world);
    return;
  }
  for (const btn of toolButtonRects()) {
    if (pointInRect(px, py, btn)) {
      world.tool = btn.id;
      world.message = btn.id === 'can'
        ? 'Ember siram di tangan — klik petak untuk menyiram.'
        : `Benih ${btn.id} dipilih — klik petak kosong untuk menanam.`;
      if (sfx) sfx('click');
      return;
    }
  }
  if (pointInRect(px, py, endDayButtonRect())) {
    endDay(world);
    if (sfx) sfx('day');
    return;
  }
  for (const row of seedRowRects()) {
    if (pointInRect(px, py, row)) {
      if (buySeed(world, row.id) && sfx) sfx('buy');
      return;
    }
  }
  const plot = plotAt(px, py);
  if (plot >= 0) {
    const before = world.plots[plot].crop;
    const ok = useToolOnPlot(world, plot);
    if (ok && sfx) sfx(world.tool === 'can' ? 'water' : (before ? 'harvest' : 'plant'));
  }
}

/** Keyboard shortcuts: 1-5 seeds, 6/W can, H harvest, Space/Enter end day, R restart. */
export function handleKey(world, key, sfx) {
  if (world.over) {
    if (key === 'r' || key === 'R' || key === ' ' || key === 'Enter') resetWorld(world);
    return;
  }
  const seedIndex = ['1', '2', '3', '4', '5'].indexOf(key);
  if (seedIndex >= 0) {
    world.tool = CROP_ORDER[seedIndex];
    world.message = `Benih ${CROP_ORDER[seedIndex]} dipilih.`;
    if (sfx) sfx('click');
    return;
  }
  if (key === '6' || key === 'w' || key === 'W') {
    world.tool = 'can';
    world.message = 'Ember siram di tangan.';
    if (sfx) sfx('click');
    return;
  }
  if (key === 'h' || key === 'H') {
    world.tool = 'harvest';
    world.message = 'Alat panen dipilih — klik tanaman yang siap.';
    if (sfx) sfx('click');
    return;
  }
  if (key === ' ' || key === 'Enter') {
    endDay(world);
    if (sfx) sfx('day');
  }
  if (key === 'r' || key === 'R') resetWorld(world);
}

export { TOOLS };
