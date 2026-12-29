export const LEVEL_2 = {
  id: 2,
  name: 'Level 2: The Drafting Hall',
  subtitle: 'Moving platforms, patrolling ink spills, and kiln regulation',
  width: 2300,
  height: 620,
  spawn: { x: 80, y: 440 },
  portal: { x: 2150, y: 274 },
  hints: [
    { x: 260, y: 380, text: 'Time your jumps across moving platforms!' },
  ],
  platforms: [
    { x: 0, y: 500, w: 300, h: 120, type: 'solid' },
    { x: 370, y: 450, w: 120, h: 22, type: 'moving', moveX: 60, moveY: 0, speed: 1.8 },
    { x: 600, y: 420, w: 220, h: 200, type: 'solid' },
    { x: 890, y: 370, w: 130, h: 22, type: 'crumble' },
    { x: 1100, y: 390, w: 240, h: 230, type: 'solid' },
    { x: 1420, y: 350, w: 120, h: 22, type: 'moving', moveX: 0, moveY: 45, speed: 2.0 },
    { x: 1620, y: 360, w: 240, h: 260, type: 'solid' },
    { x: 1940, y: 330, w: 320, h: 290, type: 'solid' },
  ],
  spikes: [
    { x: 690, y: 404, w: 42, h: 16 },
    { x: 1710, y: 344, w: 42, h: 16 },
  ],
  inkSpills: [
    { x: 1130, y: 374, w: 38, h: 16, pattern: 'patrol', rangeX: 140, speed: 2.3 },
    { x: 1970, y: 314, w: 38, h: 16, pattern: 'patrol', rangeX: 110, speed: 2.5 },
  ],
  killZones: [
    { x: 840, y: 585, w: 220, h: 35 },
  ],
  props: [
    { x: 40, y: 500, type: 'bottle' },
    { x: 630, y: 420, type: 'brush' },
    { x: 1650, y: 360, type: 'bottle' },
  ],
  shards: [
    { x: 420, y: 390 },
    { x: 945, y: 320 },
    { x: 1470, y: 280 },
    { x: 2050, y: 270 },
  ],
  checkpoints: [
    { x: 1150, y: 348 },
  ],
  pyrometers: [
    { x: 770, y: 420, targetIndex: 1, currentIndex: 0 },
    { x: 1800, y: 360, targetIndex: 3, currentIndex: 1 },
  ],
  kiln: {
    x: 1100,
    y: 220,
    w: 220,
    h: 130,
    startTemp: 360,
    heatRate: 18,
  },
};
