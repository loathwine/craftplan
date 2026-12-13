// xmas-yule-goat-fable — prompt:
// a giant straw Yule goat...

const A = 42 * Math.PI / 180;
const Fx = Math.sin(A), Fz = -Math.cos(A), Sx = Math.cos(A), Sz = Math.sin(A);
const OX = -1.5, OZ = 1.5;
const W = (f, s) => [OX + f * Fx + s * Sx, OZ + f * Fz + s * Sz];
const L = (x, z) => [(x - OX) * Fx + (z - OZ) * Fz, (x - OX) * Sx + (z - OZ) * Sz];
const frac = v => v - Math.floor(v);
const hash = (a, b, c) => frac(Math.sin(a * 12.9898 + b * 78.233 + c * 37.719 + 4.123) * 43758.5453);
const key = (x, y, z) => x + ',' + y + ',' + z;

// ---- staging: everything goes into a map so the solid budget is tracked exactly ----
const G = new Map();
let S = G;
const put = (x, y, z, id, tag) => {
  if (Math.abs(x) > 22 || Math.abs(z) > 22 || y < -8 || y > 33) return;
  S.set(key(x, y, z), [x, y, z, id, tag || '']);
};
const BUDGET = 3940;
const stage = fn => {
  const st = new Map();
  S = st; fn(); S = G;
  let add = 0;
  for (const k of st.keys()) if (!G.has(k)) add++;
  if (G.size + add > BUDGET) return false;
  for (const [k, v] of st) G.set(k, v);
  return true;
};

// ---- straw: streaks of yellow / tan / light wood running along each limb ----
const strawPick = h => h < 0.52 ? YELLOW : h < 0.78 ? SAND : h < 0.91 ? PLANKS : GOLD;
const hornPick = h => h < 0.45 ? PLANKS : h < 0.8 ? SAND : YELLOW;
const straw = (f, s, y, af, ay, salt, pick) => {
  const al = f * af + y * ay, pe = y * af - f * ay;
  const a = Math.round(s * 1.25), b = Math.round(pe * 1.25);
  const sg = Math.floor((al + hash(a, b, salt) * 4) / 4);
  return (pick || strawPick)(hash(a + sg * 17, b - sg * 5, salt + 3));
};

// ---- swept-sphere tube in goat-local coords (f forward, s sideways, y up) ----
const tube = (pt, n, mat, tag, ymin) => {
  const loc = new Map();
  const lo = ymin === undefined ? -8 : ymin;
  for (let i = 0; i <= n; i++) {
    const t = n ? i / n : 0;
    const [f, s, y, r] = pt(t);
    const [wx, wz] = W(f, s);
    for (let x = Math.floor(wx - r); x <= Math.ceil(wx + r); x++)
      for (let yy = Math.max(lo, Math.floor(y - r)); yy <= Math.ceil(y + r); yy++)
        for (let z = Math.floor(wz - r); z <= Math.ceil(wz + r); z++) {
          const d = Math.hypot(x - wx, yy - y, z - wz);
          if (d > r) continue;
          const k = key(x, yy, z), e = loc.get(k);
          if (!e || d < e[4]) loc.set(k, [x, yy, z, t, d]);
        }
  }
  for (const [x, y, z, t] of loc.values()) {
    const [f, s] = L(x, z);
    put(x, y, z, mat(f, s, y, t), tag);
  }
};
const seg = (a, b) => t => a.map((v, i) => v + (b[i] - v) * t);

// ================= THE GOAT =================
// Body: hollow straw barrel, deeper at the chest, bound with red ribbon rings + a criss-cross lattice.
for (let x = -22; x <= 22; x++) for (let z = -22; z <= 22; z++) {
  const [f, s] = L(x, z);
  if (Math.abs(f) > 12.8 || Math.abs(s) > 5.4) continue;
  const k = 1 + 0.08 * f / 12;
  const df = Math.max(0, Math.abs(f) - 8);
  for (let y = 9; y <= 21; y++) {
    const dy = y - 15;
    const q = (df / (4 * k)) ** 2 + (s / (4.6 * k)) ** 2 + (dy / (5 * k)) ** 2;
    if (q > 1) continue;
    const qi = (df / (4 * k - 1.4)) ** 2 + (s / (4.6 * k - 1.4)) ** 2 + (dy / (5 * k - 1.4)) ** 2;
    if (qi < 1) continue;
    const u = Math.atan2(dy, s) / (2 * Math.PI);
    let id;
    if (Math.abs(f + 10.2) < 0.85 || Math.abs(f + 3.6) < 0.85 || Math.abs(f - 3.6) < 0.85) id = RED;
    else if (f > -3.6 && f < 3.6 && (frac(u * 2 + f / 7.2) < 0.16 || frac(-u * 2 + f / 7.2) < 0.16)) id = RED;
    else id = straw(f, s, y, 1, 0, 1);
    put(x, y, z, id, 'body');
  }
}

