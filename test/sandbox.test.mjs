// Sandbox: primitives, budget/dedup rules, and — most importantly — that
// generated code cannot reach the host process.
import test from 'node:test';
import assert from 'node:assert/strict';
import { runSandbox, extractCode } from '../scripts/ai.mjs';
import { Block } from '../public/js/Textures.js';

const WIDE = { maxX: 40, maxZ: 40, maxY: 64, minY: -24, maxBlocks: 120000 };
const run = (code, opts = WIDE) => runSandbox(code, opts);

test('block() rounds coordinates and keeps emit order', () => {
  assert.deepEqual(run('block(1.4, 2.6, -0.2, STONE); block(0, 0, 0, GOLD);'), [
    { x: 1, y: 3, z: 0, block: Block.STONE },
    { x: 0, y: 0, z: 0, block: Block.GOLD },
  ]);
});

test('primitives produce the expected block counts', () => {
  assert.equal(run('cube(0,0,0, 2,2,2, STONE)').length, 27);
  assert.equal(run('cube(2,2,2, 0,0,0, STONE)').length, 27, 'corner order must not matter');
  assert.equal(run('hollowCube(0,0,0, 2,2,2, STONE)').length, 26);
  assert.equal(run('line(0,0,0, 4,0,0, STONE)').length, 5);
  assert.equal(run('cylinder(0,0,0, 1, 3, STONE)').length, 15);
  assert.equal(run('disk(0,0,0, 1, STONE)').length, 5);
  assert.equal(run('sphere(0,5,0, 1, STONE)').length, 7);
  assert.ok(run('hollowSphere(0,10,0, 4, STONE)').length < run('sphere(0,10,0, 4, STONE)').length);
  assert.ok(run('hollowCylinder(0,0,0, 4, 2, STONE)').length < run('cylinder(0,0,0, 4, 2, STONE)').length);
});

test('last write per cell wins; AIR is kept and is free against the budget', () => {
  const plan = run('cube(0,0,0, 3,0,0, STONE); block(1,0,0, AIR); block(2,0,0, GOLD);', { ...WIDE, maxBlocks: 3 });
  assert.deepEqual(plan.map(b => b.block), [Block.STONE, Block.STONE, Block.AIR, Block.GOLD]);
  // A site-clearing AIR pass must not eat the budget (cathedral regression).
  const cleared = run('cube(-5,0,-5, 5,5,5, AIR); cube(0,0,0, 1,1,1, BRICK);', { ...WIDE, maxBlocks: 8 });
  assert.equal(cleared.filter(b => b.block === Block.BRICK).length, 8);
});

test('solid budget truncates in emit order', () => {
  const plan = run('cube(0,0,0, 9,0,0, STONE)', { ...WIDE, maxBlocks: 4 });
  assert.deepEqual(plan.map(b => b.x), [0, 1, 2, 3]);
});

test('out-of-bounds, invalid ids, BEDROCK and non-finite coords are dropped', () => {
  const plan = run(`
    block(0, 0, 0, STONE);
    block(99, 0, 0, STONE);      // outside maxX
    block(0, -99, 0, STONE);     // below minY
    block(0, 1, 0, 9999);        // unknown id
    block(0, 2, 0, 1.5);         // non-integer id
    block(0, 3, 0, "3");         // wrong type
    block(0, 4, 0, ${Block.BEDROCK});
    block(NaN, 0, 0, STONE);
    block(Infinity, 0, 0, STONE);
    block(1e300, 0, 0, STONE);
  `);
  assert.deepEqual(plan, [{ x: 0, y: 0, z: 0, block: Block.STONE }]);
});

test('BEDROCK constant is not exposed, every other block is', () => {
  assert.throws(() => run('block(0,0,0, BEDROCK)'), /BEDROCK is not defined/);
  for (const [name, id] of Object.entries(Block)) {
    if (name === 'BEDROCK' || name === 'AIR') continue;
    assert.deepEqual(run(`block(0,0,0, ${name})`), [{ x: 0, y: 0, z: 0, block: id }], name);
  }
});

