// xmas-sleigh-fable — prompt:
// Santa's sleigh pulled by flying reindeer...

// ---------- helpers ----------
const hsh = (a, b, c) => { const n = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return n - Math.floor(n); };
function dline(x1, y1, z1, x2, y2, z2, f) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1));
  for (let i = 0; i <= n; i++) {
    const t = n === 0 ? 0 : i / n;
    block(Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t), Math.round(z1 + (z2 - z1) * t), f(i));
  }
}
function ell(cx, cy, cz, rx, ry, rz, f) {
  for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++)
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++)
      for (let z = Math.ceil(cz - rz); z <= Math.floor(cz + rz); z++) {
        const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
        if (a * a + b * b + c * c <= 1) block(x, y, z, f(x, y, z));
      }
}
function rdisk(cx, y, cz, r, f) {
  const R = Math.ceil(r);
  for (let dx = -R; dx <= R; dx++)
    for (let dz = -R; dz <= R; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= r) block(cx + dx, y, cz + dz, f(dx, dz, d));
    }
}

// ---------- clear a yard + cabin plot in the forest ----------
cube(-5, 0, 3, 10, 11, 15, AIR);
cube(-5, 0, -6, 10, 9, 2, AIR);

// =====================================================
// SLEIGH (flying, heading east / +X)
// =====================================================
// gift sack (drawn first so sleigh walls trim it)
ell(-19, 17, 0, 2.6, 2.6, 2.6, () => BROWN);

// floor + seat
cube(-21, 12, -2, -11, 12, 2, RED);
cube(-17, 13, -2, -14, 13, 2, PLANKS);

// side panels with swooping profile and gold trim
const tops = [18, 17, 16, 15, 14, 14, 14, 14, 15, 16, 17];
for (let i = 0; i < tops.length; i++) {
  const x = -21 + i;
  for (const s of [-3, 3]) {
    cube(x, 12, s, x, tops[i], s, RED);
    block(x, tops[i], s, GOLD);
  }
}
// snowflake emblem on tall rear quarter
for (const s of [-3, 3]) {
  block(-20, 15, s, WHITE); block(-21, 15, s, WHITE); block(-19, 15, s, WHITE);
  block(-20, 16, s, WHITE); block(-20, 14, s, WHITE);
}
// back wall + curled lip
cube(-21, 13, -2, -21, 17, 2, RED);
cube(-21, 18, -2, -21, 18, 2, GOLD);
cube(-22, 19, -3, -21, 19, 3, GOLD);
// front wall + curled dash
cube(-11, 13, -2, -11, 16, 2, RED);
cube(-10, 16, -3, -10, 17, 3, RED);
cube(-10, 18, -3, -10, 18, 3, GOLD);
// runners, struts, scrolls, lanterns
for (const s of [-3, 3]) {
  cube(-21, 10, s, -11, 10, s, GOLD);
  block(-22, 11, s, GOLD);
  block(-10, 11, s, GOLD); block(-9, 12, s, GOLD); block(-9, 13, s, GOLD); block(-9, 14, s, GOLD); block(-10, 15, s, GOLD);
  block(-20, 11, s, GOLD); block(-16, 11, s, GOLD); block(-12, 11, s, GOLD);
  block(-9, 18, s, GLOWSTONE);
}

// presents spilling out of the sack
cube(-20, 19, -1, -19, 20, 0, GREEN); block(-20, 21, -1, RED);
cube(-18, 19, 0, -18, 20, 1, BLUE); block(-18, 21, 1, YELLOW);
block(-19, 19, 2, PURPLE); block(-19, 20, 2, GOLD);
block(-20, 20, 1, RED); block(-20, 21, 1, WHITE); block(-20, 22, 1, RED); block(-20, 23, 1, WHITE); block(-19, 23, 1, RED);

