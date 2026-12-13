// xmas-santa-chimney-opus — prompt:
// Santa Claus climbing down a chimney...

// Santa Claus stuck climbing down the chimney of a snowy Falu-red cottage.
// His sack of toys sits on the roof, the sleigh is parked on the ridge, and the reindeer (Rudolph in front) are taking off.
const H = (x, y, z) => {
  let h = (x * 374761393 + y * 668265263 + z * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function ell(cx, cy, cz, rx, ry, rz, fn) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const b = typeof fn === 'function' ? fn(x, y, z, dx, dy, dz) : fn;
          if (b != null) block(x, y, z, b);
        }
      }
}
function tube(x1, y1, z1, x2, y2, z2, r, fn) {
  const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1, z2 - z1) * 2) + 1;
  const R = Math.ceil(r);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t, pz = z1 + (z2 - z1) * t;
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) {
      if (a * a + b * b + c * c > r * r) continue;
      const id = typeof fn === 'function' ? fn(t) : fn;
      block(Math.round(px + a), Math.round(py + b), Math.round(pz + c), id);
    }
  }
}

// ---------- clear trees out of the camera view and the house footprint ----------
cube(-20, 2, -22, 20, 12, -13, AIR);
cube(-18, 1, -12, 18, 12, -3, AIR);
cube(-13, 1, -3, 13, 16, 14, AIR);
for (const [x, y, z] of [[14, 0, -22], [8, 0, -20], [18, 1, -21], [0, 1, -20], [15, 1, -19], [-10, 1, -16],
  [-19, 0, -14], [1, 0, -13], [14, 1, -13], [18, 0, -13]]) cube(x, y, z, x, 1, z, AIR);

// ---------- snowy front yard ----------
cube(-18, 0, -12, 18, 0, -3, SNOW);
for (let x = -18; x <= 18; x++) block(x, -1, -12, SNOW);
for (let z = -12; z <= -3; z++) { block(-18, -1, z, SNOW); block(18, -1, z, SNOW); }
for (let x = -18; x <= 18; x++) for (let z = -12; z <= -4; z++)
  if (H(x, 1, z) < 0.06 && Math.abs(x) > 2) block(x, 1, z, SNOW);
// cobble path from the door
for (let z = -12; z <= -3; z++) for (let x = -1; x <= 1; x++)
  block(x, 0, z, H(x, 0, z) < 0.25 ? SNOW : (H(x, 9, z) < 0.5 ? COBBLE : STONE));
// path lanterns
for (const z of [-5, -10]) for (const x of [-3, 3]) {
  block(x, 1, z, BLACK); block(x, 2, z, BLACK); block(x, 3, z, GLOWSTONE); block(x, 4, z, BLACK);
}

