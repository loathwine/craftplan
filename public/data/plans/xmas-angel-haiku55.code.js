// xmas-angel-haiku55 — prompt:
// a Christmas angel blowing a trumpet...

// Christmas angel blowing a gold trumpet, floating on a snow cloud,
// with a decorated tree, presents and a snowman.

const map = new Map();
const key = (x, y, z) => Math.round(x) + ',' + Math.round(y) + ',' + Math.round(z);
const put = (x, y, z, id) => {
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (x < -22 || x > 22 || z < -22 || z > 22 || y < 0 || y > 33) return;
  map.set(key(x, y, z), id);
};
const putIfEmpty = (x, y, z, id) => {
  if (!map.has(key(x, y, z))) put(x, y, z, id);
};
// Filled ellipsoid. pick(x, y, z, dx, dy, dz) returns a block id, or undefined to skip the cell.
const fill = (cx, cy, cz, rx, ry, rz, pick) => {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz > 1) continue;
        const id = pick(x, y, z, dx, dy, dz);
        if (id !== undefined) put(x, y, z, id);
      }
};
const solid = (cx, cy, cz, rx, ry, rz, id) => fill(cx, cy, cz, rx, ry, rz, () => id);
const vox = (x1, y1, z1, x2, y2, z2, id) => {
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++) put(x, y, z, id);
};
// Limb of radius r following a polyline of points.
const limb = (pts, r, id) => {
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s], b = pts[s + 1];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      solid(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, id);
    }
  }
};

// ---- Snow stage and cloud platform (laid first; the angel overwrites it) ----
solid(0, 0, 0, 13, 0.5, 10, SNOW);
const CLOUDS = [
  [-9, 1, 0, 3.4, 1.6, 2.8], [-5, 1, -1, 4.2, 2, 3.2], [-0.5, 1, -2.5, 5, 2.1, 3.2],
  [4.5, 1, -1, 4.5, 2, 3.2], [9, 1, 0, 3.4, 1.6, 2.8], [0, 1, 3, 6.5, 1.8, 3.5], [-2, 1, 2, 3.2, 1.2, 2.6],
];
for (const [cx, cy, cz, rx, ry, rz] of CLOUDS) solid(cx, cy, cz, rx, ry, rz, SNOW);

// ---- Presents in the foreground ----
vox(-7, 1, -7, -5, 2, -5, RED);
vox(-6, 1, -7, -6, 2, -5, GOLD);
vox(-7, 3, -6, -5, 3, -6, GOLD);
vox(3, 1, -8, 5, 2, -6, GREEN);
vox(4, 1, -8, 4, 2, -6, YELLOW);
vox(3, 3, -7, 5, 3, -7, YELLOW);
vox(-2, 1, -9, -1, 2, -8, BLUE);

// ---- Decorated fir tree (left background) ----
const TX = -17, TZ = 8;
vox(TX, 0, TZ, TX, 3, TZ, OAK_LOG);
const ORN = [RED, YELLOW, BLUE, GOLD, PINK, ORANGE];
for (let y = 3; y <= 18; y++) {
  const tier = Math.floor((y - 3) / 3), loc = (y - 3) % 3;
  const r = (4.8 - tier * 0.55) * (1 - 0.22 * loc);
  for (let x = Math.floor(TX - r); x <= Math.ceil(TX + r); x++)
    for (let z = Math.floor(TZ - r); z <= Math.ceil(TZ + r); z++) {
      if ((x - TX) ** 2 + (z - TZ) ** 2 > r * r + 0.5) continue;
      const h = (((x * 31 + y * 17 + z * 13) % 11) + 11) % 11;
      put(x, y, z, h === 0 ? ORN[(Math.abs(x) + Math.abs(z) + y) % ORN.length] : GREEN);
    }
}
for (const [x, y, z] of [[TX, 19, TZ], [TX, 20, TZ], [TX - 1, 19, TZ], [TX + 1, 19, TZ], [TX, 19, TZ - 1], [TX, 19, TZ + 1]])
  put(x, y, z, GLOWSTONE);

// ---- Snowman (right background) ----
const SX = 13, SZ = 6;
solid(SX, 2, SZ, 2.2, 2.2, 2.2, SNOW);
solid(SX, 5.8, SZ, 1.7, 1.7, 1.7, SNOW);
solid(SX, 8.9, SZ, 1.3, 1.3, 1.3, SNOW);
put(SX, 9, SZ - 2, ORANGE);                      // carrot nose (front is -Z)
put(SX - 1, 9, SZ - 1, BLACK); put(SX + 1, 9, SZ - 1, BLACK);
put(SX, 5, SZ - 2, BLACK); put(SX, 3, SZ - 2, BLACK);
vox(SX - 1, 7, SZ - 2, SX + 1, 7, SZ - 2, RED);       // scarf
vox(SX - 2, 10, SZ - 2, SX + 2, 10, SZ + 2, BLACK);   // hat brim
vox(SX - 1, 11, SZ - 1, SX + 1, 12, SZ + 1, BLACK);   // hat crown

