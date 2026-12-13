// xmas-nutcracker-opus — prompt:
// a nutcracker soldier...

// ===== Nutcracker Soldier vs the Mouse King — a winter toy scene =====
// Front faces NORTH (-Z).

function fillDisk(cx, y, cz, r, id) {
  const R = Math.ceil(r + 1), rr = (r + 0.5) * (r + 0.5);
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++)
    if (dx * dx + dz * dz <= rr) block(cx + dx, y, cz + dz, id);
}
function ring(cx, y, cz, r, id) {
  const R = Math.ceil(r + 1), ro = (r + 0.5) * (r + 0.5), ri = (r - 0.5) * (r - 0.5);
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    const d = dx * dx + dz * dz;
    if (d <= ro && d > ri) block(cx + dx, y, cz + dz, id);
  }
}
function rbox(x1, y1, z1, x2, y2, z2, id) {
  for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) {
    if ((x === x1 || x === x2) && (z === z1 || z === z2)) continue;
    block(x, y, z, id);
  }
}
function ellip(cx, cy, cz, rx, ry, rz, fn) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const v = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (v <= 1) { const id = fn(x, y, z); if (id != null) block(x, y, z, id); }
      }
}

// ---------- clear trees from the stage ----------
cube(-22, 1, -12, 17, 15, 12, AIR);
cube(-22, 2, -18, 22, 10, -13, AIR);
const stumps = [[1,-7,-1],[4,-3,-1],[12,11,-1],[-19,-11,0],[-1,-10,0],[3,-10,0],[17,-11,0],[-6,-8,0],
  [-19,-7,0],[-22,-5,0],[-7,-5,0],[7,-2,0],[-20,-1,0],[-6,-1,0],[8,-1,0],[-15,0,0],[-6,1,0],[0,1,0],
  [-15,2,0],[8,3,0],[15,3,0],[-18,4,0],[-7,4,0],[-7,5,0],[-2,7,0],[-19,8,0],[-10,8,0],[-7,8,0],
  [-6,9,0],[-21,11,0],[-19,-14,0],[1,-13,0],[14,-13,1],[-10,-13,1],[18,-13,0],[22,-15,0],[-10,-16,1],[-9,-18,2]];
for (const [x, z, y] of stumps) cube(x, y, z, x, y + 3, z, AIR);

// ---------- toy pedestal ----------
fillDisk(0, -1, 0, 7, COBBLE);
fillDisk(0, 0, 0, 7, SNOW);
fillDisk(0, 1, 0, 6, GOLD);
fillDisk(0, 2, 0, 5, RED);
ring(0, 2, 0, 5, GOLD);

// ---------- MAIN NUTCRACKER ----------
for (const s of [-1, 1]) {
  const xa = s < 0 ? -3 : 1, xb = s < 0 ? -1 : 3, xm = s * 2;
  cube(xa, 3, -1, xb, 7, 1, OBSIDIAN);          // boot
  cube(xa, 3, -3, xb, 4, -2, OBSIDIAN);         // toe
  cube(xa, 7, -2, xb, 7, 2, BLACK);             // cuff
  block(xm, 7, -3, GOLD); block(xm, 6, -2, GOLD); // tassel
  cube(xa, 8, -1, xb, 11, 1, WHITE);            // trousers
  const xo = s < 0 ? -3 : 3;
  cube(xo, 8, 0, xo, 11, 0, GOLD);              // side stripe
}
// jacket
rbox(-3, 12, -2, 3, 19, 2, RED);
rbox(-4, 12, -3, 4, 12, 3, RED);                // coat flare
cube(-3, 13, -2, 3, 13, 2, BLACK);              // belt
line(-2, 13, -3, 2, 13, -3, BLACK);
cube(-1, 12, -4, 1, 14, -4, GOLD); block(0, 13, -4, BLACK); // buckle
for (const y of [15, 17]) {
  line(-2, y, -2, 2, y, -2, GOLD);              // braid
  block(-2, y, -3, GOLD); block(2, y, -3, GOLD); // buttons
}
// shoulders + arms
rbox(-5, 20, -2, 5, 20, 2, RED);
for (const s of [-1, 1]) {
  const a1 = s < 0 ? -5 : 4, a2 = s < 0 ? -4 : 5;
  cube(a1, 13, -1, a2, 19, 1, RED);
  cube(a1, 13, -1, a2, 13, 1, GOLD);            // cuff
  cube(a1, 11, -2, a2, 12, 0, WHITE);           // glove
  const e1 = s < 0 ? -6 : 4, e2 = s < 0 ? -4 : 6;
  rbox(e1, 21, -2, e2, 21, 2, GOLD);            // epaulette
  const fx = s * 6;
  for (const z of [-2, -1, 0, 1, 2]) cube(fx, z % 2 === 0 ? 19 : 20, z, fx, 20, z, GOLD);
}
rbox(-3, 20, -3, 3, 20, 2, GOLD);               // collar

