// xmas-gingerbread-house-sonnet55 — prompt:
// a gingerbread house...

// ===== helpers =====
const CANDY = [RED, GREEN, YELLOW, LIGHT_BLUE, PINK, ORANGE, PURPLE];
function hash(a, b, c) {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
const stripe = k => (((k % 2) + 2) % 2 === 0 ? RED : WHITE);
const pick = (a, b, c) => CANDY[Math.floor(hash(a, b, c) * CANDY.length)];

// ===== clear trees and snow platform =====
cube(-19, 0, -16, 19, 10, 15, AIR);
for (let x = -17; x <= 17; x++) {
  for (let z = -15; z <= 15; z++) {
    const u = Math.pow(Math.abs(x) / 16, 4) + Math.pow(Math.abs(z) / 14.5, 4);
    if (u <= 1) block(x, 0, z, SNOW);
  }
}

// ===== walls =====
cube(-8, 1, -5, 8, 8, -5, BROWN);
cube(-8, 1, 5, 8, 8, 5, BROWN);
cube(-8, 1, -5, -8, 8, 5, BROWN);
cube(8, 1, -5, 8, 8, 5, BROWN);

// peppermint corner posts
for (let y = 1; y <= 8; y++) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(8 * sx, y, 5 * sz, stripe(y));
}

// ===== main roof =====
for (let i = 0; i <= 8; i++) {
  const y = 9 + i;
  for (let z = -7; z <= 7; z++) {
    const edge = (z === -7 || z === 7);
    const base = i % 2 === 0 ? WHITE : PINK;
    let oL = base, oR = base;
    if (edge) { oL = stripe(i); oR = stripe(i); }
    else {
      if (hash(i, z, 5) < 0.16) oL = pick(z, i, 9);
      if (hash(i, z, 6) < 0.16) oR = pick(i, z, 11);
    }
    const inn = edge ? stripe(i + 1) : base;
    block(-9 + i, y, z, oL); block(-8 + i, y, z, inn);
    block(9 - i, y, z, oR); block(8 - i, y, z, inn);
  }
}
for (let z = -7; z <= 7; z++) block(0, 18, z, stripe(z));
block(0, 19, -7, GOLD); block(0, 19, 7, GOLD); block(0, 20, -7, GLOWSTONE);

// gable walls
for (let i = 0; i <= 7; i++) {
  cube(-7 + i, 9 + i, -5, 7 - i, 9 + i, -5, BROWN);
  cube(-7 + i, 9 + i, 5, 7 - i, 9 + i, 5, BROWN);
}
// attic windows (front and back)
cube(-1, 13, -5, 1, 14, -5, GLOWSTONE); block(0, 15, -5, GLOWSTONE);
for (const [fx, fy] of [[-2, 13], [-2, 14], [2, 13], [2, 14], [-1, 12], [0, 12], [1, 12], [-1, 15], [1, 15], [0, 16]]) block(fx, fy, -6, WHITE);
block(0, 14, -6, WHITE);
cube(-1, 13, 5, 1, 14, 5, GLOWSTONE);

// icing along the eaves
for (const sx of [-1, 1]) {
  for (let z = -7; z <= 7; z++) {
    block(9 * sx, 8, z, WHITE);
    if (z % 2 !== 0) block(9 * sx, 7, z, WHITE);
  }
}
for (let x = -9; x <= 9; x++) {
  if (x % 2 !== 0) { block(x, 8, -7, WHITE); }
}

// icing line + drips under the roof
for (let x = -8; x <= 8; x++) {
  block(x, 8, -5, WHITE); block(x, 8, 5, WHITE);
  if (Math.abs(x) % 2 === 1) { block(x, 7, -5, WHITE); block(x, 7, 5, WHITE); }
  if ([-7, -3, 1, 5].includes(x)) { block(x, 6, -5, WHITE); block(x, 6, 5, WHITE); }
}
for (let z = -5; z <= 5; z++) {
  block(-8, 8, z, WHITE); block(8, 8, z, WHITE);
  if (Math.abs(z) % 2 === 1) { block(-8, 7, z, WHITE); block(8, 7, z, WHITE); }
}

// gumdrop base trim
for (let x = -8; x <= 8; x++) {
  if (Math.abs(x) >= 3) block(x, 1, -6, CANDY[(x + 20) % CANDY.length]);
}
for (let z = -5; z <= 5; z++) {
  block(-9, 1, z, CANDY[(z + 20) % CANDY.length]);
  block(9, 1, z, CANDY[(z + 23) % CANDY.length]);
}
for (const sx of [-1, 1]) for (let y = 2; y <= 6; y++) block(3 * sx, y, -6, stripe(y));

