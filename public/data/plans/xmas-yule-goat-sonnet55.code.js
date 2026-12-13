// xmas-yule-goat-sonnet55 — prompt:
// a giant straw Yule goat...

cube(-10, 0, -19, 10, 31, 14, AIR);

const M = new Map();
const S = [];
function put(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (Math.abs(x) > 22 || Math.abs(z) > 22 || y < -8 || y > 33) return;
  M.set(x + ',' + y + ',' + z, [x, y, z, id]);
}
function h(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function strawColor(x, y, z) {
  const a = h(x * 1.7, 0, z * 1.3) * 0.65 + h(x, y, z) * 0.35;
  if (a < 0.38) return YELLOW;
  if (a < 0.72) return SAND;
  if (a < 0.92) return PLANKS;
  return ORANGE;
}
function sput(x, y, z, cf) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  put(x, y, z, cf ? cf(x, y, z) : strawColor(x, y, z));
  S.push([x, y, z]);
}
function ellip(cx, cy, cz, rx, ry, rz, rough, cf) {
  for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d <= 1 + (h(x, y, z) - 0.5) * rough) sput(x, y, z, cf);
      }
}

// ---------- ground: snowy yard ----------
for (let x = -8; x <= 8; x++)
  for (let z = -17; z <= 12; z++) {
    put(x, -1, z, SNOW);
    if (h(x * 3, 0, z * 3) > 0.72) put(x, 0, z, SNOW);
  }

// ---------- legs ----------
const legs = [[-3.5, -4], [3.5, -4], [-3.5, 6], [3.5, 6]];
for (const [lx, lz] of legs) {
  for (let y = 0; y <= 9; y++) {
    const r = y <= 2 ? 2.5 : 1.9;
    for (let dx = -3; dx <= 3; dx++)
      for (let dz = -3; dz <= 3; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= r + (h(lx + dx, y, lz + dz) - 0.5) * 0.7) {
          const x = Math.round(lx + dx), z = Math.round(lz + dz);
          if (y === 4 && dist > r - 1) put(x, y, z, BROWN);
          else sput(x, y, z);
        }
      }
  }
}

// ---------- body ----------
ellip(0, 12, 1, 5.6, 4.6, 8.6, 0.35);
// belly bulge / haunches
ellip(0, 10, 6, 5.2, 3.6, 4, 0.3);
ellip(0, 12, -3, 5, 4, 4, 0.3);

// ---------- neck ----------
for (let i = 0; i <= 20; i++) {
  const t = i / 20;
  ellip(0, 11 + 6 * t, -6 - 3 * t, 3.5 - 0.7 * t, 3.0, 3.5 - 0.7 * t, 0.3);
}

// ---------- head ----------
ellip(0, 18.5, -10.5, 3.3, 2.9, 3.8, 0.3);
ellip(0, 17, -13.5, 1.9, 1.7, 2.4, 0.25);
// cheek tufts
ellip(-3, 17.5, -10, 1.2, 1.4, 1.6, 0.4);
ellip(3, 17.5, -10, 1.2, 1.4, 1.6, 0.4);

// ---------- horns ----------
const hornColor = (x, y, z) => (Math.floor(y) % 4 === 0 ? PLANKS : strawColor(x, y, z));
for (const s of [-1, 1]) {
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const px = s * (2.6 + 3.2 * Math.sin(t * 2.2));
    const py = 21 + 9.5 * t;
    const pz = -9.5 + 3 * t * t;
    const r = 1.7 - 0.95 * t;
    ellip(px, py, pz, r, r, r, 0, hornColor);
  }
  // ears
  ellip(s * 4.4, 19.5, -9.5, 2.1, 0.9, 1.4, 0.3);
  ellip(s * 5.5, 19.8, -9.5, 1.0, 0.7, 1.0, 0.2);
}

// ---------- tail ----------
ellip(0, 14.5, 10.5, 1.4, 2.4, 1.5, 0.3);
ellip(0, 17, 10.8, 1.0, 1.5, 1.0, 0.3);

// ---------- beard ----------
for (let i = 0; i <= 6; i++) {
  const w = i < 3 ? 1 : 0;
  const zc = Math.round(-13 - i * 0.15);
  for (let x = -w; x <= w; x++)
    for (let z = zc - 1; z <= zc; z++)
      sput(x, 15 - i, z, (xx, yy, zz) => (h(xx, yy, zz) > 0.5 ? SAND : YELLOW));
}

// ---------- face ----------
cube(2, 19, -13, 3, 20, -12, BLACK);
cube(-3, 19, -13, -2, 20, -12, BLACK);
block(2, 20, -13, WHITE);
block(-3, 20, -13, WHITE);
cube(-1, 17, -16, 1, 17, -15, BLACK);
M.set('2,19,-13', [2, 19, -13, BLACK]);
M.set('-3,19,-13', [-3, 19, -13, BLACK]);
M.set('2,20,-13', [2, 20, -13, BLACK]);
M.set('-3,20,-13', [-3, 20, -13, BLACK]);

