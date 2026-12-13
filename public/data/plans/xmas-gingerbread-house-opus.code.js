// xmas-gingerbread-house-opus — prompt:
// a gingerbread house...

const W = 8, Z0 = -3, Z1 = 9, H = 6;
const CANDY = [RED, LIME, YELLOW, PURPLE, CYAN, ORANGE, PINK, BLUE];
const cc = i => CANDY[((i % CANDY.length) + CANDY.length) % CANDY.length];

// ---------- site prep: clear trees, lay a snowy "cake board" ----------
cube(-16, 0, -13, 18, 10, 13, AIR);
cube(-16, -1, -13, 18, -1, 13, SNOW);

// ---------- main house walls (gingerbread) ----------
cube(-W, 0, Z0, W, H, Z0, BROWN);
cube(-W, 0, Z1, W, H, Z1, BROWN);
cube(-W, 0, Z0, -W, H, Z1, BROWN);
cube(W, 0, Z0, W, H, Z1, BROWN);

// gable triangles front & back
for (let x = -W; x <= W; x++) {
  const top = 14 - Math.abs(x);
  if (top >= H + 1) {
    line(x, H + 1, Z0, x, top, Z0, BROWN);
    line(x, H + 1, Z1, x, top, Z1, BROWN);
  }
}

// icing base band
for (let x = -W - 1; x <= W + 1; x++) {
  if (Math.abs(x) > 1) block(x, 0, Z0 - 1, WHITE);
  block(x, 0, Z1 + 1, WHITE);
}
for (let z = Z0; z <= Z1; z++) { block(-W - 1, 0, z, WHITE); block(W + 1, 0, z, WHITE); }

// icing piped corners
for (const sx of [-1, 1]) {
  line(sx * W, 0, Z0 - 1, sx * W, H, Z0 - 1, WHITE);
  line(sx * (W + 1), 0, Z0, sx * (W + 1), H, Z0, WHITE);
  line(sx * W, 0, Z1 + 1, sx * W, H, Z1 + 1, WHITE);
  line(sx * (W + 1), 0, Z1, sx * (W + 1), H, Z1, WHITE);
}

// candy-button belts front & back
for (let x = -W; x <= W; x++) {
  block(x, H, Z0 - 1, (x & 1) ? cc(x + 3) : WHITE);
  block(x, H, Z1 + 1, (x & 1) ? cc(x) : WHITE);
}

// ---------- front windows (warm glow, icing cross, green shutters) ----------
for (const xc of [-5, 5]) {
  cube(xc - 1, 2, Z0, xc + 1, 4, Z0, GLOWSTONE);
  line(xc, 2, Z0, xc, 4, Z0, WHITE);
  line(xc - 1, 3, Z0, xc + 1, 3, Z0, WHITE);
  line(xc - 2, 1, Z0 - 1, xc + 2, 1, Z0 - 1, WHITE);
  line(xc - 2, 5, Z0 - 1, xc + 2, 5, Z0 - 1, WHITE);
  line(xc - 2, 2, Z0 - 1, xc - 2, 4, Z0 - 1, GREEN);
  line(xc + 2, 2, Z0 - 1, xc + 2, 4, Z0 - 1, GREEN);
  block(xc - 2, 3, Z0 - 1, LIME);
  block(xc + 2, 3, Z0 - 1, LIME);
}

// side windows
for (const sx of [-1, 1]) {
  for (const zc of [1, 5]) {
    cube(sx * W, 2, zc, sx * W, 3, zc + 1, GLOWSTONE);
  }
}

// ---------- door ----------
cube(-1, 0, Z0, 1, 3, Z0, RED);
block(0, 3, Z0, GLOWSTONE);
block(0, 1, Z0, PINK);
block(1, 1, Z0, GOLD);
line(-2, 0, Z0, -2, 4, Z0, WHITE);
line(2, 0, Z0, 2, 4, Z0, WHITE);
line(-1, 4, Z0, 1, 4, Z0, WHITE);

// ---------- main roof ----------
for (let z = Z0 - 2; z <= Z1 + 2; z++) {
  for (let x = -9; x <= 9; x++) {
    const ax = Math.abs(x), y = 16 - ax;
    const edge = z === Z0 - 2 || z === Z1 + 2;
    let top = BROWN, under = BROWN;
    if (edge || ax === 9) { top = WHITE; under = WHITE; }
    else if (ax % 3 === 0) top = WHITE;
    else if (ax % 3 === 1 && (z & 1) === 0) top = WHITE;
    else if (ax % 3 === 2 && ((z + (x > 0 ? 0 : 2)) & 3) === 0) top = cc((z >> 2) + ax);
    block(x, y, z, top);
    block(x, y - 1, z, under);
  }
}