// ===== porch =====
cube(-5, 0, -9, 5, 0, -6, PLANKS);
for (let i = 0; i <= 4; i++) {
  const y = 7 + i;
  for (let z = -9; z <= -5; z++) {
    const edge = z === -9;
    const base = i % 2 === 0 ? WHITE : PINK;
    const o = edge ? stripe(i) : (hash(i, z, 21) < 0.2 ? pick(i, z, 3) : base);
    const o2 = edge ? stripe(i) : (hash(z, i, 22) < 0.2 ? pick(z, i, 4) : base);
    block(-5 + i, y, z, o); block(-4 + i, y, z, base);
    block(5 - i, y, z, o2); block(4 - i, y, z, base);
  }
}
for (let z = -9; z <= -5; z++) block(0, 12, z, stripe(z));
for (let i = 0; i <= 3; i++) cube(-3 + i, 7 + i, -9, 3 - i, 7 + i, -9, BROWN);
block(0, 8, -9, GLOWSTONE); block(0, 9, -9, RED); block(0, 10, -9, WHITE);
for (const sx of [-1, 1]) for (let y = 1; y <= 6; y++) block(4 * sx, y, -8, stripe(y));

// door
cube(-1, 1, -5, 1, 5, -5, PLANKS);
cube(0, 1, -5, 0, 5, -5, BROWN);
block(-1, 3, -6, GOLD); block(1, 3, -6, GOLD);
cube(-2, 1, -6, -2, 6, -6, WHITE); cube(2, 1, -6, 2, 6, -6, WHITE); cube(-2, 6, -6, 2, 6, -6, WHITE);
for (const [wx, wy] of [[-1, 7], [1, 7], [-1, 8], [1, 8], [-1, 9], [0, 9], [1, 9], [0, 7]]) block(wx, wy, -6, GREEN);
block(0, 7, -6, RED); block(1, 9, -6, RED); block(-1, 8, -6, RED);
// stoop and path
cube(-2, 0, -10, 2, 0, -10, WHITE);
for (let z = -11; z <= -14; z--) {}
for (let k = 0; k < 4; k++) cube(-1, 0, -11 - k, 1, 0, -11 - k, k % 2 === 0 ? PINK : WHITE);

// gifts
cube(-3, 1, -8, -2, 2, -7, BLUE);
block(-3, 3, -7, GOLD); block(-3, 2, -8, GOLD); block(-2, 2, -7, GOLD); block(-3, 2, -7, GOLD);
cube(2, 1, -8, 3, 3, -7, RED);
block(3, 4, -7, WHITE); block(2, 4, -7, WHITE); line(2, 3, -8, 3, 3, -8, WHITE); line(3, 1, -8, 3, 3, -8, WHITE);

// ===== windows =====
function winFront(cx, wz, fz) {
  cube(cx - 1, 3, wz, cx + 1, 5, wz, GLOWSTONE);
  cube(cx - 2, 2, fz, cx + 2, 2, fz, WHITE); cube(cx - 2, 6, fz, cx + 2, 6, fz, WHITE);
  cube(cx - 2, 2, fz, cx - 2, 6, fz, WHITE); cube(cx + 2, 2, fz, cx + 2, 6, fz, WHITE);
  line(cx, 3, fz, cx, 5, fz, WHITE); line(cx - 1, 4, fz, cx + 1, 4, fz, WHITE);
}
function winSide(wx, fx, cz) {
  cube(wx, 3, cz - 1, wx, 5, cz + 1, GLOWSTONE);
  cube(fx, 2, cz - 2, fx, 2, cz + 2, WHITE); cube(fx, 6, cz - 2, fx, 6, cz + 2, WHITE);
  cube(fx, 2, cz - 2, fx, 6, cz - 2, WHITE); cube(fx, 2, cz + 2, fx, 6, cz + 2, WHITE);
  line(fx, 3, cz, fx, 5, cz, WHITE); line(fx, 4, cz - 1, fx, 4, cz + 1, WHITE);
}
winFront(6, -5, -6); winFront(-6, -5, -6);
winFront(5, 5, 6); winFront(-5, 5, 6);
for (const cz of [-2, 2]) { winSide(8, 9, cz); winSide(-8, -9, cz); }
// flower boxes
for (const sx of [-1, 1]) {
  cube(5 * sx, 2, -7, 7 * sx, 2, -7, GREEN);
  block(5 * sx, 3, -7, RED); block(6 * sx, 3, -7, PINK); block(7 * sx, 3, -7, YELLOW);
}

// ===== chimney =====
for (let y = 11; y <= 21; y++) cube(4, y, -2, 6, y, 0, y % 3 === 0 ? WHITE : BRICK);
cube(3, 22, -3, 7, 22, 1, SNOW);
cube(4, 23, -2, 6, 23, 0, BRICK);
block(5, 23, -1, AIR);
block(5, 24, -1, STEAM); block(5, 28, -1, STEAM);

