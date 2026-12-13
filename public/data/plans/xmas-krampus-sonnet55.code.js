// xmas-krampus-sonnet55 — prompt:
// Krampus...

cylinder(0, 1, 0, 13, 9, AIR);

const LIMIT = 3960;
let M = new Map();
const key = (x, y, z) => x + ',' + y + ',' + z;
function put(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  M.set(key(x, y, z), id);
}
function putE(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (M.has(key(x, y, z))) return;
  put(x, y, z, id);
}
function count() { let c = 0; for (const v of M.values()) if (v !== AIR) c++; return c; }
function tryAdd(fn) {
  const snap = new Map(M);
  fn();
  if (count() > LIMIT) M = snap;
}
function h(a, b, c, d) {
  let n = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177) ^ Math.imul(d | 0, 1103515245);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
const fur = (x, y, z) => { const r = h(x, y, z, 1); return r < 0.5 ? BLACK : (r < 0.88 ? BROWN : GRAY); };
const furD = (x, y, z) => { const r = h(x, y, z, 2); return r < 0.7 ? BLACK : BROWN; };
const idOf = (id, x, y, z, t) => (typeof id === 'function' ? id(x, y, z, t) : id);

function box(x1, y1, z1, x2, y2, z2, id) {
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) put(x, y, z, idOf(id, x, y, z));
}
function ell(cx, cy, cz, rx, ry, rz, id, hollow) {
  const inside = (x, y, z) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
    return a * a + b * b + c * c <= 1;
  };
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (!inside(x, y, z)) continue;
        if (hollow && inside(x + 1, y, z) && inside(x - 1, y, z) && inside(x, y + 1, z) && inside(x, y - 1, z) && inside(x, y, z + 1) && inside(x, y, z - 1)) continue;
        put(x, y, z, idOf(id, x, y, z));
      }
}
function ball(cx, cy, cz, r, id, t) {
  const x0 = Math.round(cx), y0 = Math.round(cy), z0 = Math.round(cz);
  const R = Math.ceil(r), rr = r * r + 0.35;
  for (let dx = -R; dx <= R; dx++) for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++)
    if (dx * dx + dy * dy + dz * dz <= rr) put(x0 + dx, y0 + dy, z0 + dz, idOf(id, x0 + dx, y0 + dy, z0 + dz, t));
}
function path(pts, r0, r1, id) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const T = L[L.length - 1] || 1;
  const n = Math.ceil(T * 1.5);
  for (let k = 0; k <= n; k++) {
    const s = T * k / n;
    let i = 1;
    while (i < pts.length - 1 && L[i] < s) i++;
    const a = pts[i - 1], b = pts[i];
    const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
    ball(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r0 + (r1 - r0) * (s / T), id, s / T);
  }
}
function tl(a, b, r0, r1, id) { path([a, b], r0, r1, id); }
function front(x, y) {
  for (let z = -16; z <= 10; z++) if (M.has(key(x, y, z))) return z;
  return null;
}
function spikes(cx, cy, cz, rx, ry, rz, N, seed, len, filter) {
  for (let i = 0; i < N; i++) {
    const u = h(i, seed, 1, 7), v = h(i, seed, 2, 8);
    const th = u * 6.2832, cp = 2 * v - 1, sp = Math.sqrt(1 - cp * cp);
    const px = sp * Math.cos(th), py = cp, pz = sp * Math.sin(th);
    let nx = px / rx, ny = py / ry, nz = pz / rz;
    const nl = Math.hypot(nx, ny, nz);
    nx /= nl; ny /= nl; nz /= nl;
    if (filter && !filter(nx, ny, nz)) continue;
    const sx = cx + px * rx, sy = cy + py * ry, sz = cz + pz * rz;
    const L = len + Math.floor(h(i, seed, 3, 9) * 2);
    for (let k = 1; k <= L; k++) putE(sx + nx * k, sy + ny * k, sz + nz * k, k === L ? (h(i, seed, 4, 5) < 0.3 ? GRAY : BLACK) : fur(Math.round(sx + nx * k), Math.round(sy + ny * k), Math.round(sz + nz * k)));
  }
}
function fuzz(a, b, r, cnt, seed, len) {
  for (let i = 0; i < cnt; i++) {
    const t = h(i, seed, 1, 11);
    const dx = h(i, seed, 2, 12) * 2 - 1, dy = h(i, seed, 3, 13) * 2 - 1, dz = h(i, seed, 4, 14) * 2 - 1;
    const dl = Math.hypot(dx, dy, dz) || 1;
    const px = a[0] + (b[0] - a[0]) * t + dx / dl * r, py = a[1] + (b[1] - a[1]) * t + dy / dl * r, pz = a[2] + (b[2] - a[2]) * t + dz / dl * r;
    for (let k = 0; k < len; k++) putE(px + dx / dl * k, py + dy / dl * k, pz + dz / dl * k, k === len - 1 ? BLACK : fur(Math.round(px), Math.round(py + k), Math.round(pz)));
  }
}
function surfZ(cx, cy, cz, rx, ry, rz, x, y) {
  const a = (x - cx) / rx, b = (y - cy) / ry, q = 1 - a * a - b * b;
  return q > 0 ? cz - rz * Math.sqrt(q) : null;
}

