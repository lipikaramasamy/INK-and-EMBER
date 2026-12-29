export const LEVEL_3 = {
  id: 3,
  name: 'Level 3: The Kiln Foundry',
  subtitle: 'Dual kiln zones, crumbling ledges, and leaping ink spills',
  width: 2400,
  height: 640,
  spawn: { x: 80, y: 460 },
  portal: { x: 2250, y: 244 },
  hints: [
    { x: 260, y: 400, text: 'Two Kiln Zones ahead — keep your Pyrometers aligned!' },
  ],
  platforms: [
    { x: 0, y: 520, w: 260, h: 120, type: 'solid' },
    { x: 330, y: 460, w: 120, h: 22, type: 'crumble' },
    { x: 520, y: 410, w: 200, h: 230, type: 'solid' },
    { x: 790, y: 370, w: 120, h: 22, type: 'moving', moveX: 70, moveY: 0, speed: 2.1 },
    { x: 1020, y: 380, w: 220, h: 260, type: 'solid' },
    { x: 1310, y: 330, w: 120, h: 22, type: 'crumble' },
    { x: 1500, y: 300, w: 220, h: 340, type: 'solid' },
    { x: 1790, y: 280, w: 120, h: 22, type: 'crumble' },
    { x: 1980, y: 300, w: 380, h: 340, type: 'solid' },
  ],
  spikes: [
    { x: 590, y: 394, w: 42, h: 16 },
    { x: 1580, y: 284, w: 42, h: 16 },
  ],
  inkSpills: [
    { x: 1050, y: 364, w: 38, h: 16, pattern: 'leap', rangeX: 120, rangeY: 26, speed: 2.2 },
    { x: 2020, y: 284, w: 38, h: 16, pattern: 'sine', rangeX: 110, rangeY: 12, speed: 2.6 },
  ],
  killZones: [
    { x: 280, y: 605, w: 210, h: 35 },
    { x: 1260, y: 605, w: 210, h: 35 },
  ],
  props: [
    { x: 45, y: 520, type: 'bottle' },
    { x: 1040, y: 380, type: 'brush' },
    { x: 2000, y: 300, type: 'bottle' },
  ],
  shards: [
    { x: 380, y: 400 },
    { x: 840, y: 310 },
    { x: 1360, y: 270 },
    { x: 1840, y: 220 },
  ],
  checkpoints: [
    { x: 1100, y: 338 },
  ],
  pyrometers: [
    { x: 660, y: 410, targetIndex: 2, currentIndex: 0 },
    { x: 1180, y: 380, targetIndex: 0, currentIndex: 3 },
    { x: 1660, y: 300, targetIndex: 3, currentIndex: 1 },
  ],
  kilns: [
    { x: 520, y: 240, w: 200, h: 130, startTemp: 380, heatRate: 22 },
    { x: 1500, y: 140, w: 210, h: 120, startTemp: 400, heatRate: 24 },
  ],
};
