// xmas-krampus-fable — prompt:
// Krampus...

// Krampus: horned goat-demon with birch switches, lantern, chains, red cape, basket with a captured child; a fleeing child, presents, coal and snow.
// Not dry-run (tool permissions were denied), so the script caps its own solid-block count below the 4000 budget.
(function () {
  // ---------- clear the trees around / in front of the figure (AIR is free) ----------
  cube(-16, 2, -22, 16, 10, -14, AIR);
  cube(-16, 1, -13, 16, 10, 12, AIR);

  // ---------- voxel buffer (last write wins, exact budget control) ----------
  const M = new Map();
  const K = (x, y, z) => x + ',' + y + ',' + z;
  function put(x, y, z, id) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (x < -22 || x > 22 || z < -22 || z > 22 || y < -8 || y > 33) return;
    const v = (typeof id === 'function') ? id(x, y, z) : id;
    M.set(K(x, y, z), [x, y, z, v]);
  }
  function has(x, y, z) { return M.has(K(x, y, z)); }
  function putE(x, y, z, id) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (!has(x, y, z)) put(x, y, z, id);
  }
  function hsh(x, y, z) {
    const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
    return s - Math.floor(s);
  }
  function ell(cx, cy, cz, rx, ry, rz, id) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1) put(x, y, z, id);
        }
    put(cx, cy, cz, id);
  }
  function limb(a, b, r1, r2, id) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r1 + (r2 - r1) * t;
      ell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, id);
    }
  }
  function bx(x1, y1, z1, x2, y2, z2, id) {
    for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) put(x, y, z, id);
  }
  function ln(a, b, id) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, id);
    }
  }
  function frontZ(x, y) {
    for (let z = -22; z <= 22; z++) if (has(x, y, z)) return z;
    return null;
  }

  const fur = (x, y, z) => (hsh(x, y, z) < 0.24 ? BLACK : BROWN);
  const mane = (x, y, z) => (hsh(x, y, z) < 0.7 ? BLACK : BROWN);

  // =====================================================================
  //  KRAMPUS  (faces north / -Z, striding, hunched)
  // =====================================================================

  // ---------- goat legs (digitigrade) + cloven hooves ----------
  function leg(s, hz) {
    const x = 4 * s;
    ell(x, 3.2, hz, 1.7, 1.3, 1.7, mane);                       // shaggy fetlock
    limb([x, 3, hz], [x, 7, hz + 3.5], 1.25, 1.3, fur);          // cannon bone -> hock
    limb([x, 7, hz + 3.5], [x, 11, hz + 0.5], 1.5, 2.1, fur);    // hock -> knee
    limb([x, 11, hz + 0.5], [3.4 * s, 15, 2], 2.2, 2.9, fur);    // thigh
    const zf = Math.round(hz - 1.5);
    bx(x - 1, 1, zf + 1, x + 1, 2, zf + 2, OBSIDIAN);            // hoof
    for (let y = 1; y <= 2; y++) { put(x - 1, y, zf, OBSIDIAN); put(x + 1, y, zf, OBSIDIAN); } // cloven toes
  }
  leg(-1, -2.5);
  leg(1, 2.5);

  // ---------- torso ----------
  ell(0, 15, 2, 5, 2.8, 3.4, fur);          // pelvis
  ell(0, 17.6, 1.2, 4.8, 3, 3.4, fur);      // belly
  ell(0, 20.6, 0, 6.2, 3.6, 4, fur);        // chest
  ell(0, 22.6, 2.6, 5, 2.8, 3.2, mane);     // hunched back
  ell(-6.8, 22, 0, 2.5, 2.5, 2.5, fur);     // shoulders
  ell(6.8, 22, 0, 2.5, 2.5, 2.5, fur);
  limb([0, 22.5, -1.5], [0, 24, -4], 2.4, 2.4, fur); // neck

  // ---------- chains + bells draped over the chest ----------
  const draped = new Set();
  function drape(x1, y1, x2, y2, id) {
    const n = Math.max(1, Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x1 + (x2 - x1) * i / n), y = Math.round(y1 + (y2 - y1) * i / n);
      const k = x + ',' + y;
      if (draped.has(k)) continue;
      const z = frontZ(x, y);
      if (z === null) continue;
      draped.add(k);
      put(x, y, z - 1, id);
    }
  }
  drape(-5, 23, 5, 16, IRON);
  drape(5, 23, -5, 16, IRON);
  drape(-5, 16, 5, 16, IRON);                // chain belt
  [-4, -2, 0, 2, 4].forEach(x => drape(x, 15, x, 15, GOLD)); // bells
  drape(-2, 14, -2, 14, GOLD);
  drape(2, 14, 2, 14, GOLD);

  // ---------- head ----------
  ell(0, 24.6, -1, 3.9, 2.6, 2.3, mane);     // mane behind the skull
  ell(0, 24.5, -5, 3.6, 3.3, 3.4, fur);      // skull
  ell(0, 24.3, -6.4, 2.6, 2.6, 2.3, GRAY);   // bare grey face
  // glowing eyes + heavy brows
  [-2, -1, 1, 2].forEach(x => {
    const z = frontZ(x, 25);
    if (z !== null) put(x, 25, z, NEON_RED);
    const zb = frontZ(x, 26);
    if (zb !== null) put(x, 26, zb - 1, BLACK);
  });
  [-3, 3].forEach(x => { const z = frontZ(x, 27); if (z !== null) put(x, 27, z - 1, BLACK); });
  // muzzle, jaws, fangs
  bx(-1, 23, -10, 1, 24, -9, GRAY);
  put(0, 24, -10, OBSIDIAN);
  bx(-1, 22, -7, 1, 22, -7, GRAY);
  bx(-1, 22, -9, 1, 22, -8, RED);
  put(-1, 22, -10, WHITE); put(1, 22, -10, WHITE);
  bx(-1, 21, -10, 1, 21, -7, GRAY);
  put(-1, 22, -9, WHITE); put(1, 22, -9, WHITE);
  // beard
  bx(-1, 20, -9, 1, 20, -8, LIGHT_GRAY);
  bx(-1, 19, -8, 1, 19, -8, LIGHT_GRAY);
  put(0, 19, -9, LIGHT_GRAY); put(0, 18, -8, LIGHT_GRAY); put(0, 17, -8, LIGHT_GRAY);
  // long lolling tongue
  [[0, 22, -10], [0, 22, -11], [0, 21, -11], [0, 20, -11], [0, 19, -11], [1, 18, -11], [1, 17, -11],
   [1, 16, -11], [1, 15, -12], [1, 14, -13], [1, 14, -14], [1, 15, -15]].forEach(p => put(p[0], p[1], p[2], RED));
  // steaming breath
  put(-1, 24, -11, STEAM); put(1, 24, -11, STEAM);
  // ears
  limb([3, 25.5, -4], [6.4, 26.6, -3.4], 1.0, 0.5, fur);
  limb([-3, 25.5, -4], [-6.4, 26.6, -3.4], 1.0, 0.5, fur);

  // ---------- great ridged horns, sweeping up, out and back ----------
  function horn(s) {
    const P = [[2, 27, -4.5], [3.4, 30, -4.6], [5.4, 32.3, -2.6], [7.5, 32.4, 0.4], [8.8, 30.6, 3], [8.6, 28.2, 4.8]];
    const R = [1.4, 1.25, 1.1, 0.95, 0.8, 0.6];
    let k = 0;
    for (let j = 0; j < P.length - 1; j++) {
      const a = P[j], b = P[j + 1];
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2);
      for (let i = 0; i <= n; i++) {
        const t = i / n, r = R[j] + (R[j + 1] - R[j]) * t;
        const id = (k % 4 === 3) ? BROWN : SAND;
        k++;
        ell(s * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, id);
      }
    }
  }
  horn(1); horn(-1);

  // ---------- red cape over the shoulders ----------
  ell(-6.6, 23.6, 0.6, 3.1, 1.7, 3.1, RED);
  ell(6.6, 23.6, 0.6, 3.1, 1.7, 3.1, RED);

  // ---------- west arm: raised, brandishing the birch switches ----------
  limb([-7.4, 22.4, 0], [-11.4, 23, -2], 2.0, 1.7, fur);
  limb([-11.4, 23, -2], [-12, 28, -5], 1.7, 1.35, fur);
  ell(-12, 27, -4.4, 2.1, 0.7, 2.1, IRON);                 // shackle
  ln([-14, 26, -4], [-14, 19, -4], IRON);                  // broken chain
  put(-14, 18, -4, GOLD);
  const HND = [-12, 30, -6];
  [[-13, 33, -12], [-11, 33, -13], [-15, 33, -11], [-12, 32, -15], [-14, 31, -14], [-10, 31, -14],
   [-16, 32, -13], [-12, 30, -16], [-9, 33, -11], [-14, 33, -15]]
    .forEach((t, i) => ln(HND, t, [OAK_LOG, PLANKS, BROWN][i % 3]));
  ln([-12, 29.5, -5], [-12, 28.6, -2], OAK_LOG);
  ell(-12.2, 30.6, -7.6, 1.1, 1.1, 1.1, RED);              // red binding
  ell(-12, 29.6, -5.6, 1.5, 1.5, 1.5, GRAY);               // fist
  put(-13, 29, -7, OBSIDIAN); put(-12, 28, -7, OBSIDIAN); put(-11, 29, -7, OBSIDIAN);

  // ---------- east arm: reaching forward with a lantern ----------
  limb([7.4, 21.6, 0], [10, 17.5, -1.5], 2.0, 1.7, fur);
  limb([10, 17.5, -1.5], [10, 15.6, -7.5], 1.7, 1.35, fur);
  ell(10, 15.9, -6.4, 2.1, 2.1, 0.7, IRON);                // shackle
  ell(10, 15, -9, 1.5, 1.5, 1.5, GRAY);                    // hand
  for (let x = 9; x <= 11; x++) { put(x, 15, -11, OBSIDIAN); put(x, 14, -11, OBSIDIAN); }
  put(10, 13, -12, OBSIDIAN);
  ln([10, 13, -9], [10, 11, -9], IRON);
  bx(9, 10, -10, 11, 10, -8, IRON);
  bx(9, 6, -10, 11, 6, -8, IRON);
  for (let y = 7; y <= 9; y++) { put(9, y, -10, IRON); put(11, y, -10, IRON); put(9, y, -8, IRON); put(11, y, -8, IRON); }
  put(10, 7, -9, GLOWSTONE); put(10, 8, -9, GLOWSTONE); put(10, 9, -9, FIRE);

  // ---------- white fur collar ----------
  for (let i = 0; i <= 24; i++) {
    const th = Math.PI * i / 24;
    ell(7.2 * Math.cos(th), 25.2, 0.4 + 5.6 * Math.sin(th), 1.25, 1.25, 1.25, WHITE);
  }

  // ---------- tail ----------
  limb([0, 13.5, 5], [-6, 8, 8.5], 1.0, 0.9, fur);
  limb([-6, 8, 8.5], [-11, 5, 8], 0.9, 0.8, fur);
  limb([-11, 5, 8], [-13.6, 7, 5], 0.8, 0.7, fur);
  limb([-13.6, 7, 5], [-13.6, 10.5, 3], 0.7, 0.6, fur);
  ell(-13.6, 11.6, 2.6, 1.3, 1.6, 1.3, BLACK);

  // ---------- tattered red cape with white trim ----------
  for (let y = 24; y >= 3; y--) {
    const t = (24 - y) / 21;
    const hw = 6.6 + 5.2 * t;
    const W = Math.round(hw);
    const zc = 5.6 + 3.2 * t + Math.sin(t * Math.PI) * 1.0;
    for (let x = -W; x <= W; x++) {
      const hem = 3 + Math.floor(hsh(x, 1, 9) * 3) + (Math.abs(x) % 3 === 0 ? 1 : 0);
      if (y < hem) continue;
      if (y > hem && y < hem + 4 && hsh(x, y, 5) < 0.18) continue;
      const u = x / hw;
      const z = Math.round(zc - 3.4 * u * u + 0.7 * Math.sin(x * 0.9 + y * 0.12));
      let id = RED;
      if (hsh(x, y, 3) < 0.06) id = BRICK;
      if (y === hem || Math.abs(x) === W) id = WHITE;
      putE(x, y, z, id);
    }
  }

  // ---------- wicker basket on the back, with a captured child ----------
  const bcx = 5, bcz = 11;
  for (let y = 15; y <= 23; y++) {
    const R = 2.7 + (y - 15) * 0.1;
    for (let x = bcx - 5; x <= bcx + 5; x++) for (let z = bcz - 5; z <= bcz + 5; z++) {
      const d = Math.hypot(x - bcx, z - bcz);
      if (d > R + 0.6) continue;
      if (y === 15 || d > R - 0.5) put(x, y, z, (y === 23 || y === 15) ? OAK_LOG : (y % 2 ? PLANKS : SAND));
    }
  }
  ln([3, 23, 7], [3, 25, 4], BROWN);
  ln([7, 23, 7], [7, 25, 3], BROWN);
  bx(4, 22, 10, 6, 25, 12, BLUE);
  bx(4, 26, 10, 6, 28, 12, SAND);
  put(4, 27, 10, BLACK); put(6, 27, 10, BLACK); put(5, 26, 10, BLACK);
  bx(4, 29, 10, 6, 29, 12, LIME); put(5, 30, 11, LIME); put(5, 31, 11, WHITE);
  ln([3, 25, 11], [2, 29, 10], BLUE); put(2, 30, 10, SAND);
  ln([7, 25, 11], [8, 29, 10], BLUE); put(8, 30, 10, SAND);

  // =====================================================================
  //  SCENE
  // =====================================================================

  // ---------- fleeing child in the foreground ----------
  put(-8, 1, -13, BLUE); put(-8, 2, -13, BLUE); put(-6, 1, -12, BLUE); put(-6, 2, -12, BLUE);
  bx(-8, 3, -13, -6, 4, -12, GREEN);
  bx(-8, 5, -13, -6, 5, -12, YELLOW);
  bx(-9, 4, -13, -9, 6, -13, GREEN); put(-9, 7, -13, SAND);
  bx(-5, 4, -13, -5, 6, -13, GREEN); put(-5, 7, -13, SAND);
  bx(-8, 6, -14, -6, 8, -12, SAND);
  put(-8, 7, -14, BLACK); put(-6, 7, -14, BLACK); put(-7, 6, -14, BLACK);
  bx(-8, 9, -14, -6, 9, -12, RED); put(-7, 10, -13, RED); put(-7, 11, -13, WHITE);
  put(-7, 5, -11, YELLOW); put(-7, 4, -10, YELLOW); // scarf streaming behind

  // ---------- dropped presents ----------
  for (let x = 4; x <= 6; x++) for (let y = 1; y <= 2; y++) for (let z = -13; z <= -11; z++)
    put(x, y, z, (x === 5 || z === -12) ? GOLD : GREEN);
  put(5, 3, -12, GOLD);
  bx(7, 1, -10, 8, 2, -9, BLUE); put(7, 3, -10, WHITE); put(8, 2, -10, WHITE); put(7, 2, -9, WHITE);
  put(3, 1, -14, MAGENTA); put(3, 2, -14, GOLD);

  // ---------- lumps of coal ----------
  [[-1, 1, -9], [-2, 1, -9], [-1, 1, -10], [-2, 2, -9], [0, 1, -12], [-3, 1, -11], [2, 1, -7]]
    .forEach(p => put(p[0], p[1], p[2], OBSIDIAN));

  // ---------- trampled snow (grows outward from the centre while the budget allows) ----------
  const LIMIT = 3980;
  // everything standing at ground level gets snow beneath it
  Array.from(M.values()).forEach(c => { if (c[1] === 1) putE(c[0], 0, c[2], SNOW); });
  const sn = [];
  for (let x = -12; x <= 12; x++) for (let z = -17; z <= 9; z++) {
    const e = (x * x) / (11.5 * 11.5) + ((z + 4) * (z + 4)) / (12.5 * 12.5);
    if (e <= 1 - 0.06 * hsh(x, 0, z)) sn.push([e, x, z]);
  }
  sn.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < sn.length; i++) {
    if (M.size >= LIMIT - 4) break;
    putE(sn[i][1], 0, sn[i][2], SNOW);
  }

  // ---------- drifts + snowy pines (only while the budget allows) ----------
  function pine(cx, cz, y0) {
    for (let y = y0; y < y0 + 3; y++) put(cx, y, cz, OAK_LOG);
    const R = [3.6, 2.6, 3.0, 2.0, 2.4, 1.5, 1.6, 1.0, 0.5];
    for (let i = 0; i < R.length; i++) {
      const y = y0 + 3 + i, r = R[i], rn = i + 1 < R.length ? R[i + 1] : 0;
      for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) put(cx + dx, y, cz + dz, (d > rn - 0.2 && hsh(cx + dx, y, cz + dz) < 0.6) ? SNOW : LEAVES);
      }
    }
    put(cx, y0 + 3 + R.length, cz, SNOW);
  }
  if (M.size + 40 < LIMIT) ell(-10.5, 0.6, 1, 2.6, 1.3, 2.2, SNOW);
  if (M.size + 40 < LIMIT) ell(9.5, 0.6, 4, 2.4, 1.2, 2.6, SNOW);
  if (M.size + 25 < LIMIT) ell(-2, 0.4, -15, 2.2, 0.9, 1.5, SNOW);
  if (M.size + 160 < LIMIT) pine(15, 9, 0);
  if (M.size + 160 < LIMIT) pine(-16, 12, 0);

  // ---------- emit ----------
  let n = 0;
  for (const c of M.values()) {
    if (n >= LIMIT) break;
    block(c[0], c[1], c[2], c[3]);
    n++;
  }
})();