// xmas-elf-opus — prompt:
// a Christmas elf carrying a tower of presents...

// ===== Helpers =====
function ball(cx, cy, cz, r, id) {
  const R = Math.ceil(r);
  for (let dx = -R; dx <= R; dx++) for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++)
    if (dx * dx + dy * dy + dz * dz <= r * r) block(cx + dx, cy + dy, cz + dz, id);
}
function discF(cx, cy, cz, r, id) {
  const R = Math.ceil(r) + 1, ix = Math.round(cx), iz = Math.round(cz);
  for (let x = ix - R; x <= ix + R; x++) for (let z = iz - R; z <= iz + R; z++) {
    const dx = x - cx, dz = z - cz;
    if (dx * dx + dz * dz <= r * r + 0.01) block(x, cy, z, id);
  }
}
function tube(x1, y1, z1, x2, y2, z2, r, id) {
  const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), n = Math.max(1, Math.ceil(L * 2)), R = Math.ceil(r);
  for (let i = 0; i <= n; i++) {
    const t = i / n, px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t, pz = z1 + (z2 - z1) * t;
    for (let dx = -R; dx <= R; dx++) for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++)
      if (dx * dx + dy * dy + dz * dz <= r * r) block(Math.round(px + dx), Math.round(py + dy), Math.round(pz + dz), id);
  }
}
function carveCorners(x1, y1, z1, x2, y2, z2) {
  cube(x1, y1, z1, x1, y2, z1, AIR); cube(x2, y1, z1, x2, y2, z1, AIR);
  cube(x1, y1, z2, x1, y2, z2, AIR); cube(x2, y1, z2, x2, y2, z2, AIR);
}
function present(x1, y1, z1, x2, y2, z2, c, rib, bow) {
  cube(x1, y1, z1, x2, y2, z2, c);
  const mx = Math.floor((x1 + x2) / 2), mz = Math.floor((z1 + z2) / 2);
  cube(mx, y1, z1, mx, y2, z2, rib);
  cube(x1, y1, mz, x2, y2, mz, rib);
  if (bow) {
    const my = Math.floor((y1 + y2 + 1) / 2), z = z1 - 1;
    block(mx, my, z, bow);
    block(mx - 1, my + 1, z, bow); block(mx + 1, my + 1, z, bow);
    block(mx - 1, my - 1, z, bow); block(mx + 1, my - 1, z, bow);
  }
}
function hump(cx, cz, r) {
  for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
    const h = Math.floor((r - Math.hypot(dx, dz)) * 0.8);
    for (let y = 0; y < h; y++) block(cx + dx, y, cz + dz, SNOW);
  }
}
function cane(x, z, h) {
  for (let y = 0; y <= h; y++) block(x, y, z, y % 2 ? RED : WHITE);
  block(x, h + 1, z, RED); block(x + 1, h + 2, z, WHITE); block(x + 2, h + 1, z, RED); block(x + 2, h, z, WHITE);
}

// ===== Site: clear trees, snowy ground =====
cylinder(0, 0, 0, 15, 10, AIR);
disk(0, -1, 0, 15, SNOW);
hump(-5, -11, 3); hump(7, -12, 3); hump(12, 10, 4); hump(-3, 12, 3); hump(-14, -2, 2); hump(14, -6, 2);

// ===== ELF (faces north / -Z), centre x=-6, z=1 =====
// Boots with curled toes + jingle bells
cube(-4, 0, 0, -3, 1, 2, RED); cube(-4, 2, 0, -3, 2, 2, WHITE);
cube(-4, 0, -1, -3, 0, -1, RED); block(-3, 1, -2, RED); block(-3, 2, -2, GOLD);
cube(-9, 0, 0, -8, 1, 2, RED); cube(-9, 2, 0, -8, 2, 2, WHITE);
cube(-9, 0, -1, -8, 0, -1, RED); block(-9, 1, -2, RED); block(-9, 2, -2, GOLD);
// Striped stockings
for (let y = 3; y <= 6; y++) {
  const c = y % 2 ? RED : WHITE;
  cube(-4, y, 0, -3, y, 2, c); cube(-9, y, 0, -8, y, 2, c);
}
// Flared tunic hem with red trim and pointed tips
cube(-11, 7, -2, -1, 8, 4, GREEN);
cube(-11, 7, -2, -1, 7, 4, RED);
carveCorners(-11, 7, -2, -1, 8, 4);
for (let x = -11; x <= -1; x += 2) { block(x, 6, -2, RED); block(x, 6, 4, RED); }
for (const z of [0, 2]) { block(-11, 6, z, RED); block(-1, 6, z, RED); }
// Body
cube(-10, 9, -1, -2, 14, 3, GREEN);
cube(-10, 10, -1, -2, 10, 3, BLACK);
carveCorners(-10, 9, -1, -2, 14, 3);
cube(-7, 9, -2, -5, 11, -2, GOLD); block(-6, 10, -2, BLACK);
block(-9, 9, -2, BROWN); block(-9, 10, -2, BROWN); // belt pouch

