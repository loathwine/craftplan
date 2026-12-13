// xmas-elf-haiku55 — prompt:
// a Christmas elf carrying a tower of presents...

// Christmas elf (facing north) balancing a tower of presents on one raised arm.
// Clear the local trees first (AIR is free), then level and dust the ground with snow.
cube(-6, 0, -6, 6, 24, 3, AIR);
cube(-7, 0, 2, 7, 20, 17, AIR);
cube(-6, -1, -6, 6, -1, 3, GRASS);
cube(-6, 0, -6, 6, 0, 3, SNOW);

// Wrapped present with ribbon cross on top, front ribbon, and side ribbon.
function gift(x1, z1, x2, z2, y, h, body, ribbon) {
  const top = y + h - 1;
  const cx = Math.floor((x1 + x2) / 2);
  const cz = Math.floor((z1 + z2) / 2);
  cube(x1, y, z1, x2, top, z2, body);
  cube(cx, top, z1, cx, top, z2, ribbon);
  cube(x1, top, cz, x2, top, cz, ribbon);
  cube(cx, y, z1, cx, top, z1, ribbon);
  cube(x2, y, cz, x2, top, cz, ribbon);
}

// ---------- BACKGROUND: decorated Christmas tree at z = 10 ----------
const TZ = 10;
const ORN = [RED, GOLD, BLUE, WHITE, YELLOW];
for (let y = 0; y <= 13; y++) {
  const r = Math.round((14 - y) * 0.42);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      if (dx * dx + dz * dz > r * r + 1) continue;
      const k = (((dx * 3 + dz * 5 + y * 7) % 11) + 11) % 11;
      const id = k === 0 ? ORN[(((dx * 2 + dz + y) % 5) + 5) % 5] : GREEN;
      block(dx, y, TZ + dz, id);
    }
  }
}
block(0, 14, TZ, YELLOW); // tree star

// ---------- FOREGROUND: gifts, sack, candy cane ----------
gift(-6, -3, -4, -1, 0, 2, GREEN, GOLD);
gift(2, -4, 3, -3, 0, 2, RED, WHITE);
gift(4, -4, 5, -3, 0, 1, LIGHT_BLUE, GOLD);

// Sack of presents
cube(-3, 0, -6, -1, 2, -4, BROWN);
block(-2, 3, -5, WHITE);
block(-3, 3, -6, RED);

// Candy cane
for (let y = 0; y <= 4; y++) block(-6, y, -6, y % 2 ? WHITE : RED);
block(-6, 5, -6, WHITE);
block(-5, 5, -6, WHITE);
block(-4, 5, -6, WHITE);
block(-4, 4, -6, RED);

// ---------- ELF ----------
// Boots and legs
cube(-2, 0, -1, -1, 0, 1, BROWN);
cube(1, 0, -1, 2, 0, 1, BROWN);
cube(-2, 1, -1, -1, 3, 1, GREEN);
cube(1, 1, -1, 2, 3, 1, GREEN);

// Torso, belt, buckle, collar, buttons
cube(-2, 4, -1, 2, 8, 1, GREEN);
cube(-2, 4, -1, 2, 4, 1, BLACK);
block(0, 4, -1, GOLD);
cube(-2, 8, -1, 2, 8, -1, GOLD);
block(0, 6, -1, GOLD);
block(0, 7, -1, GOLD);

// Left arm hangs at the side, hand below
cube(-4, 4, -1, -3, 7, 1, GREEN);
cube(-4, 3, -1, -3, 3, 1, SAND);

// Right arm raised, hand cradles the tower base
cube(3, 5, -1, 4, 7, 1, GREEN);
cube(4, 7, -1, 5, 8, 1, SAND);

// Head
cube(-2, 9, -2, 2, 13, 2, SAND);
// Hair on sides and back
cube(-2, 12, -1, -2, 13, 2, YELLOW);
cube(2, 12, -1, 2, 13, 2, YELLOW);
cube(-1, 11, 2, 1, 13, 2, YELLOW);
// Face (front = z -2)
block(-1, 11, -2, BLACK);
block(1, 11, -2, BLACK);
block(0, 10, -2, ORANGE);
cube(-1, 9, -2, 1, 9, -2, RED);
block(-2, 10, -2, PINK);
block(2, 10, -2, PINK);
// Pointy ears (left has a tip, right is shorter for asymmetry)
cube(-3, 11, 0, -3, 12, 0, SAND);
block(-4, 13, 0, SAND);
cube(3, 11, 0, 3, 12, 0, SAND);

// Hat: white brim, red cone, white pompom, gold buckle on brim
disk(0, 14, 0, 3, WHITE);
block(0, 14, -3, GOLD);
disk(0, 15, 0, 2, RED);
disk(0, 16, 0, 1, RED);
block(0, 17, 0, RED);
sphere(0, 18, 0, 1, WHITE);

// ---------- THE TOWER OF PRESENTS (on the raised right hand, x 4..6) ----------
gift(4, -1, 6, 1, 9, 3, RED, GOLD);       // base, y 9..11
gift(4, -1, 6, 1, 12, 2, GREEN, WHITE);   // y 12..13
gift(4, -1, 6, 1, 14, 3, BLUE, YELLOW);   // y 14..16
gift(4, -1, 6, 1, 17, 2, WHITE, RED);     // y 17..18
gift(4, -1, 5, 0, 19, 2, LIGHT_BLUE, GOLD); // offset 2x2 on top, y 19..20

// Bow on top of the tower and a glowing gold star
cube(3, 21, -1, 5, 21, -1, RED);
block(4, 21, 0, RED);
sphere(4, 23, -1, 1, GOLD);
block(4, 23, -1, GLOWSTONE);