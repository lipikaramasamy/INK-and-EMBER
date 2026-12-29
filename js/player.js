import { aabbOverlap, clamp, lerp } from './utils.js';

export class Player {
  constructor(x, y) {
    this.w = 24;
    this.h = 34;
    this.spawnX = x;
    this.spawnY = y;
    this.reset(x, y);
  }

  reset(x = this.spawnX, y = this.spawnY) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.wasOnGround = false;

    // Smooth platformer feel
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.airJumpsLeft = 1;

    // Ink-Dash ability & Dual Battery Energy
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashDir = 1;
    this.battery1 = 100;
    this.battery2 = 100;

    // Visuals & Animations
    this.scaleX = 1;
    this.scaleY = 1;
    this.tilt = 0;
    this.runCycle = 0;
    this.runParticleTimer = 0;
    this.scarfPoints = Array.from({ length: 6 }, () => ({ x: this.x + this.w / 2, y: this.y + 10 }));
    this.afterimages = [];
    this.dead = false;
    this.invulnTimer = 0;
  }

  setSpawn(x, y) {
    this.spawnX = x;
    this.spawnY = y;
  }

  update(dt, input, platforms, particles, audio) {
    if (this.dead) return;

    this.wasOnGround = this.onGround;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    // Input buffering for jump
    if (input.jumpPressed) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Coyote time
    if (this.onGround) {
      this.coyoteTimer = 0.11;
      this.airJumpsLeft = 1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Dash trigger (prevented when either battery is empty)
    if (
      input.dashPressed &&
      this.dashCooldown <= 0 &&
      this.dashTimer <= 0 &&
      this.battery1 > 0 &&
      this.battery2 > 0
    ) {
      this.dashTimer = 0.16;
      this.dashCooldown = 0.65;
      this.battery1 = Math.max(0, this.battery1 - 35);
      this.battery2 = Math.max(0, this.battery2 - 35);
      this.dashDir = input.left ? -1 : input.right ? 1 : this.facing;
      this.facing = this.dashDir;
      this.vx = this.dashDir * 640;
      this.vy = 0;
      this.scaleX = 1.35;
      this.scaleY = 0.72;
      particles.emitDash(this.x + this.w / 2, this.y + this.h / 2, this.dashDir);
      audio.dash();
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vy = 0;
      this.afterimages.push({ x: this.x, y: this.y, alpha: 0.55 });
    } else {
      // Passive battery recharge when not dashing
      this.battery1 = Math.min(100, this.battery1 + 10 * dt);
      this.battery2 = Math.min(100, this.battery2 + 10 * dt);
      // Horizontal movement
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0) {
        this.facing = moveDir;
      }

      const maxSpeed = 275;
      const accel = this.onGround ? 2200 : 1450;
      const friction = this.onGround ? 2000 : 600;

      if (moveDir !== 0) {
        this.vx += moveDir * accel * dt;
        this.vx = clamp(this.vx, -maxSpeed, maxSpeed);
      } else {
        if (Math.abs(this.vx) <= friction * dt) {
          this.vx = 0;
        } else {
          this.vx -= Math.sign(this.vx) * friction * dt;
        }
      }

      // Jump execution
      if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          this.vy = -515;
          this.onGround = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.scaleX = 0.78;
          this.scaleY = 1.28;
          particles.emitJump(this.x + this.w / 2, this.y + this.h);
          audio.jump();
        } else if (this.airJumpsLeft > 0) {
          this.vy = -465;
          this.airJumpsLeft--;
          this.jumpBufferTimer = 0;
          this.scaleX = 0.8;
          this.scaleY = 1.24;
          particles.emitJump(this.x + this.w / 2, this.y + this.h);
          audio.doubleJump();
        }
      }

      // Variable jump height
      if (input.jumpReleased && this.vy < -180) {
        this.vy *= 0.55;
      }

      // Gravity
      const gravity = this.vy > 0 ? 1550 : 1280;
      this.vy = Math.min(this.vy + gravity * dt, 780);
    }

    // Move & collide X
    this.x += this.vx * dt;
    for (const plat of platforms) {
      if (!plat.solid) continue;
      if (aabbOverlap(this, plat)) {
        if (this.vx > 0) {
          this.x = plat.x - this.w;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.x = plat.x + plat.w;
          this.vx = 0;
        }
      }
    }

    // Move & collide Y
    this.y += this.vy * dt;
    this.onGround = false;
    for (const plat of platforms) {
      if (!plat.solid) continue;
      if (aabbOverlap(this, plat)) {
        if (this.vy > 0) {
          this.y = plat.y - this.h;
          if (!this.wasOnGround && this.vy > 180) {
            this.scaleX = 1.26;
            this.scaleY = 0.76;
            particles.emitLandInk(this.x + this.w / 2, this.y + this.h);
            audio.land();
          }
          this.vy = 0;
          this.onGround = true;
          if (plat.onLand) plat.onLand();
          if (plat.dx) this.x += plat.dx;
        } else if (this.vy < 0) {
          this.y = plat.y + plat.h;
          this.vy = 0;
        }
      }
    }

    // Fade dash afterimages
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].alpha -= dt * 3.2;
      if (this.afterimages[i].alpha <= 0) {
        this.afterimages.splice(i, 1);
      }
    }

    // Running, jumping, and falling animation state
    if (this.onGround && Math.abs(this.vx) > 25) {
      this.runCycle += dt * 14;
      this.runParticleTimer -= dt;
      if (this.runParticleTimer <= 0) {
        this.runParticleTimer = 0.08;
        particles.emitRunInk(this.x + this.w / 2 - this.facing * 6, this.y + this.h);
        audio.step();
      }
      this.tilt = lerp(this.tilt, this.facing * 0.1, 1 - Math.exp(-14 * dt));
    } else if (!this.onGround) {
      const airTilt = this.vy < 0 ? this.facing * 0.06 : -this.facing * 0.05;
      this.tilt = lerp(this.tilt, airTilt, 1 - Math.exp(-10 * dt));
      if (this.vy > 140) {
        this.scaleX = lerp(this.scaleX, 0.9, 1 - Math.exp(-8 * dt));
        this.scaleY = lerp(this.scaleY, 1.12, 1 - Math.exp(-8 * dt));
      }
    } else {
      this.tilt = lerp(this.tilt, 0, 1 - Math.exp(-14 * dt));
    }

    // Recover squash & stretch
    this.scaleX = lerp(this.scaleX, 1, 1 - Math.exp(-14 * dt));
    this.scaleY = lerp(this.scaleY, 1, 1 - Math.exp(-14 * dt));

    // Update flowing ember scarf
    const anchorX = this.x + this.w / 2 - this.facing * 4;
    const anchorY = this.y + 12;
    this.scarfPoints[0].x = anchorX;
    this.scarfPoints[0].y = anchorY;
    for (let i = 1; i < this.scarfPoints.length; i++) {
      const prev = this.scarfPoints[i - 1];
      const curr = this.scarfPoints[i];
      curr.x = lerp(curr.x, prev.x - this.facing * 5.5, 1 - Math.exp(-18 * dt));
      curr.y = lerp(curr.y, prev.y + 1.5 + Math.sin(performance.now() * 0.01 + i) * 1.2, 1 - Math.exp(-18 * dt));
    }
  }

  draw(ctx, camX, camY) {
    if (this.dead) return;

    // Draw dash afterimages
    for (const img of this.afterimages) {
      ctx.save();
      ctx.globalAlpha = img.alpha * 0.6;
      ctx.fillStyle = '#ff6b35';
      ctx.beginPath();
      ctx.roundRect(img.x - camX, img.y - camY, this.w, this.h, 6);
      ctx.fill();
      ctx.restore();
    }

    const px = this.x - camX;
    const py = this.y - camY;

    // Draw flowing ember scarf
    ctx.save();
    ctx.strokeStyle = this.dashTimer > 0 ? '#ffb703' : '#ff6b35';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#ff6b35';
    ctx.shadowBlur = 10;
    for (let i = 0; i < this.scarfPoints.length - 1; i++) {
      const p1 = this.scarfPoints[i];
      const p2 = this.scarfPoints[i + 1];
      ctx.lineWidth = Math.max(2, 6 - i * 0.8);
      ctx.beginPath();
      ctx.moveTo(p1.x - camX, p1.y - camY);
      ctx.lineTo(p2.x - camX, p2.y - camY);
      ctx.stroke();
    }
    ctx.restore();

    // Draw ink body with squash & stretch
    ctx.save();
    const cx = px + this.w / 2;
    const bob = this.onGround && Math.abs(this.vx) > 25 ? Math.abs(Math.sin(this.runCycle)) * -3 : 0;
    const cy = py + this.h + bob;
    ctx.translate(cx, cy);
    ctx.rotate(this.tilt);
    ctx.scale(this.scaleX, this.scaleY);

    // Outer ember rim glow during dash
    if (this.dashTimer > 0) {
      ctx.shadowColor = '#ff9f1c';
      ctx.shadowBlur = 16;
    }

    // Body silhouette (unique ink-drop & nib-hooded spirit)
    ctx.fillStyle = '#120f1a';
    ctx.strokeStyle = '#ff6b35';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -this.h - 6); // Pointed ink-nib crest
    ctx.quadraticCurveTo(this.w * 0.55, -this.h + 4, this.w / 2, -6);
    ctx.quadraticCurveTo(this.w / 2, 0, this.w / 2 - 5, 0);
    ctx.lineTo(-this.w / 2 + 5, 0);
    ctx.quadraticCurveTo(-this.w / 2, 0, -this.w / 2, -6);
    ctx.quadraticCurveTo(-this.w * 0.55, -this.h + 4, 0, -this.h - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle ink sheen highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.ellipse(-this.w * 0.18, -this.h * 0.58, 2.5, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing ember eyes
    const eyeOffsetX = this.facing * 4;
    ctx.fillStyle = '#ffb703';
    ctx.shadowColor = '#ff9f1c';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 3, -this.h + 12, 2.5, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 4, -this.h + 12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
