// xmas-polar-bear-opus — prompt:
// a polar bear wearing a Santa hat...

const M = new Map();
const key = (x, y, z) => x + ',' + y + ',' + z;
function inB(x, y, z) { return x >= -22 && x <= 22 && z >= -22 && z <= 22 && y >= -8 && y <= 33; }
function set(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (!inB(x, y, z)) return;
  M.set(key(x, y, z), id);
}
function get(x, y, z) { return M.get(key(x, y, z)); }
function solid(x, y, z) { const v = get(x, y, z); return v !== undefined && v !== AIR; }
function hash(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function fur(x, y, z) { const r = hash(x, y, z); return r < 0.7 ? WHITE : (r < 0.9 ? SNOW : MARBLE); }
function furw(x, y, z) { return hash(x, y + 9, z) < 0.35 ? SNOW : WHITE; }
function pick(id, x, y, z) { return typeof id === 'function' ? id(x, y, z) : id; }
function ell(cx, cy, cz, rx, ry, rz, id) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d <= 1) set(x, y, z, pick(id, x, y, z));
      }
}
function dsk(cx, y, cz, r, id) {
  for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++)
      if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r) set(x, y, z, pick(id, x, y, z));
}
function box(x1, y1, z1, x2, y2, z2, id) {
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) set(x, y, z, pick(id, x, y, z));
}
function ln(x1, y1, z1, x2, y2, z2, id) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1), 1);
  for (let i = 0; i <= n; i++) { const t = i / n; set(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z1 + (z2 - z1) * t, pick(id, i, 0, 0)); }
}
function frontZ(x, y, z0, z1) { for (let z = z0; z <= z1; z++) if (solid(x, y, z)) return z; return null; }
function dome(cx, cz, r, h, id) {
  for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      const d = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r);
      if (d > 1) continue;
      const top = Math.round(h * Math.sqrt(1 - d));
      for (let y = 1; y <= top; y++) set(x, y, z, pick(id, x, y, z));
    }
}

// ---------- clear trees around the site ----------
for (let x = -19; x <= 19; x++) for (let z = -19; z <= 19; z++) {
  if (x * x + z * z > 361) continue;
  for (let y = 1; y <= 9; y++) set(x, y, z, AIR);
}

// ---------- snowy ground ----------
const groundCells = [];
for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) {
  const r = Math.hypot(x, z);
  if (r <= 13 + hash(x, 77, z) * 1.2) {
    set(x, 0, z, hash(x, 0, z) < 0.1 ? WHITE : SNOW);
    groundCells.push([x, z, r]);
  }
}
// frozen pond in the foreground
for (let x = -7; x <= 2; x++) for (let z = -16; z <= -8; z++) {
  const d = Math.hypot(x + 2.5, (z + 12) * 1.2);
  if (d <= 2.8 + hash(x, 5, z) * 0.6 && Math.hypot(x, z) <= 14) set(x, 0, z, ICE);
}
// snow drifts
dome(-7, -12, 2, 1.5, SNOW);
dome(4, 11, 2.2, 1.6, SNOW);
dome(-12, -10, 1.8, 1.2, SNOW);
dome(13, -9, 1.6, 1.1, SNOW);

// ---------- igloo (background, west) ----------
const ix = -13, iz = 9;
dsk(ix, 0, iz, 4.8, SNOW);
for (let x = ix - 5; x <= ix + 5; x++) for (let y = 1; y <= 5; y++) for (let z = iz - 5; z <= iz + 5; z++) {
  const d = Math.hypot(x - ix, y - 0.5, z - iz);
  if (d <= 3.5) { set(x, y, z, AIR); continue; }
  if (d <= 4.6) {
    const grout = (y % 2 === 0) ? (((x + z) % 3 + 3) % 3 === 0) : (((x + z + 1) % 3 + 3) % 3 === 0);
    set(x, y, z, hash(x, y, z) < 0.08 ? ICE : (grout ? WHITE : SNOW));
  }
}
for (let z = 2; z <= 4; z++) {
  for (let y = 1; y <= 2; y++) { set(ix - 1, y, z, SNOW); set(ix + 1, y, z, SNOW); }
  for (let x = ix - 1; x <= ix + 1; x++) set(x, 3, z, WHITE);
}
for (let z = 2; z <= 6; z++) for (let y = 1; y <= 2; y++) set(ix, y, z, AIR);
set(ix, 1, iz, GLOWSTONE);

