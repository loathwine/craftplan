// xmas-elf-sonnet55 — prompt:
// a Christmas elf carrying a tower of presents...

const cx = -4;

// ---------- clear site ----------
cube(-15, 0, -13, 15, 33, 9, AIR);

// ---------- snowy ground ----------
function hsh(x, z) {
  return ((x * 73856093) ^ (z * 19349663)) >>> 0;
}
for (let x = -15; x <= 13; x++) {
  for (let z = -11; z <= 11; z++) {
    const e = Math.pow((x + 1) / 14, 2) + Math.pow(z / 11, 2);
    if (e < 1) {
      block(x, 0, z, SNOW);
      if (e > 0.6 && hsh(x, z) % 100 < 18) block(x, 1, z, SNOW);
    }
  }
}

// ---------- helpers ----------
function present(x1, y1, z1, x2, y2, z2, body, rib) {
  cube(x1, y1, z1, x2, y2, z2, body);
  const mx = (x1 + x2) >> 1;
  const mz = (z1 + z2) >> 1;
  cube(mx, y1, z1, mx, y2, z2, rib);
  cube(x1, y1, mz, x2, y2, mz, rib);
}
function bowFront(x, y, z, col) {
  block(x, y, z, col);
  for (const s of [-1, 1]) {
    block(x + s, y, z, col);
    block(x + 2 * s, y + 1, z, col);
    block(x + 3 * s, y, z, col);
    block(x + 2 * s, y - 1, z, col);
    block(x + s, y - 1, z, col);
    block(x + 2 * s, y - 2, z, col);
  }
}
function pine(px, pz) {
  cylinder(px, 0, pz, 0, 3, OAK_LOG);
  cube(px, 0, pz, px, 3, pz, OAK_LOG);
  for (let j = 0; j < 10; j++) {
    const r = 3.4 - (j % 3) * 0.9 - Math.floor(j / 3) * 0.5;
    disk(px, 3 + j, pz, Math.max(0.6, r), j % 3 === 2 ? SNOW : GREEN);
  }
  block(px, 13, pz, GLOWSTONE);
  block(px, 14, pz, YELLOW);
  const orn = [[2, 4, 0, RED], [-2, 4, 1, YELLOW], [0, 4, -2, BLUE], [1, 7, 1, RED], [-1, 7, -1, YELLOW], [0, 9, 1, MAGENTA], [-2, 5, -1, LIGHT_BLUE]];
  for (const o of orn) block(px + o[0], o[1], pz + o[2], o[3]);
}

// ---------- background trees ----------
pine(-12, 7);
pine(11, 8);

// ---------- ground presents ----------
present(-11, 1, -9, -9, 3, -7, BLUE, YELLOW);
present(-8, 1, -9, -6, 2, -7, PINK, WHITE);
present(4, 1, -9, 7, 4, -6, ORANGE, RED);
present(5, 5, -8, 6, 6, -7, LIME, WHITE);
present(9, 1, -5, 12, 3, -3, CYAN, MAGENTA);
block(5, 7, -7, RED);
block(6, 7, -7, RED);

// ---------- ELF: boots & legs ----------
for (const s of [-1, 1]) {
  const x1 = s < 0 ? cx - 3 : cx + 1;
  const x2 = x1 + 2;
  const xm = x1 + 1;
  cube(x1, 1, -2, x2, 2, 1, GREEN);
  cube(x1, 1, -3, x2, 2, -3, GREEN);
  cube(x1, 2, -4, x2, 3, -4, GREEN);
  cube(xm, 3, -5, xm, 4, -5, GREEN);
  block(xm, 4, -6, GOLD);
  for (let y = 3; y <= 8; y++) {
    cube(x1, y, -1, x2, y, 1, y % 2 ? WHITE : RED);
  }
}

// ---------- ELF: tunic (shifted up by 1) ----------
cube(cx - 5, 9, -3, cx + 5, 9, 3, WHITE);
cube(cx - 5, 10, -3, cx + 5, 11, 3, GREEN);
cube(cx - 4, 12, -3, cx + 4, 12, 3, BLACK);
cube(cx - 4, 13, -2, cx + 4, 15, 2, GREEN);
cube(cx - 3, 16, -2, cx + 3, 16, 2, WHITE);
cube(cx - 1, 11, -4, cx + 1, 13, -4, GOLD);
block(cx, 12, -4, BLACK);
block(cx, 14, -3, RED);
block(cx, 15, -3, RED);
for (let x = cx - 4; x <= cx + 4; x += 2) block(x, 10, -3, GOLD);
// back sash detail
cube(cx - 2, 13, 3, cx + 2, 15, 3, RED);

