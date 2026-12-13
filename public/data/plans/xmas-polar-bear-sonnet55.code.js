// xmas-polar-bear-sonnet55 — prompt:
// a polar bear wearing a Santa hat...

const cells = new Map();
let solid = 0;
const CAP = 3960;
let allowNeg = false;

function put(x, y, z, id, ext) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y > 33 || y < -8) return;
  if (y < 0 && !allowNeg) return;
  const k = (x + 22) + 45 * ((z + 22) + 45 * (y + 8));
  if (cells.has(k)) { if (ext) return; }
  else { if (ext && solid >= CAP) return; solid++; }
  cells.set(k, [x, y, z, id]);
}

function h3(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}
function fur(x, y, z) {
  const h = h3(x, y, z);
  if (h < 0.5) return WHITE;
  if (h < 0.96) return SNOW;
  return LIGHT_GRAY;
}
function furBright(x, y, z) {
  return h3(x + 3, y, z - 2) < 0.55 ? WHITE : SNOW;
}

function ell(cx, cy, cz, rx, ry, rz, fn, th, ext, ymin) {
  const f = typeof fn === 'function' ? fn : () => fn;
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      if (ymin !== undefined && y < ymin) continue;
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d > 1) continue;
        if (th) {
          const a = rx - th, b = ry - th, c = rz - th;
          if (a > 0 && b > 0 && c > 0 &&
              ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 + ((z - cz) / c) ** 2 < 1) continue;
        }
        put(x, y, z, f(x, y, z), ext);
      }
    }
}
function sph(cx, cy, cz, r, fn, ext) { ell(cx, cy, cz, r, r, r, fn, 0, ext); }
function discPut(cx, y, cz, r, fn, ext) {
  const f = typeof fn === 'function' ? fn : () => fn;
  for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++)
      if (dx * dx + dz * dz <= r * r + 0.5)
        put(Math.round(cx) + dx, y, Math.round(cz) + dz, f(Math.round(cx) + dx, y, Math.round(cz) + dz), ext);
}

// ---------- clear the site ----------
cube(-10, 0, -8, 12, 30, 10, AIR);
cube(-20, 0, -8, -9, 8, -1, AIR);
cylinder(-13, 0, 10, 5, 15, AIR);
cylinder(13, 0, 8, 5, 15, AIR);

// ---------- snowy ground ----------
allowNeg = true;
discPut(0, -1, 1, 12, (x, y, z) => (h3(x, y, z) < 0.7 ? SNOW : WHITE));
discPut(2, -1, -9, 2.8, ICE);
allowNeg = false;
// ring of snow drift at y=0 around the edges
for (let a = 0; a < 6.283; a += 0.06) {
  const rr = 10 + 1.2 * Math.sin(a * 5);
  put(Math.cos(a) * rr, 0, 1 + Math.sin(a) * rr, SNOW);
}

// ---------- body ----------
ell(0, 7, 3, 7.5, 7, 6.5, fur, 1.3);
// neck filler
ell(0, 13, 0.8, 5, 2.6, 4.6, fur);
// tail
sph(0, 3.5, 9.5, 1.8, furBright);

// ---------- head ----------
ell(0, 17, -1, 6.5, 5.5, 5.5, fur, 1.4);
// snout
ell(0, 14.8, -5.4, 2.9, 2.3, 2.6, furBright);
// nose (inverted triangle)
cube(-1, 16, -8, 1, 16, -7, BLACK);
cube(0, 15, -8, 0, 15, -7, BLACK);
// mouth
put(0, 14, -8, BLACK);
put(-1, 13, -7, BLACK); put(1, 13, -7, BLACK);
put(-2, 13, -6, BLACK); put(2, 13, -6, BLACK);
put(0, 12, -7, PINK); // tongue
// eyes
cube(2, 16, -6, 3, 17, -5, BLACK);
cube(-3, 16, -6, -2, 17, -5, BLACK);
// cheeks
put(4, 14, -4, PINK); put(-4, 14, -4, PINK);
put(5, 14, -3, PINK); put(-5, 14, -3, PINK);

// ---------- arms & paws ----------
for (const sx of [-1, 1]) {
  ell(sx * 7.6, 8, -0.5, 2.2, 4.5, 2.5, fur);
  ell(sx * 7.6, 2.2, -3.2, 2.3, 2.2, 3.2, fur);
  for (const tx of [6, 8, 9]) put(sx * tx, 1, -6, BLACK);
}

// ---------- hind feet (soles facing the viewer) ----------
for (const sx of [-1, 1]) {
  const fx = sx * 3.5;
  ell(fx, 3.3, -2.5, 2.8, 3.3, 3.8, fur);
  ell(fx, 3.0, -5.8, 1.8, 1.5, 0.8, GRAY);
  ell(fx - 1.4, 5.0, -5.3, 0.9, 0.9, 0.9, BLACK);
  ell(fx, 5.4, -5.3, 0.9, 0.9, 0.9, BLACK);
  ell(fx + 1.4, 5.0, -5.3, 0.9, 0.9, 0.9, BLACK);
}

// ---------- ears (drawn before the hat so they peek out) ----------
for (const sx of [-1, 1]) {
  sph(sx * 5.6, 21.5, 1.5, 2.1, fur);
}