// Legs: splayed slightly fore and aft, two ribbon bindings each.
for (const sf of [1, -1]) for (const ss of [1, -1]) {
  tube(seg([7 * sf, 3 * ss, 11.5, 1.9], [8.3 * sf, 3.3 * ss, 0, 1.55]), 46,
    (f, s, y) => (y === 2 || y === 3 || y === 7) ? RED : straw(f, s, y, 0.1 * sf, 0.995, 11),
    'leg', 0);
}

// Tail: short upturned tuft with a ribbon tie.
tube(seg([-11.2, 0, 17.5, 1.35], [-14.4, 0, 21, 0.9]), 20,
  (f, s, y, t) => (t > 0.2 && t < 0.45) ? RED : straw(f, s, y, -0.67, 0.74, 61), 'tail');

// Neck.
tube(seg([8.5, 0, 17.5, 3.1], [13, 0, 24.5, 2.5]), 34,
  (f, s, y, t) => ((t > 0.28 && t < 0.42) || (t > 0.6 && t < 0.74)) ? RED : straw(f, s, y, 0.54, 0.84, 21), 'neck');

// Golden bell hanging from the lower neck ribbon.
tube(() => [12.9, 0, 18.1, 1.15], 0, () => GOLD, 'bell');

// Head: long face sloping forward and down, ribbon around the muzzle.
tube(seg([11.8, 0, 25.6, 2.7], [18, 0, 22.6, 1.7]), 30,
  (f, s, y, t) => (t > 0.62 && t < 0.8) ? RED : straw(f, s, y, 0.9, -0.44, 31), 'head');

// Beard.
tube(seg([15.8, 0, 21.4, 1.25], [15.3, 0, 16.6, 0.9]), 20,
  (f, s, y, t) => t < 0.25 ? RED : straw(f, s, y, 0, 1, 51, hornPick), 'beard');

// Ears.
for (const ss of [1, -1])
  tube(seg([12.2, 1.9 * ss, 26.6, 1.0], [10.6, 4.6 * ss, 27.6, 0.9]), 14,
    (f, s, y) => hornPick(hash(Math.round(f), y, 71)), 'ear');

// Horns: big arcs sweeping up and back over the shoulders, ribbon-wrapped.
for (const ss of [1, -1])
  tube(u => {
    const th = (30 + 140 * u) * Math.PI / 180;
    return [6.5 + 7.5 * Math.cos(th), ss * (1.3 + 2.8 * u), 24 + 7.5 * Math.sin(th), 1.4 - 0.5 * u];
  }, 80,
  (f, s, y, u) => frac(u * 5 + 0.6) < 0.3 ? RED : hornPick(hash(Math.round(s * 1.5) + y * 7, Math.floor(u * 9), 41)), 'horn');

// Eyes and nose: scan in from outside until the head surface is hit.
for (const ss of [1, -1])
  for (let s = 4.5; s >= 0; s -= 0.2) {
    const [wx, wz] = W(13.8, ss * s);
    const e = G.get(key(Math.round(wx), 26, Math.round(wz)));
    if (e && e[4] === 'head') { e[3] = BLACK; e[4] = 'eye'; break; }
  }
for (let f = 21; f >= 16; f -= 0.2) {
  const [wx, wz] = W(f, 0);
  const e = G.get(key(Math.round(wx), 22, Math.round(wz)));
  if (e && e[4] === 'head') { e[3] = BLACK; e[4] = 'nose'; break; }
}

// Snow dusting along the spine and the top of the head.
for (const e of [...G.values()]) {
  const [x, y, z, id, tag] = e;
  if (id === RED || id === BLACK || G.has(key(x, y + 1, z))) continue;
  const as = Math.abs(L(x, z)[1]);
  let p = 0;
  if (tag === 'body') p = as < 1.6 ? 0.75 : as < 2.8 ? 0.35 : 0;
  else if (tag === 'head') p = as < 1.3 ? 0.5 : 0;
  if (p && hash(x, z, 77) < p) e[3] = SNOW;
}

// ================= THE SQUARE =================
const PR = 15.3;
const inPlaza = (x, z) => x * x + z * z <= PR * PR;

