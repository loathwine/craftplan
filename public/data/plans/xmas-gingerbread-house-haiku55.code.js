// xmas-gingerbread-house-haiku55 — prompt:
// a gingerbread house...

// ===== helpers =====
const ring = (x1, y, z1, x2, z2, id) => {
  line(x1, y, z1, x2, y, z1, id);
  line(x1, y, z2, x2, y, z2, id);
  line(x1, y, z1, x1, y, z2, id);
  line(x2, y, z1, x2, y, z2, id);
};
const candy = (y) => (y % 2 ? RED : WHITE);
const stripeFence = (n) => (((n % 4) + 4) % 4 === 0 ? RED : WHITE);

const gingerbread = (cx, cz) => {
  line(cx - 1, 0, cz, cx - 1, 1, cz, PLANKS);   // legs
  line(cx + 1, 0, cz, cx + 1, 1, cz, PLANKS);
  cube(cx - 1, 2, cz, cx + 1, 4, cz, PLANKS);   // body
  block(cx - 2, 3, cz, PLANKS);                 // arms
  block(cx + 2, 3, cz, PLANKS);
  cube(cx - 1, 5, cz, cx + 1, 6, cz, PLANKS);   // head
  block(cx, 2, cz, WHITE);                      // icing buttons
  block(cx, 4, cz, WHITE);
  block(cx - 1, 6, cz, BLACK);                  // eyes
  block(cx + 1, 6, cz, BLACK);
  line(cx - 1, 5, cz, cx + 1, 5, cz, RED);      // smile
};

const lollipop = (x, z) => {
  line(x, 0, z, x, 4, z, WHITE);
  sphere(x, 6, z, 2, RED);
  block(x + 1, 7, z, WHITE);
  block(x - 1, 5, z, WHITE);
  block(x, 6, z + 2, PINK);
};

const gumTree = (cx, cz) => {
  line(cx, 0, cz, cx, 2, cz, BROWN);
  disk(cx, 3, cz, 3, GREEN);
  disk(cx, 4, cz, 2, LIME);
  disk(cx, 5, cz, 2, GREEN);
  disk(cx, 6, cz, 1, LIME);
  block(cx, 7, cz, GREEN);
  block(cx, 8, cz, YELLOW);
  block(cx + 2, 3, cz, RED);
  block(cx - 2, 3, cz + 1, PINK);
  block(cx + 1, 5, cz - 2, RED);
  block(cx - 1, 6, cz + 1, YELLOW);
  block(cx, 4, cz - 2, WHITE);
  block(cx - 2, 5, cz, WHITE);
};

// ===== site clear (AIR is free) =====
cube(-8, 0, -6, 8, 16, 6, AIR);      // house footprint
cube(-16, 0, -15, 16, 9, -7, AIR);   // front lawn

// ===== lawn sprinkles (deterministic) =====
const sprinkle = [PINK, LIME, YELLOW, CYAN, RED, WHITE];
for (let x = -13; x <= 13; x++) {
  for (let z = -13; z <= -7; z++) {
    if (Math.abs(x) <= 3) continue;
    if ((((x * 7 + z * 13) % 9) + 9) % 9 === 0) {
      block(x, 0, z, sprinkle[(((x + z) % 6) + 6) % 6]);
    }
  }
}

// ===== foundation, floor, icing skirt =====
cube(-6, -2, -5, 6, -1, 5, COBBLE);
cube(-6, 0, -5, 6, 0, 5, BROWN);
for (let x = -5; x <= 5; x++) {
  for (let z = -4; z <= 4; z++) {
    if ((x + z) % 2 === 0) block(x, 0, z, ORANGE);
  }
}
ring(-7, 0, -6, 7, 6, WHITE);

// ===== walls: gingerbread planks with brick-like pattern =====
for (let y = 1; y <= 6; y++) ring(-6, y, -5, 6, 5, PLANKS);
for (let y = 2; y <= 5; y++) {
  for (let x = -6; x <= 6; x++) {
    if ((x + y) % 2 === 0) { block(x, y, -5, ORANGE); block(x, y, 5, ORANGE); }
  }
  for (let z = -5; z <= 5; z++) {
    if ((z + y) % 2 === 0) { block(-6, y, z, ORANGE); block(6, y, z, ORANGE); }
  }
}
ring(-6, 1, -5, 6, 5, BROWN);   // chocolate plinth
ring(-6, 6, -5, 6, 5, WHITE);   // icing top course
for (let y = 1; y <= 5; y++) {
  for (const [x, z] of [[-6, -5], [6, -5], [-6, 5], [6, 5]]) block(x, y, z, candy(y));
}

// ===== interior carve =====
cube(-5, 1, -4, 5, 6, 4, AIR);

