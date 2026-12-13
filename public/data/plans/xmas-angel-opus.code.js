// xmas-angel-opus — prompt:
// a Christmas angel blowing a trumpet...

const LIM = (x, y, z) => x >= -22 && x <= 22 && z >= -22 && z <= 22 && y >= -8 && y <= 33;
function P(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (LIM(x, y, z)) block(x, y, z, id);
}
function H(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function ell(cx, cy, cz, rx, ry, rz, fn) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (e <= 1) fn(x, y, z, e);
      }
}
function tube(a, b, r0, r1, col) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const L2 = dx * dx + dy * dy + dz * dz;
  const rm = Math.max(r0, r1) + 1;
  for (let x = Math.floor(Math.min(a[0], b[0]) - rm); x <= Math.ceil(Math.max(a[0], b[0]) + rm); x++)
    for (let y = Math.floor(Math.min(a[1], b[1]) - rm); y <= Math.ceil(Math.max(a[1], b[1]) + rm); y++)
      for (let z = Math.floor(Math.min(a[2], b[2]) - rm); z <= Math.ceil(Math.max(a[2], b[2]) + rm); z++) {
        let t = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / L2;
        t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(x - (a[0] + dx * t), y - (a[1] + dy * t), z - (a[2] + dz * t));
        if (d <= r0 + (r1 - r0) * t) P(x, y, z, typeof col === 'function' ? col(t) : col);
      }
}
const towards = (a, b, d) => {
  const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(v[0], v[1], v[2]);
  return [a[0] + v[0] / l * d, a[1] + v[1] / l * d, a[2] + v[2] / l * d];
};

// ---------- 1. Clear trees from the stage and the camera's view ----------
cube(-22, 2, -22, 22, 9, 11, AIR);
cube(-22, 1, -16, 22, 1, 11, AIR);
[[-22,-21],[-22,-20],[14,-22],[8,-20],[22,-15],[-19,-14],[1,-13],[18,-13],[-19,-11],[-1,-10],[3,-10],[17,-11],
 [-6,-8],[-19,-7],[-22,-5],[-7,-5],[7,-2],[-20,-1],[-6,-1],[8,-1],[-15,0],[-6,1],[0,1],[-15,2],[8,3],[15,3],
 [-18,4],[-7,4],[-7,5],[-2,7],[-19,8],[-10,8],[-7,8],[-6,9],[18,9],[-21,11]].forEach(([x, z]) => P(x, 0, z, AIR));
[[18,-21],[0,-20],[15,-19],[21,-19],[-22,-20],[14,-22],[8,-20],[-22,-22],[-21,-22],[-21,-21],[-22,-19]].forEach(([x, z]) => P(x, 1, z, AIR));
[[1,-7],[4,-3],[12,11]].forEach(([x, z]) => { P(x, -1, z, GRASS); P(x, 0, z, AIR); });

// ---------- 2. Snowy ground ----------
for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) {
  const d = Math.hypot(x, z) - H(x, 3, z) * 0.6;
  if (d <= 10.2) P(x, 0, z, SNOW);
  if (d >= 8 && d <= 10.2) P(x, -1, z, SNOW);
}

// ---------- 3. Christmas tree, presents, candles ----------
const TX = -14, TZ = -7;
for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) <= 5.5) P(TX + x, 0, TZ + z, SNOW);
P(TX, 1, TZ, OAK_LOG); P(TX, 2, TZ, OAK_LOG);
const tiers = [[3, 6, 4.6], [7, 10, 3.7], [11, 13, 2.7], [14, 15, 1.7]];
for (const [y0, y1, R0] of tiers) {
  for (let y = y0; y <= y1; y++) {
    const r = R0 * (1 - 0.5 * (y - y0) / Math.max(1, y1 - y0));
    for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > r) continue;
      if (y !== y0 && d < r - 1.5) continue;
      const h = H(TX + dx, y, TZ + dz);
      let col = H(dx, y * 7, dz) < 0.35 ? LEAVES : GREEN;
      if (d > r - 1 && h > 0.84) col = h > 0.975 ? GLOWSTONE : h > 0.93 ? RED : h > 0.88 ? GOLD : BLUE;
      P(TX + dx, y, TZ + dz, col);
    }
  }
}
P(TX, 16, TZ, GREEN);
P(TX, 18, TZ, GLOWSTONE);
P(TX + 1, 18, TZ, GOLD); P(TX - 1, 18, TZ, GOLD); P(TX, 17, TZ, GOLD); P(TX, 19, TZ, GOLD);
P(TX + 1, 19, TZ, YELLOW); P(TX - 1, 19, TZ, YELLOW); P(TX + 1, 17, TZ, YELLOW); P(TX - 1, 17, TZ, YELLOW);

