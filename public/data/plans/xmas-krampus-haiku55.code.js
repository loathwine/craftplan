// xmas-krampus-haiku55 — prompt:
// Krampus...

const rnd = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

function furBox(x1, y1, z1, x2, y2, z2, base, dark, p) {
  cube(x1, y1, z1, x2, y2, z2, base);
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++) {
        const edge = x === x1 || x === x2 || y === y1 || y === y2 || z === z1 || z === z2;
        if (edge && rnd(x, y, z) < p) block(x, y, z, dark);
      }
}

function chainLine(x1, y1, z1, x2, y2, z2) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1));
  for (let i = 0; i <= n; i++) {
    const t = n === 0 ? 0 : i / n;
    const x = Math.round(x1 + (x2 - x1) * t);
    const y = Math.round(y1 + (y2 - y1) * t);
    const z = Math.round(z1 + (z2 - z1) * t);
    block(x, y, z, i % 2 === 0 ? IRON : GRAY);
  }
}

function horn(s) {
  const pts = [[2, 21, 0], [3, 23, 0], [4, 25, 0], [4, 27, 0], [3, 28, 0], [2, 28, 0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay, az] = pts[i];
    const [bx, by, bz] = pts[i + 1];
    line(s * ax, ay, az, s * bx, by, bz, BLACK);
    line(s * ax, ay, az - 1, s * bx, by, bz - 1, BLACK);
  }
}

function pine(cx, cz) {
  cube(cx - 4, 0, cz - 4, cx + 4, 14, cz + 4, AIR);
  line(cx, 0, cz, cx, 10, cz, OAK_LOG);
  const tiers = [[3, 3], [5, 3], [7, 2], [9, 2]];
  for (const [y, r] of tiers) {
    disk(cx, y, cz, r, LEAVES);
    disk(cx, y + 1, cz, r - 1, SNOW);
  }
  block(cx, 11, cz, LEAVES);
  block(cx, 12, cz, SNOW);
}

// ---------- SITE ----------
cube(-10, 0, -9, 10, 30, 8, AIR);
cube(-10, -1, -9, 10, -1, 8, SNOW);

// ---------- KRAMPUS ----------
// Sack of captured children on his back (drawn first so the body overwrites overlap)
sphere(0, 9, 6, 5, LIGHT_GRAY);

// Hooves and goat-like legs
cube(-4, 0, -2, -2, 0, 0, BLACK);
cube(2, 0, -2, 4, 0, 0, BLACK);
furBox(-4, 1, -1, -2, 5, 1, BROWN, BLACK, 0.25);
furBox(2, 1, -1, 4, 5, 1, BROWN, BLACK, 0.25);

// Hips, loincloth, belt
furBox(-4, 6, -2, 4, 8, 2, BROWN, BLACK, 0.2);
cube(-2, 4, -3, 2, 6, -3, BLACK);
line(-4, 7, -3, 4, 7, -3, BLACK);
block(0, 7, -3, GOLD);

// Torso, shoulders, belly
furBox(-5, 9, -2, 5, 13, 2, BROWN, BLACK, 0.2);
furBox(-6, 12, -2, 6, 14, 2, BROWN, BLACK, 0.2);
sphere(0, 10, -1, 3, BROWN);
for (let x = -6; x <= 6; x++)
  for (let z = -2; z <= 2; z++)
    if (rnd(x, 15, z) < 0.3) block(x, 15, z, SNOW);

// Arms and clawed hands
furBox(-8, 4, -1, -6, 12, 1, BROWN, BLACK, 0.25);
furBox(6, 4, -1, 8, 12, 1, BROWN, BLACK, 0.25);
cube(-8, 2, -2, -6, 3, 0, BROWN);
cube(6, 2, -2, 8, 3, 0, BROWN);
for (const x of [-8, -7, -6]) block(x, 1, -2, BLACK);
for (const x of [6, 7, 8]) block(x, 1, -2, BLACK);

// Birch rods held in right hand, tied with red cord
line(6, 3, -3, 8, 17, -3, OAK_LOG);
line(7, 3, -3, 9, 18, -3, OAK_LOG);
line(8, 3, -3, 10, 16, -3, OAK_LOG);
block(8, 9, -3, RED);
block(8, 10, -3, RED);

// Chains: diagonal bandolier across the chest, and a hanging chain from the belt
chainLine(-4, 12, -3, 4, 8, -3);
block(4, 7, -3, GOLD);
block(4, 6, -3, GOLD);
block(4, 5, -3, IRON);
chainLine(-3, 6, -3, -3, 3, -3);
block(-3, 2, -3, GOLD);
block(-3, 1, -3, GOLD);

// Head with shaggy black cap
furBox(-3, 15, -4, 3, 19, 1, BROWN, BLACK, 0.25);
cube(-3, 20, -4, 3, 20, 1, BLACK);
horn(1);
horn(-1);

// Face (drawn after the head so it overwrites the fur)
line(-3, 19, -4, -1, 19, -4, BLACK);
line(1, 19, -4, 3, 19, -4, BLACK);
block(-2, 18, -4, NEON_RED);
block(2, 18, -4, NEON_RED);
block(0, 17, -5, BLACK);
cube(-2, 15, -4, 2, 16, -4, BLACK);
block(-2, 16, -4, WHITE);
block(0, 16, -4, WHITE);
block(2, 16, -4, WHITE);
block(-1, 15, -4, WHITE);
block(1, 15, -4, WHITE);
block(0, 14, -4, RED);
block(0, 14, -5, RED);

// ---------- STAGE DRESSING ----------
// Presents in front
cube(-9, 0, -6, -6, 2, -3, RED);
line(-7, 2, -6, -7, 2, -3, GOLD);
line(-7, 0, -6, -7, 0, -3, GOLD);
cube(6, 0, -7, 9, 1, -4, GREEN);
line(7, 2, -7, 7, 2, -4, YELLOW);
line(7, 0, -7, 7, 1, -7, YELLOW);
cube(-3, 0, -8, -1, 1, -7, BLUE);
line(-2, 2, -8, -2, 2, -7, WHITE);

// Background cabin with snowy roof and glowing windows
cube(-16, 0, 10, -4, 14, 20, AIR);
cube(-15, 0, 11, -5, 5, 18, BRICK);
cube(-15, 6, 11, -5, 6, 18, PLANKS);
cube(-14, 1, 12, -6, 5, 17, AIR);
cube(-14, 0, 12, -6, 0, 17, PLANKS);
for (let i = 0; i <= 4; i++) {
  cube(-15 + i, 7 + i, 10, -5 - i, 7 + i, 19, COBBLE);
  line(-15 + i, 8 + i, 10, -5 - i, 8 + i, 10, SNOW);
}
cube(-8, 7, 13, -8, 12, 13, BRICK);
block(-8, 13, 13, STEAM);
block(-10, 0, 11, AIR);
block(-10, 1, 11, AIR);
block(-13, 3, 11, GLASS);
block(-7, 3, 11, GLASS);
block(-13, 3, 13, GLOWSTONE);
block(-7, 2, 14, GLOWSTONE);

// Snow-capped pines
pine(7, 14);
pine(16, 17);
pine(-1, 16);