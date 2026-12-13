// xmas-polar-bear-fable — prompt:
// a polar bear wearing a Santa hat...

// Polar bear in a Santa hat — sitting, facing north, holding a gift.
// Shapes are built in a voxel map, then only the visible hull is emitted (keeps the budget for detail).
const S = new Map();
let PRIO = 0;
const K = (x, y, z) => (x + 50) + (y + 50) * 128 + (z + 50) * 16384;
const put = (x, y, z, id) => { S.set(K(x, y, z), [x, y, z, id, PRIO]); };
const has = (x, y, z) => S.has(K(x, y, z));

function ell(cx, cy, cz, rx, ry, rz, id, ymin = -99, ymax = 99) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.max(ymin, Math.floor(cy - ry)); y <= Math.min(ymax, Math.ceil(cy + ry)); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
        if (a * a + b * b + c * c <= 1) put(x, y, z, id);
      }
}
function tube(pts, id, ymin = -99, ymax = 99) {
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    const n = Math.max(1, Math.ceil(len * 2));
    for (let s = 0; s <= n; s++) {
      const t = s / n, r = p[3] + (q[3] - p[3]) * t;
      ell(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, id, ymin, ymax);
    }
  }
}
function frontZ(x, y, zFrom = -22) {
  for (let z = zFrom; z <= 22; z++) if (has(x, y, z)) return z;
  return null;
}
function paint(x, y, id, zFrom = -22, zMax = 22) {
  const z = frontZ(x, y, zFrom);
  if (z !== null && z <= zMax) put(x, y, z, id);
}

const FUR = WHITE, TRIM = MARBLE;

// ---------------- body ----------------
ell(0, 6, 2, 7.5, 7, 7.5, FUR);            // haunches / belly
ell(0, 12, 1, 6, 5.5, 5.5, FUR);           // chest
ell(0, 3.5, 10, 1.8, 1.8, 1.8, FUR);       // stubby tail
for (const s of [-1, 1]) {
  tube([[s * 5.5, 3, 0, 3.2], [s * 7, 2.6, -8.5, 2.9]], FUR);                                    // hind legs, soles toward camera
  tube([[s * 6.2, 12.5, 0, 2.7], [s * 6.6, 10.5, -3.5, 2.4], [s * 3.8, 9.5, -7.5, 2.3]], FUR);   // arms reaching for the gift
}
// foot pads: big pad + three toe beans
for (const s of [-1, 1]) {
  const c = s * 7;
  for (let dx = -1; dx <= 1; dx++) for (let y = 1; y <= 2; y++) paint(c + dx, y, BLACK, -22, -8);
  paint(c - 2, 4, BLACK, -22, -8); paint(c, 4, BLACK, -22, -8); paint(c + 2, 4, BLACK, -22, -8);
}

// ---------------- head ----------------
ell(0, 20, -1, 5.5, 5, 5.5, FUR);
ell(0, 18.8, -6.5, 2.8, 2.2, 3.5, FUR);    // long polar-bear snout
for (const s of [-1, 1]) {
  ell(s * 4.8, 23.8, -0.5, 2, 2, 1.6, FUR); // ears
  paint(s * 5, 23, PINK, -22, 0); paint(s * 5, 24, PINK, -22, 0);
  paint(s * 3, 21, BLACK);                  // eyes
  paint(s * 4, 19, PINK);                   // rosy cheeks
}
paint(-1, 20, BLACK); paint(0, 20, BLACK); paint(1, 20, BLACK); paint(0, 19, BLACK); // nose
paint(0, 18, BLACK); paint(-1, 17, BLACK); paint(1, 17, BLACK);                      // mouth

// ---------------- scarf ----------------
const hang = [];
for (const x of [-4, -3]) for (let y = 12; y <= 14; y++) {
  const z0 = frontZ(x, y, -5);
  if (z0 !== null) hang.push([x, y, z0 - 1]);
}
for (let y = 15; y <= 16; y++)
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) {
    const a = x / 5.7, b = z / 5.5;
    if (a * a + b * b > 1) continue;
    const idx = Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * 18);
    put(x, y, z, idx % 3 === 0 ? RED : GREEN);
  }
for (const [x, y, z] of hang) put(x, y, z, y === 12 ? YELLOW : (y === 13 ? RED : GREEN));
// scarf end streaming west in the wind
const fly = [[-5, 15.6, 1], [-8, 16.6, 1.5], [-11, 15.8, 2.5], [-13.6, 16.9, 3.2]];
for (let i = 0; i < fly.length - 1; i++) {
  const p = fly[i], q = fly[i + 1];
  for (let s = 0; s <= 12; s++) {
    const t = s / 12;
    const x = Math.round(p[0] + (q[0] - p[0]) * t) + 0;
    const y = Math.round(p[1] + (q[1] - p[1]) * t) + 0;
    const z = Math.round(p[2] + (q[2] - p[2]) * t) + 0;
    const id = x <= -14 ? YELLOW : (Math.abs(x) % 3 === 0 ? RED : GREEN);
    put(x, y, z, id); put(x, y - 1, z, id);
  }
}

// ---------------- Santa hat (jaunty, tip flopping east) ----------------
tube([[0.6, 26, -0.8, 3.8], [1.0, 28, -0.8, 3.0], [2.4, 30, -0.8, 2.2], [4.6, 31, -1, 1.6],
      [7, 30.2, -1.2, 1.2], [8.6, 28.8, -1.4, 1.0]], RED, 26);
