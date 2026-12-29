export const FINAL_LEVEL = {
  id: 5,
  name: 'Level 5: Rising Ember',
  subtitle: 'High Pressure Final — Outrun the rising ember tide!',
  width: 1400,
  height: 1500,
  spawn: { x: 120, y: 1350 },
  portal: { x: 1180, y: 164 },
  risingEmber: {
    startY: 1520,
    speed: 32,
  },
  hints: [
    { x: 260, y: 1310, text: 'The Ember Tide is rising! Climb fast!' },
  ],
  platforms: [
    // Base
    { x: 60, y: 1410, w: 260, h: 90, type: 'solid' },
    { x: 380, y: 1340, w: 150, h: 22, type: 'solid' },
    { x: 600, y: 1260, w: 140, h: 22, type: 'crumble' },
    { x: 820, y: 1180, w: 180, h: 24, type: 'solid' },
    { x: 620, y: 1080, w: 130, h: 20, type: 'moving', moveX: 70, moveY: 0, speed: 2.0 },
    { x: 340, y: 1000, w: 180, h: 24, type: 'solid' },
    // Checkpoint 1
    { x: 100, y: 910, w: 200, h: 26, type: 'solid' },
    { x: 360, y: 820, w: 130, h: 22, type: 'crumble' },
    { x: 560, y: 730, w: 160, h: 24, type: 'solid' },
    { x: 800, y: 650, w: 130, h: 20, type: 'moving', moveX: 0, moveY: 45, speed: 2.2 },
    { x: 1010, y: 560, w: 190, h: 24, type: 'solid' },
    // Checkpoint 2
    { x: 760, y: 460, w: 170, h: 24, type: 'solid' },
    { x: 520, y: 370, w: 140, h: 22, type: 'crumble' },
    { x: 740, y: 280, w: 150, h: 22, type: 'solid' },
    // Final summit
    { x: 1020, y: 220, w: 280, h: 32, type: 'solid' },
  ],
  spikes: [
    { x: 890, y: 1164, w: 42, h: 16 },
    { x: 620, y: 714, w: 42, h: 16 },
    { x: 1080, y: 544, w: 42, h: 16 },
  ],
  inkSpills: [
    { x: 355, y: 984, w: 38, h: 16, pattern: 'patrol', rangeX: 115, speed: 2.6 },
    { x: 600, y: 714, w: 36, h: 16, pattern: 'leap', rangeX: 85, rangeY: 26, speed: 2.4 },
    { x: 1060, y: 204, w: 40, h: 16, pattern: 'sine', rangeX: 70, rangeY: 10, speed: 2.8 },
  ],
  props: [
    { x: 85, y: 1410, type: 'bottle' },
    { x: 280, y: 1410, type: 'brush' },
    { x: 125, y: 910, type: 'bottle' },
    { x: 1040, y: 220, type: 'brush' },
    { x: 1260, y: 220, type: 'bottle' },
  ],
  shards: [
    { x: 445, y: 1295 },
    { x: 660, y: 1215 },
    { x: 420, y: 955 },
    { x: 415, y: 775 },
    { x: 855, y: 580 },
    { x: 580, y: 325 },
    { x: 1080, y: 175 },
  ],
  checkpoints: [
    { x: 160, y: 868 },
    { x: 830, y: 418 },
  ],
  pyrometers: [
    { x: 240, y: 1410, targetIndex: 1, currentIndex: 3 },
    { x: 870, y: 1180, targetIndex: 3, currentIndex: 0 },
    { x: 580, y: 730, targetIndex: 2, currentIndex: 1 },
    { x: 1120, y: 560, targetIndex: 0, currentIndex: 2 },
  ],
  kilns: [
    {
      x: 780,
      y: 1020,
      w: 220,
      h: 130,
      startTemp: 420,
      heatRate: 26,
    },
    {
      x: 740,
      y: 310,
      w: 210,
      h: 120,
      startTemp: 460,
      heatRate: 30,
    },
  ],
};
