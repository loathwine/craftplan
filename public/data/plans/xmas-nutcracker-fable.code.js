// xmas-nutcracker-fable — prompt:
// a nutcracker soldier...

// ================= NUTCRACKER SOLDIER =================
// Front faces NORTH (-Z). Scene: nutcracker on a toy plinth, the Mouse King and
// minions, gifts, a toy drum, candy canes and giant walnuts.

function bx(x1, y1, z1, x2, y2, z2, id) {
  cube(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2),
       Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2), id);
}
function shellBox(x1, y1, z1, x2, y2, z2, id) {
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++)
        if (x === x1 || x === x2 || y === y1 || y === y2 || z === z1 || z === z2)
          block(x, y, z, id);
}
function rectRing(x1, y, z1, x2, z2, id) {
  for (let x = x1; x <= x2; x++)
    for (let z = z1; z <= z2; z++)
      if (x === x1 || x === x2 || z === z1 || z === z2) block(x, y, z, id);
}
function disc(cx, y, cz, r, id, rin) {
  const R = Math.ceil(r) + 1;
  for (let dx = -R; dx <= R; dx++)
    for (let dz = -R; dz <= R; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= r + 0.3 && (rin === undefined || d > rin + 0.3)) block(cx + dx, y, cz + dz, id);
    }
}

// ---------------- SITE PREP: thin out the forest around the stage ----------------
cube(-15, 1, -16, 15, 8, 9, AIR);
cube(-15, 2, -22, 15, 8, -17, AIR);
const stumps = [[14,-22],[8,-20],[1,-13],[-1,-10],[3,-10],[-6,-8],[-7,-5],[7,-2],[8,-1],
  [-15,0],[-6,-1],[-6,1],[0,1],[-15,2],[8,3],[15,3],[-7,4],[-7,5],[-2,7],[-10,8],[-7,8],
  [-6,9],[1,-7],[4,-3]];
for (const p of stumps) { block(p[0], 0, p[1], AIR); block(p[0], 1, p[1], AIR); }
block(0, 1, -20, AIR);
block(15, 1, -19, AIR);

// ---------------- PLINTH ----------------
for (let x = -9; x <= 9; x++)
  for (let z = -9; z <= 9; z++) {
    const d = Math.sqrt(x * x + z * z);
    if (d <= 8.3 && d > 6.3 && x >= -2 && z <= 2) block(x, -1, z, OBSIDIAN);
  }
disc(0, 0, 0, 8, OBSIDIAN, 6);
disc(0, 1, 0, 4, GREEN);
disc(0, 1, 0, 5, RED, 4);
disc(0, 1, 0, 6, GREEN, 5);
disc(0, 1, 0, 7, GOLD, 6);
const lamps = [[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5],[-5,-5]];
for (const l of lamps) block(l[0], 1, l[1], GLOWSTONE);

// ---------------- BOOTS + TROUSERS ----------------
for (const s of [-1, 1]) {
  const x1 = s < 0 ? -4 : 1, x2 = s < 0 ? -1 : 4, xo = s < 0 ? -4 : 4;
  cube(x1, 2, -2, x2, 5, 1, OBSIDIAN);        // boot shaft
  cube(x1, 2, -4, x2, 3, -3, OBSIDIAN);       // toe
  cube(x1 + 1, 5, -2, x1 + 2, 5, -2, GOLD);   // gold tassel notch
  cube(x1, 6, -2, x2, 9, 1, BLUE);            // trousers
  cube(xo, 6, -2, xo, 9, -2, GOLD);           // side stripe
}

// ---------------- COAT ----------------
shellBox(-5, 10, -2, 5, 19, 2, RED);
cube(-5, 10, -3, 5, 10, -3, GOLD);            // hem trim front
cube(-5, 10, 3, 5, 10, 3, GOLD);              // hem trim back
cube(-4, 7, 2, -1, 9, 2, RED);                // coat tails
cube(1, 7, 2, 4, 9, 2, RED);
rectRing(-5, 12, -2, 5, 2, OBSIDIAN);         // belt
cube(-1, 12, -3, 1, 12, -3, GOLD);            // buckle
const frogs = [[14, 3], [16, 4], [18, 4]];
for (const f of frogs) {
  const y = f[0], w = f[1];
  cube(-w, y, -2, w, y, -2, GOLD);
  block(-w, y, -3, GOLD); block(w, y, -3, GOLD); block(0, y, -3, GOLD);
}