test('generated code may shadow API names with its own declarations', () => {
  // Models do this routinely; it must not be a redeclaration error.
  assert.equal(run('const STONE = GOLD; function cube() { block(0,0,0, STONE); } cube();')[0].block, Block.GOLD);
});

test('runaway loops hit the raw op cap instead of exhausting memory', () => {
  const plan = run('for (let i = 0; i < 1e7; i++) block(i % 5, 0, 0, STONE);');
  assert.equal(plan.length, 5);
});

test('infinite loops time out', () => {
  assert.throws(() => runSandbox('for(;;);', { ...WIDE, sandboxTimeoutMs: 200 }), /timed out/);
});

test('deferred (promise) work never runs and cannot hang the host', () => {
  const t0 = Date.now();
  const plan = run('block(0,0,0, STONE); Promise.resolve().then(() => { for(;;); });');
  assert.equal(plan.length, 1);
  assert.ok(Date.now() - t0 < 5000);
});

test('memory bombs kill the sandbox process, not the caller', () => {
  assert.throws(() => run('const a = []; for(;;) a.push(new Array(1e6).fill(1));'), /sandbox crashed|timed out|memory/i);
});

test('sandbox cannot reach host globals', () => {
  for (const name of ['process', 'require', 'fetch', 'setTimeout', 'Buffer', 'module']) {
    assert.throws(() => run(`${name};`), new RegExp(`${name} is not defined`), name);
  }
});

test('constructor-chain escapes do not yield the host realm', () => {
  const escapes = [
    `block.constructor('return process')()`,
    `cube.constructor.constructor('return process')()`,
    `Math.constructor.constructor('return process')()`,
    `(function(){}).constructor('return this.process')()`,
    `this.constructor.constructor('return process')()`,
    `eval('process')`,
    `new Function('return process')()`,
    `(async () => {}).constructor('return process')()`,
  ];
  for (const src of escapes) {
    // Each either throws (codegen from strings is disabled) or evaluates to
    // undefined inside the context. It must never hand back host `process`.
    let leaked = false;
    try {
      runSandbox(`const p = ${src}; if (p && p.pid) block(0, 0, 0, GOLD);`, WIDE).length && (leaked = true);
    } catch { /* blocked */ }
    assert.equal(leaked, false, src);
  }
});

test('sandbox Math is isolated from the host Math', () => {
  const hostRandom = Math.random, hostRound = Math.round;
  run('Math.random = () => 0.5; Math.round = () => 7; block(1, 1, 1, STONE);');
  assert.equal(Math.random, hostRandom);
  assert.equal(Math.round, hostRound);
});

test('tampering with builtins inside the sandbox cannot corrupt collection', () => {
  const plan = run(`
    Object.defineProperty(Object.getPrototypeOf(Int32Array.prototype), 'length', { get() { for(;;); } });
    Int32Array.prototype.set = () => { throw new Error('nope'); };
    Array.prototype.push = () => { throw new Error('nope'); };
    block(2, 3, 4, STONE);
  `);
  assert.deepEqual(plan, [{ x: 2, y: 3, z: 4, block: Block.STONE }]);
});

test('extractCode strips fences, leading prose and stray export keywords', () => {
  assert.equal(extractCode('```js\nblock(0,0,0,STONE);\n```'), 'block(0,0,0,STONE);');
  assert.equal(extractCode('Here is the build:\n\nconst a = 1;\nblock(a,0,0,STONE);'), 'const a = 1;\nblock(a,0,0,STONE);');
  assert.equal(extractCode('export const meta = 1;\nexport function f() {}'), 'const meta = 1;\nfunction f() {}');
  assert.equal(extractCode('  cube(0,0,0,1,1,1,STONE)  '), 'cube(0,0,0,1,1,1,STONE)');
});