// ---------- Santa hat ----------
// cone body
for (let y = 21; y <= 28; y++) {
  const t = (y - 21) / 7;
  const cx = 0.3 + 3.2 * t * t;
  const cz = 0.3 + 1.6 * t * t;
  const r = 5.3 - 4.3 * t;
  discPut(cx, y, cz, r, RED);
}
// drooping tip
for (let s = 0; s <= 1.001; s += 0.08) {
  const cx = 3.5 + 5.5 * s;
  const y = 28 + 2.0 * s - 5.5 * s * s;
  const z = 2.0 + 2.0 * s;
  sph(cx, y, z, 1.4 - 0.4 * s, RED);
}
// fluffy brim (tilted, lower at the front)
for (let a = 0; a < 6.2832; a += 0.13) {
  const x = 0.3 + 6.0 * Math.cos(a);
  const z = -0.4 + 5.3 * Math.sin(a);
  const y = 20.3 + 0.8 * Math.sin(a);
  sph(x, y, z, 1.4, furBright);
}
// pompom
sph(9.2, 23.6, 4.1, 2.3, furBright);
// ears: pink inner
for (const sx of [-1, 1]) sph(sx * 6.1, 21.8, 0.3, 1.0, PINK);
// holly on the brim
put(-3, 21, -6, GREEN); put(-2, 21, -7, GREEN); put(-4, 21, -5, GREEN);
put(-3, 21, -7, RED); put(-2, 21, -6, RED);
// gold bell clasp on the brim
put(3, 21, -6, GOLD); put(3, 20, -7, GOLD);

// ---------- candy cane (held in right paw) ----------
for (let y = 0; y <= 15; y++) {
  for (const x of [10, 11]) for (const z of [-5, -4])
    put(x, y, z, ((y + x + z) & 3) < 2 ? RED : WHITE);
}
for (let a = 0; a <= 3.1416; a += 0.2) {
  const x = 8.5 + 2.0 * Math.cos(a);
  const y = 16 + 2.4 * Math.sin(a);
  const idx = Math.round(a * 5);
  for (const z of [-5, -4]) {
    put(x, y, z, idx % 2 === 0 ? RED : WHITE);
    put(x + 1, y, z, idx % 2 === 0 ? RED : WHITE);
  }
}

// ---------- gifts ----------
cube(-15, 0, -6, -11, 4, -2, GREEN);
cube(-13, 0, -6, -13, 4, -2, RED);
cube(-15, 0, -4, -11, 4, -4, RED);
cube(-14, 5, -4, -12, 5, -4, RED);
cube(-13, 5, -5, -13, 5, -3, RED);
put(-13, 6, -4, YELLOW);
cube(-19, 0, -4, -17, 2, -2, BLUE);
cube(-18, 0, -4, -18, 2, -2, GOLD);
cube(-19, 1, -3, -17, 1, -3, GOLD);
put(-18, 3, -3, GOLD);

// ---------- extras (budget-limited from here) ----------
// snowy pines in the background
function pine(cx, cz) {
  for (let y = 0; y <= 3; y++) put(cx, y, cz, OAK_LOG, true);
  for (let i = 0; i < 4; i++) {
    const y = 2 + i * 3;
    const r = 4 - i;
    discPut(cx, y, cz, r, GREEN, true);
    discPut(cx, y + 1, cz, Math.max(r - 1, 0.4), (x, yy, z) => (h3(x, yy, z) < 0.6 ? SNOW : GREEN), true);
  }
  put(cx, 13, cz, GOLD, true);
  put(cx + 3, 2, cz, RED, true);
  put(cx - 2, 5, cz + 2, BLUE, true);
  put(cx + 1, 8, cz - 2, YELLOW, true);
  put(cx - 1, 11, cz + 1, MAGENTA, true);
}
pine(-13, 10);
pine(13, 8);

// ice crystal spikes in the foreground
const spikes = [[-8, -10, 4], [9, -11, 5], [15, -5, 3], [-16, 4, 4], [-5, -13, 3], [14, 3, 4]];
for (const [sx, sz, hh] of spikes) {
  for (let y = 0; y <= hh; y++) put(sx, y, sz, ICE, true);
  put(sx + 1, 0, sz, ICE, true); put(sx - 1, 0, sz, ICE, true);
  put(sx, 0, sz + 1, ICE, true); put(sx, 1, sz - 1, ICE, true);
}

// snow lumps
const lumps = [[-8, -9, 3, 2.5], [8, -10, 3.5, 2.5], [16, -2, 3, 2.2], [-17, 6, 3, 2.2], [3, 12, 3.5, 2.2]];
for (const [lx, lz, lr, lh] of lumps) ell(lx, 0, lz, lr, lh, lr * 0.8, SNOW, 0, true, 0);

// falling snowflakes
for (let i = 0; i < 40; i++) {
  const x = -20 + Math.floor(h3(i, 1.3, 2.1) * 40);
  const y = 3 + Math.floor(h3(i, 5.7, 1.9) * 28);
  const z = -19 + Math.floor(h3(i, 9.1, 4.4) * 20);
  put(x, y, z, h3(i, 2, 2) < 0.6 ? WHITE : ICE, true);
}

// ---------- emit ----------
for (const v of cells.values()) block(v[0], v[1], v[2], v[3]);