// ---------- cottage ----------
for (let y = -1; y <= 0; y++) {
  for (let x = -11; x <= 11; x++) { block(x, y, -2, COBBLE); block(x, y, 12, COBBLE); }
  for (let z = -1; z <= 11; z++) { block(-11, y, z, COBBLE); block(11, y, z, COBBLE); }
}
cube(-10, 0, -1, 10, 0, 3, PLANKS); // floor seen through the windows
// Falu-red walls with white trim
for (let y = 1; y <= 7; y++) {
  const id = y === 7 ? WHITE : RED;
  for (let x = -11; x <= 11; x++) { block(x, y, -2, id); block(x, y, 12, id); }
  for (let z = -1; z <= 11; z++) { block(-11, y, z, id); block(11, y, z, id); }
}
for (let y = 1; y <= 7; y++) for (const [x, z] of [[-11, -2], [11, -2], [-11, 12], [11, 12]]) block(x, y, z, WHITE);
// gables
for (let i = 0; i <= 7; i++) for (let z = -2 + i; z <= 12 - i; z++) {
  block(-11, 7 + i, z, RED); block(11, 7 + i, z, RED);
}
for (const x of [-11, 11]) {
  for (const [dy, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) block(x, 10 + dy, 5 + dz, WHITE);
  block(x, 10, 5, GLASS);
}

// front windows with white frames, snowy sills and green shutters
function frontWindow(x1, x2) {
  const mid = Math.round((x1 + x2) / 2);
  for (let x = x1 - 1; x <= x2 + 1; x++) for (let y = 1; y <= 5; y++) block(x, y, -2, WHITE);
  for (let x = x1; x <= x2; x++) for (let y = 2; y <= 4; y++) block(x, y, -2, (x === mid || y === 3) ? WHITE : GLASS);
  for (let x = x1 - 1; x <= x2 + 1; x++) block(x, 1, -3, SNOW);
  for (let y = 2; y <= 4; y++) { block(x1 - 2, y, -3, GREEN); block(x2 + 2, y, -3, GREEN); }
}
frontWindow(-8, -4);
frontWindow(4, 8);
// side windows
for (const x of [-11, 11]) for (const zc of [2, 8]) {
  for (let z = zc - 2; z <= zc + 2; z++) for (let y = 1; y <= 5; y++) block(x, y, z, WHITE);
  for (let z = zc - 1; z <= zc + 1; z++) for (let y = 2; y <= 4; y++) block(x, y, z, z === zc || y === 3 ? WHITE : GLASS);
}
// advent star and candles in the left window
block(-6, 4, -1, GLOWSTONE); block(-6, 3, -1, YELLOW);
for (const x of [-8, -7, -5, -4]) block(x, 1, -1, WHITE);
block(-8, 2, -1, GLOWSTONE); block(-4, 2, -1, GLOWSTONE);
// door + wreath
for (let x = -2; x <= 2; x++) for (let y = 1; y <= 6; y++) block(x, y, -2, WHITE);
cube(-1, 1, -2, 1, 5, -2, BROWN);
cube(0, 1, -2, 0, 5, -2, OAK_LOG);
block(1, 2, -3, GOLD);
for (const [x, y] of [[-1, 3], [-1, 4], [-1, 5], [1, 3], [1, 4], [1, 5], [0, 3], [0, 5]]) block(x, y, -3, GREEN);
block(-1, 3, -3, RED); block(1, 5, -3, RED);
block(0, 6, -3, RED); block(-1, 6, -3, RED); block(1, 6, -3, RED);

// inside: fireplace under the chimney with a small fire (Santa's warm welcome)
cube(4, 1, 1, 8, 5, 3, BRICK);
cube(5, 1, 1, 7, 2, 2, AIR);
block(6, 1, 2, FIRE);
cube(4, 3, 0, 8, 3, 0, PLANKS);
block(5, 2, 0, RED); block(7, 2, 0, GREEN);
block(-2, 6, 2, GLOWSTONE);
block(-9, 1, 1, GREEN); block(-9, 2, 1, LEAVES); block(-9, 3, 1, LEAVES); block(-9, 4, 1, YELLOW);

// ---------- stepped gable roof, ridge along X, heavy with snow ----------
for (let i = 0; i <= 8; i++) {
  const y = 7 + i;
  for (const z of i === 8 ? [5] : [-3 + i, 13 - i]) for (let x = -12; x <= 12; x++) {
    let id = SNOW;
    if (Math.abs(x) === 12) id = WHITE;
    else if (H(x, y, z) < 0.16) id = BRICK;
    block(x, y, z, id);
  }
}
for (let i = 0; i <= 7; i++) for (let x = -11; x <= 11; x++)
  if (H(x, 50 + i, 3) < 0.1) block(x, 8 + i, -3 + i, SNOW);
// fairy lights and icicles along the eaves
const lights = [RED, GREEN, YELLOW, BLUE, GLOWSTONE];
for (let x = -12; x <= 12; x++) {
  if (x % 2 === 0) block(x, 6, -3, lights[((x + 12) / 2) % lights.length]);
  else if (H(x, 6, -3) < 0.6) { block(x, 6, -3, ICE); if (H(x, 5, -3) < 0.5) block(x, 5, -3, ICE); }
  if (H(x, 6, 13) < 0.5) block(x, 6, 13, ICE);
}
for (let z = -3; z <= 13; z++) {
  if (H(-12, 6, z) < 0.3) block(-12, 6, z, ICE);
  if (H(12, 6, z) < 0.3) block(12, 6, z, ICE);
}

// ---------- chimney ----------
for (let y = 8; y <= 16; y++) for (let x = 3; x <= 9; x++) for (let z = -1; z <= 5; z++) {
  if (x > 3 && x < 9 && z > -1 && z < 5) continue;
  block(x, y, z, H(x, y, z) < 0.12 ? BROWN : BRICK);
}
for (let x = 3; x <= 9; x++) { block(x, 16, -1, STONE); block(x, 16, 5, STONE); }
for (let z = -1; z <= 5; z++) { block(3, 16, z, STONE); block(9, 16, z, STONE); }
for (let x = 3; x <= 9; x++) block(x, 16, 6, SNOW);

// ---------- Santa, stuck at the belly ----------
ell(6, 20, 2, 3.6, 3.5, 3.2, (x, y, z, dx, dy, dz) => {
  if (y === 19) return BLACK;
  if (x === 6 && dz < -0.6) return WHITE;
  return RED;
});
cube(5, 18, -1, 7, 20, -1, GOLD); block(6, 19, -1, BLACK); // belt buckle
ell(6, 23.3, 2.3, 3.4, 1.8, 2.6, (x, y, z, dx, dy, dz) => (x === 6 && dz < -0.5 ? WHITE : RED));
// head
for (let x = 4; x <= 8; x++) for (let y = 25; y <= 28; y++) for (let z = 0; z <= 4; z++) {
  const ex = (x === 4 || x === 8) ? 1 : 0, ey = (y === 28) ? 1 : 0, ez = (z === 0 || z === 4) ? 1 : 0;
  if (ex + ey + ez >= 2) continue;
  let id = PINK;
  if (z >= 3 || ((x === 4 || x === 8) && z >= 1)) id = WHITE;
  block(x, y, z, id);
}
// big white beard over the chest
ell(6, 22.6, -0.2, 2.8, 3.2, 1.5, (x, y, z) => (y <= 25 ? WHITE : null));
block(6, 19, -2, WHITE); block(6, 20, -2, WHITE);
// face
block(5, 27, -1, BLACK); block(7, 27, -1, BLACK);
block(5, 27, 0, BLACK); block(7, 27, 0, BLACK);
block(4, 27, -1, GOLD); block(6, 27, -1, GOLD); block(8, 27, -1, GOLD); // spectacles
block(5, 28, -1, WHITE); block(7, 28, -1, WHITE);  // bushy brows
block(6, 26, -1, PINK); block(6, 26, -2, PINK);    // nose
block(4, 26, -1, PINK); block(8, 26, -1, PINK);    // rosy cheeks
for (let x = 4; x <= 8; x++) block(x, 25, -1, WHITE); // mustache
block(3, 25, 0, WHITE); block(9, 25, 0, WHITE);
block(5, 25, -2, WHITE); block(7, 25, -2, WHITE);
// hat: fur brim, floppy cone drooping west, pompom
ell(6, 29, 2, 3.2, 0.6, 3.0, WHITE);
ell(6, 30, 2.2, 2.6, 0.5, 2.5, RED);
ell(5.6, 31, 2.5, 2.0, 0.5, 1.9, RED);
ell(5, 32, 2.8, 1.3, 0.5, 1.3, RED);
block(4, 33, 3, RED); block(3, 33, 3, RED); block(2, 32, 3, RED); block(1, 31, 3, RED);
ell(0.6, 30, 3, 1.2, 1.2, 1.2, WHITE);
// left arm braced on the chimney rim
tube(3.5, 23.5, 2, 0.5, 21, 1, 1.15, RED);
tube(0.5, 21, 1, 1.5, 18.6, 0, 1.15, t => (t > 0.7 ? WHITE : RED));
ell(2, 18, -0.2, 1.3, 0.8, 1.3, BLACK);
// right arm waving at the camera
tube(8.5, 23.5, 2, 11, 24.5, 1, 1.15, RED);
tube(11, 24.5, 1, 12, 27.3, 0, 1.15, t => (t > 0.75 ? WHITE : RED));
ell(12.2, 28.6, 0, 0.9, 1.2, 0.9, BLACK);
block(11, 28, -1, BLACK);

// chimney rim (drawn after Santa so it frames the belly)
for (let x = 2; x <= 10; x++) for (let z = -2; z <= 6; z++) {
  if (x >= 4 && x <= 8 && z >= 0 && z <= 4) continue;
  block(x, 17, z, STONE);
  if (H(x, 18, z) < 0.45 && !(x >= 3 && x <= 9 && z >= -1 && z <= 5)) block(x, 18, z, SNOW);
}
// soot puffs from the struggle
block(2, 18, -2, STEAM); block(10, 18, 6, STEAM); block(10, 18, -2, STEAM); block(2, 18, 6, STEAM);

// ---------- sack of toys on the roof ----------
ell(0, 14.5, 2.5, 2.6, 3.2, 2.4, (x, y, z) => (H(x, y, z) < 0.1 ? SAND : BROWN));
ell(0, 17.6, 2.5, 1.3, 0.6, 1.1, GOLD);
cube(-2, 18, 2, -1, 19, 3, GREEN); block(-2, 20, 2, GOLD); block(-1, 20, 3, GOLD); block(-1, 19, 2, GOLD);
cube(1, 18, 2, 2, 20, 3, BLUE); block(1, 21, 2, WHITE); block(2, 21, 3, WHITE); block(1, 19, 2, WHITE); block(2, 19, 2, WHITE);
for (let y = 18; y <= 22; y++) block(0, y, 4, y % 2 ? RED : WHITE);
block(0, 23, 4, RED); block(1, 23, 4, WHITE); block(2, 22, 4, RED);
ell(-1, 19.5, 1.2, 0.8, 0.8, 0.6, BROWN); block(-2, 20, 1, BROWN); block(0, 20, 1, BROWN);
block(-1, 19, 0, BLACK);
// a present tumbling down the roof
cube(-7, 12, 1, -6, 13, 2, PURPLE); block(-7, 14, 1, GOLD); block(-6, 14, 2, GOLD);

// ---------- sleigh parked on the ridge ----------
for (let x = -12; x <= -3; x++) { block(x, 15, 4, GOLD); block(x, 15, 6, GOLD); }
for (const z of [4, 6]) { block(-13, 16, z, GOLD); block(-14, 17, z, GOLD); block(-14, 18, z, GOLD); block(-13, 19, z, GOLD); block(-2, 16, z, GOLD); }
for (let x = -11; x <= -3; x++) for (let z = 3; z <= 7; z++) {
  block(x, 16, z, RED);
  for (let y = 17; y <= 19; y++) if (z === 3 || z === 7 || x === -11 || x === -3) block(x, y, z, y === 19 && (z === 3 || z === 7) ? GOLD : RED);
}
for (let z = 3; z <= 7; z++) {
  block(-11, 20, z, RED); block(-12, 21, z, z === 3 || z === 7 ? GOLD : RED); block(-11, 21, z, GOLD);
  block(-3, 20, z, RED); block(-3, 21, z, RED); block(-3, 22, z, GOLD);
  block(-4, 17, z, GREEN); block(-5, 17, z, GREEN);
}
for (let x = -9; x <= -5; x += 2) block(x, 18, 2, GOLD);
block(-8, 17, 2, GOLD); block(-6, 17, 2, GOLD);
const giftCols = [GREEN, BLUE, PURPLE, YELLOW, WHITE, CYAN, MAGENTA, ORANGE];
for (let x = -10; x <= -6; x++) for (let z = 4; z <= 6; z++) {
  const h = 17 + Math.floor(H(x, 3, z) * 4);
  for (let y = 17; y <= h; y++) block(x, y, z, giftCols[Math.floor(H(x, y, z + 7) * giftCols.length)]);
}
block(-8, 22, 5, GOLD);

// ---------- reindeer taking off westward ----------
function reindeer(bx, by, bz, rudolph) {
  ell(bx, by, bz, 3, 1.5, 1.4, (x, y, z, dx, dy) => (dy < -0.5 ? SAND : BROWN));
  tube(bx - 2, by + 0.5, bz, bx - 3, by + 2.5, bz, 1, BROWN);
  ell(bx - 3.8, by + 3, bz, 1.4, 1, 0.9, BROWN);
  block(bx - 5, by + 3, bz, BROWN); block(bx - 5, by + 2, bz, SAND);
  block(bx - 6, by + 3, bz, rudolph ? NEON_RED : BLACK);
  block(bx - 4, by + 4, bz - 1, BLACK); block(bx - 4, by + 4, bz + 1, BLACK);
  block(bx - 3, by + 4, bz - 1, BROWN); block(bx - 3, by + 4, bz + 1, BROWN);
  for (const s of [-1, 1]) {
    line(bx - 3, by + 4, bz + s, bx - 2, by + 7, bz + 2 * s, PLANKS);
    line(bx - 2, by + 6, bz + 2 * s, bx - 4, by + 7, bz + 2 * s, PLANKS);
    line(bx - 2, by + 7, bz + 2 * s, bx - 1, by + 8, bz + 3 * s, PLANKS);
  }
  for (const s of [-1, 1]) {
    line(bx - 2, by - 1, bz + s, bx - 4, by - 2, bz + s, BROWN);
    line(bx - 4, by - 2, bz + s, bx - 3, by - 3, bz + s, BROWN);
    block(bx - 3, by - 4, bz + s, BLACK);
    line(bx + 2, by - 1, bz + s, bx + 3, by - 2, bz + s, BROWN);
    block(bx + 4, by - 2, bz + s, BLACK);
  }
  block(bx + 3, by + 1, bz, WHITE); block(bx + 4, by + 1, bz, WHITE);
  ell(bx - 2.3, by + 1, bz, 0.7, 1.2, 1.5, RED);
  block(bx - 2, by - 1, bz - 2, GOLD); block(bx - 3, by, bz - 2, GOLD); block(bx - 1, by, bz - 2, GOLD);
  block(bx - 1, by + 1, bz - 2, GOLD);
  line(bx - 1, by + 1, bz, -12, 20, bz < 5 ? 3 : 7, RED);
}
reindeer(-16, 20, 2, true);
reindeer(-16, 17, 8, false);
block(-20, 27, 2, ELECTRIC); block(-20, 14, 8, ELECTRIC); block(-13, 24, 5, ELECTRIC);

// ---------- yard: snowman ----------
ell(-14, 2, -7, 2.3, 2.1, 2.3, SNOW);
ell(-14, 5.2, -7, 1.7, 1.5, 1.7, WHITE);
ell(-14, 7.6, -7, 1.3, 1.3, 1.3, SNOW);
block(-15, 8, -9, BLACK); block(-13, 8, -9, BLACK);
block(-14, 7, -9, ORANGE); block(-14, 7, -10, ORANGE);
block(-14, 5, -9, BLACK); block(-14, 4, -9, BLACK);
ell(-14, 6, -7, 1.8, 0.5, 1.8, RED);
block(-13, 5, -9, RED); block(-13, 4, -9, RED);
ell(-14, 9, -7, 2.3, 0.5, 2.3, BLACK);
cube(-15, 10, -8, -13, 11, -6, BLACK);
cube(-15, 10, -8, -13, 10, -8, RED);
line(-16, 6, -7, -19, 8, -7, OAK_LOG); line(-12, 6, -7, -10, 8, -6, OAK_LOG);
block(-19, 9, -7, OAK_LOG); block(-10, 9, -6, OAK_LOG);

// ---------- yard: decorated spruce ----------
const orn = [RED, GOLD, BLUE, IRON, MAGENTA];
cube(15, 1, -7, 15, 2, -7, OAK_LOG);
for (let y = 3; y <= 14; y++) {
  const r = (15 - y) * 0.3 + 0.3 + ((y % 3) === 0 ? 0.5 : 0);
  ell(15, y, -7, r, 0.5, r, (x, yy, z, dx, dy, dz) => {
    const d = dx * dx + dz * dz;
    if (d > 0.6 && H(x, yy, z) < 0.12) return orn[Math.floor(H(z, yy, x) * orn.length)];
    if (d > 0.7 && H(x, yy + 40, z) < 0.15) return SNOW;
    return H(x, yy, z + 3) < 0.5 ? GREEN : LEAVES;
  });
}
block(15, 15, -7, GOLD); block(15, 16, -7, GLOWSTONE); block(14, 16, -7, GOLD); block(16, 16, -7, GOLD); block(15, 17, -7, GOLD);
cube(12, 1, -9, 13, 2, -8, RED); block(12, 3, -9, GOLD);
cube(17, 1, -10, 18, 1, -9, BLUE); block(17, 2, -10, WHITE);
cube(14, 1, -11, 15, 1, -10, GREEN); block(15, 2, -11, RED);