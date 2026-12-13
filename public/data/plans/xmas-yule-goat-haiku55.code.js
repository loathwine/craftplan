// xmas-yule-goat-haiku55 — prompt:
// a giant straw Yule goat...

// Giant straw Yule goat (julbock) with snow, on a plank stage beside a Christmas tree and gifts.

function hsh(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);
  return ((n >>> 0) % 1000) / 1000;
}
function ell(cx, cy, cz, rx, ry, rz, fn) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d <= 1) fn(x, y, z, d);
      }
}
function inBody(x, y, z) {
  return (x / 5) ** 2 + ((y - 12) / 4.5) ** 2 + ((z - 1) / 7.5) ** 2 <= 1;
}
function straw(x, y, z) {
  return hsh(x, y, z) < 0.22 ? PLANKS : YELLOW;
}
function bale(x0, y0, z0, x1, y1, z1) {
  for (let x = x0; x <= x1; x++)
    for (let y = y0; y <= y1; y++)
      for (let z = z0; z <= z1; z++)
        block(x, y, z, (x === x0 || x === x1 || z === z0) ? BROWN : straw(x, y, z));
}

// 1. Clear the footprint of trees and scrub
cube(-16, 0, -10, 14, 22, 12, AIR);

// 2. Stage: dirt plinth, cobble rim, plank deck with a little snow
cube(-8, -1, -8, 8, -1, 10, DIRT);
cube(-8, 0, -8, 8, 0, 10, COBBLE);
cube(-7, 0, -7, 7, 0, 9, PLANKS);
for (let x = -7; x <= 7; x++)
  for (let z = -7; z <= 9; z++)
    if (hsh(x, 9, z) < 0.05) block(x, 1, z, SNOW);

// 3. Lantern posts with glowstone tops
function post(x, z) {
  line(x, 0, z, x, 4, z, OAK_LOG);
  block(x, 5, z, GLOWSTONE);
}
post(-9, -9); post(9, -9); post(-9, 11); post(9, 11);

// 4. Sagging garlands (green with red berries) along front, sides and back
for (let x = -8; x <= 8; x++)
  block(x, 4 - Math.round(2 * (1 - (x / 9) ** 2)), -9, x % 3 === 0 ? RED : GREEN);
for (let z = -8; z <= 10; z++) {
  const sag = 4 - Math.round(2 * (1 - ((z - 1) / 9) ** 2));
  block(-9, sag, z, z % 3 === 0 ? RED : GREEN);
  block(9, sag, z, z % 3 === 0 ? RED : GREEN);
}
for (let x = -8; x <= 8; x++)
  block(x, 4 - Math.round(2 * (1 - (x / 9) ** 2)), 11, x % 3 === 0 ? RED : GREEN);

// 5. Gifts (foreground)
cube(-7, 1, 2, -5, 2, 4, RED);       cube(-6, 1, 2, -6, 2, 4, GOLD);  block(-6, 3, 3, GOLD);
cube(5, 1, -4, 7, 2, -2, BLUE);      cube(6, 1, -4, 6, 2, -2, GOLD);  block(6, 3, -3, GOLD);
cube(-7, 1, -7, -5, 1, -6, PINK);    block(-6, 2, -7, GOLD);

// 6. Christmas tree (background right): trunk, tiered disks, ornaments, star
const TX = 9, TZ = 6;
line(TX, 0, TZ, TX, 2, TZ, OAK_LOG);
for (let y = 3; y <= 12; y++) {
  const r = 4 * (1 - (y - 3) / 10);
  for (let x = TX - 4; x <= TX + 4; x++)
    for (let z = TZ - 4; z <= TZ + 4; z++)
      if ((x - TX) ** 2 + (z - TZ) ** 2 <= r * r + 0.5) {
        const hv = hsh(x, y, z);
        block(x, y, z, hv < 0.05 ? RED : hv < 0.09 ? GOLD : hv < 0.12 ? BLUE : hv < 0.4 ? LIME : GREEN);
      }
}
block(TX, 13, TZ, GOLD);

// 7. Hay bales and snowdrifts (background left)
bale(-15, 0, 4, -12, 1, 6);
bale(-14, 2, 4, -11, 3, 6);
ell(-12, 0, -2, 3, 1.2, 3, (x, y, z) => block(x, y, z, SNOW));
ell(12, 0, -6, 3, 1.2, 3, (x, y, z) => block(x, y, z, SNOW));

// 8. The giant straw goat. Front (head) faces north (-Z).
// Body: straw ellipsoid with orange-shaded underbelly
ell(0, 12, 1, 5, 4.5, 7.5, (x, y, z) => {
  block(x, y, z, y <= 9 && hsh(x, y, z) > 0.7 ? ORANGE : straw(x, y, z));
});
// Snow settled on the back
ell(0, 12, 1, 5, 4.5, 7.5, (x, y, z) => {
  if (y >= 13 && !inBody(x, y + 1, z) && hsh(x, y, z + 9) < 0.35) block(x, y + 1, z, SNOW);
});
// Four straw legs (3x3) with brown hooves and tie bands at y=4 and y=7
for (const [x0, z0] of [[-4, -5], [2, -5], [-4, 4], [2, 4]]) {
  for (let y = 1; y <= 9; y++)
    for (let x = x0; x <= x0 + 2; x++)
      for (let z = z0; z <= z0 + 2; z++) {
        const tie = y === 1 || y === 4 || y === 7;
        block(x, y, z, tie ? BROWN : straw(x, y, z));
      }
}
// Neck with a red ribbon ring at y=13
ell(0, 15, -5, 3.5, 4, 3, (x, y, z, d) => {
  block(x, y, z, y === 13 && d > 0.65 ? RED : straw(x, y, z));
});
// Head
ell(0, 19, -11, 3, 3, 3.5, (x, y, z) => block(x, y, z, straw(x, y, z)));
cube(-1, 17, -15, 1, 18, -14, PLANKS);      // muzzle
block(0, 18, -15, BLACK);                   // nose
block(-2, 20, -12, BLACK);                  // eyes
block(2, 20, -12, BLACK);
cube(-5, 19, -11, -4, 20, -10, PLANKS);     // ears
cube(4, 19, -11, 5, 20, -10, PLANKS);
line(-2, 21, -9, -3, 23, -9, BROWN);        // horns
line(-3, 23, -9, -4, 24, -8, BROWN);
line(2, 21, -9, 3, 23, -9, BROWN);
line(3, 23, -9, 4, 24, -8, BROWN);
cube(-1, 14, -14, 1, 16, -13, YELLOW);      // beard
block(0, 13, -14, PLANKS);                  // beard tuft
// Red bow tie on the neck with a gold bell
for (const [x, y] of [[-3, 13], [-4, 14], [-3, 15], [-2, 14], [-1, 13], [0, 14], [-1, 15]])
  block(x, y, -7, RED);
block(-2, 12, -7, GOLD);
// Straw tail curling up at the back
line(0, 12, 8, 0, 13, 9, YELLOW);
line(1, 12, 8, 1, 13, 9, PLANKS);
block(0, 14, 9, YELLOW);
block(0, 15, 8, PLANKS);
block(0, 15, 7, YELLOW);
block(0, 16, 7, PLANKS);
block(0, 17, 6, YELLOW);