// ---------- red ribbon around neck + bow ----------
for (let y = 14; y <= 15; y++)
  for (let x = -5; x <= 5; x++)
    for (let z = -12; z <= -3; z++) {
      const d = Math.sqrt(x * x + (z + 7.6) * (z + 7.6));
      if (d >= 2.7 && d <= 3.8) put(x, y, z, RED);
    }
// bow
for (const s of [-1, 1]) {
  for (let x = 2; x <= 5; x++)
    for (let y = 14; y <= 16; y++)
      put(s * x, y, -12 + (x > 3 ? 0 : 0), RED);
  put(s * 5, 17, -12, RED);
  put(s * 4, 13, -12, RED);
  // hanging tails
  for (let i = 0; i <= 5; i++) {
    put(s * (1 + Math.round(i * 0.4)), 13 - i, -11 - (i > 2 ? 0 : 0), RED);
    put(s * (2 + Math.round(i * 0.4)), 13 - i, -11, RED);
  }
}
cube(-1, 14, -12, 1, 15, -12, RED);
cube(-1, 14, -13, 1, 14, -13, MAGENTA);
block(0, 12, -12, GOLD);
block(0, 11, -12, GOLD);

// ---------- mane along the back ----------
for (let z = -6; z <= 8; z++)
  for (let x = -1; x <= 1; x++) {
    let top = -99;
    for (let y = 24; y >= 8; y--) {
      const v = M.get(x + ',' + y + ',' + z);
      if (v) { top = y; break; }
    }
    if (top < 0) continue;
    if (h(x, 15, z) > 0.4) sput(x, top + 1, z);
    if (h(x, 16, z) > 0.78) sput(x, top + 2, z);
  }

// ---------- snow dusting on top ----------
const copy = S.slice();
for (const [x, y, z] of copy) {
  if (y >= 9 && !M.has(x + ',' + (y + 1) + ',' + z) && h(x + 3, y, z - 1) > 0.8) {
    put(x, y + 1, z, SNOW);
  }
}

// ---------- fence ----------
for (let x = -8; x <= 8; x++) {
  for (const z of [-17, 12]) {
    if (z === -17 && x >= -2 && x <= 2) continue;
    put(x, 1, z, PLANKS);
    put(x, 2, z, PLANKS);
  }
}
for (let z = -17; z <= 12; z++) {
  for (const x of [-8, 8]) {
    put(x, 1, z, PLANKS);
    put(x, 2, z, PLANKS);
  }
}
const postsX = [-8, -4, 0, 4, 8];
const postsZ = [-17, -11, -5, 1, 7, 12];
for (const x of postsX) for (const z of [-17, 12]) for (let y = 1; y <= 3; y++) {
  if (z === -17 && x === 0) continue;
  put(x, y, z, OAK_LOG);
}
for (const z of postsZ) for (const x of [-8, 8]) for (let y = 1; y <= 3; y++) put(x, y, z, OAK_LOG);
// gate posts
for (const x of [-2, 2]) for (let y = 1; y <= 4; y++) put(x, y, -17, OAK_LOG);
// lanterns
for (const [x, z] of [[-8, -17], [8, -17], [-8, 12], [8, 12], [-2, -17], [2, -17]]) {
  put(x, 4, z, GLOWSTONE);
  if (Math.abs(x) === 8) put(x, 4, z, GLOWSTONE);
}
for (const [x, z] of [[-8, -17], [8, -17], [-8, 12], [8, 12]]) {
  put(x, 4, z, OAK_LOG);
  put(x, 5, z, GLOWSTONE);
}

// ---------- gifts ----------
function gift(x, z, id, rib) {
  cube(x, 0, z, x + 2, 1, z + 2, id);
  cube(x + 1, 0, z, x + 1, 1, z + 2, rib);
  cube(x, 0, z + 1, x + 2, 1, z + 1, rib);
  put(x + 1, 2, z + 1, rib);
}
gift(-6, -15, RED, YELLOW);
gift(-4, -13, GREEN, WHITE);
gift(5, -15, PURPLE, YELLOW);
gift(3, -13, LIGHT_BLUE, RED);
gift(-3, -15, ORANGE, GREEN);

// ---------- hay bales ----------
function bale(x, z) {
  cube(x, 0, z, x + 3, 1, z + 2, YELLOW);
  cube(x + 1, 0, z, x + 1, 1, z + 2, SAND);
  cube(x + 3, 0, z, x + 3, 1, z + 2, PLANKS);
  cube(x + 1, 2, z, x + 3, 2, z + 2, SAND);
  cube(x + 2, 2, z, x + 2, 2, z + 2, PLANKS);
}
bale(-7, 9);
bale(5, 9);
bale(-7, 4);

for (const v of M.values()) block(v[0], v[1], v[2], v[3]);