// head
rbox(-3, 21, -3, 3, 27, 2, SAND);
for (const x of [-3, 3]) {
  cube(x, 21, -1, x, 27, 2, WHITE);             // side hair
  cube(x, 22, -2, x, 27, -2, GOLD);             // chin strap
}
cube(-2, 21, 2, 2, 27, 2, WHITE);
cube(-2, 19, 3, 2, 26, 3, WHITE);               // long back hair
// brows & eyes
for (const x of [-2, -1, 1, 2]) block(x, 26, -3, BLACK);
block(-2, 25, -3, WHITE); block(-1, 25, -3, BLACK);
block(1, 25, -3, WHITE);  block(2, 25, -3, BLACK);
block(-2, 24, -3, PINK); block(2, 24, -3, PINK); // cheeks
// beard
const beard = [[21, 3, 2], [20, 3, 2], [19, 3, 2], [18, 2, 1], [17, 1, -1], [16, 0, -1]];
for (const [y, w3, w4] of beard) {
  line(-w3, y, -3, w3, y, -3, WHITE);
  if (w4 >= 0) line(-w4, y, -4, w4, y, -4, WHITE);
}
line(-1, 21, -4, 1, 21, -4, BLACK);             // mouth
// mustache
line(-3, 22, -4, 3, 22, -4, WHITE);
line(-4, 23, -4, 4, 23, -4, WHITE);
block(-4, 24, -4, WHITE); block(4, 24, -4, WHITE);
block(-5, 24, -4, WHITE); block(5, 24, -4, WHITE);
// nose
block(0, 24, -4, SAND); block(0, 23, -4, SAND); block(0, 23, -5, PINK);

// shako hat
for (let y = 28; y <= 32; y++) fillDisk(0, y, 0, 3, BLACK);
ring(0, 28, 0, 3, GOLD); ring(0, 32, 0, 3, GOLD);
line(-2, 28, -4, 2, 28, -4, OBSIDIAN); line(-1, 28, -5, 1, 28, -5, OBSIDIAN); // visor
block(0, 29, -4, GOLD); block(0, 31, -4, GOLD); block(-1, 30, -4, GOLD); block(1, 30, -4, GOLD);
block(0, 30, -4, RED);
cube(-1, 33, 0, 1, 33, 1, WHITE); block(0, 33, -1, RED); // plume

// sword (east hand)
block(5, 10, -3, GOLD); cube(5, 11, -3, 5, 12, -3, GOLD);
line(4, 13, -3, 6, 13, -3, GOLD);
line(5, 14, -3, 5, 27, -3, IRON);
// halberd (west hand)
line(-5, 2, -3, -5, 28, -3, BROWN);
block(-4, 12, -3, WHITE);
block(-5, 23, -3, GOLD); block(-5, 28, -3, GOLD);
cube(-7, 24, -3, -6, 27, -3, IRON); line(-8, 25, -3, -8, 26, -3, IRON);
block(-4, 26, -3, IRON);
line(-5, 29, -3, -5, 31, -3, IRON);

