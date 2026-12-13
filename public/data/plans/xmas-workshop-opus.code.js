// xmas-workshop-opus — prompt:
// Santa's workshop at the North Pole...

function h(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 1274126177) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// ================= SITE: clear the trees in the plaza =================
cube(-21, 0, -22, 21, 11, 13, AIR);

// ================= MAIN WORKSHOP =================
const X1 = -9, X2 = 9, Z1 = -2, Z2 = 8;
// cobblestone foundation ring
hollowCube(X1, -1, Z1, X2, 0, Z2, COBBLE);
cube(X1 + 1, -1, Z1 + 1, X2 - 1, 0, Z2 - 1, AIR);
// red walls
hollowCube(X1, 1, Z1, X2, 7, Z2, RED);
cube(X1 + 1, 1, Z1 + 1, X2 - 1, 7, Z2 - 1, AIR);
// white beam band
for (let x = X1; x <= X2; x++) { block(x, 6, Z1, WHITE); block(x, 6, Z2, WHITE); }
for (let z = Z1; z <= Z2; z++) { block(X1, 6, z, WHITE); block(X2, 6, z, WHITE); }
// timber posts
for (const x of [X1, -4, 4, X2]) { cube(x, 1, Z1, x, 7, Z1, OAK_LOG); cube(x, 1, Z2, x, 7, Z2, OAK_LOG); }
cube(X1, 1, 3, X1, 7, 3, OAK_LOG); cube(X2, 1, 3, X2, 7, 3, OAK_LOG);

// glowing front windows with flower boxes
function windowNS(x, z, dz) {
  cube(x - 1, 1, z, x + 2, 5, z, WHITE);
  cube(x, 2, z, x + 1, 4, z, GLASS);
  cube(x, 2, z + dz, x + 1, 4, z + dz, YELLOW);
  block(x, 3, z + dz, GLOWSTONE);
  line(x, 3, z, x + 1, 3, z, WHITE);
  cube(x - 1, 1, z - dz, x + 2, 1, z - dz, BROWN);
  cube(x - 1, 2, z - dz, x + 2, 2, z - dz, SNOW);
  block(x, 2, z - dz, RED); block(x + 1, 2, z - dz, GREEN);
}
windowNS(-7, Z1, 1);
windowNS(6, Z1, 1);
function windowEW(x, z, dx) {
  cube(x, 1, z - 1, x, 5, z + 2, WHITE);
  cube(x, 2, z, x, 4, z + 1, GLASS);
  cube(x + dx, 2, z, x + dx, 4, z + 1, YELLOW);
  block(x + dx, 3, z, GLOWSTONE);
  line(x, 3, z, x, 3, z + 1, WHITE);
}
windowEW(X2, 0, -1); windowEW(X2, 5, -1);
windowEW(X1, 0, 1); windowEW(X1, 5, 1);

// front door
cube(-2, 0, Z1, 2, 4, Z1, WHITE);
cube(-1, 0, Z1, 1, 3, Z1, BROWN);
line(0, 0, Z1, 0, 3, Z1, OAK_LOG);
block(-1, 2, Z1 - 1, GOLD); block(1, 2, Z1 - 1, GOLD);
block(0, 4, Z1 - 1, GOLD);

// main snowy gable roof, ridge along X at z=3, y=13
for (let i = 0; i <= 6; i++) {
  for (let x = X1 - 1; x <= X2 + 1; x++) {
    block(x, 7 + i, Z1 - 1 + i, SNOW);
    block(x, 7 + i, Z2 + 1 - i, SNOW);
  }
}
for (let x = X1 - 1; x <= X2 + 1; x++) { block(x, 6, Z1 - 1, RED); block(x, 6, Z2 + 1, RED); }
// gable ends with round attic windows
for (const gx of [X1, X2]) {
  for (let y = 8; y <= 12; y++) for (let z = y - 9; z <= 15 - y; z++) block(gx, y, z, PLANKS);
  const o = gx < 0 ? -1 : 1;
  for (const [dz, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) block(gx + o, 9 + dy, 3 + dz, WHITE);
  block(gx + o, 9, 3, GLOWSTONE);
}

// cross gable over the entrance
for (let y = 7; y <= 12; y++) {
  const w = 12 - y;
  for (let z = -4; z <= y - 10; z++) { block(-w, y, z, SNOW); block(w, y, z, SNOW); }
}
for (let y = 7; y <= 11; y++) for (let x = -(11 - y); x <= 11 - y; x++) block(x, y, -3, RED);
line(-4, 7, -3, 0, 11, -3, OAK_LOG); line(4, 7, -3, 0, 11, -3, OAK_LOG);
line(-4, 7, -3, 4, 7, -3, OAK_LOG);
// wreath with berries
for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
  if (dx === 0 && dy === 0) continue;
  block(dx, 9 + dy, -4, (dx !== 0 && dx === -dy) ? RED : GREEN);
}
block(0, 9, -4, GOLD);

