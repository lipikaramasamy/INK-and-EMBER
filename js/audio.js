export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freqStart, freqEnd, duration, type = 'sine', volume = 0.14) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  jump() {
    this.playTone(240, 520, 0.12, 'triangle', 0.14);
  }

  doubleJump() {
    this.playTone(340, 720, 0.13, 'triangle', 0.14);
  }

  dash() {
    this.playTone(520, 140, 0.14, 'sawtooth', 0.1);
  }

  collect() {
    this.playTone(580, 980, 0.15, 'sine', 0.13);
  }

  checkpoint() {
    this.playTone(440, 880, 0.22, 'triangle', 0.14);
  }

  hurt() {
    this.playTone(220, 70, 0.24, 'sawtooth', 0.16);
  }

  win() {
    if (this.muted) return;
    this.ensureContext();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.02, 0.22, 'triangle', 0.13), idx * 90);
    });
  }
}
