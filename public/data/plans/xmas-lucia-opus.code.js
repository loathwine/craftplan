// xmas-lucia-opus — prompt:
// Saint Lucia wearing a crown of candles...

const M = new Map();
let solid = 0;
const LIMIT = 3990;
function put(x, y, z, id, soft) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  const k = x + ',' + y + ',' + z;
  if (M.has(k)) { if (soft) return; M.set(k, [x, y, z, id]); return; }
  if (solid >= LIMIT) return;
  solid++;
  M.set(k, [x, y, z, id]);
}
function H(x, y, z) {
  let h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 100;
}
function ring(cx, y, cz, rx, rz, hollow, fn) {
  const R = Math.ceil(Math.max(rx, rz)) + 1;
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1) continue;
    if (hollow) {
      const ix = rx - 1.15, iz = rz - 1.15;
      if (ix > 0.3 && iz > 0.3 && (dx / ix) ** 2 + (dz / iz) ** 2 <= 1) continue;
    }
    const id = typeof fn === 'function' ? fn(dx, dz) : fn;
    if (id != null) put(cx + dx, y, cz + dz, id);
  }
}
function ell(cx, cy, cz, rx, ry, rz, fn) {
  const X = Math.ceil(rx), Y = Math.ceil(ry), Z = Math.ceil(rz);
  for (let dx = -X; dx <= X; dx++) for (let dy = -Y; dy <= Y; dy++) for (let dz = -Z; dz <= Z; dz++) {
    if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 > 1) continue;
    const id = fn(dx, dy, dz);
    if (id != null) put(cx + dx, cy + dy, cz + dz, id);
  }
}
function tube(x1, y1, z1, x2, y2, z2, r, id) {
  const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
  const n = Math.max(1, Math.ceil(L * 2));
  const R = Math.ceil(r);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = Math.round(x1 + (x2 - x1) * t), py = Math.round(y1 + (y2 - y1) * t), pz = Math.round(z1 + (z2 - z1) * t);
    for (let dx = -R; dx <= R; dx++) for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) {
      if (dx * dx + dy * dy + dz * dz <= r * r) put(px + dx, py + dy, pz + dz, id);
    }
  }
}
const gownFn = (dx, dz) => {
  const f = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2) * 18);
  return f % 2 ? MARBLE : WHITE;
};

// ---- clear trees in the stage area (front + footprint) ----
cube(-22, 0, -22, 22, 9, 12, AIR);

// ================= SAINT LUCIA =================
// gown
for (let y = 0; y <= 10; y++) {
  const rx = 6.8 - 0.26 * y;
  ring(0, y, 0, rx, rx * 0.82, true, gownFn);
}
// red sash
ring(0, 11, 0, 4.3, 3.5, true, RED);
ring(0, 12, 0, 4.3, 3.5, false, RED);
// sash knot + hanging tails (front-left)
put(-3, 11, -3, RED); put(-3, 12, -3, RED); put(-4, 12, -3, RED); put(-2, 12, -3, RED);
for (let y = 3; y <= 10; y++) {
  const rx = 6.8 - 0.26 * y, rz = rx * 0.82;
  for (const bx of [-3, -2]) {
    const xr = Math.round(bx - (10 - y) * (bx === -3 ? 0.2 : 0.08));
    const zs = -Math.floor(rz * Math.sqrt(Math.max(0, 1 - (xr / rx) ** 2))) - 1;
    put(xr, y, zs, RED);
  }
}
// bodice
for (let y = 13; y <= 17; y++) ring(0, y, 0, 3.4 + 0.15 * (y - 13), 2.5, true, WHITE);
ring(0, 18, 0, 4.8, 2.7, false, WHITE);
ring(0, 19, 0, 2.6, 1.9, false, (dx, dz) => (Math.abs(dx) <= 1 && dz <= 0) ? SAND : WHITE);

