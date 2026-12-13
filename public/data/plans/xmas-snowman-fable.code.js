// xmas-snowman-fable — prompt:
// a snowman with a top hat and a carrot nose...

// Snowman with a top hat and a carrot nose — facing NORTH (-Z)
// Extras: baby snowman, snowy pine with gifts, street lamp, sled, broom, bird.

// ---------- helpers (own cell map so the budget is exact) ----------
const cells = new Map();
let solid = 0;
const CAP = 3900;
function put(x, y, z, id) {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
  const k = x + ',' + y + ',' + z;
  if (!cells.has(k)) { if (solid >= CAP) return; solid++; }
  cells.set(k, [x, y, z, id]);
}
function has(x, y, z) { return cells.has(x + ',' + y + ',' + z); }
function frontZ(x, y) {
  for (let z = -22; z <= 22; z++) if (has(x, y, z)) return z;
  return 0;
}
function ball(cx, cy, cz, r, id, thick) {
  const inner = thick ? r - thick : -1;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz));
        if (d <= r && d > inner) put(x, y, z, id);
      }
}
function dsk(cx, y, cz, r, id) {
  for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++)
      if ((x - cx) * (x - cx) + (z - cz) * (z - cz) <= r * r) put(x, y, z, id);
}
function ln(x1, y1, z1, x2, y2, z2, id) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1), 1);
  for (let i = 0; i <= n; i++)
    put(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, z1 + (z2 - z1) * i / n, id);
}
function hsh(x, y, z) {
  let n = ((x + 40) * 7919 + (y + 40) * 104729 + (z + 40) * 1299709) | 0;
  n ^= n >>> 13; n = Math.imul(n, 1274126177); n ^= n >>> 16;
  return n >>> 0;
}
function mound(cx, base, cz, r) {
  const cy = base - 1.2;
  for (let y = base; y <= base + Math.ceil(r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz));
        if (d <= r) put(x, y, z, SNOW);
      }
}

// ---------- clear the glade (AIR is free) ----------
cylinder(0, 1, 0, 14, 9, AIR);                 // trees around the snowman
cube(-11, 2, -22, 11, 9, -13, AIR);            // view corridor to the north
cube(14, 1, 0, 14, 3, 0, AIR);
cylinder(13, 0, 9, 5, 14, AIR);                // spot for the pine
cylinder(15, 1, 3, 3, 8, AIR);
block(15, 0, 3, AIR);
cylinder(-15, 1, -9, 3, 12, AIR);              // spot for the lamp
const stumps = [[1,-7],[4,-3],[0,1],[7,-2],[8,-1],[8,3],[-2,7],[-1,-10],[3,-10],[1,-13],
  [-6,-8],[-7,-5],[-6,-1],[-6,1],[-7,4],[-7,5],[-7,8],[-6,9],[-10,8],[-5,13]];
for (const [sx, sz] of stumps) block(sx, 0, sz, AIR);
cube(8, 0, -20, 8, 1, -20, AIR);
block(0, 1, -20, AIR);
block(-10, 1, -16, AIR);
block(-10, 1, -13, AIR);

// ---------- the snowman: three snowballs ----------
ball(0, 5.5, 0, 7.0, SNOW, 1.6);
ball(0, 15, 0, 5.2, SNOW, 1.6);
ball(0, 22.5, 0, 4.5, SNOW, 1.6);

// ---------- face ----------
for (const [ex, ey] of [[-2, 24], [-2, 25], [2, 24], [2, 25]])
  put(ex, ey, frontZ(ex, ey), OBSIDIAN);
for (const [mx, my] of [[-3, 22], [-2, 21], [-1, 20], [0, 20], [1, 20], [2, 21], [3, 22]])
  put(mx, my, frontZ(mx, my), BLACK);
// carrot nose
const nz = frontZ(0, 23);
for (let i = 1; i <= 6; i++) {
  const z = nz - i;
  put(0, 23, z, ORANGE);
  if (i <= 3) {
    put(1, 23, z, ORANGE); put(-1, 23, z, ORANGE);
    put(0, 24, z, ORANGE); put(0, 22, z, ORANGE);
  }
}

// ---------- coal buttons ----------
for (const by of [16, 14, 12, 8, 5]) put(0, by, frontZ(0, by) - 1, BLACK);

// ---------- top hat ----------
dsk(0, 27, 0, 5.4, BLACK);                     // brim
for (let z = -2; z <= 2; z++) { put(5, 28, z, BLACK); put(-5, 28, z, BLACK); } // curled sides
for (let y = 28; y <= 33; y++) dsk(0, y, 0, y >= 32 ? 3.9 : 3.5, y <= 29 ? RED : BLACK);
for (let x = -1; x <= 1; x++) { put(x, 28, -3, GOLD); put(x, 29, -3, GOLD); } // buckle
put(2, 30, -3, LEAVES); put(3, 30, -2, LEAVES); put(3, 30, -3, LEAVES); put(2, 31, -3, LEAVES);
put(3, 31, -3, RED); put(3, 31, -2, RED);     // holly berries

