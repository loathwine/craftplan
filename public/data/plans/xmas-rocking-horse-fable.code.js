// xmas-rocking-horse-fable — prompt:
// a wooden rocking horse...

// ===== Wooden rocking horse — head faces NORTH (-Z), body runs back toward +Z =====
// Everything is composed in a local voxel map first so details can be placed
// on real surfaces; only exposed cells are emitted (hidden interior is skipped).

const V = {};
const K = (x, y, z) => x + ',' + y + ',' + z;
function put(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  V[K(x, y, z)] = [x, y, z, id];
}
const has = (x, y, z) => (K(x, y, z) in V);
const get = (x, y, z) => { const c = V[K(x, y, z)]; return c ? c[3] : -1; };

function ell(cx, cy, cz, rx, ry, rz, id) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
        if (a * a + b * b + c * c <= 1) put(x, y, z, typeof id === 'function' ? id(x, y, z) : id);
      }
}
// tapered capsule from A (radius r1) to B (radius r2)
function limb(ax, ay, az, bx, by, bz, r1, r2, id) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L2 = dx * dx + dy * dy + dz * dz;
  const R = Math.max(r1, r2);
  for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++)
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++)
      for (let z = Math.floor(Math.min(az, bz) - R); z <= Math.ceil(Math.max(az, bz) + R); z++) {
        let t = ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + dx * t, qy = ay + dy * t, qz = az + dz * t;
        const d2 = (x - qx) * (x - qx) + (y - qy) * (y - qy) + (z - qz) * (z - qz);
        const r = r1 + (r2 - r1) * t;
        if (d2 <= r * r) put(x, y, z, typeof id === 'function' ? id(t, x, y, z) : id);
      }
}
function vcube(x1, y1, z1, x2, y2, z2, id) {
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) put(x, y, z, id);
}
function vline(x1, y1, z1, x2, y2, z2, id) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1)) || 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    put(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z1 + (z2 - z1) * t, id);
  }
}
function paint(pred, id) {
  for (const k in V) {
    const c = V[k];
    if (pred(c[0], c[1], c[2], c[3])) c[3] = typeof id === 'function' ? id(c[0], c[1], c[2]) : id;
  }
}
function topY(x, z, lo) {
  if (lo === undefined) lo = 9;
  for (let y = 33; y >= lo; y--) if (has(x, y, z)) return y;
  return -99;
}
function maxX(y, z) { for (let x = 15; x >= 0; x--) if (has(x, y, z)) return x; return -1; }
function minZ(x, y) { for (let z = -22; z <= 0; z++) if (has(x, y, z)) return z; return 99; }

const MANE = BROWN;

// ---------------------------------------------------------------- rockers
const RR = 33.08;
const ry = z => Math.round(RR - Math.sqrt(RR * RR - z * z));
for (let z = -19; z <= 19; z++) {
  const y = ry(z), cap = Math.abs(z) >= 18;
  for (const s of [-1, 1]) for (const ax of [6, 7]) {
    put(s * ax, y, z, cap ? GOLD : RED);
    const stud = ax === 7 && ((z % 3) + 3) % 3 === 0;
    put(s * ax, y + 1, z, cap || stud ? GOLD : RED);
    if (Math.abs(z) === 19) put(s * ax, y + 2, z, GOLD);
  }
}
// foot platforms front and back
for (const zc of [-14, 14]) for (let z = zc - 2; z <= zc + 2; z++) {
  const y = ry(z) + 2;
  for (let x = -7; x <= 7; x++)
    put(x, y, z, (Math.abs(x) === 7 || z === zc - 2 || z === zc + 2) ? OAK_LOG : PLANKS);
}
// stretchers between the runners
for (const z of [-7, 0, 7]) for (let x = -5; x <= 5; x++) put(x, ry(z) + 1, z, OAK_LOG);

// ---------------------------------------------------------------- body
ell(0, 17, 0, 5.2, 4.8, 8.5, PLANKS);
ell(0, 17.5, -4.5, 4.9, 5.3, 4.8, PLANKS);   // chest
ell(0, 17.5, 5.5, 5.3, 5.2, 4.8, PLANKS);    // rump

// girth strap
paint((x, y, z) => y >= 12 && y <= 16 && (z === 1 || z === 2), BROWN);
// saddle blanket with gold border
paint((x, y, z) => y >= 17 && z >= -3 && z <= 6,
  (x, y, z) => (y === 17 || z === -3 || z === 6) ? GOLD : GREEN);

// painted rosette on each haunch
for (const s of [-1, 1]) {
  const f = (y, z, id) => { const xs = maxX(y, z); if (xs >= 0) put(s * xs, y, z, id); };
  f(18, 8, GOLD); f(17, 8, RED); f(19, 8, RED); f(18, 7, RED); f(18, 9, RED);
}

