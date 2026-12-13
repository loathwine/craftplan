// xmas-snowman-opus — prompt:
// a snowman with a top hat and a carrot nose...

cylinder(0, -1, 0, 17, 12, AIR);
disk(0, -1, 0, 17, SNOW);

function shell(cx, cy, cz, r, id) {
  const ri = Math.ceil(r) + 1;
  for (let dx = -ri; dx <= ri; dx++)
    for (let dy = -ri; dy <= ri; dy++)
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d <= r + 0.25 && d > r - 1.3) block(cx + dx, cy + dy, cz + dz, id);
      }
}
function frontZ(cx, cy, cz, r, x, y) {
  const s = (r + 0.25) * (r + 0.25) - (x - cx) * (x - cx) - (y - cy) * (y - cy);
  if (s < 0) return null;
  return cz - Math.floor(Math.sqrt(s));
}
function onFront(cx, cy, cz, r, x, y, id) {
  const z = frontZ(cx, cy, cz, r, x, y);
  if (z !== null) block(x, y, z, id);
}
function ring(cx, cy, cz, r, id, alt, altEvery) {
  const ri = Math.ceil(r);
  for (let dx = -ri; dx <= ri; dx++)
    for (let dz = -ri; dz <= ri; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= r + 0.25) {
        const edge = d > r - 1.25;
        const a = Math.atan2(dz, dx);
        const stripe = alt !== undefined && edge && Math.floor((a + Math.PI) / (2 * Math.PI) * altEvery) % 2 === 0;
        block(cx + dx, cy, cz + dz, stripe ? alt : id);
      }
    }
}

const drifts = [[-9, -4, 3], [8, 5, 3], [-4, 9, 2.5], [14, -2, 2.5], [-15, 6, 2]];
for (const [x, z, r] of drifts) {
  disk(x, 0, z, r, SNOW);
  disk(x, 1, z, r - 1.5, SNOW);
}

shell(0, 5, 0, 6, SNOW);
shell(0, 13, 0, 4.5, SNOW);
shell(0, 20, 0, 3.5, SNOW);
const flecks = [[-4, 2], [3, 7], [-2, 8], [5, 3], [-5, 6], [1, 1]];
for (const [x, y] of flecks) onFront(0, 5, 0, 6, x, y, WHITE);

onFront(0, 20, 0, 3.5, -1, 21, OBSIDIAN);
onFront(0, 20, 0, 3.5, 1, 21, OBSIDIAN);
onFront(0, 20, 0, 3.5, -2, 22, LIGHT_GRAY);
onFront(0, 20, 0, 3.5, 2, 22, LIGHT_GRAY);
onFront(0, 20, 0, 3.5, -2, 19, PINK);
onFront(0, 20, 0, 3.5, 2, 19, PINK);
for (const [x, y] of [[-2, 18], [-1, 17], [0, 17], [1, 17], [2, 18]]) onFront(0, 20, 0, 3.5, x, y, OBSIDIAN);

const nz = frontZ(0, 20, 0, 3.5, 0, 20);
block(0, 20, nz - 1, ORANGE);
block(1, 20, nz - 1, ORANGE);
block(-1, 20, nz - 1, ORANGE);
block(0, 21, nz - 1, ORANGE);
block(0, 19, nz - 1, ORANGE);
block(0, 20, nz - 2, ORANGE);
block(0, 21, nz - 2, ORANGE);
block(1, 20, nz - 2, ORANGE);
block(0, 20, nz - 3, ORANGE);
block(0, 20, nz - 4, ORANGE);
block(0, 19, nz - 5, ORANGE);
block(-1, 21, nz - 1, COPPER);

for (const y of [15, 13, 11]) onFront(0, 13, 0, 4.5, 0, y, OBSIDIAN);
for (const y of [8, 5, 2]) onFront(0, 5, 0, 6, 0, y, OBSIDIAN);

ring(0, 16, 0, 4, RED, WHITE, 10);
ring(0, 17, 0, 3, RED, WHITE, 8);
for (let y = 16; y >= 8; y--) {
  const stripe = (y === 13 || y === 10);
  for (const x of [2, 3]) {
    const z = frontZ(0, 13, 0, 4.5, x, y);
    const zz = z === null ? -2 : z - 1;
    block(x, y, zz, stripe ? WHITE : RED);
  }
}
block(2, 7, frontZ(0, 5, 0, 6, 2, 7) - 1, RED);
block(3, 7, frontZ(0, 5, 0, 6, 3, 7) - 1, WHITE);
for (let i = 0; i < 6; i++) block(-3 - (i > 3 ? 1 : 0), 16 - i, 3 + (i > 1 ? 1 : 0), i % 3 === 2 ? WHITE : RED);

ring(0, 23, 0, 4.5, BLACK);
hollowCylinder(0, 24, 0, 3, 6, BLACK);
disk(0, 29, 0, 3, BLACK);
cylinder(0, 24, 0, 3.2, 1, RED);
block(0, 24, -3, GOLD);
block(-1, 24, -3, GOLD);
block(1, 24, -3, GOLD);
block(-2, 25, -3, GREEN);
block(-3, 25, -2, GREEN);
block(-2, 24, -4, RED);
block(-3, 24, -3, RED);
block(3, 24, 3, SNOW);
block(4, 24, 2, SNOW);
block(2, 24, 4, SNOW);

block(4, 24, -1, BROWN);
block(4, 24, 0, BROWN);
block(4, 25, -1, BROWN);
block(4, 24, -2, RED);
block(4, 25, -2, YELLOW);
block(4, 24, 1, BLACK);