// porch canopy on candy-cane posts
cube(-3, 5, -5, 3, 5, -3, RED);
cube(-3, 6, -5, 3, 6, -4, SNOW);
line(-3, 5, -6, 3, 5, -6, WHITE);
for (const px of [-3, 3]) for (let y = 0; y <= 4; y++) block(px, y, -5, ((y + (px > 0 ? 1 : 0)) % 2) ? RED : WHITE);
cube(-3, -1, -5, 3, -1, -3, PLANKS);
block(-2, 4, -5, GLOWSTONE); block(2, 4, -5, GLOWSTONE);

// icicles
for (let x = X1 - 1; x <= X2 + 1; x++) {
  if (Math.abs(x) <= 5) continue;
  const r = h(x, 1, 9);
  if (r < 0.55) block(x, 5, Z1 - 1, ICE);
  if (r < 0.22) block(x, 4, Z1 - 1, ICE);
}
for (let x = -3; x <= 3; x++) if (h(x, 2, 5) < 0.5) block(x, 4, -6, ICE);

// chimneys puffing steam
function chimney(x, z, y0, y1) {
  cube(x, y0, z, x + 1, y1, z + 1, BRICK);
  cube(x - 1, y1 + 1, z - 1, x + 2, y1 + 1, z + 2, COBBLE);
  block(x, y1 + 1, z, AIR); block(x + 1, y1 + 1, z + 1, AIR);
  block(x, y1 + 2, z, STEAM); block(x + 1, y1 + 2, z + 1, STEAM);
}
chimney(5, 5, 9, 16);
chimney(-7, 0, 8, 14);

// bell cupola on the ridge
cube(-2, 13, 2, 2, 14, 4, RED);
line(-2, 14, 2, 2, 14, 2, WHITE);
for (const cx of [-2, 2]) for (const cz of [2, 4]) cube(cx, 15, cz, cx, 17, cz, WHITE);
block(0, 17, 3, GOLD); cube(-1, 16, 3, 1, 16, 3, GOLD); block(0, 15, 3, GOLD);
cube(-3, 18, 1, 3, 18, 5, SNOW);
cube(-2, 19, 2, 2, 19, 4, RED);
cube(-1, 20, 3, 1, 20, 3, SNOW); block(0, 20, 2, SNOW); block(0, 20, 4, SNOW);
block(0, 21, 3, SNOW);
line(0, 22, 3, 0, 24, 3, GOLD);
block(-1, 24, 3, GOLD); block(1, 24, 3, GOLD); block(0, 25, 3, GOLD);
block(0, 24, 2, GLOWSTONE);