// saddle seat
for (let z = -2; z <= 5; z++) for (let x = -3; x <= 3; x++) put(x, topY(x, z) + 1, z, RED);
// pommel + gold horn
for (let x = -2; x <= 2; x++) put(x, topY(x, -2) + 1, -2, RED);
put(0, topY(0, -2) + 1, -2, GOLD);
// cantle with gold trim
for (let x = -3; x <= 3; x++) {
  const t = topY(x, 5);
  put(x, t + 1, 5, RED);
  if (Math.abs(x) <= 2) put(x, t + 2, 5, RED);
}
for (let x = -3; x <= 3; x++) { const t = topY(x, 5); V[K(x, t, 5)][3] = GOLD; }
// saddle flaps
for (const s of [-1, 1]) for (let z = 0; z <= 3; z++) for (let y = 17; y <= 20; y++) {
  const xs = maxX(y, z);
  put(s * (xs + 1), y, z, y === 17 ? GOLD : RED);
}
// stirrups
{
  const sx = maxX(17, 1);
  for (const s of [-1, 1]) {
    const x = s * sx;
    for (let y = 14; y <= 16; y++) put(x, y, 1, BROWN);
    for (let z = 0; z <= 2; z++) { put(x, 13, z, GOLD); put(x, 11, z, GOLD); }
    put(x, 12, 0, GOLD); put(x, 12, 2, GOLD);
  }
}

// ---------------------------------------------------------------- legs
const legId = t => t > 0.86 ? BLACK : PLANKS;
for (const s of [-1, 1]) {
  limb(s * 3.5, 14.5, -5.5, s * 5, 8, -14, 2.1, 1.3, legId);   // front, reaching forward
  limb(s * 3.5, 14.5, 6.5, s * 5, 8, 14, 2.3, 1.3, legId);     // rear, reaching back
  for (const zc of [-14, 14]) for (let z = zc - 1; z <= zc + 1; z++)
    for (let x = 4; x <= 6; x++) for (let y = ry(z) + 3; y <= 7; y++) put(s * x, y, z, BLACK);
}

// ---------------------------------------------------------------- neck + head
limb(0, 20, -6, 0, 27.5, -10.5, 3.6, 2.6, PLANKS);
limb(0, 28, -10.5, 0, 23, -16.5, 2.8, 1.9,
  t => ((t > 0.66 && t < 0.82) || (t > 0.02 && t < 0.16)) ? RED : PLANKS); // noseband + headstall

// breast collar + gold medallion
paint((x, y, z) => y === 18 && z <= -4 && z >= -10, RED);
put(0, 18, minZ(0, 18), GOLD);
put(-1, 18, minZ(-1, 18), GOLD);
put(1, 18, minZ(1, 18), GOLD);
put(0, 17, minZ(0, 17), GOLD);
put(0, 19, minZ(0, 19), GOLD);

// eyes
{
  const xs = maxX(27, -12);
  for (const s of [-1, 1]) put(s * xs, 27, -12, BLACK);
}
// bit rings
{
  const xs = maxX(24, -15);
  for (const s of [-1, 1]) put(s * (xs + 1), 24, -15, GOLD);
}
// white blaze down the face
for (let z = -18; z <= -13; z++) {
  const t = topY(0, z, 21);
  if (t > 0 && get(0, t, z) !== RED) put(0, t, z, WHITE);
}
for (const s of [-1, 1]) {
  const t = topY(s, -13, 21);
  if (t > 0 && get(s, t, -13) !== RED) put(s, t, -13, WHITE);
}
// nostrils
for (const s of [-1, 1]) { const fz = minZ(s, 23); if (fz < 99) put(s, 23, fz, BLACK); }
// ears
for (const s of [-1, 1]) {
  const t = topY(s * 2, -10, 21);
  put(s * 2, t + 1, -10, PLANKS);
  put(s * 2, t + 2, -10, PLANKS);
  put(s * 2, t + 1, -9, PLANKS);
}

// ---------------------------------------------------------------- mane
{
  const ops = [];
  // forelock between the ears
  for (let z = -12; z <= -10; z++) { const t = topY(0, z, 21); ops.push([0, t + 1, z]); }
  ops.push([0, topY(0, -10, 21) + 2, -10]);
  // crest down the back of the neck
  for (let z = -9; z <= -4; z++) {
    for (let x = -1; x <= 1; x++) {
      const t = topY(x, z, 15);
      ops.push([x, t + 1, z]); ops.push([x, t + 2, z]);
      if (x === 0) ops.push([0, t + 3, z]);
    }
  }
  // strands draped over the east (+X) side of the neck
  for (let z = -8; z <= -4; z++) {
    const t0 = topY(0, z, 15);
    const L = 3 + (Math.abs(z) % 2) * 2;
    for (let d = 0; d <= L; d++) {
      const y = t0 - d, xs = maxX(y, z);
      if (xs >= 0) ops.push([xs + 1, y, z]);
    }
  }
  for (const o of ops) put(o[0], o[1], o[2], MANE);
}

// wooden handle through the head, red knobs
for (let x = -6; x <= 6; x++) put(x, 26, -10, Math.abs(x) === 6 ? RED : OAK_LOG);
// reins from bit to handle
for (const s of [-1, 1]) vline(s * 3, 24, -14, s * 4, 26, -11, BROWN);

