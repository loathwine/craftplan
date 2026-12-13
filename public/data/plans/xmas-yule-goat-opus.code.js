// xmas-yule-goat-opus — prompt:
// a giant straw Yule goat...

const V = new Map();
const key = (x, y, z) => x + ',' + y + ',' + z;
function put(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  V.set(key(x, y, z), id);
}
function hash(a, b, c) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, -2048144789);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const STRAW = new Set([YELLOW, SAND, ORANGE]);

// ---------------- straw goat builder (local frame: u forward, y up, w sideways) ----------------
function goat(ox, oy, oz, angDeg, s) {
  const a = angDeg * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx;
  const bw = 0.55 / s, rmin = 0.75 / s;
  let T = 0;
  function vox(b, f, m) {
    const xs = [], zs = [];
    for (const u of [b[0], b[3]]) for (const w of [b[2], b[5]]) {
      xs.push(ox + (u * dx + w * px) * s); zs.push(oz + (u * dz + w * pz) * s);
    }
    const x0 = Math.floor(Math.min(...xs)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1;
    const z0 = Math.floor(Math.min(...zs)) - 1, z1 = Math.ceil(Math.max(...zs)) + 1;
    const y0 = Math.floor(oy + b[1] * s) - 1, y1 = Math.ceil(oy + b[4] * s) + 1;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const X = (x - ox) / s, Z = (z - oz) / s, u = X * dx + Z * dz, w = X * px + Z * pz;
      for (let y = y0; y <= y1; y++) {
        const yl = (y - oy) / s;
        if (yl < -0.01) continue;
        if (f(u, yl, w)) { const id = m(u, yl, w, x, y, z); if (id !== null) put(x, y, z, id); }
      }
    }
  }
  function straw(x, y, z, u, w, mode) {
    let h;
    if (mode === 'v') h = hash(x, z, 17 + Math.floor(y / 4));
    else if (mode === 'n') h = hash(x * 3 + 1, y * 5 + 2, z * 7 + 3);
    else h = hash(Math.round(w * s * 1.3), y, 31 + Math.floor(u * s / 6));
    if (h < 0.24) return SAND;
    if (h < 0.33) return ORANGE;
    return YELLOW;
  }
  function ell(cu, cy, cw, ru, ry, rw, e, m) {
    vox([cu - ru, cy - ry, cw - rw, cu + ru, cy + ry, cw + rw],
      (u, y, w) => Math.pow(Math.abs(u - cu) / ru, e) + ((y - cy) / ry) ** 2 + ((w - cw) / rw) ** 2 <= 1, m);
  }
  function tube(A, B, r1, r2, m) {
    r1 = Math.max(r1, rmin); r2 = Math.max(r2, rmin);
    const D = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const L2 = D[0] * D[0] + D[1] * D[1] + D[2] * D[2] || 1e-9, R = Math.max(r1, r2);
    vox([Math.min(A[0], B[0]) - R, Math.min(A[1], B[1]) - R, Math.min(A[2], B[2]) - R,
         Math.max(A[0], B[0]) + R, Math.max(A[1], B[1]) + R, Math.max(A[2], B[2]) + R],
      (u, y, w) => {
        let t = ((u - A[0]) * D[0] + (y - A[1]) * D[1] + (w - A[2]) * D[2]) / L2;
        t = Math.max(0, Math.min(1, t));
        const cu = A[0] + D[0] * t - u, cy = A[1] + D[1] * t - y, cw = A[2] + D[2] * t - w;
        const r = r1 + (r2 - r1) * t;
        T = t;
        return cu * cu + cy * cy + cw * cw <= r * r;
      }, m);
  }
  function pt(u, y, w, id) { put(ox + (u * dx + w * px) * s, oy + y * s, oz + (u * dz + w * pz) * s, id); }
  const band = (v, list) => list.some(b => Math.abs(v - b) < bw);
  const S = mode => (u, y, w, x, Y, z) => straw(x, Y, z, u, w, mode);

  // legs with red bindings
  const legBands = [1, 5, 9].map(b => Math.round(oy + b * s));
  for (const su of [-1, 1]) for (const sw of [-1, 1]) {
    tube([su * 7, 11.5, sw * 3.0], [su * 7.4, 0, sw * 3.7], 2.0, 1.8,
      (u, y, w, x, Y, z) => legBands.includes(Y) ? RED : straw(x, Y, z, u, w, 'v'));
  }
  // long straw body with red rings
  ell(0, 13.5, 0, 11.5, 4.8, 4.8, 3, (u, y, w, x, Y, z) => band(u, [-8, -1, 5.5]) ? RED : straw(x, Y, z, u, w, 'u'));
  // chest
  ell(8.5, 14.8, 0, 4.2, 5.0, 4.6, 2, S('u'));
  // neck with collar bands
  const neckLen = Math.hypot(4, 6.7);
  tube([8.8, 15.5, 0], [12.8, 22.2, 0], 3.1, 2.5,
    (u, y, w, x, Y, z) => band(T * neckLen, [1.2, 4.6]) ? RED : straw(x, Y, z, u, w, 'n'));
  // head
  ell(13.6, 23, 0, 3.3, 2.7, 2.5, 2, S('u'));
  // snout with red muzzle band
  tube([14.8, 22.6, 0], [17.9, 21.2, 0], 2.0, 1.5,
    (u, y, w, x, Y, z) => band(T * 3.4, [2.4]) ? RED : straw(x, Y, z, u, w, 'u'));
  // beard
  tube([15.8, 21.0, 0], [15.4, 18.3, 0], 1.0, 0.6, (u, y, w, x, Y, z) => hash(x, Y, z) < 0.5 ? SAND : YELLOW);
  // ears
  for (const sw of [-1, 1]) tube([12.6, 24.2, sw * 2.0], [12.0, 23.4, sw * 4.8], 1.0, 0.7, S('n'));
  // great curling horns with red bindings
  for (const sw of [-1, 1]) {
    const N = 28, P = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, th = (10 + 235 * t) * Math.PI / 180, r = 4.6 - 1.6 * t;
      P.push([9 + r * Math.cos(th), 24.6 + r * Math.sin(th), sw * (1.4 + 2.2 * t)]);
    }
    const cum = [0]; let L = 0;
    for (let i = 0; i < N; i++) {
      L += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2]);
      cum.push(L);
    }
    for (let i = 0; i < N; i++) {
      const t0 = i / N, t1 = (i + 1) / N, c0 = cum[i], c1 = cum[i + 1];
      tube(P[i], P[i + 1], 1.35 - 0.65 * t0, 1.35 - 0.65 * t1, (u, y, w, x, Y, z) => {
        const l = c0 + (c1 - c0) * T;
        return band(l, [L * 0.3, L * 0.55, L * 0.8]) ? RED : straw(x, Y, z, u, w, 'n');
      });
    }
  }
  // tail
  tube([-11.2, 15.5, 0], [-12.8, 18.2, 0], 1.3, 0.9,
    (u, y, w, x, Y, z) => T < 0.3 ? RED : straw(x, Y, z, u, w, 'n'));
  // eyes
  for (const sw of [-1, 1]) pt(15.3, 23.9, sw * 2.1, BLACK);
}

