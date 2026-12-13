// xmas-nutcracker-haiku55 — prompt:
// a nutcracker soldier...

const B = 1;
const S = (x1, y1, z1, x2, y2, z2, id) => cube(x1, y1 + B, z1, x2, y2 + B, z2, id);
const SB = (x, y, z, id) => block(x, y + B, z, id);
const SL = (x1, y1, z1, x2, y2, z2, id) => line(x1, y1 + B, z1, x2, y2 + B, z2, id);
const mod = (a, n) => ((a % n) + n) % n;

// Clear old trees and leaves on the stage and in the background (air is free)
cube(-12, 1, -8, 12, 30, 5, AIR);
cube(-16, 1, 3, 2, 20, 20, AIR);

// Stage plinth with gold trim
cube(-11, 0, -6, 11, 0, 5, STONE);
cube(-11, 0, -6, 11, 0, -6, GOLD);
cube(-11, 0, 5, 11, 0, 5, GOLD);

// Boots, gold cuffs, white trousers
S(-3, 0, -2, -1, 1, 1, BLACK);
S(1, 0, -2, 3, 1, 1, BLACK);
S(-3, 0, -3, -1, 0, -3, GOLD);
S(1, 0, -3, 3, 0, -3, GOLD);
S(-3, 2, -2, -1, 2, 1, GOLD);
S(1, 2, -2, 3, 2, 1, GOLD);
S(-3, 3, -2, -1, 5, 1, WHITE);
S(1, 3, -2, 3, 5, 1, WHITE);

// Black belt with gold buckle
S(-4, 6, -2, 4, 6, 2, BLACK);
S(-1, 6, -3, 1, 6, -3, GOLD);

// Red tunic
S(-4, 7, -2, 4, 16, 2, RED);
SL(-3, 7, -2, -3, 15, -2, GOLD);
SL(3, 7, -2, 3, 15, -2, GOLD);
[9, 11, 13, 15].forEach(y => SB(0, y, -2, GOLD));
S(-2, 12, -3, -1, 13, -3, GOLD);
SL(-3, 15, -3, 3, 8, -3, GOLD);

// Gold epaulettes and white ruff
S(-6, 16, -2, -2, 16, 2, GOLD);
S(2, 16, -2, 6, 16, 2, GOLD);
S(-3, 17, -2, 3, 17, 2, WHITE);

// Arms, gold cuffs, black gloves
S(-6, 8, -2, -5, 15, 1, RED);
S(5, 8, -2, 6, 15, 1, RED);
S(-6, 8, -2, -5, 8, 1, GOLD);
S(5, 8, -2, 6, 8, 1, GOLD);
S(-6, 6, -2, -5, 7, 1, BLACK);
S(5, 6, -2, 6, 7, 1, BLACK);

// Sword held at the right side
SL(7, 3, 0, 7, 5, 0, BLACK);
S(6, 6, 0, 8, 6, 0, GOLD);
SL(7, 7, 0, 7, 16, 0, IRON);

// Head, face, mustache, beard
S(-4, 18, -3, 4, 25, 2, WHITE);
S(-3, 23, -3, -2, 23, -3, BLACK);
S(2, 23, -3, 3, 23, -3, BLACK);
S(-3, 24, -3, -1, 24, -3, BLACK);
S(1, 24, -3, 3, 24, -3, BLACK);
S(-4, 21, -3, -3, 21, -3, PINK);
S(3, 21, -3, 4, 21, -3, PINK);
S(-3, 22, -4, 3, 22, -4, BLACK);
SL(-1, 21, -3, 1, 21, -3, RED);
S(-2, 18, -4, 2, 20, -4, BLACK);
S(-1, 17, -4, 1, 17, -4, BLACK);

// Tall black hat with gold band and cockade
S(-5, 26, -4, 5, 26, 3, BLACK);
SL(-5, 26, -4, 5, 26, -4, GOLD);
S(-4, 27, -3, 4, 31, 2, BLACK);
SL(-4, 28, -3, 4, 28, -3, GOLD);
SL(-4, 28, 2, 4, 28, 2, GOLD);
SL(-4, 28, -3, -4, 28, 2, GOLD);
SL(4, 28, -3, 4, 28, 2, GOLD);
S(-1, 29, -4, 1, 30, -4, GOLD);
SB(0, 29, -4, RED);

// Foreground: toy drum on the left
cylinder(-9, 1, -3, 2, 3, RED);
disk(-9, 4, -3, 2, GOLD);

// Foreground: wrapped gift on the right
cube(7, 1, -5, 10, 3, -2, PURPLE);
cube(8, 1, -5, 9, 3, -5, GOLD);
cube(8, 4, -5, 9, 4, -2, GOLD);
block(8, 5, -5, RED);
block(9, 5, -5, RED);

// Background: decorated pine tree to the back-left
const TX = -7, TZ = 12;
cube(TX, 0, TZ, TX, 2, TZ, OAK_LOG);
for (let y = 3; y <= 16; y++) {
  const r = Math.round((16 - y) * 0.5 + 1);
  disk(TX, y, TZ, r, LEAVES);
}
for (let y = 3; y <= 16; y++) {
  const r = Math.round((16 - y) * 0.5 + 1);
  const a = y * 0.8;
  block(TX + Math.round(r * Math.cos(a)), y, TZ + Math.round(r * Math.sin(a)), GOLD);
}
for (let y = 4; y <= 15; y++) {
  const r = Math.round((16 - y) * 0.5 + 1);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      const d2 = dx * dx + dz * dz;
      if (dz >= 0 || d2 > r * r || d2 < (r - 1) * (r - 1)) continue;
      if (mod(dx * 3 + dz * 5 + y * 7, 7) !== 0) continue;
      block(TX + dx, y, TZ + dz, (y + dx) % 2 ? RED : GOLD);
    }
  }
}
block(TX, 17, TZ, GOLD);
cube(-10, 1, 11, -8, 2, 13, RED);