// ---------- MINI NUTCRACKERS ----------
function mini(cx, y0, cz, coat, hat) {
  cube(cx - 2, y0 - 1, cz - 2, cx + 2, y0 - 1, cz + 2, SNOW);
  for (const x of [cx - 1, cx + 1]) {
    cube(x, y0, cz, x, y0 + 1, cz, BLACK); block(x, y0, cz - 1, BLACK);
    cube(x, y0 + 2, cz, x, y0 + 3, cz, WHITE);
  }
  cube(cx - 1, y0 + 4, cz - 1, cx + 1, y0 + 7, cz + 1, coat);
  cube(cx - 1, y0 + 5, cz - 1, cx + 1, y0 + 5, cz + 1, BLACK);
  block(cx, y0 + 5, cz - 1, GOLD);
  for (const x of [cx - 2, cx + 2]) {
    cube(x, y0 + 5, cz, x, y0 + 6, cz, coat);
    block(x, y0 + 7, cz, GOLD); block(x, y0 + 4, cz, WHITE);
  }
  cube(cx - 1, y0 + 8, cz - 1, cx + 1, y0 + 10, cz + 1, SAND);
  cube(cx - 1, y0 + 8, cz + 1, cx + 1, y0 + 10, cz + 1, WHITE);
  block(cx - 1, y0 + 9, cz - 1, BLACK); block(cx + 1, y0 + 9, cz - 1, BLACK);
  block(cx, y0 + 9, cz - 2, SAND);
  line(cx - 1, y0 + 8, cz - 2, cx + 1, y0 + 8, cz - 2, WHITE);
  cube(cx - 1, y0 + 11, cz - 1, cx + 1, y0 + 13, cz + 1, hat);
  cube(cx - 1, y0 + 11, cz - 1, cx + 1, y0 + 11, cz + 1, GOLD);
  block(cx, y0 + 12, cz - 2, GOLD);
  block(cx, y0 + 14, cz, RED);
}
// drummer (east)
mini(10, 1, -3, BLUE, BLACK);
cube(9, 4, -7, 11, 4, -5, RED); cube(9, 5, -7, 11, 5, -5, WHITE); cube(9, 6, -7, 11, 6, -5, RED);
block(10, 5, -8, GOLD);
block(9, 7, -6, BROWN); block(11, 8, -6, BROWN);
// rifleman (west)
mini(-11, 1, -11, GREEN, RED);
line(-9, 5, -12, -9, 12, -12, BROWN);
line(-9, 13, -12, -9, 14, -12, IRON);

// ---------- MOUSE KING (faces east, toward the nutcracker) ----------
fillDisk(-15, 0, 1, 4, SNOW);
cube(-15, 1, 0, -15, 3, 0, GRAY); cube(-15, 1, 2, -15, 3, 2, GRAY);
cube(-14, 1, 0, -13, 1, 0, PINK); cube(-14, 1, 2, -13, 1, 2, PINK);
const inBody = (x, y, z) => ((x + 15) / 2.6) ** 2 + ((y - 6) / 3.6) ** 2 + ((z - 1) / 2.6) ** 2 <= 1;
ellip(-15, 6, 1, 2.6, 3.6, 2.6, (x, y, z) => y === 5 ? GOLD : (x >= -14 && y <= 7 ? LIGHT_GRAY : GRAY));
ellip(-15.5, 5, 1, 3.5, 4, 3.5, (x, y, z) => {
  if (x > -16 || inBody(x, y, z)) return null;
  if (y <= 2) return (((x + z) % 3) + 3) % 3 === 0 ? BLACK : WHITE;
  return RED;
});
fillDisk(-15, 9, 1, 2, WHITE); block(-17, 9, 1, BLACK); block(-15, 9, -1, BLACK); block(-15, 9, 3, BLACK);
ellip(-14, 12, 1, 2, 2, 2, () => GRAY);
cube(-12, 11, 0, -12, 12, 2, GRAY);
block(-11, 11, 1, GRAY); block(-11, 12, 1, GRAY);
block(-10, 12, 1, PINK); block(-11, 10, 1, WHITE);
block(-13, 13, 0, NEON_RED); block(-13, 13, 2, NEON_RED);
for (const z of [-1, 3]) {
  cube(-16, 13, z, -14, 15, z, GRAY);
  block(-15, 14, z, PINK);
  block(-16, 15, z, AIR); block(-14, 15, z, AIR);
}
cube(-15, 14, 0, -13, 14, 2, GOLD);
for (const [x, z] of [[-15, 0], [-13, 0], [-15, 2], [-13, 2]]) block(x, 15, z, GOLD);
block(-14, 15, 1, RED);
// arms + sword
line(-15, 8, -2, -13, 7, -3, GRAY);
block(-12, 7, -3, PINK);
block(-12, 9, -3, GOLD); block(-10, 7, -3, GOLD);
line(-11, 8, -3, -7, 12, -3, IRON);
line(-15, 8, 4, -13, 7, 5, GRAY); block(-12, 7, 5, PINK);
// tail
for (const [x, y] of [[-20, 2], [-21, 1], [-22, 2], [-22, 3], [-21, 4], [-20, 4]]) block(x, y, 1, PINK);

// little mouse minions
function mouse(x, y, z, d) {
  cube(x - 1, y, z, x + 1, y + 1, z + 1, GRAY);
  cube(x + 2 * d, y + 1, z, x + 3 * d, y + 2, z + 1, GRAY);
  block(x + 4 * d, y + 1, z, PINK);
  block(x + 3 * d, y + 2, z, NEON_RED);
  block(x + 2 * d, y + 3, z, PINK); block(x + 2 * d, y + 3, z + 1, PINK);
  line(x - 2 * d, y, z, x - 4 * d, y + 1, z, PINK);
  block(x + 3 * d, y + 3, z, GOLD);
}
mouse(-18, 0, -6, 1);
mouse(-19, 0, 7, 1);

