// xmas-nativity-haiku55 — prompt:
// a nativity scene in a stable under a bright star...

// Nativity: a plank stable with a stepped straw roof under a bright star.
// Figures stand in front of the door, animals and the infant are inside,
// and a town wall with towers sits behind the stable.
// Front = north (-Z). Door faces north at z=3.

// ---------- helpers ----------
function figure(x, z, o) {
  // 2x2 standing figure, feet at y=0, (x,z) = its north-west corner
  cube(x, 0, z, x + 1, 5, z + 1, o.robe);             // robe / body
  cube(x - 1, 3, z, x - 1, 4, z, o.robe);             // left sleeve
  cube(x + 2, 3, z, x + 2, 4, z, o.robe);             // right sleeve
  cube(x, 6, z, x + 1, 7, z + 1, PINK);               // head
  block(x, 6, z, BLACK);                              // eyes on the north face
  block(x + 1, 6, z, BLACK);
  cube(x, 8, z, x + 1, 8, z + 1, o.hair);             // hair
  if (o.veil) {                                       // veil: cap + hood down the back
    cube(x, 8, z, x + 1, 8, z + 1, WHITE);
    cube(x, 7, z + 1, x + 1, 7, z + 1, WHITE);
  }
  if (o.crown) cube(x, 9, z, x + 1, 9, z + 1, GOLD);
  if (o.staff !== undefined) line(x + o.staff, 0, z, x + o.staff, 7, z, OAK_LOG);
}

function sheep(x, z) {
  cube(x, 0, z, x + 2, 1, z + 1, WHITE);              // fleece
  block(x + 3, 1, z, BLACK);                          // black face
}

function roofY(x) { return 5 + (6 - Math.abs(x)); }   // stepped gable, ridge along Z

function wallRing(y1, y2, id) {
  cube(-5, y1, 3, 5, y2, 3, id);                      // north (front)
  cube(-5, y1, 11, 5, y2, 11, id);                    // south (back)
  cube(-5, y1, 4, -5, y2, 10, id);                    // west
  cube(5, y1, 4, 5, y2, 10, id);                      // east
}

// ---------- 1. clear trees and scrub from the build patch only ----------
cube(-8, 0, -7, 8, 15, 12, AIR);

// ---------- 2. lawn: one flat grass layer at y=-1 ----------
cube(-8, -1, -7, 8, -1, 12, GRASS);
for (let x = -7; x <= 7; x++) {
  for (let z = -6; z <= 1; z++) {
    if (Math.abs(x) <= 1) continue;                   // keep the path clear
    const h = ((x * 37 + z * 91 + 13) % 29 + 29) % 29;
    if (h <= 1) block(x, 0, z, [RED, YELLOW, PINK, WHITE][((x + 2 * z) % 4 + 4) % 4]);
  }
}

// stone path from the lawn to the door
cube(-1, -1, -7, 1, -1, 2, COBBLE);

// ---------- 3. stable: floor, walls, door, windows ----------
cube(-5, -1, 3, 5, -1, 11, PLANKS);                   // floor
wallRing(0, 0, COBBLE);                               // stone footing
wallRing(1, 4, PLANKS);                               // plank walls
for (const [cx, cz] of [[-5, 3], [5, 3], [-5, 11], [5, 11]]) cube(cx, 0, cz, cx, 4, cz, OAK_LOG);

cube(-1, 0, 3, 1, 2, 3, AIR);                         // doorway
line(-2, 0, 3, -2, 3, 3, OAK_LOG);                    // door posts
line(2, 0, 3, 2, 3, 3, OAK_LOG);
cube(-2, 3, 3, 2, 3, 3, OAK_LOG);                     // lintel
cube(-3, 2, 3, -3, 3, 3, GLASS);                      // front windows
cube(3, 2, 3, 3, 3, 3, GLASS);
cube(-5, 2, 7, -5, 3, 7, GLASS);                      // side windows
cube(5, 2, 7, 5, 3, 7, GLASS);

// ---------- 4. roof: brown thatch body, straw top, ridge beam, chimney ----------
for (let x = -6; x <= 6; x++) {
  cube(x, 5, 2, x, roofY(x), 12, BROWN);
  for (let z = 2; z <= 12; z++) block(x, roofY(x), z, YELLOW);
}
line(0, 11, 2, 0, 11, 12, OAK_LOG);                   // ridge beam
cube(3, 9, 8, 3, 11, 8, BRICK);                       // chimney
block(3, 12, 8, STEAM);                               // warm hearth steam

