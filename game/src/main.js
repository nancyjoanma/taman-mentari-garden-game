// Taman Mentari — entry point: canvas setup, game loop, mouse and keyboard.
// With ?shot=<name> it stages one deterministic scene and renders one frame
// (the screenshot scenes); otherwise it runs the playable game.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { newWorld } from './world.js';
import { renderGame } from './render.js';
import { handleClick, handleKey, plotAt, LAYOUT } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = newWorld();
const ui = { mouse: null, mouseInBeds: false, hoverPlot: -1 };

/** Scale a browser pixel to canvas pixels (canvas is fixed 1280x800). */
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function announce() {
  if (status) status.textContent = world.message;
}

function frame() {
  renderGame(ctx, world, ui);
  announce();
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  Object.assign(ui, staged.ui);
  frame();
  document.title = `Taman Mentari — ${shot}`;
} else {
  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    ui.mouse = p;
    ui.hoverPlot = plotAt(p.x, p.y);
    ui.mouseInBeds = p.x >= LAYOUT.beds.x && p.x < LAYOUT.beds.x + LAYOUT.beds.w
      && p.y >= LAYOUT.beds.y && p.y < LAYOUT.beds.y + LAYOUT.beds.h;
    frame();
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hoverPlot = -1;
    ui.mouseInBeds = false;
    frame();
  });
  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    if (world.overnight && !world.over) {
      world.overnight = null;
      frame();
      return;
    }
    handleClick(world, p.x, p.y, playSound);
    frame();
  });
  window.addEventListener('keydown', (event) => {
    if ([' ', 'Enter'].includes(event.key)) event.preventDefault();
    if (world.overnight && !world.over && (event.key === ' ' || event.key === 'Enter')) {
      world.overnight = null;
      frame();
      return;
    }
    handleKey(world, event.key, playSound);
    frame();
  });
  frame();
}

// Exposed for play-testing from the console and the screenshot driver.
window.__tamanMentari = { world, ui, frame };
