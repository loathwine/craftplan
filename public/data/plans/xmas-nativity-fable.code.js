// xmas-nativity-fable — prompt:
// a nativity scene in a stable under a bright star...

const rnd = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453; return s - Math.floor(s); };
const box = (x1, y1, z1, x2, y2, z2, id) => cube(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2), Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2), id);
const put = (x, y, z, id) => { if (x >= -22 && x <= 22 && z >= -22 && z <= 22 && y >= -8 && y <= 33) block(x, y, z, id); };

// ---------------- site prep: open a clearing in the forest ----------------
cube(-22, 1, -12, 22, 10, -1, AIR);
cube(-14, 1, -16, 14, 10, -13, AIR);
cube(-18, 1, 0, 22, 10, 10, AIR);
cube(-11, 0, -8, 11, 0, 9, AIR);
for (const [x, z] of [[1, -13], [3, -10], [-1, -10], [-19, -7], [-19, -11], [-22, -5], [-20, -1], [-15, 0], [-15, 2], [-18, 4], [15, 3], [18, 9], [17, -11]]) block(x, 0, z, AIR);

// ---------------- ground: straw floor, yard, path ----------------
for (let x = -11; x <= 11; x++) for (let z = -8; z <= 9; z++) {
  const r = rnd(x, z);
  let id;
  if (z >= -4) id = r < 0.5 ? SAND : (r < 0.82 ? YELLOW : PLANKS);
  else id = Math.abs(x) <= 2 ? (r < 0.3 ? COBBLE : SAND) : GRASS;
  block(x, -1, z, id);
}
for (let x = -1; x <= 1; x++) for (let z = -12; z <= -9; z++) block(x, -1, z, rnd(x, z) < 0.3 ? COBBLE : SAND);

// ---------------- palms (behind / beside the stable) ----------------
function palm(x, y0, z, h, lean) {
  for (let i = 0; i < h; i++) put(x + Math.round(lean * i / h), y0 + i, z, OAK_LOG);
  const tx = x + lean, ty = y0 + h;
  put(tx, ty, z, LEAVES); put(tx, ty + 1, z, LEAVES);
  put(tx + 1, ty - 1, z, BROWN); put(tx, ty - 1, z + 1, BROWN); put(tx - 1, ty - 1, z - 1, BROWN);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  for (const [dx, dz] of dirs) {
    const diag = dx !== 0 && dz !== 0;
    const ys = diag ? [1, 0, -1] : [1, 1, 0, -1];
    for (let k = 1; k <= ys.length; k++) put(tx + dx * k, ty + ys[k - 1], z + dz * k, (k % 2) ? LEAVES : (diag ? GREEN : LIME));
  }
}
palm(-17, 0, 6, 11, 1);
palm(19, 1, 5, 11, -1);