// ---------------- scene ----------------
// clear trees from the plaza (AIR is free)
cylinder(1, 0, 0, 20, 13, AIR);

// the giant goat: 3/4 view, head toward north-east / camera
goat(-2, 0, 2, -40, 1.0);
// a small kid goat in the foreground, facing the viewer
goat(-12, 0, -5, -65, 0.45);

// christmas tree in the background, tiered
(function xmasTree(cx, cz) {
  for (let y = 0; y <= 2; y++) put(cx, y, cz, OAK_LOG);
  let lights = 0;
  for (let y = 2; y <= 14; y++) {
    const r = 4.2 * (1 - (y - 2) / 12.5) + 0.3 + 0.8 * (1 - ((y - 2) % 4) / 3);
    const R = Math.ceil(r);
    for (let ddx = -R; ddx <= R; ddx++) for (let ddz = -R; ddz <= R; ddz++) {
      const d = Math.hypot(ddx, ddz);
      if (d > r) continue;
      let id = hash(cx + ddx, y, cz + ddz) < 0.5 ? GREEN : LEAVES;
      if (d > r - 1.1 && y < 14) {
        const h = hash(ddx * 7 + cx, y * 3, ddz * 5 + cz);
        if (h < 0.06) id = RED;
        else if (h < 0.09) id = GOLD;
        else if (h < 0.105 && lights < 6) { id = GLOWSTONE; lights++; }
      }
      put(cx + ddx, y, cz + ddz, id);
    }
  }
  put(cx, 15, cz, GLOWSTONE);
  put(cx, 16, cz, GOLD);
  put(cx + 1, 15, cz, GOLD); put(cx - 1, 15, cz, GOLD);
  put(cx, 15, cz + 1, GOLD); put(cx, 15, cz - 1, GOLD);
})(11, 6);

