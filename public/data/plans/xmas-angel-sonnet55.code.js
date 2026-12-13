// xmas-angel-sonnet55 — prompt:
// a Christmas angel blowing a trumpet...

const LIM = 3980;
const P = new Map(), LV = new Map();
let lvl = 0;
function put(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  const k = x + ',' + y + ',' + z;
  P.set(k, id);
  LV.set(k, lvl);
}
function sph(cx, cy, cz, r, id) {
  for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        const dx = x - cx, dy = y - cy, dz = z - cz;
        if (dx * dx + dy * dy + dz * dz <= r * r + 0.01) put(x, y, z, id);
      }
}
function limb(a, b, r, id) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.ceil(d / 0.5);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    sph(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, id);
  }
}
function ell(y, rx, rz, fn) {
  const X = Math.ceil(rx), Z = Math.ceil(rz);
  for (let x = -X; x <= X; x++)
    for (let z = -Z; z <= Z; z++) {
      const q = (x / rx) ** 2 + (z / rz) ** 2;
      if (q <= 1) put(x, y, z, fn(x, z, q));
    }
}
function disc(y, R, id, edge) {
  const M = Math.ceil(R + 2);
  for (let x = -M; x <= M; x++)
    for (let z = -M; z <= M; z++) {
      const d = Math.hypot(x, z), th = Math.atan2(z, x);
      const rr = R + 0.7 * Math.sin(5 * th) + 0.5 * Math.sin(9 * th + 1);
      if (d <= rr) put(x, y, z, (edge && d > rr - 1.1) ? edge : id);
    }
}

// ---------- snowy base (medium priority) ----------
lvl = 1;
disc(-1, 9, SNOW);
disc(0, 10, SNOW);
lvl = 0;

// ---------- marble pedestal ----------
for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) {
  const d = Math.hypot(x, z);
  if (d <= 6.5) put(x, 1, z, d > 5.4 ? GOLD : MARBLE);
}
for (let y = 2; y <= 4; y++)
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) {
    const d = Math.hypot(x, z);
    if (d <= 5 && d > 3) {
      const fl = Math.sin(12 * Math.atan2(z, x)) > 0.6;
      put(x, y, z, fl ? LIGHT_GRAY : MARBLE);
    }
  }
for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) {
  const d = Math.hypot(x, z);
  if (d <= 7) put(x, 5, z, d > 6 ? GOLD : MARBLE);
  if (d <= 6.9 && d > 5.8) put(x, 6, z, SNOW);
}

// ---------- robe (hollow shell, flared skirt) ----------
for (let y = 7; y <= 17; y++) {
  const base = 6.5 - (y - 7) * 0.32;
  const R = Math.ceil(base + 1);
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    const d = Math.hypot(x, z), th = Math.atan2(z, x), w = Math.sin(8 * th);
    const r = base + 0.5 * w * (y <= 12 ? 1 : 0.6);
    if (d > r) continue;
    if (!(y === 17 || d > r - 2)) continue;
    let c = WHITE;
    if (w < -0.6 && d > r - 1.2) c = LIGHT_GRAY;
    if (y === 7 && d > r - 1.3) c = GOLD;
    if (y === 8 && d > r - 1.3) c = RED;
    put(x, y, z, c);
  }
  if (y >= 9) put(0, y, -Math.floor(base), GOLD);
}

// ---------- torso ----------
const torso = [[18, 2.8, 2.3], [19, 2.8, 2.2], [20, 3.0, 2.3], [21, 3.4, 2.4], [22, 3.9, 2.5], [23, 2.6, 2.0]];
for (const [y, rx, rz] of torso) {
  ell(y, rx, rz, (x, z, q) => {
    if (y === 18) return RED;
    if (y === 23 && q > 0.55) return GOLD;
    return WHITE;
  });
}
put(0, 18, -3, GOLD); put(-1, 18, -3, GOLD); put(1, 18, -3, GOLD);
// chest pendant
put(0, 21, -3, RED); put(1, 21, -3, GOLD); put(-1, 21, -3, GOLD); put(0, 22, -3, GOLD); put(0, 20, -3, GOLD);
// neck
for (let y = 23; y <= 24; y++) ell(y, 1.3, 1.3, () => SAND);