// ---------------- stable ----------------
// back wall
for (let x = -11; x <= 11; x++) for (let y = 0; y <= 10; y++) {
  let id = y === 0 ? COBBLE : (rnd(x, y, 3) < 0.18 ? BROWN : PLANKS);
  if (Math.abs(x) === 11 || Math.abs(x) === 4) id = OAK_LOG;
  block(x, y, 9, id);
}
for (let i = -10; i <= 10; i++) {
  const top = 15 - Math.floor(Math.abs(i) / 2);
  for (let y = 11; y <= top; y++) block(i, y, 9, i === 0 ? OAK_LOG : (rnd(i, y, 5) < 0.2 ? BROWN : PLANKS));
}
// side walls
for (const s of [-1, 1]) {
  const x = s * 11;
  cube(x, 0, -2, x, 0, 8, COBBLE);
  cube(x, 1, -2, x, 4, 8, PLANKS);
  for (let z = -2; z <= 8; z++) if (rnd(z, s, 9) < 0.25) block(x, 1 + Math.floor(rnd(z, s, 11) * 4), z, BROWN);
  for (const z of [-3, 3, 9]) cube(x, 0, z, x, 10, z, OAK_LOG);
  cube(x, 10, -3, x, 10, 9, OAK_LOG);
}
cube(11, 5, 4, 11, 9, 8, BROWN);          // boarded-up east side
cube(11, 6, 5, 11, 7, 6, AIR);            // little window
cube(-11, 7, -2, -11, 7, 8, OAK_LOG);     // rail on the open west side
// front truss + cross beam + rafters
cube(-11, 10, -3, 11, 10, -3, OAK_LOG);
cube(-11, 10, 3, 11, 10, 3, OAK_LOG);
for (let i = -10; i <= 10; i++) {
  const ry = 15 - Math.floor(Math.abs(i) / 2);
  block(i, ry, -3, OAK_LOG);
  block(i, ry, 3, OAK_LOG);
}
cube(0, 11, -3, 0, 15, -3, OAK_LOG);
for (const s of [-1, 1]) {
  line(s * 5, 11, -3, s * 1, 14, -3, OAK_LOG);
  line(s * 10, 7, -3, s * 8, 9, -3, OAK_LOG);
  block(s * 11, 7, -4, GLOWSTONE); block(s * 11, 8, -4, IRON);   // post lanterns
}
// roof: boards + thatch
for (let z = -4; z <= 10; z++) for (let i = -13; i <= 13; i++) {
  const y = 16 - Math.floor(Math.abs(i) / 2);
  const edge = (z === -4 || z === 10 || Math.abs(i) === 13);
  block(i, y, z, edge ? OAK_LOG : (rnd(i, z, 1) < 0.7 ? BROWN : PLANKS));
  if (!edge) { const r = rnd(i, z, 2); block(i, y + 1, z, r < 0.55 ? SAND : (r < 0.85 ? YELLOW : PLANKS)); }
}
cube(0, 18, -3, 0, 18, 9, OAK_LOG);
block(0, 17, -4, OAK_LOG); block(0, 17, 10, OAK_LOG);
// hanging lantern
block(0, 9, 3, IRON); block(0, 8, 3, GLOWSTONE);
// doves on the roof
block(0, 19, 6, WHITE); block(0, 19, 7, WHITE); block(0, 20, 6, WHITE); block(0, 20, 5, ORANGE);
block(-6, 15, 2, WHITE); block(-6, 15, 3, WHITE); block(-6, 16, 2, WHITE); block(-6, 16, 1, ORANGE);

// ---------------- interior dressing ----------------
for (let x = -3; x <= 3; x++) for (let z = 6; z <= 8; z++) for (let y = 0; y <= 1; y++) block(x, y, z, rnd(x, z, y + 20) < 0.75 ? YELLOW : SAND);
for (let x = -2; x <= 2; x++) for (let z = 7; z <= 8; z++) block(x, 2, z, rnd(x, z, 30) < 0.75 ? YELLOW : SAND);
cube(5, 0, 7, 6, 1, 8, YELLOW); block(5, 1, 7, SAND);
block(-6, 0, 8, COPPER); block(-5, 0, 8, COPPER); block(-6, 1, 8, COPPER); block(-5, 0, 7, BRICK);

