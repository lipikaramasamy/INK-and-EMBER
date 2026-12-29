import { InputHandler } from './input.js';
import { Camera } from './camera.js';
import { ParticleSystem } from './particles.js';
import { SoundManager } from './audio.js';
import { Player } from './player.js';
import { Level } from './level.js';
import { Background } from './background.js';
import { UIManager } from './ui.js';
import { TUTORIAL_LEVEL } from './levels/tutorial.js';
import { LEVEL_2 } from './levels/level2.js';
import { LEVEL_3 } from './levels/level3.js';
import { LEVEL_4 } from './levels/level4.js';
import { FINAL_LEVEL } from './levels/final.js';

const LEVEL_DATA = [TUTORIAL_LEVEL, LEVEL_2, LEVEL_3, LEVEL_4, FINAL_LEVEL];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new InputHandler();
    this.input.registerCanvasClick(canvas);
    this.camera = new Camera(canvas.width, canvas.height);
    this.particles = new ParticleSystem();
    this.audio = new SoundManager();
    this.background = new Background(canvas.width, canvas.height);
    this.ui = new UIManager();

    this.state = 'title'; // 'title' | 'playing' | 'paused' | 'transition' | 'win' | 'loss'
    this.levelIndex = 0;
    this.level = null;
    this.player = null;

    this.totalElapsed = 0;
    this.deaths = 0;
    this.totalShardsCollected = 0;
    this.totalShardsPossible = LEVEL_DATA.reduce((sum, l) => sum + l.shards.length, 0);
    this.animTime = 0;
    this.unlockedUpTo = Number(localStorage.getItem('ink_ember_unlocked') ?? 0);

    this.bindUI();
    this.ui.updateLevelSelect(this.unlockedUpTo);
    this.loadLevel(0, false);
    this.ui.showScreen('title');
  }

  bindUI() {
    document.getElementById('btn-start').addEventListener('click', () => this.startNewRun(0));
    document.getElementById('btn-select-level').addEventListener('click', () => this.ui.showScreen('levels'));
    document.getElementById('btn-howto').addEventListener('click', () => this.ui.showScreen('howto'));
    document.getElementById('btn-levels-back').addEventListener('click', () => this.ui.showScreen('title'));
    document.getElementById('btn-howto-back').addEventListener('click', () => this.ui.showScreen('title'));
    document.getElementById('btn-level-1').addEventListener('click', () => this.startNewRun(0));
    document.getElementById('btn-level-2').addEventListener('click', () => this.startNewRun(1));
    document.getElementById('btn-level-3').addEventListener('click', () => this.startNewRun(2));
    document.getElementById('btn-level-4').addEventListener('click', () => this.startNewRun(3));
    document.getElementById('btn-level-5').addEventListener('click', () => this.startNewRun(4));

    document.getElementById('btn-resume').addEventListener('click', () => this.setPaused(false));
    document.getElementById('btn-restart-level').addEventListener('click', () => {
      this.loadLevel(this.levelIndex, true);
      this.setPaused(false);
    });
    document.getElementById('btn-quit').addEventListener('click', () => this.goToTitle());
    document.getElementById('btn-next-level').addEventListener('click', () => {
      const nextIdx = Math.min(this.levelIndex + 1, LEVEL_DATA.length - 1);
      this.loadLevel(nextIdx, true);
      this.state = 'playing';
      this.ui.showScreen(null);
    });
    document.getElementById('btn-transition-menu').addEventListener('click', () => this.goToTitle());
    document.getElementById('btn-play-again').addEventListener('click', () => this.startNewRun(0));
    document.getElementById('btn-win-title').addEventListener('click', () => this.goToTitle());
    document.getElementById('btn-retry').addEventListener('click', () => {
      this.loadLevel(this.levelIndex, true);
      this.state = 'playing';
      this.ui.showScreen(null);
    });
    document.getElementById('btn-loss-title').addEventListener('click', () => this.goToTitle());

    document.getElementById('btn-pause').addEventListener('click', () => {
      if (this.state === 'playing') this.setPaused(true);
      else if (this.state === 'paused') this.setPaused(false);
    });

    const muteBtn = document.getElementById('btn-mute');
    const menuSoundBtn = document.getElementById('btn-menu-sound');
    const toggleSound = () => {
      const muted = this.audio.toggleMute();
      muteBtn.textContent = muted ? '🔇' : '🔊';
      menuSoundBtn.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    };
    muteBtn.addEventListener('click', toggleSound);
    menuSoundBtn.addEventListener('click', toggleSound);

    const musicBtn = document.getElementById('btn-music');
    const menuMusicBtn = document.getElementById('btn-menu-music');
    const toggleMusic = () => {
      const muted = this.audio.toggleMusic();
      musicBtn.textContent = muted ? '🔇' : '🎵';
      menuMusicBtn.textContent = muted ? 'Music: OFF' : 'Music: ON';
    };
    musicBtn.addEventListener('click', toggleMusic);
    menuMusicBtn.addEventListener('click', toggleMusic);
  }

  startNewRun(startIndex = 0) {
    this.audio.ensureContext();
    this.audio.startMusic();
    this.totalElapsed = 0;
    this.deaths = 0;
    this.totalShardsCollected = 0;
    this.loadLevel(startIndex, true);
    this.state = 'playing';
    this.ui.showScreen(null);
  }

  goToTitle() {
    this.state = 'title';
    this.loadLevel(0, false);
    this.ui.showScreen('title');
  }

  setPaused(paused) {
    if (paused && this.state === 'playing') {
      this.state = 'paused';
      this.ui.showScreen('pause');
    } else if (!paused && this.state === 'paused') {
      this.state = 'playing';
      this.ui.showScreen(null);
    }
  }

  loadLevel(index, resetParticles = true) {
    this.levelIndex = index;
    this.level = new Level(LEVEL_DATA[index]);
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.camera.snap(this.player.x, this.player.y, this.level.width, this.level.height);
    if (resetParticles) this.particles.clear();
  }

  handlePlayerDeath() {
    this.deaths++;
    this.audio.hurt();
    this.camera.shake(9, 0.28);
    this.particles.emitDeath(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2);

    // In Level 5 (Rising Ember), if the ember tide caught you or you die, show loss screen
    if (this.level.risingEmber && this.player.y + this.player.h > this.level.emberY) {
      this.audio.fail(this.levelIndex);
      this.state = 'loss';
      this.ui.setLossReason('The rising ember tide claimed you!');
      this.ui.renderProgress('loss-progress', this.levelIndex, this.unlockedUpTo, false);
      this.ui.showScreen('loss');
      return;
    }

    // Respawn at last checkpoint
    this.level.resetDynamic();
    this.player.reset(this.player.spawnX, this.player.spawnY);
    this.camera.snap(this.player.x, this.player.y, this.level.width, this.level.height);
  }

  update(dt) {
    this.animTime += dt;
    this.background.update(dt);

    if (this.input.pausePressed) {
      if (this.state === 'playing') this.setPaused(true);
      else if (this.state === 'paused') this.setPaused(false);
    }

    if (this.state === 'playing') {
      if (this.input.restartPressed) {
        this.loadLevel(this.levelIndex, true);
      }

      this.totalElapsed += dt;
      this.player.update(dt, this.input, this.level.platforms, this.particles, this.audio);
      const camOffset = this.camera.getOffset();
      const outcome = this.level.update(
        dt,
        this.player,
        this.particles,
        this.audio,
        this.camera,
        this.input,
        camOffset,
        (msg, col) => this.ui.showPyroFeedback(msg, col)
      );

      this.particles.update(dt);
      this.camera.follow(
        this.player.x + this.player.w / 2,
        this.player.y + this.player.h / 2,
        this.level.width,
        this.level.height,
        dt
      );

      const collectedHere = this.level.shards.filter((s) => s.collected).length;
      const pyroAligned = this.level.pyrometers.filter((p) => p.aligned).length;
      const kilnTemp = this.level.kilns.length
        ? Math.max(...this.level.kilns.map((k) => k.temp))
        : null;
      this.ui.updateHUD(
        this.level.name,
        collectedHere,
        this.level.shards.length,
        pyroAligned,
        this.level.pyrometers.length,
        kilnTemp,
        this.player.battery1,
        this.player.battery2,
        this.totalElapsed,
        this.player.dashCooldown
      );

      if (outcome === 'dead') {
        this.handlePlayerDeath();
      } else if (outcome === 'melted') {
        this.deaths++;
        this.audio.fail(this.levelIndex);
        this.state = 'loss';
        this.ui.setLossReason('The Fragile Core melted in the Kiln Zone!');
        this.ui.renderProgress('loss-progress', this.levelIndex, this.unlockedUpTo, false);
        this.ui.showScreen('loss');
      } else if (outcome === 'win') {
        this.totalShardsCollected += collectedHere;
        this.audio.win(this.levelIndex);
        if (this.levelIndex < LEVEL_DATA.length - 1) {
          if (this.levelIndex + 1 > this.unlockedUpTo) {
            this.unlockedUpTo = this.levelIndex + 1;
            localStorage.setItem('ink_ember_unlocked', String(this.unlockedUpTo));
            this.ui.updateLevelSelect(this.unlockedUpTo);
          }
          this.state = 'transition';
          this.ui.showScreen('transition');
        } else {
          this.state = 'win';
          this.ui.setWinStats(
            this.totalElapsed,
            this.totalShardsCollected,
            this.totalShardsPossible,
            this.deaths
          );
          this.ui.renderProgress('win-progress', this.levelIndex, this.unlockedUpTo, true);
          this.ui.showScreen('win');
        }
      }
    }

    this.input.endFrame();
  }

  draw() {
    const cam = this.camera.getOffset();
    const isFinal = this.levelIndex === LEVEL_DATA.length - 1;

    this.background.draw(this.ctx, cam.x, cam.y, isFinal);
    if (this.level) {
      this.level.draw(this.ctx, cam.x, cam.y, this.animTime);
    }
    if (this.player) {
      this.player.draw(this.ctx, cam.x, cam.y);
    }
    this.particles.draw(this.ctx, cam.x, cam.y);
  }
}