function present(x0, y0, z0, w, h, d, col, rib) {
  const mx = x0 + Math.floor(w / 2), mz = z0 + Math.floor(d / 2);
  for (let x = x0; x < x0 + w; x++) for (let y = y0; y < y0 + h; y++) for (let z = z0; z < z0 + d; z++)
    P(x, y, z, (x === mx || z === mz) ? rib : col);
  P(mx, y0 + h, mz, rib);
}
present(-12, 1, -11, 2, 2, 2, RED, GOLD);
present(-17, 1, -9, 2, 1, 2, BLUE, WHITE);
present(-11, 1, -5, 2, 2, 2, GREEN, RED);
present(4, 1, -8, 2, 2, 2, PURPLE, GOLD);
P(7, 1, -6, GREEN); P(7, 2, -6, RED);

function candle(x, z) {
  P(x, 1, z, GOLD); P(x + 1, 1, z, GOLD); P(x - 1, 1, z, GOLD); P(x, 1, z + 1, GOLD); P(x, 1, z - 1, GOLD);
  P(x, 2, z, GOLD); P(x, 3, z, GOLD);
  P(x, 4, z, GOLD); P(x + 1, 4, z, GOLD); P(x - 1, 4, z, GOLD); P(x, 4, z - 1, GOLD); P(x, 4, z + 1, GOLD);
  P(x, 5, z, WHITE); P(x, 6, z, WHITE); P(x, 7, z, FIRE);
}
candle(-6, -7);
candle(9, -3);

// ---------- 4. Cloud the angel stands on ----------
const puffs = [[0,2,2,6,3,5.5],[-5,2,-2,3.2,3,3],[5,2,-1,3.2,3,3],[-2,2,-4.5,3,2.6,2.6],[3,2,-4.5,2.8,2.4,2.6],
  [-6.5,2,4,3,2.6,3],[6.5,2,4,3,2.8,3],[0,2,8.5,3.5,2.5,3],[-8.5,1,0,2.5,2,2.5],[8.5,1,1,2.5,2,2.5]];
for (const [cx, cy, cz, rx, ry, rz] of puffs)
  ell(cx, cy, cz, rx, ry, rz, (x, y, z, e) => {
    if (y < 0 || e < 0.5) return;
    P(x, y, z, H(x, y, z) < 0.18 ? SNOW : WHITE);
  });

// ---------- 5. Wings (behind, spread wide, swept back) ----------
for (const s of [-1, 1]) for (let u = 2; u <= 18; u++) {
  const f = (u - 2) / 16;
  const yt = 19 + 12 * Math.sqrt(f);
  const sc = 2.4 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (u - 2) / 2.7));
  let yb = 12 + 15 * f - sc;
  if (u > 15) yb = Math.max(yb, yt - (18.5 - u) * 2.2);
  for (let y = Math.ceil(yb); y <= Math.floor(yt); y++) {
    const z0 = Math.round(4.6 + 0.32 * (u - 2) + 0.12 * (y - 20));
    const depth = yt - y;
    let col = WHITE;
    if (depth < 1.2) col = GOLD;
    else if (depth < 4.2) { if (Math.floor(depth) === 3 && u % 2 === 0) col = LIGHT_GRAY; }
    else { const k = Math.round(u - 0.3 * y); if (((k % 3) + 3) % 3 === 0) col = LIGHT_GRAY; }
    P(s * u, y, z0, col);
    P(s * u, y, z0 + 1, WHITE);
  }
}