// arms in wide white sleeves, carrying a tray
for (const s of [-1, 1]) {
  tube(s * 4.2, 17.5, 0.3, s * 5.2, 14, -1, 1.3, WHITE);
  tube(s * 5.2, 14, -1, s * 3.3, 12.5, -5, 1.1, WHITE);
}
// tray with lussekatter and coffee
ring(0, 12, -6, 2.6, 2.6, false, (dx, dz) => Math.hypot(dx, dz) >= 2 ? GOLD : IRON);
for (const s of [-1, 1]) { put(s * 3, 12, -6, SAND); put(s * 3, 11, -6, SAND); put(s * 3, 12, -5, SAND); }
put(-1, 13, -7, ORANGE); put(-2, 13, -6, ORANGE); put(-1, 13, -6, ORANGE); put(0, 13, -7, ORANGE);
put(-1, 14, -6, ORANGE); put(-1, 13, -5, ORANGE);
put(1, 13, -5, COPPER); put(1, 14, -5, COPPER); put(1, 15, -5, BLACK); put(2, 14, -5, COPPER);
put(1, 13, -7, WHITE); put(0, 13, -8, WHITE);

// head
ell(0, 23, 0, 3.6, 4, 3.6, (dx, dy, dz) => (dz < 0 && dy <= 2 && Math.abs(dx) <= 2) ? SAND : YELLOW);
put(-1, 24, -3, BLUE); put(1, 24, -3, BLUE);
put(0, 23, -4, SAND);
put(0, 21, -3, RED);
put(-2, 22, -2, PINK); put(2, 22, -2, PINK);
// long blonde hair down the back
for (let y = 13; y <= 23; y++) {
  const w = y >= 18 ? 3 : Math.max(1, Math.round(3 - (18 - y) * 0.45));
  for (let x = -w; x <= w; x++) {
    if (y < 15 && H(x, y, 3) > 55) continue;
    put(x, y, 3, YELLOW);
    if (y >= 19) put(x, y, 4, YELLOW);
  }
}
// locks over the shoulders
for (const s of [-1, 1]) {
  for (let y = 15; y <= 17; y++) put(s * 3, y, -2, YELLOW);
  put(s * 3, 18, -3, YELLOW);
  for (let y = 19; y <= 22; y++) put(s * 3, y, -2, YELLOW);
  for (let y = 17; y <= 21; y++) put(s * 4, y, -1, YELLOW);
}
// lingonberry wreath
for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) {
  const r = Math.hypot(dx, dz);
  if (r < 2.2) { put(dx, 27, dz, YELLOW); continue; }
  if (r > 4.4) continue;
  for (const y of [26, 27]) {
    if (y === 27 && r > 4.1) continue;
    const h = H(dx, y, dz);
    put(dx, y, dz, h < 12 ? RED : h < 45 ? GREEN : LEAVES);
  }
}
// crown of candles
for (let k = 0; k < 8; k++) {
  const a = -Math.PI / 2 + k * Math.PI / 4;
  const x = Math.round(3.8 * Math.cos(a)), z = Math.round(3.8 * Math.sin(a));
  put(x, 28, z, GOLD);
  for (let y = 29; y <= 31; y++) put(x, y, z, WHITE);
  put(x, 32, z, FIRE);
}