// ================= SANTA =================
function gift(x, y, z, w, hgt, d, col, rib) {
  cube(x, y, z, x + w - 1, y + hgt - 1, z + d - 1, col);
  const mx = x + Math.floor((w - 1) / 2), mz = z + Math.floor((d - 1) / 2);
  line(mx, y, z, mx, y + hgt - 1, z, rib);
  line(mx, y + hgt - 1, z, mx, y + hgt - 1, z + d - 1, rib);
  line(x, y + hgt - 1, mz, x + w - 1, y + hgt - 1, mz, rib);
  if (w >= 2 || d >= 2) block(mx, y + hgt, mz, rib);
}
function santa(x, z) {
  cube(x + 1, 0, z, x + 1, 0, z + 2, BLACK); cube(x + 3, 0, z, x + 3, 0, z + 2, BLACK);
  cube(x + 1, 1, z + 1, x + 1, 2, z + 2, RED); cube(x + 3, 1, z + 1, x + 3, 2, z + 2, RED);
  cube(x, 3, z, x + 4, 7, z + 3, RED);
  cube(x, 3, z - 1, x + 4, 3, z + 3, WHITE);
  cube(x + 1, 4, z - 1, x + 3, 6, z - 1, RED);
  cube(x, 5, z - 1, x + 4, 5, z - 1, BLACK);
  cube(x, 5, z, x + 4, 5, z + 3, BLACK);
  // left arm down holding a present, right arm waving
  cube(x - 1, 5, z + 1, x - 1, 7, z + 2, RED); block(x - 1, 4, z + 1, WHITE); block(x - 1, 3, z + 1, BLACK);
  gift(x - 2, 1, z, 1, 2, 1, GREEN, GOLD);
  cube(x + 5, 6, z + 1, x + 5, 7, z + 2, RED); cube(x + 6, 8, z + 1, x + 6, 9, z + 1, RED);
  block(x + 6, 10, z + 1, WHITE); block(x + 6, 11, z + 1, BLACK);
  // head + beard
  cube(x + 1, 8, z, x + 3, 10, z + 2, SAND);
  cube(x + 1, 6, z - 1, x + 3, 8, z - 1, WHITE);
  cube(x + 1, 6, z - 2, x + 3, 7, z - 2, WHITE);
  block(x + 2, 5, z - 2, BLACK); block(x + 2, 5, z - 3, GOLD);
  cube(x, 8, z, x, 9, z + 1, WHITE); cube(x + 4, 8, z, x + 4, 9, z + 1, WHITE);
  line(x, 9, z - 1, x + 4, 9, z - 1, WHITE);
  block(x + 2, 9, z - 2, PINK);
  block(x + 1, 10, z - 1, BLACK); block(x + 3, 10, z - 1, BLACK);
  block(x + 2, 10, z - 1, SAND);
  // hat
  cube(x, 11, z - 1, x + 4, 11, z + 3, WHITE);
  cube(x + 1, 12, z, x + 3, 12, z + 2, RED);
  cube(x + 2, 13, z + 1, x + 2, 13, z + 2, RED);
  block(x + 2, 13, z + 3, RED); block(x + 2, 12, z + 4, WHITE);
}
santa(-8, -10);

// ================= SLEIGH + REINDEER =================
const SX = 6;
line(SX, 0, -13, SX, 0, -5, GOLD); line(SX + 5, 0, -13, SX + 5, 0, -5, GOLD);
for (const rx of [SX, SX + 5]) {
  block(rx, 1, -14, GOLD); block(rx, 2, -14, GOLD); block(rx, 3, -13, GOLD);
  block(rx, 1, -4, GOLD);
  block(rx, 1, -11, GOLD); block(rx, 1, -7, GOLD);
}
cube(SX, 2, -12, SX + 5, 2, -5, RED);
cube(SX, 3, -12, SX, 4, -5, RED); cube(SX + 5, 3, -12, SX + 5, 4, -5, RED);
cube(SX + 1, 3, -13, SX + 4, 5, -13, RED); line(SX + 1, 6, -13, SX + 4, 6, -13, GOLD);
cube(SX + 1, 3, -5, SX + 4, 7, -5, RED); line(SX + 1, 8, -5, SX + 4, 8, -5, GOLD);
line(SX, 5, -12, SX, 5, -5, GOLD); line(SX + 5, 5, -12, SX + 5, 5, -5, GOLD);
cube(SX + 1, 3, -7, SX + 4, 3, -6, MAGENTA);
sphere(SX + 2.5, 5, -10, 1.8, BROWN);
line(SX + 2, 7, -10, SX + 2, 8, -10, GOLD);
gift(SX + 4, 3, -9, 1, 2, 1, BLUE, WHITE);
gift(SX + 4, 6, -11, 1, 1, 1, RED, GOLD);
gift(SX + 1, 5, -8, 1, 1, 1, GREEN, RED);

