// xmas-lucia-sonnet55 — prompt:
// Saint Lucia wearing a crown of candles...

const M = new Map();
const CAP = 3950;
function S(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  const k = x + ',' + y + ',' + z;
  if (!M.has(k) && M.size >= CAP) return;
  M.set(k, [x, y, z, id]);
}
function ring(cx, cz, y, r, th, fn) {
  const R = Math.ceil(r + 1);
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    const d = Math.hypot(x, z);
    if (d <= r + 0.4 && d > r - th) S(cx + x, y, cz + z, fn(x, z));
  }
}
function fdisk(cx, cz, y, r, fn) {
  const R = Math.ceil(r + 1);
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    if (Math.hypot(x, z) <= r + 0.4) S(cx + x, y, cz + z, fn(x, z));
  }
}
function shell(cx, cy, cz, r, th, fn) {
  const R = Math.ceil(r + 1);
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) {
    const d = Math.sqrt(x * x + y * y + z * z);
    if (d <= r + 0.4 && d > r - th) {
      const id = fn(x, y, z);
      if (id) S(cx + x, cy + y, cz + z, id);
    }
  }
}
function tline(a, b, fn) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.ceil(len * 2);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t, pz = a[2] + (b[2] - a[2]) * t;
    const id = fn(t);
    const bx = Math.round(px - 0.5), by = Math.round(py - 0.5), bz = Math.round(pz - 0.5);
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) S(bx + dx, by + dy, bz + dz, id);
  }
}

// clear trees from the stage
cube(-10, 0, -10, 10, 10, 10, AIR);
cube(10, -1, -8, 14, 12, -4, AIR);
cube(-14, -1, -8, -10, 12, -4, AIR);

// ---------- platform ----------
fdisk(0, 0, -3, 6.5, () => COBBLE);
fdisk(0, 0, -2, 8, () => STONE);
fdisk(0, 0, -1, 9, () => SNOW);
ring(0, 0, -1, 8, 1.2, () => RED);
ring(0, 0, -1, 8.9, 0.8, (x, z) => ((x + z) % 2 === 0 ? GOLD : SNOW));

// ---------- skirt ----------
for (let y = 0; y <= 11; y++) {
  const r = 7 - 0.25 * y;
  ring(0, 0, y, r, 1.2, (x, z) => {
    if (y === 0) return GOLD;
    const a = Math.atan2(z, x);
    const idx = Math.floor((a + Math.PI) / (2 * Math.PI) * 18);
    if (idx % 6 === 0 && y % 2 === 0) return GOLD;
    if (y === 1 && idx % 2 === 0) return GOLD;
    return idx % 2 ? MARBLE : WHITE;
  });
}
fdisk(0, 0, 11, 4.3, () => WHITE);
// sash tail hanging down the front
for (let y = 2; y <= 12; y++) {
  const r = 7 - 0.25 * y + 1;
  for (const x of [2, 3]) {
    const zz = -Math.round(Math.sqrt(Math.max(1, r * r - x * x)));
    S(x, y, zz, y <= 3 ? GOLD : RED);
  }
}
// ---------- waist, bodice ----------
for (let y = 12; y <= 13; y++) ring(0, 0, y, 3.7, 1.7, () => RED);
S(0, 13, -4, GOLD); S(1, 13, -4, GOLD); // buckle
for (let y = 14; y <= 16; y++) ring(0, 0, y, 3.4, 1.5, (x, z) => (y % 2 === 0 && x === 0 && z < 0 ? GOLD : WHITE));
fdisk(0, 0, 17, 3.6, () => WHITE);
ring(0, 0, 18, 2.4, 1.3, () => MARBLE);
for (let y = 17; y <= 19; y++) S(0, y, 0, SAND);
ring(0, 0, 18, 1, 1, () => SAND);
S(0, 14, -3, GOLD); S(0, 16, -3, GOLD);

// ---------- head ----------
shell(0, 22, 0, 3.7, 1.3, () => SAND);
shell(0, 22, 0, 4.4, 0.9, (dx, dy, dz) => {
  if (dz < -0.5 && dy < 2.3 && Math.abs(dx) < 3.2) return null;
  if (dy < -1.5 && dz < 1.5) return null;
  return ((dx * 7 + dy * 13 + dz * 5) % 9 === 0) ? GOLD : YELLOW;
});
// back hair
for (let y = 12; y <= 21; y++) {
  const w = Math.round(4 - (21 - y) * 0.08);
  for (let x = -w; x <= w; x++) for (let z = 4; z <= 5; z++) {
    if (y < 14 && Math.abs(x) > 3 - (14 - y) * 0.5 + 0.5) continue;
    S(x, y, z, ((x * 3 + y) % 5 === 0) ? GOLD : YELLOW);
  }
}
// front locks
for (let y = 15; y <= 20; y++) {
  for (const s of [-1, 1]) {
    for (const ax of (y >= 17 ? [2, 3] : [3])) {
      const x = ax * s;
      const z = -Math.round(Math.sqrt(Math.max(1, 3.9 * 3.9 - ax * ax)));
      S(x, y, z, ((y + ax) % 3 === 0) ? GOLD : YELLOW);
    }
  }
}
// face
S(-1.5, 22, -4, BLUE); S(1.5, 22, -4, BLUE);
S(-1.5, 23, -4, BLACK); S(1.5, 23, -4, BLACK);
S(-2, 24, -3, BROWN); S(-1, 24, -3, BROWN); S(1, 24, -3, BROWN); S(2, 24, -3, BROWN);
S(0, 21, -5, SAND);
S(0, 20, -4, RED); S(-1, 20, -4, RED); S(1, 20, -4, RED);
S(-3, 21, -3, PINK); S(3, 21, -3, PINK); S(-2, 21, -3, PINK); S(2, 21, -3, PINK);

