// xmas-lucia-haiku55 — prompt:
// Saint Lucia wearing a crown of candles...

// Saint Lucia wearing a crown of candles. Front = north (-Z).
const B = 2; // Lucia's feet (top of pedestal)
const Y = h => B + h;

const inE = (x, z, rx, rz) => (x * x) / (rx * rx) + (z * z) / (rz * rz) <= 1.0001;
const edgeE = (x, z, rx, rz) =>
  !inE(x + 1, z, rx, rz) || !inE(x - 1, z, rx, rz) || !inE(x, z + 1, rx, rz) || !inE(x, z - 1, rx, rz);

// filled ellipse centred on (cx, y, cz); pick(dx, dz, isEdge) returns a block id
function ellipse(cx, y, cz, rx, rz, pick) {
  const R = Math.ceil(Math.max(rx, rz)) + 1;
  for (let dx = -R; dx <= R; dx++)
    for (let dz = -R; dz <= R; dz++)
      if (inE(dx, dz, rx, rz)) block(cx + dx, y, cz + dz, pick(dx, dz, edgeE(dx, dz, rx, rz)));
}
const plain = id => () => id;
// vertical pleats: alternating white / light-grey bands around the skirt edge
const pleat = (dx, dz, edge) => {
  if (!edge) return WHITE;
  const band = Math.floor(((Math.atan2(dz, dx) + Math.PI) * 12) / (2 * Math.PI));
  return band % 2 ? LIGHT_GRAY : WHITE;
};

// ---------- site: clear, pedestal, night tapestry ----------
cube(-14, 0, -14, 14, 30, 14, AIR);
cube(-7, 0, -7, 7, 0, 7, COBBLE);
cube(-6, 1, -6, 6, 1, 6, STONE);
for (let x = -6; x <= 6; x++)
  for (let z = -6; z <= 6; z++)
    if (Math.abs(x) === 6 || Math.abs(z) === 6) block(x, 1, z, MARBLE);
for (const [sx, sz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
  line(sx, 2, sz, sx, 7, sz, MARBLE);
  block(sx, 8, sz, GLOWSTONE);
}
// dark-blue tapestry with gold stars as backdrop
for (let x = -13; x <= 13; x++)
  for (let y = 0; y <= 27; y++)
    block(x, y, 13, ((x * 31 + y * 17) % 23 + 23) % 23 === 0 ? GOLD : BLUE);

// ---------- tärnor (maids with candles), feet on the ground ----------
function maid(cx, cz) {
  for (let h = 0; h <= 7; h++) ellipse(cx, h, cz, 2.8 - 0.1 * h, 2.0 - 0.07 * h, pleat);
  ellipse(cx, 8, cz, 2.2, 1.6, (dx, dz, e) => (e ? RED : WHITE));
  for (let h = 9; h <= 11; h++) ellipse(cx, h, cz, 2.0, 1.4, plain(WHITE));
  for (const sx of [-3, 3]) for (let h = 8; h <= 10; h++) block(cx + sx, h, cz, WHITE);
  block(cx + 3, 7, cz, PINK);          // hand
  block(cx + 3, 7, cz - 1, WHITE);     // candle
  block(cx + 3, 8, cz - 1, WHITE);
  block(cx + 3, 9, cz - 1, FIRE);
  block(cx, 12, cz, PINK);             // neck
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      for (let h = 13; h <= 15; h++)
        block(cx + dx, h, cz + dz, h === 15 || dz === 1 ? BROWN : PINK);
  block(cx - 1, 14, cz - 1, BLACK);
  block(cx + 1, 14, cz - 1, BLACK);
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      block(cx + dx, 16, cz + dz, LEAVES); // lingonberry-leaf wreath
  block(cx, 16, cz, BROWN);
  block(cx - 1, 16, cz - 1, RED);
  block(cx + 1, 16, cz + 1, RED);
}

// ---------- stjärngossar (star boys) with pointed hats ----------
function starBoy(cx, cz) {
  for (let h = 0; h <= 7; h++)
    ellipse(cx, h, cz, 2.0, 1.5, (dx, dz, e) => (h === 0 && e ? GOLD : pleat(dx, dz, e)));
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      for (let h = 8; h <= 9; h++)
        block(cx + dx, h, cz + dz, h === 9 && dz === 1 ? YELLOW : PINK);
  block(cx - 1, 8, cz - 1, BLACK);
  block(cx + 1, 8, cz - 1, BLACK);
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      block(cx + dx, 10, cz + dz, BLUE);
  for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]])
    block(cx + dx, 11, cz + dz, BLUE);
  block(cx, 12, cz, BLUE);
  block(cx, 10, cz - 1, GOLD);
  block(cx, 11, cz - 1, GOLD);
}

