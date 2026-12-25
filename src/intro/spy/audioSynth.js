/**
 * Procedural Web Audio cartoon SFX synthesizer — muted by default (toggle with M).
 * Zero external audio URLs.
 */
export class AudioSynth {
  constructor() {
    this.muted = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (!m) this.ensureCtx();
  }

  tone(f0, f1, dur, type = 'sine', gain = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f0), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.025);
  }

  pop() {
    this.tone(220, 680, 0.1, 'triangle', 0.1);
  }

  squelch() {
    this.tone(390, 92, 0.24, 'sawtooth', 0.07);
    this.tone(210, 70, 0.28, 'triangle', 0.09, 0.03);
  }

  boing() {
    this.tone(145, 510, 0.14, 'sine', 0.09);
    this.tone(510, 210, 0.15, 'sine', 0.07, 0.11);
    this.tone(210, 410, 0.12, 'sine', 0.06, 0.22);
  }

  stairClatter(stepIndex = 0) {
    const base = 360 - stepIndex * 22;
    this.tone(base, base * 0.45, 0.08, 'square', 0.045);
    this.tone(base * 1.6, base * 0.7, 0.06, 'triangle', 0.05, 0.02);
  }

  bananaZip() {
    this.tone(280, 1180, 0.16, 'sine', 0.08);
    this.tone(1180, 180, 0.18, 'triangle', 0.07, 0.12);
  }

  squawk() {
    this.tone(640, 1020, 0.07, 'square', 0.042);
    this.tone(1020, 480, 0.11, 'square', 0.038, 0.065);
    this.tone(760, 1120, 0.06, 'square', 0.032, 0.18);
  }

  keyClink() {
    this.tone(1420, 1680, 0.08, 'triangle', 0.07);
    this.tone(1980, 1860, 0.12, 'sine', 0.06, 0.06);
  }

  creak() {
    this.tone(180, 128, 0.24, 'sawtooth', 0.03);
    this.tone(132, 168, 0.18, 'sawtooth', 0.025, 0.16);
  }

  pickup() {
    this.tone(460, 690, 0.08, 'triangle', 0.075);
    this.tone(690, 960, 0.13, 'sine', 0.08, 0.07);
  }

  fanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f * 1.01, 0.24, 'triangle', 0.08, i * 0.095);
    });
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