// ---------- crown of candles ----------
for (let y = 25; y <= 26; y++) {
  ring(0, 0, y, y === 25 ? 3.7 : 3.4, 1.6, (x, z) => ((x * 3 + z * 5 + y) % 7 === 0 ? RED : ((x + z) % 3 === 0 ? GREEN : LEAVES)));
}
for (let k = 0; k < 7; k++) {
  const a = k * 2 * Math.PI / 7;
  const x = Math.round(3.5 * Math.sin(a)), z = -Math.round(3.5 * Math.cos(a));
  const top = 29 + (k % 2);
  for (let y = 27; y <= top; y++) S(x, y, z, WHITE);
  S(x, top + 1, z, FIRE);
}

// ---------- arms & tray ----------
for (const s of [-1, 1]) {
  tline([4.3 * s, 16.5, -0.5], [5.3 * s, 13.5, -2.5], () => WHITE);
  tline([5.3 * s, 13.5, -2.5], [4.2 * s, 14, -6], t => (t > 0.75 ? GOLD : WHITE));
  for (const x of (s > 0 ? [4, 5] : [-5, -4])) for (const y of [14, 15]) for (const z of [-7, -6]) S(x, y, z, SAND);
}
fdisk(0, -7, 14, 3.3, () => GOLD);
ring(0, -7, 15, 3.3, 0.9, () => GOLD);
// lussekatter buns
for (const [x0, z0] of [[-3, -9], [1, -9], [-1, -6]]) {
  for (let x = x0; x <= x0 + 2; x++) for (let z = z0; z <= z0 + 1; z++) S(x, 15, z, ORANGE);
  S(x0, 16, z0, BROWN); S(x0 + 2, 16, z0 + 1, BROWN);
}
for (let y = 15; y <= 17; y++) S(0, y, -7, WHITE);
S(0, 18, -7, FIRE);

// ---------- ground candles ----------
for (let k = 0; k < 12; k++) {
  const a = k * Math.PI / 6;
  const x = Math.round(8 * Math.cos(a)), z = Math.round(8 * Math.sin(a));
  S(x, 0, z, WHITE); S(x, 1, z, WHITE); S(x, 2, z, FIRE);
}

// ---------- candelabra ----------
for (const sx of [-1, 1]) {
  const cx = 12 * sx, cz = -6;
  fdisk(cx, cz, -2, 1.6, () => GOLD);
  for (let y = -1; y <= 7; y++) S(cx, y, cz, GOLD);
  S(cx, 3, cz, GOLD);
  ring(cx, cz, 4, 1.3, 1, () => GOLD);
  fdisk(cx, cz, 8, 1.2, () => GOLD);
  for (const dx of [-2, 0, 2]) {
    if (dx !== 0) { S(cx + dx, 7, cz, GOLD); S(cx + dx, 8, cz, GOLD); }
    S(cx + dx, 9, cz, WHITE); S(cx + dx, 10, cz, WHITE);
    S(cx + dx, 11, cz, FIRE);
  }
}

// ---------- fir trees ----------
function fir(cx, cz, base, h, rmax) {
  for (let y = base; y <= base + 3; y++) S(cx, y, cz, OAK_LOG);
  for (let y = base + 3; y <= base + h; y++) {
    const t = (y - base - 3) / (h - 3);
    const loc = ((y - base) % 4) / 3;
    const r = Math.max(0.6, rmax * (1 - t) * (1 - 0.35 * loc) + 0.4);
    ring(cx, cz, y, r, 1.2, (x, z) => ((y - base) % 4 === 0 || (x + z + y) % 5 === 0 ? SNOW : LEAVES));
    S(cx, y, cz, OAK_LOG);
  }
  S(cx, base + h + 1, cz, GLOWSTONE);
}
fir(-17, -10, -3, 14, 4);
fir(17, -12, -3, 14, 4);
fir(-14, 14, -3, 22, 5);
fir(14, 12, -3, 20, 5);

for (const v of M.values()) block(v[0], v[1], v[2], v[3]);