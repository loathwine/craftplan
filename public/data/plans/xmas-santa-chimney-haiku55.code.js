// xmas-santa-chimney-haiku55 — prompt:
// Santa Claus climbing down a chimney...

// Santa Claus climbing down a chimney.
// House faces north (front wall at z=3). Chimney sits on the east roof slope.
// Writes later in the script override earlier ones, so the order below matters.

// ---------- 1. Clear the site (AIR is free) ----------
cube(-8, 0, 0, 8, 22, 14, AIR);      // house + front yard
cube(-15, 0, 4, -8, 22, 12, AIR);    // tree spot
cube(9, 0, 0, 13, 12, 6, AIR);       // snowman spot
cube(14, 0, 0, 22, 12, 9, AIR);      // sleigh spot

// ---------- 2. Floor, walls, corners, plinth ----------
cube(-6, 0, 3, 6, 0, 11, PLANKS);
cube(-6, 0, 3, 6, 6, 3, BRICK);      // front (north)
cube(-6, 0, 11, 6, 6, 11, BRICK);    // back (south)
cube(-6, 0, 4, -6, 6, 10, BRICK);    // west
cube(6, 0, 4, 6, 6, 10, BRICK);      // east
cube(-6, 0, 3, 6, 0, 3, COBBLE);     // stone plinth on the front
[[-6, 3], [6, 3], [-6, 11], [6, 11]].forEach(([x, z]) => cube(x, 0, z, x, 6, z, COBBLE));

// ---------- 3. Roof: gable running north-south, shingled, fascia, snow ----------
const roofTop = x => 13 - Math.min(Math.abs(x), 6); // ridge at y=13, eaves at y=7
for (let x = -7; x <= 7; x++) {
  const top = roofTop(x);
  for (let z = 1; z <= 13; z++) {
    for (let y = 7; y <= top; y++) {
      const fascia = z === 1 || z === 13;
      block(x, y, z, fascia ? WHITE : (y % 2 === 0 ? GRAY : LIGHT_GRAY));
    }
    block(x, top + 1, z, SNOW);
  }
}

// Icicles under the front fascia and a string of Christmas lights
for (let x = -6; x <= 6; x += 2) { block(x, 6, 1, ICE); block(x, 5, 1, ICE); }
const bulbs = [RED, GREEN, YELLOW, BLUE];
for (let x = -6; x <= 6; x++) block(x, 6, 2, bulbs[(x + 6) % 4]);

// ---------- 4. Chimney (east slope) with stone courses and cap ----------
cube(3, 7, 5, 6, 17, 8, BRICK);
for (let y = 8; y <= 17; y += 3) cube(3, y, 5, 6, y, 5, COBBLE);
cube(3, 18, 5, 6, 18, 8, COBBLE);    // rim
cube(4, 7, 6, 5, 18, 7, AIR);        // flue, open through roof into the house
cube(4, 11, 5, 5, 17, 5, AIR);       // cutaway window on the front so the legs show

// ---------- 5. Santa ----------
// Legs and boots, still inside the flue
cube(4, 13, 6, 5, 18, 7, RED);
cube(4, 11, 6, 5, 12, 7, BLACK);
// Torso above the rim
cube(4, 19, 6, 5, 22, 7, RED);
cube(4, 19, 6, 5, 19, 7, BLACK);     // belt
block(4, 19, 6, GOLD);               // buckle
cube(4, 22, 6, 5, 22, 6, WHITE);     // fur collar
cube(4, 21, 5, 5, 22, 5, WHITE);     // beard
// Arms gripping the rim, black mittens
cube(3, 19, 6, 3, 21, 7, RED);
cube(6, 19, 6, 6, 21, 7, RED);
block(3, 19, 6, BLACK);
block(6, 19, 6, BLACK);
// Head, eyes, red nose
cube(4, 23, 6, 5, 25, 7, PINK);
block(4, 24, 6, BLACK);
block(5, 24, 6, BLACK);
block(5, 24, 5, RED);
// Hat with brim and pompom
cube(3, 26, 5, 6, 26, 7, WHITE);
cube(4, 27, 6, 5, 28, 7, RED);
sphere(4, 30, 6, 1, WHITE);
// Sack over the back with gifts poking out
sphere(5, 22, 10, 2, BROWN);
block(5, 25, 10, RED);               // tied neck
block(2, 21, 10, GOLD);
block(8, 22, 11, GREEN);
block(5, 24, 12, GOLD);

// ---------- 6. Door, wreath, windows, side windows ----------
cube(-1, 0, 3, 0, 2, 3, RED);        // red front door
block(0, 1, 3, GOLD);                // knob
for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
  if (dx || dy) block(dx, 4 + dy, 3, LEAVES);   // wreath
}
block(0, 4, 3, RED);                 // wreath bow