// ---------- Christmas tree (east, behind) ----------
const tx = 11, tz = 7;
box(tx, 1, tz, tx, 3, tz, OAK_LOG);
const tiers = [[3, 6, 4.2, 2.2], [6, 9, 3.4, 1.5], [9, 12, 2.5, 0.8], [12, 13, 1.1, 0.4]];
for (const [y0, y1, r0, r1] of tiers)
  for (let y = y0; y <= y1; y++) {
    const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0);
    dsk(tx, y, tz, r, (x, yy, z) => hash(x, yy, z) < 0.22 ? LEAVES : GREEN);
  }
const isT = (x, y, z) => { const v = get(x, y, z); return v === GREEN || v === LEAVES; };
// tinsel spiral
for (let y = 3; y <= 12; y++) {
  for (const off of [0, Math.PI]) {
    const a = y * 0.9 + off;
    for (let rr = 5; rr >= 0; rr -= 0.5) {
      const x = Math.round(tx + Math.cos(a) * rr), z = Math.round(tz + Math.sin(a) * rr);
      if (isT(x, y, z)) { set(x, y, z, GOLD); break; }
    }
  }
}
// ornaments
const ornCols = [RED, LIGHT_BLUE, MAGENTA, IRON, RED, YELLOW];
for (let x = tx - 5; x <= tx + 5; x++) for (let y = 3; y <= 13; y++) for (let z = tz - 5; z <= tz + 5; z++) {
  if (!isT(x, y, z)) continue;
  const surf = !isT(x + 1, y, z) || !isT(x - 1, y, z) || !isT(x, y, z + 1) || !isT(x, y, z - 1);
  if (!surf) continue;
  const h = hash(x, y + 50, z);
  if (h < 0.035) set(x, y, z, GLOWSTONE);
  else if (h < 0.17) set(x, y, z, ornCols[Math.floor(hash(x, y + 99, z) * ornCols.length)]);
}
set(tx, 14, tz, GLOWSTONE);
set(tx - 1, 14, tz, GOLD); set(tx + 1, 14, tz, GOLD);
set(tx, 15, tz, GOLD); set(tx, 14, tz - 1, GOLD); set(tx, 14, tz + 1, GOLD);

// ---------- gifts ----------
function gift(x1, y1, z1, x2, y2, z2, c, r) {
  box(x1, y1, z1, x2, y2, z2, c);
  const mx = Math.round((x1 + x2) / 2), mz = Math.round((z1 + z2) / 2);
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++)
    if (x === mx || z === mz) set(x, y, z, r);
  set(mx, y2 + 1, mz, r);
}
gift(5, 1, -7, 7, 3, -5, RED, GOLD);
gift(8, 1, -4, 10, 2, -2, BLUE, WHITE);
gift(7, 1, 1, 8, 2, 2, GREEN, RED);
gift(13, 1, 0, 14, 2, 1, PURPLE, GOLD);
gift(-12, 1, -9, -11, 2, -8, LIGHT_BLUE, GOLD);
gift(-6, 1, -10, -5, 1, -9, ORANGE, GREEN);

// ---------- candy cane ----------
const cane = [];
for (let y = 1; y <= 7; y++) cane.push([8, y, -9]);
cane.push([8, 8, -9], [9, 9, -9], [10, 9, -9], [11, 8, -9], [11, 7, -9]);
cane.forEach(([x, y, z], i) => set(x, y, z, i % 2 ? WHITE : RED));

