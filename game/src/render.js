// Canvas renderer: beds, plants at every growth stage, inventory, season
// calendar, toolbar and the watering can in the player's hand.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, CROPS, CROP_ORDER, SEASONS,
  DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS,
} from './config.js';
import { growthStage, STAGE_NAMES, plotSummary } from './crops.js';
import { seasonIndex, dayInSeason } from './world.js';
import { LAYOUT, plotRects, seedRowRects, toolButtonRects, endDayButtonRect } from './input.js';

const BED_NAMES = ['Bedeng A', 'Bedeng B', 'Bedeng C', 'Bedeng D'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Draw one plant: seed dots, sprout, stem, mature plant, then fruit. */
export function drawPlant(ctx, crop, stage, cx, baseY, size) {
  const c = CROPS[crop];
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-8, -2], [6, -4], [0, -8]]) {
      ctx.beginPath(); ctx.arc(dx * size / 24, dy * size / 24, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    const h = size * (0.35 + stage * 0.16);
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -h * 0.5, 0, -h); ctx.stroke();
    ctx.fillStyle = c.color;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * size * 0.22, -h * (0.45 + stage * 0.08), size * 0.2, size * 0.1, dir * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      ctx.beginPath();
      ctx.ellipse(0, -h - size * 0.1, size * 0.24, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = c.fruit;
      const fruits = crop === 'labu'
        ? [[0, -size * 0.12, size * 0.3]]
        : [[-size * 0.2, -h * 0.55, size * 0.14], [size * 0.2, -h * 0.7, size * 0.14], [0, -h * 0.45, size * 0.12]];
      for (const [fx, fy, fr] of fruits) {
        ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(fx - fr * 0.3, fy - fr * 0.3, fr * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.fruit;
      }
    }
  }
  ctx.restore();
}

/** Draw the watering can the player carries, at the cursor, with droplets. */
export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f8fbf';
  roundRect(ctx, -26, -14, 52, 30, 8); ctx.fill();
  ctx.fillStyle = '#2f6f96';
  ctx.fillRect(-30, -20, 8, 10);
  ctx.strokeStyle = '#2f6f96';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(46, 8); ctx.stroke();
  ctx.fillStyle = '#7cc4e8';
  ctx.beginPath(); ctx.arc(48, 10, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f6f96';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-26, 2, 12, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#9fd8f5';
  for (const [dx, dy] of [[52, 22], [58, 30], [46, 32]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(ctx, world) {
  const season = SEASONS[seasonIndex(world)];
  ctx.fillStyle = '#234d2a';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
  text(ctx, '🌻 TAMAN MENTARI', 16, 32, 26, '#ffe9a8', 'left', '800');
  text(ctx, `Hari ${world.day} / ${TOTAL_DAYS}`, 330, 32, 18, '#ffffff');
  ctx.fillStyle = season.color;
  roundRect(ctx, 470, 16, 150, 32, 16); ctx.fill();
  text(ctx, `${season.name} · hari ${dayInSeason(world)}/${DAYS_PER_SEASON}`, 545, 33, 15, '#1d2b1d', 'center', '700');
  text(ctx, `🪙 ${world.coins} koin`, 680, 32, 20, '#ffd94d', 'left', '800');
  const goalW = 220;
  ctx.fillStyle = '#17351c';
  roundRect(ctx, 860, 20, goalW, 24, 12); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 860, 20, goalW * Math.min(1, world.coins / GOAL_COINS), 24, 12); ctx.fill();
  text(ctx, `Target ${GOAL_COINS}`, 1096, 32, 15, '#ffffff');
}

function drawInventory(ctx, world) {
  const p = LAYOUT.leftPanel;
  ctx.fillStyle = '#f7efdc';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  text(ctx, 'BENIH & PANEN', 16, 92, 17, '#234d2a', 'left', '800');
  text(ctx, 'Klik baris benih untuk beli', 16, 116, 12, '#6b7a5e');
  for (const row of seedRowRects()) {
    const crop = CROPS[row.id];
    const selected = world.tool === row.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8); ctx.fill();
    if (selected) { ctx.strokeStyle = '#d98a1f'; ctx.lineWidth = 2; roundRect(ctx, row.x, row.y, row.w, row.h, 8); ctx.stroke(); }
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(row.x + 18, row.y + 23, 10, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, row.x + 36, row.y + 16, 15, '#234d2a', 'left', '700');
    text(ctx, `x${world.seeds[row.id]}  ·  ${crop.price} koin`, row.x + 36, row.y + 34, 12, '#5c6b52');
    text(ctx, `${crop.days} hari`, row.x + row.w - 10, row.y + 16, 12, '#8a7a4a', 'right');
    text(ctx, `jual ${crop.sell}`, row.x + row.w - 10, row.y + 34, 12, '#8a7a4a', 'right');
  }
  const hy = 218 + CROP_ORDER.length * 52 + 8;
  text(ctx, 'HASIL PANEN', 16, hy, 17, '#234d2a', 'left', '800');
  let y = hy + 26;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    text(ctx, `${crop.name}`, 16, y, 14, '#3c4a34');
    text(ctx, `x${world.harvest[id]}`, 200, y, 14, '#234d2a', 'right', '700');
    y += 24;
  }
  text(ctx, `Total didapat: ${world.earned} koin`, 16, y + 12, 13, '#6b7a5e');
  text(ctx, 'Musim memberi bonus:', 16, y + 40, 13, '#234d2a', 'left', '700');
  const season = SEASONS[seasonIndex(world)];
  text(ctx, season.tip, 16, y + 58, 12, '#5c6b52');
}