// ---------- scarf ----------
for (const [sy, R] of [[17, 5.6], [18, 5.3], [19, 4.8]])
  for (let x = -6; x <= 6; x++)
    for (let z = -6; z <= 6; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= R && d > R - 2.3 && !has(x, sy, z)) {
        const seg = Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * 14);
        put(x, sy, z, seg % 2 ? GREEN : RED);
      }
    }
// knot + hanging tail
put(-3, 17, -5, RED); put(-3, 18, -5, RED); put(-2, 18, -5, RED);
for (let y = 16; y >= 11; y--) {
  const c = y % 2 ? RED : GREEN;
  put(-3, y, -5, c); put(-2, y, -5, c);
}
put(-3, 10, -5, YELLOW); put(-2, 10, -5, YELLOW);
// tail blowing in the wind
const wave = [0, 1, 1, 2];
for (let t = 1; t <= 4; t++) {
  const x = -5 - t, y = 18 + wave[t - 1], z = 1 + Math.floor(t / 2);
  const c = t % 2 ? GREEN : RED;
  put(x, y, z, c); put(x, y + 1, z, c);
}
put(-10, 20, 3, YELLOW); put(-10, 21, 3, YELLOW);

// ---------- stick arms ----------
// east arm, raised and waving
ln(4, 16, -1, 11, 21, -2, OAK_LOG);
ln(11, 21, -2, 13, 22, -2, OAK_LOG);
ln(11, 21, -2, 12, 24, -2, OAK_LOG);
ln(11, 22, -2, 10, 24, -3, OAK_LOG);
// cardinal perched on the arm
put(8, 20, -2, RED); put(8, 20, -1, RED); put(8, 20, 0, RED);
put(8, 21, -2, RED); put(8, 21, -3, ORANGE);
// west arm, holding a broom
ln(-4, 14, -1, -12, 13, -3, OAK_LOG);
ln(-9, 14, -2, -10, 16, -2, OAK_LOG);
put(-12, 13, -4, OAK_LOG); put(-13, 13, -4, OAK_LOG); put(-14, 13, -4, OAK_LOG); put(-14, 13, -3, OAK_LOG);
// broom
ln(-13, 1, -3, -13, 17, -3, PLANKS);
for (let x = -14; x <= -12; x++) put(x, 18, -3, RED);
for (let y = 19; y <= 22; y++) {
  const w = y >= 21 ? 2 : 1;
  for (let x = -13 - w; x <= -13 + w; x++) put(x, y, -3, YELLOW);
  for (let x = -14; x <= -12; x++) put(x, y, -2, YELLOW);
}
put(-15, 23, -3, YELLOW); put(-13, 23, -3, YELLOW); put(-11, 23, -3, YELLOW);

// ---------- snowy ground ----------
for (let x = -14; x <= 14; x++)
  for (let z = -15; z <= 13; z++) {
    const dz = z + 1;
    const d = Math.sqrt(x * x + dz * dz);
    const a = Math.atan2(dz, x);
    const R = 11 + 1.2 * Math.sin(3 * a + 1) + 0.8 * Math.sin(5 * a + 2);
    if (d <= R) {
      put(x, -1, z, SNOW);
      if (x <= -8 || x >= 10 || (z <= -12 && x <= 0)) put(x, 0, z, SNOW);
      else if (Math.sqrt(x * x + z * z) <= 6.3) put(x, 0, z, SNOW);
    }
  }

// ---------- baby snowman (front-east) ----------
const bx = 10, bz = -5;
ball(bx, 1.5, bz, 3.2, SNOW);
ball(bx, 6, bz, 2.6, SNOW);
ball(bx, 10, bz, 2.3, SNOW);
put(bx - 1, 11, frontZ(bx - 1, 11), BLACK);
put(bx + 1, 11, frontZ(bx + 1, 11), BLACK);
const bnz = frontZ(bx, 10);
put(bx, 10, bnz - 1, ORANGE); put(bx, 10, bnz - 2, ORANGE);
put(bx, 6, frontZ(bx, 6), BLACK);
put(bx, 2, frontZ(bx, 2), BLACK);
for (let x = bx - 3; x <= bx + 3; x++)
  for (let z = bz - 3; z <= bz + 3; z++) {
    const d = Math.sqrt((x - bx) * (x - bx) + (z - bz) * (z - bz));
    if (d <= 2.7 && !has(x, 8, z)) put(x, 8, z, BLUE);
  }
