import { clamp, lerp } from './utils.js';

export class Camera {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  snap(targetX, targetY, levelWidth, levelHeight) {
    this.x = clamp(targetX - this.width / 2, 0, Math.max(0, levelWidth - this.width));
    this.y = clamp(targetY - this.height / 2, 0, Math.max(0, levelHeight - this.height));
  }

  follow(targetX, targetY, levelWidth, levelHeight, dt) {
    const desiredX = clamp(targetX - this.width * 0.45, 0, Math.max(0, levelWidth - this.width));
    const desiredY = clamp(targetY - this.height * 0.55, 0, Math.max(0, levelHeight - this.height));

    const smooth = 1 - Math.exp(-8 * dt);
    this.x = lerp(this.x, desiredX, smooth);
    this.y = lerp(this.y, desiredY, smooth);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }
  }

  shake(intensity = 6, duration = 0.2) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  getOffset() {
    if (this.shakeTime <= 0) {
      return { x: Math.round(this.x), y: Math.round(this.y) };
    }
    const mag = this.shakeIntensity * (this.shakeTime / 0.25);
    const ox = (Math.random() - 0.5) * 2 * mag;
    const oy = (Math.random() - 0.5) * 2 * mag;
    return { x: Math.round(this.x + ox), y: Math.round(this.y + oy) };
  }
}
