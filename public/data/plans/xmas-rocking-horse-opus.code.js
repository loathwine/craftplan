// xmas-rocking-horse-opus — prompt:
// a wooden rocking horse...

// Rocking horse with a Christmas nursery scene. I couldn't test-run this script because writing a scratch file was declined.
const V = new Map();
const K = (x, y, z) => x + ',' + y + ',' + z;
function S(x, y, z, id) { V.set(K(Math.round(x), Math.round(y), Math.round(z)), id); }
function G(x, y, z) { return V.get(K(x, y, z)); }
function SE(x, y, z, id) { const k = K(Math.round(x), Math.round(y), Math.round(z)); if (!V.has(k)) V.set(k, id); }
function ell(cx, cy, cz, rx, ry, rz, id) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d <= 1) V.set(K(x, y, z), id);
      }
}
function sph(cx, cy, cz, r, id) { ell(cx, cy, cz, r, r, r, id); }
function tube(a, b, r0, r1, id, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    sph(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r0 + (r1 - r0) * t, id);
  }
}
function hash(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function isSurf(x, y, z) {
  return !V.has(K(x + 1, y, z)) || !V.has(K(x - 1, y, z)) || !V.has(K(x, y + 1, z)) ||
    !V.has(K(x, y - 1, z)) || !V.has(K(x, y, z + 1)) || !V.has(K(x, y, z - 1));
}
function edgeX(y, z, side) { let last = null; for (let i = 0; i <= 9; i++) if (V.has(K(i * side, y, z))) last = i * side; return last; }
function paintSide(y, z, side, id, out) {
  y = Math.round(y); z = Math.round(z);
  const e = edgeX(y, z, side); if (e === null) return;
  if (out) S(e + side, y, z, id); else S(e, y, z, id);
}
const cellList = () => [...V].map(([k, id]) => [k.split(',').map(Number), id]);

// ---------- ROCKERS (red, gold pinstripe, scrolled ends) ----------
const R = 32;
const yb = z => Math.round(R - Math.sqrt(R * R - z * z));
for (const s of [-1, 1]) {
  for (let z = -16; z <= 16; z++) {
    const b = yb(z);
    for (let dy = 0; dy <= 2; dy++) {
      S(5 * s, b + dy, z, RED);
      S(6 * s, b + dy, z, dy === 1 ? GOLD : RED);
    }
  }
  for (const ez of [-1, 1]) {
    const cz = 17 * ez, cy = 6;
    for (let y = cy - 3; y <= cy + 3; y++) for (let z = cz - 3; z <= cz + 3; z++) {
      const d = Math.hypot(y - cy, z - cz);
      if (d <= 2.4) { const id = d < 1.2 ? RED : GOLD; S(5 * s, y, z, id); S(6 * s, y, z, id); }
    }
    S(7 * s, cy, cz, GOLD);
  }
}
for (let x = -4; x <= 4; x++) {
  S(x, yb(-12) + 2, -12, BROWN); S(x, yb(-12) + 1, -12, BROWN);
  S(x, yb(12) + 2, 12, BROWN); S(x, yb(12) + 1, 12, BROWN);
  for (let z = -1; z <= 1; z++) S(x, 1, z, BROWN);
}
for (const s of [-1, 1]) { S(4 * s, yb(-12) + 3, -12, GOLD); S(4 * s, yb(12) + 3, 12, GOLD); }

// ---------- BODY & LEGS ----------
ell(0, 11, 1.5, 3.6, 3.4, 7.3, PLANKS);
sph(0, 11.8, 6, 3.6, PLANKS);
sph(0, 11.5, -3.8, 3.5, PLANKS);
for (const s of [-1, 1]) {
  tube([1.8 * s, 10, -4], [3.2 * s, 7, -6.5], 1.7, 1.3, PLANKS, 8);
  tube([3.2 * s, 7, -6.5], [5.5 * s, 5, -9], 1.3, 1.1, PLANKS, 8);
  sph(5.5 * s, 4.4, -9.2, 1.15, BLACK);
  tube([2 * s, 10.5, 5.5], [3.4 * s, 8, 8.2], 2.0, 1.3, PLANKS, 8);
  tube([3.4 * s, 8, 8.2], [5.5 * s, 5.6, 10.6], 1.3, 1.1, PLANKS, 8);
  sph(5.5 * s, 5.4, 10.8, 1.15, BLACK);
}
for (const s of [-1, 1]) {
  for (const [cy, cz] of [[5.6, -8.6], [6.6, 10.2]]) {
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
      const k = [Math.round(5.5 * s + x), Math.round(cy), Math.round(cz + z)];
      if (G(...k) === PLANKS) S(...k, GOLD);
    }
  }
}