function reindeer(x, z, nose) {
  for (const lx of [x, x + 1]) for (const lz of [z + 2, z + 5]) cube(lx, 0, lz, lx, 1, lz, BROWN);
  cube(x, 2, z + 2, x + 1, 3, z + 5, BROWN);
  cube(x, 2, z + 3, x + 1, 2, z + 4, WHITE);
  block(x, 3, z + 6, WHITE);
  cube(x, 4, z + 1, x + 1, 5, z + 2, BROWN);
  cube(x, 4, z + 1, x + 1, 4, z + 1, RED);
  block(x, 3, z + 1, GOLD);
  cube(x, 6, z, x + 1, 7, z + 1, BROWN);
  cube(x, 6, z - 1, x + 1, 6, z - 1, BROWN);
  block(x, 7, z, BLACK); block(x + 1, 7, z, BLACK);
  block(x, 6, z - 2, nose); block(x + 1, 6, z - 2, nose);
  block(x, 8, z + 1, OAK_LOG); block(x - 1, 9, z + 1, OAK_LOG); block(x - 2, 10, z + 1, OAK_LOG); block(x - 1, 10, z + 2, OAK_LOG);
  block(x + 1, 8, z + 1, OAK_LOG); block(x + 2, 9, z + 1, OAK_LOG); block(x + 3, 10, z + 1, OAK_LOG); block(x + 2, 10, z + 2, OAK_LOG);
}
reindeer(SX, -20, NEON_RED);   // Rudolph
reindeer(SX + 4, -20, BLACK);
line(SX, 4, -19, SX, 3, -14, BROWN); line(SX + 5, 4, -19, SX + 5, 3, -14, BROWN);

// ================= CHRISTMAS TREE (west) =================
const TX = -16, TZ = -6;
cube(TX, 0, TZ, TX, 2, TZ, OAK_LOG);
const ornaments = [RED, GOLD, BLUE, RED, GOLD, MAGENTA, LIGHT_BLUE, RED];
for (let y = 2; y <= 19; y++) {
  const t = (y - 2) / 17;
  const tier = ((y - 2) % 5) / 4;
  const r = Math.max(0.6, 5.6 * (1 - t) * (1 - 0.32 * tier) + 0.4);
  const R = Math.ceil(r);
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d > r || (d < r - 1.4 && r > 2)) continue;
    const x = TX + dx, z = TZ + dz;
    if (x < -21) continue;
    const n = h(x, y, z);
    let b = n < 0.35 ? LEAVES : GREEN;
    if (d > r - 1 && tier === 0 && n < 0.5) b = SNOW;
    else if (d > r - 1.1 && n > 0.9) b = ornaments[Math.floor(h(z, x, y) * ornaments.length)];
    else if (d > r - 1.1 && n > 0.885) b = GLOWSTONE;
    block(x, y, z, b);
  }
}
block(TX, 20, TZ, GOLD); block(TX, 21, TZ, GLOWSTONE); block(TX, 22, TZ, GOLD);
block(TX - 1, 21, TZ, GOLD); block(TX + 1, 21, TZ, GOLD);

// presents under the tree and by the porch
gift(-19, 0, -13, 2, 2, 2, RED, GOLD);
gift(-16, 0, -13, 3, 2, 2, BLUE, WHITE);
gift(-13, 0, -12, 2, 1, 2, GREEN, RED);
gift(-14, 0, -15, 1, 1, 1, YELLOW, RED);
gift(-20, 0, -10, 1, 2, 1, MAGENTA, WHITE);
gift(4, 0, -5, 2, 2, 2, GREEN, RED);
gift(5, 2, -5, 1, 1, 1, RED, GOLD);
gift(-6, 0, -4, 2, 1, 2, PURPLE, GOLD);

// ================= ELVES =================
function elf(x, z, hat, carry) {
  block(x, 0, z, ((x + z) & 1) ? RED : WHITE);
  block(x, 0, z - 1, BROWN);
  block(x, 1, z, GREEN); block(x, 2, z, GREEN);
  block(x, 1, z - 1, GOLD);
  block(x - 1, 2, z, GREEN); block(x + 1, 2, z, GREEN);
  block(x, 3, z, SAND); block(x - 1, 3, z, SAND); block(x + 1, 3, z, SAND);
  block(x, 3, z - 1, SAND);
  block(x, 4, z, hat); block(x, 5, z + 1, hat); block(x, 5, z + 2, WHITE);
  if (carry) gift(x, 2, z - 2, 1, 1, 1, carry, GOLD);
}
elf(-5, -14, RED, BLUE);
elf(3, -9, GREEN, RED);
elf(14, -4, RED, PURPLE);
elf(-12, -17, RED, 0);
elf(17, -16, GREEN, LIME);

