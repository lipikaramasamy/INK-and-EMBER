import { formatTime } from './utils.js';

export class UIManager {
  constructor() {
    this.hud = document.getElementById('hud');
    this.hudLevel = document.getElementById('hud-level');
    this.hudShards = document.getElementById('hud-shards');
    this.hudPyrometers = document.getElementById('hud-pyrometers');
    this.hudKilnPill = document.getElementById('hud-kiln-pill');
    this.hudKiln = document.getElementById('hud-kiln');
    this.bat1Fill = document.getElementById('bat1-fill');
    this.bat1Pct = document.getElementById('bat1-pct');
    this.bat2Fill = document.getElementById('bat2-fill');
    this.bat2Pct = document.getElementById('bat2-pct');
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

  updateHUD(levelName, shardsCollected, totalShards, pyroAligned, totalPyro, kilnTemp, bat1, bat2, elapsed, dashCooldown) {
    this.hudLevel.textContent = levelName;
    this.hudShards.textContent = `${shardsCollected} / ${totalShards}`;
    this.hudPyrometers.textContent = `${pyroAligned} / ${totalPyro}`;
    if (kilnTemp !== null) {
      this.hudKilnPill.classList.remove('hidden', 'kiln-warn', 'kiln-danger');
      this.hudKiln.textContent = `${Math.round(kilnTemp)}°C`;
      if (kilnTemp >= 850) this.hudKilnPill.classList.add('kiln-danger');
      else if (kilnTemp >= 650) this.hudKilnPill.classList.add('kiln-warn');
    } else {
      this.hudKilnPill.classList.add('hidden');
    }

    const b1 = Math.round(bat1);
    const b2 = Math.round(bat2);
    this.bat1Fill.style.width = `${b1}%`;
    this.bat1Pct.textContent = `${b1}%`;
    this.bat1Fill.classList.toggle('low', b1 < 35);

    this.bat2Fill.style.width = `${b2}%`;
    this.bat2Pct.textContent = `${b2}%`;
    this.bat2Fill.classList.toggle('low', b2 < 35);

    this.hudTimer.textContent = formatTime(elapsed);
    const noEnergy = b1 <= 0 || b2 <= 0;
    this.hudDash.textContent = noEnergy ? 'EMPTY' : dashCooldown <= 0 ? 'READY' : `${dashCooldown.toFixed(1)}s`;
    this.hudDash.classList.toggle('ready', !noEnergy && dashCooldown <= 0);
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

  renderProgress(containerId, currentLevelIndex, unlockedUpTo, allCleared = false) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const numerals = ['I', 'II', 'III', 'IV', 'V'];
    el.innerHTML = numerals
      .map((num, idx) => {
        const isCleared = allCleared || idx < unlockedUpTo;
        const isCurrent = !allCleared && idx === currentLevelIndex;
        const cls = isCleared ? 'cleared' : isCurrent ? 'current' : '';
        const icon = isCleared ? '✓' : isCurrent ? '●' : '🔒';
        return `<span class="chapter-pill ${cls}">Ch.${num} ${icon}</span>`;
      })
      .join('');
  }

  updateLevelSelect(unlockedUpTo) {
    for (let i = 0; i < 5; i++) {
      const btn = document.getElementById(`btn-level-${i + 1}`);
      const badge = document.getElementById(`lock-${i}`);
      if (!btn || !badge) continue;
      const unlocked = i <= unlockedUpTo;
      btn.disabled = !unlocked;
      btn.classList.toggle('locked', !unlocked);
      badge.textContent = unlocked ? 'UNLOCKED' : '🔒 LOCKED';
    }
  }
}