// hay bales tied with red twine
function bale(x0, y0, z0, alongX) {
  const x1 = x0 + (alongX ? 2 : 1), z1 = z0 + (alongX ? 1 : 2);
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y0 + 1; y++) for (let z = z0; z <= z1; z++) {
    const mid = alongX ? x === x0 + 1 : z === z0 + 1;
    put(x, y, z, mid ? RED : (hash(x, y, z) < 0.4 ? SAND : YELLOW));
  }
}
bale(-6, 0, -13, true);
bale(-6, 2, -13, true);
bale(-3, 0, -14, false);
bale(6, 0, -13, false);

// ring fence with a gate toward the camera (north) and lanterns
const FR = 17;
for (let deg = 0; deg < 360; deg += 0.5) {
  if (Math.abs(deg - 270) < 14) continue;
  const th = deg * Math.PI / 180;
  put(1 + FR * Math.cos(th), 1, FR * Math.sin(th), PLANKS);
}
for (let deg = 0; deg < 360; deg += 15) {
  if (deg === 270) continue;
  const th = deg * Math.PI / 180;
  const x = Math.round(1 + FR * Math.cos(th)), z = Math.round(FR * Math.sin(th));
  for (let y = -1; y <= 2; y++) put(x, y, z, OAK_LOG);
  if (deg === 255 || deg === 285 || deg % 60 === 0) put(x, 3, z, GLOWSTONE);
}

// hollow out interiors (invisible blocks waste budget)
{
  const rm = [];
  for (const k of V.keys()) {
    const [x, y, z] = k.split(',').map(Number);
    if (V.has(key(x + 1, y, z)) && V.has(key(x - 1, y, z)) && V.has(key(x, y + 1, z)) &&
        V.has(key(x, y - 1, z)) && V.has(key(x, y, z + 1)) && V.has(key(x, y, z - 1))) rm.push(k);
  }
  for (const k of rm) V.delete(k);
}

// snow dusting on the goat's back, dangling straw fringe under the belly
{
  const add = [];
  for (const [k, id] of V) {
    if (!STRAW.has(id)) continue;
    const [x, y, z] = k.split(',').map(Number);
    if (y >= 15 && y <= 19 && !V.has(key(x, y + 1, z)) && hash(x, z, 99) < 0.35) add.push([x, y, z, SNOW]);
    if (y >= 8 && y <= 11 && !V.has(key(x, y - 1, z)) && hash(x, z, 77) < 0.3)
      add.push([x, y - 1, z, hash(x, z, 5) < 0.5 ? SAND : ORANGE]);
  }
  for (const [x, y, z, id] of add) put(x, y, z, id);
}

// snowy town square with a cobble path from the gate, filled outward within budget
{
  const cand = [];
  for (let x = -16; x <= 18; x++) for (let z = -17; z <= 17; z++) {
    const d = Math.hypot(x - 1, z);
    if (d <= 16.6 && !V.has(key(x, -1, z))) cand.push([d, x, z]);
  }
  cand.sort((p, q) => p[0] - q[0]);
  let room = 3990 - V.size;
  for (const [d, x, z] of cand) {
    if (room <= 0) break;
    let id = SNOW;
    if (Math.abs(x - 1) <= 1 && z <= -6) id = hash(x, z, 3) < 0.3 ? STONE : COBBLE;
    V.set(key(x, -1, z), id);
    room--;
  }
}

// emit
for (const [k, id] of V) {
  const [x, y, z] = k.split(',').map(Number);
  block(x, y, z, id);
}