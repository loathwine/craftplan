// xmas-krampus-opus — prompt:
// Krampus...

const S = new Map();
const K = (x, y, z) => x + ',' + y + ',' + z;
function P(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (Math.abs(x) > 22 || Math.abs(z) > 22 || y < -8 || y > 33) return;
  block(x, y, z, id);
  if (id === AIR) S.delete(K(x, y, z)); else S.set(K(x, y, z), id);
}
function H(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
const FURSET = new Set([BROWN, BLACK, OAK_LOG, DIRT]);
function fur(x, y, z) { const r = H(x, y, z); return r < 0.42 ? BROWN : r < 0.72 ? BLACK : r < 0.88 ? OAK_LOG : DIRT; }
function dark(x, y, z) { const r = H(x, y, z); return r < 0.62 ? BLACK : r < 0.88 ? BROWN : OAK_LOG; }
const solid = id => () => id;

function blob(cx, cy, cz, rx, ry, rz, col, shell, shag) {
  shag = shag == null ? 0.16 : shag;
  const m = Math.min(rx, ry, rz);
  for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const j = (H(x + 11, y, z - 5) - 0.5) * shag * 2;
        if (d <= 1 + j && (!shell || d >= 1 - shell / m)) P(x, y, z, col(x, y, z));
      }
}
function tube(a, b, r1, r2, col, shag) {
  shag = shag == null ? 0.25 : shag;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(2, Math.ceil(L * 2));
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = r1 + (r2 - r1) * t;
    const cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, cz = a[2] + (b[2] - a[2]) * t;
    const R = Math.ceil(r + 1);
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++)
      for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++)
        for (let z = Math.floor(cz - R); z <= Math.ceil(cz + R); z++) {
          const d = Math.hypot(x - cx, y - cy, z - cz);
          if (d <= r + (H(x, y + 3, z) - 0.5) * shag * 2) P(x, y, z, col(x, y, z, t));
        }
  }
}
function spline(pts, per) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < per; s++) {
      const t = s / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function sweep(pts, per, r1, r2, col) {
  const s = spline(pts, per), n = s.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = r1 + (r2 - r1) * t, c = s[i], R = Math.ceil(r + 1);
    for (let x = Math.floor(c[0] - R); x <= Math.ceil(c[0] + R); x++)
      for (let y = Math.floor(c[1] - R); y <= Math.ceil(c[1] + R); y++)
        for (let z = Math.floor(c[2] - R); z <= Math.ceil(c[2] + R); z++)
          if (Math.hypot(x - c[0], y - c[1], z - c[2]) <= r) P(x, y, z, col(x, y, z, t));
  }
}
function path(pts, per, col) {
  const s = spline(pts, per);
  s.forEach((c, i) => P(c[0], c[1], c[2], col(i, c)));
}
function seg(a, b, col) {
  const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.2) || 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, col(i));
  }
}
const chainCol = i => (i % 2 ? GRAY : IRON);

// ---------- SITE: clear trees, snowy clearing ----------
cube(-22, 1, -22, 22, 16, -13, AIR);
cube(-17, 1, -13, 17, 20, 15, AIR);
cube(-17, 0, -13, 17, 0, 15, AIR);
for (let x = -14; x <= 14; x++)
  for (let z = -12; z <= 12; z++) {
    const e = (x / 14) ** 2 + (z / 12) ** 2;
    if (e <= 1 + (H(x, 0, z) - 0.5) * 0.12) P(x, 0, z, H(x, 7, z) < 0.06 ? ICE : SNOW);
  }
[[-12, 1, -4, 2.5, 1, 2], [11, 1, 3, 2.5, 1, 2], [9, 1, -9, 2, 1, 1.5], [-10, 1, 6, 2, 1, 2]]
  .forEach(d => blob(d[0], d[1] - 0.6, d[2], d[3], d[4], d[5], solid(SNOW), 0, 0.1));