// ---------- head & hair ----------
sph(0, 27.4, 0.8, 3.4, YELLOW);              // hair mass
for (const s of [-1, 1]) {                    // side locks over shoulders
  for (let y = 21; y <= 27; y++) { put(s * 4, y, 0, YELLOW); put(s * 4, y, -1, YELLOW); }
  put(s * 4, 20, -1, GOLD);
}
for (let y = 19; y <= 26; y++) for (let x = -3; x <= 3; x++) put(x, y, 3, YELLOW); // hair down the back
sph(0, 27, 0, 3, SAND);                       // face
// bangs
for (let x = -2; x <= 2; x++) put(x, 29, -2, YELLOW);
put(-1, 29, -3, YELLOW); put(0, 29, -3, YELLOW); put(2, 28, -2, YELLOW); put(-2, 28, -2, YELLOW);
// face
put(-1, 27, -2, BLUE); put(1, 27, -2, BLUE);
put(-1, 28, -2, BROWN); put(1, 28, -2, BROWN);
put(0, 26, -3, SAND);
put(0, 25, -2, RED);
put(-2, 26, -2, PINK); put(2, 26, -2, PINK); put(-2, 25, -2, PINK); put(2, 25, -2, PINK);

// ---------- halo (vertical gold ring behind head) ----------
for (let x = -5; x <= 5; x++) for (let y = 24; y <= 33; y++) {
  const d = Math.hypot(x, y - 29);
  if (d <= 4.0 && d > 2.9) { put(x, y, 6, GOLD); put(x, y, 7, GOLD); }
}
put(0, 33, 6, GLOWSTONE); put(4, 29, 6, GLOWSTONE); put(-4, 29, 6, GLOWSTONE); put(3, 32, 6, GLOWSTONE); put(-3, 32, 6, GLOWSTONE);

// ---------- wings ----------
for (const s of [-1, 1]) {
  for (let phi = -30; phi <= 105; phi += 2.5) {
    const g = Math.floor((phi + 30) / 10);
    const L = Math.max(7, 17 - 0.17 * Math.abs(phi - 40)) + (g % 2) * 1.5;
    const a = phi * Math.PI / 180;
    for (let r = 1.5; r <= L; r += 0.4) {
      const x = s * (2.2 + r * Math.cos(a)), y = 20 + r * Math.sin(a), z = 2.5 + r * 0.1;
      let c = WHITE;
      if (phi >= 100 || phi <= -30) c = GOLD;
      else if (r > L - 1.4) c = (g % 2) ? LIGHT_GRAY : MARBLE;
      else if (r < 4) c = MARBLE;
      const zz = Math.round(z);
      put(x, y, zz, c);
      put(x, y, zz + 1, c === GOLD ? GOLD : WHITE);
    }
  }
}

// ---------- arms ----------
const D = [11, 4, -6];
const P0 = [0, 25, -4], P1 = [11, 29, -10];
const TP = t => [P0[0] + D[0] * t, P0[1] + D[1] * t, P0[2] + D[2] * t];
sph(3.8, 21.5, 0, 1.3, WHITE); sph(-3.8, 21.5, 0, 1.3, WHITE);
const hB = TP(0.55), hA = TP(0.2);
const wristB = [hB[0], hB[1] - 1.2, hB[2]], wristA = [hA[0], hA[1] - 1.2, hA[2]];
limb([3.8, 21.5, 0], [5.5, 20.5, -3.5], 1, WHITE);
limb([5.5, 20.5, -3.5], wristB, 1, WHITE);
limb([-3.8, 21.5, 0], [-2.5, 20.5, -4.5], 1, WHITE);
limb([-2.5, 20.5, -4.5], wristA, 1, WHITE);

// ---------- trumpet ----------
const dn = Math.hypot(...D), Dn = D.map(v => v / dn);
sph(P1[0] + Dn[0] * 2, P1[1] + Dn[1] * 2, P1[2] + Dn[2] * 2, 1.8, GLOWSTONE); // sound burst
{
  const steps = Math.ceil(dn / 0.5);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, p = TP(t);
    const r = t < 0.72 ? 1 : 1 + (t - 0.72) / 0.28 * 1.9;
    sph(p[0], p[1], p[2], r, t < 0.05 ? IRON : GOLD);
  }
}
// bell rim
for (let i = 0; i < 2; i++) sph(P1[0] + Dn[0] * 0.3, P1[1] + Dn[1] * 0.3, P1[2] + Dn[2] * 0.3, 2.95, GOLD);
sph(P1[0] + Dn[0] * 2, P1[1] + Dn[1] * 2, P1[2] + Dn[2] * 2, 1.4, GLOWSTONE);
// hands and cuffs
sph(hA[0], hA[1] - 1, hA[2], 1.3, SAND);
sph(hB[0], hB[1] - 1, hB[2], 1.3, SAND);
sph(wristA[0] - 1.2, wristA[1] - 0.9, wristA[2] + 0.2, 1, GOLD);
sph(wristB[0] + 0.1, wristB[1] - 1.5, wristB[2] + 0.8, 1, GOLD);

