import { formatTime } from './utils.js';

export class UIManager {
  constructor() {
    this.hud = document.getElementById('hud');
    this.hudLevel = document.getElementById('hud-level');
    this.hudShards = document.getElementById('hud-shards');
    this.hudPyrometers = document.getElementById('hud-pyrometers');
    this.hudTimer = document.getElementById('hud-timer');
    this.hudDash = document.getElementById('hud-dash');
    this.pyroFeedback = document.getElementById('pyro-feedback');
    this.feedbackTimer = null;

    this.screens = {
      title: document.getElementById('screen-title'),
      levels: document.getElementById('screen-levels'),
      howto: document.getElementById('screen-howto'),
      pause: document.getElementById('screen-pause'),
      transition: document.getElementById('screen-transition'),
      win: document.getElementById('screen-win'),
      loss: document.getElementById('screen-loss'),
    };
  }

  showScreen(name) {
    Object.values(this.screens).forEach((el) => el.classList.add('hidden'));
    if (name && this.screens[name]) {
      this.screens[name].classList.remove('hidden');
    }
    this.hud.classList.toggle('hidden', name !== null);
  }

  updateHUD(levelName, shardsCollected, totalShards, pyroAligned, totalPyro, elapsed, dashCooldown) {
    this.hudLevel.textContent = levelName;
    this.hudShards.textContent = `${shardsCollected} / ${totalShards}`;
    this.hudPyrometers.textContent = `${pyroAligned} / ${totalPyro}`;
    this.hudTimer.textContent = formatTime(elapsed);
    this.hudDash.textContent = dashCooldown <= 0 ? 'READY' : `${dashCooldown.toFixed(1)}s`;
    this.hudDash.classList.toggle('ready', dashCooldown <= 0);
  }

  showPyroFeedback(text, color = '#ff9f1c') {
    this.pyroFeedback.textContent = text;
    this.pyroFeedback.style.borderColor = color;
    this.pyroFeedback.classList.remove('hidden');
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => {
      this.pyroFeedback.classList.add('hidden');
    }, 1800);
  }

  setWinStats(elapsed, shards, totalShards, deaths) {
    document.getElementById('win-time').textContent = formatTime(elapsed);
    document.getElementById('win-shards').textContent = `${shards} / ${totalShards}`;
    document.getElementById('win-deaths').textContent = String(deaths);
  }

  setLossReason(reason) {
    document.getElementById('loss-reason').textContent = reason;
  }
}