// ---------- NECK & HEAD ----------
const N0 = [0, 13, -4.5], N1 = [0, 19.5, -8.5];
tube(N0, N1, 3.0, 2.3, PLANKS, 14);
tube([0, 21, -9], [0, 18, -14], 2.4, 1.8, PLANKS, 12);
sph(0, 19.4, -9.8, 2.5, PLANKS);
for (const s of [-1, 1]) {
  S(s, 24, -8, PLANKS); S(s, 24, -9, PLANKS); S(s, 25, -8, PLANKS); S(s, 26, -8, BROWN);
}
for (const s of [-1, 1]) { paintSide(21, -11, s, BLACK); paintSide(22, -11, s, BROWN); }
for (const s of [-1, 1]) S(s, 19, -15, BLACK);
for (let x = -1; x <= 1; x++) S(x, 17, -15, BLACK);
for (const [[x, y, z], id] of cellList()) {
  if (id !== PLANKS) continue;
  if (z === -13 && y >= 17 && isSurf(x, y, z)) S(x, y, z, RED);
  if (z === -9 && y >= 21 && isSurf(x, y, z)) S(x, y, z, RED);
}
for (const s of [-1, 1]) {
  for (let i = 0; i <= 8; i++) { const t = i / 8; paintSide(21 - 3.5 * t, -9 - 4 * t, s, RED); }
  paintSide(21, -9, s, GOLD, true);
  paintSide(19, -13, s, GOLD, true);
}
const bit = {};
for (const s of [-1, 1]) { const e = edgeX(17, -14, s) || 0; bit[s] = [e + s, 17, -14]; S(e + s, 17, -14, GOLD); S(e + s, 16, -14, GOLD); }

// ---------- SADDLE BLANKET, SADDLE, STIRRUPS, REINS ----------
{
  const cl = cellList();
  for (const [[x, y, z], id] of cl) {
    if (id !== PLANKS || !isSurf(x, y, z)) continue;
    if (z >= -2 && z <= 5 && y >= 9) S(x, y, z, (z === -2 || z === 5 || y === 9) ? GOLD : GREEN);
  }
  for (const [[x, y, z]] of cl) {
    if (!isSurf(x, y, z)) continue;
    if (z >= -1 && z <= 4 && y >= 12 && Math.abs(x) <= 3) S(x, y, z, RED);
  }
}
function topY(x, z) { for (let y = 30; y >= 0; y--) if (V.has(K(x, y, z))) return y; return 0; }
for (let z = -1; z <= 4; z++) for (let x = -2; x <= 2; x++) S(x, topY(x, z) + 1, z, RED);
for (let x = -2; x <= 2; x++) S(x, topY(x, 4) + 1, 4, x === 0 ? GOLD : RED);
const pom = topY(0, -1);
S(0, pom + 1, -1, RED); S(0, pom + 2, -1, GOLD); S(-1, pom, -1, RED); S(1, pom, -1, RED);
for (const s of [-1, 1]) {
  const x = s * 4;
  for (let y = 8; y <= 12; y++) S(x, y, 1, BROWN);
  S(x, 7, 0, IRON); S(x, 7, 2, IRON); S(x, 6, 0, IRON); S(x, 6, 1, IRON); S(x, 6, 2, IRON);
  S(x, 8, 0, IRON); S(x, 8, 2, IRON);
}
for (const s of [-1, 1]) {
  const a = bit[s], b = [2 * s, pom, -1];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    S(a[0] + (b[0] - a[0]) * t + s * 1.6 * Math.sin(Math.PI * t),
      a[1] + (b[1] - a[1]) * t - 2.2 * Math.sin(Math.PI * t),
      a[2] + (b[2] - a[2]) * t, RED);
  }
}

