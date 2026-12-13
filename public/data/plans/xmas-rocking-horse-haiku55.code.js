// xmas-rocking-horse-haiku55 — prompt:
// a wooden rocking horse...

// Wooden rocking horse. Head faces north (-Z), tail south (+Z).
const WOOD = PLANKS;
const DARK = OAK_LOG;
const hash = (x, y, z) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

// 1. Clear the site (AIR is free) and level a grass patch under it.
cube(-9, 0, -9, 9, 14, 12, AIR);
cube(-9, -1, -9, 9, -1, 12, GRASS);

// 2. Nursery backdrop behind the horse, with a window and bunting.
cube(-8, 0, 10, 8, 9, 10, LIGHT_BLUE);
cube(-3, 3, 10, 3, 6, 10, GLASS);
line(0, 3, 10, 0, 6, 10, PLANKS);
line(-3, 4, 10, 3, 4, 10, PLANKS);
const BUNTING = [RED, YELLOW, GREEN, ORANGE, BLUE];
for (let x = -8; x <= 8; x++) block(x, 10, 10, BUNTING[(x + 8) % 5]);

// 3. Rockers: two curved runners that curl up at both ends.
for (const x of [-1, 1]) {
  for (let z = -7; z <= 7; z++) {
    const d = Math.abs(z);
    const top = d <= 5 ? 0 : d === 6 ? 1 : 2;
    cube(x, 0, z, x, top, z, DARK);
  }
}

// 4. Four legs with black hooves, standing on the rockers.
for (const [x, z] of [[-1, -2], [1, -2], [-1, 3], [1, 3]]) {
  block(x, 1, z, BLACK);
  cube(x, 2, z, x, 3, z, DARK);
}

// 5. Barrel body with rounded corners and wood-grain flecks.
for (let z = -3; z <= 4; z++) {
  for (let x = -2; x <= 2; x++) {
    for (let y = 4; y <= 6; y++) {
      if (Math.abs(x) === 2 && (y === 4 || y === 6)) continue;
      block(x, y, z, hash(x, y, z) > 0.85 ? DARK : WOOD);
    }
  }
}

// 6. Neck, head and cream muzzle.
cube(-1, 7, -4, 1, 8, -3, WOOD);
cube(-1, 9, -5, 1, 9, -4, WOOD);
cube(-1, 10, -7, 1, 12, -5, WOOD);
cube(-1, 10, -8, 1, 11, -8, WHITE);

// 7. Ears, eyes, nostrils and forelock on the front of the head.
block(-1, 13, -6, DARK);
block(1, 13, -6, DARK);
block(-1, 11, -7, BLACK);
block(1, 11, -7, BLACK);
block(-1, 10, -8, BLACK);
block(1, 10, -8, BLACK);
block(0, 13, -6, BLACK);

// 8. Black mane along the crest, and a black tail at the back.
for (const [y, z] of [[7, -2], [8, -2], [9, -3], [9, -4], [10, -4]]) block(0, y, z, BLACK);
cube(0, 2, 5, 0, 5, 5, BLACK);
block(0, 2, 6, BLACK);
block(0, 3, 6, BLACK);

// 9. Red saddle with a gold horn and cantle, plus gold studs.
cube(-1, 7, -1, 1, 7, 2, RED);
block(0, 8, -1, GOLD);
block(0, 8, 2, RED);
block(-1, 7, 2, GOLD);
block(1, 7, 2, GOLD);

// 10. Foreground toys and a gift box, for depth.
cube(-6, 0, -3, -5, 1, -2, BLUE);
cube(-6, 2, -3, -5, 3, -2, YELLOW);
sphere(5, 1, -3, 1, RED);
cube(-5, 0, 4, -3, 1, 5, RED);
cube(-4, 0, 4, -4, 1, 5, GOLD);
block(-4, 2, 4, GOLD);