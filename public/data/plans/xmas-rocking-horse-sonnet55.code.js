// xmas-rocking-horse-sonnet55 — prompt:
// a wooden rocking horse...

const R = Math.round;
const W = new Map();
function set(x, y, z, id) { x = R(x); y = R(y); z = R(z); W.set(x + ',' + y + ',' + z, [x, y, z, id]); }
function box(x1, y1, z1, x2, y2, z2, id) {
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) set(x, y, z, id);
}
function boxS(x1, y1, z1, x2, y2, z2, id) {
  for (const s of [-1, 1]) box(Math.min(s * x1, s * x2), y1, z1, Math.max(s * x1, s * x2), y2, z2, id);
}
function blob(cx, cy, cz, rx, ry, rz, id) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
        const d = dx * dx + dy * dy + dz * dz;
        if (d <= 1) set(x, y, z, typeof id === 'function' ? id(x, y, z, Math.sqrt(d)) : id);
      }
}
function exposed(x, y, z) {
  return !(W.has((x + 1) + ',' + y + ',' + z) && W.has((x - 1) + ',' + y + ',' + z) &&
    W.has(x + ',' + (y + 1) + ',' + z) && W.has(x + ',' + (y - 1) + ',' + z) &&
    W.has(x + ',' + y + ',' + (z + 1)) && W.has(x + ',' + y + ',' + (z - 1)));
}
function paintSurface(pred, id) {
  for (const e of Array.from(W.values())) {
    if (pred(e[0], e[1], e[2], e[3]) && exposed(e[0], e[1], e[2])) set(e[0], e[1], e[2], id);
  }
}
function hash3(a, b, c) {
  return (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) >>> 0;
}
function dapple(x, y, z) {
  const h = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
  return ((h >>> 7) % 4 === 0) ? LIGHT_GRAY : WHITE;
}
function curveLine(p, q, sag, id) {
  const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    set(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * Math.sin(Math.PI * t), p[2] + (q[2] - p[2]) * t, id);
  }
}

// ---------- RUG ----------
for (let x = -10; x <= 10; x++) for (let z = -18; z <= 18; z++) {
  const u = (x / 9.5) * (x / 9.5) + (z / 18) * (z / 18);
  if (u <= 1) {
    let id;
    if (u > 0.86) id = YELLOW;
    else if (u > 0.74) id = RED;
    else if (u > 0.68) id = WHITE;
    else id = ((Math.abs(x) + Math.abs(z)) % 6 === 0) ? LIGHT_BLUE : BLUE;
    set(x, -1, z, id);
  }
}

// ---------- ROCKERS ----------
const ry = z => R(z * z / 60);
for (let z = -17; z <= 17; z++) {
  const y0 = ry(z);
  for (const sx of [-3, 3]) for (let dx = -1; dx <= 1; dx++) {
    set(sx + dx, y0, z, OAK_LOG);
    set(sx + dx, y0 + 1, z, PLANKS);
    if (Math.abs(z) >= 15) set(sx + dx, y0 + 2, z, PLANKS);
  }
}
for (let z = -15; z <= 15; z += 5) {
  for (const sx of [-1, 1]) set(sx * 4, ry(z), z, GOLD);
}
for (const sx of [-3, 3]) for (const zz of [-17, 17]) blob(sx, 8.5, zz, 1.5, 1.5, 1.5, GOLD);
for (const z0 of [-13, 0, 13]) box(-1, ry(z0), z0, 1, ry(z0) + 1, z0 + 1, PLANKS);

// ---------- LEGS ----------
function leg(sx, zf, yf, zt, yt) {
  for (let y = yf; y <= yt; y++) {
    const t = (y - yf) / (yt - yf);
    const zc = R(zf + (zt - zf) * t);
    box(sx - 1, y, zc - 1, sx + 1, y, zc + 1, y <= yf + 1 ? BLACK : WHITE);
  }
}
for (const sx of [-3, 3]) {
  leg(sx, -11, 4, -3, 16);
  leg(sx, 15, 6, 8, 16);
}
// gold ankle bands
for (const sx of [-3, 3]) {
  boxS(Math.abs(sx) - 1, 8, -9, Math.abs(sx) + 1, 8, -9, GOLD);
}