// ---------- HOLLY WREATH COLLAR WITH BOW & BELLS ----------
const ND = [0, 6.5, -4].map(v => v / Math.hypot(6.5, 4));
const NN = [0, -ND[2], ND[1]];
{
  const t = 0.3;
  const C = N0.map((v, i) => v + (N1[i] - N0[i]) * t);
  for (const [[x, y, z], id] of cellList()) {
    if (id !== PLANKS) continue;
    const p = [x - C[0], y - C[1], z - C[2]];
    const along = p[0] * ND[0] + p[1] * ND[1] + p[2] * ND[2];
    if (Math.abs(along) <= 0.8 && isSurf(x, y, z) && Math.hypot(...p) < 4.5) {
      const h = hash(x, y, z);
      S(x, y, z, h < 0.18 ? RED : (h < 0.5 ? LEAVES : GREEN));
    }
  }
  const r = 3.0 + (2.3 - 3.0) * t;
  const F = C.map((v, i) => v - NN[i] * (r + 0.6));
  S(F[0], F[1], F[2], RED); S(F[0] - 1, F[1] + 1, F[2], RED); S(F[0] + 1, F[1] + 1, F[2], RED);
  S(F[0] - 1, F[1] - 1, F[2], RED); S(F[0] + 1, F[1] - 1, F[2], RED);
  S(F[0], F[1] - 2, F[2], GOLD); S(F[0], F[1] - 3, F[2] + 0.5, GOLD);
  for (const s of [-1, 1]) { S(F[0] + 2.5 * s, F[1] - 0.5, F[2] + 1.5, GOLD); S(F[0] + 3.2 * s, F[1] - 1, F[2] + 2.7, GOLD); }
}

// ---------- MANE ----------
for (let i = 0; i <= 60; i++) {
  const t = i / 60 * 1.15 - 0.05;
  const C = N0.map((v, j) => v + (N1[j] - N0[j]) * t);
  const r = 3.0 + (2.3 - 3.0) * Math.min(1, Math.max(0, t));
  const col = (hash(i, 7, 3) < 0.3) ? BLACK : BROWN;
  for (const rr of [r + 0.6, r + 1.5]) for (const dx of [-1, 0, 1]) {
    if (dx !== 0 && rr > r + 1) continue;
    SE(C[0] + dx + NN[0] * rr, C[1] + NN[1] * rr, C[2] + NN[2] * rr, col);
  }
  for (const [s, maxA] of [[1, 1.35], [-1, 0.7]]) {
    const len = maxA * (0.75 + 0.35 * hash(i, s + 5, 11));
    for (let a = 0.2; a <= len; a += 0.15) {
      const rr = r + 0.7;
      SE(C[0] + s * Math.sin(a) * rr, C[1] + NN[1] * Math.cos(a) * rr - Math.sin(a) * 0.6, C[2] + NN[2] * Math.cos(a) * rr, col);
    }
  }
}
S(0, 24, -9, BROWN); SE(0, 23, -10, BROWN); SE(1, 23, -10, BLACK); S(0, 22, -11, BROWN);

// ---------- TAIL ----------
{
  const pts = [[0, 13, 9], [0.6, 13.6, 10.6], [1.2, 12.8, 12], [1.8, 10.8, 13], [2.2, 8.4, 13.6], [2.4, 6, 13.6]];
  const rs = [1.2, 1.5, 1.6, 1.5, 1.3, 1.0];
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const c = pts[i].map((v, j) => v + (pts[i + 1][j] - v) * t);
      const r = rs[i] + (rs[i + 1] - rs[i]) * t;
      for (let x = Math.floor(c[0] - r); x <= Math.ceil(c[0] + r); x++)
        for (let y = Math.floor(c[1] - r); y <= Math.ceil(c[1] + r); y++)
          for (let z = Math.floor(c[2] - r); z <= Math.ceil(c[2] + r); z++)
            if ((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 <= r * r && !V.has(K(x, y, z)))
              V.set(K(x, y, z), hash(x, 0, z) < 0.35 ? BLACK : BROWN);
    }
  }
  for (let x = -1; x <= 2; x++) for (let y = 12; y <= 15; y++) {
    const id = G(x, y, 10);
    if (id === BROWN || id === BLACK) S(x, y, 10, RED);
  }
  S(-1, 15, 10, RED); S(2, 15, 10, RED); S(1, 15, 10, GOLD);
}