// ---------------- figures ----------------
function person(cx, y0, cz, o) {
  const skin = o.skin === undefined ? SAND : o.skin;
  const kneel = !!o.kneel;
  const sh = y0 + (kneel ? 3 : 5);
  const sleeve = o.sleeve === undefined ? o.robe : o.sleeve;
  cube(cx - 1, y0, cz, cx + 1, sh, cz + 1, o.robe);
  cube(cx - 1, y0, cz - 1, cx + 1, y0 + (kneel ? 1 : 0), cz - 1, o.robe);
  if (kneel) cube(cx - 1, y0, cz + 2, cx + 1, y0, cz + 2, o.robe);
  if (o.stripe !== undefined) {
    cube(cx, y0 + 1, cz, cx, sh, cz, o.stripe);
    cube(cx, y0, cz - 1, cx, y0 + (kneel ? 1 : 0), cz - 1, o.stripe);
  }
  if (o.belt !== undefined) cube(cx - 1, sh - 2, cz, cx + 1, sh - 2, cz, o.belt);
  if (o.cape !== undefined) cube(cx - 1, y0 + 1, cz + 2, cx + 1, sh, cz + 2, o.cape);
  // arms
  cube(cx - 2, sh - 2, cz, cx - 2, sh, cz, sleeve);
  cube(cx + 2, sh - 2, cz, cx + 2, sh, cz, sleeve);
  if (o.hold !== undefined) {
    block(cx - 1, sh - 2, cz - 1, skin); block(cx + 1, sh - 2, cz - 1, skin);
    block(cx, sh - 2, cz - 1, o.hold); block(cx, sh - 1, cz - 1, o.hold2 === undefined ? o.hold : o.hold2);
  } else if (o.pray) {
    block(cx, sh - 1, cz - 1, skin);
    block(cx - 1, sh - 1, cz - 1, sleeve); block(cx + 1, sh - 1, cz - 1, sleeve);
  } else {
    block(cx - 2, sh - 3, cz, skin); block(cx + 2, sh - 3, cz, skin);
  }
  // head
  const hb = sh + 1;
  cube(cx - 1, hb, cz - 1, cx + 1, hb + 2, cz + 1, skin);
  cube(cx - 1, hb + 2, cz - 1, cx + 1, hb + 2, cz + 1, o.hair);
  cube(cx - 1, hb, cz + 1, cx + 1, hb + 2, cz + 1, o.hair);
  block(cx - 1, hb + 1, cz, o.hair); block(cx + 1, hb + 1, cz, o.hair);
  if (o.long) { block(cx - 1, hb, cz, o.hair); block(cx + 1, hb, cz, o.hair); }
  if (o.band !== undefined) cube(cx - 1, hb + 2, cz - 1, cx + 1, hb + 2, cz - 1, o.band);
  const eye = o.eye === undefined ? BLACK : o.eye;
  block(cx - 1, hb + 1, cz - 1, eye); block(cx + 1, hb + 1, cz - 1, eye);
  if (o.beard !== undefined) {
    cube(cx - 1, hb, cz - 1, cx + 1, hb, cz - 1, o.beard);
    if (o.longBeard) block(cx, sh, cz - 1, o.beard);
  }
  const ring = (y, id) => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx || dz) block(cx + dx, y, cz + dz, id); };
  if (o.crown !== undefined) {
    ring(hb + 3, o.crown);
    block(cx, hb + 3, cz - 1, o.jewel === undefined ? RED : o.jewel);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) block(cx + dx, hb + 4, cz + dz, o.crown);
  }
  if (o.turban !== undefined) {
    cube(cx - 1, hb + 3, cz - 1, cx + 1, hb + 3, cz + 1, o.turban);
    block(cx, hb + 4, cz, o.turban);
    block(cx, hb + 3, cz - 1, o.jewel === undefined ? GOLD : o.jewel);
  }
  if (o.halo) ring(hb + 4, GOLD);
  if (o.staff) {
    const sx = cx + 3 * o.staff;
    cube(sx, y0 - (o.staffDrop || 0), cz, sx, y0 + 9, cz, OAK_LOG);
    if (o.crook) { block(sx, y0 + 10, cz, OAK_LOG); block(sx - o.staff, y0 + 10, cz, OAK_LOG); block(sx - o.staff, y0 + 9, cz, OAK_LOG); }
  }
}

// Holy family
person(-5, 0, 0, { kneel: true, robe: BLUE, stripe: WHITE, sleeve: LIGHT_BLUE, hair: BLUE, band: WHITE, long: true, cape: BLUE, pray: true, halo: true });
person(6, 0, 0, { robe: BROWN, belt: YELLOW, sleeve: ORANGE, cape: ORANGE, hair: BROWN, beard: BROWN, halo: true, staff: -1 });

// manger + child
for (const x of [-2, 2]) for (const z of [-1, 1]) block(x, 0, z, OAK_LOG);
cube(-2, 1, -1, 2, 1, 1, PLANKS);
cube(-2, 2, -1, 2, 2, -1, PLANKS); cube(-2, 2, 1, 2, 2, 1, PLANKS);
block(-2, 2, 0, PLANKS); block(2, 2, 0, PLANKS);
cube(-1, 2, 0, 1, 2, 0, YELLOW);
block(-1, 3, 0, SAND); cube(0, 3, 0, 1, 3, 0, WHITE);
block(-1, 3, 1, GLOWSTONE); block(0, 3, 1, YELLOW); block(1, 3, 1, YELLOW); block(2, 3, 0, YELLOW); block(-2, 3, 1, YELLOW);
block(-1, 4, 1, GOLD);

