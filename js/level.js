import { aabbOverlap } from './utils.js';

export const FILAMENT_COLORS = [
  { name: 'Ember Orange', hex: '#ff6b35' },
  { name: 'Solar Gold', hex: '#ffb703' },
  { name: 'Cyan Flame', hex: '#00e5ff' },
  { name: 'Arcane Violet', hex: '#d946ef' },
];

export class Platform {
  constructor({ x, y, w, h, type = 'solid', moveX = 0, moveY = 0, speed = 1.5 }) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.w = w;
    this.h = h;
    this.type = type; // 'solid' | 'moving' | 'crumble'
    this.solid = true;
    this.moveX = moveX;
    this.moveY = moveY;
    this.speed = speed;
    this.phase = 0;
    this.dx = 0;
    this.dy = 0;

    // Crumble state
    this.crumbleState = 'idle'; // 'idle' | 'shaking' | 'gone'
    this.crumbleTimer = 0;
  }

  onLand() {
    if (this.type === 'crumble' && this.crumbleState === 'idle') {
      this.crumbleState = 'shaking';
      this.crumbleTimer = 0.55;
    }
  }

  update(dt) {
    this.dx = 0;
    this.dy = 0;

    if (this.type === 'moving') {
      const prevX = this.x;
      const prevY = this.y;
      this.phase += dt * this.speed;
      this.x = this.startX + Math.sin(this.phase) * this.moveX;
      this.y = this.startY + Math.sin(this.phase) * this.moveY;
      this.dx = this.x - prevX;
      this.dy = this.y - prevY;
    } else if (this.type === 'crumble') {
      if (this.crumbleState === 'shaking') {
        this.crumbleTimer -= dt;
        if (this.crumbleTimer <= 0) {
          this.crumbleState = 'gone';
          this.solid = false;
          this.crumbleTimer = 2.6;
        }
      } else if (this.crumbleState === 'gone') {
        this.crumbleTimer -= dt;
        if (this.crumbleTimer <= 0) {
          this.crumbleState = 'idle';
          this.solid = true;
        }
      }
    }
  }

  draw(ctx, camX, camY) {
    if (this.crumbleState === 'gone') return;

    let ox = 0;
    if (this.crumbleState === 'shaking') {
      ox = (Math.random() - 0.5) * 4;
    }

    const x = this.x - camX + ox;
    const y = this.y - camY;

    ctx.save();
    if (this.type === 'moving') {
      ctx.fillStyle = '#231d33';
      ctx.strokeStyle = '#ff9f1c';
    } else if (this.type === 'crumble') {
      ctx.fillStyle = '#2a1822';
      ctx.strokeStyle = '#ff4d2e';
    } else {
      ctx.fillStyle = '#181523';
      ctx.strokeStyle = '#3d3354';
    }

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, this.w, this.h, 4);
    ctx.fill();
    ctx.stroke();

    // Top ember/ink trim
    ctx.fillStyle = this.type === 'crumble' ? '#ff4d2e' : this.type === 'moving' ? '#ff9f1c' : '#ff6b35';
    ctx.globalAlpha = this.type === 'solid' ? 0.45 : 0.85;
    ctx.fillRect(x + 2, y + 1, this.w - 4, 3);
    ctx.restore();
  }
}

export class Level {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.subtitle = data.subtitle;
    this.width = data.width;
    this.height = data.height;
    this.spawn = { ...data.spawn };
    this.portal = { ...data.portal, w: 38, h: 56 };
    this.hints = data.hints || [];
    this.risingEmber = data.risingEmber ? { ...data.risingEmber } : null;

