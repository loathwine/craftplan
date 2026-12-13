// xmas-santa-chimney-sonnet55 — prompt:
// Santa Claus climbing down a chimney...

const R = 20; // chimney rim height

// ---------- clear site (trees) ----------
cube(-20, 0, -10, 22, 9, 16, AIR);

// ---------- snowy ground ----------
cube(-22, -1, -9, 22, -1, -1, SNOW);
cube(-8, -1, -9, -6, -1, -3, COBBLE);          // path
cube(-9, 0, -2, -5, 0, -1, COBBLE);            // stoop
cube(-12, 0, -1, 12, 0, -1, SNOW);             // snow bank at wall foot
cube(-12, 0, -2, -10, 0, -2, SNOW);
cube(6, 0, -2, 12, 0, -2, SNOW);

// ---------- house walls ----------
const HX = 12, HZ = 12;
cube(-HX, 0, 0, HX, 0, 0, COBBLE);
cube(-HX, 1, 0, HX, 7, 0, PLANKS);
cube(-HX, 0, HZ, HX, 0, HZ, COBBLE);
cube(-HX, 1, HZ, HX, 7, HZ, PLANKS);
for (const sx of [-HX, HX]) {
  cube(sx, 0, 0, sx, 0, HZ, COBBLE);
  cube(sx, 1, 0, sx, 7, HZ, PLANKS);
}
// gables
for (let z = 0; z <= 12; z++) {
  const u = z + 1;
  const h = 8 + Math.min(u, 14 - u);
  if (h - 2 >= 8) {
    cube(-HX, 8, z, -HX, h - 2, z, PLANKS);
    cube(HX, 8, z, HX, h - 2, z, PLANKS);
  }
}
// windows
function windowAt(cx) {
  cube(cx - 1, 3, 0, cx + 1, 5, 0, GLASS);
  cube(cx - 1, 3, 1, cx + 1, 5, 1, GLOWSTONE);
  cube(cx, 3, 0, cx, 5, 0, OAK_LOG);
  cube(cx - 1, 4, 0, cx + 1, 4, 0, OAK_LOG);
  cube(cx - 2, 2, -1, cx + 2, 2, -1, OAK_LOG);       // sill
  cube(cx - 2, 3, -1, cx - 2, 5, -1, GREEN);         // shutters
  cube(cx + 2, 3, -1, cx + 2, 5, -1, GREEN);
  cube(cx - 1, 6, -1, cx + 1, 6, -1, SNOW);          // snow on lintel
  block(cx - 1, 3, -1, RED); block(cx + 1, 3, -1, LIME); block(cx, 3, -1, RED); // flower box
}
windowAt(-1); windowAt(4); windowAt(9);
// side windows (east/west)
for (const sx of [-HX, HX]) {
  for (const zz of [4, 8]) {
    cube(sx, 3, zz - 1, sx, 5, zz + 1, GLASS);
    cube(sx, 4, zz, sx, 4, zz, OAK_LOG);
  }
}
// corner posts + beam
for (const [px, pz] of [[-HX, 0], [HX, 0], [-HX, HZ], [HX, HZ]]) cube(px, 0, pz, px, 8, pz, OAK_LOG);
cube(-HX, 7, 0, HX, 7, 0, OAK_LOG);
// door
cube(-8, 1, 0, -6, 4, 0, BROWN);
cube(-9, 1, 0, -9, 5, 0, OAK_LOG);
cube(-5, 1, 0, -5, 5, 0, OAK_LOG);
cube(-9, 5, 0, -5, 5, 0, OAK_LOG);
block(-6, 2, -1, GOLD);
block(-8, 3, -1, GREEN); block(-7, 4, -1, RED); block(-6, 3, -1, GREEN); block(-7, 2, -1, GREEN);
cube(-9, 6, 0, -5, 6, -1, SNOW);

// ---------- roof ----------
for (let z = -1; z <= 13; z++) {
  const u = z + 1;
  const h = 8 + Math.min(u, 14 - u);
  cube(-13, h, z, 13, h, z, SNOW);
  cube(-13, h - 1, z, 13, h - 1, z, BROWN);
}
// fairy lights + icicles along eave
const lc = [RED, YELLOW, LIME, LIGHT_BLUE];
for (let x = -12, i = 0; x <= 12; x += 2, i++) block(x, 7, -1, lc[i % 4]);
for (let x = -11; x <= 11; x += 2) {
  block(x, 6, -1, ICE);
  if (x % 4 === 1 || x % 4 === -3) block(x, 5, -1, ICE);
}