// ox (lying, west side)
cube(-10, 0, 4, -8, 2, 8, BROWN);
cube(-10, 1, 2, -8, 3, 3, BROWN);
cube(-10, 1, 2, -8, 1, 2, WHITE); block(-9, 1, 2, PINK);
block(-10, 3, 2, BLACK); block(-8, 3, 2, BLACK);
block(-10, 4, 3, WHITE); block(-8, 4, 3, WHITE);
block(-10, 0, 3, BROWN); block(-8, 0, 3, BROWN);
block(-9, 2, 6, WHITE); block(-9, 2, 7, WHITE);

// donkey (standing, east side)
for (const x of [8, 10]) for (const z of [5, 8]) cube(x, 0, z, x, 1, z, GRAY);
cube(8, 2, 5, 10, 4, 8, GRAY);
cube(8, 3, 4, 10, 5, 4, GRAY);
cube(8, 4, 2, 10, 6, 3, GRAY);
cube(8, 4, 2, 10, 4, 2, WHITE);
block(8, 6, 2, BLACK); block(10, 6, 2, BLACK);
cube(8, 7, 3, 8, 8, 3, GRAY); cube(10, 7, 3, 10, 8, 3, GRAY);
block(9, 6, 4, BLACK); block(9, 5, 5, BLACK);
cube(8, 4, 6, 10, 4, 7, RED);             // saddle blanket

// angel on the gable
person(0, 9, -6, { robe: WHITE, belt: GOLD, sleeve: WHITE, hair: YELLOW, long: true, pray: true, halo: true });
for (const s of [-1, 1]) {
  for (const [a, y, b] of [[2, 12, 3], [2, 13, 4], [2, 14, 5], [2, 15, 6], [3, 16, 7], [5, 17, 8], [7, 18, 8]]) box(s * a, y, -5, s * b, y, -5, MARBLE);
  block(s * 3, 12, -5, LIGHT_GRAY); block(s * 4, 13, -5, LIGHT_GRAY); block(s * 5, 14, -5, LIGHT_GRAY); block(s * 6, 15, -5, LIGHT_GRAY);
}

// three kings (east, bearing gifts)
person(13, 1, -7, { robe: PURPLE, stripe: GOLD, belt: GOLD, cape: RED, hair: BROWN, beard: BROWN, crown: GOLD, jewel: RED, hold: GOLD });
person(16, 1, -4, { robe: RED, stripe: YELLOW, belt: GOLD, cape: CYAN, skin: BROWN, eye: WHITE, hair: BLACK, turban: WHITE, jewel: GOLD, hold: COPPER, hold2: PURPLE });
person(20, 1, -7, { robe: GREEN, stripe: WHITE, belt: GOLD, cape: MAGENTA, hair: WHITE, beard: WHITE, longBeard: true, crown: GOLD, jewel: NEON_BLUE, hold: IRON, hold2: CYAN });

// standing camel (behind the kings)
for (const x of [15, 16]) for (const z of [4, 8]) cube(x, 0, z, x, 2, z, SAND);
cube(15, 3, 3, 16, 5, 9, SAND);
cube(15, 6, 5, 16, 6, 7, RED); cube(15, 7, 6, 16, 7, 6, PURPLE);
for (const x of [14, 17]) { cube(x, 4, 5, x, 5, 7, RED); cube(x, 3, 5, x, 3, 7, GOLD); }
cube(15, 5, 2, 16, 8, 2, SAND);
cube(15, 8, 0, 16, 9, 1, SAND);
cube(15, 8, 0, 16, 8, 0, BROWN);
block(15, 10, 1, SAND); block(16, 10, 1, SAND);
cube(15, 7, 2, 16, 7, 2, RED);
block(15, 4, 10, SAND);
block(14, 5, 8, BROWN); block(17, 5, 8, BROWN); block(14, 4, 8, BROWN); block(17, 4, 8, BROWN);   // packs