// ---------- ELF: arms ----------
// left arm holds candy cane
cube(cx - 6, 10, -1, cx - 5, 15, 0, GREEN);
cube(cx - 6, 10, -1, cx - 5, 10, 0, WHITE);
cube(cx - 6, 8, -1, cx - 5, 9, 0, SAND);
for (let y = 1; y <= 17; y++) {
  cube(cx - 7, y, -1, cx - 7, y, 0, Math.floor(y / 2) % 2 ? WHITE : RED);
}
cube(cx - 8, 18, -1, cx - 8, 18, 0, RED);
cube(cx - 9, 18, -1, cx - 9, 18, 0, WHITE);
cube(cx - 7, 18, -1, cx - 7, 18, 0, WHITE);
cube(cx - 9, 17, -1, cx - 9, 17, 0, RED);
cube(cx - 9, 16, -1, cx - 9, 16, 0, WHITE);
// right arm holds the tower up
cube(cx + 5, 13, -1, cx + 6, 15, 0, GREEN);
cube(cx + 5, 12, -1, cx + 8, 13, 0, GREEN);
cube(cx + 9, 12, -1, cx + 9, 13, 0, WHITE);
cube(cx + 10, 12, -1, cx + 11, 13, 0, SAND);
cube(cx + 10, 12, 1, cx + 11, 12, 1, SAND);

// ---------- ELF: head ----------
const HY = 1; // head offset
cube(cx - 3, 17, -4, cx + 3, 22, 3, SAND);
cube(cx - 4, 18, -3, cx + 4, 21, 2, SAND);
// back hair
cube(cx - 4, 18, 2, cx + 4, 22, 3, ORANGE);
cube(cx - 4, 18, -1, cx - 4, 21, 1, ORANGE);
cube(cx + 4, 18, -1, cx + 4, 21, 1, ORANGE);
// fringe
for (const x of [-3, -2, -1, 1, 2, 3]) block(cx + x, 22, -4, ORANGE);
block(cx - 3, 21, -4, ORANGE);
block(cx + 3, 21, -4, ORANGE);
// face
for (const s of [-1, 1]) {
  cube(cx + 2 * s, 20, -4, cx + 2 * s, 21, -4, BLACK);
  cube(cx + 3 * s, 20, -4, cx + 3 * s, 21, -4, WHITE);
  block(cx + 3 * s, 19, -4, PINK);
  block(cx + 2 * s, 18, -4, RED);
}
sphere(cx, 19, -5, 1, RED);
block(cx, 18, -4, SAND);
for (const m of [[-2, 18], [-1, 17], [0, 17], [1, 17], [2, 18]]) {
  block(cx + m[0], m[1], -4, RED);
}
// pointy ears
for (const s of [-1, 1]) {
  cube(cx + 5 * s, 20, -1, cx + 5 * s, 21, 0, SAND);
  cube(cx + 6 * s, 21, -1, cx + 6 * s, 22, 0, SAND);
  cube(cx + 7 * s, 22, -1, cx + 7 * s, 23, 0, SAND);
  block(cx + 5 * s, 20, -1, PINK);
}
// hat brim
cube(cx - 4, 23, -5, cx + 4, 24, 4, WHITE);
// hat cone
for (let k = 0; k < 6; k++) {
  disk(cx, 25 + k, 0, 4.2 - 0.6 * k, k === 2 ? RED : GREEN);
}
// drooping tip
{
  const P0 = [cx - 1, 29.5], P1 = [cx - 7, 33], P2 = [cx - 11, 26];
  let last = [0, 0];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0];
    const y = (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1];
    sphere(Math.round(x), Math.round(y), 0, Math.max(0.6, 1.5 - 0.9 * t), GREEN);
    last = [Math.round(x), Math.round(y)];
  }
  sphere(last[0], last[1] - 1, 0, 2, WHITE);
  block(last[0], last[1] - 3, 0, GOLD);
}
// holly on brim
block(cx + 3, 25, -4, GREEN);
block(cx + 4, 25, -3, GREEN);
block(cx + 3, 24, -5, RED);
block(cx + 4, 24, -5, RED);

// ---------- TOWER OF PRESENTS ----------
present(3, 14, -4, 11, 18, 4, RED, GOLD);
present(4, 19, -3, 10, 23, 3, BLUE, YELLOW);
present(5, 24, -2, 10, 27, 3, PURPLE, WHITE);
present(5, 28, -2, 9, 30, 2, LIGHT_BLUE, RED);
present(6, 31, -1, 9, 32, 2, PINK, GOLD);
// front bows
bowFront(7, 16, -5, GOLD);
bowFront(7, 21, -4, YELLOW);
bowFront(7, 25, -3, WHITE);
// side tags
block(11, 15, -1, WHITE);
block(12, 15, -1, WHITE);
block(12, 14, -1, WHITE);
block(10, 21, 4, WHITE);
// top bow (flat)
block(7, 33, 0, GLOWSTONE);
for (const s of [-1, 1]) {
  block(7 + s, 33, 0, RED);
  block(7 + 2 * s, 33, 1, RED);
  block(7 + 2 * s, 33, -1, RED);
  block(7 + 3 * s, 33, 0, RED);
}

// ---------- falling snow flakes around ----------
const flakes = [[-14, 12, -6], [-12, 22, -8], [-9, 30, -9], [3, 28, -10], [13, 24, -7], [14, 16, -4], [-15, 8, -3], [12, 4, -9], [-6, 33, -5], [14, 30, 0], [-14, 26, 3], [0, 33, -8]];
for (const f of flakes) block(f[0], f[1], f[2], SNOW);

// lanterns on ground
for (const l of [[-3, 0, -11], [3, 0, -11]]) {
  cube(l[0], 1, l[2], l[0], 2, l[2], IRON);
  block(l[0], 3, l[2], GLOWSTONE);
  block(l[0], 4, l[2], RED);
}