// ---------- 5. interior: manger, hay, infant, lamps ----------
cube(-2, 0, 8, 2, 0, 10, OAK_LOG);                    // trough floor
cube(-2, 1, 8, 2, 1, 8, OAK_LOG);                     // back rim
cube(-2, 1, 8, -2, 1, 10, OAK_LOG);                   // west rim
cube(2, 1, 8, 2, 1, 10, OAK_LOG);                     // east rim
cube(-1, 1, 9, 1, 1, 10, YELLOW);                     // hay in the trough
cube(-1, 2, 9, 0, 2, 9, WHITE);                       // swaddled infant
block(1, 2, 9, PINK);                                 // infant's head
block(1, 3, 9, GOLD);                                 // halo
cube(-4, 0, 9, -3, 1, 10, YELLOW);                    // hay bales
cube(3, 0, 9, 4, 1, 10, YELLOW);
block(-4, 3, 10, GLOWSTONE);                          // lamps
block(4, 3, 10, GLOWSTONE);

// ox (west) and donkey (east), heads toward the door
cube(-4, 0, 5, -2, 1, 6, BROWN);
block(-4, 1, 4, BROWN);
block(-4, 2, 4, LIGHT_GRAY);
block(-3, 2, 4, LIGHT_GRAY);
cube(2, 0, 5, 4, 1, 6, GRAY);
block(4, 1, 4, GRAY);
block(4, 2, 4, BLACK);

// ---------- 6. the holy family ----------
figure(-1, 5, { robe: BLUE, hair: BROWN, veil: true });       // Mary, by the manger
figure(2, -1, { robe: BROWN, hair: BLACK, staff: 3 });        // Joseph, staff at x=5

// ---------- 7. three kings with gifts ----------
figure(-4, -1, { robe: PURPLE, hair: BLACK, crown: true });
figure(2, -4, { robe: RED, hair: BROWN, crown: true });
figure(-4, -4, { robe: ORANGE, hair: LIGHT_GRAY, crown: true });
block(-2, 0, -1, GOLD);                               // gifts at their feet
block(4, 0, -4, COPPER);
block(-2, 0, -4, GOLD);

// ---------- 8. shepherds, flock and campfire ----------
figure(-7, -3, { robe: LIGHT_GRAY, hair: BLACK, staff: -1 });
figure(5, -3, { robe: LIGHT_GRAY, hair: BROWN, staff: 3 });
sheep(-7, -7);
sheep(2, -7);
sheep(5, -6);
line(-3, 0, -6, -2, 0, -6, OAK_LOG);                  // logs
block(-3, 1, -6, FIRE);                               // campfire
block(-2, 1, -6, FIRE);

// ---------- 9. angel hovering west of the star ----------
cube(-10, 14, 2, -9, 19, 3, WHITE);                   // robe
cube(-10, 20, 2, -9, 21, 3, PINK);                    // head
cube(-10, 22, 2, -9, 22, 3, GOLD);                    // hair
line(-11, 23, 2, -8, 23, 2, GOLD);                    // halo
cube(-12, 15, 3, -11, 19, 3, LIGHT_GRAY);             // left wing
cube(-8, 15, 3, -7, 19, 3, LIGHT_GRAY);               // right wing
line(-7, 17, 2, -5, 17, 2, GOLD);                     // trumpet

// ---------- 10. the bright star, its halo and a beam to the stable ----------
const starCx = 0, starCy = 25, starZ = 4;
hollowSphere(starCx, starCy, starZ, 4, YELLOW);       // halo shell
sphere(starCx, starCy, starZ, 2, GLOWSTONE);          // bright core

// five-point star in the XY plane, facing the camera
const starPts = [];
for (let k = 0; k < 10; k++) {
  const ang = Math.PI / 2 + k * Math.PI / 5;
  const rad = k % 2 === 0 ? 6.5 : 2.8;
  starPts.push([starCx + rad * Math.cos(ang), starCy + rad * Math.sin(ang)]);
}
function inPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
for (let x = -7; x <= 7; x++) {
  for (let y = 18; y <= 32; y++) {
    if (inPoly(x, y, starPts)) block(x, y, starZ, GLOWSTONE);
  }
}
line(0, 12, starZ, 0, 18, starZ, GLOWSTONE);         // beam down to the roof

// ---------- 11. Bethlehem town wall with towers, behind the stable ----------
cube(-14, -1, 18, 14, 5, 18, COBBLE);
for (let x = -14; x <= 14; x += 2) block(x, 6, 18, COBBLE);   // crenellations
cube(-17, -1, 17, -14, 10, 19, COBBLE);               // west tower
cube(14, -1, 17, 17, 10, 19, COBBLE);                 // east tower
block(-15, 7, 17, GLOWSTONE);                         // tower windows
block(15, 7, 17, GLOWSTONE);