// ---------- 6. Flowing robe ----------
for (let y = 4; y <= 14; y++) {
  const t = (y - 4) / 10;
  const r = 5.6 - 3.1 * t, rzf = r * 0.85, rzb = r * 1.15;
  for (let x = -7; x <= 7; x++) for (let dz = -7; dz <= 8; dz++) {
    const rz = dz < 0 ? rzf : rzb;
    const e = (x / r) ** 2 + (dz / rz) ** 2;
    if (e > 1) continue;
    if (y < 14 && e < ((r - 1.6) / r) ** 2) continue;
    const th = Math.atan2(dz, x);
    let col = WHITE;
    if (y === 4 || y === 14) col = GOLD;
    else if (x === 0 && dz < 0) col = GOLD;
    else if (y === 6 && Math.round((th + Math.PI) * 4) % 2 === 0) col = GOLD;
    else if (y < 12 && Math.cos(7 * th + y * 0.25) > 0.8) col = LIGHT_GRAY;
    P(x, y, 2 + dz, col);
  }
}
// sash bow + ribbons
P(0, 14, -1, GOLD); P(-1, 15, -1, GOLD); P(1, 15, -1, GOLD);
P(-1, 13, -1, GOLD); P(-1, 12, -1, GOLD); P(1, 13, -1, GOLD); P(1, 12, -1, GOLD); P(1, 11, -1, GOLD);

// ---------- 7. Torso ----------
for (let y = 15; y <= 19; y++) {
  const rx = 2.4 + (y - 15) * 0.15;
  for (let x = -4; x <= 4; x++) for (let dz = -3; dz <= 3; dz++) {
    const rz = dz < 0 ? 2.1 : 2.0;
    if ((x / rx) ** 2 + (dz / rz) ** 2 > 1) continue;
    let col = WHITE;
    if (y === 19 && dz <= -1) col = GOLD;
    P(x, y, 2 + dz, col);
  }
}
P(0, 18, 0, GOLD); P(0, 17, 0, GOLD);
cube(-1, 20, 1, 1, 20, 3, SAND);

// ---------- 8. Long golden hair down the back ----------
for (let y = 14; y <= 21; y++) for (let x = -2; x <= 2; x++) for (let z = 4; z <= 5; z++) {
  if (y <= 15 && Math.abs(x) === 2) continue;
  P(x, y, z, YELLOW);
}
for (const s of [-1, 1]) { P(3 * s, 20, 3, YELLOW); P(3 * s, 21, 3, YELLOW); P(3 * s, 21, 2, YELLOW); P(3 * s, 19, 4, YELLOW); }

// ---------- 9. Head + hair ----------
const inHead = (x, y, z) => (x / 2.6) ** 2 + ((y - 22) / 2.8) ** 2 + ((z - 2) / 2.6) ** 2 <= 1;
ell(0, 22, 2, 2.6, 2.8, 2.6, (x, y, z) => P(x, y, z, SAND));
ell(0, 22.3, 2.4, 3.3, 3.3, 3.4, (x, y, z) => {
  if (inHead(x, y, z)) { if (y >= 24 || z >= 4) P(x, y, z, YELLOW); }
  else if (z >= 1 || y >= 23) P(x, y, z, YELLOW);
});

// ---------- 10. Face: closed eyes, puffed cheeks ----------
P(-1, 23, 0, BLACK); P(1, 23, 0, BLACK);
P(0, 22, -1, SAND);
P(-1, 21, -1, PINK); P(1, 21, -1, PINK);
P(-2, 21, 0, PINK); P(2, 21, 0, PINK);

// ---------- 11. Trumpet geometry ----------
const D0 = [8, 5, -6];
const DL = Math.hypot(D0[0], D0[1], D0[2]);
const D = [D0[0] / DL, D0[1] / DL, D0[2] / DL];
const M = [0, 21, -1];
const pt = (t, oy = 0) => [M[0] + D[0] * t, M[1] + D[1] * t + oy, M[2] + D[2] * t];