// ---- Robe: white, gold hem, sash and brooch, soft folds ----
const ROBE = [
  [3, 4.0, 3.0], [4, 4.3, 3.2], [5, 4.4, 3.2], [6, 4.0, 2.9], [7, 3.7, 2.7], [8, 3.5, 2.6],
  [9, 3.3, 2.4], [10, 3.1, 2.3], [11, 2.9, 2.2], [12, 2.9, 2.2], [13, 3.1, 2.3], [14, 3.4, 2.4],
  [15, 3.6, 2.4], [16, 3.2, 2.2],
];
for (const [y, rx, rz] of ROBE) {
  fill(0, y, 0, rx, 0.5, rz, (x, yy, z, dx, dy, dz) => {
    const d = dx * dx + dz * dz;
    if (y === 3 && d > 0.6) return GOLD;                                 // hem trim
    if (y === 10) return GOLD;                                           // sash
    if (x === 0 && z <= -2 && y >= 12 && y <= 14) return GOLD;           // brooch
    if (z < 0 && x % 3 === 0 && y <= 8 && d <= 0.9) return LIGHT_GRAY;   // folds
    return WHITE;
  });
}
vox(-1, 16, -1, 1, 16, 1, PINK);                 // neck

// ---- Wings: feathered rows behind the shoulders, gold tips ----
for (const side of [1, -1]) {
  for (let a = 0; a <= 12; a++) {
    const x = side * (3 + a);
    const yb = Math.round(12 + 0.3 * a), yt = Math.round(17 + 0.75 * a);
    for (let y = yb; y <= yt; y++)
      for (const z of [1, 2]) {
        let id = WHITE;
        if (y === yt) id = a >= 9 ? GOLD : LIGHT_GRAY;
        else if (a % 3 === 0) id = LIGHT_GRAY;
        putIfEmpty(x, y, z, id);
      }
    if (a >= 2 && a <= 10) for (let y = yb - 2; y < yb; y++) putIfEmpty(x, y, 1, LIGHT_GRAY);
  }
}

// ---- Head: pink face, yellow hair, gold halo above ----
fill(0, 19.2, 0, 2.6, 2.6, 2.6, (x, y, z) => {
  if (y >= 21) return YELLOW;                       // hair cap
  if (z >= 1) return YELLOW;                        // hair down the back
  if (Math.abs(x) >= 2 && y >= 18) return YELLOW;   // side locks
  return PINK;
});
put(-1, 19, -2, BLACK); put(1, 19, -2, BLACK);      // eyes
put(0, 18, -2, RED);                                // lips at the mouthpiece
for (let x = -4; x <= 4; x++)
  for (let y = 21; y <= 30; y++) {
    const d = Math.hypot(x, y - 25.5);
    if (d >= 2.6 && d <= 3.6) { put(x, y, -1, GOLD); put(x, y, 0, GOLD); }
  }

// ---- Trumpet: tube from the mouth, flaring into a hollow bell toward the viewer ----
const M = [0, 18, -3];
const DV = [4, 1.5, -8];
const L = Math.hypot(...DV);
const D = DV.map(v => v / L);
let U = [-D[2], 0, D[0]];
const ul = Math.hypot(...U);
U = U.map(v => v / ul);
const V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]];
const axisAt = t => [0, 1, 2].map(i => M[i] + D[i] * L * t);
for (let i = 0; i <= 60; i++) {                     // solid tube
  const [x, y, z] = axisAt((i / 60) * 0.7);
  put(x, y, z, GOLD);
}
for (let i = 0; i <= 40; i++) {                     // bell: shell only, so it reads hollow
  const t = 0.7 + 0.3 * (i / 40);
  const rad = 0.6 + 1.8 * ((t - 0.7) / 0.3) ** 2;
  const [ax, ay, az] = axisAt(t);
  for (let j = 0; j < 72; j++) {
    const th = (j / 72) * Math.PI * 2;
    const c = Math.cos(th), s = Math.sin(th);
    put(ax + rad * (c * U[0] + s * V[0]), ay + rad * (c * U[1] + s * V[1]), az + rad * (c * U[2] + s * V[2]), GOLD);
  }
}
for (const t of [0.14, 0.2, 0.26]) {                // iron valves on top of the tube
  const [x, y, z] = axisAt(t);
  put(x, y + 1, z, IRON);
}

// ---- Arms: left raised to the trumpet, right below it ----
limb([[3.2, 15, 0], [4.6, 16.2, -1.6], [2.2, 17.6, -4.4]], 1.0, WHITE);
solid(1.4, 18.3, -5.2, 1, 1, 1, PINK);             // left hand
limb([[-3.2, 15, 0], [-4.6, 13.6, -2.6], [-1.2, 16.8, -4.6]], 1.0, WHITE);
solid(-0.6, 17.2, -5.2, 1, 1, 1, PINK);            // right hand

// ---- Banner streaming from the bell ----
for (let x = 6; x <= 13; x++) {
  const top = Math.round(21 - (x - 6) * 0.45 + Math.sin(x * 0.9) * 0.7);
  for (let y = top - 3; y <= top; y++)
    put(x, y, -11, y === top ? GOLD : y === top - 3 ? GREEN : RED);
}

// ---- Flush: one block() per cell, last write wins ----
for (const [k, id] of map) {
  const [x, y, z] = k.split(',').map(Number);
  block(x, y, z, id);
}