function drawCalendar(ctx, world) {
  const p = LAYOUT.rightPanel;
  ctx.fillStyle = '#eef3e4';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  text(ctx, 'KALENDER MUSIM', 1072, 92, 17, '#234d2a', 'left', '800');
  let y = 128;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const current = s === seasonIndex(world);
    ctx.fillStyle = current ? '#ffffff' : 'rgba(255,255,255,0.55)';
    roundRect(ctx, 1072, y, 192, 118, 10); ctx.fill();
    if (current) { ctx.strokeStyle = season.color; ctx.lineWidth = 3; roundRect(ctx, 1072, y, 192, 118, 10); ctx.stroke(); }
    ctx.fillStyle = season.color;
    ctx.beginPath(); ctx.arc(1088, y + 18, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, season.name + (current ? '  ← sekarang' : ''), 1104, y + 19, 15, '#234d2a', 'left', '700');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const cx = 1084 + d * 25;
      const cy = y + 52;
      const isToday = day === world.day;
      const isPast = day < world.day;
      ctx.fillStyle = isToday ? '#d98a1f' : isPast ? season.color : '#ffffff';
      ctx.strokeStyle = '#b9c4a8';
      ctx.lineWidth = 1;
      roundRect(ctx, cx, cy, 21, 21, 5); ctx.fill(); ctx.stroke();
      text(ctx, String(d + 1), cx + 10.5, cy + 11, 11, isToday || isPast ? '#ffffff' : '#3c4a34', 'center', '700');
    }
    text(ctx, season.tip, 1084, y + 92, 11, '#5c6b52');
    y += 130;
  }
  text(ctx, '28 hari · 4 musim', 1072, y + 6, 12, '#6b7a5e');
}

function drawBeds(ctx, world, hoverPlot) {
  const rects = plotRects();
  ctx.fillStyle = '#69a84f';
  ctx.fillRect(LAYOUT.beds.x, LAYOUT.beds.y, LAYOUT.beds.w, LAYOUT.beds.h);
  for (let bed = 0; bed < 4; bed += 1) {
    const first = rects[bed * 6];
    const bx = first.x - 8;
    const by = first.y - 8;
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, bx, by, 396, 268, 12); ctx.fill();
    text(ctx, BED_NAMES[bed], bx + 12, by - 0 + 2, 12, '#f7efdc', 'left', '700');
  }
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    const plot = world.plots[i];
    const wet = plot.moisture >= 30;
    ctx.fillStyle = wet ? '#5d3a1e' : '#7a4a24';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = '#4a2c12';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (!wet && !plot.crop) {
      ctx.strokeStyle = 'rgba(40,20,5,0.5)';
      ctx.beginPath();
      ctx.moveTo(r.x + 20, r.y + 30); ctx.lineTo(r.x + 40, r.y + 45); ctx.lineTo(r.x + 30, r.y + 65);
      ctx.moveTo(r.x + 70, r.y + 20); ctx.lineTo(r.x + 85, r.y + 50);
      ctx.stroke();
    }
    if (wet) {
      ctx.fillStyle = 'rgba(90,160,220,0.5)';
      roundRect(ctx, r.x + 6, r.y + r.h - 16, r.w - 12, 8, 4); ctx.fill();
    }
    if (plot.crop) {
      const stage = growthStage(plot.progress);
      drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 22, 64);
      if (stage === 4) {
        ctx.fillStyle = '#ffd94d';
        roundRect(ctx, r.x + r.w / 2 - 34, r.y + 6, 68, 18, 9); ctx.fill();
        text(ctx, 'PANEN!', r.x + r.w / 2, r.y + 15, 11, '#5b3a1e', 'center', '800');
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        roundRect(ctx, r.x + 8, r.y + 6, r.w - 16, 10, 5); ctx.fill();
        ctx.fillStyle = CROPS[plot.crop].color;
        roundRect(ctx, r.x + 8, r.y + 6, (r.w - 16) * plot.progress, 10, 5); ctx.fill();
      }
      text(ctx, CROPS[plot.crop].name, r.x + r.w / 2, r.y + r.h - 6, 11, '#f7efdc', 'center', '600');
    }
    if (hoverPlot === i) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10); ctx.stroke();
    }
  }
  const msgY = LAYOUT.beds.y + LAYOUT.beds.h - 4;
  text(ctx, world.message, LAYOUT.beds.x + 8, msgY + 14, 14, '#ffffff', 'left', '600');
}