// Head
const HX = -6, HY = 18, HZ = 1, HR = 3.5;
for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++)
  if (dx * dx + dy * dy + dz * dz <= HR * HR)
    block(HX + dx, HY + dy, HZ + dz, (dz >= 1 && dy >= -1) ? ORANGE : SAND);
function face(x, y, id, out) {
  const dx = x - HX, dy = y - HY, s = HR * HR - dx * dx - dy * dy;
  if (s < 0) return;
  block(x, y, HZ - Math.floor(Math.sqrt(s)) - (out || 0), id);
}
for (let x = -9; x <= -3; x++) face(x, 20, ORANGE);           // bangs
face(-9, 19, ORANGE); face(-3, 19, ORANGE);                     // sideburns
face(-8, 18, BLACK); face(-8, 19, BLACK); face(-4, 18, BLACK); face(-4, 19, BLACK); // eyes
block(-6, 18, -3, PINK);                                        // button nose
face(-9, 17, PINK); face(-3, 17, PINK);                         // rosy cheeks
face(-7, 16, RED); face(-6, 16, RED); face(-5, 16, RED);        // smile
face(-8, 17, RED); face(-4, 17, RED);
// Pointy ears
for (const [x, y] of [[-10, 18], [-10, 19], [-11, 19], [-11, 20], [-12, 21]]) block(x, y, 1, SAND);
for (const [x, y] of [[-2, 18], [-2, 19], [-1, 19], [-1, 20], [0, 21]]) block(x, y, 1, SAND);
block(-10, 18, 2, SAND); block(-2, 18, 2, SAND);

// Petal collar
cube(-10, 15, -2, -2, 15, 4, RED);
carveCorners(-10, 15, -2, -2, 15, 4);
for (const x of [-9, -7, -5, -3]) block(x, 14, -2, RED);
for (const z of [0, 2]) { block(-11, 14, z, RED); block(-1, 14, z, RED); }

// Hat: white fur band, green cone leaning west, red stripe, floppy tip, pompom
cylinder(HX, 21, HZ, 4, 2, WHITE);
let tipX = HX, tipZ = HZ;
for (let i = 0; i <= 7; i++) {
  const r = 3.6 - 0.42 * i;
  tipX = HX - 0.35 * i; tipZ = HZ + 0.2 * i;
  discF(tipX, 23 + i, tipZ, Math.max(r, 0.5), i === 3 ? RED : GREEN);
}
tube(tipX, 30, tipZ, -10, 31, 2, 0.6, GREEN);
tube(-10, 31, 2, -12, 30, 2, 0.6, GREEN);
tube(-12, 30, 2, -13, 28, 2, 0.6, GREEN);
ball(-13, 27, 2, 1.5, WHITE);
block(-13, 25, 2, GOLD);

