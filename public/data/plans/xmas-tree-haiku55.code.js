// xmas-tree-haiku55 — prompt:
// a decorated Christmas tree with a star on top...

const TOP = 26;
const TIERS = [
  { a: 1,  b: 8,  Rb: 9,   Rt: 5.5 },
  { a: 7,  b: 14, Rb: 7.5, Rt: 4 },
  { a: 13, b: 19, Rb: 6,   Rt: 3 },
  { a: 18, b: 23, Rb: 4.5, Rt: 2 },
  { a: 22, b: 26, Rb: 3,   Rt: 0.5 },
];
const BALLS = [RED, GOLD, BLUE, PINK, WHITE, PURPLE, CYAN, ORANGE, MAGENTA, LIGHT_BLUE];

function tierR(y) {
  let r = -1;
  for (const t of TIERS) {
    if (y >= t.a && y <= t.b) {
      const rr = t.Rb - (t.Rb - t.Rt) * (y - t.a) / (t.b - t.a);
      if (rr > r) r = rr;
    }
  }
  return r;
}

function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function inShell(d, R) { return d > R - 1.3 && d <= R + 0.3; }

// 1. Clear stray logs inside the footprint, then a small trunk stub at the base
cube(-1, 0, -1, 1, 0, 0, OAK_LOG);
block(-6, 0, -1, AIR); block(-6, 0, 1, AIR); block(0, 0, 1, AIR);
block(4, 0, -3, AIR); block(-1, 0, -10, AIR); block(-1, 1, -10, AIR);

// 2. Foliage: stacked cone tiers, inner GREEN, mottled LEAVES shell, snow on the top tiers
for (let y = 1; y <= TOP; y++) {
  const R = tierR(y);
  const ext = Math.ceil(R) + 1;
  for (let x = -ext; x <= ext; x++) for (let z = -ext; z <= ext; z++) {
    const d = Math.hypot(x, z);
    if (d > R + 0.3) continue;
    let id = GREEN;
    if (inShell(d, R)) id = hash3(x, y, z) < 0.45 ? GREEN : LEAVES;
    if (y >= 21 && inShell(d, R) && hash3(x, y + 3, z) < 0.3) id = SNOW;
    block(x, y, z, id);
  }
}

// 3. Drooping branch tips along the bottom edge of every tier
for (const t of TIERS) {
  for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) {
    const d = Math.hypot(x, z);
    if (d > t.Rb + 1.0 || d < t.Rb - 0.6) continue;
    if (hash3(x, t.a, z) < 0.5) block(x, t.a, z, LEAVES);
  }
}

// 4. Ornament balls and fairy lights on the outer shell
for (let y = 1; y <= TOP; y++) {
  const R = tierR(y);
  const ext = Math.ceil(R) + 1;
  for (let x = -ext; x <= ext; x++) for (let z = -ext; z <= ext; z++) {
    const d = Math.hypot(x, z);
    if (!inShell(d, R)) continue;
    const h = hash3(x, y, z);
    if (h < 0.09) {
      block(x, y, z, BALLS[Math.floor(hash3(z, y, x) * BALLS.length)]);
    } else if (h < 0.12) {
      block(x, y, z, GLOWSTONE);
    }
  }
}

// 5. Gold spiral garland wrapping the tree (7 turns, bottom to top)
for (let s = 0; s <= 1; s += 0.0015) {
  const y = Math.round(2 + s * 23);
  const R = tierR(y) + 0.4;
  const a = s * Math.PI * 2 * 7;
  block(Math.round(Math.cos(a) * R), y, Math.round(Math.sin(a) * R), GOLD);
}

// 6. Star on top: 5-point polar star in the XY plane (faces north), 2 blocks deep
const SY = 29, RO = 3.8, RI = 1.6, SEG = 2 * Math.PI / 5;
for (let x = -4; x <= 4; x++) for (let k = -4; k <= 4; k++) {
  const d = Math.hypot(x, k);
  if (d === 0) continue;
  let th = Math.atan2(k, x) - Math.PI / 2;
  th = ((th % SEG) + SEG) % SEG;
  const u = Math.abs(th - SEG / 2) / (SEG / 2);
  const Rs = RI + (RO - RI) * u;
  if (d <= Rs) {
    block(x, SY + k, -1, GOLD);
    block(x, SY + k, 0, YELLOW);
  }
}
block(0, SY, -1, GLOWSTONE);
cube(0, 27, 0, 0, 28, 0, GOLD);

// 7. Presents under the tree
cube(6, 0, -10, 9, 1, -8, RED);
cube(7, 0, -10, 7, 1, -8, GOLD);
cube(7, 2, -9, 8, 2, -9, GOLD);
cube(-4, 0, -10, -2, 0, -8, BLUE);
cube(-3, 0, -10, -3, 0, -8, GOLD);
cube(1, 0, -12, 2, 1, -11, PURPLE);
cube(1, 0, -12, 2, 0, -12, GOLD);