// ===== fence =====
(function () {
  let prev = null;
  const N = 240;
  const gate = p => p.z < -10 && Math.abs(p.x) <= 3;
  for (let k = 0; k <= N; k++) {
    const t = 2 * Math.PI * k / N, c = Math.cos(t), s = Math.sin(t);
    const x = Math.round(14.5 * Math.sign(c) * Math.sqrt(Math.abs(c)));
    const z = Math.round(12.5 * Math.sign(s) * Math.sqrt(Math.abs(s)));
    const cur = { x, z };
    if (z <= 3) {
      if (prev && !gate(cur) && !gate(prev)) line(prev.x, 2, prev.z, x, 2, z, GREEN);
      if (k % 4 === 0 && !gate(cur)) {
        for (let y = 1; y <= 3; y++) block(x, y, z, stripe(y));
        block(x, 4, z, k % 8 === 0 ? RED : WHITE);
      }
      prev = cur;
    } else prev = null;
  }
})();
// gate lamp posts
for (const sx of [-1, 1]) {
  for (let y = 1; y <= 5; y++) block(3 * sx, y, -12, stripe(y));
  block(3 * sx, 6, -12, GLOWSTONE);
}

// ===== candy canes =====
function cane(x, z, d) {
  for (let y = 1; y <= 6; y++) block(x, y, z, stripe(y));
  const hook = [[0, 7], [1, 8], [2, 8], [3, 7], [3, 6]];
  hook.forEach(([dx, y], idx) => block(x + dx * d, y, z, stripe(idx)));
}
cane(-5, -11, -1); cane(5, -11, 1);

// ===== lollipops =====
function lolli(cx, cz, c1, c2) {
  for (let y = 1; y <= 5; y++) block(cx, y, cz, y % 2 ? WHITE : LIGHT_GRAY);
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= 2.6) {
        const sp = d * 0.9 + (Math.atan2(dy, dx) / (2 * Math.PI) + 0.5) * 2;
        const col = Math.floor(sp) % 2 === 0 ? c1 : c2;
        block(cx + dx, 8 + dy, cz, col); block(cx + dx, 8 + dy, cz + 1, col);
      }
    }
  }
}
lolli(-12, -1, RED, WHITE); lolli(12, -1, GREEN, WHITE);
lolli(-12, 2, LIGHT_BLUE, WHITE); lolli(12, 2, ORANGE, YELLOW);

// ===== gingerbread men =====
function fig(x0, z0) {
  const rows = [".BBB.", ".wBw.", ".BwB.", "wBBBw", ".BRB.", ".BGB.", ".B.B.", ".w.w."];
  const pal = { B: BROWN, w: WHITE, R: RED, G: GREEN };
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      for (let dz = 0; dz < 2; dz++) block(x0 + c, 1 + rows.length - 1 - r, z0 + dz, pal[ch]);
    }
  });
}
fig(9, -9); fig(-13, -9);

// ===== gumdrop bushes =====
function dome(cx, cz, r, col, sprinkle) {
  for (let dx = -r; dx <= r; dx++) for (let dy = 0; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) {
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d <= r + 0.2) {
      let c = col;
      if (hash(cx + dx, dy + 3, cz + dz) < 0.2) c = sprinkle === 'candy' ? pick(dx + cx, dy, dz + cz) : WHITE;
      block(cx + dx, 1 + dy, cz + dz, c);
    }
  }
}
dome(-12, -5, 2, GREEN, 'candy'); dome(12, -5, 2, LIME, 'candy');
dome(-8, -11, 2, RED, 'w'); dome(8, -11, 2, YELLOW, 'w');
dome(-12, 5, 2, LIME, 'candy'); dome(12, 5, 2, GREEN, 'candy');

// ===== candy trees =====
function tree(cx, cz) {
  cube(cx, 1, cz, cx, 2, cz, BROWN);
  const tiers = [[2, 4], [5, 3], [8, 2]];
  for (const [y0, R] of tiers) {
    for (let k = 0; k <= 2; k++) {
      const r = R - k, y = y0 + k;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d > r + 0.2) continue;
        let c = GREEN;
        if (k === 0 && d > r - 0.9) c = WHITE;
        else if (hash(cx + dx, y, cz + dz) < 0.12) c = pick(dx + cx, y, dz + cz);
        block(cx + dx, y, cz + dz, c);
      }
    }
  }
  block(cx, 11, cz, GOLD); block(cx, 12, cz, GLOWSTONE);
}
tree(-12, 9); tree(12, 9);