// ---------- lamp posts ----------
for (const sx of [-12, 12]) {
  box(sx, 1, -6, sx, 5, -6, BLACK);
  set(sx, 6, -6, GLOWSTONE);
  set(sx, 7, -6, BLACK);
  set(sx, 8, -6, GOLD);
  set(sx, 4, -7, RED);
  set(sx - 1, 4, -6, GREEN); set(sx + 1, 4, -6, GREEN);
}

// ---------- snowman (west) ----------
ell(-13, 2.3, -1, 2, 1.8, 2, SNOW);
ell(-13, 5.4, -1, 1.5, 1.4, 1.5, SNOW);
ell(-13, 8.2, -1, 1.6, 1.6, 1.6, SNOW);
for (const ex of [-14, -12]) { const z = frontZ(ex, 9, -8, 3); if (z !== null) set(ex, 9, z, BLACK); }
{ const z = frontZ(-13, 8, -8, 3); if (z !== null) { set(-13, 8, z - 1, ORANGE); } }
for (const by of [3, 5]) { const z = frontZ(-13, by, -8, 3); if (z !== null) set(-13, by, z, BLACK); }
box(-15, 10, -3, -11, 10, 1, BLACK);
box(-14, 11, -2, -12, 13, 0, BLACK);
for (let x = -14; x <= -12; x++) { set(x, 11, -2, RED); set(x, 11, 0, RED); }
set(-14, 11, -1, RED); set(-12, 11, -1, RED);
ln(-15, 5, -1, -17, 7, -1, OAK_LOG);
ln(-11, 5, -1, -9, 7, -1, OAK_LOG);

// ---------- POLAR BEAR ----------
ell(0, 7.5, 3, 5, 4.5, 7.5, fur);          // body
ell(0, 9.3, 0, 4.4, 3.8, 4.2, fur);        // shoulder hump
for (const sx of [-3, 3]) {
  ell(sx, 7, -1, 2.2, 2.8, 2.4, fur);      // shoulder
  ell(sx, 4, -1.5, 1.8, 3.5, 1.8, fur);    // front leg
  ell(sx, 1.4, -2.2, 2, 0.9, 2.3, fur);    // front paw
  ell(sx, 6.5, 7.5, 2.4, 3.2, 3, fur);     // thigh
  ell(sx, 3.5, 8, 1.8, 3, 1.8, fur);       // hind leg
  ell(sx, 1.4, 7.4, 2, 0.9, 2.3, fur);     // hind paw
}
ell(0, 9.2, 10.6, 1.3, 1.3, 1.2, fur);     // tail
// claws
for (const sx of [-3, 3]) for (const pz of [-2.2, 7.4]) for (let dx = -1; dx <= 1; dx++) {
  const x = sx + dx;
  const z = frontZ(x, 1, Math.floor(pz - 4), Math.ceil(pz + 1));
  if (z !== null) set(x, 1, z - 1, BLACK);
}
// neck
ell(0, 9, -5, 3.2, 3.2, 2.6, fur);
// striped scarf
for (const z of [-6, -5]) for (let x = -4; x <= 4; x++) for (let y = 5; y <= 13; y++) {
  const r = Math.hypot(x, y - 9);
  if (r >= 2.7 && r <= 3.9) {
    const a = Math.atan2(y - 9, x);
    const s = Math.floor((a + Math.PI) / (Math.PI / 4));
    set(x, y, z, s % 2 ? RED : GREEN);
  }
}
for (let y = 3; y <= 7; y++) for (let x = 1; x <= 2; x++) set(x, y, -7, y % 2 ? RED : GREEN);
set(1, 2, -7, WHITE); set(2, 2, -7, WHITE);
// head
ell(0, 10, -8, 3.3, 3.1, 3, fur);
ell(0, 8.9, -11.4, 1.8, 1.5, 1.9, fur);    // snout
for (const sx of [-2.3, 2.3]) ell(sx, 8.6, -8.5, 1.4, 1.3, 1.6, fur); // cheek fluff
for (const sx of [-3.9, 3.9]) ell(sx, 12, -7.5, 1.1, 1.2, 0.9, fur); // ears
set(-4, 12, -8, PINK); set(4, 12, -8, PINK);
// face
for (const sx of [-2, 2]) {
  const ze = frontZ(sx, 11, -16, 0); if (ze !== null) set(sx, 11, ze, OBSIDIAN);
  const zc = frontZ(sx, 9, -16, 0); if (zc !== null) set(sx, 9, zc, PINK);
}
for (let x = -1; x <= 1; x++) { const z = frontZ(x, 10, -16, 0); if (z !== null) set(x, 10, z, BLACK); }
{ const z = frontZ(0, 9, -16, 0); if (z !== null) set(0, 9, z, BLACK); }
{ const z = frontZ(0, 8, -16, 0); if (z !== null) set(0, 8, z, BLACK); }