// ---------------- ARMS ----------------
// west arm: at attention
cube(-8, 13, -1, -6, 19, 1, RED);
cube(-8, 12, -1, -6, 12, 1, GOLD);
cube(-8, 10, -1, -6, 11, 1, WHITE);
// east arm: bent forward, presenting a sword
cube(6, 14, -1, 8, 19, 1, RED);
cube(6, 14, -5, 8, 16, -2, RED);
cube(6, 14, -6, 8, 16, -6, GOLD);
cube(6, 14, -8, 8, 16, -7, WHITE);
block(7, 13, -8, BROWN);                      // grip below fist
block(7, 12, -8, GOLD);                       // pommel
cube(5, 17, -8, 9, 17, -8, GOLD);             // crossguard
block(7, 17, -9, GOLD); block(7, 17, -7, GOLD);
cube(7, 18, -8, 7, 32, -8, IRON);             // blade
// epaulettes with fringe
for (const s of [-1, 1]) {
  const a = s < 0 ? -9 : 6, b = s < 0 ? -6 : 9, e = s < 0 ? -9 : 9;
  cube(a, 20, -2, b, 20, 2, GOLD);
  cube(a, 19, -2, b, 19, -2, GOLD);
  cube(a, 19, 2, b, 19, 2, GOLD);
  cube(e, 19, -1, e, 19, 1, GOLD);
}

// ---------------- HEAD ----------------
shellBox(-4, 20, -3, 4, 26, 3, SAND);
// white hair: sides, back, and a drape down the back
cube(-5, 20, -1, -5, 26, 3, SNOW);
cube(5, 20, -1, 5, 26, 3, SNOW);
cube(-5, 20, 4, 5, 26, 4, SNOW);
cube(-4, 17, 3, 4, 19, 3, SNOW);
// eyebrows
cube(-3, 25, -4, -1, 25, -4, BLACK);
cube(1, 25, -4, 3, 25, -4, BLACK);
// eyes
for (const s of [-1, 1]) {
  block(3 * s, 24, -3, WHITE);
  block(2 * s, 24, -3, OBSIDIAN);
  block(1 * s, 24, -3, WHITE);
  block(2 * s, 23, -3, PINK);                 // rosy cheeks
  block(3 * s, 23, -3, PINK);
  block(4 * s, 23, -4, BLACK);                // curled moustache tips
}
// nose
block(0, 24, -4, SAND); block(0, 23, -4, SAND); block(0, 23, -5, SAND);
// moustache
cube(-3, 22, -4, 3, 22, -4, BLACK);
// mouth: red lips, big white teeth
cube(-3, 20, -3, 3, 21, -3, RED);
cube(-2, 21, -3, 2, 21, -3, WHITE);
// beard
cube(-4, 19, -3, 4, 19, -3, SNOW);
cube(-2, 18, -3, 2, 18, -3, SNOW);
cube(-1, 17, -3, 1, 17, -3, SNOW);
cube(-2, 19, -4, 2, 19, -4, SNOW);
cube(-1, 18, -4, 1, 18, -4, SNOW);
block(0, 17, -4, SNOW);
cube(-4, 20, -4, -4, 21, -4, SNOW);
cube(4, 20, -4, 4, 21, -4, SNOW);

// ---------------- SHAKO HAT ----------------
shellBox(-4, 27, -3, 4, 32, 3, BLACK);
rectRing(-5, 27, -4, 5, 4, OBSIDIAN);         // brim
cube(-3, 27, -5, 3, 27, -5, OBSIDIAN);        // visor
rectRing(-4, 28, -3, 4, 3, GOLD);             // hat band
rectRing(-4, 32, -3, 4, 3, GOLD);             // top trim
block(0, 31, -4, GOLD);                       // badge
cube(-1, 30, -4, 1, 30, -4, GOLD);
block(0, 29, -4, GOLD);
block(0, 30, -4, NEON_RED);                   // jewel
block(0, 32, -4, WHITE);                      // plume
cube(-1, 33, -4, 1, 33, -3, WHITE);

