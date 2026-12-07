// Boot and the one loop: pointer and keys feed the world, the world advances
// in fixed 1/60 s steps, and the renderer paints what is there. Clicking a
// hotspot examines it; clicking an inventory item first, then a hotspot,
// uses the item there. Tobin talks, and remembers what you did.
//
// ?seed=N fixes the dust and the stars. ?shot=start|play|moth|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { TICK_SECONDS } from './config.js';
import { createRandom, scatter } from './random.js';
import { createWorld } from './world.js';
import { createInput, hoverLabel } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const SHOT_SEED = 7;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(shot ? SHOT_SEED : seed);
const dust = {
  motes: scatter(random, 26, 60, 60, 1160, 380),
  stars: scatter(random, 14, 0, 0, 192, 192),
};
const world = createWorld();
const renderer = createRenderer(canvas, dust);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  const atMs = scene.atSeconds * 1000;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, atMs, { x: -1, y: -1 }, null, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world, (event) => {
    if (world.state.ended) {
      world.reset();
      announce('The Brass Moth. Click Tobin to talk, or a hotspot to look closer.');
      return;
    }
    if (event.kind === 'select') {
      const known = world.state.inventory.some((item) => item.id === event.itemId);
      if (!known) return;
      world.state.selectedItem = world.state.selectedItem === event.itemId ? null : event.itemId;
      audio.play('click');
    } else if (event.kind === 'talk') {
      audio.play(world.talk());
      announce(world.state.dialogue.text);
    } else if (event.kind === 'act') {
      const result = world.actOn(event.hotspotId, world.state.selectedItem);
      world.state.selectedItem = null;
      audio.play(result.sound);
      if (result.freed) audio.play('success');
      announce(world.state.dialogue.text);
    } else if (event.kind === 'deselect') {
      world.state.selectedItem = null;
    } else if (event.kind === 'restart') {
      world.reset();
      announce('The Brass Moth. Click Tobin to talk, or a hotspot to look closer.');
    } else if (event.kind === 'mute') {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
  });

  let accumulator = 0;
  let last = performance.now();
  let startedAt = last;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= TICK_SECONDS) {
      world.step(TICK_SECONDS);
      accumulator -= TICK_SECONDS;
    }
    const elapsed = now - startedAt;
    const label = hoverLabel(world, input.hover.x, input.hover.y);
    renderer.draw(world.state, elapsed, input.hover, input.hovered(), label);
  }

  window.addEventListener('resize', () => renderer.resize());
  renderer.resize();
  announce('The Brass Moth. Click Tobin to talk, or a hotspot to look closer.');
  requestAnimationFrame(frame);
}

if (shot) {
  renderer.resize();
  runShot(shot);
} else {
  runGame();
}