for (let y = 24; y <= 25; y++)
  for (let x = -5; x <= 6; x++) for (let z = -6; z <= 5; z++)
    if (Math.hypot(x - 0.6, z + 0.8) <= 4.7) put(x, y, z, TRIM);   // fur brim
ell(9.2, 27, -1.4, 1.8, 1.8, 1.8, TRIM);                            // pompom

// ---------------- gift in the paws ----------------
for (let x = -2; x <= 2; x++) for (let y = 7; y <= 11; y++) for (let z = -10; z <= -6; z++)
  put(x, y, z, (x === 0 || z === -8 || y === 9) ? GOLD : GREEN);
put(0, 12, -8, GOLD);
for (const dx of [-2, -1, 1, 2]) { put(dx, 12, -8, GOLD); put(dx, 13, -8, GOLD); }

// ---------------- side props ----------------
PRIO = 1;
// little decorated Christmas tree (east, behind the bear)
const TX = 13, TZ = 6;
const rs = [3.6, 2.8, 3.1, 2.3, 2.5, 1.7, 1.9, 1.1, 1.1, 0.5];
put(TX, 0, TZ, OAK_LOG); put(TX, 1, TZ, OAK_LOG);
const orn = [RED, GOLD, NEON_BLUE, GLOWSTONE, MAGENTA, YELLOW];
rs.forEach((r, i) => {
  const y = 2 + i;
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
    const d = Math.hypot(x, z);
    if (d > r) continue;
    const h = Math.abs((x * 73 + z * 151 + y * 37) % 7);
    const edge = d > r - 1.2;
    put(TX + x, y, TZ + z, (edge && h === 0) ? orn[Math.abs(x * 3 + z * 5 + y) % orn.length] : LEAVES);
  }
});
put(TX, 12, TZ, GOLD); put(TX, 13, TZ, GLOWSTONE); put(TX, 14, TZ, GOLD);
put(TX - 1, 13, TZ, GOLD); put(TX + 1, 13, TZ, GOLD);
// presents (west, on the higher ground)
for (let x = -14; x <= -12; x++) for (let y = 1; y <= 3; y++) for (let z = -2; z <= 0; z++)
  put(x, y, z, (x === -13 || z === -1) ? GOLD : RED);
put(-13, 4, -1, GOLD);
for (let x = -13; x <= -12; x++) for (let y = 1; y <= 2; y++) for (let z = -5; z <= -4; z++)
  put(x, y, z, (y === 2 && x === -13) ? YELLOW : BLUE);
// candy cane
const cane = [[-12, 1], [-12, 2], [-12, 3], [-12, 4], [-12, 5], [-12, 6], [-12, 7], [-12, 8],
              [-13, 9], [-14, 9], [-15, 8], [-15, 7]];
cane.forEach(([x, y], i) => put(x, y, -8, i % 2 ? RED : WHITE));

// ---------------- hull extraction ----------------
const inside = (x, y, z) => y < 0 || has(x, y, z);
const cells = [];
for (const c of S.values()) {
  const [x, y, z] = c;
  if (y < 0) continue;
  if (inside(x + 1, y, z) && inside(x - 1, y, z) && inside(x, y + 1, z) && inside(x, y - 1, z) &&
      inside(x, y, z + 1) && inside(x, y, z - 1)) continue;
  cells.push(c);
}

// ---------------- snowy ground with icy patches ----------------
const hidden = (x, z) => has(x, 0, z) && has(x + 1, 0, z) && has(x - 1, 0, z) && has(x, 0, z + 1) && has(x, 0, z - 1);
function snowPatch(cx, cz, rx, rz, prio) {
  for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z++) {
      if (Math.abs(x) > 22 || Math.abs(z) > 22) continue;
      const th = Math.atan2(z - cz, x - cx);
      const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
      if (d > 1 + 0.04 * Math.sin(th * 5 + 1) || hidden(x, z)) continue;
      const icy = Math.sin(x * 0.9 + 2) + Math.cos(z * 0.8) > 1.55;
      cells.push([x, -1, z, icy ? ICE : SNOW, prio + d / 2]);
    }
}
snowPatch(0, -1.5, 11.5, 12, 2);
snowPatch(TX, TZ, 4.2, 4.2, 3);

// ---------------- budget + emit ----------------
cells.sort((a, b) => a[4] - b[4] || a[1] - b[1] || a[2] - b[2] || a[0] - b[0]);
const kept = [];
const keptKeys = new Set();
for (const c of cells) {
  const k = K(c[0], c[1], c[2]);
  if (keptKeys.has(k)) continue;
  if (kept.length >= 3990) break;
  keptKeys.add(k);
  kept.push(c);
}

// clear the trees standing in the way (AIR is free)
cylinder(0, 1, -1, 14, 8, AIR);
cylinder(TX, 1, TZ, 5, 8, AIR);
cylinder(-13, 1, -4, 5, 8, AIR);
// level raised turf above the snow field
for (const [x, y, z] of kept)
  if (y === -1 && !keptKeys.has(K(x, 0, z))) block(x, 0, z, AIR);

for (const [x, y, z, id] of kept) block(x, y, z, id);