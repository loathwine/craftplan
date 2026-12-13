// xmas-tree-fable — prompt:
// a decorated Christmas tree with a star on top...

// ---------- helpers ----------
const TAU = Math.PI * 2;

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}

function ball(cx, cy, cz, r, id) {
  const R = Math.ceil(r);
  for (let dx = -R; dx <= R; dx++)
    for (let dy = -R; dy <= R; dy++)
      for (let dz = -R; dz <= R; dz++)
        if (dx * dx + dy * dy + dz * dz <= r * r) block(cx + dx, cy + dy, cz + dz, id);
}

// snow drift: half-buried ball, only the part above ground is placed
function dome(cx, cz, r) {
  const R = Math.ceil(r);
  for (let dy = 1; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++)
      for (let dz = -R; dz <= R; dz++)
        if (dx * dx + dy * dy + dz * dz <= r * r) block(cx + dx, dy - 1, cz + dz, SNOW);
}

function inClearing(x, z) {
  const zr = z < 0 ? 16 : 14;
  return (x * x) / 196 + (z * z) / (zr * zr) <= 1;
}

// ---------- 1. clear the forest glade (targeted, not the whole site) ----------
for (let x = -14; x <= 14; x++)
  for (let z = -16; z <= 14; z++)
    if (inClearing(x, z))
      for (let y = 0; y <= 9; y++) block(x, y, z, AIR);
cube(-15, 1, -9, -8, 15, -2, AIR);   // room for the nutcracker
cube(6, 1, -11, 16, 14, -3, AIR);    // room for the snowman

// ---------- 2. ground: snow blanket + red tree skirt ----------
for (let x = -14; x <= 14; x++) {
  for (let z = -16; z <= 14; z++) {
    const zr = z < 0 ? 16 : 14;
    const q = (x * x) / 196 + (z * z) / (zr * zr);
    const d = Math.sqrt(x * x + z * z);
    const th = Math.atan2(z, x);
    let id = null;
    if (d <= 6.4) id = hash3(x, 7, z) < 0.08 ? WHITE : RED;
    else if (d <= 7.5) id = WHITE;
    else if (q <= 0.9 + 0.06 * Math.sin(5 * th + 1) + 0.05 * (hash3(x, 3, z) - 0.5)) id = SNOW;
    if (id !== null) block(x, -1, z, id);
  }
}
dome(-11, 7, 2.6);
dome(8, 10, 2.4);
dome(-1, 12, 2.6);

// ---------- 3. trunk ----------
for (let y = -1; y <= 6; y++) {
  block(0, y, 0, OAK_LOG);
  block(1, y, 0, OAK_LOG);
  block(-1, y, 0, OAK_LOG);
  block(0, y, 1, OAK_LOG);
  block(0, y, -1, OAK_LOG);
}
cube(0, 7, 0, 0, 24, 0, OAK_LOG);

// ---------- 4. tiered, scalloped foliage ----------
const TIERS = [
  { y0: 3,  n: 5, r: 9.5, nb: 9, ph: 0.0 },
  { y0: 8,  n: 5, r: 8.0, nb: 8, ph: 0.4 },
  { y0: 13, n: 5, r: 6.5, nb: 7, ph: 0.9 },
  { y0: 18, n: 5, r: 5.0, nb: 6, ph: 0.2 },
  { y0: 23, n: 4, r: 3.5, nb: 5, ph: 0.7 },
];
const SHRINK = 0.85;

function layerAt(y) {
  for (const T of TIERS) {
    if (y >= T.y0 && y < T.y0 + T.n) {
      const r = T.r - (y - T.y0) * SHRINK;
      return { r: r, amp: r > 3 ? Math.min(0.9, r * 0.1) : 0, nb: T.nb, ph: T.ph, t: y - T.y0 };
    }
  }
  return null;
}
function edgeAt(L, th) {
  return L.r + L.amp * Math.cos(L.nb * th + L.ph);
}
function surfAt(y, th, inset, ride) {
  let L = layerAt(y);
  if (ride && L.t === 1) L = layerAt(y - 1);
  const e = edgeAt(L, th) - inset;
  return [Math.round(e * Math.cos(th)), Math.round(e * Math.sin(th))];
}

for (let y = 3; y <= 26; y++) {
  const L = layerAt(y);
  const R = Math.ceil(L.r + 1.5);
  const full = y === 3 || L.r < 4;
  for (let x = -R; x <= R; x++) {
    for (let z = -R; z <= R; z++) {
      const d = Math.sqrt(x * x + z * z);
      const e = edgeAt(L, Math.atan2(z, x));
      if (d <= e && (full || d > e - 3.2)) {
        block(x, y, z, hash3(x, y, z) < 0.24 ? GREEN : LEAVES);
      }
    }
  }
}

