// xmas-gingerbread-house-fable — prompt:
// a gingerbread house...

// ---------- Gingerbread House: candy yard, icing roof, gingerbread folk ----------
const B = 1; // raise everything one block so the yard sits flush with the surrounding terrain
const P = (x, y, z, id) => block(x, y + B, z, id);
const C = (x1, y1, z1, x2, y2, z2, id) => cube(x1, y1 + B, z1, x2, y2 + B, z2, id);
const CANDY = [RED, LIME, YELLOW, PINK, CYAN, ORANGE, PURPLE, MAGENTA];
let ci = 0;
const candy = () => CANDY[(ci++) % CANDY.length];

// ---------- 1. Clear trees / bumps over the site (elliptical, only as high as the trees) ----------
for (let x = -20; x <= 20; x++) {
  for (let z = -19; z <= 13; z++) {
    const e = (x / 19.5) * (x / 19.5) + ((z + 3) / 15.5) * ((z + 3) / 15.5);
    if (e <= 1) cube(x, 1, z, x, 10, z, AIR);
  }
}

// ---------- 2. Snowy yard plate ----------
const yardE = (x, z) => (x / 17.5) * (x / 17.5) + ((z + 3) / 13.5) * ((z + 3) / 13.5);
for (let x = -18; x <= 18; x++) {
  for (let z = -17; z <= 11; z++) {
    const e = yardE(x, z);
    if (e > 1) continue;
    const inside = Math.abs(x) <= 8 && z >= -3 && z <= 7; // hidden under the house
    if (!inside) P(x, -1, z, SNOW);
    // snow drifts on the rim
    if (e > 0.93 && !(Math.abs(x) <= 3 && z < 0) && (Math.abs(x * 3 + z * 5) % 3) !== 0) P(x, 0, z, SNOW);
  }
}
// cookie path + porch floor
for (let z = -16; z <= -5; z++) for (let x = -1; x <= 1; x++) P(x, -1, z, ((x + z) & 1) ? SAND : PLANKS);
for (let z = -6; z <= -5; z++) for (let x = -3; x <= 3; x++) P(x, -1, z, ((x + z) & 1) ? SAND : PLANKS);

// ---------- 3. Roof: gingerbread slab + zigzag icing + candy ----------
const RY = 18;
for (let x = -11; x <= 11; x++) {
  const d = Math.abs(x);
  for (let z = -5; z <= 9; z++) {
    const zi = z + 5;
    const edge = (z === -5 || z === 9);
    P(x, RY - 1 - d, z, edge ? WHITE : BROWN); // under layer
    let col = BROWN;
    const zig = [0, 1, 2, 1][zi % 4];
    if (d === 0 || d === 11 || edge) col = WHITE;
    else if ((d + zig) % 4 === 0) col = WHITE;
    else if ((zi % 4 === 0 && d % 4 === 2) || (zi % 4 === 2 && d % 4 === 0)) col = candy();
    P(x, RY - d, z, col);
  }
}
// icing drips on the bargeboards (front and back)
for (let d = 0; d <= 10; d += 2) {
  for (const s of [-1, 1]) {
    P(s * d, RY - 2 - d, -5, WHITE);
    P(s * d, RY - 2 - d, 9, WHITE);
  }
}
// icicles on the eaves
for (let z = -5; z <= 9; z++) {
  const zi = z + 5;
  if (zi % 2 === 0) {
    for (const s of [-1, 1]) {
      P(11 * s, 5, z, WHITE);
      if (zi % 4 === 0) P(11 * s, 4, z, ICE);
    }
  }
}
// gumdrops along the ridge
for (let z = -4; z <= 8; z += 2) P(0, RY + 1, z, candy());

// ---------- 4. Walls ----------
function wallCol(y, t, corner) {
  if (corner) return (y % 2) ? RED : WHITE; // candy-cane corner posts
  if (y === 0) return WHITE; // icing base
  if ((y === 8 && (t & 1) === 0) || (y === 7 && (t & 1) !== 0)) return WHITE; // icing dots band
  return BROWN;
}
for (let y = 0; y <= 8; y++) {
  for (let x = -9; x <= 9; x++) {
    for (const z of [-4, 8]) P(x, y, z, wallCol(y, x, Math.abs(x) === 9));
  }
  for (let z = -3; z <= 7; z++) {
    for (const x of [-9, 9]) P(x, y, z, wallCol(y, z, false));
  }
}
// gables
for (let y = 9; y <= 17; y++) {
  const w = 17 - y;
  for (let x = -w; x <= w; x++) {
    P(x, y, -4, BROWN);
    P(x, y, 8, BROWN);
  }
}