// ---------- base: snowy rocky plinth ----------
for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) {
  const d = Math.hypot(x, z), a = Math.atan2(z, x);
  const re = 10 + 1.2 * Math.sin(a * 3 + 1) + 0.8 * Math.sin(a * 5 + 2);
  if (d > re) continue;
  const r = h(x, 0, z, 3);
  let id;
  if (d > re - 1.8) id = r < 0.5 ? COBBLE : STONE;
  else id = r < 0.1 ? ICE : (r < 0.2 ? STONE : SNOW);
  put(x, 0, z, id);
  if (d > re - 1.2 && r < 0.35) {
    put(x, 1, z, r < 0.18 ? STONE : COBBLE);
    if (r < 0.12) put(x, 2, z, SNOW);
  } else if (d < re - 2 && !(Math.abs(x) < 7 && z > -7 && z < 5) && h(x, 1, z, 4) < 0.07) put(x, 1, z, SNOW);
}

// ---------- legs ----------
for (const s of [-1, 1]) {
  const xs = 4 * s;
  box(xs - 2, 1, -5, xs - 1, 2, -2, OBSIDIAN);
  box(xs + 1, 1, -5, xs + 2, 2, -2, OBSIDIAN);
  box(xs, 1, -3, xs, 2, -2, OBSIDIAN);
  tl([xs, 3, -3], [xs, 7, 3], 1.7, 1.5, furD);
  tl([xs, 7, 3], [xs, 10, 1], 2.0, 2.4, fur);
  ell(xs, 11.5, 0.5, 3.7, 5, 3.9, fur, true);
}
// pelvis, torso, pecs, shoulders, neck
ell(0, 14.5, 0.5, 6, 3.6, 4.4, fur, true);
ell(0, 19.5, -1, 6.8, 6, 4.8, fur, true);
for (const s of [-1, 1]) ell(3.1 * s, 21.2, -4.6, 3, 2.5, 1.8, fur, true);
for (const s of [-1, 1]) ell(8.2 * s, 23, -1, 3.5, 3.2, 3.5, fur, true);
ell(0, 25, -3, 3.4, 2.6, 3.2, fur, true);

// ---------- arms ----------
// east arm: raised, holds the birch switches
tl([8.5, 22, -1], [12.5, 17, -2.5], 2.2, 1.9, fur);
tl([12.5, 17, -2.5], [15, 22, -8], 1.9, 1.7, fur);
ell(15, 22.8, -8.6, 2.1, 1.9, 2.1, BLACK);
// west arm: lowered, clawed, dragging a chain
tl([-8.5, 22, -1], [-12.5, 17, -2.5], 2.2, 1.9, fur);
tl([-12.5, 17, -2.5], [-12, 13, -9.5], 1.9, 1.7, fur);
ell(-12, 12.3, -10.2, 2.1, 1.8, 2.1, BLACK);
for (const i of [-1, 0, 1, 2]) {
  tl([-12 + i * 1.1 - 0.5, 11.5, -10.8], [-12 + i * 1.5 - 0.7, 9, -13.2], 0.7, 0.2, LIGHT_GRAY);
}
tl([-13.2, 12.5, -11.5], [-14.5, 10.5, -12.8], 0.6, 0.2, LIGHT_GRAY);