// ---------- LEGS (goat legs, digitigrade) ----------
function leg(s, dz) {
  const hx = s * 4, hz = -2 + dz;
  for (let x = hx - 1; x <= hx + 1; x++)
    for (let z = hz - 1; z <= hz + 1; z++)
      for (let y = 1; y <= 2; y++)
        if (!(x === hx && z === hz - 1)) P(x, y, z, y === 1 && z === hz - 1 ? OBSIDIAN : BLACK);
  blob(hx, 3.4, hz + 0.3, 1.9, 1.3, 1.9, dark);
  tube([hx, 3.5, hz + 0.3], [hx, 7.5, hz + 4], 1.2, 1.6, dark);
  blob(hx, 7.8, hz + 4.2, 1.8, 1.8, 1.8, fur);
  tube([hx, 8, hz + 4], [s * 4.2, 10.5, hz + 0.5], 1.9, 2.5, fur);
  tube([s * 4.2, 10.5, hz + 0.5], [s * 3.2, 13, 2], 2.6, 3.1, fur, 0.35);
}
leg(-1, -1);
leg(1, 0.5);

// ---------- TORSO (hunched) ----------
blob(0, 13, 2, 5, 3, 4, fur, 2);
blob(0, 16, 1, 5, 3.5, 4, fur, 2);
blob(0, 18.5, -1, 5.5, 3.5, 4.5, fur, 2);
blob(0, 21, 2, 6.5, 3.5, 4.8, fur, 2, 0.22);
blob(-6, 20.5, 0, 2.6, 2.6, 2.6, fur, 0, 0.25);
blob(6, 20.5, 0, 2.6, 2.6, 2.6, fur, 0, 0.25);
blob(0, 21, -3, 3, 2.6, 3, fur, 1.6);
blob(0, 23, -1.5, 4.8, 3, 3.8, dark, 1.6, 0.3);

// ---------- WAIST CHAIN + COWBELLS ----------
for (let a = 0; a < 64; a++) {
  const th = (a / 64) * Math.PI * 2, cz = Math.cos(th), sx = Math.sin(th);
  const front = Math.max(0, -cz);
  P(sx * 5.8, 12.4 - front * 1.2, 2 + cz * 4.8, a % 2 ? GRAY : IRON);
}
function bell(x, y, z, big) {
  P(x, y, z, IRON);
  P(x, y - 1, z, GOLD);
  if (big) { [[1, 0], [-1, 0], [0, 1]].forEach(o => P(x + o[0], y - 2, z + o[1], GOLD)); P(x, y - 2, z, GOLD); P(x, y - 3, z, COPPER); }
  else P(x, y - 2, z, COPPER);
}
bell(-3, 10.6, -2.6, true);
bell(0, 10, -3.8, true);
bell(3, 10.6, -2.6, true);
bell(-5, 11.5, 0, false);
bell(5, 11.5, 0, false);

// ---------- CHEST SASH CHAIN ----------
function frontDrape(x, y, id) {
  for (let z = -14; z < 10; z++) {
    const v = S.get(K(x, y, z));
    if (v != null) { if (FURSET.has(v)) P(x, y, z - 1, id); return; }
  }
}
{
  const a = [-6, 22], b = [5, 13], n = 26;
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
    frontDrape(x, y, i % 2 ? GRAY : IRON);
  }
}

// ---------- BASKET on back ----------
for (let y = 14; y <= 24; y++) {
  const r = 3.2 + (y - 14) * 0.06;
  for (let x = -5; x <= 5; x++)
    for (let z = 5; z <= 14; z++) {
      const d = Math.hypot(x, z - 9.5);
      if (d <= r && d > r - 1.1) P(x, y, z, y === 24 || y === 14 ? OAK_LOG : ((x + z + y) & 1 ? PLANKS : BROWN));
    }
}
disk(0, 13, 10, 2, OAK_LOG);
blob(0, 24.5, 9.5, 2.6, 1.4, 2.6, (x, y, z) => (H(x, y, z) < 0.8 ? BLACK : OBSIDIAN), 0, 0.2);
[[-1, 25, 9, -3, 30, 11], [1, 25, 10, 3, 30, 12], [0, 25, 8, 0, 31, 9], [-2, 25, 10, -2, 29, 13], [2, 25, 9, 4, 29, 8]]
  .forEach(l => seg([l[0], l[1], l[2]], [l[3], l[4], l[5]], i => (i % 3 === 0 ? WHITE : BROWN)));
for (const sx of [-3, 3]) for (let z = -2; z <= 6; z++) {
  for (let y = 30; y > 10; y--) {
    const v = S.get(K(sx, y, z));
    if (v != null) { if (FURSET.has(v)) P(sx, y + 1, z, BROWN); break; }
  }
}