// ---------- 5. Windows ----------
function winFB(x1, x2, z, zin) { // window on a front/back wall
  C(x1 - 1, 1, z, x2 + 1, 5, z, WHITE);
  C(x1, 2, z, x2, 4, z, GLASS);
  C(x1, 2, zin, x2, 4, zin, YELLOW);
  C(x1, 3, zin, x2, 3, zin, GLOWSTONE);
}
function winSide(x, xin, z1, z2) { // window on a side wall
  C(x, 1, z1 - 1, x, 5, z2 + 1, WHITE);
  C(x, 2, z1, x, 4, z2, GLASS);
  C(xin, 2, z1, xin, 4, z2, YELLOW);
  C(xin, 3, z1, xin, 3, z2, GLOWSTONE);
}
winFB(5, 6, -4, -3);
winFB(-6, -5, -4, -3);
winFB(5, 6, 8, 7);
winFB(-6, -5, 8, 7);
for (const s of [-1, 1]) {
  winSide(9 * s, 8 * s, -2, -1);
  winSide(9 * s, 8 * s, 5, 6);
  // candy heart between the side windows
  const hx = 10 * s;
  P(hx, 5, 1, PINK); P(hx, 5, 3, PINK);
  P(hx, 4, 1, PINK); P(hx, 4, 2, PINK); P(hx, 4, 3, PINK);
  P(hx, 3, 2, PINK);
  // gumdrop buttons along the base of the side walls
  for (let z = -3; z <= 7; z += 2) P(hx, 0, z, candy());
}

// ---------- 6. Door + porch ----------
C(-2, 0, -4, 2, 5, -4, WHITE);      // icing frame
C(-1, 0, -4, 1, 4, -4, RED);        // door
P(0, 3, -4, GLASS);
P(0, 3, -3, GLOWSTONE);
P(1, 2, -5, GOLD);                  // knob
for (let y = 0; y <= 5; y++) {      // candy-cane columns
  P(-3, y, -6, (y % 2) ? WHITE : RED);
  P(3, y, -6, (y % 2) ? WHITE : RED);
}
C(-4, 6, -6, 4, 6, -5, WHITE);      // porch slab
for (const z of [-6, -5]) {
  for (let x = -3; x <= 3; x++) P(x, 7, z, Math.abs(x) === 3 ? WHITE : BROWN);
  for (let x = -2; x <= 2; x++) P(x, 8, z, Math.abs(x) === 2 ? WHITE : BROWN);
  for (let x = -1; x <= 1; x++) P(x, 9, z, WHITE);
}
P(0, 8, -6, RED);                   // cherry on the pediment
P(-4, 5, -6, GLOWSTONE);            // porch lanterns
P(4, 5, -6, GLOWSTONE);

// ---------- 7. Peppermint swirls + gable candy ----------
function candyDisc(cx, cy, z, r, c1, c2) {
  for (let dx = -r; dx <= r; dx++) {
    for (let dy = -r; dy <= r; dy++) {
      const q = dx * dx + dy * dy;
      if (q > r * r + 1) continue;
      const a = Math.atan2(dy, dx) + Math.sqrt(q) * 0.9;
      const f = ((a / (2 * Math.PI)) % 1 + 1) % 1;
      P(cx + dx, cy + dy, z, (Math.floor(f * 6) % 2) ? c1 : c2);
    }
  }
}
candyDisc(0, 12, -5, 2, RED, WHITE);
candyDisc(0, 12, 9, 2, RED, WHITE);
P(0, 15, -5, GOLD);
P(-4, 10, -5, LIME);
P(4, 10, -5, YELLOW);
P(-6, 9, -5, PINK);
P(6, 9, -5, CYAN);

// ---------- 8. Chimney ----------
C(4, 11, 3, 6, 19, 5, BRICK);
C(3, 20, 2, 7, 20, 6, WHITE);
P(4, 19, 3, WHITE); P(6, 19, 3, WHITE); P(4, 19, 5, WHITE); P(6, 19, 5, WHITE);
P(4, 18, 3, WHITE); P(6, 18, 5, WHITE);
P(5, 19, 4, BLACK);
P(5, 20, 4, STEAM);
P(5, 21, 4, STEAM);

// ---------- 9. Yard: gumdrops ----------
function gumdrop(cx, cz, col) {
  C(cx - 1, 0, cz - 1, cx + 1, 1, cz + 1, col);
  P(cx, 2, cz, col);
  P(cx - 1, 2, cz, col); P(cx + 1, 2, cz, col);
  P(cx, 2, cz - 1, col); P(cx, 2, cz + 1, col);
}
gumdrop(-6, -6, LIME);
gumdrop(6, -6, ORANGE);
gumdrop(11, -6, CYAN);
gumdrop(12, -1, MAGENTA);
// little gumdrops lining the path
for (const z of [-7, -9, -11]) {
  P(-2, 0, z, candy());
  P(2, 0, z, candy());
}

