// Tiny synthesised sounds: no audio files, just WebAudio blips.
let context = null;

function audioContext() {
  if (!context) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

/** One short tone: frequency slides from `from` to `to` over `seconds`. */
function tone(from, to, seconds, gainValue, when = 0) {
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + seconds);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

/** Named game sounds: plant, water, harvest, buy, click, day-end chime. */
export function playSound(name) {
  try {
    if (name === 'plant') tone(520, 340, 0.12, 0.12);
    else if (name === 'water') { tone(900, 300, 0.25, 0.07); tone(700, 260, 0.25, 0.05, 0.08); }
    else if (name === 'harvest') { tone(520, 780, 0.1, 0.12); tone(780, 1040, 0.12, 0.1, 0.09); }
    else if (name === 'buy') tone(660, 880, 0.08, 0.1);
    else if (name === 'click') tone(440, 440, 0.05, 0.06);
    else if (name === 'day') { tone(392, 392, 0.14, 0.1); tone(523, 523, 0.14, 0.1, 0.13); tone(659, 659, 0.2, 0.1, 0.26); }
  } catch {
    // Sound is garnish: a blocked AudioContext must never break the game.
  }
}
