// xmas-elf-fable — prompt:
// a Christmas elf carrying a tower of presents...

// ---- Christmas elf carrying a tower of presents ----
const OX = 2;
const B = (x, y, z, id) => block(x + OX, y, z, id);
const C = (x1, y1, z1, x2, y2, z2, id) => cube(x1 + OX, y1, z1, x2 + OX, y2, z2, id);
const am = (n, m) => ((n % m) + m) % m;

function shell(x1, y1, z1, x2, y2, z2, fn) {
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++) {
        if (x === x1 || x === x2 || y === y1 || y === y2 || z === z1 || z === z2) {
          const id = fn(x, y, z);
          if (id !== null && id !== undefined) B(x, y, z, id);
        }
      }
}
function ring(x1, z1, x2, z2, y, fn) {
  for (let x = x1; x <= x2; x++)
    for (let z = z1; z <= z2; z++) {
      if (x === x1 || x === x2 || z === z1 || z === z2) {
        const id = fn(x, z);
        if (id !== null && id !== undefined) B(x, y, z, id);
      }
    }
}
function present(x1, y1, z1, x2, y2, z2, wrap, ribbon) {
  const mx = Math.round((x1 + x2) / 2), mz = Math.round((z1 + z2) / 2);
  shell(x1, y1, z1, x2, y2, z2, (x, y, z) => {
    if (x === mx || z === mz) return ribbon;
    return typeof wrap === 'function' ? wrap(x, y, z) : wrap;
  });
}
function seg(a, b, colorFn) {
  const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = Math.round(a[0] + (b[0] - a[0]) * t);
    const y = Math.round(a[1] + (b[1] - a[1]) * t);
    const z = Math.round(a[2] + (b[2] - a[2]) * t);
    C(x, y, z, x + 1, y + 1, z + 1, colorFn(t));
  }
}

// ---- Site prep: clear the grove, lay a snowy stage ----
cylinder(0, 0, -1, 13, 9, AIR);
disk(0, -1, -1, 13, SNOW);
function mound(cx, cz, r) {
  disk(cx, 0, cz, r, SNOW);
  if (r > 1) disk(cx, 1, cz, r - 1, SNOW);
}
mound(-10, 5, 2);
mound(11, -4, 2);
mound(3, -11, 2);
mound(-8, -11, 1);
mound(12, 2, 1);
// footprints trailing behind
cube(-6, -1, 8, -6, -1, 9, LIGHT_GRAY);
cube(1, -1, 9, 1, -1, 10, LIGHT_GRAY);

// ---- Toy sack behind the elf ----
const sx = 5 + OX, sz = 6;
hollowSphere(sx, 3, sz, 4, BROWN);
cylinder(sx, 7, sz, 1, 1, BROWN);
cylinder(sx, 8, sz, 1, 1, YELLOW);
disk(sx, 9, sz, 2, BROWN);

// ---- Elf: curly shoes + striped stockings ----
function leg(cx, dz) {
  C(cx - 1, 0, -1 + dz, cx + 1, 1, 5 + dz, GREEN);
  C(cx - 1, 0, -2 + dz, cx + 1, 0, -2 + dz, GREEN);
  B(cx, 1, -2 + dz, GREEN);
  B(cx, 0, -3 + dz, GREEN);
  B(cx, 1, -3 + dz, GREEN);
  B(cx, 1, -4 + dz, GREEN);
  B(cx, 2, -4 + dz, GREEN);
  B(cx, 3, -4 + dz, GREEN);
  B(cx, 3, -3 + dz, GOLD); // bell on the curled toe
  for (let y = 2; y <= 5; y++) C(cx - 1, y, 2 + dz, cx + 1, y, 4 + dz, y % 2 === 0 ? WHITE : RED);
}
leg(-8, 1);
leg(-2, -1);

// ---- Tunic ----
shell(-9, 6, 1, -1, 12, 6, (x, y, z) => (y === 7 || y === 8) ? BLACK : GREEN);
ring(-10, 0, 0, 7, 6, () => GREEN);                                   // flared skirt
ring(-10, 0, 0, 7, 5, (x, z) => am(x + z, 2) === 0 ? RED : null);     // jagged hem
C(-6, 7, 0, -4, 8, 0, GOLD);                                          // belt buckle
B(-5, 10, 1, GOLD);                                                   // button
ring(-10, 0, 0, 7, 12, () => RED);                                    // collar
ring(-10, 0, 0, 7, 11, (x, z) => am(x + z, 2) === 0 ? RED : null);    // collar points

