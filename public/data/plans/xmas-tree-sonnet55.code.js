// xmas-tree-sonnet55 — prompt:
// a decorated Christmas tree with a star on top...

// Christmas tree with star, presents and a snowman
const T = [[3,5,11],[8,5,9.2],[13,5,7.6],[18,4,6.2],[22,4,4.8],[26,3,3.4]]; // y0, H, R
const rad = (i, y) => { const [y0,H,R] = T[i]; return R * (1 - 0.55 * (y - y0) / H); };
const tierAt = (y) => { let k = -1; for (let i = 0; i < T.length; i++) if (y >= T[i][0] && y < T[i][0] + T[i][1]) k = i; return k; };
const rAtY = (y) => { const k = tierAt(y); return k < 0 ? 0 : rad(k, y); };
const hh = (x, y, z) => { let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0; h = (h ^ (h >>> 13)) >>> 0; return h; };
let seed = 12345;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

// ---- clear site (AIR is free) ----
cube(-12, 0, -12, 12, 9, 12, AIR);
cube(12, 0, -13, 21, 15, -3, AIR);

// ---- snowy ground ----
disk(0, -1, 0, 10, SNOW);
disk(16, -1, -8, 4, SNOW);
for (let a = 0; a < 6.283; a += 0.12) {
  const rr = 10.5 + rnd() * 2;
  const x = Math.round(Math.cos(a) * rr), z = Math.round(Math.sin(a) * rr);
  if (hh(x, 0, z) % 3 === 0) block(x, 0, z, SNOW);
}

// ---- tree skirt + trunk ----
disk(0, 0, 0, 5, WHITE);
disk(0, 0, 0, 3, RED);
cylinder(0, 0, 0, 1.5, 4, OAK_LOG);

// ---- foliage tiers ----
for (let i = 0; i < T.length; i++) {
  const [y0, H, R] = T[i];
  for (let y = y0; y < y0 + H; y++) {
    const r = (y === y0) ? R + 0.6 : rad(i, y);
    const last = (y === y0 + H - 1);
    const thick = last ? r + 1 : 1.6;
    for (let x = -13; x <= 13; x++) {
      for (let z = -13; z <= 13; z++) {
        const d = Math.hypot(x, z);
        if (d <= r && d > r - thick) {
          const s = hh(x, y, z) % 12;
          let id;
          if (last) id = (s % 3 === 0) ? SNOW : (s < 5 ? GREEN : LEAVES);
          else id = (s === 0) ? SNOW : (s < 4 ? GREEN : LEAVES);
          block(x, y, z, id);
        }
      }
    }
  }
  // icicles hanging under the hem
  for (let a = 0; a < 6.283; a += 0.09) {
    const x = Math.round(Math.cos(a) * (R + 0.3)), z = Math.round(Math.sin(a) * (R + 0.3));
    const s = hh(x, y0, z) % 5;
    if (s === 0) block(x, y0 - 1, z, ICE);
    if (s === 1) { block(x, y0 - 1, z, WHITE); block(x, y0 - 2, z, ICE); }
  }
}

// ---- garlands ----
const spiral = (turns, ya, yb, dir, phase, id) => {
  const steps = 900;
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const Y = Math.round(ya + (yb - ya) * s);
    const r = rAtY(Y) + 0.7;
    const a = dir * s * turns * 6.2832 + phase;
    block(Math.round(r * Math.cos(a)), Y, Math.round(r * Math.sin(a)), id);
  }
};
spiral(5, 4, 28, 1, 0, GOLD);
spiral(3.5, 5, 27, -1, 1.0, IRON);

// ---- ornaments (balls) ----
const ballCols = [RED, BLUE, YELLOW, MAGENTA, ORANGE, CYAN, PINK, GOLD, RED, LIGHT_BLUE];
const counts = [9, 8, 7, 6, 4, 2];
let bi = 0;
for (let i = 0; i < T.length; i++) {
  const [y0, H] = T[i];
  for (let j = 0; j < counts[i]; j++) {
    const phi = (rnd() * 2 - 1) * (rnd() < 0.75 ? 1.7 : 3.1);
    const y = y0 + 1 + Math.floor(rnd() * (H - 1));
    const dist = rad(i, y) + 0.4;
    sphere(Math.round(Math.sin(phi) * dist), y, Math.round(-Math.cos(phi) * dist), 1, ballCols[bi++ % ballCols.length]);
  }
}

// ---- lights ----
const lightIds = [GLOWSTONE, GLOWSTONE, NEON_RED, NEON_BLUE, YELLOW];
for (let n = 0; n < 28; n++) {
  const y = 4 + Math.floor(rnd() * 24);
  const r = rAtY(y) + 0.5;
  const phi = (rnd() * 2 - 1) * 2.4;
  block(Math.round(Math.sin(phi) * r), y, Math.round(-Math.cos(phi) * r), lightIds[n % lightIds.length]);
}

// ---- star on top (XY plane, facing north) ----
const starRows = [
  [33, 0, 0],
  [32, -1, 1],
  [31, -3, 3],
  [30, -2, 2],
  [29, -2, -1],
  [29, 1, 2],
];
for (const [y, xa, xb] of starRows) cube(xa, y, -1, xb, y, 0, GOLD);
cube(0, 29, -1, 0, 29, 0, GOLD);
cube(0, 31, -1, 0, 31, 0, GLOWSTONE);
block(0, 32, -1, GLOWSTONE);
block(0, 28, 0, GOLD);

// ---- presents ----
const present = (x1, z1, x2, z2, y, h, col, rib) => {
  cube(x1, y, z1, x2, y + h - 1, z2, col);
  const cx = Math.floor((x1 + x2) / 2), cz = Math.floor((z1 + z2) / 2);
  cube(cx, y, z1, cx, y + h - 1, z2, rib);
  cube(x1, y, cz, x2, y + h - 1, cz, rib);
  block(cx, y + h, cz, rib);
  block(cx - 1, y + h, cz, rib);
  block(cx + 1, y + h, cz, rib);
};
present(-9, -8, -6, -5, 0, 3, RED, GOLD);
present(-3, -10, 1, -7, 0, 2, BLUE, WHITE);
present(-2, -9, 0, -8, 2, 1, PINK, GOLD);
present(3, -9, 7, -6, 0, 3, PURPLE, YELLOW);
present(7, -4, 10, -1, 0, 2, ORANGE, WHITE);
present(-10, 0, -8, 3, 0, 2, CYAN, RED);
present(6, 4, 9, 7, 0, 2, YELLOW, RED);
present(-4, 5, -1, 8, 0, 2, LIME, WHITE);

// ---- snowman ----
sphere(16, 2, -8, 3, SNOW);
sphere(16, 6, -8, 2, SNOW);
sphere(16, 9, -8, 1.5, SNOW);
block(15, 9, -9, BLACK);
block(17, 9, -9, BLACK);
line(16, 9, -9, 16, 9, -10, ORANGE);
block(16, 7, -9, BLACK);
block(16, 6, -9, BLACK);
block(16, 5, -9, BLACK);
hollowCylinder(16, 7, -8, 2, 1, RED);
cube(18, 5, -9, 18, 7, -9, RED);
line(14, 6, -8, 11, 8, -8, OAK_LOG);
line(18, 6, -8, 21, 8, -8, OAK_LOG);
disk(16, 10, -8, 2, BLACK);
cylinder(16, 11, -8, 1, 3, BLACK);
block(16, 11, -9, RED);