// ---------- hollow out invisible interior (keeps a 2-thick shell) ----------
{
  const drop = [];
  for (const k of V.keys()) {
    const [x, y, z] = k.split(',').map(Number);
    let full = true;
    for (let dx = -2; dx <= 2 && full; dx++) for (let dy = -2; dy <= 2 && full; dy++) for (let dz = -2; dz <= 2 && full; dz++)
      if (!V.has(K(x + dx, y + dy, z + dz))) full = false;
    if (full) drop.push(k);
  }
  for (const k of drop) V.delete(k);
}

// ================= EMIT =================
const inClear = (x, z) => (x / 19) ** 2 + (z / 22) ** 2 <= 1;
const inRug = (x, z) => (x / 14) ** 2 + (z / 20) ** 2 <= 1;
for (let x = -22; x <= 22; x++) for (let z = -22; z <= 22; z++) {
  if (!inClear(x, z)) continue;
  cube(x, 1, z, x, 9, z, AIR);
  if (inRug(x, z)) block(x, 0, z, AIR);
}
const logs = [[1,-7],[4,-3],[12,11],[14,18],[18,18],[19,18],[21,18],[20,19],[14,-22],[8,-20],[22,-15],[-19,-14],[1,-13],[18,-13],[-19,-11],[-1,-10],[3,-10],[17,-11],[-6,-8],[-19,-7],[-22,-5],[-7,-5],[7,-2],[-20,-1],[-6,-1],[8,-1],[-15,0],[-6,1],[0,1],[-15,2],[8,3],[15,3],[-18,4],[-7,4],[-7,5],[-2,7],[-19,8],[-10,8],[-7,8],[-6,9],[18,9],[-21,11],[-5,13],[22,13],[-17,15],[-16,15],[-9,15],[11,17],[-18,19],[12,20],[5,21]];
for (const [x, z] of logs) if (inClear(x, z)) block(x, 0, z, AIR);

// rug
for (let x = -14; x <= 14; x++) for (let z = -20; z <= 20; z++) {
  const d = (x / 14) ** 2 + (z / 20) ** 2;
  if (d > 1) continue;
  let id = RED;
  if (d > 0.84) id = GREEN;
  else if (d > 0.74) id = WHITE;
  else if (d > 0.68) id = GREEN;
  else {
    const mx = ((x % 6) + 6) % 6, mz = ((z % 6) + 6) % 6;
    if ((mx === 3 && mz === 3) || (mx === 3 && (mz === 2 || mz === 4)) || (mz === 3 && (mx === 2 || mx === 4))) id = WHITE;
  }
  block(x, -1, z, id);
}