// ---------- BODY ----------
blob(0, 17, 3, 3.8, 4.2, 9, dapple);
blob(0, 17.3, -2.5, 3.7, 4.6, 4.6, dapple);
blob(0, 17.3, 9, 3.9, 4.4, 4.2, dapple);

// ---------- NECK ----------
for (let t = 0; t <= 1.01; t += 0.05) blob(0, 19 + 7 * t, -5 - 4.5 * t, 2.6, 3, 3, dapple);

// ---------- HEAD ----------
for (let u = 0; u <= 1.01; u += 0.05) blob(0, 27 - 2.8 * u, -10 - 7 * u, 2.7 - 0.9 * u, 3 - 1.0 * u, 3.2 - 1.0 * u, dapple);
blob(0, 23.6, -17, 2.2, 2.1, 2.0, PINK);

// bridle
const skin = id => id === WHITE || id === LIGHT_GRAY || id === PINK;
paintSurface((x, y, z, id) => z >= -16 && z <= -15 && y >= 21 && y <= 27 && skin(id), RED);
paintSurface((x, y, z, id) => z === -12 && y >= 23 && skin(id), RED);
paintSurface((x, y, z, id) => z === -12 && Math.abs(x) >= 2 && y === 25, GOLD);
paintSurface((x, y, z, id) => z === -15 && Math.abs(x) >= 2 && y === 24, GOLD);

// nostrils
set(-1, 24, -18, BLACK); set(1, 24, -18, BLACK);

// eyes
for (const s of [-1, 1]) {
  box(Math.min(s * 2, s * 3), 26, -14, Math.max(s * 2, s * 3), 27, -13, WHITE);
  box(Math.min(s * 2, s * 3), 26, -14, Math.max(s * 2, s * 3), 27, -14, BLACK);
  set(s * 2, 28, -14, BLACK);
}

// ears
boxS(2, 28, -10, 3, 31, -9, WHITE);
boxS(2, 29, -11, 3, 30, -11, PINK);
boxS(2, 32, -10, 2, 32, -10, WHITE);
// forelock
box(-1, 29, -11, 1, 31, -9, BLACK);
box(-1, 28, -12, 1, 29, -11, BLACK);

// ---------- MANE ----------
for (let i = 0, t = 0; t <= 1.05; t += 0.06, i++) {
  const cy = 20.8 + 7 * t, cz = -2.2 - 4.5 * t;
  const sh = (i % 2) ? 1 : -1;
  box(-1 + sh, R(cy) - 1, R(cz) - 1, 1 + sh, R(cy) + 1, R(cz) + 1, BLACK);
  if (i % 3 === 0) set(sh * 3, cy, cz, BLACK);
}
box(-1, 28, -8, 1, 30, -7, BLACK);

// ---------- TAIL ----------
const pts = [[0, 19, 13], [0, 21, 15.5], [0, 21, 18], [0, 18.5, 19.5], [0, 15, 20.3], [0, 12, 20]];
for (let i = 0; i < pts.length - 1; i++) {
  for (let s = 0; s <= 1.001; s += 0.1) {
    blob(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s,
      pts[i][2] + (pts[i + 1][2] - pts[i][2]) * s, 1.4, 1.4, 1.4, BLACK);
  }
}
blob(0, 11.5, 19.8, 2.2, 2.6, 1.5, BLACK);
blob(0, 19.5, 14, 2.5, 1.2, 1.2, RED);
set(0, 19, 14, GOLD);