// ---------------- JAW LEVER (back) ----------------
for (let i = 0; i < 8; i++) {
  const y = 16 - i, z = 3 + Math.ceil(i / 2);
  cube(-1, y, z, 1, y, z, PLANKS);
}
cube(-1, 8, 7, 1, 8, 7, GOLD);

// ---------------- MOUSE KING (west foreground) ----------------
const mx = -10, mz = -8;
block(-12, 0, -10, GRASS); block(-8, 0, -5, GRASS);
cube(mx - 2, 1, mz - 1, mx + 2, 5, mz + 2, GRAY);            // body
cube(mx - 1, 2, mz - 1, mx + 1, 4, mz - 1, LIGHT_GRAY);      // belly
cube(mx - 2, 1, mz - 2, mx - 1, 1, mz - 2, PINK);            // feet
cube(mx + 1, 1, mz - 2, mx + 2, 1, mz - 2, PINK);
cube(mx - 2, 6, mz - 2, mx + 2, 9, mz + 1, GRAY);            // head
cube(mx - 1, 6, mz - 3, mx + 1, 7, mz - 3, LIGHT_GRAY);      // snout
block(mx, 7, mz - 4, PINK);                                  // nose
block(mx, 6, mz - 4, WHITE);                                 // tooth
block(mx - 1, 8, mz - 2, NEON_RED);                          // wicked eyes
block(mx + 1, 8, mz - 2, NEON_RED);
for (const s of [-1, 1]) {                                   // big ears
  const ex = mx + 3 * s;
  cube(ex - 1, 9, mz, ex + 1, 11, mz, GRAY);
  block(ex, 10, mz, PINK);
}
cube(mx - 1, 10, mz - 1, mx + 1, 10, mz + 1, GOLD);          // crown
block(mx - 1, 11, mz - 1, GOLD); block(mx + 1, 11, mz - 1, GOLD);
block(mx - 1, 11, mz + 1, GOLD); block(mx + 1, 11, mz + 1, GOLD);
block(mx, 10, mz - 1, RED);
cube(mx - 2, 2, mz + 3, mx + 2, 6, mz + 3, RED);             // cape
cube(mx - 2, 1, mz + 3, mx + 2, 1, mz + 3, WHITE);           // ermine trim
cube(mx - 2, 6, mz + 2, mx + 2, 6, mz + 2, RED);             // collar
cube(mx - 3, 3, mz, mx - 3, 4, mz, GRAY);                    // west arm
block(mx + 3, 4, mz - 1, GRAY);                              // sword arm
block(mx + 4, 4, mz - 1, GRAY);
block(mx + 4, 3, mz - 1, GOLD);                              // pommel
block(mx + 4, 5, mz - 1, GOLD);                              // guard
block(mx + 4, 5, mz - 2, GOLD); block(mx + 4, 5, mz, GOLD);
block(mx + 4, 6, mz - 1, IRON); block(mx + 4, 7, mz - 1, IRON);
block(mx + 5, 8, mz - 1, IRON); block(mx + 5, 9, mz - 1, IRON);
block(mx + 6, 10, mz - 1, IRON); block(mx + 6, 11, mz - 1, IRON);
// tail curling west
block(mx - 1, 1, mz + 4, PINK); block(mx - 2, 1, mz + 5, PINK);
block(mx - 3, 1, mz + 5, PINK); block(mx - 4, 1, mz + 5, PINK);
block(mx - 5, 2, mz + 5, PINK); block(mx - 5, 3, mz + 4, PINK);

// ---------------- MOUSE MINIONS ----------------
function minion(x, g, z, t) {
  cube(x - 1, g, z - 1, x + 1, g + 2, z + 1, GRAY);
  block(x, g + 1, z - 1, LIGHT_GRAY);
  cube(x - 1, g + 3, z - 2, x + 1, g + 4, z, GRAY);
  block(x, g + 3, z - 3, PINK);
  block(x - 1, g + 4, z - 2, OBSIDIAN);
  block(x + 1, g + 4, z - 2, OBSIDIAN);
  block(x - 2, g + 5, z - 1, GRAY); block(x - 1, g + 5, z - 1, GRAY);
  block(x + 2, g + 5, z - 1, GRAY); block(x + 1, g + 5, z - 1, GRAY);
  block(x, g, z + 2, PINK); block(x + t, g, z + 3, PINK); block(x + 2 * t, g, z + 3, PINK);
}
minion(-6, 1, -14, 1);
minion(-14, 0, -12, -1);

