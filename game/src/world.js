// The world: one attic, one clockmaker, one moth, and the little puzzle that
// ties them together. Every rule lives here; the renderer only paints what
// this state says, and the input only asks it what a click means.
import { HOTSPOTS, INVENTORY_SLOTS, MOTH_FLIGHT_SECONDS, TOBIN } from './config.js';

export const SOUND_CLICK = 'click';
export const SOUND_UNLOCK = 'unlock';
export const SOUND_CHIME = 'chime';
export const SOUND_FLUTTER = 'flutter';
export const SOUND_SUCCESS = 'success';

const NARRATOR = 'Wren';
const TOBIN_NAME = 'Tobin';

/** Tobin's line for each stage of the story; he remembers what you did. */
const TOBIN_LINES = [
  'The old clock stopped the night the moth flew in. It will not tick till she is free — and she will not leave till the clock sings again.',
  "Ada's note… 'Oil the clock, love. A silent house keeps no moths.' She always knew. She always knew.",
  "There — it ticks! Hear that? The moth heard it too. Look at her glow, child. She is listening.",
  'The lid turns now. Open the jar, and let her go to her song.',
  "There she is. Ada always said a moth carries a wish. Make one, Wren. Make it a good one.",
];

const EXAMINE = {
  clock:
    'Stopped at midnight, the hands frozen. The brass is dry as old bread — it wants oil.',
  clockOiled:
    'Tick… tock… tick… tock. A little chime hums underneath, waiting for its song.',
  jar: 'A pale moth glows inside the glass jar, her wings folded like a letter never sent. The lid is rusted shut.',
  jarOiledClockSilent:
    'The lid turns now. But the moth only watches the silent clock. She waits for its song.',
  jarOiledClockSinging:
    "The lid turns. The moth's wings are open — one lift of the glass and she is free.",
  drawerLocked:
    'Locked. Tobin keeps this drawer shut even from me. The keyhole is brass, and small.',
  drawerOpen:
    "Ada's note, folded small: 'Oil the clock, love. A silent house keeps no moths.'",
};

const USE_LINES = {
  keyOnDrawer:
    "The little key turns — click. Inside, folded small, a note in Ada's hand.",
  keyOnClock: 'The clock has no keyhole — only dry gears.',
  keyOnJar: 'The jar has no lock. Rust holds it, not a key.',
  oilOnClock:
    'One careful drop on the gears… and the clock shudders — tick. Tock. It lives.',
  oilOnJar:
    'Oil around the rusted lid. It gives a little — it will turn now.',
  oilOnDrawer: "Oil will not open a lock. The drawer wants its key.",
};

/** A fresh world: the clock stopped, the drawer locked, the moth waiting. */
export function createWorld() {
  const state = freshState();
  return {
    state,
    reset() {
      Object.assign(state, freshState());
    },
    /** Which hotspot (if any) sits under a click, or 'tobin' for the man. */
    pick(x, y) {
      if (x >= TOBIN.x - TOBIN.w / 2 && x <= TOBIN.x + TOBIN.w / 2 && y >= TOBIN.y - TOBIN.h / 2 && y <= TOBIN.y + TOBIN.h / 2) return 'tobin';
      for (const spot of HOTSPOTS) {
        if (spot.shape.kind === 'circle') {
          const dx = x - spot.shape.x;
          const dy = y - spot.shape.y;
          if (dx * dx + dy * dy <= spot.shape.r * spot.shape.r) return spot.id;
        } else if (x >= spot.shape.x && x <= spot.shape.x + spot.shape.w && y >= spot.shape.y && y <= spot.shape.y + spot.shape.h) {
          return spot.id;
        }
      }
      return null;
    },
    /** Talk to Tobin: his line follows how far the story has come. */
    talk() {
      state.dialogue = { speaker: TOBIN_NAME, text: TOBIN_LINES[tobinStage(state)] };
      state.moves += 1;
      return SOUND_CLICK;
    },
    /** Examine a hotspot with empty hands, or use the selected item on it. */
    actOn(id, selectedItem) {
      if (id !== 'clock' && id !== 'jar' && id !== 'drawer') {
        return { sound: SOUND_CLICK, consumed: false };
      }
      state.moves += 1;
      if (selectedItem) return useItem(state, selectedItem, id);
      return examine(state, id);
    },
    /** Advance the moth's flight once she is free; returns true at the end. */
    step(dt) {
      if (state.mothFree && state.mothT < 1) {
        state.mothT = Math.min(1, state.mothT + dt / MOTH_FLIGHT_SECONDS);
        if (state.mothT >= 1) {
          state.ended = true;
          return true;
        }
      }
      return false;
    },
  };
}

