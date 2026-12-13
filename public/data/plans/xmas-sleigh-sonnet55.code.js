// xmas-sleigh-sonnet55 — prompt:
// Santa's sleigh pulled by flying reindeer...

// ===== Santa's sleigh pulled by flying reindeer =====
let seed = 24681;
function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function ln(a, b, id) { line(a[0], a[1], a[2], b[0], b[1], b[2], id); }

// ---------- BACKGROUND (written first so the build overrides it) ----------
// stars
for (let i = 0; i < 60; i++) {
  const x = ri(-22, 22), y = ri(24, 33), z = ri(-22, 22);
  const r = rnd();
  block(x, y, z, r < 0.2 ? GLOWSTONE : (r < 0.6 ? YELLOW : WHITE));
}
// snowflakes
for (let i = 0; i < 55; i++) {
  block(ri(-22, 22), ri(9, 30), ri(-22, 22), WHITE);
}
// magic dust around the sleigh
for (let i = 0; i < 30; i++) {
  const r = rnd();
  block(ri(-9, 9), ri(8, 15), ri(13, 22), r < 0.4 ? GOLD : (r < 0.7 ? YELLOW : GLOWSTONE));
}
// clouds
function cloud(x, y, z, r) {
  disk(x, y, z, r, WHITE);
  disk(x, y + 1, z, r - 1, WHITE);
  disk(x + r - 1, y, z + 1, r - 1, WHITE);
  disk(x - r + 1, y, z - 1, r - 1, WHITE);
  disk(x, y - 1, z, r - 1, LIGHT_GRAY);
}
cloud(-11, 9, 12, 3);
cloud(12, 8, 18, 3);
cloud(0, 6, 9, 3);
cloud(-13, 13, -4, 4);
cloud(14, 14, -6, 3);
cloud(-11, 15, -16, 3);
cloud(11, 16, -18, 3);
cloud(0, 14, -13, 3);
// crescent moon
sphere(15, 28, 20, 4, GLOWSTONE);
sphere(17, 29, 19, 3, AIR);

// ---------- HARNESS (before reindeer so bodies override ends) ----------
for (const s of [-1, 1]) {
  // Santa's reins to Rudolph
  ln([2 * s, 17, 13], [1 * s, 22, -12], RED);
  // traces
  ln([s * 6, 16, 11], [s * 3, 14, 13], GOLD);
  ln([s * 6, 18, 3], [s * 6, 17, 5], GOLD);
  ln([s * 6, 20, -5], [s * 6, 19, -3], GOLD);
  ln([s * 1, 23, -12], [s * 5, 21, -11], GOLD);
}

// ---------- REINDEER ----------
function reindeer(cx, cy, cz, nose, ph) {
  const R = (x, y, z, id) => block(cx + x, cy + y, cz + z, id);
  const C = (x1, y1, z1, x2, y2, z2, id) => cube(cx + x1, cy + y1, cz + z1, cx + x2, cy + y2, cz + z2, id);
  const L = (x1, y1, z1, x2, y2, z2, id) => line(cx + x1, cy + y1, cz + z1, cx + x2, cy + y2, cz + z2, id);
  // legs (galloping pose)
  for (const s of [-1, 1]) {
    const tuck = (s === ph);
    const hindTuck = (ph !== 0 && s === -ph);
    if (!tuck) {
      L(s, 0, 0, s, -1, -2, BROWN); L(s, -1, -2, s, -2, -3, BROWN); R(s, -2, -3, BLACK);
    } else {
      L(s, 0, 0, s, -2, -1, BROWN); R(s, -3, -1, BLACK);
    }
    if (!hindTuck) {
      L(s, 0, 5, s, -1, 6, BROWN); L(s, -1, 6, s, -2, 7, BROWN); R(s, -2, 7, BLACK);
    } else {
      L(s, 0, 4, s, -2, 5, BROWN); R(s, -3, 5, BLACK);
    }
  }
  // body
  C(-1, 0, 0, 1, 2, 5, BROWN);
  C(-1, 0, 0, 1, 1, 0, WHITE);          // white chest
  C(-1, 0, 2, 1, 2, 2, RED);            // harness band
  R(-1, 1, 2, GOLD); R(1, 1, 2, GOLD);
  R(0, 2, 6, WHITE); R(0, 3, 6, WHITE); R(0, 3, 7, WHITE); // tail
  // neck
  C(-1, 2, -1, 1, 4, 0, BROWN);
  C(-1, 2, -1, 1, 2, -1, WHITE);
  C(-1, 3, -1, 1, 3, -1, RED);          // collar
  R(0, 2, -2, GOLD);                    // bell
  // head
  C(-1, 4, -2, 1, 6, 0, BROWN);
  R(0, 4, -3, LIGHT_GRAY);
  R(0, 5, -3, nose);
  if (nose === NEON_RED) R(0, 5, -4, NEON_RED);
  R(-1, 5, -2, BLACK); R(1, 5, -2, BLACK); // eyes
  // ears
  R(-2, 6, 0, BROWN); R(2, 6, 0, BROWN); R(-3, 7, 0, BROWN); R(3, 7, 0, BROWN);
  // antlers
  for (const s of [-1, 1]) {
    L(s, 7, -1, 2 * s, 8, -1, PLANKS);
    L(2 * s, 8, -1, 3 * s, 9, -1, PLANKS);
    L(3 * s, 9, -1, 3 * s, 11, 0, PLANKS);
    L(2 * s, 8, -1, 2 * s, 10, -2, PLANKS);
    L(3 * s, 9, -1, 4 * s, 11, -1, PLANKS);
    L(2 * s, 8, -1, 2 * s, 8, -3, PLANKS);
    L(3 * s, 11, 0, 2 * s, 11, 1, PLANKS);
  }
}
reindeer(-6, 14, 6, BLACK, 1);
reindeer(6, 14, 6, BLACK, -1);
reindeer(-6, 16, -2, BLACK, -1);
reindeer(6, 16, -2, BLACK, 1);
reindeer(-6, 18, -10, BLACK, 1);
reindeer(6, 18, -10, BLACK, -1);
reindeer(0, 21, -17, NEON_RED, 0); // Rudolph

