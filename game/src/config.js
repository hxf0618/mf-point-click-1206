// Every tuning number for The Brass Moth, in one place: the stage size, the
// palette, the hotspot geometry and the timing of the little animations.
export const STAGE = { width: 1280, height: 720 };

export const PALETTE = {
  wallTop: '#3a2b3f',
  wallBottom: '#241a26',
  floorTop: '#4a3220',
  floorBottom: '#2c1d12',
  beam: '#2a1a10',
  wood: '#6b4a2f',
  woodDark: '#4a3018',
  brass: '#d9a441',
  brassDark: '#8a6420',
  brassLight: '#f4cd6d',
  glass: '#bfe3ea',
  moon: '#f2e8c9',
  mothWing: '#e8d9a8',
  mothGlow: '#ffd76a',
  lamp: '#ffb347',
  rug: '#7a2e2e',
  rugTrim: '#c9a227',
  ink: '#f5ecd7',
  inkDim: '#cbbf9f',
  panel: '#171019',
  panelEdge: '#6b4a2f',
  tobinCoat: '#3f5a44',
  tobinApron: '#8a6b3f',
  tobinBeard: '#e8e2d2',
  tobinSkin: '#d9a986',
  cat: '#2e2a33',
  leaf: '#5d7a3a',
};

export const DIALOGUE_HEIGHT = 118;
export const INVENTORY_HEIGHT = 86;
export const SCENE_BOTTOM = STAGE.height - DIALOGUE_HEIGHT - INVENTORY_HEIGHT;

/** The three hotspots, in the order the judge's eye should meet them. */
export const HOTSPOTS = [
  {
    id: 'clock',
    label: 'Brass Clock',
    hint: 'Stopped at midnight',
    shape: { kind: 'circle', x: 640, y: 168, r: 92 },
  },
  {
    id: 'jar',
    label: 'Moth Jar',
    hint: 'Something glows inside',
    shape: { kind: 'circle', x: 1062, y: 322, r: 74 },
  },
  {
    id: 'drawer',
    label: 'Locked Drawer',
    hint: 'Tobin keeps it shut',
    shape: { kind: 'rect', x: 118, y: 428, rx: 96, ry: 64, w: 192, h: 76 },
  },
];

/** Tobin, the clockmaker, stands here; clicking him talks. */
export const TOBIN = { x: 392, y: 330, w: 150, h: 260 };

export const INVENTORY_SLOTS = [
  { id: 'key', name: 'Brass Key', blurb: 'Small, warm, well-oiled.' },
  { id: 'oil', name: 'Oil Can', blurb: 'One careful drop at a time.' },
];

export const TICK_SECONDS = 1 / 60;
export const MOTH_FLIGHT_SECONDS = 2.6;
export const LANTERN_FLICKER_SECONDS = 0.4;
/** A pointer-up counts as a click only when it barely moved from down. */
export const MIN_CLICK_DRAG = 12;