// ================= REINDEER STABLE (east) =================
const BX1 = 13, BX2 = 20, BZ1 = 0, BZ2 = 8;
function roofY(z) { return 10 + Math.floor((z - BZ1 + 2) / 4); }
cube(BX1, 0, BZ2, BX2, 11, BZ2, PLANKS);
for (let z = BZ1; z <= BZ2; z++) {
  cube(BX1, 0, z, BX1, roofY(z) - 1, z, PLANKS);
  cube(BX2, 0, z, BX2, roofY(z) - 1, z, PLANKS);
}
cube(BX1, 0, BZ1, BX1, 9, BZ1, OAK_LOG); cube(BX2, 0, BZ1, BX2, 9, BZ1, OAK_LOG);
line(BX1, 9, BZ1, BX2, 9, BZ1, OAK_LOG);
cube(BX1, 3, BZ1 + 3, BX1, 4, BZ1 + 4, AIR);           // side window
for (let z = BZ1 - 2; z <= BZ2 + 1; z++) for (let x = BX1 - 1; x <= BX2 + 1; x++) block(x, roofY(z), z, SNOW);
for (let x = BX1 - 1; x <= BX2 + 1; x++) if (h(x, 3, 3) < 0.45) block(x, 9, BZ1 - 2, ICE);
gift(14, 0, 5, 2, 2, 2, YELLOW, BROWN);
cube(18, 0, 6, 19, 1, 7, YELLOW);
block(14, 7, 2, GLOWSTONE);
reindeer(16, 1, BLACK);

// ================= NORTH POLE marker =================
for (let y = 0; y <= 10; y++) cube(18, y, -14, 19, y, -13, (y % 2) ? RED : WHITE);
sphere(18.5, 12, -13.5, 1.6, GOLD);
cube(14, 7, -14, 17, 8, -14, PLANKS);
block(13, 7, -14, PLANKS);
line(14, 9, -14, 17, 9, -14, SNOW);

// ================= LAMP POSTS =================
for (const [lx, lz] of [[3, -13], [-3, -17], [3, -21], [-3, -22]]) {
  cube(lx, 0, lz, lx, 3, lz, IRON);
  block(lx, 4, lz, GLOWSTONE);
  block(lx, 5, lz, BLACK);
  block(lx, 6, lz, SNOW);
}

// ================= SNOWMAN =================
sphere(-18, 1, -19, 1.5, SNOW);
sphere(-18, 3, -19, 1.1, SNOW);
block(-18, 4, -19, SNOW); block(-18, 5, -19, SNOW);
block(-18, 4, -20, ORANGE); block(-19, 5, -20, BLACK); block(-17, 5, -20, BLACK);
cube(-19, 6, -20, -17, 6, -18, BLACK); block(-18, 7, -19, BLACK);
block(-18, 3, -21, RED); block(-19, 3, -20, RED);

// ================= COBBLE PATH =================
cube(-1, -1, -22, 1, -1, -6, COBBLE);
for (let z = -22; z <= -7; z += 3) { block(-2, -1, z, GRAY); block(2, -1, z + 1, GRAY); }

// ================= SNOW GROUND (last: front first, back edge ragged) =================
for (let z = -22; z <= 12; z++) {
  for (let x = -21; x <= 21; x++) {
    if (x >= X1 && x <= X2 && z >= Z1 && z <= Z2) continue;          // workshop
    if (x >= -2 && x <= 2 && z <= -6) continue;                      // path
    if (x >= -3 && x <= 3 && z >= -5 && z <= -3) continue;           // porch
    const edge = Math.max(Math.abs(x) - 18, z - 9, 0);
    if (edge > 0 && h(x, 7, z) < edge * 0.3) continue;
    block(x, -1, z, SNOW);
  }
}