// ---------- Santa ----------
cube(-16, 14, -1, -14, 17, 1, RED);
cube(-16, 15, -1, -14, 15, 1, BLACK);
block(-14, 15, 0, GOLD);
block(-14, 16, 0, WHITE);
cube(-16, 18, -1, -14, 20, 1, SAND);
cube(-16, 18, -1, -16, 19, 1, WHITE);          // hair
cube(-14, 18, -1, -14, 18, 1, WHITE);          // beard
block(-15, 18, -1, WHITE); block(-15, 18, 1, WHITE);
cube(-13, 17, -1, -13, 18, 1, WHITE);
cube(-14, 17, -1, -14, 17, 1, WHITE);
block(-13, 19, 0, PINK);                       // nose
block(-14, 20, -1, BLACK); block(-14, 20, 1, BLACK); // eyes
cube(-16, 21, -1, -14, 21, 1, WHITE);          // hat brim
cube(-16, 22, -1, -14, 22, 1, RED);
cube(-16, 23, -1, -15, 23, 1, RED);
block(-16, 24, 0, RED); block(-17, 24, 0, RED);
block(-18, 23, 0, WHITE);                      // pompom
for (const s of [-2, 2]) {
  block(-15, 17, s, RED); block(-14, 18, s, RED); block(-13, 18, s, RED);
  block(-12, 19, s, BLACK);                    // mittens
}

// =====================================================
// REINDEER
// =====================================================
function reindeer(x0, y0, z0, o) {
  const L = (x, y, z, b) => block(x0 + x, y0 + y, z0 + z, b);
  const C = (a, b, c, d, e, f, g) => cube(x0 + a, y0 + b, z0 + c, x0 + d, y0 + e, z0 + f, g);
  C(0, 0, -1, 4, 2, 1, BROWN);                 // body
  C(1, 0, 0, 3, 0, 0, SAND);                   // belly
  C(1, 2, -1, 3, 2, 1, o.blanket);             // blanket
  for (const s of [-1, 1]) { C(1, 1, s, 3, 1, s, o.blanket); L(2, 1, s, GOLD); }
  L(-1, 2, 0, WHITE);                          // tail
  C(5, 1, -1, 5, 2, 1, WHITE);                 // fluffy chest
  C(4, 3, -1, 5, 3, 1, RED);                   // collar
  C(4, 4, -1, 5, 4, 1, BROWN);                 // neck
  L(6, 2, 0, GOLD);                            // bell
  C(5, 5, -1, 7, 6, 1, BROWN);                 // head
  C(8, 5, -1, 8, 5, 1, SAND);                  // muzzle
  if (o.rudolph) { L(8, 5, 0, NEON_RED); L(9, 5, 0, NEON_RED); } else L(8, 5, 0, BLACK);
  L(7, 6, -1, BLACK); L(7, 6, 1, BLACK);       // eyes
  L(4, 6, -1, BROWN); L(4, 6, 1, BROWN);       // ears
  for (const s of [-1, 1]) {                   // antlers
    L(6, 7, s, PLANKS); L(6, 8, s, PLANKS); L(5, 9, s, PLANKS); L(7, 9, s, PLANKS);
    L(4, 10, 2 * s, PLANKS); L(7, 10, 2 * s, PLANKS);
  }
  const FS = [[4, -1], [5, -2], [6, -2], [7, -3]], FT = [[4, -1], [5, -2], [4, -3]];
  const HS = [[0, -1], [-1, -2], [-2, -3]], HT = [[0, -1], [0, -2], [1, -3]];
  const leg = (pts, s) => pts.forEach((p, i) => L(p[0], p[1], s, i === pts.length - 1 ? BLACK : BROWN));
  if (o.gait) { leg(FS, -1); leg(HS, -1); leg(FT, 1); leg(HT, 1); }
  else { leg(FT, -1); leg(HT, -1); leg(FS, 1); leg(HS, 1); }
}

// team banks toward the camera: far (south) deer ride 2 higher
reindeer(-7, 14, -5, { blanket: GREEN, gait: 1 });
reindeer(-7, 16, 5, { blanket: RED, gait: 0 });
reindeer(3, 18, -5, { blanket: RED, gait: 0 });
reindeer(3, 20, 5, { blanket: GREEN, gait: 1 });
reindeer(13, 22, 0, { blanket: GREEN, gait: 1, rudolph: true });