// ---------- floating music notes ----------
lvl = 1;
function note(x, y, z, col) {
  sph(x, y, z, 1, col);
  for (let k = 1; k <= 4; k++) put(x + 1, y + k, z, col);
  put(x + 2, y + 4, z, col); put(x + 2, y + 3, z, col);
}
note(16, 27, -12, RED);
note(19, 22, -13, GREEN);
note(21, 28, -14, YELLOW);
lvl = 0;

// ---------- low priority decor ----------
lvl = 2;
// garland on the column
for (let th = 0; th < Math.PI * 2; th += 0.07) {
  const k = Math.abs(Math.sin(3 * th));
  const yy = Math.round(4.4 - 1.8 * k);
  const x = 5.3 * Math.cos(th), z = 5.3 * Math.sin(th);
  put(x, yy, z, GREEN);
  if (k < 0.1) put(x, 4, z, RED);
  else if (Math.floor(th * 10) % 5 === 0) put(x, yy, z, RED);
}
// gifts
function gift(x1, y1, z1, x2, y2, z2, col, rib) {
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) put(x, y, z, col);
  const mx = Math.round((x1 + x2) / 2), mz = Math.round((z1 + z2) / 2);
  for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) put(mx, y, z, rib);
  for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) put(x, y, mz, rib);
  put(mx, y2 + 1, mz, rib); put(mx - 1, y2 + 1, mz, rib); put(mx + 1, y2 + 1, mz, rib);
}
gift(5, 1, -7, 7, 3, -5, RED, GOLD);
gift(-7, 1, -7, -5, 2, -5, GREEN, WHITE);
gift(-3, 1, -9, -1, 2, -8, BLUE, GOLD);
gift(2, 1, -9, 4, 2, -7, PURPLE, WHITE);
// banner hanging from the trumpet
for (let x = 8; x <= 10; x++) for (let y = 22; y <= 26; y++) put(x, y, -9, y === 22 ? GOLD : RED);
put(9, 24, -9, YELLOW); put(9, 21, -9, GOLD);
// little christmas trees
function tree(tx, tz) {
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= 3.2) put(tx + x, -1, tz + z, SNOW);
  put(tx, 0, tz, OAK_LOG); put(tx, 1, tz, OAK_LOG);
  const L = [[2, 3], [3, 2.6], [4, 2.2], [5, 1.8], [6, 1.3], [7, 0.9]];
  for (const [y, r] of L) {
    const R = Math.ceil(r);
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, z);
      if (d > r) continue;
      let c = GREEN;
      if (d > r - 1 && ((x * 7 + z * 13 + y * 5) % 5 === 0)) c = ((x + z + y) % 2) ? RED : GOLD;
      put(tx + x, y, tz + z, c);
    }
  }
  put(tx, 8, tz, GLOWSTONE); put(tx + 1, 8, tz, YELLOW); put(tx - 1, 8, tz, YELLOW);
  put(tx, 9, tz, YELLOW); put(tx, 7, tz, YELLOW);
}
tree(-13, -5);
tree(13, -5);
// sparkles
function star(x, y, z) {
  put(x, y, z, GLOWSTONE);
  put(x + 1, y, z, YELLOW); put(x - 1, y, z, YELLOW);
  put(x, y + 1, z, YELLOW); put(x, y - 1, z, YELLOW);
  put(x + 2, y, z, WHITE); put(x - 2, y, z, WHITE); put(x, y + 2, z, WHITE); put(x, y - 2, z, WHITE);
}
star(-19, 30, 6); star(-20, 18, 5); star(20, 17, 5); star(21, 31, 6); star(-14, 10, -10); star(15, 12, -12);
lvl = 0;

// ---------- emit ----------
cylinder(0, 0, 0, 11, 9, AIR); // clear leaves/trunks from the footprint
if (P.size > LIM) {
  const keys = [...LV.keys()].reverse();
  for (const L of [2, 1]) {
    for (const k of keys) {
      if (P.size <= LIM) break;
      if (LV.get(k) === L) P.delete(k);
    }
  }
}
for (const [k, id] of P) {
  const [x, y, z] = k.split(',').map(Number);
  block(x, y, z, id);
}