// ---------- TAIL ----------
sweep([[0, 12, 5], [1, 10, 8], [3, 8, 11], [5, 9, 13], [6, 11.5, 13]], 5, 1.2, 0.5, dark);
blob(6, 12.5, 13, 1.4, 1.6, 1.4, solid(BLACK), 0, 0.3);

// ---------- RIGHT ARM raising the birch rute ----------
tube([6.5, 20.5, 0], [10.5, 16.5, -1.5], 2.2, 1.8, fur, 0.3);
tube([10.5, 16.5, -1.5], [11, 21.5, -5], 1.8, 1.3, fur, 0.3);
blob(11, 22.5, -5.5, 1.6, 1.6, 1.6, solid(BLACK), 0, 0.1);
{
  const base = [11, 19, -6];
  const tips = [[13, 32, -7], [14, 31, -5], [15, 30, -8], [12, 32, -5], [16, 29, -6], [13, 31, -9], [11, 31, -7], [15, 32, -6]];
  tips.forEach((t, k) => seg([base[0] + (k % 3) - 1, base[1], base[2] + ((k >> 1) % 2)], t, i => (H(i, k, 3) < 0.35 ? WHITE : i % 4 === 0 ? BLACK : BROWN)));
  for (const ry of [21, 25]) for (let x = 10; x <= 13; x++) for (let z = -8; z <= -5; z++)
    if (x === 10 || x === 13 || z === -8 || z === -5) P(x + (ry - 21) * 0.3, ry, z, RED);
  P(13, 24, -8.5, RED); P(14, 23, -9, RED);
}
[[10, 23, -7], [12, 23, -7], [11, 24, -7]].forEach(c => P(c[0], c[1], c[2], WHITE));

// ---------- LEFT ARM reaching forward with chains ----------
tube([-6.5, 20.5, 0], [-10.5, 15.5, -1], 2.2, 1.8, fur, 0.3);
tube([-10.5, 15.5, -1], [-10, 14, -6.5], 1.8, 1.3, fur, 0.3);
blob(-10, 13.8, -7.5, 1.5, 1.3, 1.5, solid(BLACK), 0, 0.1);
for (let x = -13; x <= -7; x++) for (let y = 11; y <= 17; y++) {
  const d = Math.hypot(x + 10, y - 14.3);
  if (d >= 1.6 && d <= 2.4) P(x, y, -5, IRON);
}
[[-12, 14, -9, -12.5, 12, -11], [-11, 14, -9, -11, 13, -11.5], [-9, 14, -9, -9, 13, -11.5], [-8, 13.5, -8.5, -7.5, 12, -10.5]]
  .forEach(f => { seg([f[0], f[1], f[2]], [f[3], f[4], f[5]], () => BLACK); P(f[3], f[4] - 1, f[5] - 0.5, WHITE); });
path([[-10, 12, -8], [-10.5, 9, -9], [-10, 5, -10], [-9, 2, -10.5], [-7, 1, -11], [-4, 1, -12], [-1, 1, -12.5], [1, 1, -11.5]], 4, chainCol);
for (let x = 0; x <= 3; x++) for (let z = -13; z <= -10; z++) if (x === 0 || x === 3 || z === -13 || z === -10) P(x, 1, z, IRON);
path([[-10, 12, -5], [-11, 10, -4.5], [-11.5, 8, -4], [-11, 6, -4]], 3, chainCol);

