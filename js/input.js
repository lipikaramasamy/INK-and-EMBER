export class InputHandler {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();
    this.mouseClick = null;

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      this.keys.delete(code);
      this.justReleased.add(code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.justPressed.clear();
      this.justReleased.clear();
    });
  }

  isDown(codes) {
    for (const c of codes) {
      if (this.keys.has(c)) return true;
    }
    return false;
  }

  wasPressed(codes) {
    for (const c of codes) {
      if (this.justPressed.has(c)) return true;
    }
    return false;
  }

  wasReleased(codes) {
    for (const c of codes) {
      if (this.justReleased.has(c)) return true;
    }
    return false;
  }

  get left() {
    return this.isDown(['ArrowLeft', 'KeyA']);
  }

  get right() {
    return this.isDown(['ArrowRight', 'KeyD']);
  }

  get jumpHeld() {
    return this.isDown(['Space', 'ArrowUp', 'KeyW']);
  }

  get jumpPressed() {
    return this.wasPressed(['Space', 'ArrowUp', 'KeyW']);
  }

  get jumpReleased() {
    return this.wasReleased(['Space', 'ArrowUp', 'KeyW']);
  }

  get dashPressed() {
    return this.wasPressed(['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX', 'KeyJ']);
  }

  get pausePressed() {
    return this.wasPressed(['Escape', 'KeyP']);
  }

  get restartPressed() {
    return this.wasPressed(['KeyR']);
  }

  get interactPressed() {
    return this.wasPressed(['KeyE', 'KeyF']);
  }

  registerCanvasClick(canvas) {
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.mouseClick = {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    });
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
    this.mouseClick = null;
  }
}
