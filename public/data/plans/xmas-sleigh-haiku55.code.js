// xmas-sleigh-haiku55 — prompt:
// Santa's sleigh pulled by flying reindeer...

// Santa's sleigh pulled by a flying team of seven reindeer, Rudolph leading.
// Everything faces north (-Z), toward the camera.

function box(x1, y1, z1, x2, y2, z2, id) {
  cube(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2),
       Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2), id);
}

function snowRnd(n) {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

// Sky dressing first, so later structures overwrite any stray specks.
for (let i = 0; i < 45; i++) {
  block(
    Math.floor(snowRnd(i) * 40) - 20,
    13 + Math.floor(snowRnd(i + 100) * 19),
    Math.floor(snowRnd(i + 200) * 40) - 20,
    WHITE
  );
}

// Moon in the far background (south).
sphere(14, 28, 18, 3, WHITE);
block(13, 28, 15, LIGHT_GRAY);
block(15, 27, 15, LIGHT_GRAY);
block(14, 29, 15, LIGHT_GRAY);

// Cloud banks below the flight path.
disk(-14, 10, 6, 5, WHITE);
disk(-12, 11, 6, 3, WHITE);
disk(-17, 9, 12, 4, WHITE);
disk(14, 9, 0, 5, WHITE);
disk(16, 10, -2, 3, WHITE);
disk(0, 8, 16, 6, WHITE);

// Stars.
block(-16, 31, 14, GLOWSTONE);
block(-9, 30, 18, GLOWSTONE);
block(-4, 32, 12, GLOWSTONE);
block(6, 31, -8, GLOWSTONE);
block(19, 30, 6, GLOWSTONE);

// One reindeer. cx = centre x, yb = hoof level, zh = z of the nose (north-most).
function reindeer(cx, yb, zh, rudolph) {
  // legs with black hooves
  for (const x of [cx - 1, cx + 1]) {
    for (const z of [zh + 3, zh + 8]) {
      box(x, yb, z, x, yb + 2, z, BROWN);
      block(x, yb, z, BLACK);
    }
  }
  // body, pale belly, white tail
  box(cx - 1, yb + 3, zh + 3, cx + 1, yb + 5, zh + 9, BROWN);
  box(cx - 1, yb + 3, zh + 4, cx + 1, yb + 3, zh + 8, SAND);
  block(cx, yb + 4, zh + 10, WHITE);
  // flank spots
  block(cx + 1, yb + 4, zh + 5, WHITE);
  block(cx - 1, yb + 5, zh + 7, WHITE);
  // harness saddle along the back
  line(cx, yb + 6, zh + 3, cx, yb + 6, zh + 9, OAK_LOG);
  // neck, head, ears
  box(cx - 1, yb + 4, zh + 1, cx + 1, yb + 6, zh + 3, BROWN);
  box(cx - 1, yb + 6, zh - 1, cx + 1, yb + 8, zh + 1, BROWN);
  block(cx - 2, yb + 8, zh, BROWN);
  block(cx + 2, yb + 8, zh, BROWN);
  // muzzle, nose, eyes (Rudolph's nose glows)
  block(cx, yb + 6, zh - 2, SAND);
  block(cx, yb + 7, zh - 2, rudolph ? NEON_RED : BLACK);
  block(cx - 1, yb + 7, zh - 1, BLACK);
  block(cx + 1, yb + 7, zh - 1, BLACK);
  // antlers
  for (const s of [-1, 1]) {
    line(cx + s, yb + 9, zh, cx + s, yb + 11, zh, OAK_LOG);
    block(cx + 2 * s, yb + 11, zh, OAK_LOG);
    block(cx + 3 * s, yb + 12, zh, OAK_LOG);
    block(cx + s, yb + 12, zh, OAK_LOG);
  }
  // bell under the chin
  block(cx, yb + 3, zh + 2, GOLD);
  // wings sweeping up and out, tips lighter
  for (const s of [-1, 1]) {
    box(cx + 2 * s, yb + 5, zh + 4, cx + 2 * s, yb + 5, zh + 8, WHITE);
    box(cx + 3 * s, yb + 6, zh + 4, cx + 4 * s, yb + 6, zh + 8, WHITE);
    box(cx + 5 * s, yb + 7, zh + 4, cx + 6 * s, yb + 7, zh + 8, LIGHT_GRAY);
  }
  // traces running back to the sleigh's swan-neck post
  line(cx, yb + 4, zh + 10, 0, 20, 6, OAK_LOG);
}

// Floating wrapped present.
function gift(x, y, z, c, ribbon) {
  box(x, y, z, x + 1, y + 1, z + 1, c);
  line(x, y + 2, z + 1, x + 1, y + 2, z + 1, ribbon);
  line(x + 1, y + 2, z, x + 1, y + 2, z + 1, ribbon);
}

function sleigh() {
  // runners with curled fronts
  box(-3, 15, 6, -3, 15, 18, GOLD);
  box(3, 15, 6, 3, 15, 18, GOLD);
  block(-3, 15, 5, GOLD);
  block(3, 15, 5, GOLD);

  // floor, walls, back, dashboard
  box(-3, 16, 7, 3, 16, 17, RED);
  box(-3, 17, 7, -3, 19, 17, RED);
  box(3, 17, 7, 3, 19, 17, RED);
  box(-3, 17, 17, 3, 19, 17, RED);
  box(-3, 17, 7, 3, 18, 7, RED);
  line(-3, 18, 7, 3, 18, 7, GOLD);

  // white side stripes and holly garland
  line(-3, 18, 9, -3, 18, 15, WHITE);
  line(3, 18, 9, 3, 18, 15, WHITE);
  line(-3, 21, 8, -3, 21, 16, GREEN);
  line(3, 21, 8, 3, 21, 16, GREEN);

  // gold rim
  line(-3, 20, 7, -3, 20, 17, GOLD);
  line(3, 20, 7, 3, 20, 17, GOLD);
  line(-3, 20, 17, 3, 20, 17, GOLD);
  line(-3, 20, 7, 3, 20, 7, GOLD);

  // lanterns on the front corners
  block(-3, 21, 7, GLOWSTONE);
  block(3, 21, 7, GLOWSTONE);

  // swan-neck post rising toward the reindeer, with a gold star on top
  line(0, 19, 7, 0, 23, 5, GOLD);
  block(0, 24, 4, GOLD);
  block(0, 25, 4, GOLD);
  block(-1, 25, 4, GOLD);
  block(1, 25, 4, GOLD);
  block(0, 26, 4, GOLD);

  // presents and sack behind Santa
  box(-2, 17, 15, -1, 19, 16, BROWN);
  box(0, 17, 15, 2, 18, 16, GREEN);
  line(1, 19, 15, 1, 19, 16, GOLD);
  box(-2, 17, 13, -1, 18, 14, BLUE);
  box(1, 17, 13, 2, 17, 14, PURPLE);

  // Santa, facing north (the camera)
  box(-1, 17, 8, 1, 17, 10, BLACK);          // boots
  box(-1, 17, 11, 1, 20, 12, RED);           // coat
  line(-1, 18, 11, 1, 18, 11, BLACK);        // belt
  block(0, 18, 11, GOLD);                    // buckle
  block(-2, 19, 11, RED);                    // arms
  block(2, 19, 11, RED);
  block(-2, 19, 10, WHITE);                  // mittens
  block(2, 19, 10, WHITE);
  box(-1, 21, 11, 1, 23, 12, PINK);          // head
  line(-1, 21, 11, 1, 21, 11, WHITE);        // beard
  block(0, 20, 11, WHITE);
  block(-1, 22, 11, BLACK);                  // eyes
  block(1, 22, 11, BLACK);
  block(0, 22, 10, PINK);                    // nose
  box(-1, 24, 10, 1, 24, 12, WHITE);         // hat brim
  box(-1, 25, 11, 1, 26, 12, RED);           // hat
  block(0, 27, 12, RED);
  block(0, 28, 13, WHITE);                   // pompom

  // speed trail streaming behind the sleigh
  line(-2, 17, 18, -8, 18, 22, LIGHT_BLUE);
  line(2, 17, 18, 8, 18, 22, LIGHT_BLUE);
}

// Reindeer team: front row (Rudolph centre), back pair, outer wings.
reindeer(-10, 20, -10, false);
reindeer(0, 20, -10, true);
reindeer(10, 20, -10, false);
reindeer(-5, 19, -4, false);
reindeer(5, 19, -4, false);
reindeer(-15, 18, -6, false);
reindeer(15, 18, -6, false);

sleigh();

// Floating presents around the team.
gift(-19, 23, 10, RED, GOLD);
gift(17, 25, 12, BLUE, GOLD);
gift(-8, 30, 14, GREEN, WHITE);