// ---------------------------------------------------------------- tail
limb(0, 20, 9.5, 0, 22, 13, 1.4, 1.7, MANE);
limb(0, 22, 13, 0, 18, 16.5, 1.7, 1.7, MANE);
limb(0, 18, 16.5, 0, 11, 17.5, 1.7, 1.3, MANE);
limb(0, 11, 17.5, 0, 8, 16.5, 1.3, 0.8, MANE);
paint((x, y, z) => z === 11 && y >= 18, RED);               // ribbon
for (const s of [-1, 1]) { put(s * 2, 21, 11, RED); put(s * 3, 22, 11, RED); put(s * 3, 20, 11, RED); }

// ---------------------------------------------------------------- toys around the horse
function gift(x1, y1, z1, x2, y2, z2, col, rib, bow) {
  const xm = (x1 + x2) >> 1, zm = (z1 + z2) >> 1;
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++)
    put(x, y, z, (x === xm || z === zm) ? rib : col);
  if (bow) { put(xm - 1, y2 + 1, zm, rib); put(xm, y2 + 1, zm, rib); put(xm + 1, y2 + 1, zm, rib); }
}
// east: stacked presents
gift(9, 0, -6, 13, 4, -2, PURPLE, GOLD, false);
gift(10, 5, -5, 12, 7, -3, YELLOW, RED, true);
// east: toy drum
for (let y = 0; y <= 3; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
  const d = dx * dx + dz * dz;
  if (d > 5) continue;
  const rim = d >= 4;
  let id;
  if (y === 0 || y === 3) id = rim ? GOLD : (y === 3 ? WHITE : RED);
  else id = rim ? (((dx + dz + y) & 1) ? WHITE : RED) : RED;
  put(11 + dx, y, 4 + dz, id);
}
vline(10, 4, 3, 12, 4, 5, OAK_LOG);
vline(12, 4, 3, 10, 4, 5, OAK_LOG);
// east front: candy cane
for (let y = 0; y <= 7; y++) put(11, y, -11, (y & 1) ? WHITE : RED);
put(10, 8, -11, WHITE); put(9, 8, -11, RED); put(8, 7, -11, WHITE); put(8, 6, -11, RED);

// west: present, striped ball, teddy bear
gift(-13, 0, -3, -9, 3, 1, BLUE, WHITE, true);
ell(-11, 2, -7, 2.4, 2.4, 2.4, (x, y) => y === 2 ? WHITE : (y > 2 ? RED : BLUE));
ell(-11, 2, 6, 2.3, 2.4, 2.3, BROWN);                        // teddy body
vcube(-12, 4, 5, -10, 4, 7, RED);                            // scarf
vcube(-12, 5, 5, -10, 7, 7, BROWN);                          // head
put(-12, 8, 6, BROWN); put(-10, 8, 6, BROWN);                // ears
put(-12, 7, 5, BLACK); put(-10, 7, 5, BLACK);                // eyes
put(-11, 6, 4, SAND);                                        // muzzle
for (let y = 1; y <= 3; y++) put(-11, y, 4, SAND);           // belly
put(-13, 3, 5, BROWN); put(-9, 3, 5, BROWN);                 // arms
vcube(-13, 0, 3, -12, 1, 4, BROWN); vcube(-10, 0, 3, -9, 1, 4, BROWN); // legs
put(-10, 3, 5, RED);                                         // scarf tail

// ================================================================ emit
// 1) clear trees / bumps over an oval display area only
const CRX = 13.9, CRZ = 21.5;
for (let x = -13; x <= 13; x++) {
  const ze = Math.floor(CRZ * Math.sqrt(1 - (x * x) / (CRX * CRX)));
  cube(x, 0, -ze, x, 9, ze, AIR);
}

// 2) collect exposed cells only
const out = [];
for (const k in V) {
  const c = V[k], x = c[0], y = c[1], z = c[2];
  if (has(x + 1, y, z) && has(x - 1, y, z) && has(x, y + 1, z) && has(x, y - 1, z) &&
      has(x, y, z + 1) && has(x, y, z - 1)) continue;
  out.push(c);
}

// 3) festive oval rug at ground level, sized to fit the remaining budget
function rugCells(k) {
  const rx = 13.4 * k, rz = 21 * k, cells = [];
  for (let x = -13; x <= 13; x++) for (let z = -21; z <= 21; z++) {
    const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
    if (d <= 1) cells.push([x, z, d]);
  }
  return cells;
}
let rk = 1, rug = rugCells(rk);
while (out.length + rug.length > 3950 && rk > 0.3) { rk -= 0.03; rug = rugCells(rk); }
if (out.length + rug.length <= 3950) {
  for (const c of rug) {
    const x = c[0], z = c[1], d = c[2];
    const ax = Math.abs(x) % 4, az = Math.abs(z) % 4;
    let id;
    if (d > 0.88) id = RED;
    else if (d > 0.78) id = WHITE;
    else id = ((ax === 0 && az === 0) || (ax === 2 && az === 2)) ? WHITE : GREEN;
    block(x, -1, z, id);
  }
}

// 4) the horse and toys
for (const c of out) block(c[0], c[1], c[2], c[3]);