    this.platforms = data.platforms.map((p) => new Platform(p));
    this.spikes = data.spikes.map((s) => ({ ...s }));
    this.inkSpills = (data.inkSpills || []).map((sp) => ({
      ...sp,
      startX: sp.x,
      startY: sp.y,
      w: sp.w ?? 38,
      h: sp.h ?? 16,
      pattern: sp.pattern ?? 'patrol', // 'patrol' | 'sine' | 'leap'
      rangeX: sp.rangeX ?? 80,
      rangeY: sp.rangeY ?? 0,
      speed: sp.speed ?? 2,
      phase: sp.phase ?? 0,
    }));
    this.killZones = data.killZones ? data.killZones.map((k) => ({ ...k })) : [];
    this.props = data.props ? data.props.map((p) => ({ ...p })) : [];
    this.shards = data.shards.map((s) => ({ ...s, w: 18, h: 18, collected: false }));
    this.checkpoints = data.checkpoints.map((c) => ({ ...c, w: 26, h: 42, active: false }));
    this.pyrometers = (data.pyrometers || []).map((p) => ({
      x: p.x,
      y: p.y,
      w: 36,
      h: 52,
      targetIndex: p.targetIndex ?? 0,
      currentIndex: p.currentIndex ?? 1,
      aligned: (p.targetIndex ?? 0) === (p.currentIndex ?? 1),
      near: false,
    }));