// ---------- 10. Candy-cane arch with lanterns ----------
function cane(x0, z, s, h, lantern) {
  let i = 0;
  const st = () => ((i++) % 2 === 0) ? RED : WHITE;
  for (let y = 0; y <= h; y++) P(x0, y, z, st());
  P(x0 + s, h + 1, z, st());
  P(x0 + 2 * s, h + 1, z, st());
  P(x0 + 3 * s, h, z, st());
  P(x0 + 3 * s, h - 1, z, lantern ? GLOWSTONE : st());
}
cane(-4, -13, 1, 6, true);
cane(4, -13, -1, 6, true);

// ---------- 11. Lollipops ----------
function lolli(cx, cz, r, cy, c1, c2) {
  for (let y = 0; y < cy - r; y++) P(cx, y, cz, WHITE);
  candyDisc(cx, cy, cz, r, c1, c2);
  candyDisc(cx, cy, cz + 1, r, c1, c2);
}
lolli(-14, -6, 3, 8, PINK, WHITE);
lolli(14, -7, 3, 9, ORANGE, YELLOW);

// ---------- 12. Gingerbread folk ----------
function man(cx, z, wave, b1, b2) {
  for (let k = 0; k < 2; k++) {
    const zz = z + k;
    const front = (k === 0);
    for (const s of [-1, 1]) {
      P(cx + s, 0, zz, BROWN);
      P(cx + s, 1, zz, BROWN);
      P(cx + 2 * s, 0, zz, front ? WHITE : BROWN); // icing shoes
      if (wave && s === 1) {
        P(cx + 2, 4, zz, BROWN);
        P(cx + 3, 5, zz, BROWN);
        P(cx + 3, 6, zz, front ? WHITE : BROWN);
      } else {
        P(cx + 2 * s, 4, zz, BROWN);
        P(cx + 3 * s, 4, zz, front ? WHITE : BROWN); // icing cuffs
      }
    }
    C(cx - 1, 2, zz, cx + 1, 4, zz, BROWN); // body
    C(cx - 1, 5, zz, cx + 1, 7, zz, BROWN); // head
  }
  P(cx - 1, 6, z, BLACK); P(cx + 1, 6, z, BLACK); // eyes
  P(cx, 5, z, RED);                                 // smile
  P(cx, 4, z, WHITE);                               // bow tie
  P(cx, 3, z, b1);
  P(cx, 2, z, b2);
}
man(-9, -10, false, RED, LIME);
man(10, -9, true, CYAN, PINK);

// ---------- 13. Christmas trees + gifts ----------
function tree(cx, cz, r0, h) {
  P(cx, 0, cz, OAK_LOG);
  let o = 0;
  for (let y = 1; y <= h; y++) {
    const r = r0 - (y - 1) * (r0 - 0.7) / (h - 1);
    const rr = Math.ceil(r);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const q = dx * dx + dz * dz;
        if (q > r * r) continue;
        let col = GREEN;
        if (r >= 1 && q > (r - 1) * (r - 1)) {
          const hsh = Math.abs(dx * 7 + dz * 13 + y * 5) % 6;
          if (hsh === 0) col = CANDY[(o++) % CANDY.length];
          else if (hsh === 3 && y % 2 === 0) col = WHITE;
        }
        P(cx + dx, y, cz + dz, col);
      }
    }
  }
  P(cx, h + 1, cz, GREEN);
  P(cx, h + 2, cz, GOLD);
}
tree(-14, 1, 3.5, 8);
tree(14, 4, 2.7, 6);

C(-13, 0, -5, -12, 1, -4, RED);
P(-13, 2, -5, GOLD);
C(-11, 0, -6, -10, 1, -5, PURPLE);
P(-10, 2, -6, YELLOW);
P(-13, 0, -7, CYAN);

// ---------- 14. Candy fence around the front yard ----------
const seen = new Set();
const fence = [];
for (let a = 0; a <= 720; a++) {
  const t = Math.PI * (a / 720);
  const fx = Math.round(16 * Math.cos(t)) + 0;
  const fz = Math.round(-3 - 12 * Math.sin(t)) + 0;
  if (fz > -5) continue;
  const key = fx + ',' + fz;
  if (seen.has(key)) continue;
  seen.add(key);
  fence.push([fx, fz]);
}
for (let i = 0; i < fence.length; i++) {
  const fx = fence[i][0], fz = fence[i][1];
  const ax = Math.abs(fx);
  if (ax <= 2) continue; // gate
  if (ax === 3) { // gate posts
    P(fx, 0, fz, RED); P(fx, 1, fz, WHITE); P(fx, 2, fz, RED); P(fx, 3, fz, WHITE);
    P(fx, 4, fz, candy());
  } else if (i % 3 === 0) {
    P(fx, 0, fz, RED); P(fx, 1, fz, WHITE); P(fx, 2, fz, RED);
  } else {
    P(fx, 1, fz, WHITE);
  }
}