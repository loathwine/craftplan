// xmas-tree-opus — prompt:
// a decorated Christmas tree with a star on top...

const TZ = 2;
function hsh(a, b, c) { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); }
function dist(x, z) { return Math.sqrt(x * x + (z - TZ) * (z - TZ)); }

// ---- clear site (AIR is free) ----
for (let y = 0; y <= 14; y++) disk(0, y, TZ, 15, AIR);
cube(8, 0, -10, 17, 14, -1, AIR);

// ---- snowy ground ----
disk(0, -1, 0, 15, SNOW);
disk(12, -1, -5, 5, SNOW);

// ---- tree skirt ----
disk(0, 0, TZ, 8, RED);
for (let x = -9; x <= 9; x++) for (let z = TZ - 9; z <= TZ + 9; z++) {
  const d = dist(x, z);
  if (d > 7.2 && d <= 8.5) block(x, 0, z, (Math.floor((Math.atan2(z - TZ, x) + 4) * 4) % 2) ? WHITE : GOLD);
}

// ---- trunk ----
cylinder(0, 1, TZ, 1.6, 6, OAK_LOG);

// ---- tree tiers: [yBottom, yTop, rBottom, rTop] ----
const TIERS = [[3, 9, 10, 4.5], [8, 14, 8.2, 3.5], [13, 19, 6.3, 2.5], [18, 23, 4.5, 1.5], [22, 25, 2.8, 0.4]];
function radiusAt(y) {
  let r = -1, base = false;
  for (const [a, b, rb, rt] of TIERS) if (y >= a && y <= b) {
    const rr = rb + (rt - rb) * (y - a) / (b - a);
    if (rr > r) { r = rr; base = (y - a) <= 1; }
  }
  return [r, base];
}
const surface = [];
disk(0, 3, TZ, 7, LEAVES);
for (let y = 3; y <= 25; y++) {
  const [r, base] = radiusAt(y);
  if (r < 0) continue;
  const RR = Math.ceil(r + 1);
  for (let x = -RR; x <= RR; x++) for (let z = TZ - RR; z <= TZ + RR; z++) {
    const d = dist(x, z);
    const ang = Math.atan2(z - TZ, x);
    const rr = r + 0.7 * Math.sin(ang * 7 + y * 0.9) * Math.min(1, r / 4);
    if (d <= rr + 0.01 && (d > rr - 2.3 || y === 25)) {
      const n = hsh(x, y, z);
      let id = n < 0.3 ? GREEN : LEAVES;
      if (base && d > rr - 1 && n > 0.45) id = SNOW;
      block(x, y, z, id);
      if (d > rr - 1 && d > 0.5 && y < 24) surface.push([x, y, z, d]);
    }
  }
}

// ---- garlands: gold strand + candy-cane strand spiralling up ----
for (let s = 0; s < 2; s++) {
  let k = 0;
  for (let t = 0; t <= 1; t += 0.0012) {
    const y = Math.round(4 + t * 19);
    const [r] = radiusAt(y);
    const a = t * Math.PI * 2 * 3.2 + s * Math.PI;
    const rr = r + 0.4;
    const x = Math.round(Math.cos(a) * rr), z = TZ + Math.round(Math.sin(a) * rr);
    k++;
    block(x, y, z, s === 0 ? GOLD : ((Math.floor(k / 12) % 2) ? RED : WHITE));
  }
}

// ---- ornaments, baubles, fairy lights ----
const PAL = [RED, GOLD, LIGHT_BLUE, MAGENTA, IRON, PURPLE, RED, GOLD, BLUE, ORANGE];
let gi = 0;
for (const [x, y, z, d] of surface) {
  const n = hsh(z, x * 2, y + 7);
  if (n < 0.085) {
    const col = PAL[Math.floor(hsh(x, z, y) * PAL.length) % PAL.length];
    const ox = Math.round(x * (d + 1) / d), oz = TZ + Math.round((z - TZ) * (d + 1) / d);
    block(x, y, z, col);
    block(ox, y, oz, col);
    if (n < 0.025) { block(ox, y + 1, oz, IRON); block(ox, y - 1, oz, col); }
  } else if (n < 0.1) {
    block(x, y, z, gi % 3 === 0 ? GLOWSTONE : (gi % 3 === 1 ? NEON_RED : YELLOW));
    gi++;
  } else if (n > 0.985) {
    block(x, y, z, NEON_BLUE);
  }
}