// resting camel (far east)
cube(19, 1, -1, 20, 3, 3, SAND);
cube(19, 4, 0, 20, 4, 2, BLUE); cube(19, 5, 1, 20, 5, 1, GOLD);
cube(19, 3, -2, 20, 6, -2, SAND);
cube(19, 6, -4, 20, 7, -3, SAND);
cube(19, 6, -4, 20, 6, -4, BROWN);
block(19, 8, -3, SAND); block(20, 8, -3, SAND);
block(18, 1, 0, SAND); block(18, 1, 2, SAND); block(21, 1, 0, SAND); block(21, 1, 2, SAND);

// shepherds + flock (west)
person(-14, 1, -6, { robe: LIGHT_GRAY, belt: BROWN, cape: BROWN, hair: WHITE, long: true, band: RED, beard: GRAY, staff: -1, staffDrop: 1, crook: true });
person(-18, 0, -3, { kneel: true, robe: GREEN, stripe: LIME, cape: BROWN, hair: BLACK, pray: true });
function sheep(x, y, z) {
  block(x, y, z, BLACK); block(x + 1, y, z, BLACK); block(x, y, z + 2, BLACK); block(x + 1, y, z + 2, BLACK);
  cube(x, y + 1, z, x + 1, y + 2, z + 2, WHITE);
  cube(x, y + 2, z - 1, x + 1, y + 3, z - 1, BLACK);
  cube(x, y + 3, z, x + 1, y + 3, z, WHITE);
}
sheep(-21, 0, -6);
sheep(-9, 0, -8);
sheep(-13, 1, -2);
sheep(6, 0, -8);

// campfire
block(-17, 0, -9, OAK_LOG); block(-17, 1, -9, FIRE);
block(-18, 0, -9, COBBLE); block(-16, 0, -9, COBBLE); block(-17, 0, -10, COBBLE); block(-17, 0, -8, COBBLE);

// yard lantern posts
for (const s of [-1, 1]) { cube(s * 11, 1, -10, s * 11, 2, -10, COBBLE); block(s * 11, 3, -10, GLOWSTONE); block(s * 11, 4, -10, COBBLE); }

// ---------------- the star ----------------
const SX = 0, SY = 27, SZ = 1;
for (let k = 1; k <= 6; k++) { const w = k <= 3 ? 1 : 0; box(SX - w, SY + k, SZ, SX + w, SY + k, SZ, k <= 3 ? GOLD : YELLOW); }
for (let k = 1; k <= 7; k++) { const w = k <= 4 ? 1 : 0; box(SX - w, SY - k, SZ, SX + w, SY - k, SZ, k <= 4 ? GOLD : YELLOW); }
for (const s of [-1, 1]) for (let k = 1; k <= 7; k++) { const w = k <= 3 ? 1 : 0; box(SX + s * k, SY - w, SZ, SX + s * k, SY + w, SZ, k <= 3 ? GOLD : YELLOW); }
for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let k = 1; k <= 4; k++) {
  put(SX + sx * k, SY + sy * k, SZ, k <= 2 ? GOLD : YELLOW);
  if (k <= 3) { put(SX + sx * k, SY + sy * (k - 1), SZ, GOLD); put(SX + sx * (k - 1), SY + sy * k, SZ, GOLD); }
}
box(SX, SY, SZ - 4, SX, SY, SZ - 3, GOLD); box(SX, SY, SZ + 3, SX, SY, SZ + 4, GOLD);
sphere(SX, SY, SZ, 2, GLOWSTONE);
put(SX, SY + 6, SZ, GLOWSTONE); put(SX, SY - 7, SZ, GLOWSTONE); put(SX - 7, SY, SZ, GLOWSTONE); put(SX + 7, SY, SZ, GLOWSTONE);
// distant stars
for (const [x, y, z, g] of [[-15, 28, 8, 1], [12, 31, 10, 0], [-9, 32, 5, 0], [18, 25, 12, 1], [-19, 22, 10, 0], [9, 23, 12, 0], [-12, 20, 14, 1], [16, 29, 3, 0], [-5, 24, 14, 0], [20, 32, 6, 1], [-20, 30, 2, 0], [5, 33, 12, 0], [-14, 33, -2, 1], [13, 21, 14, 0]]) put(x, y, z, g ? GLOWSTONE : WHITE);