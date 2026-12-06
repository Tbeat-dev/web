// Lightweight 8-bit Web Audio synthesizer for game sound effects

class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freqStart, freqEnd, duration = 0.08, type = 'square', gainVal = 0.05, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  play(effect) {
    if (this.muted) return;
    switch (effect) {
      case 'plant':
        this.tone(180, 320, 0.09, 'triangle', 0.08);
        break;
      case 'dig':
        this.tone(240, 110, 0.09, 'square', 0.05);
        break;
      case 'sun':
        this.tone(660, 880, 0.08, 'sine', 0.07);
        this.tone(880, 1180, 0.12, 'sine', 0.06, 0.06);
        break;
      case 'shoot':
        this.tone(420, 220, 0.06, 'square', 0.03);
        break;
      case 'hit':
        this.tone(190, 95, 0.05, 'triangle', 0.045);
        break;
      case 'clang':
        this.tone(720, 480, 0.07, 'square', 0.045);
        break;
      case 'ice':
        this.tone(920, 620, 0.08, 'sine', 0.04);
        break;
      case 'boom':
        this.tone(130, 32, 0.35, 'sawtooth', 0.11);
        this.tone(90, 28, 0.42, 'square', 0.08, 0.04);
        break;
      case 'mower':
        this.tone(110, 165, 0.25, 'sawtooth', 0.07);
        break;
      case 'chomp':
        this.tone(150, 90, 0.06, 'sawtooth', 0.03);
        break;
      case 'wave':
        this.tone(280, 420, 0.18, 'sawtooth', 0.06);
        this.tone(420, 560, 0.24, 'sawtooth', 0.06, 0.15);
        break;
      case 'win':
        this.tone(523, 523, 0.11, 'square', 0.06, 0);
        this.tone(659, 659, 0.11, 'square', 0.06, 0.12);
        this.tone(784, 784, 0.12, 'square', 0.06, 0.24);
        this.tone(1046, 1046, 0.28, 'square', 0.07, 0.36);
        break;
      case 'lose':
        this.tone(330, 280, 0.18, 'sawtooth', 0.07, 0);
        this.tone(270, 210, 0.22, 'sawtooth', 0.07, 0.18);
        this.tone(200, 110, 0.38, 'sawtooth', 0.08, 0.38);
        break;
      default:
        break;
    }
  }
}

export const soundFX = new SoundFX();
