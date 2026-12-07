// The deterministic screenshot scenes behind ?shot=start|play|moth|end.
// Each one plays the real rules forward from a fresh world by pressing the
// same buttons a player would — select an item, click a hotspot, talk to
// Tobin — so every frame is what a short game really looks like, and the
// same seed always gives the same frame.
import { TICK_SECONDS } from './config.js';

/** Seconds of flight the end scene lets run before it paints. */
const END_FLIGHT_SECONDS = 4;

const SHOT_ACTIONS = {
  start: [],
  play: [
    { kind: 'select', item: 'key' },
    { kind: 'act', hotspot: 'drawer' },
    { kind: 'talk' },
  ],
  moth: [
    { kind: 'select', item: 'key' },
    { kind: 'act', hotspot: 'drawer' },
    { kind: 'select', item: 'oil' },
    { kind: 'act', hotspot: 'clock' },
    { kind: 'select', item: 'oil' },
    { kind: 'act', hotspot: 'jar' },
  ],
  end: [
    { kind: 'select', item: 'key' },
    { kind: 'act', hotspot: 'drawer' },
    { kind: 'select', item: 'oil' },
    { kind: 'act', hotspot: 'clock' },
    { kind: 'select', item: 'oil' },
    { kind: 'act', hotspot: 'jar' },
    { kind: 'act', hotspot: 'jar' },
  ],
};

/** Press one scripted button against the world. */
function press(world, action) {
  const state = world.state;
  if (action.kind === 'select') state.selectedItem = action.item;
  else if (action.kind === 'talk') world.talk();
  else if (action.kind === 'act') {
    world.actOn(action.hotspot, state.selectedItem);
    state.selectedItem = null;
  }
}

/**
 * Set `world` to the named scene (start, play, moth or end; any other name
 * is start) and return the seconds of scene time to paint at, so the
 * lantern, the dust and the moth's wings sit still for the shot.
 */
export function stageShot(name, world) {
  world.reset();
  const actions = SHOT_ACTIONS[name] ?? SHOT_ACTIONS.start;
  for (const action of actions) press(world, action);
  if (name === 'end') {
    // Let the freed moth finish her flight to the clock.
    for (let t = 0; t < END_FLIGHT_SECONDS; t += TICK_SECONDS) world.step(TICK_SECONDS);
    return { atSeconds: END_FLIGHT_SECONDS };
  }
  if (name === 'moth') return { atSeconds: 1.5 };
  if (name === 'play') return { atSeconds: 2 };
  return { atSeconds: 1 };
}