// ---------- 12. Arms with bell sleeves ----------
const sleeve = t => (t > 0.84 ? GOLD : WHITE);
const eL = [-2.5, 15, -0.5], hL = pt(4.5, -0.8);
tube([-3, 18, 2], eL, 1.1, 1.1, WHITE);
tube(eL, towards(hL, eL, 1.1), 1.0, 1.7, sleeve);
ell(hL[0], hL[1], hL[2], 1.2, 1.2, 1.2, (x, y, z) => P(x, y, z, SAND));

const eR = [5.5, 15, 0.5], hR = pt(7, -0.8);
tube([3, 18, 2], eR, 1.1, 1.1, WHITE);
tube(eR, towards(hR, eR, 1.1), 1.0, 1.7, sleeve);
ell(hR[0], hR[1], hR[2], 1.2, 1.2, 1.2, (x, y, z) => P(x, y, z, SAND));

// ---------- 13. Herald trumpet ----------
tube(M, pt(11.2), 0.7, 0.7, GOLD);
const kn = pt(10);
ell(kn[0], kn[1], kn[2], 1.0, 1.0, 1.0, (x, y, z) => P(x, y, z, GOLD));
const bc = pt(13.5);
for (let x = Math.floor(bc[0] - 7); x <= Math.ceil(bc[0] + 7); x++)
  for (let y = Math.floor(bc[1] - 7); y <= Math.ceil(bc[1] + 7); y++)
    for (let z = Math.floor(bc[2] - 7); z <= Math.ceil(bc[2] + 7); z++) {
      const vx = x - M[0], vy = y - M[1], vz = z - M[2];
      const t = vx * D[0] + vy * D[1] + vz * D[2];
      if (t < 11 || t > 16.4) continue;
      const rad = Math.hypot(vx - D[0] * t, vy - D[1] * t, vz - D[2] * t);
      const f = (t - 11) / 5.4;
      const R = 0.7 + 2.8 * f * f;
      if (t > 15.9) { if (rad <= R + 0.9 && rad >= R - 1.0) P(x, y, z, GOLD); }
      else if (rad <= R + 0.5 && rad >= R - 0.6) P(x, y, z, GOLD);
      else if (rad < R - 0.6 && t >= 13.8 && t <= 14.6) P(x, y, z, GLOWSTONE);
    }

// banner hanging from the trumpet
for (let t = 8; t <= 11.001; t += 0.2) {
  const p = pt(t);
  const bx = Math.round(p[0]), by = Math.round(p[1]), bz = Math.round(p[2]);
  const edge = Math.abs(t - 9.5);
  const kmax = edge < 0.4 ? 4 : edge < 0.9 ? 5 : 6;
  for (let k = 1; k <= kmax; k++) {
    let col = RED;
    if (k === kmax) col = GOLD;
    else if ((edge < 0.3 && k >= 1 && k <= 3) || (k === 2 && edge < 0.8)) col = GOLD;
    P(bx, by - k, bz, col);
  }
}

// ---------- 14. Halo (tilted toward the viewer) ----------
for (let a = 0; a < Math.PI * 2; a += 0.05) {
  const R = 2.9, s = Math.sin(a);
  P(R * Math.cos(a), 27.6 + 0.55 * R * s, 2 + 0.85 * R * s, GLOWSTONE);
}

// ---------- 15. Music notes pouring from the bell ----------
function note(x, y, z) {
  for (let dx = 0; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) P(x + dx, y + dy, z, GOLD);
  for (let k = 2; k <= 4; k++) P(x + 1, y + k, z, GOLD);
  P(x + 2, y + 4, z, GOLD); P(x + 3, y + 3, z, GOLD);
}
note(15, 25, -12);
note(18, 19, -9);
note(17, 28, -14);

// ---------- 16. Twinkling stars ----------
function sparkle(x, y, z) {
  P(x, y, z, GLOWSTONE);
  P(x + 1, y, z, GOLD); P(x - 1, y, z, GOLD); P(x, y + 1, z, GOLD); P(x, y - 1, z, GOLD);
  P(x, y + 2, z, YELLOW); P(x, y - 2, z, YELLOW);
}
sparkle(-9, 25, -3);
sparkle(-7, 30, -1);
sparkle(6, 30, 0);
sparkle(17, 14, -6);
sparkle(-19, 23, -5);