// ---- Arms ----
C(-11, 10, 2, -10, 12, 5, GREEN); // shoulder puffs
C(0, 10, 2, 1, 12, 5, GREEN);
const sleeve = (t) => t < 0.6 ? GREEN : (t < 0.8 ? WHITE : SAND);
// right arm: hand under the bottom present
seg([0, 10, 3], [1, 5, 1], () => GREEN);
seg([1, 5, 1], [3, 5, -6], sleeve);
// left arm: reaching across to steady the stack
seg([-11, 10, 3], [-11, 8, -2], () => GREEN);
seg([-11, 8, -2], [-3, 10, -6], sleeve);

// ---- Head ----
function headColor(x, y, z) {
  if (z === 0) {
    if (y === 17 || y === 18) {
      if (x === -8 || x === -3) return WHITE;
      if (x === -7 || x === -2) return BLACK; // glancing nervously at the stack
    }
    if (y === 19 && x >= -6 && x <= -4) return ORANGE;
    if (y === 16 && (x === -5 || x === -8 || x === -2)) return PINK;
    if (y === 15 && (x === -7 || x === -3)) return RED;
    if (y === 14 && x >= -6 && x <= -4) return RED;
    return SAND;
  }
  if (z >= 6 && y >= 15) return ORANGE;
  if (y >= 18 && z >= 2) return ORANGE;
  if (z >= 4 && y >= 16) return ORANGE;
  return SAND;
}
shell(-9, 13, 0, -1, 20, 7, headColor);
B(-5, 16, -1, PINK); // nose

// pointy ears
function ear(s) {
  const X = (x) => s < 0 ? x : -10 - x;
  C(X(-10), 15, 3, X(-10), 17, 4, SAND);
  C(X(-11), 16, 3, X(-11), 18, 4, SAND);
  C(X(-12), 18, 3, X(-12), 19, 4, SAND);
  B(X(-13), 20, 3, SAND);
  B(X(-10), 16, 3, PINK);
  B(X(-11), 17, 3, PINK);
}
ear(-1);
ear(1);

// ---- Hat: white trim, red cone with green bands, flopping west with a bell ----
ring(-10, -1, 0, 8, 20, () => WHITE);
ring(-10, -1, 0, 8, 21, () => WHITE);
C(-9, 22, 0, -1, 22, 7, RED);
C(-9, 23, 1, -2, 23, 7, RED);
C(-9, 24, 1, -3, 24, 6, GREEN);
C(-10, 25, 2, -4, 25, 6, RED);
C(-10, 26, 2, -5, 26, 5, RED);
C(-11, 27, 3, -7, 27, 5, GREEN);
C(-12, 28, 3, -9, 28, 4, RED);
C(-13, 27, 3, -12, 27, 4, RED);
C(-14, 25, 3, -13, 26, 4, RED);
C(-14, 23, 3, -13, 24, 4, GOLD);
// holly sprig on the trim
B(-6, 21, -2, GREEN);
B(-4, 21, -2, GREEN);
B(-5, 21, -2, RED);

// ---- The teetering tower of presents ----
present(-1, 7, -10, 9, 12, -2, RED, GOLD);
// bow on the front of the big box
[[4, 10], [3, 10], [5, 10], [2, 11], [2, 9], [6, 11], [6, 9]].forEach(p => B(p[0], p[1], -11, GOLD));

present(1, 13, -9, 9, 17, -3,
  (x, y, z) => (am(x + z, 2) === 0 && y % 2 === 0) ? LIGHT_BLUE : BLUE, WHITE);

present(-1, 18, -10, 5, 21, -4, YELLOW, PURPLE);
present(7, 18, -8, 9, 21, -6, CYAN, MAGENTA);

present(2, 22, -9, 8, 25, -5,
  (x, y, z) => am(x + z, 2) === 0 ? GREEN : LIME, RED);

present(0, 26, -10, 4, 28, -6,
  (x, y, z) => am(x + y + z, 4) < 2 ? WHITE : RED, GREEN);

present(3, 29, -9, 5, 31, -7, MAGENTA, YELLOW);
// bow on the very top
B(4, 32, -8, YELLOW);
C(2, 32, -8, 3, 33, -8, YELLOW);
C(5, 32, -8, 6, 33, -8, YELLOW);

// one present tumbling off the side
present(11, 19, -8, 13, 21, -6, ORANGE, WHITE);

// ---- Dropped presents on the snow ----
present(-13, 0, -6, -11, 2, -4, PINK, WHITE);
present(-7, 0, -11, -3, 2, -7, LIGHT_BLUE, RED);
present(-5, 0, 9, -3, 2, 11, PURPLE, GOLD);