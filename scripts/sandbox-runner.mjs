// Child process that runs one piece of generated build code and writes the raw
// op list to stdout. Spawned synchronously by runSandbox() in ai.mjs.
//
// Two layers of isolation:
//  1. Process boundary — a hard wall-clock kill, a heap cap, and no way for
//     the code to touch the server's memory (or its `Math`).
//  2. Inside this process the code still runs in a bare vm context whose API
//     is defined IN that context (the prelude below is stringified and
//     evaluated there), so it never holds a host-realm object. The previous
//     in-process sandbox handed host closures and the host `Math` into the
//     context, which made `block.constructor('return process')()` a one-line
//     escape — and task names / chat text flow into the prompt, so that was
//     reachable by prompt injection from any connected player.
//
// Protocol: argv[2] = JSON {rawCap, blocks, timeoutMs}; code on stdin.
// Success: exit 0, stdout = Int32LE [x,y,z,id]*. Failure: exit 3, stdout =
// JSON {name, message}.
import vm from 'node:vm';
import { readFileSync, writeSync } from 'node:fs';

// Must stay self-contained: no references to module scope.
function sandboxPrelude(RAW_CAP, BLOCKS) {
  'use strict';
  const G = globalThis;
  const round = Math.round, isFinite = Number.isFinite;
  // Ops live in a private Int32Array [x,y,z,id, x,y,z,id, ...]: compact, and
  // (unlike a plain array) immune to prototype tampering by generated code.
  let cap = 4 * 4096;
  let buf = new Int32Array(cap);
  let n = 0;
  let hitLimit = false;
  const LIM = 1e9;

  const addBlock = (x, y, z, id) => {
    if (hitLimit) return;
    if (n >= RAW_CAP) { hitLimit = true; return; }
    x = round(x); y = round(y); z = round(z);
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return;
    if (typeof id !== 'number') return;
    // Anything that can't be a real placement still counts toward the cap
    // (as it always did) but is stored as an invalid id the host drops.
    if (id !== (id | 0) || x > LIM || x < -LIM || y > LIM || y < -LIM || z > LIM || z < -LIM) {
      x = 0; y = 0; z = 0; id = -1;
    }
    if (4 * n + 4 > cap) {
      // Manual copy: generated code may have replaced the prototype methods.
      const grown = new Int32Array(cap * 2);
      for (let i = 0; i < cap; i++) grown[i] = buf[i];
      buf = grown;
      cap *= 2;
    }
    const o = 4 * n;
    buf[o] = x; buf[o + 1] = y; buf[o + 2] = z; buf[o + 3] = id;
    n++;
  };

  for (const k in BLOCKS) G[k] = BLOCKS[k];

  G.block = addBlock;

  G.cube = function cube(x1, y1, z1, x2, y2, z2, id) {
    const xa = Math.min(x1, x2), xb = Math.max(x1, x2);
    const ya = Math.min(y1, y2), yb = Math.max(y1, y2);
    const za = Math.min(z1, z2), zb = Math.max(z1, z2);
    for (let x = xa; x <= xb; x++)
      for (let y = ya; y <= yb; y++)
        for (let z = za; z <= zb; z++) {
          if (hitLimit) return;
          addBlock(x, y, z, id);
        }
  };

  G.hollowCube = function hollowCube(x1, y1, z1, x2, y2, z2, id) {
    const xa = Math.min(x1, x2), xb = Math.max(x1, x2);
    const ya = Math.min(y1, y2), yb = Math.max(y1, y2);
    const za = Math.min(z1, z2), zb = Math.max(z1, z2);
    for (let x = xa; x <= xb; x++)
      for (let y = ya; y <= yb; y++)
        for (let z = za; z <= zb; z++) {
          if (hitLimit) return;
          if (x === xa || x === xb || y === ya || y === yb || z === za || z === zb)
            addBlock(x, y, z, id);
        }
  };

  G.sphere = function sphere(cx, cy, cz, r, id) {
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++)
      for (let dy = -ri; dy <= ri; dy++)
        for (let dz = -ri; dz <= ri; dz++) {
          if (hitLimit) return;
          if (Math.sqrt(dx*dx + dy*dy + dz*dz) <= r + 0.25)
            addBlock(cx + dx, cy + dy, cz + dz, id);
        }
  };

  G.hollowSphere = function hollowSphere(cx, cy, cz, r, id) {
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++)
      for (let dy = -ri; dy <= ri; dy++)
        for (let dz = -ri; dz <= ri; dz++) {
          if (hitLimit) return;
          const d = Math.sqrt(dx*dx + dy*dy + dz*dz);
          if (d >= r - 0.75 && d <= r + 0.25)
            addBlock(cx + dx, cy + dy, cz + dz, id);
        }
  };

  G.cylinder = function cylinder(cx, cy, cz, r, h, id) {
    const ri = Math.ceil(r);
    for (let dy = 0; dy < h; dy++)
      for (let dx = -ri; dx <= ri; dx++)
        for (let dz = -ri; dz <= ri; dz++) {
          if (hitLimit) return;
          if (Math.sqrt(dx*dx + dz*dz) <= r + 0.25)
            addBlock(cx + dx, cy + dy, cz + dz, id);
        }
  };

  G.hollowCylinder = function hollowCylinder(cx, cy, cz, r, h, id) {
    const ri = Math.ceil(r);
    for (let dy = 0; dy < h; dy++)
      for (let dx = -ri; dx <= ri; dx++)
        for (let dz = -ri; dz <= ri; dz++) {
          if (hitLimit) return;
          const d = Math.sqrt(dx*dx + dz*dz);
          if (d >= r - 0.75 && d <= r + 0.25)
            addBlock(cx + dx, cy + dy, cz + dz, id);
        }
  };

  G.disk = function disk(cx, cy, cz, r, id) {
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++)
      for (let dz = -ri; dz <= ri; dz++) {
        if (hitLimit) return;
        if (Math.sqrt(dx*dx + dz*dz) <= r + 0.25)
          addBlock(cx + dx, cy, cz + dz, id);
      }
  };

  G.line = function line(x1, y1, z1, x2, y2, z2, id) {
    const steps = Math.max(Math.abs(x2-x1), Math.abs(y2-y1), Math.abs(z2-z1), 1);
    for (let i = 0; i <= steps; i++) {
      if (hitLimit) return;
      const t = i / steps;
      addBlock(x1 + (x2-x1)*t, y1 + (y2-y1)*t, z1 + (z2-z1)*t, id);
    }
  };

  // Private accessor handed back to the host (never visible to generated code).
  return () => [buf, n];
}