maid(-10, 3);
maid(10, 3);
starBoy(-8, 9);
starBoy(8, 9);

// ---------- Lucia ----------
// white robe with pleats and a gold hem
for (let h = 0; h <= 10; h++) ellipse(0, Y(h), 0, 5 - 0.15 * h, 3.6 - 0.1 * h, pleat);
ellipse(0, Y(0), 0, 5, 3.6, (dx, dz, e) => (e ? GOLD : WHITE));

// red sash with bow at the front
ellipse(0, Y(11), 0, 3.0, 2.2, (dx, dz, e) => (e ? RED : WHITE));
for (const x of [-1, 0, 1]) block(x, Y(11), -3, RED);
block(-1, Y(10), -3, RED);
block(1, Y(10), -3, RED);

// bodice and shoulders
ellipse(0, Y(12), 0, 2.8, 2.0, plain(WHITE));
ellipse(0, Y(13), 0, 2.8, 2.0, plain(WHITE));
ellipse(0, Y(14), 0, 3.0, 2.1, plain(WHITE));
ellipse(0, Y(15), 0, 3.2, 2.2, plain(WHITE));
ellipse(0, Y(16), 0, 2.6, 1.9, (dx, dz, e) => (e ? LIGHT_GRAY : WHITE));

// hanging sleeves with pink hands
for (const sx of [-4, 4]) for (let h = 8; h <= 14; h++) for (const z of [-1, 0]) block(sx, Y(h), z, WHITE);
for (const sx of [-3, 3]) for (const h of [12, 13]) for (const z of [-1, 0]) block(sx, Y(h), z, WHITE);
for (const sx of [-4, 4]) for (const z of [-1, 0]) block(sx, Y(7), z, PINK);

// neck
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) block(dx, Y(17), dz, PINK);

// head: sphere of radius ~3, hair over the top and back, face on the north side
for (let dx = -3; dx <= 3; dx++)
  for (let dy = -3; dy <= 3; dy++)
    for (let dz = -3; dz <= 3; dz++) {
      if (dx * dx + dy * dy + dz * dz > 9.5) continue;
      const hair =
        dy >= 3 ||
        (dy === 2 && dz >= -1) ||
        (dz >= 1 && dy >= -1) ||
        (Math.abs(dx) >= 2 && dy >= 1 && dz >= -1);
      block(dx, Y(21 + dy), dz, hair ? YELLOW : PINK);
    }
// face
block(-1, Y(21), -2, BLACK);   // calm eyes
block(1, Y(21), -2, BLACK);
block(-1, Y(22), -2, BROWN);   // brows
block(1, Y(22), -2, BROWN);
block(0, Y(20), -3, PINK);     // nose
block(0, Y(19), -2, RED);      // lips

// long hair falling over the shoulders and down the back
for (const sx of [-3, 3]) for (let h = 15; h <= 20; h++) for (const z of [0, 1]) block(sx, Y(h), z, YELLOW);
for (let x = -2; x <= 2; x++) for (let h = 13; h <= 20; h++) for (const z of [2, 3]) block(x, Y(h), z, YELLOW);

// crown: evergreen band, wreath with lingonberries, nine candles
const candles = [[4, 0], [3, 2], [1, 3], [-2, 3], [-3, 1], [-3, -1], [-2, -3], [1, -3], [3, -2]];
const isCandle = (x, z) => candles.some(([a, b]) => a === x && b === z);
for (let x = -4; x <= 4; x++)
  for (let z = -4; z <= 4; z++) {
    const r2 = x * x + z * z;
    if (r2 >= 9 && r2 <= 16) block(x, Y(22), z, LEAVES);
    if (r2 >= 9 && r2 <= 13 && !isCandle(x, z)) {
      block(x, Y(23), z, LEAVES);
      if ((((x + z) % 4) + 4) % 4 === 0) block(x, Y(23), z, RED);
    }
  }
for (const [x, z] of candles) {
  block(x, Y(23), z, WHITE);
  block(x, Y(24), z, WHITE);
  block(x, Y(25), z, FIRE);
}