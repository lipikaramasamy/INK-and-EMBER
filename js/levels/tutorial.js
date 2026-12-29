export const TUTORIAL_LEVEL = {
  id: 1,
  name: 'Level 1: The Inkwell',
  subtitle: 'Tutorial — Master movement, double jump, and ink-dash',
  width: 2200,
  height: 600,
  spawn: { x: 80, y: 420 },
  portal: { x: 2060, y: 314 },
  hints: [
    { x: 180, y: 370, text: '1. Move: A / D or Arrows • Jump: Space / W' },
    { x: 510, y: 310, text: '2. Pyrometer: Press E or Click to match target color!' },
    { x: 860, y: 290, text: '3. Battery & Dash: Press Shift to Ink-Dash (watch B1 & B2!)' },
    { x: 1260, y: 215, text: '4. Kiln Regulation: Align Pyrometers to cool the Fragile Core!' },
    { x: 1750, y: 290, text: '5. Avoid Spikes & Ink Spills — Reach the Portal!' },
  ],
  platforms: [
    { x: 0, y: 480, w: 340, h: 120, type: 'solid' },
    { x: 400, y: 430, w: 180, h: 170, type: 'solid' },
    { x: 650, y: 380, w: 150, h: 220, type: 'solid' },
    // Dash gap
    { x: 940, y: 380, w: 180, h: 220, type: 'solid' },
    // Checkpoint island
    { x: 1180, y: 420, w: 200, h: 180, type: 'solid' },
    // Moving platform
    { x: 1440, y: 380, w: 110, h: 20, type: 'moving', moveX: 60, moveY: 0, speed: 1.6 },
    // Spike section
    { x: 1640, y: 400, w: 240, h: 200, type: 'solid' },
    // Final ledge
    { x: 1960, y: 370, w: 240, h: 230, type: 'solid' },
  ],
  spikes: [
    { x: 1730, y: 384, w: 56, h: 16 },
  ],
  inkSpills: [
    { x: 960, y: 364, w: 38, h: 16, pattern: 'patrol', rangeX: 110, speed: 2.2 },
  ],
  killZones: [
    { x: 800, y: 565, w: 140, h: 35 },
  ],
  props: [
    { x: 45, y: 480, type: 'bottle' },
    { x: 290, y: 480, type: 'brush' },
    { x: 700, y: 380, type: 'bottle' },
    { x: 1215, y: 420, type: 'brush' },
    { x: 2120, y: 370, type: 'bottle' },
  ],
  shards: [
    { x: 480, y: 385 },
    { x: 860, y: 320 },
    { x: 1485, y: 330 },
    { x: 1750, y: 330 },
    { x: 2010, y: 325 },
  ],
  checkpoints: [
    { x: 1260, y: 378 },
  ],
  pyrometers: [
    { x: 510, y: 430, targetIndex: 0, currentIndex: 2 },
    { x: 1320, y: 420, targetIndex: 2, currentIndex: 0 },
  ],
  kiln: {
    x: 1180,
    y: 250,
    w: 200,
    h: 130,
    startTemp: 320,
    heatRate: 10,
  },
};