// harness: jingle-bell trace + wooden yokes + reins
const bells = i => (i % 3 === 2 ? GOLD : RED);
dline(-9, 16, 0, -3, 18, 0, bells);
dline(-3, 18, 0, 7, 22, 0, bells);
dline(7, 22, 0, 12, 23, 0, bells);
dline(-3, 17, -3, -3, 19, 3, () => OAK_LOG);
dline(7, 21, -3, 7, 23, 3, () => OAK_LOG);
block(-3, 18, 0, GOLD); block(7, 22, 0, GOLD);
dline(-11, 19, -2, -3, 19, -4, () => BLACK);
dline(-11, 19, 2, -3, 21, 4, () => BLACK);

// stardust falling from the runners
for (let x = -22; x <= -11; x++)
  for (const s of [-3, 3])
    for (let y = 4; y <= 9; y++) {
      const k = hsh(x, y, s);
      if (k < 0.4 * (y - 3) / 6) block(x, y, s, k < 0.03 ? GLOWSTONE : (hsh(x, s, y) < 0.5 ? GOLD : YELLOW));
    }
// a present that bounced out
cube(-20, 7, 6, -19, 8, 7, BLUE); block(-20, 8, 6, YELLOW); block(-19, 8, 7, YELLOW);

// =====================================================
// MOON + STARS (backdrop, south)
// =====================================================
const craters = [[4, 27, 1.6], [12, 17, 2.1], [13, 27, 1.2], [3, 18, 1.3], [9, 23, 1.2], [15, 22, 1]];
for (let dx = -10; dx <= 10; dx++)
  for (let dy = -10; dy <= 10; dy++) {
    const d2 = dx * dx + dy * dy;
    const x = 8 + dx, y = 22 + dy;
    if (d2 <= 81) block(x, y, 22, MARBLE);
    if (d2 <= 106) {
      let m = MARBLE;
      for (const c of craters) { const ex = x - c[0], ey = y - c[1]; if (ex * ex + ey * ey <= c[2] * c[2]) m = LIGHT_GRAY; }
      if (m === MARBLE && hsh(x, y, 5) < 0.035) m = GLOWSTONE;
      block(x, y, 21, m);
    }
  }
[[-20, 30], [-15, 26], [-10, 31], [-19, 23], [-6, 28], [-12, 22], [21, 30], [20, 24], [-4, 33], [-21, 33], [16, 33], [-8, 24]]
  .forEach((p, i) => block(p[0], p[1], 22, i % 3 === 0 ? YELLOW : GLOWSTONE));

// =====================================================
// CLOUDS (background layer behind the sleigh)
// =====================================================
const cloud = (cx, cy, cz, rx, ry, rz) => ell(cx, cy, cz, rx, ry, rz, (x, y) => (y < cy - ry * 0.45 ? LIGHT_GRAY : WHITE));
cloud(-17, 15, 13, 4, 2.5, 3);
cloud(-12, 16, 14, 4.5, 3, 3);
cloud(-8, 14, 13, 3, 2, 2.5);
cloud(-14, 18, 14, 3, 2, 2.5);
cloud(-2, 13, 19, 4, 2, 1.5);
cloud(1, 14, 19, 3, 2, 1.5);
cloud(18, 14, 17, 3.5, 2, 2);
cloud(15, 13, 18, 3, 1.5, 2);

// =====================================================
// GROUND SCENE: snowy cabin Santa just visited
// =====================================================
// snow blanket
cube(-5, -1, -6, 10, -1, 4, SNOW);
cube(-5, -1, 5, -4, -1, 15, SNOW);
cube(10, -1, 5, 10, -1, 15, SNOW);
cube(-3, -1, 14, 9, -1, 15, SNOW);
// path to the door
cube(3, -1, -6, 3, -1, 4, COBBLE);

