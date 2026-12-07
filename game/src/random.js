// A tiny seeded random stream (mulberry32), so the dust motes and fireflies
// sit in the same places every run and every screenshot is reproducible.

/** Make a random function that returns the same sequence for one seed. */
export function createRandom(seed) {
  if (typeof seed !== 'number' || !Number.isFinite(seed)) {
    throw new TypeError('createRandom needs a finite numeric seed');
  }
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick `count` points inside a rectangle, spread by the seeded stream. */
export function scatter(random, count, x, y, width, height) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({
      x: x + random() * width,
      y: y + random() * height,
      r: 0.8 + random() * 1.8,
      phase: random() * Math.PI * 2,
      speed: 0.2 + random() * 0.6,
    });
  }
  return points;
}