// ---------- HEAD ----------
blob(0, 22, -5.5, 3, 3, 3, dark, 0, 0.12);
blob(0, 15.5, -7, 2.6, 2.4, 1.8, dark, 0, 0.3);
tube([0, 15, -7.2], [0.5, 10, -6.5], 1.8, 0.4, dark, 0.3);
cube(-1, 20, -11, 1, 21, -8, BLACK);
cube(-1, 22, -10, 1, 22, -8, BLACK);
cube(-1, 21, -11, 1, 21, -11, OBSIDIAN);
P(0, 22, -11, OBSIDIAN);
cube(-1, 18, -10, 1, 19, -8, RED);
cube(-2, 16, -10, 2, 17, -7, BLACK);
P(-1, 19, -11, WHITE); P(1, 19, -11, WHITE); P(-1, 18, -11, WHITE); P(1, 18, -11, WHITE);
P(-2, 18, -10, WHITE); P(2, 18, -10, WHITE);
P(-2, 19, -10, WHITE); P(2, 19, -10, WHITE);
path([[0, 18, -11], [0, 17, -12], [0, 15, -12.5], [0.4, 13, -12], [0.3, 11.5, -11], [0, 11, -9.6]], 3, (i, c) => (i > 13 ? PINK : RED));
P(-1, 17, -12, RED); P(1, 17, -12, RED); P(-1, 16, -12, RED); P(1, 16, -12, RED);
P(-2, 22, -8, NEON_RED); P(2, 22, -8, NEON_RED);
P(-2, 22, -9, LAVA); P(2, 22, -9, LAVA);
[[-3, 24, -7], [-2, 23, -9], [-1, 23, -10], [3, 24, -7], [2, 23, -9], [1, 23, -10]].forEach(b => P(b[0], b[1], b[2], OBSIDIAN));
for (const s of [-1, 1]) {
  tube([s * 2.8, 22.5, -4.5], [s * 6.8, 23, -3.5], 1.0, 0.2, solid(BLACK), 0);
  P(s * 4, 22, -5, RED); P(s * 5, 22.5, -4.5, RED);
}
function horn(s, w) {
  const pts = [[1.6, 24, -5], [2.6, 26.5, -5.5], [4, 29.5, -4.2], [6, 31.5, -1.5], [8.6 + w, 32, 1.5], [11 + w, 30, 3], [12 + w, 27.5, 1.5], [11.5 + w, 26, -0.5]]
    .map(p => [p[0] * s, p[1], p[2]]);
  sweep(pts, 5, 1.7, 0.45, (x, y, z, t) => (t > 0.86 ? LIGHT_GRAY : Math.floor(t * 22) % 3 === 0 ? GRAY : OBSIDIAN));
}
horn(1, 0);
horn(-1, -1);

// frost on hump & shoulders
for (let x = -9; x <= 9; x++) for (let z = -4; z <= 7; z++)
  for (let y = 30; y > 18; y--) {
    const v = S.get(K(x, y, z));
    if (v != null) { if (FURSET.has(v) && H(x, 9, z) < 0.4) P(x, y + 1, z, SNOW); break; }
  }

// ---------- FOREGROUND: fire braziers, lantern, twigs, coal, lost gift ----------
for (const bx of [-8, 8]) {
  cube(bx, 1, -11, bx, 3, -11, COBBLE);
  cube(bx - 1, 4, -12, bx + 1, 4, -10, IRON);
  P(bx, 4, -11, LAVA);
  P(bx, 5, -11, FIRE);
}
cube(14, -1, -6, 14, 7, -6, OAK_LOG);
P(13, 7, -6, OAK_LOG);
P(12, 7, -6, IRON); P(12, 6, -6, GLOWSTONE); P(12, 5, -6, IRON);
seg([4, 1, -9], [8, 1, -8], i => (i % 2 ? WHITE : BROWN));
seg([5, 1, -11], [7, 1, -13], () => BROWN);
[[-4, 1, -7], [-5, 1, -8], [6, 1, -6], [2, 1, -9]].forEach(c => P(c[0], c[1], c[2], BLACK));
cube(9, 1, -5, 10, 2, -4, RED);
P(9, 3, -4, GOLD); P(10, 3, -5, GOLD);
seg([9, 2, -6], [10, 2, -6], () => GOLD);

// ---------- SNOWY FIRS (background) ----------
function fir(x0, z0, h) {
  cube(x0, -2, z0, x0, 3, z0, OAK_LOG);
  const tiers = 4;
  for (let k = 0; k < tiers; k++) {
    const yb = 3 + Math.floor(k * h / (tiers + 0.5)), R = 4.2 - k * 0.85;
    for (let y = yb; y < yb + 3; y++) {
      const r = R * (1 - (y - yb) / 3.2) + 0.5;
      for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) {
        const d = Math.hypot(x, z);
        if (d <= r && (d > r - 1.1 || y === yb + 2)) P(x0 + x, y, z0 + z, (y === yb + 2 || (d > r - 0.7 && H(x, y, z) < 0.3)) ? SNOW : (H(x0 + x, y, z0 + z) < 0.5 ? LEAVES : GREEN));
      }
    }
  }
  P(x0, 2 + h, z0, GREEN); P(x0, 3 + h, z0, SNOW);
}
fir(-13, 10, 13);
fir(13, 11, 15);