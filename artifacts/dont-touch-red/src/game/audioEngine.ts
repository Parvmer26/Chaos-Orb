let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function resume() {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
}

function playTone(freq: number, type: OscillatorType, duration: number, volume = 0.3, detune = 0) {
  resume();
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  osc.detune.setValueAtTime(detune, c.currentTime);
  gain.gain.setValueAtTime(volume, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + duration);
}

function playNoise(duration: number, volume = 0.2) {
  resume();
  const c = getCtx();
  const bufferSize = c.sampleRate * duration;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = c.createBufferSource();
  source.buffer = buffer;
  const gain = c.createGain();
  source.connect(gain);
  gain.connect(c.destination);
  gain.gain.setValueAtTime(volume, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  source.start();
  source.stop(c.currentTime + duration);
}

export const Audio = {
  tap() {
    playTone(440, "sine", 0.05, 0.15);
  },

  move() {
    playTone(880, "sine", 0.02, 0.03);
  },

  death() {
    resume();
    const c = getCtx();
    for (let i = 0; i < 5; i++) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440 - i * 60, c.currentTime + i * 0.08);
      osc.frequency.exponentialRampToValueAtTime(80, c.currentTime + i * 0.08 + 0.3);
      gain.gain.setValueAtTime(0.3, c.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.08 + 0.4);
      osc.start(c.currentTime + i * 0.08);
      osc.stop(c.currentTime + i * 0.08 + 0.5);
    }
    playNoise(0.5, 0.1);
  },

  chaosEvent() {
    playTone(200, "sawtooth", 0.1, 0.2);
    setTimeout(() => playTone(400, "sawtooth", 0.1, 0.15), 80);
    setTimeout(() => playTone(600, "sawtooth", 0.1, 0.1), 160);
  },

  collectPoint() {
    playTone(660, "sine", 0.08, 0.1);
    setTimeout(() => playTone(880, "sine", 0.08, 0.1), 60);
  },

  warning() {
    playTone(150, "square", 0.15, 0.2);
    setTimeout(() => playTone(150, "square", 0.15, 0.2), 200);
  },

  glitch() {
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        playNoise(0.04, 0.15);
      }, i * 30);
    }
  },

  fakeWin() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => {
      setTimeout(() => playTone(note, "sine", 0.2, 0.2), i * 120);
    });
  },

  shopBuy() {
    playTone(523, "sine", 0.1, 0.2);
    setTimeout(() => playTone(784, "sine", 0.15, 0.25), 100);
    setTimeout(() => playTone(1047, "sine", 0.2, 0.3), 200);
  },

  menuClick() {
    playTone(300, "sine", 0.06, 0.12);
  },

  nearMiss() {
    playTone(1200, "sine", 0.03, 0.08);
  },

  dailyReward() {
    const notes = [523, 659, 784, 659, 1047];
    notes.forEach((n, i) => setTimeout(() => playTone(n, "sine", 0.15, 0.2), i * 100));
  },
};