// Snowy plaza with a cobbled path in from the north gate.
const plazaOK = stage(() => {
  for (let x = -16; x <= 16; x++) for (let z = -16; z <= 16; z++) if (inPlaza(x, z)) put(x, -1, z, SNOW);
  for (let z = -15; z <= -9; z++) for (let x = -1; x <= 1; x++)
    if (hash(x, z, 5) > 0.22) put(x, -1, z, hash(x, z, 6) < 0.3 ? STONE : COBBLE);
  for (let z = -22; z <= -16; z++) for (let x = -1; x <= 1; x++)
    put(x, 0, z, hash(x, z, 5) < 0.22 ? SNOW : hash(x, z, 6) < 0.3 ? STONE : COBBLE);
});

// Round paddock fence, lantern posts, and a gate arch on the north side.
stage(() => {
  const R = 14;
  const at = a => [Math.round(R * Math.sin(a)), Math.round(-R * Math.cos(a))];
  for (let d = 0; d < 720; d++) {
    const [x, z] = at(d * Math.PI / 360);
    if (z < 0 && Math.abs(x) <= 2) continue;
    put(x, 1, z, PLANKS);
  }
  for (let i = 0; i < 20; i++) {
    const [x, z] = at((i + 0.5) * Math.PI / 10);
    if (z < 0 && Math.abs(x) <= 3) continue;
    put(x, 0, z, OAK_LOG); put(x, 1, z, OAK_LOG);
    if (i % 5 === 2) { put(x, 2, z, OAK_LOG); put(x, 3, z, OAK_LOG); put(x, 4, z, GLOWSTONE); put(x, 5, z, SNOW); }
    else put(x, 2, z, i % 2 ? RED : SNOW);
  }
  for (const gx of [-3, 3]) for (let y = 0; y <= 4; y++) put(gx, y, -14, OAK_LOG);
  for (let x = -3; x <= 3; x++) {
    put(x, 5, -14, PLANKS);
    put(x, 6, -14, x === 0 ? RED : Math.abs(x) === 1 ? LEAVES : SNOW);
  }
  put(-2, 4, -14, GLOWSTONE); put(2, 4, -14, GLOWSTONE);
});

// Presents.
const gift = (x0, z0, w, h, d, c, r) => {
  for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < h; dy++) for (let dz = 0; dz < d; dz++) {
    const rib = (w % 2 === 1 && dx === (w - 1) / 2) || (d % 2 === 1 && dz === (d - 1) / 2);
    put(x0 + dx, dy, z0 + dz, rib ? r : c);
  }
  put(x0 + Math.floor((w - 1) / 2), h, z0 + Math.floor((d - 1) / 2), r);
};
stage(() => {
  gift(-6, -11, 3, 3, 3, RED, GOLD);
  gift(-4, -6, 3, 2, 3, BLUE, WHITE);
  gift(-3, -8, 2, 2, 2, GREEN, RED);
  gift(9, 1, 2, 2, 2, PURPLE, YELLOW);
  gift(10, -4, 3, 2, 3, ORANGE, WHITE);
});

// Tomtar (gnomes) for scale: grey coat, white beard, tall red hat.
const tomte = (x, z) => { put(x, 0, z, GRAY); put(x, 1, z, WHITE); put(x, 2, z, RED); put(x, 3, z, RED); };
stage(() => {
  for (const [x, z] of [[0, -12], [-2, -11], [10, -8], [-2, 1], [8, 3]]) tomte(x, z);
});

// A little table-sized julbock beside its giant cousin, facing east.
stage(() => {
  for (const z of [-10, -9]) {
    for (const x of [3, 7]) { put(x, 0, z, SAND); put(x, 1, z, YELLOW); }
    for (let x = 3; x <= 7; x++) for (let y = 2; y <= 3; y++) put(x, y, z, x === 5 ? RED : (x + y) % 3 ? YELLOW : SAND);
    put(7, 4, z, RED);
    put(7, 5, z, YELLOW); put(8, 5, z, YELLOW); put(9, 5, z, SAND);
    put(7, 6, z, PLANKS); put(6, 7, z, PLANKS); put(5, 7, z, PLANKS);
    put(2, 4, z, SAND);
  }
});

// Snowman waving at the gate.
const ball = (cx, cy, cz, r, id) => {
  const R = Math.ceil(r);
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++)
    if (x * x + y * y + z * z <= r * r && cy + y >= 0) put(cx + x, cy + y, cz + z, id);
};
stage(() => {
  const sx = -9, sz = -6;
  ball(sx, 1, sz, 2.3, SNOW);
  ball(sx, 4, sz, 1.6, SNOW);
  ball(sx, 7, sz, 1.5, SNOW);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) put(sx + dx, 6, sz + dz, RED);
  put(sx - 1, 7, sz - 1, BLACK); put(sx + 1, 7, sz - 1, BLACK);
  put(sx, 7, sz - 2, ORANGE);
  put(sx, 4, sz - 1, BLACK); put(sx, 2, sz - 2, BLACK);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) put(sx + dx, 9, sz + dz, BLACK);
  put(sx, 10, sz, BLACK); put(sx, 11, sz, BLACK);
  put(sx - 2, 4, sz, OAK_LOG); put(sx - 3, 5, sz, OAK_LOG); put(sx - 4, 6, sz, OAK_LOG);
  put(sx + 2, 4, sz, OAK_LOG); put(sx + 3, 4, sz, OAK_LOG);
});