// front gable edge drips (candy lights) + back drips
for (let x = -8; x <= 8; x++) {
  const ax = Math.abs(x);
  block(x, 14 - ax, Z0 - 2, (x & 1) ? cc(x + 8) : WHITE);
  if (x % 4 === 0) block(x, 13 - ax, Z0 - 2, ICE);
  if ((x & 1) === 0) block(x, 14 - ax, Z1 + 2, WHITE);
}

// eave icicles
for (let z = Z0 - 2; z <= Z1 + 2; z++) {
  for (const sx of [-9, 9]) {
    if ((z & 1) === 0) block(sx, 5, z, WHITE);
    if ((z & 3) === 2) block(sx, 4, z, ICE);
  }
}

// side window sills / lintels (after icicles)
for (const sx of [-1, 1]) {
  for (const zc of [1, 5]) {
    line(sx * (W + 1), 1, zc - 1, sx * (W + 1), 1, zc + 2, WHITE);
    line(sx * (W + 1), 4, zc - 1, sx * (W + 1), 4, zc + 2, WHITE);
  }
}

// ridge gumdrops
for (let z = Z0 - 1; z <= Z1 + 1; z += 2) block(0, 17, z, cc(z + 2));

// golden star on the front apex
block(0, 17, Z0 - 2, GOLD);
block(0, 18, Z0 - 2, GOLD);
block(-1, 18, Z0 - 2, GOLD);
block(1, 18, Z0 - 2, GOLD);
block(0, 19, Z0 - 2, GOLD);

// chimney with steam
cube(4, 9, 5, 5, 15, 6, BRICK);
cube(3, 16, 4, 6, 16, 7, WHITE);
block(3, 15, 5, WHITE); block(6, 15, 6, WHITE); block(4, 15, 4, WHITE);
block(4, 17, 5, STEAM);
block(5, 17, 6, STEAM);
block(5, 18, 5, STEAM);

// ---------- front gable ornaments ----------
// big peppermint swirl
for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
  if (dx * dx + dy * dy > 5) continue;
  let c = WHITE;
  if (dx !== 0 || dy !== 0) c = (Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI / 3)) % 2) ? RED : WHITE;
  block(dx, 11 + dy, Z0 - 1, c);
}
// gumdrops on gable
block(-5, 8, Z0 - 1, LIME); block(-3, 8, Z0 - 1, YELLOW);
block(3, 8, Z0 - 1, PURPLE); block(5, 8, Z0 - 1, CYAN);

// ---------- striped porch awning on candy-cane posts ----------
for (let z = Z0 - 3; z <= Z0 - 1; z++) {
  for (let x = -2; x <= 2; x++) {
    const ax = Math.abs(x), top = 7 - ax;
    const col = (z & 1) === 0 ? RED : WHITE;
    block(x, top, z, col);
    block(x, top - 1, z, col);
  }
}
for (const px of [-2, 2]) for (let y = 0; y <= 3; y++) block(px, y, Z0 - 3, (y & 1) ? WHITE : RED);
block(0, 5, Z0 - 3, GOLD);

// ---------- peppermint path ----------
for (let z = -13; z <= Z0 - 1; z++) for (let x = -1; x <= 1; x++) block(x, -1, z, ((x + z) & 1) ? WHITE : PINK);
for (let z = -11; z <= -7; z++) {
  block(-2, 0, z, (z & 1) ? WHITE : cc(z));
  block(2, 0, z, (z & 1) ? WHITE : cc(z + 3));
}

// ---------- candy canes lining the path ----------
function cane(x, z, dir) {
  for (let y = 0; y <= 3; y++) block(x, y, z, (y & 1) ? WHITE : RED);
  block(x, 4, z, WHITE);
  block(x + dir, 4, z, RED);
  block(x + dir, 3, z, WHITE);
}
cane(-3, -7, 1); cane(-3, -9, 1);
cane(3, -7, -1); cane(3, -9, -1);

// ---------- candy-cane gate arch + gumdrop fence ----------
const archPts = new Set();
for (let t = 0; t <= Math.PI + 1e-9; t += Math.PI / 48) {
  archPts.add(Math.round(4 * Math.cos(t)) + ',' + Math.round(4 + 4 * Math.sin(t)));
}
for (let y = 0; y < 4; y++) { archPts.add('4,' + y); archPts.add('-4,' + y); }
for (const k of archPts) {
  const [x, y] = k.split(',').map(Number);
  block(x, y, -12, ((x + y) & 1) ? WHITE : RED);
}
block(0, 9, -12, GOLD);
block(-1, 9, -12, GREEN); block(1, 9, -12, GREEN);

for (let x = -15; x <= 17; x++) {
  if (Math.abs(x) <= 4) continue;
  block(x, 0, -12, WHITE);
  if ((x & 1) === 0) block(x, 1, -12, cc(x >> 1));
}