// christmas tree with skirt and star (behind, south-east)
{
  const tx = 12, tz = 13;
  for (let x = tx - 6; x <= tx + 6; x++) for (let z = tz - 6; z <= tz + 6; z++) {
    if (Math.hypot(x - tx, z - tz) <= 6) cube(x, 0, z, x, 16, z, AIR);
    if (Math.hypot(x - tx, z - tz) <= 5.5) block(x, -1, z, ((x + z) & 1) ? WHITE : RED);
  }
  cube(tx, 0, tz, tx, 2, tz, OAK_LOG);
  let glow = 0;
  for (let y = 3; y <= 14; y++) {
    const tier = (y - 3) % 4;
    const r = Math.max(0.6, 5.2 - (y - 3) * 0.38 - tier * 0.55 + 0.4);
    for (let x = tx - 6; x <= tx + 6; x++) for (let z = tz - 6; z <= tz + 6; z++) {
      const dd = Math.hypot(x - tx, z - tz);
      if (dd > r) continue;
      let id = hash(x, y, z) < 0.5 ? LEAVES : GREEN;
      if (dd > r - 1) {
        const h = hash(x, y * 3, z);
        if (h < 0.09) id = RED; else if (h < 0.15) id = GOLD; else if (h < 0.19) id = LIGHT_BLUE;
        else if (h < 0.21 && glow < 8) { id = GLOWSTONE; glow++; }
      }
      block(x, y, z, id);
    }
  }
  block(tx, 15, tz, GOLD); block(tx, 16, tz, GLOWSTONE); block(tx, 17, tz, GOLD);
  block(tx - 1, 16, tz, GOLD); block(tx + 1, 16, tz, GOLD); block(tx, 16, tz - 1, GOLD); block(tx, 16, tz + 1, GOLD);
}
function present(x1, z1, w, h, d, col, rib) {
  const x2 = x1 + w - 1, z2 = z1 + d - 1, y2 = h - 1;
  cube(x1, 0, z1, x2, y2, z2, col);
  const mx = Math.floor((x1 + x2) / 2), mz = Math.floor((z1 + z2) / 2);
  cube(mx, 0, z1, mx, y2, z2, rib); cube(x1, 0, mz, x2, y2, mz, rib);
  block(mx, y2 + 1, mz, rib); block(mx - 1, y2 + 1, mz, rib); block(mx + 1, y2 + 1, mz, rib);
}
present(7, 15, 3, 2, 3, RED, GOLD);
present(14, 16, 2, 2, 2, BLUE, WHITE);
present(15, 9, 2, 2, 2, PURPLE, YELLOW);
present(9, 7, 3, 2, 2, WHITE, RED);
present(-12, -6, 3, 3, 3, GREEN, RED);
present(-11, -10, 2, 2, 2, BLUE, WHITE);
present(-13, -2, 2, 2, 2, YELLOW, RED);
for (const [x, y, z, c] of [[11, 0, -4, RED], [12, 0, -4, BLUE], [13, 0, -4, YELLOW], [11, 0, -3, GREEN], [12, 0, -3, ORANGE],
  [11, 1, -4, LIGHT_BLUE], [12, 1, -4, PINK], [11, 2, -4, PURPLE], [13, 0, -2, CYAN], [10, 0, -6, MAGENTA]]) block(x, y, z, c);
// teddy bear on the rug, front-west
{
  const bx = -8, bz = -15;
  for (let x = bx - 2; x <= bx + 2; x++) for (let y = 0; y <= 6; y++) for (let z = bz - 3; z <= bz + 2; z++) {
    if (((x - bx) / 1.6) ** 2 + ((y - 1) / 1.4) ** 2 + ((z - bz) / 1.4) ** 2 <= 1) block(x, y, z, BROWN);
    if ((x - bx) ** 2 + (y - 3.5) ** 2 + (z - bz + 0.2) ** 2 <= 1.69) block(x, y, z, BROWN);
  }
  block(bx - 1, 5, bz, BROWN); block(bx + 1, 5, bz, BROWN);
  block(bx - 1, 4, bz - 1, BLACK); block(bx + 1, 4, bz - 1, BLACK);
  block(bx, 3, bz - 2, SAND); block(bx, 4, bz - 2, BLACK);
  block(bx, 2, bz - 2, RED); block(bx - 1, 2, bz - 2, RED); block(bx + 1, 2, bz - 2, RED);
  block(bx - 2, 1, bz - 1, BROWN); block(bx + 2, 1, bz - 1, BROWN);
  block(bx - 1, 0, bz - 2, BROWN); block(bx + 1, 0, bz - 2, BROWN);
}

// the horse, turned 25 degrees so its head faces north-north-east
{
  const th = 25 * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
  let ymin = 99, ymax = -99;
  for (const k of V.keys()) { const y = +k.split(',')[1]; ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
  for (let X = -22; X <= 22; X++) for (let Z = -22; Z <= 22; Z++) {
    const lx = Math.round(X * c + Z * s), lz = Math.round(-X * s + Z * c);
    for (let y = ymin; y <= ymax; y++) {
      const id = V.get(K(lx, y, lz));
      if (id !== undefined) block(X, y, Z, id);
    }
  }
}