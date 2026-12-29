import { randRange } from './utils.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, count, options = {}) {
    const {
      color = '#ff6b35',
      speedMin = 30,
      speedMax = 140,
      angleMin = 0,
      angleMax = Math.PI * 2,
      lifeMin = 0.25,
      lifeMax = 0.65,
      sizeMin = 2,
      sizeMax = 5,
      gravity = 260,
      glow = false,
    } = options;

    for (let i = 0; i < count; i++) {
      const angle = randRange(angleMin, angleMax);
      const speed = randRange(speedMin, speedMax);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: randRange(lifeMin, lifeMax),
        maxLife: 0,
        size: randRange(sizeMin, sizeMax),
        color,
        gravity,
        glow,
      });
      this.particles[this.particles.length - 1].maxLife = this.particles[this.particles.length - 1].life;
    }
  }

  emitJump(x, y) {
    this.emit(x, y, 8, {
      color: '#d8d0e5',
      speedMin: 25,
      speedMax: 90,
      angleMin: Math.PI + 0.3,
      angleMax: Math.PI * 2 - 0.3,
      lifeMin: 0.18,
      lifeMax: 0.4,
      sizeMin: 2,
      sizeMax: 4,
      gravity: 120,
    });
  }

  emitRunInk(x, y) {
    this.emit(x, y, 2, {
      color: '#1b1526',
      speedMin: 15,
      speedMax: 55,
      angleMin: Math.PI + 0.2,
      angleMax: Math.PI * 2 - 0.2,
      lifeMin: 0.16,
      lifeMax: 0.32,
      sizeMin: 1.8,
      sizeMax: 3.4,
      gravity: 180,
    });
  }

  emitLandInk(x, y) {
    this.emit(x, y, 10, {
      color: '#1b1526',
      speedMin: 35,
      speedMax: 110,
      angleMin: Math.PI + 0.15,
      angleMax: Math.PI * 2 - 0.15,
      lifeMin: 0.2,
      lifeMax: 0.42,
      sizeMin: 2,
      sizeMax: 4.5,
      gravity: 220,
    });
  }

  emitDash(x, y, dir) {
    this.emit(x, y, 14, {
      color: '#ff7b3d',
      speedMin: 60,
      speedMax: 180,
      angleMin: dir > 0 ? Math.PI - 0.5 : -0.5,
      angleMax: dir > 0 ? Math.PI + 0.5 : 0.5,
      lifeMin: 0.2,
      lifeMax: 0.45,
      sizeMin: 2.5,
      sizeMax: 5.5,
      gravity: 20,
      glow: true,
    });
  }

  emitCollect(x, y) {
    this.emit(x, y, 16, {
      color: '#ffb703',
      speedMin: 50,
      speedMax: 160,
      lifeMin: 0.3,
      lifeMax: 0.65,
      sizeMin: 2,
      sizeMax: 4.5,
      gravity: -40,
      glow: true,
    });
  }

  emitDeath(x, y) {
    this.emit(x, y, 28, {
      color: '#ff4d2e',
      speedMin: 80,
      speedMax: 260,
      lifeMin: 0.35,
      lifeMax: 0.85,
      sizeMin: 3,
      sizeMax: 6.5,
      gravity: 340,
      glow: true,
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  draw(ctx, camX, camY) {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y - camY, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  clear() {
    this.particles.length = 0;
  }
}