function drawToolbar(ctx, world) {
  ctx.fillStyle = '#234d2a';
  ctx.fillRect(0, 720, CANVAS_WIDTH, 80);
  for (const btn of toolButtonRects()) {
    const isCan = btn.id === 'can';
    const crop = isCan ? null : CROPS[btn.id];
    const selected = world.tool === btn.id;
    ctx.fillStyle = selected ? '#ffd94d' : '#f7efdc';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
    if (isCan) {
      drawWateringCan(ctx, btn.x + 26, btn.y + 28, 0.6);
      text(ctx, 'Ember [6]', btn.x + 52, btn.y + 28, 13, '#234d2a', 'left', '700');
    } else {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(btn.x + 20, btn.y + 28, 9, 0, Math.PI * 2); ctx.fill();
      text(ctx, `${crop.name} [${CROP_ORDER.indexOf(btn.id) + 1}]`, btn.x + 36, btn.y + 20, 13, '#234d2a', 'left', '700');
      text(ctx, `x${world.seeds[btn.id]}`, btn.x + 36, btn.y + 40, 12, '#5c6b52');
    }
  }
  const end = endDayButtonRect();
  ctx.fillStyle = '#d98a1f';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10); ctx.fill();
  text(ctx, '☀ Akhiri Hari [Spasi]', end.x + end.w / 2, end.y + end.h / 2, 15, '#ffffff', 'center', '800');
}

function drawOvernight(ctx, world) {
  const o = world.overnight;
  if (!o) return;
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 390, 250, 500, 260, 16); ctx.fill();
  text(ctx, o.seasonChanged ? `Musim ${o.seasonName} tiba!` : `Hari ${o.day} dimulai`, 640, 300, 26, '#234d2a', 'center', '800');
  text(ctx, `${o.grew} tanaman tumbuh semalam`, 640, 350, 18, '#3c4a34', 'center');
  text(ctx, `${o.ripened} tanaman siap dipanen`, 640, 382, 18, '#3c4a34', 'center');
  text(ctx, `${o.thirsty} petak mengering — siram lagi`, 640, 414, 18, '#3c4a34', 'center');
  text(ctx, 'Klik di mana saja untuk lanjut', 640, 468, 15, '#8a7a4a', 'center');
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(20,40,20,0.7)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 340, 220, 600, 320, 16); ctx.fill();
  text(ctx, world.won ? '🎉 Panen Raya Berhasil!' : 'Musim Panen Berakhir', 640, 280, 30, '#234d2a', 'center', '800');
  text(ctx, `Koin akhir: ${world.coins} (target ${GOAL_COINS})`, 640, 340, 20, '#3c4a34', 'center');
  text(ctx, `${world.harvested} tanaman dipanen · ${world.earned} koin didapat`, 640, 376, 18, '#3c4a34', 'center');
  text(ctx, world.won ? 'Kebunmu makmur — target tercapai!' : 'Target belum tercapai — coba tanam lebih awal.', 640, 412, 16, '#6b7a5e', 'center');
  text(ctx, 'Tekan R untuk berkebun lagi', 640, 480, 16, '#d98a1f', 'center', '700');
}

/** Draw the whole game: panels, beds, toolbar, overlays, and the can in hand. */
export function renderGame(ctx, world, ui) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#69a84f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTopBar(ctx, world);
  drawInventory(ctx, world);
  drawCalendar(ctx, world);
  drawBeds(ctx, world, ui.hoverPlot);
  drawToolbar(ctx, world);
  if (ui.hoverPlot >= 0 && ui.mouse) {
    const plot = world.plots[ui.hoverPlot];
    const tip = plotSummary(plot);
    ctx.font = '600 13px system-ui, sans-serif';
    const tipW = ctx.measureText(tip).width + 20;
    const tx = Math.min(1000, ui.mouse.x + 16);
    const ty = Math.max(80, ui.mouse.y - 24);
    ctx.fillStyle = 'rgba(20,40,20,0.9)';
    roundRect(ctx, tx, ty, tipW, 26, 8);
    ctx.fill();
    text(ctx, tip, tx + 10, ty + 13, 13, '#ffffff');
  }
  if (world.tool === 'can' && ui.mouse && ui.mouseInBeds) {
    drawWateringCan(ctx, ui.mouse.x + 10, ui.mouse.y - 6, 1);
  }
  if (world.overnight && !world.over) drawOvernight(ctx, world);
  if (world.over) drawGameOver(ctx, world);
}