// ---------- SADDLE ----------
blob(0, 19.6, 3.5, 4.3, 3.2, 5.2, (x, y, z, d) => d > 0.86 ? GOLD : BLUE);
blob(0, 21.4, 3.5, 3.4, 1.6, 4.4, (x, y, z, d) => d > 0.8 ? GOLD : RED);
blob(0, 23.2, -0.4, 1.3, 1.6, 1.1, RED);
set(0, 25, -0.4, GOLD);
blob(0, 23, 7.6, 2.8, 1.6, 1.1, RED);
for (const s of [-1, 1]) {
  boxS(5, 15, 3, 5, 18, 3, BROWN);
  boxS(4, 18, 3, 4, 19, 3, BROWN);
  boxS(5, 13, 2, 5, 13, 4, GOLD);
  boxS(5, 14, 2, 5, 14, 2, GOLD);
  boxS(5, 14, 4, 5, 14, 4, GOLD);
}

// ---------- HANDLE + REINS ----------
box(-8, 23, -8, 8, 23, -8, PLANKS);
for (const s of [-1, 1]) {
  blob(s * 9, 23, -8, 1.4, 1.4, 1.4, RED);
  curveLine([s * 3, 23, -15], [s * 8, 23, -8], 2.5, RED);
  set(s * 3, 23, -15, GOLD);
}

// ---------- CHEST BOW + HOLLY ----------
blob(-2, 17, -8, 1.6, 1.2, 1, RED);
blob(2, 17, -8, 1.6, 1.2, 1, RED);
box(-1, 13, -8, 0, 16, -8, RED);
box(1, 14, -8, 1, 16, -8, RED);
box(0, 17, -9, 0, 17, -9, GOLD);
blob(0, 19.3, -8.2, 2.2, 0.9, 0.8, GREEN);
set(-1, 20, -9, RED); set(1, 20, -9, RED); set(0, 19, -9, RED);

// ---------- GIFTS ----------
function gift(x1, z1, w, h, d, c, rib) {
  const x2 = x1 + w - 1, z2 = z1 + d - 1;
  const cx = x1 + Math.floor((w - 1) / 2), cz = z1 + Math.floor((d - 1) / 2);
  for (let x = x1; x <= x2; x++) for (let y = 0; y < h; y++) for (let z = z1; z <= z2; z++) {
    let id = c;
    const onZ = (z === z1 || z === z2), onX = (x === x1 || x === x2), top = (y === h - 1);
    if ((x === cx && (onZ || top)) || (z === cz && (onX || top))) id = rib;
    set(x, y, z, id);
  }
  set(cx, h, cz, rib); set(cx - 1, h, cz, rib); set(cx + 1, h, cz, rib);
}
gift(-9, -12, 3, 3, 3, RED, GOLD);
gift(-6, -15, 2, 2, 2, GREEN, GOLD);
gift(7, -12, 4, 3, 3, BLUE, WHITE);
gift(6, -16, 2, 2, 2, PURPLE, GOLD);
gift(-9, 8, 3, 3, 3, MAGENTA, GOLD);

// ---------- BALL ----------
blob(8, 2, 4, 2.5, 2.5, 2.5, (x, y) => (y % 2 === 0) ? RED : WHITE);

// ---------- CHRISTMAS TREE (background) ----------
box(-15, 0, 7, -13, 2, 9, OAK_LOG);
const radii = [4, 4, 3, 3, 2, 2, 1];
for (let k = 0; k < radii.length; k++) {
  const r = radii[k], y = 3 + k;
  for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
    if (dx * dx + dz * dz <= r * r + r * 0.5) {
      const h = hash3(dx + 50, y, dz + 50) % 11;
      let id = GREEN;
      if (h === 0 && (Math.abs(dx) === r || Math.abs(dz) === r || r <= 2)) id = RED;
      else if (h === 1 && (Math.abs(dx) === r || Math.abs(dz) === r)) id = GLOWSTONE;
      else if (h === 2 && (Math.abs(dx) === r || Math.abs(dz) === r)) id = GOLD;
      set(-14 + dx, y, 8 + dz, id);
    }
  }
}
blob(-14, 10.5, 8, 1.3, 1.3, 1.3, GOLD);

// ---------- EMIT ----------
cube(-10, 0, -20, 10, 8, 20, AIR);
cube(-19, 0, 3, -9, 12, 13, AIR);
for (const e of W.values()) block(e[0], e[1], e[2], e[3]);