// ---------- CHRISTMAS TREE (back-east) ----------
const TX = 13, TZ = 7, tb = 3, tt = 21;
fillDisk(TX, -1, TZ, 3, SNOW); fillDisk(TX, 0, TZ, 2, SNOW);
cube(TX, 1, TZ, TX, 3, TZ, OAK_LOG);
const tr = y => 5.5 * (tt - y) / (tt - tb);
for (let y = tb; y <= tt; y++) {
  let r = tr(y); if ((y - tb) % 3 === 0) r += 0.8;
  const ro = (r + 0.5) * (r + 0.5), ri = Math.max(0, r - 1) ** 2, R = Math.ceil(r + 1);
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    const d = dx * dx + dz * dz;
    if (d <= ro && (d >= ri || y >= tt - 3))
      block(TX + dx, y, TZ + dz, ((dx * 7 + dz * 13 + y * 5) & 7) === 0 ? GREEN : LEAVES);
  }
}
const orn = [RED, GOLD, BLUE, RED, GOLD, PURPLE, WHITE];
let oi = 0;
for (let y = tb + 1; y <= tt - 2; y += 2) {
  const r = tr(y) + 0.6, n = Math.max(3, Math.round(r * 2));
  for (let k = 0; k < n; k++) {
    const a = k * 2 * Math.PI / n + y * 0.9;
    block(TX + Math.round(Math.cos(a) * r), y, TZ + Math.round(Math.sin(a) * r), orn[oi++ % orn.length]);
  }
}
for (let i = 0; i < 6; i++) {
  const y = tb + 2 + i * 3, r = tr(y) + 0.6, a = -Math.PI / 2 + i * 1.3;
  block(TX + Math.round(Math.cos(a) * r), y, TZ + Math.round(Math.sin(a) * r), GLOWSTONE);
}
block(TX, 22, TZ, GOLD); block(TX, 23, TZ, GLOWSTONE); block(TX, 24, TZ, GOLD);
block(TX - 1, 23, TZ, GOLD); block(TX + 1, 23, TZ, GOLD);

// ---------- CANDY CANES ----------
function cane(x, z, dir) {
  for (let y = -1; y <= 8; y++) for (let dx = 0; dx < 2; dx++) for (let dz = 0; dz < 2; dz++)
    block(x + dx, y, z + dz, ((y + dx + dz + 40) % 4 < 2) ? RED : WHITE);
  const cx0 = x + 0.5 + dir * 2;
  for (let s = 0; s <= 14; s++) {
    const t = Math.PI * s / 14;
    const bx = Math.round(cx0 - dir * 2 * Math.cos(t) - 0.5), by = Math.round(9 + 2 * Math.sin(t));
    cube(bx, by, z, bx + 1, by, z + 1, (s % 4 < 2) ? RED : WHITE);
  }
  const ex = x + 4 * dir;
  cube(ex, 7, z, ex + 1, 8, z + 1, RED);
}
cane(-5, -9, -1);
cane(4, -9, 1);

// ---------- GIFTS ----------
function gift(x1, y1, z1, x2, y2, z2, c, rib) {
  cube(x1, y1, z1, x2, y2, z2, c);
  const mx = Math.floor((x1 + x2) / 2), mz = Math.floor((z1 + z2) / 2);
  cube(mx, y1, z1, mx, y2, z2, rib); cube(x1, y1, mz, x2, y2, mz, rib);
  block(mx, y2 + 1, mz, rib); block(mx - 1, y2 + 1, mz, rib); block(mx + 1, y2 + 1, mz, rib);
}
gift(-6, -1, -13, -4, 3, -11, RED, GOLD);
gift(8, -1, -12, 10, 3, -10, BLUE, WHITE);
gift(-13, -1, -7, -12, 1, -6, GREEN, RED);
gift(12, -1, -9, 13, 2, -8, PURPLE, YELLOW);

// ---------- LANTERNS ----------
function lantern(x, z) {
  cube(x, -1, z, x, 5, z, BLACK);
  cube(x - 1, 6, z - 1, x + 1, 6, z + 1, BLACK);
  cube(x - 1, 7, z - 1, x + 1, 8, z + 1, GLASS);
  block(x, 7, z, GLOWSTONE);
  cube(x - 1, 9, z - 1, x + 1, 9, z + 1, BLACK);
  block(x, 10, z, GOLD);
}
lantern(-7, 6);
lantern(6, 6);