// ---- star on top (faces north) ----
block(0, 26, TZ, GOLD);
const SC = 29.3, RO = 3.7, RI = 1.55;
const poly = [];
for (let i = 0; i < 10; i++) {
  const a = Math.PI / 2 + i * Math.PI / 5;
  const r = i % 2 ? RI : RO;
  poly.push([Math.cos(a) * r, Math.sin(a) * r]);
}
function inStar(px, py) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
for (let x = -4; x <= 4; x++) for (let y = 25; y <= 33; y++) {
  const px = x, py = y - SC;
  if (inStar(px, py) || inStar(px * 0.92, py * 0.92)) {
    const core = Math.sqrt(px * px + py * py) < 1.3;
    block(x, y, TZ - 1, core ? GLOWSTONE : GOLD);
    block(x, y, TZ, GOLD);
    if (!core) block(x, y, TZ + 1, GOLD);
  }
}

// ---- presents ----
function present(x0, z0, w, d, h, col, rib) {
  const x1 = x0 + w - 1, z1 = z0 + d - 1, y1 = h - 1;
  cube(x0, 0, z0, x1, y1, z1, col);
  const cx = Math.floor((x0 + x1) / 2), cz = Math.floor((z0 + z1) / 2);
  for (let y = 0; y <= y1; y++) { block(cx, y, z0, rib); block(cx, y, z1, rib); block(x0, y, cz, rib); block(x1, y, cz, rib); }
  line(cx, y1, z0, cx, y1, z1, rib);
  line(x0, y1, cz, x1, y1, cz, rib);
  block(cx, y1 + 1, cz, rib);
  block(cx - 1, y1 + 1, cz, rib);
  block(cx + 1, y1 + 1, cz, rib);
}
present(-7, -6, 3, 3, 3, RED, GOLD);
present(-3, -8, 4, 3, 2, BLUE, WHITE);
present(2, -7, 3, 3, 4, PURPLE, YELLOW);
present(6, -4, 2, 2, 2, YELLOW, RED);
present(-10, -2, 3, 3, 3, WHITE, RED);
present(8, 0, 3, 4, 3, MAGENTA, WHITE);
present(-1, -12, 2, 2, 2, CYAN, MAGENTA);
present(-5, -11, 3, 2, 2, LIME, RED);
present(-9, 7, 3, 3, 3, LIGHT_BLUE, IRON);
present(6, 7, 3, 3, 2, ORANGE, GREEN);
present(4, -11, 2, 2, 3, RED, WHITE);

// ---- snowman (faces north) ----
sphere(12, 2, -5, 3, SNOW);
sphere(12, 6, -5, 2.4, SNOW);
sphere(12, 9, -5, 2, SNOW);
block(11, 10, -6, BLACK); block(13, 10, -6, BLACK);
block(12, 9, -7, ORANGE); block(12, 9, -8, ORANGE);
block(11, 8, -6, BLACK); block(13, 8, -6, BLACK); block(12, 8, -7, BLACK);
block(12, 6, -7, BLACK); block(12, 4, -7, BLACK); block(12, 2, -8, BLACK);
for (let x = 9; x <= 15; x++) for (let z = -8; z <= -2; z++) {
  const d = Math.sqrt((x - 12) * (x - 12) + (z + 5) * (z + 5));
  if (d > 1.2 && d <= 2.5) block(x, 7, z, RED);
}
block(13, 6, -8, RED); block(13, 5, -8, RED); block(13, 4, -8, WHITE);
disk(12, 11, -5, 2, BLACK);
cylinder(12, 12, -5, 1.3, 3, BLACK);
for (let x = 10; x <= 14; x++) for (let z = -7; z <= -3; z++) {
  if (Math.sqrt((x - 12) * (x - 12) + (z + 5) * (z + 5)) <= 1.3) block(x, 12, z, RED);
}
line(10, 6, -5, 7, 8, -5, BROWN); block(7, 9, -5, BROWN); block(6, 8, -5, BROWN);
line(14, 6, -5, 16, 9, -4, BROWN);

// ---- candy cane ----
for (let y = 0; y <= 5; y++) block(8, y, -9, y % 2 ? WHITE : RED);
block(8, 6, -9, RED); block(9, 7, -9, WHITE); block(10, 6, -9, RED); block(10, 5, -9, WHITE);

// ---- lamp post ----
disk(-10, 0, -7, 1, BLACK);
line(-10, 1, -7, -10, 7, -7, BLACK);
cube(-11, 8, -8, -9, 8, -6, BLACK);
block(-10, 9, -7, GLOWSTONE);
block(-11, 9, -7, GLASS); block(-9, 9, -7, GLASS); block(-10, 9, -8, GLASS); block(-10, 9, -6, GLASS);
cube(-11, 10, -8, -9, 10, -6, BLACK);
block(-10, 11, -7, BLACK);
block(-10, 5, -8, RED); block(-10, 4, -8, RED); block(-10, 5, -9, GREEN);