// snow resting on the boughs
for (let y = 4; y <= 26; y++) {
  const L = layerAt(y);
  if (L.t < 1) continue;
  const Lb = layerAt(y - 1);
  const R = Math.ceil(Lb.r + 1.5);
  const p = L.t === 1 ? 0.7 : 0.12;
  for (let x = -R; x <= R; x++) {
    for (let z = -R; z <= R; z++) {
      const d = Math.sqrt(x * x + z * z);
      const th = Math.atan2(z, x);
      if (d > edgeAt(L, th) && d <= edgeAt(Lb, th) && hash3(x, y + 50, z) < p) {
        block(x, y, z, SNOW);
      }
    }
  }
}

// ---------- 5. garlands (two spirals) ----------
function garland(th0, id, turns) {
  const N = 1200;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const y = 3 + Math.floor(s * 21.999);
    const th = th0 + s * turns * TAU;
    const p = surfAt(y, th, 0.3, true);
    block(p[0], y, p[1], id);
  }
}
garland(0, GOLD, 3.5);
garland(Math.PI, RED, 3.5);

// ---------- 6. baubles + lights ----------
const ORN = [RED, GOLD, BLUE, MAGENTA, IRON, ORANGE, CYAN, PURPLE, YELLOW, PINK];
const LIGHTS = [GLOWSTONE, NEON_RED, GLOWSTONE, NEON_BLUE];

TIERS.forEach(function (T, i) {
  const L0 = layerAt(T.y0);
  for (let k = 0; k < T.nb; k++) {
    // bauble hanging from the tip of each bough
    const th = (TAU * k - T.ph) / T.nb;
    const e = edgeAt(L0, th) - 1.0;
    block(Math.round(e * Math.cos(th)), T.y0 - 1, Math.round(e * Math.sin(th)), ORN[(k + i * 3) % ORN.length]);

    if (T.n >= 5) {
      // bauble nestled between boughs
      const th2 = (TAU * k + Math.PI - T.ph) / T.nb;
      const p = surfAt(T.y0 + 2, th2, 0.2, false);
      block(p[0], T.y0 + 2, p[1], ORN[(k + i * 3 + 5) % ORN.length]);
      // fairy lights
      const th3 = (TAU * k + Math.PI / 2 - T.ph) / T.nb;
      const q = surfAt(T.y0 + 3, th3, 0.2, false);
      block(q[0], T.y0 + 3, q[1], LIGHTS[(k + i) % LIGHTS.length]);
    }
  }
});
// a few baubles on the crown
block(0, 24, -3, RED);
block(2, 24, 2, BLUE);
block(-2, 24, 2, GOLD);
block(3, 23, -2, MAGENTA);
block(-3, 23, -2, CYAN);

// ---------- 7. the star (faces north) ----------
(function star(cy) {
  const rows = [
    [4, [[0, 0]]],
    [3, [[0, 0]]],
    [2, [[-1, 1]]],
    [1, [[-4, 4]]],
    [0, [[-3, 3]]],
    [-1, [[-2, 2]]],
    [-2, [[-2, 2]]],
    [-3, [[-3, -1], [1, 3]]],
    [-4, [[-4, -3], [3, 4]]],
  ];
  rows.forEach(function (row) {
    row[1].forEach(function (seg) {
      cube(seg[0], cy + row[0], 0, seg[1], cy + row[0], 0, GOLD);
    });
  });
  // thicker heart of the star
  [-1, 1].forEach(function (z) {
    block(0, cy + 2, z, GOLD);
    cube(-2, cy + 1, z, 2, cy + 1, z, GOLD);
    cube(-2, cy, z, 2, cy, z, GOLD);
    cube(-1, cy - 1, z, 1, cy - 1, z, GOLD);
    cube(-1, cy - 2, z, 1, cy - 2, z, GOLD);
    // glowing core
    block(0, cy + 1, z, GLOWSTONE);
    cube(-1, cy, z, 1, cy, z, GLOWSTONE);
    block(0, cy - 1, z, GLOWSTONE);
  });
})(29);