// ================= ATTENDANTS =================
function body(cx, cz, belt, hair) {
  for (let y = 0; y <= 6; y++) {
    const rx = 3.3 - 0.15 * y;
    ring(cx, y, cz, rx, rx * 0.85, true, gownFn);
  }
  ring(cx, 7, cz, 2.6, 2.1, false, belt);
  ring(cx, 8, cz, 2.3, 1.7, true, WHITE);
  ring(cx, 9, cz, 2.4, 1.7, true, WHITE);
  ring(cx, 10, cz, 2.9, 1.8, false, WHITE);
  ell(cx, 13, cz, 2.3, 2.6, 2.3, (dx, dy, dz) => (dz < 0 && dy <= 1 && Math.abs(dx) <= 1) ? SAND : hair);
  put(cx - 1, 13, cz - 2, BLUE); put(cx + 1, 13, cz - 2, BLUE);
  put(cx, 12, cz - 2, RED);
  for (let y = 8; y <= 12; y++) for (let x = -1; x <= 1; x++) {
    if (y === 8 && x !== 0) continue;
    put(cx + x, y, cz + 2, hair);
  }
}
function tarna(cx, cz, side, hair) {
  body(cx, cz, IRON, hair);
  // tinsel crown
  for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
    const r = Math.hypot(dx, dz);
    if (r < 1.5) { put(cx + dx, 15, cz + dz, hair); continue; }
    if (r <= 2.7) put(cx + dx, 15, cz + dz, H(cx + dx, 15, dz) < 40 ? GOLD : IRON);
  }
  const candX = cx + side * 2, candZ = cz - 3;
  tube(cx - 2.4, 9.5, cz, candX, 7, candZ, 1, WHITE);
  tube(cx + 2.4, 9.5, cz, candX, 7, candZ, 1, WHITE);
  put(candX, 7, candZ, SAND);
  for (let y = 8; y <= 10; y++) put(candX, y, candZ, WHITE);
  put(candX, 11, candZ, FIRE);
}
function starboy(cx, cz, side, hair) {
  body(cx, cz, WHITE, hair);
  // tall cone hat with gold stars
  for (let y = 15; y <= 22; y++) {
    const r = 2.6 * (1 - (y - 15) / 8);
    if (r < 0.7) { put(cx, y, cz, WHITE); continue; }
    ring(cx, y, cz, r, r, y !== 15, (dx, dz) => H(cx + dx, y, cz + dz) < 16 ? GOLD : WHITE);
  }
  put(cx, 23, cz, GOLD);
  // star wand
  const hx = Math.round(cx + side * 2.5), hz = cz - 2;
  tube(cx + side * 2.4, 9.5, cz, hx, 8, hz, 1, WHITE);
  tube(cx - side * 2.4, 9.5, cz, cx - side * 1, 7.5, cz - 2, 1, WHITE);
  put(cx - side * 1, 7, cz - 2, SAND);
  line(hx, 6, hz, hx, 15, hz, BROWN);
  put(hx, 8, hz, SAND);
  const sy = 17;
  for (const [a, b] of [[0, 1], [0, 2], [0, -1], [0, -2], [1, 0], [2, 0], [-1, 0], [-2, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    put(hx + a, sy + b, hz, GOLD);
  }
  put(hx, sy, hz, GLOWSTONE);
}
tarna(-10, 3, -1, YELLOW);
tarna(10, 3, 1, BROWN);
starboy(-17, 7, -1, BROWN);
starboy(17, 7, 1, YELLOW);

// ================= SETTING =================
// marschaller (snow torches) in a front arc
for (const x of [-15, -9, -3, 3, 9, 15]) {
  const z = Math.round(-9 + (Math.abs(x) / 15) ** 2 * 3);
  put(x, 0, z, BROWN);
  put(x, 1, z, FIRE);
}
// snowy ground
ring(0, -1, 1, 21.5, 13, false, SNOW);

// snowy spruces behind
function spruce(cx, cz, base) {
  for (let y = base; y < base + 3; y++) put(cx, y, cz, OAK_LOG);
  let y0 = base + 2;
  for (let t = 0; t < 4; t++) {
    const r0 = 4.5 - t * 0.9;
    for (let k = 0; k < 3; k++) {
      const r = r0 - k * 1.2;
      if (r < 0.7) { put(cx, y0 + k, cz, GREEN); continue; }
      ring(cx, y0 + k, cz, r, r, k < 2, GREEN);
    }
    const R = Math.ceil(r0);
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= r0 && d > r0 - 1.2) put(cx + dx, y0 + 1, cz + dz, SNOW, true);
    }
    y0 += 3;
  }
  put(cx, y0, cz, GREEN);
  put(cx, y0 + 1, cz, SNOW);
}
spruce(-13, 16, -1);
spruce(13, 16, -1);

// little snow drifts
for (let x = -20; x <= 20; x++) for (let z = -10; z <= 12; z++) {
  if (((x / 21.5) ** 2 + ((z - 1) / 13) ** 2) > 0.95) continue;
  if (H(x, 0, z) < 4) put(x, 0, z, SNOW, true);
}

for (const v of M.values()) block(v[0], v[1], v[2], v[3]);