// ---------- chimney ----------
for (let y = 8; y <= R; y++) {
  for (let x = -4; x <= 4; x++) {
    for (let z = 1; z <= 7; z++) {
      if (x === -4 || x === 4 || z === 1 || z === 7) {
        let b = ((x * 2 + z + y) % 4 === 0 && y % 2 === 0) ? COBBLE : BRICK;
        if (y === R) b = COBBLE;
        block(x, y, z, b);
      }
    }
  }
}
// carve flue
cube(-3, 10, 2, 3, R + 1, 6, AIR);
// sooty interior
cube(-3, 9, 2, 3, 9, 6, BLACK);
cube(-3, 10, 6, 3, R, 6, BLACK);
cube(-3, 10, 2, -3, R, 6, BLACK);
cube(3, 10, 2, 3, R, 6, BLACK);
// front notch so we see Santa
cube(-2, 10, 1, 2, R, 1, AIR);
cube(1, 10, 1, 2, 11, 1, BRICK);                 // foothold ledge
// snow on rim
cube(-4, R + 1, 7, 4, R + 1, 7, SNOW);
cube(-4, R + 1, 3, -4, R + 1, 6, SNOW);
cube(4, R + 1, 3, 4, R + 1, 6, SNOW);
cube(-4, R + 1, 1, -4, R + 1, 1, SNOW);

// ---------- sack on the roof (east) ----------
sphere(9, 17, 4, 4, BROWN);
cylinder(9, 21, 4, 2, 3, BROWN);
hollowCylinder(9, 22, 4, 2, 1, RED);
hollowCylinder(9, 24, 4, 3, 1, BROWN);
cube(7, 24, 3, 9, 26, 5, RED);
cube(8, 24, 3, 8, 26, 5, GOLD);
cube(7, 26, 4, 9, 26, 4, GOLD);
block(8, 27, 4, GOLD);
cube(10, 24, 4, 11, 25, 5, BLUE);
cube(10, 24, 4, 10, 25, 5, YELLOW);
cube(9, 27, 3, 10, 28, 4, GREEN);
block(9, 29, 3, RED);
block(11, 26, 3, LIGHT_BLUE); block(11, 27, 3, LIGHT_BLUE);

// ---------- SANTA (climbing down the flue) ----------
// left leg (planted), boot
cube(-2, 12, 3, -1, 15, 5, RED);
cube(-2, 12, 3, -1, 12, 5, WHITE);
cube(-2, 10, 2, -1, 11, 4, BLACK);
// right leg (bent, braced on ledge)
cube(1, 15, 3, 2, 15, 5, RED);
cube(1, 14, 2, 2, 15, 3, RED);
cube(1, 14, 2, 2, 14, 3, WHITE);
cube(1, 12, 1, 2, 13, 3, BLACK);
// hem, belt, buckle
cube(-3, 16, 3, 3, 16, 5, WHITE);
cube(-3, 17, 3, 3, 17, 5, BLACK);
cube(-1, 17, 2, 1, 17, 2, GOLD);
block(0, 17, 2, BLACK);
// coat
cube(-3, 18, 3, 3, 21, 5, RED);
cube(-2, 18, 2, 2, 20, 2, RED);
cube(-3, 22, 3, 3, 22, 5, RED);
cube(0, 18, 2, 0, 22, 2, WHITE);
block(0, 19, 2, BLACK); block(0, 21, 2, BLACK);
// left arm gripping the rim
cube(-4, 22, 3, -4, 22, 5, RED);
cube(-4, 21, 2, -4, 21, 4, RED);
block(-4, 21, 2, WHITE);
cube(-4, 21, 1, -3, 21, 1, WHITE);
// right arm waving
cube(4, 22, 3, 5, 23, 4, RED);
cube(5, 24, 3, 5, 25, 4, RED);
cube(5, 26, 3, 5, 26, 4, WHITE);
cube(5, 27, 3, 6, 27, 4, WHITE);
// head
cube(-2, 23, 3, 2, 29, 5, PINK);
cube(-3, 24, 3, -3, 29, 5, WHITE);
cube(3, 24, 3, 3, 29, 5, WHITE);
cube(-3, 23, 6, 3, 29, 6, WHITE);
// beard & moustache
cube(-2, 23, 2, 2, 25, 3, WHITE);
cube(-1, 22, 2, 1, 22, 2, WHITE);
cube(-2, 26, 2, 2, 26, 2, WHITE);
block(0, 27, 2, RED);
block(-1, 28, 3, BLACK); block(1, 28, 3, BLACK);
cube(-2, 29, 3, -1, 29, 3, WHITE);
cube(1, 29, 3, 2, 29, 3, WHITE);
// hat
cube(-3, 30, 2, 3, 30, 6, WHITE);
cube(-2, 31, 3, 2, 31, 5, RED);
cube(-1, 32, 3, 3, 32, 5, RED);
cube(1, 33, 3, 5, 33, 4, RED);
cube(5, 31, 3, 5, 32, 4, RED);
cube(5, 29, 3, 6, 30, 4, WHITE);

