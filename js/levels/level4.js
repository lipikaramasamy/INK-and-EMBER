export const LEVEL_4 = {
  id: 4,
  name: 'Level 4: The Inkstorm',
  subtitle: 'High-speed ink spills, tight dashes, and volatile kilns',
  width: 2500,
  height: 660,
  spawn: { x: 80, y: 480 },
  portal: { x: 2350, y: 224 },
  hints: [
    { x: 260, y: 420, text: 'Manage your Dual Battery carefully across wide gaps!' },
  ],
  platforms: [
    { x: 0, y: 540, w: 240, h: 120, type: 'solid' },
    { x: 320, y: 480, w: 110, h: 22, type: 'crumble' },
    { x: 520, y: 430, w: 110, h: 22, type: 'moving', moveX: 65, moveY: 0, speed: 2.4 },
    { x: 750, y: 400, w: 210, h: 260, type: 'solid' },
    { x: 1040, y: 350, w: 110, h: 22, type: 'crumble' },
    { x: 1230, y: 310, w: 210, h: 350, type: 'solid' },
    { x: 1520, y: 280, w: 110, h: 22, type: 'moving', moveX: 0, moveY: 50, speed: 2.5 },
    { x: 1720, y: 280, w: 210, h: 380, type: 'solid' },
    { x: 2010, y: 250, w: 110, h: 22, type: 'crumble' },
    { x: 2200, y: 280, w: 280, h: 380, type: 'solid' },
  ],
  spikes: [
    { x: 820, y: 384, w: 42, h: 16 },
    { x: 1310, y: 294, w: 42, h: 16 },
    { x: 1800, y: 264, w: 42, h: 16 },
  ],
  inkSpills: [
    { x: 770, y: 384, w: 38, h: 16, pattern: 'patrol', rangeX: 120, speed: 2.8 },
    { x: 1250, y: 294, w: 38, h: 16, pattern: 'leap', rangeX: 120, rangeY: 28, speed: 2.6 },
    { x: 1740, y: 264, w: 38, h: 16, pattern: 'sine', rangeX: 110, rangeY: 12, speed: 2.9 },
  ],
  killZones: [
    { x: 260, y: 625, w: 460, h: 35 },
    { x: 980, y: 625, w: 220, h: 35 },
  ],
  props: [
    { x: 40, y: 540, type: 'bottle' },
    { x: 770, y: 400, type: 'brush' },
    { x: 1740, y: 280, type: 'bottle' },
  ],
  shards: [
    { x: 365, y: 420 },
    { x: 565, y: 370 },
    { x: 1085, y: 290 },
    { x: 1565, y: 210 },
    { x: 2055, y: 190 },
  ],
  checkpoints: [
    { x: 1280, y: 268 },
  ],
  pyrometers: [
    { x: 900, y: 400, targetIndex: 1, currentIndex: 2 },
    { x: 1380, y: 310, targetIndex: 3, currentIndex: 0 },
    { x: 1870, y: 280, targetIndex: 2, currentIndex: 1 },
  ],
  kilns: [
    { x: 750, y: 230, w: 210, h: 130, startTemp: 410, heatRate: 25 },
    { x: 1720, y: 120, w: 210, h: 120, startTemp: 430, heatRate: 27 },
  ],
};