// ---------- harness chains (built before head so the raycast hits the chest) ----------
for (let i = 0; i <= 34; i++) {
  const t = i / 34;
  const x = Math.round(-5.5 + 11 * t), y = Math.round(23.2 - 8.4 * t);
  const z = front(x, y);
  if (z === null) continue;
  const id = i % 2 ? IRON : LIGHT_GRAY;
  put(x, y, z - 1, id); put(x, y - 1, z - 1, id === IRON ? LIGHT_GRAY : IRON);
}
for (let i = 0; i <= 34; i++) {
  const t = i / 34;
  const x = Math.round(5.5 - 11 * t), y = Math.round(23.2 - 8.4 * t);
  const z = front(x, y);
  if (z === null) continue;
  put(x, y, z - 1, i % 2 ? GRAY : IRON);
}
{
  const z = front(0, 19);
  if (z !== null) {
    ball(0, 18.5, z - 2, 1.6, GOLD);
    put(0, 17, z - 3, BLACK); put(0, 16, z - 3, BLACK);
  }
}
// belt, buckle, bells, ragged kilt
for (let a = 0; a < 6.2832; a += 0.03) put(6 * Math.cos(a), 15, 0.5 + 4.5 * Math.sin(a), a % 0.5 < 0.25 ? BLACK : OBSIDIAN);
box(-1, 14, -6, 1, 16, -5, GOLD); put(0, 15, -7, BLACK);
for (const bx of [-5, -3, 3, 5]) { const z = front(bx, 13); if (z !== null) ball(bx, 13, z - 1, 1.1, GOLD); }
for (let x = -6; x <= 6; x++) {
  const f = front(x, 14);
  if (f === null) continue;
  const len = 3 + Math.floor(h(x, 7, 7, 7) * 4);
  for (let k = 0; k < len; k++) put(x, 14 - k, f - 1, k === len - 1 ? BLACK : fur(x, 14 - k, f));
}

// ---------- head ----------
const HC = [0, 27.5, -5], HR = [4.5, 4.2, 4.4];
ell(HC[0], HC[1], HC[2], HR[0], HR[1], HR[2], fur, true);
ell(0, 26.3, -9.3, 2.7, 2.2, 3.6, fur, true);   // snout
ell(0, 21.5, -9, 2.5, 1.3, 3.2, fur, true);     // lower jaw
box(-1, 23, -12, 1, 24, -6, RED);               // open mouth
for (const s of [-1, 1]) {
  put(s, 24, -10, WHITE); put(s, 23, -10, WHITE); put(s, 24, -8, WHITE);
  put(s, 23, -11, WHITE); put(s, 23, -8, WHITE);
}
box(-1, 26, -13, 1, 26, -13, OBSIDIAN); put(0, 27, -13, OBSIDIAN);   // nose
for (const s of [-1, 1]) {
  for (const [qx, qy] of [[2, 28], [3, 28], [4, 29]]) {
    const zs = surfZ(HC[0], HC[1], HC[2], HR[0], HR[1], HR[2], qx, qy);
    if (zs === null) continue;
    put(qx * s, qy, Math.round(zs) - 1, NEON_RED); put(qx * s, qy, Math.round(zs), NEON_RED);
  }
  for (const [bx, by] of [[0, 30], [1, 30], [2, 30], [3, 30], [2, 31], [1, 31]]) {
    const zs = surfZ(HC[0], HC[1], HC[2], HR[0], HR[1], HR[2], bx, by);
    if (zs === null) continue;
    put(bx * s, by, Math.round(zs) - 1, BLACK); put(bx * s, by, Math.round(zs), BLACK);
  }
}
// ears
for (const s of [-1, 1]) {
  tl([s * 4.3, 27, -4], [s * 9.5, 26.5, -3], 1.5, 0.6, fur);
  tl([s * 4.8, 27, -5.2], [s * 8.5, 26.6, -4.2], 0.5, 0.3, PINK);
}
// horns (left one is chipped)
const HP = [[3, 30, -5.5], [5.5, 30.8, -5.5], [8, 31, -5.2], [10, 30.8, -4.3], [11.2, 31.4, -3], [11.4, 32.5, -1.8], [10.6, 33, -0.8]];
const hornId = (x, y, z, t) => (t > 0.82 ? WHITE : (Math.floor(t * 14) % 3 === 2 ? GRAY : SAND));
path(HP, 1.9, 0.4, hornId);
path(HP.slice(0, 6).map(p => [-p[0], p[1], p[2]]), 1.9, 0.9, hornId);
// goat beard
for (const [bx, bl] of [[-2, 2], [-1, 3], [0, 5], [1, 3], [2, 2]]) {
  tl([bx, 20, -9], [bx * 1.2, 20 - bl, -8.5], 0.55, 0.2, (x, y, z) => (h(x, y, z, 5) < 0.5 ? GRAY : BLACK));
}
for (const tx of [-2, 0, 2]) tl([tx, 31, -5], [tx * 1.2, 33, -5.5], 0.5, 0.2, BLACK);
// long red tongue
for (let i = 0; i <= 6; i++) { put(0, 23, -7 - i, RED); put(-1, 23, -7 - i, RED); }
for (let j = 0; j <= 12; j++) {
  const y = 22 - j, z = -13 + Math.round(j * 0.25), xo = Math.round(Math.sin(j * 0.5) * 1.5);
  const id = j > 10 ? PINK : RED;
  put(xo, y, z, id);
  if (j < 11) { put(xo - 1, y, z, id); put(xo, y, z - 1, id); }
}