// ---------- sleigh ----------
line(2, 0, -7, 9, 0, -7, GOLD);
line(2, 0, -4, 9, 0, -4, GOLD);
block(10, 1, -7, GOLD); block(10, 1, -4, GOLD);
block(10, 2, -7, GOLD); block(10, 2, -4, GOLD);
cube(3, 1, -7, 9, 1, -4, RED);
cube(3, 2, -7, 9, 3, -7, RED);
cube(3, 2, -4, 9, 3, -4, RED);
cube(2, 2, -7, 3, 5, -4, RED);
cube(9, 2, -7, 9, 3, -4, RED);
line(3, 4, -7, 9, 4, -7, GOLD);
line(3, 4, -4, 9, 4, -4, GOLD);
cube(5, 2, -6, 6, 4, -5, GREEN);
cube(5, 2, -6, 6, 2, -5, GREEN);
cube(5, 4, -6, 6, 4, -5, GOLD);
cube(7, 2, -6, 8, 3, -5, BLUE);
block(7, 4, -5, YELLOW);
// harness
line(10, 2, -6, 12, 3, -6, GOLD);

// ---------- reindeer ----------
cube(12, 3, -6, 15, 5, -5, BROWN);
for (const lx of [12, 15]) for (const lz of [-6, -5]) cube(lx, 0, lz, lx, 2, lz, BROWN);
cube(15, 5, -6, 16, 7, -5, BROWN);
cube(16, 6, -6, 17, 7, -5, BROWN);
block(18, 6, -6, RED); block(18, 6, -5, RED);
block(17, 7, -6, BLACK);
line(16, 8, -6, 15, 11, -7, OAK_LOG);
line(16, 8, -5, 15, 11, -4, OAK_LOG);
block(14, 10, -7, OAK_LOG); block(14, 10, -4, OAK_LOG);
block(11, 5, -6, WHITE);
cube(15, 5, -6, 15, 5, -5, RED);

// ---------- christmas tree ----------
const tx = -18, tz = -5;
cube(tx, 0, tz, tx, 2, tz, OAK_LOG);
const rad = [4, 3, 3, 2, 2, 1];
const oc = [RED, YELLOW, LIGHT_BLUE, MAGENTA, ORANGE];
let topY = 0;
for (let i = 0; i < rad.length; i++) {
  const y = 1 + i * 2, r = rad[i];
  disk(tx, y, tz, r, LEAVES);
  if (r - 1 >= 1) disk(tx, y + 1, tz, r - 1, LEAVES);
  else block(tx, y + 1, tz, LEAVES);
  for (let k = 0; k < 4; k++) {
    const a = k * 1.7 + i * 0.9;
    block(tx + Math.round(r * Math.cos(a)), y, tz + Math.round(r * Math.sin(a)), oc[(i + k) % 5]);
  }
  topY = y + 1;
}
sphere(tx, topY + 2, tz, 1, GOLD);
block(tx, topY + 3, tz, GLOWSTONE);

// ---------- snowman ----------
sphere(-11, 1, -6, 2, SNOW);
sphere(-11, 4, -6, 1, SNOW);
sphere(-11, 6, -6, 1, SNOW);
block(-11, 6, -8, ORANGE);
block(-12, 7, -7, BLACK); block(-10, 7, -7, BLACK);
block(-11, 4, -7, BLACK); block(-11, 3, -7, BLACK);
cube(-12, 8, -7, -10, 8, -5, BLACK);
cube(-12, 9, -7, -10, 9, -5, RED);
cube(-11, 10, -6, -11, 10, -6, BLACK);
cube(-12, 10, -7, -10, 10, -5, BLACK);
line(-13, 4, -6, -14, 6, -6, OAK_LOG);
line(-9, 4, -6, -8, 6, -6, OAK_LOG);

// ---------- lamp post & gifts ----------
cube(-4, 0, -3, -4, 3, -3, OAK_LOG);
block(-4, 4, -3, GLOWSTONE);
block(-4, 5, -3, BLACK);
cube(-3, 0, -5, -2, 1, -4, RED);
block(-3, 2, -5, GOLD);
cube(-1, 0, -5, 0, 0, -4, GREEN);
cube(0, 0, -3, 1, 1, -2, PURPLE);

// ---------- a few stars ----------
for (const [sx, sy, sz] of [[-16, 32, 8], [-8, 31, 12], [12, 33, 10], [18, 30, 4], [-19, 28, 0], [20, 33, -4]]) block(sx, sy, sz, GLOWSTONE);