    this.emberY = this.risingEmber ? this.risingEmber.startY : this.height + 200;
    this.kiln = data.kiln ? {
      ...data.kiln,
      temp: data.kiln.startTemp ?? 340,
      coreIntegrity: 100,
    } : null;
  }

  resetDynamic() {
    this.platforms.forEach((p) => {
      p.x = p.startX;
      p.y = p.startY;
      p.phase = 0;
      p.crumbleState = 'idle';
      p.solid = true;
    });
    this.emberY = this.risingEmber ? this.risingEmber.startY : this.height + 200;
    if (this.kiln) {
      this.kiln.temp = this.kiln.startTemp ?? 340;
      this.kiln.coreIntegrity = 100;
    }
  }

  update(dt, player, particles, audio, camera, input, camOffset, onPyroFeedback) {
    for (const p of this.platforms) {
      p.update(dt);
    }

    if (this.risingEmber) {
      this.emberY -= this.risingEmber.speed * dt;
      if (player.y + player.h > this.emberY) {
        return 'dead';
      }
    }

    // Fall out of world
    if (player.y > this.height + 80) {
      return 'dead';
    }

    // Moving Blotting Ink Spills
    for (const sp of this.inkSpills) {
      const sx = sp.x - camX;
      const sy = sp.y - camY;
      ctx.save();
      ctx.fillStyle = '#0e0b14';
      ctx.strokeStyle = '#ff4d2e';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#ff4d2e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(sx + sp.w / 2, sy + sp.h / 2, sp.w / 2, sp.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Blotting droplets
      ctx.fillStyle = '#1c1528';
      ctx.beginPath();
      ctx.arc(sx + sp.w * 0.25, sy + sp.h * 0.4, 4, 0, Math.PI * 2);
      ctx.arc(sx + sp.w * 0.72, sy + sp.h * 0.45, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Spikes & Kill Zones
    const playerBox = { x: player.x + 3, y: player.y + 3, w: player.w - 6, h: player.h - 4 };
    for (const s of this.spikes) {
      if (aabbOverlap(playerBox, s)) {
        return 'dead';
      }
    }
    for (const kz of this.killZones) {
      if (aabbOverlap(playerBox, kz)) {
        return 'dead';
      }
    }

    // Moving Blotting Ink Spills
    for (const sp of this.inkSpills) {
      sp.phase += dt * sp.speed;
      if (sp.pattern === 'patrol') {
        sp.x = sp.startX + ((Math.sin(sp.phase) + 1) * 0.5) * sp.rangeX;
      } else if (sp.pattern === 'sine') {
        sp.x = sp.startX + Math.sin(sp.phase) * sp.rangeX;
        sp.y = sp.startY + Math.cos(sp.phase * 2) * (sp.rangeY || 12);
      } else if (sp.pattern === 'leap') {
        sp.x = sp.startX + ((Math.sin(sp.phase) + 1) * 0.5) * sp.rangeX;
        sp.y = sp.startY - Math.abs(Math.sin(sp.phase * 2)) * (sp.rangeY || 28);
      }
      if (aabbOverlap(playerBox, sp)) {
        return 'dead';
      }
    }

    // Shards
    for (const sh of this.shards) {
      if (!sh.collected && aabbOverlap(player, sh)) {
        sh.collected = true;
        particles.emitCollect(sh.x + sh.w / 2, sh.y + sh.h / 2);
        audio.collect();
        camera.shake(3, 0.1);
      }
    }

    // Checkpoints
    for (const cp of this.checkpoints) {
      if (!cp.active && aabbOverlap(player, cp)) {
        cp.active = true;
        player.setSpawn(cp.x, cp.y - 4);
        particles.emitCollect(cp.x + cp.w / 2, cp.y + 10);
        audio.checkpoint();
      }
    }

    // Ink Stroke Pyrometer Machines (Keyboard E/F when near, or Mouse Click)
    for (const py of this.pyrometers) {
      const dist = Math.hypot(
        player.x + player.w / 2 - (py.x + py.w / 2),
        player.y + player.h / 2 - (py.y - py.h / 2)
      );
      py.near = dist < 75;

      let clicked = false;
      if (input && input.mouseClick && camOffset) {
        const wx = input.mouseClick.x + camOffset.x;
        const wy = input.mouseClick.y + camOffset.y;
        if (wx >= py.x - 10 && wx <= py.x + py.w + 10 && wy >= py.y - py.h - 14 && wy <= py.y + 8) {
          clicked = true;
        }
      }

      if ((py.near && input && input.interactPressed) || clicked) {
        py.currentIndex = (py.currentIndex + 1) % FILAMENT_COLORS.length;
        py.aligned = py.currentIndex === py.targetIndex;
        const col = FILAMENT_COLORS[py.currentIndex];
        if (py.aligned) {
          particles.emitCollect(py.x + py.w / 2, py.y - py.h / 2);
          audio.checkpoint();
          camera.shake(3, 0.12);
          if (this.kiln) {
            this.kiln.temp = Math.max(260, this.kiln.temp - 220);
            this.kiln.coreIntegrity = Math.min(100, this.kiln.coreIntegrity + 25);
          }
          if (onPyroFeedback) onPyroFeedback(`Filament Aligned: ${col.name} ✓ (Kiln Cooled!)`, col.hex);
        } else {
          audio.collect();
          if (this.kiln) {
            this.kiln.temp = Math.max(260, this.kiln.temp - 110);
          }
          if (onPyroFeedback) onPyroFeedback(`Filament: ${col.name} — Match target!`, col.hex);
        }
      }
    }

    // Iterative Kiln Zone temperature & Fragile Core integrity
    if (this.kiln) {
      this.kiln.temp = Math.min(1100, this.kiln.temp + this.kiln.heatRate * dt);
      if (this.kiln.temp >= 850) {
        this.kiln.coreIntegrity = Math.max(0, this.kiln.coreIntegrity - 16 * dt);
        if (this.kiln.coreIntegrity <= 0) {
          return 'melted';
        }
      } else if (this.kiln.temp < 650 && this.kiln.coreIntegrity < 100) {
        this.kiln.coreIntegrity = Math.min(100, this.kiln.coreIntegrity + 8 * dt);
      }
    }

    // Portal (requires all pyrometers aligned if any exist)
    if (aabbOverlap(player, this.portal)) {
      const allAligned = this.pyrometers.every((p) => p.aligned);
      if (!allAligned) {
        const alignedCount = this.pyrometers.filter((p) => p.aligned).length;
        if (onPyroFeedback) {
          onPyroFeedback(`Align all Pyrometers first! (${alignedCount} / ${this.pyrometers.length})`, '#ff4d2e');
        }
      } else {
        return 'win';
      }
    }

    return 'playing';
  }

  draw(ctx, camX, camY, time) {
    // Iterative Kiln Zone & Fragile Core
    if (this.kiln) {
      const kx = this.kiln.x - camX;
      const ky = this.kiln.y - camY;
      const isDanger = this.kiln.temp >= 850;
      const isWarn = this.kiln.temp >= 650 && !isDanger;
      const zoneColor = isDanger ? 'rgba(255, 77, 46, 0.22)' : isWarn ? 'rgba(255, 159, 28, 0.16)' : 'rgba(255, 107, 53, 0.10)';
      const borderColor = isDanger ? '#ff4d2e' : isWarn ? '#ff9f1c' : '#ff6b35';

      ctx.save();
      ctx.fillStyle = zoneColor;
      ctx.fillRect(kx, ky, this.kiln.w, this.kiln.h);
      ctx.strokeStyle = borderColor;
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(kx, ky, this.kiln.w, this.kiln.h);
      ctx.setLineDash([]);

      // Fragile Core crystal
      const cx = kx + this.kiln.w / 2;
      const cy = ky + this.kiln.h / 2;
      ctx.fillStyle = isDanger ? '#ff4d2e' : '#ffb703';
      ctx.shadowColor = borderColor;
      ctx.shadowBlur = isDanger ? 22 : 12;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18);
      ctx.lineTo(cx + 14, cy);
      ctx.lineTo(cx, cy + 18);
      ctx.lineTo(cx - 14, cy);
      ctx.closePath();
      ctx.fill();

      // Temperature & Core Integrity readout
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f4efe6';
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `KILN: ${Math.round(this.kiln.temp)}°C  |  CORE: ${Math.round(this.kiln.coreIntegrity)}%`,
        cx,
        ky - 8
      );
      ctx.restore();
    }

    // Diegetic hints
    ctx.save();
    ctx.font = '600 13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    for (const h of this.hints) {
      const hx = h.x - camX;
      const hy = h.y - camY;
      ctx.fillStyle = 'rgba(20, 17, 30, 0.78)';
      const w = ctx.measureText(h.text).width + 20;
      ctx.beginPath();
      ctx.roundRect(hx - w / 2, hy - 18, w, 26, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 159, 28, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f4efe6';
      ctx.fillText(h.text, hx, hy);
    }
    ctx.restore();

    // Decorative studio props (ink bottles & brushes)
    for (const prop of this.props) {
      const px = prop.x - camX;
      const py = prop.y - camY;
      ctx.save();
      if (prop.type === 'bottle') {
        // Ink bottle
        ctx.fillStyle = '#1b1524';
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(px, py - 28, 22, 28, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2e243d';
        ctx.fillRect(px + 5, py - 35, 12, 7);
        ctx.fillStyle = '#d9531e';
        ctx.fillRect(px + 4, py - 18, 14, 8);
      } else if (prop.type === 'brush') {
        // Calligraphy brush leaning
        ctx.translate(px, py);
        ctx.rotate(-0.28);
        ctx.fillStyle = '#5c341e';
        ctx.fillRect(-3, -46, 6, 46);
        ctx.fillStyle = '#18131f';
        ctx.beginPath();
        ctx.ellipse(0, -52, 5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Platforms
    for (const p of this.platforms) {
      p.draw(ctx, camX, camY);
    }

    // Kill Zones
    for (const kz of this.killZones) {
      const kx = kz.x - camX;
      const ky = kz.y - camY;
      ctx.save();
      const grad = ctx.createLinearGradient(0, ky, 0, ky + kz.h);
      grad.addColorStop(0, 'rgba(255, 77, 46, 0.9)');
      grad.addColorStop(1, 'rgba(120, 14, 8, 0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(kx, ky, kz.w, kz.h);
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.lineTo(kx + kz.w, ky);
      ctx.stroke();
      ctx.restore();
    }

    // Moving Blotting Ink Spills
    for (const sp of this.inkSpills) {
      const sx = sp.x - camX;
      const sy = sp.y - camY;
      ctx.save();
      ctx.fillStyle = '#0e0b14';
      ctx.strokeStyle = '#ff4d2e';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#ff4d2e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(sx + sp.w / 2, sy + sp.h / 2, sp.w / 2, sp.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Blotting droplets
      ctx.fillStyle = '#1c1528';
      ctx.beginPath();
      ctx.arc(sx + sp.w * 0.25, sy + sp.h * 0.4, 4, 0, Math.PI * 2);
      ctx.arc(sx + sp.w * 0.72, sy + sp.h * 0.45, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Spikes
    ctx.save();
    ctx.fillStyle = '#ff4d2e';
    ctx.shadowColor = '#ff4d2e';
    ctx.shadowBlur = 6;
    for (const s of this.spikes) {
      const count = Math.max(1, Math.floor(s.w / 14));
      const step = s.w / count;
      for (let i = 0; i < count; i++) {
        const sx = s.x - camX + i * step;
        const sy = s.y - camY;
        ctx.beginPath();
        ctx.moveTo(sx, sy + s.h);
        ctx.lineTo(sx + step / 2, sy);
        ctx.lineTo(sx + step, sy + s.h);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    // Ink Stroke Pyrometer Machines
    for (const py of this.pyrometers) {
      const px = py.x - camX;
      const baseY = py.y - camY;
      const targetCol = FILAMENT_COLORS[py.targetIndex].hex;
      const currCol = FILAMENT_COLORS[py.currentIndex].hex;

      ctx.save();
      // Machine housing (ink-stroke brass frame)
      ctx.fillStyle = '#1f1826';
      ctx.strokeStyle = py.aligned ? '#ffb703' : '#5e4b40';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, baseY - py.h, py.w, py.h, 6);
      ctx.fill();
      ctx.stroke();

      // Target color ring at top
      ctx.fillStyle = targetCol;
      ctx.shadowColor = targetCol;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(px + py.w / 2, baseY - py.h - 8, 7, 0, Math.PI * 2);
      ctx.fill();

      // Current filament core
      ctx.fillStyle = currCol;
      ctx.shadowColor = currCol;
      ctx.shadowBlur = py.aligned ? 16 : 8;
      ctx.beginPath();
      ctx.roundRect(px + 9, baseY - py.h + 12, py.w - 18, 26, 4);
      ctx.fill();

      // Color-matching feedback label
      ctx.shadowBlur = 0;
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      if (py.aligned) {
        ctx.fillStyle = '#ffb703';
        ctx.fillText('ALIGNED ✓', px + py.w / 2, baseY - py.h - 20);
      } else if (py.near) {
        ctx.fillStyle = '#f4efe6';
        ctx.fillText('MATCH [E / Click]', px + py.w / 2, baseY - py.h - 20);
      }
      ctx.restore();
    }

    // Checkpoints (Ink Lanterns)
    for (const cp of this.checkpoints) {
      const cx = cp.x - camX;
      const cy = cp.y - camY;
      ctx.save();
      ctx.fillStyle = '#2d2640';
      ctx.fillRect(cx + 10, cy + 12, 6, 30);
      ctx.fillStyle = cp.active ? '#ffb703' : '#52476b';
      if (cp.active) {
        ctx.shadowColor = '#ff9f1c';
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(cx + 13, cy + 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ember Shards
    for (const sh of this.shards) {
      if (sh.collected) continue;
      const bob = Math.sin(time * 4 + sh.x * 0.05) * 4;
      const sx = sh.x - camX + sh.w / 2;
      const sy = sh.y - camY + sh.h / 2 + bob;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(time * 2);
      ctx.fillStyle = '#ffb703';
      ctx.shadowColor = '#ff9f1c';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Exit Portal
    const px = this.portal.x - camX + this.portal.w / 2;
    const py = this.portal.y - camY + this.portal.h / 2;
    ctx.save();
    ctx.shadowColor = '#ff6b35';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, py, 18, 27, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 107, 53, 0.28)';
    ctx.fill();
    ctx.restore();

    // Rising Ember Tide (Level 2)
    if (this.risingEmber) {
      const ey = this.emberY - camY;
      ctx.save();
      const grad = ctx.createLinearGradient(0, ey, 0, ey + 140);
      grad.addColorStop(0, 'rgba(255, 107, 53, 0.92)');
      grad.addColorStop(0.3, 'rgba(220, 47, 2, 0.95)');
      grad.addColorStop(1, 'rgba(80, 10, 5, 0.98)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, ey, ctx.canvas.width, ctx.canvas.height - ey + 100);

      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, ey);
      for (let x = 0; x <= ctx.canvas.width; x += 24) {
        ctx.lineTo(x, ey + Math.sin(time * 5 + x * 0.04) * 3);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
}