// ===== front (north) facade =====
cube(-1, 1, -5, 1, 4, -5, AIR);              // door opening
line(-1, 5, -5, 1, 5, -5, RED);              // red licorice lintel
cube(-5, 2, -5, -2, 5, -5, WHITE);           // icing window frames
cube(-4, 3, -5, -3, 4, -5, GLASS);
cube(2, 2, -5, 5, 5, -5, WHITE);
cube(3, 3, -5, 4, 4, -5, GLASS);

// ===== side and back windows =====
cube(-6, 2, -3, -6, 5, 0, WHITE);
cube(-6, 3, -2, -6, 4, -1, GLASS);
cube(6, 2, 0, 6, 5, 3, WHITE);
cube(6, 3, 1, 6, 4, 2, GLASS);
cube(-2, 2, 5, 2, 5, 5, WHITE);
cube(-1, 3, 5, 1, 4, 5, GLASS);

// ===== stepped roof: ridge along Z, gable faces north =====
for (let h = 0; h <= 7; h++) {
  const w = 7 - h;
  const y = 7 + h;
  cube(-w, y, -6, w, y, 6, BROWN);
  for (let z = -5; z <= 5; z += 2) line(-w, y, z, w, y, z, ORANGE); // shingle rows
  line(-w, y, -6, w, y, -6, WHITE);                                  // gable icing trim
}
line(-7, 7, -6, -7, 7, 6, WHITE);   // eave icing
line(7, 7, -6, 7, 7, 6, WHITE);
line(0, 14, -6, 0, 14, 6, WHITE);   // ridge cap
for (const z of [-5, -3, -1, 1, 3, 5]) {
  block(-7, 6, z, WHITE);           // icing drips
  block(7, 6, z, WHITE);
}
block(0, 10, -6, GLASS);            // gable attic window
const roofTop = (x) => 14 - Math.abs(x);
const dotColors = [RED, GREEN, YELLOW, PINK];
let dk = 0;
for (const x of [-6, -3, 0, 3, 6]) {
  for (const z of [-4, 0, 4]) {
    block(x, roofTop(x) + 1, z, dotColors[dk++ % 4]); // gumdrops on the shingles
  }
}

// ===== chimney and fireplace =====
cube(-2, 1, 4, 2, 6, 4, BRICK);
cube(-1, 1, 4, 1, 2, 4, AIR);       // firebox
block(0, 1, 4, FIRE);
cube(-2, 7, 3, -1, 14, 4, BRICK);   // chimney through roof
cube(-2, 15, 3, -1, 15, 4, WHITE);  // icing cap

// ===== interior furniture =====
block(-3, 1, 1, BROWN); block(-1, 1, 1, BROWN);   // table
block(-3, 1, 3, BROWN); block(-1, 1, 3, BROWN);
cube(-3, 2, 1, -1, 2, 3, WHITE);
block(-3, 3, 1, PINK);
block(-2, 3, 2, ORANGE);
block(-1, 3, 3, LIME);
cube(2, 1, -3, 4, 1, -2, RED);                    // bed
block(4, 1, -3, WHITE);
block(-2, 6, -2, GLOWSTONE);                      // lamps
block(2, 6, -2, GLOWSTONE);
line(-5, 3, -4, -5, 3, -2, PLANKS);               // shelf
block(-5, 4, -3, PINK);                           // cookie jars
block(-5, 4, -2, LIME);

// ===== frosting border around the path =====
cube(-1, 0, -14, 1, 0, -6, SAND);
cube(-2, 0, -14, -2, 0, -6, WHITE);
cube(2, 0, -14, 2, 0, -6, WHITE);

// ===== candy-cane fences =====
line(-14, 1, -14, -4, 1, -14, WHITE);
line(4, 1, -14, 14, 1, -14, WHITE);
for (let x = -14; x <= 14; x += 2) {
  if (Math.abs(x) <= 3) continue;
  cube(x, 0, -14, x, 2, -14, stripeFence(x));
}
line(-14, 1, -13, -14, 1, -7, WHITE);
line(14, 1, -13, 14, 1, -7, WHITE);
for (let z = -13; z <= -7; z += 2) {
  cube(-14, 0, z, -14, 2, z, stripeFence(z));
  cube(14, 0, z, 14, 2, z, stripeFence(z));
}

// ===== candy-cane gate arch over the path =====
for (let y = 0; y <= 5; y++) {
  block(-3, y, -14, candy(y));
  block(3, y, -14, candy(y));
}
line(-3, 6, -14, 3, 6, -14, GREEN);
line(-2, 7, -14, 2, 7, -14, PINK);

// ===== yard characters and props =====
lollipop(-11, -7);
lollipop(11, -7);
gingerbread(-9, -10);
gingerbread(9, -10);
sphere(-5, 1, -9, 1, PINK);
sphere(5, 1, -9, 1, LIME);
sphere(-6, 1, -12, 1, YELLOW);
sphere(6, 1, -12, 1, CYAN);

// ===== background gumdrop trees =====
gumTree(-16, 8);
gumTree(16, 8);
gumTree(0, 14);