// ---------- SLEIGH ----------
function gift(x1, y1, z1, x2, y2, z2, col, rib) {
  cube(x1, y1, z1, x2, y2, z2, col);
  const mx = Math.floor((x1 + x2) / 2), mz = Math.floor((z1 + z2) / 2);
  cube(mx, y1, z1, mx, y2, z2, rib);
  cube(x1, y1, mz, x2, y2, mz, rib);
  block(mx, y2 + 1, mz, rib);
}

// sack (before Santa)
sphere(-2, 18, 20, 2, BROWN);
block(-2, 20, 20, RED);

for (const s of [-1, 1]) {
  const x = 3 * s;
  line(x, 10, 22, x, 10, 14, IRON);
  block(x, 10, 13, GOLD); block(x, 11, 12, GOLD); block(x, 12, 12, GOLD); block(x, 13, 13, GOLD); block(x, 14, 13, GOLD);
  block(x, 11, 22, IRON);
  for (const z of [15, 18, 21]) block(x, 11, z, GOLD);
}
// hull
cube(-3, 12, 14, 3, 12, 21, RED);
cube(-2, 11, 15, 2, 11, 20, RED);
cube(-3, 13, 14, -3, 15, 21, RED);
cube(3, 13, 14, 3, 15, 21, RED);
cube(-3, 16, 20, -3, 16, 21, RED);
cube(3, 16, 20, 3, 16, 21, RED);
cube(-3, 13, 14, 3, 16, 14, RED);         // dash
cube(-3, 16, 14, 3, 16, 14, GOLD);
cube(-3, 13, 21, 3, 17, 21, RED);         // back
cube(-3, 17, 21, 3, 17, 21, GOLD);
cube(-3, 15, 14, -3, 15, 21, GOLD);       // rails
cube(3, 15, 14, 3, 15, 21, GOLD);
line(-3, 12, 14, -3, 12, 21, GOLD);
line(3, 12, 14, 3, 12, 21, GOLD);
for (const z of [15, 17, 19]) {
  cube(-3, 13, z, -3, 14, z, WHITE);
  cube(3, 13, z, 3, 14, z, WHITE);
}
// dash ornament (diamond) facing north
block(0, 13, 13, GOLD); block(-1, 14, 13, GOLD); block(1, 14, 13, GOLD); block(0, 15, 13, GOLD); block(0, 14, 13, WHITE);
// front curls & lanterns
for (const s of [-1, 1]) {
  block(3 * s, 16, 13, GOLD); block(3 * s, 17, 13, GOLD); block(3 * s, 17, 14, GOLD);
  block(3 * s, 18, 14, GLOWSTONE);
  block(3 * s, 18, 21, GLOWSTONE);
}
// bench
cube(-2, 13, 16, 2, 14, 20, PLANKS);
cube(-2, 14, 17, 2, 14, 20, RED);

// ---------- SANTA ----------
cube(-2, 15, 16, 2, 18, 19, RED);
cube(-1, 15, 15, 1, 16, 15, RED);
cube(-2, 16, 16, 2, 16, 19, BLACK);
cube(-1, 16, 15, 1, 16, 15, BLACK);
block(0, 16, 15, GOLD);
cube(0, 17, 16, 0, 18, 16, WHITE);
// arms and gloves
for (const s of [-1, 1]) {
  cube(2 * s, 16, 15, 3 * s, 17, 18, RED);
  cube(2 * s, 17, 13, 3 * s, 17, 14, WHITE);
}
// head
cube(-1, 19, 16, 1, 22, 18, PINK);
cube(-1, 18, 15, 1, 19, 16, WHITE);       // beard
block(0, 17, 15, WHITE);
block(-1, 20, 15, WHITE); block(1, 20, 15, WHITE); // moustache
block(0, 20, 15, RED);                    // nose
block(-1, 21, 16, BLACK); block(1, 21, 16, BLACK); // eyes
// hat
cube(-2, 22, 15, 2, 22, 19, WHITE);
cube(-1, 23, 16, 1, 23, 18, RED);
cube(-1, 24, 17, 1, 24, 19, RED);
cube(0, 25, 18, 0, 25, 19, RED);
block(0, 24, 20, RED);
cube(0, 23, 20, 0, 23, 21, WHITE);

// ---------- GIFTS ----------
gift(-3, 21, 19, -2, 22, 20, BLUE, WHITE);
gift(-1, 21, 19, 0, 22, 20, GREEN, GOLD);
gift(1, 18, 20, 3, 19, 21, PURPLE, GOLD);
gift(1, 20, 20, 2, 21, 21, YELLOW, RED);
gift(-3, 18, 21, -3, 19, 21, ORANGE, WHITE);

// ---------- FESTIVE SPARKS ----------
for (const p of [[-3, 19, 13], [3, 19, 13], [0, 26, 19], [-4, 15, 22], [4, 15, 22]]) {
  block(p[0], p[1], p[2], GLOWSTONE);
}