line(-4, 14, 0, -10, 20, -1, OAK_LOG);
line(-10, 20, -1, -11, 23, -1, OAK_LOG);
line(-10, 20, -1, -13, 21, -1, OAK_LOG);
line(-8, 18, -1, -9, 20, -2, OAK_LOG);
cube(-12, 22, -2, -11, 23, -1, RED);
block(-12, 24, -1, RED);
line(4, 13, 0, 9, 9, -2, OAK_LOG);
line(7, 11, -1, 8, 12, -2, OAK_LOG);
line(10, 2, -2, 10, 17, -2, BROWN);
cube(9, 0, -3, 11, 1, -1, YELLOW);
block(10, 2, -3, YELLOW); block(10, 2, -1, YELLOW); block(9, 2, -2, YELLOW); block(11, 2, -2, YELLOW);
block(8, 0, -2, YELLOW); block(12, 0, -2, YELLOW); block(10, 0, -4, YELLOW); block(10, 0, 0, YELLOW);
cube(9, 3, -3, 11, 3, -1, RED);

function pine(x, z, h, lights) {
  cylinder(x, 0, z, 0.6, 3, OAK_LOG);
  let y = 2;
  const tiers = Math.floor((h - 3) / 3);
  for (let t = 0; t < tiers; t++) {
    const r = Math.max(1, 4.2 - t * (3.2 / Math.max(1, tiers - 1)));
    disk(x, y, z, r, GREEN);
    disk(x, y + 1, z, r - 1, GREEN);
    disk(x, y + 2, z, Math.max(0.5, r - 2), GREEN);
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++)
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.25 && d > r - 0.85 && (dx * 3 + dz * 5 + t) % 3 !== 0) block(x + dx, y + 1, z + dz, SNOW);
      }
    y += 3;
  }
  block(x, y, z, GREEN);
  block(x, y + 1, z, SNOW);
  if (lights) {
    const cols = [RED, YELLOW, NEON_BLUE, GOLD, RED, YELLOW];
    let k = 0;
    for (let t = 0; t < tiers; t++) {
      const r = Math.max(1, 4.2 - t * (3.2 / Math.max(1, tiers - 1)));
      for (let a = 0; a < 6; a++) {
        const ang = a * Math.PI / 3 + t;
        const bx = Math.round(x + Math.cos(ang) * r), bz = Math.round(z + Math.sin(ang) * r);
        block(bx, 2 + t * 3, bz, cols[k++ % cols.length]);
      }
    }
    block(x, y + 1, z, GLOWSTONE);
    block(x, y + 2, z, GOLD);
  }
}
pine(-12, 10, 16, true);
pine(13, 11, 14, false);
pine(4, 15, 18, false);
pine(-4, 15, 12, false);
pine(-16, 0, 11, false);
pine(16, 2, 12, false);

function present(x, z, w, h, col, rib) {
  cube(x, 0, z, x + w - 1, h - 1, z + w - 1, col);
  const m = Math.floor(w / 2);
  line(x + m, 0, z, x + m, h - 1, z, rib);
  line(x, h - 1, z + m, x + w - 1, h - 1, z + m, rib);
  line(x + m, h - 1, z, x + m, h - 1, z + w - 1, rib);
  block(x + m, h, z + m, rib);
}
present(-15, 5, 3, 2, BLUE, WHITE);
present(-11, 5, 2, 2, PURPLE, GOLD);
present(-8, 7, 3, 3, RED, GOLD);
present(-14, 3, 2, 1, LIME, RED);

sphere(14, 1, -7, 2, SNOW);
sphere(14, 4, -7, 1.5, SNOW);
sphere(14, 6, -7, 1.2, SNOW);
block(13, 7, -8, OBSIDIAN); block(15, 7, -8, OBSIDIAN);
block(14, 6, -9, ORANGE); block(14, 6, -10, ORANGE);
block(14, 4, -9, OBSIDIAN);
disk(14, 8, -7, 1, BLUE); block(14, 9, -7, WHITE);
ring(14, 5, -7, 1.6, LIGHT_BLUE);
line(12, 4, -7, 10, 6, -7, OAK_LOG);
line(16, 4, -7, 17, 3, -8, OAK_LOG);

line(-10, 0, -12, -10, 0, -6, IRON);
line(-7, 0, -12, -7, 0, -6, IRON);
block(-10, 1, -13, IRON); block(-7, 1, -13, IRON);
cube(-10, 1, -11, -7, 1, -7, RED);
for (const z of [-11, -9, -7]) line(-10, 1, z, -7, 1, z, BROWN);
line(-10, 2, -13, -7, 2, -13, RED);
line(-9, 2, -14, -8, 1, -15, BROWN);

cube(-5, 0, -13, -3, 0, -11, WHITE);
cube(-5, 1, -13, -4, 1, -12, WHITE);
block(-4, 2, -12, WHITE);
block(-2, 0, -10, WHITE);

cylinder(12, 0, -11, 0.6, 1, BLACK);
line(12, 1, -11, 12, 9, -11, BLACK);
cube(11, 10, -12, 13, 10, -10, BLACK);
block(12, 11, -11, GLOWSTONE);
block(11, 11, -12, GLASS); block(13, 11, -12, GLASS); block(11, 11, -10, GLASS); block(13, 11, -10, GLASS);
cube(11, 12, -12, 13, 12, -10, BLACK);
block(12, 13, -11, BLACK);
for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) block(12 + dx, 7 + dy, -12, GREEN);
block(12, 7, -13, RED);

for (let i = 0; i < 5; i++) {
  const z = -7 - i * 2;
  block(i % 2 === 0 ? 1 : 2, -1, z, LIGHT_GRAY);
}