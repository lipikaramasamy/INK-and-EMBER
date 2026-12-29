export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicMuted = false;
    this.musicTimer = null;
    this.musicStep = 0;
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

  toggleMusic() {
    this.musicMuted = !this.musicMuted;
    if (this.musicMuted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.musicMuted;
  }

  startMusic() {
    if (this.musicMuted || this.musicTimer) return;
    this.ensureContext();
    const scale = [220, 261.63, 293.66, 329.63, 392.0, 440.0];
    this.musicTimer = setInterval(() => {
      if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
      const note = scale[this.musicStep % scale.length];
      this.musicStep++;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note * 0.5, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    }, 520);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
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

  step() {
    this.playTone(130, 90, 0.05, 'triangle', 0.05);
  }

  land() {
    this.playTone(160, 75, 0.09, 'sine', 0.11);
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

  fail(levelIndex = 0) {
    if (this.muted) return;
    this.ensureContext();
    const motifs = [
      [260, 190, 130],
      [280, 210, 140],
      [300, 200, 110],
      [320, 220, 100],
      [350, 240, 90],
    ];
    const notes = motifs[levelIndex % motifs.length];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 0.75, 0.22, 'sawtooth', 0.13), idx * 110);
    });
  }

  win(levelIndex = 0) {
    if (this.muted) return;
    this.ensureContext();
    const motifs = [
      [523.25, 659.25, 783.99],
      [587.33, 739.99, 880.0],
      [659.25, 783.99, 987.77],
      [698.46, 880.0, 1046.5],
      [523.25, 659.25, 783.99, 1046.5],
    ];
    const notes = motifs[levelIndex % motifs.length];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.02, 0.22, 'triangle', 0.13), idx * 90);
    });
  }
}