function frontWindow(cx, cy) {
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    block(cx + dx, cy + dy, 3, dx === 0 && dy === 0 ? GLASS : WHITE);
  }
  block(cx, cy, 4, GLOWSTONE);       // lamp glowing inside
}
frontWindow(-3, 3);
frontWindow(3, 3);

function sideWindow(x, cz, inward) {
  for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) {
    block(x, 3 + dy, cz + dz, dz === 0 && dy === 0 ? GLASS : WHITE);
  }
  block(x + inward, 3, cz, GLOWSTONE);
}
sideWindow(-6, 7, 1);
sideWindow(6, 7, -1);

// ---------- 7. Interior: fireplace, table, gifts ----------
cube(-3, 0, 10, -2, 3, 10, BRICK);   // fireplace surround
cube(2, 0, 10, 3, 3, 10, BRICK);
cube(-3, 4, 10, 3, 4, 10, COBBLE);   // mantel
cube(-1, 0, 10, 1, 3, 10, AIR);      // firebox
cube(-1, 0, 10, 1, 0, 10, FIRE);     // small fire
cube(-2, 0, 9, 2, 0, 9, COBBLE);     // hearth

cube(-4, 3, 5, -2, 3, 7, PLANKS);    // table top
[[-4, 5], [-2, 5], [-4, 7], [-2, 7]].forEach(([x, z]) => cube(x, 0, z, x, 2, z, OAK_LOG));
block(-3, 4, 6, WHITE);              // plate
block(-4, 4, 5, YELLOW);             // cookies
block(-2, 4, 7, BROWN);              // mug
cube(2, 0, 7, 3, 1, 8, RED);         // gifts by the fire

// ---------- 8. Yard: walkway, presents, lamp post, fence ----------
cube(-1, -1, -4, 0, -1, 2, COBBLE);  // walkway to the door
cube(-5, 0, 0, -4, 1, 1, RED);       // presents
cube(-5, 2, 0, -4, 2, 1, GOLD);      // ribbon lid
cube(-3, 0, 0, -2, 0, 1, GREEN);
line(2, 0, 1, 2, 3, 1, IRON);        // lamp post
block(2, 4, 1, GLOWSTONE);
line(-14, 0, -3, -2, 0, -3, OAK_LOG); // fence, west
line(-14, 1, -3, -2, 1, -3, PLANKS);
line(1, 0, -3, 14, 0, -3, OAK_LOG);   // fence, east (gap at the path)
line(1, 1, -3, 14, 1, -3, PLANKS);

// ---------- 9. Christmas tree ----------
const tx = -11, tz = 8;
cube(tx, 0, tz, tx, 1, tz, OAK_LOG); // trunk
const baubles = [RED, GOLD, BLUE, PINK, WHITE];
for (let y = 2; y <= 10; y++) {
  const r = 3.2 - (y - 2) * 0.36;
  for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
    if (dx * dx + dz * dz > r * r + 0.3) continue;
    const h = ((dx + 5) * 7 + (dz + 5) * 3 + y * 5) % 11;
    block(tx + dx, y, tz + dz, h === 0 ? baubles[(dx + dz + y + 20) % baubles.length] : LEAVES);
  }
}
block(tx, 11, tz, GOLD);             // star on top
cube(-14, 0, 10, -13, 0, 11, RED);   // gifts under the tree
cube(-9, 0, 10, -9, 0, 11, GOLD);

// ---------- 10. Snowman ----------
sphere(11, 2, 4, 2, SNOW);           // base
sphere(11, 6, 4, 1.5, SNOW);         // head
block(10, 6, 3, BLACK);              // coal eyes
block(12, 6, 3, BLACK);
block(11, 6, 2, ORANGE);             // carrot nose
line(9, 4, 4, 13, 4, 4, RED);        // scarf
cube(9, 8, 2, 13, 8, 6, BLACK);      // hat brim
cube(10, 9, 3, 12, 11, 5, BLACK);    // top hat
block(11, 2, 2, BLACK);              // buttons
block(11, 3, 2, BLACK);

// ---------- 11. Sleigh parked by the house ----------
cube(15, 1, 4, 19, 2, 6, RED);       // sleigh body
cube(14, 0, 3, 20, 0, 3, GOLD);      // runners
cube(14, 0, 7, 20, 0, 7, GOLD);
block(14, 2, 5, GOLD);               // curled front
cube(16, 3, 4, 18, 3, 5, GREEN);     // presents in the sleigh
block(17, 4, 4, GOLD);               // ribbon