// ---------- cuffs, birch switches, hanging chain ----------
ell(14.6, 21.3, -7.1, 2.4, 1.6, 2.4, IRON, true);
ell(-12.1, 14.2, -7.9, 2.4, 1.6, 2.4, IRON, true);
ball(15, 21, -8.6, 1.3, BROWN);
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx || dz) { put(15 + dx, 24, -8.6 + dz, RED); put(15 + dx, 25, -8.6 + dz, RED); }
const tips = [[12, 32, -11], [14, 33, -10], [16, 33, -7], [18, 32, -9], [15, 32, -12], [13, 31, -6], [17, 31, -11], [15, 33, -8], [19, 30, -8], [11, 29, -9]];
tips.forEach((tp, i) => {
  const b = [15 + (i % 3 - 1) * 0.5, 25, -8.6 + (i % 2 - 0.5)];
  tl(b, tp, 0.45, 0.45, (x, y, z) => { const r = h(x, y, z, 6); return r < 0.4 ? WHITE : (r < 0.75 ? LIGHT_GRAY : SAND); });
  for (const u of [0.62, 0.82]) {
    const mx = b[0] + (tp[0] - b[0]) * u, my = b[1] + (tp[1] - b[1]) * u, mz = b[2] + (tp[2] - b[2]) * u;
    const sgn = (i + (u > 0.7 ? 1 : 0)) % 2 ? 1 : -1;
    tl([mx, my, mz], [mx + sgn * 2, my + 1, mz - sgn], 0.45, 0.45, SAND);
  }
});
let hx = -12, hz = -10;
for (let j = 0; j <= 10; j++) {
  const y = 11 - j, x = -12 + Math.round(Math.sin(j * 0.6) * 1.2), z = -11 - Math.round(j * 0.25);
  const id = j % 2 ? IRON : LIGHT_GRAY;
  put(x, y, z, id);
  if (j % 2) put(x + 1, y, z, id); else put(x, y, z - 1, id);
  hx = x; hz = z;
}
for (let a = 0; a < 5.4; a += 0.4) put(hx + 2.2 * Math.cos(a), 0, hz + 2.2 * Math.sin(a), IRON);

// ---------- shaggy fur (optional, budget-guarded) ----------
tryAdd(() => {
  for (const s of [-1, 1]) {
    spikes(8.2 * s, 23, -1, 3.5, 3.2, 3.5, 22, 10 + s, 3, (nx, ny, nz) => ny > -0.1);
    spikes(4 * s, 11.5, 0.5, 3.7, 5, 3.9, 10, 20 + s, 2, (nx, ny, nz) => Math.abs(nx) > 0.5 || nz > 0.4);
  }
  spikes(0, 19.5, -1, 6.8, 6, 4.8, 30, 30, 2, (nx, ny, nz) => nz > -0.2);
  spikes(0, 27.5, -5, 4.5, 4.2, 4.4, 18, 40, 2, (nx, ny, nz) => Math.abs(nx) > 0.6 && ny < 0.3);
  fuzz([8.5, 22, -1], [12.5, 17, -2.5], 2.2, 7, 50, 2);
  fuzz([12.5, 17, -2.5], [15, 22, -8], 1.9, 9, 51, 2);
  fuzz([-8.5, 22, -1], [-12.5, 17, -2.5], 2.2, 7, 52, 2);
  fuzz([-12.5, 17, -2.5], [-12, 13, -9.5], 1.9, 9, 53, 2);
  for (const s of [-1, 1]) fuzz([4 * s, 3, -3], [4 * s, 7, 3], 1.7, 5, 60 + s, 2);
});