// ---------- 8. presents ----------
function present(x1, z1, w, d, h, col, rib, y0, bow) {
  const x2 = x1 + w - 1, z2 = z1 + d - 1, y2 = y0 + h - 1;
  const mx = x1 + Math.floor((w - 1) / 2), mz = z1 + Math.floor((d - 1) / 2);
  cube(x1, y0, z1, x2, y2, z2, col);
  cube(mx, y0, z1, mx, y2, z2, rib);
  cube(x1, y0, mz, x2, y2, mz, rib);
  if (bow) {
    block(mx, y2 + 1, mz, rib);
    if (w >= 5) { block(mx - 1, y2 + 1, mz, rib); block(mx + 1, y2 + 1, mz, rib); }
    if (d >= 5) { block(mx, y2 + 1, mz - 1, rib); block(mx, y2 + 1, mz + 1, rib); }
  }
}
present(-8, -10, 5, 5, 3, RED, GOLD, 0, false);      // big red box
present(-8, -10, 3, 3, 2, GOLD, RED, 3, true);       // gold box stacked on it
present(-3, -12, 3, 3, 3, BLUE, WHITE, 0, true);
present(1, -11, 5, 3, 2, PURPLE, YELLOW, 0, true);
present(-2, -8, 3, 3, 2, CYAN, MAGENTA, 0, true);
present(2, -8, 3, 3, 2, WHITE, RED, 0, true);
present(5, -7, 3, 3, 3, LIME, RED, 0, false);
present(9, -1, 3, 5, 2, ORANGE, BLUE, 0, true);
present(-12, -3, 3, 3, 3, PINK, WHITE, 0, true);
present(-11, 2, 3, 3, 2, YELLOW, PURPLE, 0, true);
present(3, 8, 3, 3, 3, RED, WHITE, 0, true);
present(-6, 8, 5, 3, 2, BLUE, GOLD, 0, true);
present(8, 5, 3, 3, 3, MAGENTA, GOLD, 0, true);

// ---------- 9. candy canes ----------
function cane(x, z, dir) {
  const pts = [];
  for (let y = 0; y <= 6; y++) pts.push([x, y]);
  pts.push([x + dir, 7], [x + 2 * dir, 7], [x + 3 * dir, 6], [x + 3 * dir, 5]);
  pts.forEach(function (p, i) {
    block(p[0], p[1], z, i % 2 ? WHITE : RED);
  });
}
cane(-5, -11, 1);
cane(7, -11, -1);

// ---------- 10. snowman (front right, facing north) ----------
(function snowman(cx, cz) {
  ball(cx, 2, cz, 2.5, SNOW);
  ball(cx, 6, cz, 1.5, SNOW);
  ball(cx, 9, cz, 1.5, SNOW);
  // scarf
  cube(cx - 1, 7, cz - 1, cx + 1, 7, cz + 1, RED);
  block(cx + 1, 6, cz - 1, RED);
  block(cx + 1, 5, cz - 1, RED);
  // face
  block(cx - 1, 9, cz - 1, BLACK);
  block(cx + 1, 9, cz - 1, BLACK);
  block(cx, 9, cz - 2, ORANGE);
  block(cx, 8, cz - 1, BLACK);
  // coal buttons
  block(cx, 6, cz - 1, BLACK);
  block(cx, 5, cz - 1, BLACK);
  block(cx, 3, cz - 2, BLACK);
  block(cx, 2, cz - 2, BLACK);
  // top hat
  cube(cx - 1, 11, cz - 1, cx + 1, 11, cz + 1, BLACK);
  for (let y = 12; y <= 13; y++) {
    const id = y === 12 ? RED : BLACK;
    block(cx, y, cz, id);
    block(cx - 1, y, cz, id);
    block(cx + 1, y, cz, id);
    block(cx, y, cz - 1, id);
    block(cx, y, cz + 1, id);
  }
  // twig arms
  line(cx - 2, 6, cz, cx - 4, 8, cz, OAK_LOG);
  line(cx + 2, 6, cz, cx + 4, 8, cz, OAK_LOG);
})(10, -7);

// ---------- 11. nutcracker soldier (front left, facing north) ----------
(function soldier(cx, zf) {
  const zb = zf + 1;
  [cx - 1, cx + 1].forEach(function (lx) {
    cube(lx, 0, zf, lx, 1, zb, BLACK);   // boots
    cube(lx, 2, zf, lx, 3, zb, BLUE);    // trousers
  });
  cube(cx - 1, 4, zf, cx + 1, 7, zb, RED);      // coat
  cube(cx - 1, 4, zf, cx + 1, 4, zb, BLACK);    // belt
  block(cx, 4, zf, GOLD);
  block(cx, 5, zf, GOLD);
  block(cx, 6, zf, GOLD);
  [cx - 2, cx + 2].forEach(function (ax) {
    cube(ax, 5, zf, ax, 6, zb, RED);
    cube(ax, 4, zf, ax, 4, zb, WHITE);   // gloves
    cube(ax, 7, zf, ax, 7, zb, GOLD);    // epaulettes
  });
  cube(cx - 1, 8, zf, cx + 1, 10, zb, SAND);    // head
  cube(cx - 1, 8, zf, cx + 1, 8, zf, WHITE);    // beard
  cube(cx - 1, 8, zb, cx + 1, 9, zb, WHITE);    // hair
  block(cx - 1, 9, zf, BLACK);
  block(cx + 1, 9, zf, BLACK);
  cube(cx - 1, 11, zf, cx + 1, 13, zb, BLACK);  // tall hat
  cube(cx - 1, 11, zf, cx + 1, 11, zf, GOLD);
  block(cx, 12, zf, GOLD);
  block(cx, 14, zb, RED);                       // plume
  block(cx, 15, zb, RED);
})(-11, -6);