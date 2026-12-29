import { randRange } from './utils.js';

export class Background {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.embers = Array.from({ length: 32 }, () => ({
      x: randRange(0, width),
      y: randRange(0, height),
      size: randRange(1.2, 3.0),
      speedY: randRange(10, 28),
      speedX: randRange(-8, 8),
      alpha: randRange(0.25, 0.65),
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
    // Warm parchment studio sky
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (isFinal) {
      grad.addColorStop(0, '#2a1814');
      grad.addColorStop(0.55, '#46251a');
      grad.addColorStop(1, '#6b2c16');
    } else {
      grad.addColorStop(0, '#e8d5b0');
      grad.addColorStop(0.65, '#dcc191');
      grad.addColorStop(1, '#caa670');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle scrolling studio grid / drafting lines
    ctx.save();
    ctx.strokeStyle = isFinal ? 'rgba(255, 159, 28, 0.06)' : 'rgba(42, 29, 23, 0.07)';
    ctx.lineWidth = 1;
    const gridSize = 64;
    const offsetX = -(camX * 0.2) % gridSize;
    const offsetY = -(camY * 0.2) % gridSize;
    for (let x = offsetX; x < this.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = offsetY; y < this.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Parallax studio silhouettes (distant ink bottles & brushes)
    this.drawStudioSilhouettes(ctx, camX * 0.18, isFinal);

    // Floating warm ember motes
    ctx.save();
    for (const e of this.embers) {
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = isFinal ? '#ff6b35' : '#d9531e';
      ctx.shadowColor = '#ff6b35';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle parchment & ember vignette
    ctx.save();
    const vig = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      this.height * 0.35,
      this.width / 2,
      this.height / 2,
      this.width * 0.72
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, isFinal ? 'rgba(20, 6, 4, 0.45)' : 'rgba(42, 29, 23, 0.25)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  drawStudioSilhouettes(ctx, offsetX, isFinal) {
    ctx.save();
    ctx.fillStyle = isFinal ? 'rgba(20, 10, 8, 0.32)' : 'rgba(42, 29, 23, 0.11)';
    const spacing = 280;
    const start = Math.floor(offsetX / spacing) * spacing;
    for (let x = start - spacing; x <= offsetX + this.width + spacing; x += spacing) {
      const sx = x - offsetX;
      // Giant background inkwell silhouette
      ctx.fillRect(sx + 20, this.height - 130, 56, 90);
      ctx.fillRect(sx + 34, this.height - 150, 28, 20);
      // Giant background brush silhouette
      ctx.save();
      ctx.translate(sx + 150, this.height - 180);
      ctx.rotate(-0.18);
      ctx.fillRect(-5, 0, 10, 170);
      ctx.beginPath();
      ctx.ellipse(0, -14, 9, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