// ---------- Santa hat ----------
for (const y of [12, 13]) dsk(0, y, -8, 3.6, furw);               // fluffy brim
const cone = [[14, 3.0, 0, -8], [15, 2.7, 0.2, -8], [16, 2.35, 0.6, -7.9], [17, 2.0, 1.2, -7.8], [18, 1.65, 2.0, -7.7], [19, 1.3, 3.0, -7.6]];
for (const [y, r, cx, cz] of cone) dsk(cx, y, cz, r, RED);
const flop = [[3.0, 19.4, -7.6, 1.25], [4.6, 20.1, -7.5, 1.1], [6.0, 19.7, -7.4, 1.0], [7.0, 18.5, -7.3, 0.9], [7.6, 17.1, -7.2, 0.8]];
for (let i = 0; i < flop.length - 1; i++) {
  const a = flop[i], b = flop[i + 1];
  for (let t = 0; t <= 1; t += 0.2) {
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t, r = a[3] + (b[3] - a[3]) * t;
    ell(x, y, z, r, r, r, RED);
  }
}
ell(7.9, 15.7, -7.2, 1.5, 1.5, 1.5, furw);                          // pom-pom

// ---------- polar bear cub with its own little hat ----------
const cx = -8.5, cz = -4;
ell(cx, 3, cz, 2.3, 2.1, 2.2, fur);
for (const sx of [-1.8, 1.8]) ell(cx + sx, 1.6, cz + 0.5, 1.1, 0.9, 1.5, fur);
for (const sx of [-1.3, 1.3]) ell(cx + sx, 1.5, cz - 2.2, 1, 0.9, 1.2, fur);
ell(cx, 6.3, cz - 1, 1.9, 1.8, 1.8, fur);
ell(cx, 5.9, cz - 3.1, 1.0, 0.8, 1.3, fur);
ell(cx - 2.1, 7.8, cz - 0.8, 0.8, 0.8, 0.7, fur);
ell(cx + 2.1, 7.8, cz - 0.8, 0.8, 0.8, 0.7, fur);
for (const x of [-9, -8]) { const z = frontZ(x, 6, -14, 0); if (z !== null) set(x, 6, z, BLACK); }
for (const x of [-10, -7]) { const z = frontZ(x, 7, -14, 0); if (z !== null) set(x, 7, z, OBSIDIAN); }
dsk(cx, 8, cz - 1, 1.7, furw);
dsk(-8.4, 9, -5, 1.4, RED);
dsk(-8.0, 10, -5, 1.0, RED);
dsk(-7.4, 11, -5, 0.7, RED);
set(-6, 11, -5, RED);
ell(-5.6, 10.6, -5, 0.9, 0.9, 0.9, furw);

// ---------- snow under-layer, filled to budget ----------
let count = 0;
for (const v of M.values()) if (v !== AIR) count++;
groundCells.sort((a, b) => a[2] - b[2]);
for (const [x, z] of groundCells) {
  if (count >= 3985) break;
  if (!M.has(key(x, -1, z))) { set(x, -1, z, SNOW); count++; }
}

// ---------- emit ----------
for (const [k, id] of M) {
  const p = k.split(',');
  block(+p[0], +p[1], +p[2], id);
}