const { rawCap, blocks, timeoutMs } = JSON.parse(process.argv[2]);
const code = readFileSync(0, 'utf8');

function writeAll(bytes) {
  let off = 0;
  while (off < bytes.length) {
    try { off += writeSync(1, bytes, off); }
    catch (e) { if (e.code !== 'EAGAIN') throw e; }
  }
}

try {
  const ctx = vm.createContext(Object.create(null), {
    codeGeneration: { strings: false, wasm: false }, // no eval / new Function
  });
  const collect = vm.runInContext(`(${sandboxPrelude.toString()})(${rawCap}, ${JSON.stringify(blocks)})`, ctx,
    { filename: 'sandbox-prelude.js' });
  vm.runInContext(code, ctx, { timeout: timeoutMs, displayErrors: false, filename: 'build.js' });
  // Collected synchronously: anything the code deferred to a promise callback
  // never runs (we exit first), exactly as it was never collected before.
  const [buf, n] = collect();
  const out = Buffer.alloc(16 * n);
  for (let i = 0; i < 4 * n; i++) out.writeInt32LE(buf[i], 4 * i);
  writeAll(out);
  process.exit(0);
} catch (e) {
  let name = 'Error', message = 'sandbox error';
  try { name = String(e?.name ?? 'Error').slice(0, 60); message = String(e?.message ?? e).slice(0, 2000); } catch { /* hostile error object */ }
  writeAll(Buffer.from(JSON.stringify({ name, message })));
  process.exit(3);
}
