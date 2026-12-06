// The Night Library — synthesized sound. One job: every blip, rustle and chime,
// made with WebAudio oscillators and noise, so the game ships no audio files.
let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Lazily create the context on the first real interaction; never throw. */
function ctx() {
  if (muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, gainValue, when = 0) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(gainValue, ac.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + seconds + 0.05);
  } catch {
    // Silence is a valid fallback: the game never depends on sound.
  }
}

function noise(seconds, gainValue, lowpass = 1200) {
  const ac = ctx();
  if (!ac) return;
  try {
    const len = Math.floor(ac.sampleRate * seconds);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.value = gainValue;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  } catch {
    // Silence is a valid fallback.
  }
}

// A low ambient drone that starts on the first click and hums under the night.
let droneStarted = false;
export function startDrone() {
  if (droneStarted) return;
  droneStarted = true;
  const ac = ctx();
  if (!ac) return;
  try {
    for (const freq of [55, 82.5]) {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ac.createGain();
      gain.gain.value = 0.015;
      osc.connect(gain).connect(ac.destination);
      osc.start();
    }
  } catch {
    // Silence is a valid fallback.
  }
}

export const sfx = {
  blip() { tone(660, 0.08, 'sine', 0.08); },
  chime() { tone(523.25, 0.35, 'sine', 0.1); tone(783.99, 0.5, 'sine', 0.08, 0.09); tone(1046.5, 0.6, 'sine', 0.06, 0.18); },
  rustle() { noise(0.25, 0.12, 2400); },
  thud() { tone(90, 0.18, 'triangle', 0.16); },
  error() { tone(196, 0.16, 'square', 0.05); tone(155.56, 0.22, 'square', 0.05, 0.1); },
};
