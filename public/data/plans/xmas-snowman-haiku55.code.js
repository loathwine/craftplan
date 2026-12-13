// xmas-snowman-haiku55 — prompt:
// a snowman with a top hat and a carrot nose...

// ---------- helpers ----------
function inEll(x, y, z, cx, cy, cz, rx, ry, rz) {
  const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
  return dx * dx + dy * dy + dz * dz <= 1;
}
function ell(cx, cy, cz, rx, ry, rz, id) {
  const ax = Math.ceil(rx), ay = Math.ceil(ry), az = Math.ceil(rz);
  for (let x = cx - ax; x <= cx + ax; x++)
    for (let y = cy - ay; y <= cy + ay; y++)
      for (let z = cz - az; z <= cz + az; z++)
        if (inEll(x, y, z, cx, cy, cz, rx, ry, rz)) block(x, y, z, id);
}
// flat filled disk (rIn = 0) or ring between rIn and rOut on plane y
function ring(cx, y, cz, rOut, rIn, id) {
  const R = Math.ceil(rOut);
  for (let x = cx - R; x <= cx + R; x++)
    for (let z = cz - R; z <= cz + R; z++) {
      const d = (x - cx) ** 2 + (z - cz) ** 2;
      if (d <= rOut * rOut + 0.5 && d >= rIn * rIn) block(x, y, z, id);
    }
}
function pine(cx, cz, h, R) {
  for (let y = 0; y <= h - 6; y++) block(cx, y, cz, OAK_LOG);
  for (let y = 3; y <= h; y++) {
    const f = (y - 3) / (h - 3);
    const r = Math.round(R * (1 - f));
    ring(cx, y, cz, r, 0, LEAVES);
    if ((y - 3) % 3 === 2) ring(cx, y, cz, r, Math.max(0, Math.ceil(r * 0.6)), SNOW);
  }
  block(cx, h + 1, cz, SNOW);
}

// ---------- site ----------
cube(-7, 0, -7, 12, 13, 5, AIR);          // clear old trees/leaves around the build
ring(0, -1, 0, 8, 0, SNOW);               // snowy pad over the grass

// ---------- main snowman body ----------
ell(0, 5, 0, 5.4, 5.6, 5.4, SNOW);        // bottom ball
ell(0, 13, 0, 3.8, 3.8, 3.8, SNOW);       // middle ball
ell(0, 19, 0, 2.9, 2.9, 2.9, SNOW);       // head

// red scarf wrapped around the neck, with a hanging tail
ring(0, 14, 0, 3.8, 2.8, RED);
ring(0, 15, 0, 3.8, 2.8, RED);
for (let y = 8; y <= 14; y++) block(-1, y, -4, RED);
for (let y = 11; y <= 12; y++) block(-2, y, -4, RED);

// coal buttons down the front
block(0, 12, -3, BLACK);
block(0, 8, -4, BLACK);
block(0, 5, -5, BLACK);
block(0, 2, -4, BLACK);

// face: coal eyes and a smile
block(-1, 20, -2, BLACK);
block(1, 20, -2, BLACK);
block(-2, 18, -1, BLACK);
block(-1, 17, -2, BLACK);
block(0, 17, -2, BLACK);
block(1, 17, -2, BLACK);
block(2, 18, -1, BLACK);

// carrot nose pointing north, thicker at the base
for (let k = 0; k < 5; k++) {
  const z = -3 - k;
  block(0, 19, z, ORANGE);
  if (k < 3) block(0, 18, z, ORANGE);
  if (k < 2) block(1, 19, z, ORANGE);
}

// top hat, slightly tilted with a red band
ring(0, 22, 0, 4.5, 0, BLACK);            // brim
ring(1, 23, 0, 2.5, 0, RED);              // hat band
for (let y = 24; y <= 27; y++) ring(1, y, 0, 2.5, 0, BLACK); // crown

// icicles under the brim
block(-4, 21, 0, ICE);
block(4, 21, 0, ICE);
block(4, 20, 0, ICE);
block(0, 21, -4, ICE);
block(-3, 21, -3, ICE);

// twig arms with red mittens
line(-4, 13, 0, -10, 16, 0, OAK_LOG);
line(4, 13, 0, 10, 16, 0, OAK_LOG);
cube(-11, 15, -1, -10, 16, 1, RED);
cube(10, 15, -1, 11, 16, 1, RED);
block(-11, 17, 0, OAK_LOG);
block(11, 17, 0, OAK_LOG);

// ---------- second, smaller snowman (child) to the east ----------
const kx = 9, kz = -1;
ell(kx, 2, kz, 2.4, 2.2, 2.4, SNOW);      // bottom
ell(kx, 6, kz, 1.9, 1.8, 1.9, SNOW);      // middle
ell(kx, 9, kz, 1.5, 1.5, 1.5, SNOW);      // head
ring(kx, 7, kz, 2.0, 1.4, LIME);          // scarf
ring(kx, 11, kz, 2.0, 0, BLACK);          // hat brim
ring(kx, 12, kz, 1.4, 0, BLACK);          // hat crown
ring(kx, 13, kz, 1.4, 0, BLACK);
block(kx - 1, 9, kz - 1, BLACK);          // eyes
block(kx + 1, 9, kz - 1, BLACK);
block(kx, 9, kz - 2, ORANGE);             // carrot nose
block(kx, 9, kz - 3, ORANGE);
block(kx, 5, kz - 1, BLACK);              // button

// ---------- foreground snow and drifts ----------
ell(-5, 1, -6, 1.4, 1.4, 1.4, SNOW);
ell(5, 1, -6, 1.6, 1.6, 1.6, SNOW);
ell(-2, 1, -8, 1.2, 1.2, 1.2, SNOW);
ell(2, 0, -7, 3, 1.2, 2, SNOW);

// ---------- background: snowy pines to the south ----------
pine(-10, 10, 16, 4);
pine(-4, 16, 19, 4);
pine(14, 11, 13, 3);