// cabin
cube(-3, -1, 5, 9, -1, 13, PLANKS);
cube(-3, 0, 5, 9, 4, 5, OAK_LOG);
cube(-3, 0, 13, 9, 4, 13, OAK_LOG);
cube(-3, 0, 6, -3, 4, 12, OAK_LOG);
cube(9, 0, 6, 9, 4, 12, OAK_LOG);
for (let y = 5; y <= 9; y++) { cube(-3, y, y, -3, y, 18 - y, PLANKS); cube(9, y, y, 9, y, 18 - y, PLANKS); }
for (let i = 0; i <= 5; i++) {
  const y = 5 + i;
  for (const z of (i === 5 ? [9] : [4 + i, 14 - i])) {
    cube(-4, y, z, 10, y, z, BRICK);
    cube(-4, y + 1, z, 10, y + 1, z, SNOW);
  }
}
// christmas lights along the eave + icicles
const lights = [RED, GREEN, YELLOW, BLUE];
for (let x = -4; x <= 10; x++) {
  if ((x + 4) % 2 === 0) block(x, 5, 4, lights[((x + 4) / 2) % 4]);
  if (x !== 3) {
    const k = hsh(x, 5, 4);
    if (k < 0.45) block(x, 4, 4, ICE);
    if (k < 0.15) block(x, 3, 4, ICE);
  }
}
// door, wreath, glowing windows with green shutters
cube(3, 0, 5, 3, 1, 5, RED);
block(3, 2, 5, GREEN);
cube(-1, 1, 5, 0, 2, 5, GLOWSTONE);
cube(6, 1, 5, 7, 2, 5, GLOWSTONE);
cube(-2, 1, 5, -2, 2, 5, GREEN); cube(1, 1, 5, 1, 2, 5, GREEN);
cube(5, 1, 5, 5, 2, 5, GREEN); cube(8, 1, 5, 8, 2, 5, GREEN);
cube(-3, 1, 8, -3, 2, 10, GLASS);
cube(9, 1, 8, 9, 2, 10, GLASS);
block(-3, 7, 9, GLOWSTONE); block(9, 7, 9, GLOWSTONE);
// chimney with smoke
cube(6, 6, 7, 7, 12, 8, BRICK);
cube(6, 13, 7, 7, 13, 8, COBBLE);
block(6, 14, 7, STEAM); block(7, 14, 8, STEAM);
// woodpile
cube(-4, 0, 7, -4, 1, 10, OAK_LOG);
cube(-4, 2, 7, -4, 2, 10, SNOW);

// decorated Christmas tree in the yard
const TX = -2, TZ = -2;
cube(TX, 0, TZ, TX, 1, TZ, OAK_LOG);
const orn = [RED, GOLD, BLUE, YELLOW, MAGENTA];
[[2, 3], [3, 2.3], [4, 2.3], [5, 1.5], [6, 1.5], [7, 1]].forEach(t => {
  const y = t[0], r = t[1];
  rdisk(TX, y, TZ, r, (dx, dz, d) => {
    if (d > r - 1) {
      const k = hsh(dx + 7, y, dz + 3);
      if (k < 0.24) return orn[Math.floor(k / 0.24 * 5)];
      if (k < 0.42) return SNOW;
    }
    return GREEN;
  });
});
block(TX, 8, TZ, GREEN);
block(TX, 9, TZ, GLOWSTONE);
// presents under the tree
cube(-1, 0, -5, 0, 1, -4, RED); block(-1, 2, -5, GOLD);
cube(-4, 0, -5, -4, 0, -4, BLUE);
block(-3, 0, -5, PURPLE);
block(-5, 0, -3, YELLOW);

// snowman
ell(7, 1, -3, 2.2, 2.2, 2.2, () => SNOW);
cube(6, 3, -4, 8, 3, -2, RED);
block(8, 2, -4, RED);
cube(6, 4, -4, 8, 6, -2, SNOW);
block(6, 6, -4, BLACK); block(8, 6, -4, BLACK);
block(7, 5, -5, ORANGE);
block(7, 1, -5, BLACK); block(7, 2, -4, BLACK);
cube(6, 7, -4, 8, 7, -2, BLACK);
cube(7, 8, -3, 7, 9, -3, BLACK);
block(5, 2, -3, OAK_LOG); block(4, 3, -3, OAK_LOG);
block(9, 2, -3, OAK_LOG); block(10, 3, -3, OAK_LOG);

// front fence with lantern gate posts
const posts = [-5, -2, 2, 4, 7, 10];
for (let x = -5; x <= 10; x++) {
  if (x === 3) continue;
  if (posts.indexOf(x) >= 0) {
    cube(x, 0, -6, x, 1, -6, OAK_LOG);
    block(x, 2, -6, (x === 2 || x === 4) ? GLOWSTONE : SNOW);
  } else {
    block(x, 1, -6, PLANKS);
  }
}