// ---------- kraxe: wicker basket on the back (only visible parts) ----------
tryAdd(() => {
  const occluded = (x, y, zz) => { for (let z = zz - 1; z >= -16; z--) if (M.has(key(x, y, z))) return true; return false; };
  const wick = (x, y, z) => ((x + y) % 2 === 0 ? PLANKS : BROWN);
  for (let x = -8; x <= 8; x++) for (let y = 16; y <= 29; y++) {
    if (!occluded(x, y, 6)) put(x, y, 6, y === 29 ? OAK_LOG : (x % 4 === 0 ? OAK_LOG : wick(x, y, 6)));
  }
  for (const sx of [-8, 8]) for (let y = 16; y <= 29; y++) for (let z = 6; z <= 11; z++) {
    if (y === 29 || z === 11 || (y + z) % 2 === 0) put(sx, y, z, y === 29 || z === 11 ? OAK_LOG : wick(sx, y, z));
  }
  for (let x = -8; x <= 8; x++) { put(x, 29, 11, OAK_LOG); put(x, 29, 7, OAK_LOG); }
  for (const s of [-1, 1]) {
    tl([6 * s, 26, -1], [6.5 * s, 28, 6], 0.5, 0.5, PLANKS);
    tl([7 * s, 25, -1], [7.5 * s, 22, 6], 0.5, 0.5, BROWN);
    const lx = 5 * s;   // a naughty child's legs kicking out of the basket
    box(lx, 29, 8, lx, 32, 8, PINK);
    box(lx - 1, 33, 7, lx + 1, 33, 9, RED);
    put(lx, 31, 8, WHITE); put(lx, 30, 8, WHITE);
  }
});

// ---------- extras (only while budget allows) ----------
tryAdd(() => { // gifts and coal in front
  box(-8, 0, -8, -5, 3, -6, RED); box(-7, 0, -8, -6, 3, -6, GOLD); box(-8, 3, -8, -5, 3, -6, GOLD);
  box(-7, 4, -7, -6, 4, -7, MAGENTA);
  box(5, 0, -9, 8, 2, -7, GREEN); box(6, 0, -9, 7, 2, -7, YELLOW);
  box(8, 0, -7, 9, 1, -6, BLUE);
  for (let i = 0; i < 18; i++) {
    const cx = Math.round(-3 + h(i, 1, 1, 90) * 8), cz = Math.round(-9 - h(i, 2, 2, 91) * 1.2);
    put(cx, 0, cz, BLACK); put(cx, 1, cz, BLACK);
  }
});
tryAdd(() => { // lamp post
  for (let y = 0; y <= 8; y++) put(9, y, -3, IRON);
  box(8, 9, -4, 10, 11, -2, GLASS); ball(9, 10, -3, 1.2, GLOWSTONE);
  box(8, 12, -4, 10, 12, -2, IRON); put(9, 13, -3, IRON); put(9, 14, -3, SNOW);
});
tryAdd(() => { // embers
  for (const [fx, fz] of [[-9, 1], [9, 3], [-6, 6], [6, 7]]) { put(fx, 0, fz, COBBLE); put(fx, 1, fz, COBBLE); put(fx, 2, fz, FIRE); }
});
tryAdd(() => { // snowy spruces in the background
  const spruce = (cx, cz, hgt) => {
    for (let y = -1; y < 3; y++) put(cx, y, cz, OAK_LOG);
    for (let y = 3; y < hgt; y++) {
      const r = Math.max(0, Math.round((hgt - y) * 0.42));
      for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
        const d = Math.hypot(x, z);
        if (d <= r && (d > r - 1.1 || r === 0)) put(cx + x, y, cz + z, (y % 3 === 0 && d > r - 1.1) ? SNOW : LEAVES);
      }
    }
    put(cx, hgt, cz, SNOW);
  };
  spruce(-16, 15, 18); spruce(16, 17, 15);
});

// ---------- safety prune: drop back-most upper cells if over budget ----------
if (count() > LIMIT) {
  const cand = [];
  for (const [k, id] of M) {
    if (id === AIR) continue;
    const p = k.split(',');
    if (+p[1] >= 3) cand.push([+p[2], k]);
  }
  cand.sort((a, b) => b[0] - a[0]);
  let over = count() - LIMIT;
  for (let i = 0; i < cand.length && over > 0; i++) { M.delete(cand[i][1]); over--; }
}

// ---------- emit ----------
for (const [k, id] of M) {
  const p = k.split(',');
  block(+p[0], +p[1], +p[2], id);
}