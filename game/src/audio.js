// Sound, synthesised live with WebAudio: no audio files to load.
// Footsteps on stone, a firefly chime, a thorn sting, the gate bell.

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.stepFlip = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  tone(freq, seconds, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, gain = 0.05, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(amp).connect(this.ctx.destination);
    src.start(t0);
  }

  footstep() {
    this.stepFlip = !this.stepFlip;
    this.noise(0.07, 0.035);
    this.tone(this.stepFlip ? 140 : 118, 0.07, "triangle", 0.03);
  }

  hedgeBump() {
    this.noise(0.12, 0.05);
    this.tone(84, 0.12, "triangle", 0.045, 60);
  }

  fireflyChime(count) {
    const scale = [660, 740, 880, 990, 1175];
    const note = scale[Math.min(count - 1, scale.length - 1)] || 660;
    this.tone(note, 0.5, "sine", 0.09);
    this.tone(note * 2, 0.35, "sine", 0.035, null, 0.05);
  }

  thornSting() {
    this.tone(320, 0.22, "sawtooth", 0.05, 150);
    this.noise(0.16, 0.06);
  }

  chalkMark() {
    this.noise(0.14, 0.045);
    this.tone(520, 0.1, "triangle", 0.025, 700);
  }

  lanternFlare() {
    this.tone(240, 0.55, "sine", 0.07, 720);
    this.noise(0.4, 0.025);
  }

  hintSpark() {
    [880, 1100, 1320].forEach((f, i) => this.tone(f, 0.22, "sine", 0.05, null, i * 0.09));
  }

  gateLocked() {
    this.tone(196, 0.3, "square", 0.035);
    this.tone(147, 0.4, "square", 0.03, null, 0.14);
  }

  gateBell() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this.tone(f, 0.9, "sine", 0.08, null, i * 0.13));
    this.tone(1568, 1.1, "sine", 0.03, null, 0.52);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