function freshState() {
  return {
    drawerOpen: false,
    clockOiled: false,
    jarOiled: false,
    mothFree: false,
    mothT: 0,
    ended: false,
    moves: 0,
    selectedItem: null,
    inventory: INVENTORY_SLOTS.map((slot) => ({ ...slot, used: false })),
    dialogue: {
      speaker: TOBIN_NAME,
      text: TOBIN_LINES[0],
    },
  };
}

/** How far the story has come, 0 to 4, for Tobin's memory. */
export function tobinStage(state) {
  if (state.mothFree) return 4;
  if (state.jarOiled) return 3;
  if (state.clockOiled) return 2;
  if (state.drawerOpen) return 1;
  return 0;
}

/** Tasks done, of three, for the objective line at the top. */
export function progressCount(state) {
  return (state.drawerOpen ? 1 : 0) + (state.clockOiled ? 1 : 0) + (state.mothFree ? 1 : 0);
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function markUsed(state, itemId) {
  const item = state.inventory.find((entry) => entry.id === itemId);
  if (item) item.used = true;
}

/** The oil can is spent only once it has oiled both the clock and the jar. */
function refreshOilUsed(state) {
  if (state.clockOiled && state.jarOiled) markUsed(state, 'oil');
}

function useItem(state, itemId, hotspotId) {
  if (itemId === 'key' && hotspotId === 'drawer' && !state.drawerOpen) {
    state.drawerOpen = true;
    markUsed(state, 'key');
    say(state, TOBIN_NAME, TOBIN_LINES[1]);
    return { sound: SOUND_UNLOCK, consumed: true };
  }
  if (itemId === 'oil' && hotspotId === 'clock' && !state.clockOiled) {
    state.clockOiled = true;
    refreshOilUsed(state);
    say(state, NARRATOR, USE_LINES.oilOnClock);
    return { sound: SOUND_CHIME, consumed: true };
  }
  if (itemId === 'oil' && hotspotId === 'jar' && !state.jarOiled) {
    state.jarOiled = true;
    refreshOilUsed(state);
    say(state, NARRATOR, USE_LINES.oilOnJar);
    return { sound: SOUND_CLICK, consumed: true };
  }
  const key = `${itemId}On${hotspotId[0].toUpperCase()}${hotspotId.slice(1)}`;
  say(state, NARRATOR, USE_LINES[key] ?? 'That does nothing here.');
  return { sound: SOUND_CLICK, consumed: false };
}

function examine(state, hotspotId) {
  if (hotspotId === 'clock') {
    say(state, NARRATOR, state.clockOiled ? EXAMINE.clockOiled : EXAMINE.clock);
    return { sound: SOUND_CLICK, consumed: false };
  }
  if (hotspotId === 'jar') {
    if (state.mothFree) {
      say(state, NARRATOR, 'The jar stands open and empty. Moonlight pours through the glass.');
      return { sound: SOUND_CLICK, consumed: false };
    }
    if (state.jarOiled && state.clockOiled) {
      state.mothFree = true;
      state.mothT = 0;
      say(state, TOBIN_NAME, TOBIN_LINES[4]);
      return { sound: SOUND_FLUTTER, consumed: false, freed: true };
    }
    if (state.jarOiled) {
      say(state, NARRATOR, EXAMINE.jarOiledClockSilent);
      return { sound: SOUND_CLICK, consumed: false };
    }
    say(state, NARRATOR, EXAMINE.jar);
    return { sound: SOUND_CLICK, consumed: false };
  }
  say(state, NARRATOR, state.drawerOpen ? EXAMINE.drawerOpen : EXAMINE.drawerLocked);
  return { sound: SOUND_CLICK, consumed: false };
}
