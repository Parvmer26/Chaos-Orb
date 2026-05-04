let ctx: AudioContext | null = null;
let sfxVolume = 0.7;
let musicVolume = 0.4;
let tensionOsc: OscillatorNode | null = null;
let tensionGain: GainNode | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function resume() {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
}

function vol(base: number) { return base * sfxVolume; }

function playTone(freq: number, type: OscillatorType, duration: number, volume = 0.3, startOffset = 0, freqEnd?: number) {
  if (sfxVolume === 0) return;
  resume();
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + startOffset);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, c.currentTime + startOffset + duration);
  gain.gain.setValueAtTime(volume, c.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startOffset + duration);
  osc.start(c.currentTime + startOffset);
  osc.stop(c.currentTime + startOffset + duration + 0.01);
}

function playNoise(duration: number, volume = 0.2, startOffset = 0, filterFreq = 0) {
  if (sfxVolume === 0) return;
  resume();
  const c = getCtx();
  const bufferSize = Math.ceil(c.sampleRate * duration);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = c.createBufferSource();
  source.buffer = buffer;
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol(volume), c.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startOffset + duration);
  if (filterFreq > 0) {
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, c.currentTime);
    source.connect(filter);
    filter.connect(gain);
  } else {
    source.connect(gain);
  }
  gain.connect(c.destination);
  source.start(c.currentTime + startOffset);
  source.stop(c.currentTime + startOffset + duration + 0.05);
}

