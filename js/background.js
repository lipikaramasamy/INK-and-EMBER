import { randRange } from './utils.js';

export class Background {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.embers = Array.from({ length: 36 }, () => ({
      x: randRange(0, width),
      y: randRange(0, height),
      size: randRange(1.2, 3.2),
      speedY: randRange(14, 38),
      speedX: randRange(-10, 10),
      alpha: randRange(0.25, 0.75),
    }));
  }

  update(dt) {
    for (const e of this.embers) {
      e.y -= e.speedY * dt;
      e.x += e.speedX * dt;
      if (e.y < -10) {
        e.y = this.height + 10;
        e.x = randRange(0, this.width);
      }
      if (e.x < -10) e.x = this.width + 10;
      if (e.x > this.width + 10) e.x = -10;
    }
  }

  draw(ctx, camX, camY, isFinal) {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (isFinal) {
      grad.addColorStop(0, '#120914');
      grad.addColorStop(0.65, '#25101c');
      grad.addColorStop(1, '#3d1614');
    } else {
      grad.addColorStop(0, '#0d0b16');
      grad.addColorStop(0.7, '#181326');
      grad.addColorStop(1, '#261a2e');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Distant ink peaks (parallax)
    this.drawMountainLayer(ctx, camX * 0.12, '#130f1d', 320, 110);
    this.drawMountainLayer(ctx, camX * 0.25, '#1a1426', 380, 80);

    // Floating ambient embers
    ctx.save();
    for (const e of this.embers) {
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = isFinal ? '#ff6b35' : '#ff9f1c';
      ctx.shadowColor = '#ff6b35';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawMountainLayer(ctx, offsetX, color, baseY, amp) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    const step = 120;
    const start = Math.floor(offsetX / step) * step;
    for (let x = start - step; x <= offsetX + this.width + step; x += step) {
      const h = Math.sin(x * 0.008) * amp * 0.6 + Math.cos(x * 0.017) * amp * 0.4;
      ctx.lineTo(x - offsetX, baseY - Math.abs(h));
    }
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
  }
}
