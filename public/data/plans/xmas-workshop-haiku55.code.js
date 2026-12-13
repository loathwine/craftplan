// xmas-workshop-haiku55 — prompt:
// Santa's workshop at the North Pole...

// Santa's Workshop at the North Pole
// helpers
function faceDisk(cx, cy, z, r, id) {
  for (let x = cx - r; x <= cx + r; x++)
    for (let y = cy - r; y <= cy + r; y++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) block(x, y, z, id);
}
function faceRing(cx, cy, z, r, t, id) {
  for (let x = cx - r; x <= cx + r; x++)
    for (let y = cy - r; y <= cy + r; y++) {
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      if (d <= r * r && d > (r - t) * (r - t)) block(x, y, z, id);
    }
}
function pine(x, z) {
  for (let y = 0; y <= 2; y++) block(x, y, z, OAK_LOG);
  disk(x, 3, z, 2, GREEN);
  disk(x, 4, z, 2, GREEN);
  disk(x, 5, z, 1, SNOW);
  block(x, 6, z, GREEN);
  block(x, 7, z, SNOW);
}
function hill(cx, cz, R) {
  for (let i = 0; i <= R; i++) {
    const y = -2 + i;
    disk(cx, y, cz, R - i, y >= 2 ? SNOW : STONE);
  }
}

// ground pad: stone base, snow top, terrain above cleared
cube(-13, -2, -8, 11, -2, 7, STONE);
cube(-13, -1, -8, 11, -1, 7, SNOW);
cube(-13, 0, -8, 11, 24, 7, AIR);

// background hills
hill(0, 14, 7);
hill(-17, 12, 5);

// frozen pond and pines
cube(-12, -1, 1, -9, -1, 4, ICE);
pine(10, 6);
pine(-11, 6);

// Christmas tree, front-left
const TX = -11, TZ = -5;
for (let y = 0; y <= 2; y++) block(TX, y, TZ, OAK_LOG);
disk(TX, 3, TZ, 3, GREEN);
disk(TX, 4, TZ, 3, GREEN);
disk(TX, 5, TZ, 2, GREEN);
disk(TX, 6, TZ, 2, GREEN);
disk(TX, 7, TZ, 1, GREEN);
disk(TX, 8, TZ, 1, GREEN);
block(TX, 9, TZ, GREEN);
block(TX, 10, TZ, GOLD);
block(TX + 2, 4, TZ + 1, RED);
block(TX - 2, 4, TZ - 1, YELLOW);
block(TX + 1, 6, TZ - 1, BLUE);
block(TX - 1, 6, TZ + 1, PINK);
block(TX - 1, 4, TZ - 2, GLOWSTONE);
block(TX + 1, 6, TZ + 1, GLOWSTONE);
block(TX, 8, TZ - 1, RED);

// workshop hall
cube(-8, 0, -3, 6, 0, 5, PLANKS);      // floor
cube(-8, 0, -3, 6, 6, -3, RED);        // north wall
cube(-8, 0, 5, 6, 6, 5, RED);          // south wall
cube(-8, 0, -2, -8, 6, 4, RED);        // west wall
cube(6, 0, -2, 6, 6, 4, RED);          // east wall
cube(-8, 6, -3, 6, 6, -3, WHITE);      // trim course
cube(-8, 6, 5, 6, 6, 5, WHITE);
cube(-6, 2, -3, -5, 3, -3, GLASS);     // windows
cube(3, 2, -3, 4, 3, -3, GLASS);
cube(-8, 2, 0, -8, 3, 1, GLASS);
cube(6, 2, 0, 6, 3, 1, GLASS);
cube(-4, 2, 5, -3, 3, 5, GLASS);
cube(2, 2, 5, 3, 3, 5, GLASS);
cube(-1, 0, -3, 1, 2, -3, AIR);        // doorway
cube(-1, 3, -3, 1, 3, -3, WHITE);      // lintel

// interior seen through the windows
cube(-6, 1, 2, -4, 1, 2, PLANKS);      // workbench
block(-5, 2, 2, RED);
block(-4, 2, 2, GREEN);
cube(3, 1, 4, 5, 1, 4, PLANKS);        // toy shelf
block(3, 2, 4, RED);
block(4, 2, 4, BLUE);
block(5, 2, 4, YELLOW);
block(-5, 5, 0, GLOWSTONE);            // lamps
block(0, 5, 0, GLOWSTONE);
block(4, 5, 1, GLOWSTONE);

// stepped green roof with snow on each step edge
for (let k = 0; k <= 4; k++) {
  cube(-9, 7 + k, -3 + k, 7, 7 + k, 5 - k, GREEN);
  cube(-9, 8 + k, -3 + k, 7, 8 + k, -3 + k, SNOW);
  cube(-9, 8 + k, 5 - k, 7, 8 + k, 5 - k, SNOW);
}

// chimney with steam
cube(3, 7, 2, 4, 14, 3, BRICK);
block(3, 15, 2, STEAM);
block(4, 15, 3, STEAM);

// clock tower, north-east corner
cube(8, 0, -6, 10, 15, -4, BRICK);
cube(8, 3, -6, 10, 3, -4, WHITE);
cube(8, 12, -6, 10, 12, -4, WHITE);
cube(7, 16, -7, 11, 16, -3, COPPER);
cube(8, 17, -6, 10, 17, -4, COPPER);
cube(9, 18, -5, 9, 20, -5, GOLD);
block(9, 21, -5, GOLD);
faceDisk(9, 11, -7, 2, WHITE);
faceRing(9, 11, -7, 3, 1, GOLD);
line(9, 11, -7, 9, 13, -7, BLACK);
line(9, 11, -7, 11, 11, -7, BLACK);

// candy-cane arch at the door
for (let y = 0; y <= 6; y++) {
  const c = y % 2 ? RED : WHITE;
  block(-2, y, -4, c);
  block(2, y, -4, c);
}
for (let x = -2; x <= 2; x++) block(x, 7, -4, (x + 2) % 2 ? WHITE : RED);

// gift stacks
cube(2, 0, -6, 3, 1, -5, RED);
cube(2, 2, -5, 3, 2, -5, GOLD);
cube(4, 0, -7, 5, 1, -6, BLUE);
block(4, 2, -6, GOLD);
cube(0, 0, -6, 1, 0, -5, GREEN);
block(0, 1, -6, GOLD);

// sleigh, east side
line(7, 0, 0, 10, 0, 0, GOLD);
line(7, 0, 2, 10, 0, 2, GOLD);
cube(7, 1, 0, 10, 1, 2, RED);
cube(7, 2, 0, 7, 3, 2, RED);
cube(8, 2, 0, 9, 2, 2, GOLD);

// snowman, front-left
sphere(-6, 2, -6, 2, SNOW);
sphere(-6, 6, -6, 2, SNOW);
sphere(-6, 9, -6, 2, SNOW);
block(-6, 9, -7, ORANGE);
block(-7, 10, -7, BLACK);
block(-5, 10, -7, BLACK);
cube(-7, 11, -7, -5, 11, -5, BLACK);
cube(-6, 12, -6, -6, 13, -6, BLACK);
line(-8, 6, -6, -9, 7, -6, OAK_LOG);
line(-4, 6, -6, -3, 7, -6, OAK_LOG);