export const Audio = {
  setVolumes(sfx: number, music: number) {
    sfxVolume = sfx;
    musicVolume = music;
    if (tensionGain) tensionGain.gain.setValueAtTime(music * 0.12, getCtx().currentTime);
  },

  introStinger() {
    if (sfxVolume === 0 && musicVolume === 0) return;
    resume();
    const c = getCtx();
    const masterVol = Math.max(sfxVolume, musicVolume);

    // Deep bass thud
    const bass = c.createOscillator();
    const bassG = c.createGain();
    bass.type = "sine";
    bass.frequency.setValueAtTime(90, c.currentTime);
    bass.frequency.exponentialRampToValueAtTime(35, c.currentTime + 0.7);
    bassG.gain.setValueAtTime(0, c.currentTime);
    bassG.gain.linearRampToValueAtTime(masterVol * 0.7, c.currentTime + 0.02);
    bassG.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9);
    bass.connect(bassG); bassG.connect(c.destination);
    bass.start(c.currentTime); bass.stop(c.currentTime + 1);

    // Rumble noise
    playNoise(0.4, 0.25 * masterVol, 0, 300);

    // Mid swell
    playTone(180, "sawtooth", 0.5, masterVol * 0.25, 0.05, 80);

    // "WHOOSH" sweep at 0.3s
    const sweep = c.createOscillator();
    const sweepG = c.createGain();
    sweep.type = "sine";
    sweep.frequency.setValueAtTime(200, c.currentTime + 0.3);
    sweep.frequency.exponentialRampToValueAtTime(2000, c.currentTime + 0.65);
    sweepG.gain.setValueAtTime(0, c.currentTime + 0.3);
    sweepG.gain.linearRampToValueAtTime(masterVol * 0.3, c.currentTime + 0.35);
    sweepG.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.7);
    sweep.connect(sweepG); sweepG.connect(c.destination);
    sweep.start(c.currentTime + 0.3); sweep.stop(c.currentTime + 0.75);

    // HIGH STING at ~1.5s (DON'T appears)
    setTimeout(() => {
      playTone(660, "sine", 0.2, masterVol * 0.4);
      playTone(880, "sine", 0.15, masterVol * 0.3, 0.05);
    }, 1500);

    // "RED" SLAM at ~2.1s — big bass hit
    setTimeout(() => {
      const slam = c.createOscillator();
      const slamG = c.createGain();
      slam.type = "sine";
      slam.frequency.setValueAtTime(60, c.currentTime);
      slam.frequency.exponentialRampToValueAtTime(28, c.currentTime + 0.5);
      slamG.gain.setValueAtTime(masterVol * 0.9, c.currentTime);
      slamG.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.7);
      slam.connect(slamG); slamG.connect(c.destination);
      slam.start(c.currentTime); slam.stop(c.currentTime + 0.8);
      playNoise(0.35, 0.3 * masterVol, 0, 800);
      playTone(1200, "sine", 0.1, masterVol * 0.45);
      playTone(1600, "sine", 0.08, masterVol * 0.3, 0.06);
    }, 2100);
  },

  tap() {
    playTone(520, "sine", 0.06, vol(0.12));
  },

  menuClick() {
    playTone(440, "sine", 0.07, vol(0.15));
    playTone(660, "sine", 0.05, vol(0.1), 0.04);
  },

  hover() {
    playTone(600, "sine", 0.04, vol(0.05));
  },

  death() {
    resume();
    const c = getCtx();
    for (let i = 0; i < 6; i++) {
      playTone(380 - i * 50, "sawtooth", 0.4, vol(0.28), i * 0.07, 60);
    }
    playNoise(0.6, vol(0.18), 0, 400);
    // Sub bass punch
    const sub = c.createOscillator();
    const subG = c.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(70, c.currentTime);
    sub.frequency.exponentialRampToValueAtTime(30, c.currentTime + 0.5);
    subG.gain.setValueAtTime(vol(0.55), c.currentTime);
    subG.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.6);
    sub.connect(subG); subG.connect(c.destination);
    sub.start(c.currentTime); sub.stop(c.currentTime + 0.7);
  },

  nearMissHeartbeat() {
    // LUB
    playTone(80, "sine", 0.12, vol(0.35));
    playNoise(0.08, vol(0.12), 0, 150);
    // DUB (slightly quieter, closer together)
    playTone(65, "sine", 0.14, vol(0.28), 0.12);
    playNoise(0.1, vol(0.1), 0.12, 120);
  },

  chaosGlitch() {
    for (let i = 0; i < 7; i++) {
      const t = i * 0.042;
      playTone(120 + Math.random() * 2800, "sawtooth", 0.07, vol(0.2), t);
      if (i % 2 === 0) playNoise(0.05, vol(0.12), t + 0.01);
    }
    // Low punch
    playTone(80, "sine", 0.2, vol(0.3), 0, 40);
  },

  chaosEvent() {
    playTone(200, "sawtooth", 0.08, vol(0.2));
    setTimeout(() => playTone(400, "sawtooth", 0.08, vol(0.15)), 70);
    setTimeout(() => playTone(300, "sawtooth", 0.1, vol(0.12)), 140);
  },

  shopBuy() {
    playTone(523, "sine", 0.08, vol(0.2));
    playTone(784, "sine", 0.12, vol(0.25), 0.08);
    playTone(1047, "sine", 0.18, vol(0.3), 0.17);
    playTone(1320, "sine", 0.15, vol(0.2), 0.28);
  },

  achievementUnlock() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((n, i) => playTone(n, "sine", 0.18, vol(0.22), i * 0.09));
    playNoise(0.4, vol(0.06), 0, 2000);
  },

  dailyReward() {
    const notes = [523, 659, 784, 659, 1047, 1319];
    notes.forEach((n, i) => playTone(n, "sine", 0.15, vol(0.22), i * 0.085));
  },

  warning() {
    playTone(160, "square", 0.14, vol(0.2));
    setTimeout(() => playTone(160, "square", 0.14, vol(0.2)), 200);
  },

  collectPoint() {
    playTone(880, "sine", 0.06, vol(0.1));
    playTone(1100, "sine", 0.05, vol(0.08), 0.05);
  },

  startTension(intensity: number) {
    if (musicVolume === 0) return;
    resume();
    const c = getCtx();
    if (tensionOsc) { try { tensionOsc.stop(); } catch { /* ignore */ } }
    tensionOsc = c.createOscillator();
    tensionGain = c.createGain();
    tensionOsc.type = "sine";
    tensionOsc.frequency.setValueAtTime(30 + intensity * 20, c.currentTime);
    tensionGain.gain.setValueAtTime(0, c.currentTime);
    tensionGain.gain.linearRampToValueAtTime(musicVolume * 0.12, c.currentTime + 0.5);
    tensionOsc.connect(tensionGain);
    tensionGain.connect(c.destination);
    tensionOsc.start(c.currentTime);
  },

  updateTension(intensity: number) {
    if (!tensionOsc || !tensionGain || musicVolume === 0) return;
    const c = getCtx();
    tensionOsc.frequency.linearRampToValueAtTime(30 + intensity * 45, c.currentTime + 0.5);
    tensionGain.gain.linearRampToValueAtTime(musicVolume * (0.05 + intensity * 0.15), c.currentTime + 0.3);
  },

  stopTension() {
    if (!tensionGain || !tensionOsc) return;
    try {
      const c = getCtx();
      tensionGain.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.5);
      tensionOsc.stop(c.currentTime + 0.6);
    } catch { /* ignore */ }
    tensionOsc = null; tensionGain = null;
  },

  bassPulse() {
    playTone(55, "sine", 0.25, vol(0.25), 0, 40);
  },

  fakeWin() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => playTone(n, "sine", 0.2, vol(0.2), i * 0.12));
  },

  glitch() {
    for (let i = 0; i < 8; i++) setTimeout(() => playNoise(0.04, vol(0.15)), i * 30);
  },
};