// ---------------- GIANT WALNUTS ----------------
function nut(cx, cy, cz) {
  for (let dx = -2; dx <= 2; dx++)
    for (let dy = -2; dy <= 2; dy++)
      for (let dz = -2; dz <= 2; dz++)
        if (dx * dx + dy * dy + dz * dz <= 4.5)
          block(cx + dx, cy + dy, cz + dz, dx === 0 ? PLANKS : BROWN);
}
nut(4, 1, -11);
nut(-3, 1, -12);
// cracked half shell with the kernel showing
for (let dx = -2; dx <= 2; dx++)
  for (let dy = -2; dy <= 0; dy++)
    for (let dz = -2; dz <= 2; dz++) {
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 4.5) continue;
      if (d2 > 1.5) block(dx, 1 + dy, -15 + dz, BROWN);
      else if (dy === 0) block(dx, 1, -15 + dz, PLANKS);
    }

// ---------------- GIFTS ----------------
// big purple gift with gold ribbon (east foreground)
cube(10, 1, -12, 14, 5, -8, PURPLE);
cube(12, 1, -12, 12, 5, -8, GOLD);
cube(10, 1, -10, 14, 5, -10, GOLD);
// lime gift stacked on top, red ribbon + bow
cube(11, 6, -11, 13, 8, -9, LIME);
cube(12, 6, -11, 12, 8, -9, RED);
cube(11, 6, -10, 13, 8, -10, RED);
cube(11, 9, -10, 13, 9, -10, RED);
block(11, 10, -10, RED); block(13, 10, -10, RED);
// low orange gift in front
cube(9, 1, -16, 12, 3, -14, ORANGE);
cube(10, 1, -16, 11, 3, -14, WHITE);
cube(9, 1, -15, 12, 3, -15, WHITE);
cube(10, 4, -15, 11, 4, -15, WHITE);
// cyan gift on the west side
cube(-14, 1, 0, -11, 4, 3, CYAN);
cube(-13, 1, 0, -12, 4, 3, MAGENTA);
cube(-14, 1, 1, -11, 4, 2, MAGENTA);
cube(-13, 5, 1, -12, 5, 2, MAGENTA);

// ---------------- TOY DRUM (east) ----------------
const dcx = 12, dcz = -2;
for (let ax = -3; ax <= 3; ax++)
  for (let az = -3; az <= 3; az++) {
    const d = Math.sqrt(ax * ax + az * az);
    if (d > 3.3) continue;
    const X = dcx + ax, Z = dcz + az;
    block(X, 0, Z, GRASS);
    if (d > 2.3) {
      const k = Math.round((Math.atan2(az, ax) + Math.PI) / (Math.PI / 8));
      block(X, 1, Z, GOLD);
      for (let y = 2; y <= 4; y++) block(X, y, Z, (k + y) % 2 === 0 ? WHITE : RED);
      block(X, 5, Z, GOLD);
    } else {
      block(X, 5, Z, WHITE);
    }
  }
cube(10, 6, -3, 13, 6, -3, PLANKS);           // drumsticks
cube(11, 6, -1, 14, 6, -1, PLANKS);
block(10, 6, -3, BROWN); block(14, 6, -1, BROWN);

// ---------------- CANDY CANES (flanking, behind) ----------------
function cane(px, s) {
  const col = (t) => (Math.floor(t / 2) % 2 === 0 ? RED : WHITE);
  for (let y = 0; y <= 10; y++) bx(px, y, 5, px + s, y, 6, col(y));
  for (let i = 0; i <= 4; i++) bx(px + s * i, 11, 5, px + s * i, 12, 6, col(11 + i));
  for (let j = 0; j < 2; j++) bx(px + s * 3, 10 - j, 5, px + s * 4, 10 - j, 6, col(16 + j));
}
cane(11, 1);
cane(-11, -1);