// Decorated Christmas trees just outside the fence.
const trees = [];
const xmasTree = (cx, cz, H, R, salt) => stage(() => {
  put(cx, 0, cz, OAK_LOG); put(cx, 1, cz, OAK_LOG);
  for (let i = 0; i < H; i++) {
    const r = Math.max(0.5, R * (1 - i / H) + (i % 2 ? -0.35 : 0.35));
    const y = 2 + i, n = Math.ceil(r);
    for (let dx = -n; dx <= n; dx++) for (let dz = -n; dz <= n; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > r) continue;
      const h = hash(cx + dx, y, cz + dz + salt);
      let id = h < 0.6 ? LEAVES : GREEN;
      if (d > r - 1.05) {
        if (i % 2 === 0 && h > 0.68) id = SNOW;
        else if (h < 0.07) id = GLOWSTONE;
        else if (h < 0.16) id = RED;
        else if (h < 0.23) id = GOLD;
      }
      put(cx + dx, y, cz + dz, id);
    }
  }
  put(cx, 2 + H, cz, GLOWSTONE);
}) && trees.push([cx, cz, H, R]);
xmasTree(-18, -8, 12, 3.6, 0);
xmasTree(18, 8, 8, 2.8, 9);

// Julmarknad stall with a striped awning and a tomte behind the counter.
stage(() => {
  for (let x = 7; x <= 11; x++) { put(x, 0, 5, PLANKS); put(x, 1, 5, PLANKS); }
  for (const x of [7, 11]) {
    for (let y = 0; y <= 3; y++) put(x, y, 7, OAK_LOG);
    put(x, 2, 5, OAK_LOG); put(x, 3, 5, OAK_LOG);
  }
  for (let x = 7; x <= 11; x++) for (let z = 4; z <= 7; z++) put(x, 4, z, x % 2 ? RED : WHITE);
  put(8, 2, 5, ORANGE); put(9, 2, 5, GOLD); put(10, 2, 5, GLOWSTONE);
  tomte(9, 6);
});

// Brazier keeping the night watch warm (at a respectful distance from all that straw).
stage(() => {
  const bx = -11, bz = -1;
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) put(bx + dx, 0, bz + dz, COBBLE);
  put(bx, 0, bz, LAVA);
  put(bx, 1, bz, FIRE);
});

// Leftover straw bales stacked behind the goat.
stage(() => {
  for (let x = 1; x <= 4; x++) for (const z of [10, 11]) put(x, 0, z, hash(x, z, 13) < 0.5 ? YELLOW : SAND);
  for (const x of [2, 3]) for (const z of [10, 11]) put(x, 1, z, x === 2 ? YELLOW : SAND);
  put(5, 0, 11, YELLOW);
});

// A third tree in the woods behind.
xmasTree(-15, 14, 9, 3, 4);

// Snow drifts banked against the inside of the fence.
stage(() => {
  for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) {
    const d = Math.hypot(x, z);
    if (d < 11.3 || d > 13.4 || (z < 0 && Math.abs(x) <= 2)) continue;
    if (hash(x, z, 91) < 0.4 && !G.has(key(x, 0, z))) put(x, 0, z, SNOW);
  }
});

// ================= EMIT =================
// Clear the trees off the square (AIR first, then the build on top).
const clear = (x, y, z) => { if (!G.has(key(x, y, z))) block(x, y, z, AIR); };
for (let x = -16; x <= 16; x++) for (let z = -16; z <= 16; z++) {
  if (!inPlaza(x, z)) continue;
  for (let y = plazaOK ? 0 : 1; y <= 9; y++) clear(x, y, z);
}
for (let x = -2; x <= 2; x++) for (let z = -22; z <= -16; z++) {
  if (inPlaza(x, z)) continue;
  for (let y = 1; y <= 9; y++) clear(x, y, z);
}
for (const [cx, cz, H, R] of trees) {
  const rr = R + 1.5;
  for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) for (let z = Math.floor(cz - rr); z <= Math.ceil(cz + rr); z++) {
    if (Math.abs(x) > 22 || Math.abs(z) > 22 || inPlaza(x, z) || Math.hypot(x - cx, z - cz) > rr) continue;
    for (let y = 0; y <= H + 3; y++) clear(x, y, z);
  }
}
for (const [x, y, z, id] of G.values()) block(x, y, z, id);