// ===== Tower of presents (wobbly stack on the elf's right) =====
present(2, 8, -2, 8, 11, 4, RED, GOLD, GOLD);
present(3, 12, -1, 8, 15, 4, GREEN, RED, RED);
present(2, 16, -1, 6, 18, 3, BLUE, WHITE, WHITE);
present(3, 19, -2, 8, 22, 3, PURPLE, GOLD, GOLD);
present(4, 23, -1, 8, 25, 3, WHITE, RED, RED);
present(3, 26, 0, 6, 28, 3, YELLOW, BLUE, BLUE);
present(4, 29, 0, 6, 30, 2, MAGENTA, WHITE, null);
// big bow on top
block(5, 31, 1, GOLD); block(5, 32, 1, GOLD);
block(4, 32, 1, GOLD); block(3, 32, 1, GOLD); block(3, 33, 1, GOLD);
block(6, 32, 1, GOLD); block(7, 32, 1, GOLD); block(7, 33, 1, GOLD);
block(4, 31, 0, GOLD); block(6, 31, 2, GOLD);
// gift tags
block(8, 10, -2, WHITE); block(8, 21, -2, WHITE);
// a present tumbling off the top
present(10, 22, -4, 11, 23, -3, ORANGE, WHITE, null);
block(9, 25, -3, WHITE); block(12, 21, -4, WHITE);

// ===== Arms =====
// Right arm (east) supports the bottom of the stack
tube(-2, 13, 1, 0, 9, 1, 1.2, GREEN);
ball(0, 8, 1, 1.1, WHITE);
cube(1, 6, 0, 3, 7, 2, RED);
block(1, 8, 0, RED); block(1, 8, 1, RED);
// Left arm (west) crosses the chest to steady the stack
tube(-10, 14, 1, -11, 13, -1, 1.2, GREEN);
tube(-11, 13, -1, -8, 13, -4, 1.2, GREEN);
tube(-8, 13, -4, 0, 14, -3, 1.2, GREEN);
ball(0, 14, -2, 1.1, WHITE);
cube(1, 13, -2, 2, 15, -1, RED);

// ===== Background Christmas tree =====
const TX = -11.5, TZ = 9.5;
cube(-12, 0, 9, -11, 2, 10, OAK_LOG);
const tierR = [];
for (let y = 2; y <= 13; y++) {
  const r = 5.3 - (y - 2) * 0.42 + ((y % 3) === 2 ? 0.7 : 0);
  tierR[y] = r;
  discF(TX, y, TZ, Math.max(r, 0.6), LEAVES);
  if ((y % 3) === 2 && y < 12) discF(TX, y + 1, TZ, Math.max(r - 1.6, 0.5), LEAVES);
}
const orn = [RED, GOLD, IRON, RED, GLOWSTONE, GOLD, RED, IRON];
let k = 0;
for (let y = 3; y <= 12; y += 2) {
  for (const off of [0, Math.PI * 0.66, Math.PI * 1.33]) {
    const a = y * 1.7 + off, r = tierR[y] + 0.3;
    block(Math.round(TX + Math.cos(a) * r), y, Math.round(TZ + Math.sin(a) * r), orn[k++ % orn.length]);
  }
}
block(-12, 14, 9, GOLD); block(-12, 15, 9, GLOWSTONE); block(-12, 16, 9, GOLD);
block(-13, 15, 9, GOLD); block(-11, 15, 9, GOLD);

// ===== Presents under the tree / on the ground =====
present(-15, 0, 3, -13, 2, 5, RED, GOLD, GOLD);
present(-9, 0, 6, -7, 2, 8, PURPLE, GOLD, GOLD);
present(-16, 0, -4, -14, 1, -2, GREEN, RED, RED);
present(-15, 2, -4, -14, 3, -3, YELLOW, PURPLE, null);
present(9, 0, -10, 11, 1, -8, ORANGE, WHITE, WHITE);
present(12, 0, -8, 13, 1, -7, CYAN, RED, null);
present(7, 0, 6, 8, 1, 7, PINK, WHITE, null);

// ===== Candy canes =====
cane(-13, -7, 5);
cane(13, -3, 6);

// ===== Lamppost with lantern (behind-right) =====
cube(11, 0, 6, 11, 5, 6, BLACK);
cube(10, 6, 5, 12, 6, 7, BLACK);
cube(10, 7, 5, 12, 8, 7, GLASS);
block(11, 7, 6, GLOWSTONE); block(11, 8, 6, GLOWSTONE);
cube(10, 9, 5, 12, 9, 7, BLACK);
block(11, 10, 6, BLACK);
block(11, 4, 5, RED); block(10, 4, 5, LEAVES); block(12, 4, 5, LEAVES); block(11, 3, 5, LEAVES); block(11, 5, 5, LEAVES);