put(bx + 1, 7, frontZ(bx + 1, 7) - 1, BLUE);
put(bx + 1, 6, frontZ(bx + 1, 6) - 1, BLUE);
dsk(bx, 12, bz, 2.0, BLUE);                    // beanie
dsk(bx, 13, bz, 1.2, BLUE);
put(bx, 14, bz, YELLOW);                       // pompom
ln(bx - 2, 6, bz, bx - 4, 8, bz - 1, OAK_LOG);
ln(bx + 2, 6, bz, bx + 4, 8, bz - 1, OAK_LOG);

// ---------- snowy pine with lights (back-east) ----------
const px = 13, pz = 9;
dsk(px, -1, pz - 1, 5.5, SNOW);
ln(px, -1, pz, px, 2, pz, OAK_LOG);
const tiers = [[2, 4.3], [3, 3.3], [4, 3.7], [5, 2.7], [6, 3.1], [7, 2.1], [8, 2.5], [9, 1.5], [10, 1.9], [11, 1.0], [12, 0.5]];
const leafCells = [];
for (const [y, r] of tiers)
  for (let x = px - 5; x <= px + 5; x++)
    for (let z = pz - 5; z <= pz + 5; z++) {
      const d = Math.sqrt((x - px) * (x - px) + (z - pz) * (z - pz));
      if (d > r) continue;
      let id = LEAVES;
      const h = hsh(x, y, z);
      if (r > 1.2 && d > r - 1.1 && h % 5 === 0) id = [RED, GOLD, GLOWSTONE, RED][(h >>> 4) % 4];
      put(x, y, z, id);
      leafCells.push([x, y, z]);
    }
put(px, 13, pz, GLOWSTONE);                    // star
for (const [x, y, z] of leafCells)
  if (!has(x, y + 1, z) && hsh(x, y + 7, z) % 4 !== 0) put(x, y + 1, z, SNOW);

// ---------- gifts ----------
for (let x = 11; x <= 13; x++)
  for (let y = 0; y <= 2; y++)
    for (let z = 2; z <= 4; z++) put(x, y, z, (x === 12 || z === 3) ? GOLD : RED);
put(11, 3, 3, GOLD); put(13, 3, 3, GOLD);
for (let x = 7; x <= 9; x++)
  for (let y = 0; y <= 1; y++)
    for (let z = 4; z <= 5; z++) put(x, y, z, x === 8 ? YELLOW : BLUE);
for (let x = 14; x <= 15; x++)
  for (let y = 0; y <= 1; y++)
    for (let z = 5; z <= 6; z++) put(x, y, z, PURPLE);
put(14, 2, 5, GOLD);

// ---------- street lamp (front-west) ----------
const lx = -15, lz = -9;
dsk(lx, -1, lz, 2.6, SNOW);
put(lx + 1, 0, lz, COBBLE); put(lx - 1, 0, lz, COBBLE); put(lx, 0, lz + 1, COBBLE); put(lx, 0, lz - 1, COBBLE);
ln(lx, 0, lz, lx, 7, lz, BLACK);
put(lx, 8, lz, BLACK); put(lx + 1, 8, lz, BLACK); put(lx - 1, 8, lz, BLACK); put(lx, 8, lz + 1, BLACK); put(lx, 8, lz - 1, BLACK);
for (let y = 9; y <= 10; y++)
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++) {
      const id = (dx === 0 && dz === 0) ? GLOWSTONE : (dx !== 0 && dz !== 0) ? BLACK : GLASS;
      put(lx + dx, y, lz + dz, id);
    }
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) put(lx + dx, 11, lz + dz, BLACK);
put(lx, 12, lz, SNOW); put(lx + 1, 12, lz, SNOW); put(lx - 1, 12, lz, SNOW); put(lx, 12, lz + 1, SNOW); put(lx, 12, lz - 1, SNOW);

// ---------- sled (foreground) ----------
for (let x = -4; x <= 0; x++) {
  put(x, 0, -11, IRON); put(x, 0, -9, IRON);
  for (let z = -11; z <= -9; z++) put(x, 1, z, z === -10 ? RED : PLANKS);
}
put(1, 0, -11, IRON); put(1, 1, -11, IRON); put(1, 0, -9, IRON); put(1, 1, -9, IRON);

// ---------- snowball pile ----------
put(3, 0, -11, SNOW); put(4, 0, -11, SNOW); put(3, 0, -10, SNOW); put(4, 0, -10, SNOW); put(4, 1, -10, SNOW);

// ---------- snow drifts ----------
mound(-5, 0, 10, 3.2);
mound(5, 0, 11, 2.8);
mound(-10, 1, -4, 2.6);

// ---------- emit ----------
for (const c of cells.values()) block(c[0], c[1], c[2], c[3]);