// ---------- gingerbread people ----------
function figure(xc, z, rows, map) {
  rows.forEach((row, i) => {
    const y = rows.length - 1 - i;
    for (let j = 0; j < row.length; j++) {
      const ch = row[j];
      if (ch === '.') continue;
      block(xc - 4 + j, y, z, map[ch]);
      block(xc - 4 + j, y, z + 1, BROWN);
    }
  });
}
const gmap = { '#': BROWN, 'W': WHITE, 'K': BLACK, 'R': RED, 'G': LIME, 'P': PINK };
figure(8, -10, [
  "...###...",
  "..#####..",
  "..#K#K#..",
  "..##W##..",
  "#..###..#",
  "WW##R##WW",
  "..##G##..",
  "..##R##..",
  "..##.##..",
  ".##...##.",
  "WW.....WW",
], gmap);
figure(-8, -10, [
  "..P###P..",
  "..#####..",
  "..#K#K#..",
  "..##R##..",
  "#..###..#",
  "WW#PPP#WW",
  "...PWP...",
  "..PPPPP..",
  ".PWPWPWP.",
  "...#.#...",
  "..WW.WW..",
], gmap);

// ---------- frosted Christmas tree (west) ----------
const TX = -13, TZ = -5;
line(TX, 0, TZ, TX, 1, TZ, OAK_LOG);
const tiers = [[2, 3.2], [3, 2.3], [4, 2.7], [5, 1.8], [6, 2.1], [7, 1.3], [8, 1.1], [9, 0.5]];
const ORN = [RED, GOLD, CYAN, YELLOW, MAGENTA, WHITE];
for (const [y, r] of tiers) {
  for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
    const d2 = dx * dx + dz * dz;
    if (d2 > r * r) continue;
    let col = GREEN;
    if (d2 > (r - 1) * (r - 1) && (((dx * 7 + dz * 13 + y * 5) % 4 + 4) % 4) === 0) col = ORN[(dx + dz + y + 20) % ORN.length];
    block(TX + dx, y, TZ + dz, col);
  }
}
block(TX, 10, TZ, GLOWSTONE);
block(TX - 1, 10, TZ, GOLD); block(TX + 1, 10, TZ, GOLD);
block(TX, 11, TZ, GOLD); block(TX, 10, TZ - 1, GOLD);

// ---------- giant lollipops ----------
function lollipop(x, z, h, r, c1, c2) {
  line(x, 0, z, x, h, z, WHITE);
  const cy = h + r;
  for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
    const d2 = dx * dx + dy * dy;
    if (d2 > r * r + 1.2) continue;
    const s = Math.sqrt(d2) + Math.atan2(dy, dx) / Math.PI;
    block(x + dx, cy + dy, z, (Math.floor(s) & 1) ? c2 : c1);
  }
}
lollipop(-14, 0, 5, 2, RED, WHITE);
lollipop(14, -2, 5, 2, CYAN, PINK);

// ---------- gumdrops scattered in the snow ----------
function gumdrop(x, z, c) { disk(x, 0, z, 1, c); block(x, 1, z, c); }
gumdrop(-6, -6, LIME);
gumdrop(6, -6, RED);
gumdrop(-11, 3, PURPLE);
gumdrop(11, -3, YELLOW);
gumdrop(10, 10, ORANGE);
gumdrop(-11, 9, CYAN);

// ---------- little gingerbread shed (east, behind) ----------
const S0 = 3, S1 = 7;
cube(12, 0, S0, 16, 3, S0, BROWN);
cube(12, 0, S1, 16, 3, S1, BROWN);
cube(12, 0, S0, 12, 3, S1, BROWN);
cube(16, 0, S0, 16, 3, S1, BROWN);
for (let x = 12; x <= 16; x++) {
  const a = Math.abs(x - 14);
  for (let y = 4; y <= 5 - a; y++) { block(x, y, S0, BROWN); block(x, y, S1, BROWN); }
}
block(14, 0, S0, RED); block(14, 1, S0, RED); block(14, 2, S0, WHITE);
block(13, 2, S0, GLOWSTONE); block(15, 2, S0, GLOWSTONE);
block(14, 4, S0, PINK);
for (let z = S0 - 1; z <= S1 + 1; z++) {
  for (let x = 11; x <= 17; x++) {
    const a = Math.abs(x - 14), y = 7 - a;
    const edge = z === S0 - 1 || z === S1 + 1;
    let top = PINK;
    if (a === 3 || a === 0 || edge) top = WHITE;
    else if (a === 2 && (z & 1)) top = cc(z + x);
    block(x, y, z, top);
    block(x, y - 1, z, (a === 3 || edge) ? WHITE : BROWN);
  }
  if ((z & 1) === 0) { block(11, 2, z, WHITE); block(17, 2, z, WHITE); }
}
for (let x = 12; x <= 16; x += 2) block(x, 5 - Math.abs(x - 14), S0 - 1, (x === 14) ? RED : WHITE);
line(12, 0, S0 - 1, 16, 0, S0 - 1, WHITE);