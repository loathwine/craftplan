// xmas-polar-bear-haiku55 — prompt:
// a polar bear wearing a Santa hat...

// Polar bear wearing a Santa hat. Faces north (-Z). Origin = feet.

// ---- Site prep: clear trees/leaves above the scene, lay a snow floor ----
cube(-13, 0, -15, 13, 24, 19, AIR);
cube(-13, -1, -15, 13, -1, 19, SNOW);

// Deterministic hash for fur speckle
function h3(x, y, z) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

// ---- Background: two snowy pines ----
function pine(cx, cz, r0, h0, h1) {
  line(cx, 0, cz, cx, h0, cz, OAK_LOG);
  for (let y = h0; y <= h1; y++) {
    const r = Math.max(1, Math.round(r0 - (y - h0) * 0.5));
    disk(cx, y, cz, r, LEAVES);
    if (r >= 3) disk(cx, y, cz, r - 2, SNOW);
  }
  block(cx, h1 + 1, cz, LEAVES);
  block(cx, h1 + 2, cz, SNOW);
}
pine(-10, 17, 4, 3, 11);
pine(11, 18, 3, 2, 8);

// ---- Foreground: presents and ice shards ----
// Red gift with gold ribbon (front-left)
cube(-11, 0, -12, -8, 3, -9, RED);
cube(-10, 0, -12, -9, 3, -12, GOLD);
cube(-11, 4, -12, -8, 4, -9, RED);
cube(-10, 4, -12, -9, 4, -9, GOLD);

// Green gift with white ribbon and a blue box stacked on top (front-right)
cube(8, 0, -11, 11, 3, -9, GREEN);
cube(9, 0, -11, 10, 3, -11, WHITE);
cube(9, 4, -10, 10, 5, -9, BLUE);

// Ice shards
cube(-8, 0, -15, -7, 1, -14, ICE);
cube(12, 0, -15, 13, 0, -14, ICE);
block(-6, 0, -15, ICE);

// ---- Polar bear ----
// Legs first so the body overlaps their tops
cube(-6, 0, -3, -4, 4, -1, WHITE);   // front left
cube(4, 0, -3, 6, 4, -1, WHITE);     // front right
cube(-6, 0, 6, -4, 4, 8, WHITE);     // back left
cube(4, 0, 6, 6, 4, 8, WHITE);       // back right

// Black claws
cube(-6, 0, -4, -4, 0, -4, BLACK);
cube(4, 0, -4, 6, 0, -4, BLACK);
cube(-6, 0, 9, -4, 0, 9, BLACK);
cube(4, 0, 9, 6, 0, 9, BLACK);

// Torso
cube(-6, 4, -3, 6, 11, 8, WHITE);
cube(-6, 4, 8, 6, 11, 8, LIGHT_GRAY);   // rear shading
cube(-6, 4, -3, 6, 4, 8, LIGHT_GRAY);   // underside shadow
cube(-5, 11, -3, 5, 12, 0, WHITE);      // shoulder hump

// Fur speckle on body
for (let x = -6; x <= 6; x++)
  for (let y = 4; y <= 11; y++)
    for (let z = -3; z <= 8; z++)
      if (h3(x, y, z) < 0.1) block(x, y, z, LIGHT_GRAY);

// Tail
cube(-1, 7, 9, 1, 9, 10, WHITE);

// Neck
cube(-4, 8, -6, 4, 13, -4, WHITE);

// Head
cube(-5, 10, -14, 5, 18, -6, WHITE);

// Fur speckle on head
for (let x = -5; x <= 5; x++)
  for (let y = 10; y <= 18; y++)
    for (let z = -14; z <= -6; z++)
      if (h3(x + 100, y, z) < 0.08) block(x, y, z, LIGHT_GRAY);

// Ears
cube(-6, 17, -11, -6, 18, -9, LIGHT_GRAY);
cube(6, 17, -11, 6, 18, -9, LIGHT_GRAY);

// Snout, nose, mouth
cube(-2, 11, -17, 2, 14, -14, WHITE);
cube(-1, 13, -18, 1, 14, -17, BLACK);
line(-2, 11, -17, 2, 11, -17, BLACK);

// Eyes
block(-3, 15, -14, BLACK);
block(3, 15, -14, BLACK);

// Red scarf with hanging tail
cube(-5, 7, -7, 5, 8, -3, RED);
cube(2, 4, -7, 4, 6, -6, RED);

// ---- Santa hat ----
// White fur brim on top of the head
cube(-5, 19, -14, 5, 20, -6, WHITE);

// Red cone, falling over toward +X
for (let t = 0; t <= 8; t++) {
  const y = 21 + t;
  const r = Math.max(1, Math.round(4.2 - t * 0.5));
  const cx = Math.round(t * 0.5);
  disk(cx, y, -10, r, RED);
}

// White pom-pom at the tip
sphere(4, 31, -10, 1.5, WHITE);