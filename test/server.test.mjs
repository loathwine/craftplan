// End-to-end protocol tests: boots the real server on a random port with a
// throwaway data file and AI generation off, then talks to it like a client.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

const dir = mkdtempSync(join(tmpdir(), 'craftplan-test-'));
const DATA_FILE = join(dir, 'data.json');
let proc, port;

function startServer(env = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, ['server.js'], {
      env: { ...process.env, PORT: '0', DATA_FILE, QA_FILE: join(dir, 'qa.json'), AI_TASK_STRUCTURES: '0', ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    const onData = (d) => {
      out += d;
      const m = out.match(/running at http:\/\/localhost:(\d+)/);
      if (m) resolve({ proc: p, port: +m[1] });
    };
    p.stdout.on('data', onData);
    p.stderr.on('data', (d) => { out += d; });
    p.on('exit', (c) => reject(new Error(`server exited ${c}\n${out}`)));
    setTimeout(() => reject(new Error(`server did not start\n${out}`)), 10000).unref();
  });
}
const stop = (p) => new Promise((r) => { p.removeAllListeners('exit'); p.on('exit', r); p.kill('SIGTERM'); });

before(async () => { ({ proc, port } = await startServer()); });
after(async () => { await stop(proc); rmSync(dir, { recursive: true, force: true }); });

// A tiny client: collects messages, lets tests await the next one of a type.
function client(name, opts = {}) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`, opts);
  const inbox = [], waiters = [];
  ws.on('message', (d) => {
    const msg = JSON.parse(d);
    const i = waiters.findIndex(w => w.type === msg.type);
    if (i >= 0) waiters.splice(i, 1)[0].resolve(msg); else inbox.push(msg);
  });
  const next = (type, ms = 2000) => {
    const i = inbox.findIndex(m => m.type === type);
    if (i >= 0) return Promise.resolve(inbox.splice(i, 1)[0]);
    return new Promise((resolve, reject) => {
      const w = { type, resolve };
      waiters.push(w);
      setTimeout(() => { const j = waiters.indexOf(w); if (j >= 0) { waiters.splice(j, 1); reject(new Error(`no "${type}" within ${ms}ms`)); } }, ms);
    });
  };
  const none = async (type, ms = 250) => {
    try { await next(type, ms); } catch { return; }
    assert.fail(`unexpected "${type}" message`);
  };
  const send = (obj) => ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj));
  const ready = new Promise((resolve, reject) => {
    ws.on('open', async () => {
      if (name === null) return resolve(null);
      send({ type: 'join', name });
      resolve(await next('welcome'));
    });
    ws.on('error', reject);
  });
  return { ws, send, next, none, ready, close: () => ws.close() };
}
const api = (path, init) => fetch(`http://127.0.0.1:${port}${path}`, init);
const postJson = (path, body, headers = {}) => api(path, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
});

test('join → welcome, and other players are told', async () => {
  const a = client('Alice'); const wa = await a.ready;
  assert.match(wa.id, /^[0-9a-f-]{36}$/);
  assert.deepEqual(wa.players, []);
  const b = client('Bob'); const wb = await b.ready;
  assert.equal(wb.players.length, 1);
  assert.equal(wb.players[0].name, 'Alice');
  assert.equal((await a.next('player_join')).player.name, 'Bob');
  b.close();
  assert.equal((await a.next('player_leave')).id, wb.id);
  a.close();
});

test('malformed and hostile messages never crash the server', async () => {
  const a = client('Mallory'); await a.ready;
  const junk = [
    'not json', 'null', '42', '"str"', '[]', '{}', '{"type":123}',
    { type: 'chat' }, { type: 'chat', message: 123 }, { type: 'chat', message: { length: 5 } },
    { type: 'move' }, { type: 'move', position: 'x', rotation: null },
    { type: 'move', position: [NaN, 1, 2], rotation: [0, 0] }, { type: 'move', position: [1, 2], rotation: [0, 0] },
    { type: 'block_place' }, { type: 'block_place', x: '1', y: 2, z: 3, block: 1 },
    { type: 'block_break', x: 1.5, y: 2, z: 3 }, { type: 'block_break', x: null },
    { type: 'task_create', name: 5, description: [], size: {}, position: 'here' },
    { type: 'task_create', position: { x: 'a', y: null, z: {} } },
    { type: 'task_update', id: 'nope', name: 5 }, { type: 'task_move', id: 7, position: 3 },
    { type: 'task_delete', id: { a: 1 } }, { type: 'join', name: { toString: 1 } },
    { type: '__proto__' }, { type: 'constructor' },
  ];
  for (const j of junk) a.send(j);
  // Still alive and still serving this very connection:
  a.send({ type: 'chat', message: 'still here' });
  assert.equal((await a.next('chat')).message, 'still here');
  assert.equal((await api('/healthz')).status, 200);
  a.close();
});

test('nothing is accepted before join; a second join is ignored', async () => {
  const lurker = client(null); await lurker.ready;
  const a = client('Alice'); await a.ready;
  lurker.send({ type: 'block_place', x: 5, y: 40, z: 5, block: 3 });
  lurker.send({ type: 'chat', message: 'boo' });
  lurker.send({ type: 'task_create', name: 'ghost' });
  await a.none('block_update'); await a.none('chat'); await a.none('task_created');
  a.send({ type: 'join', name: 'Alice2' });
  await a.none('welcome');
  const h = await (await api('/healthz')).json();
  assert.equal(h.players, 1);
  lurker.close(); a.close();
});

test('block edits are validated and broadcast', async () => {
  const a = client('Alice'); await a.ready;
  a.send({ type: 'block_place', x: 10, y: 40, z: 10, block: 3 });
  assert.deepEqual(await a.next('block_update'), { type: 'block_update', x: 10, y: 40, z: 10, block: 3 });
  a.send({ type: 'block_break', x: 10, y: 40, z: 10 });
  assert.equal((await a.next('block_update')).block, 0);
  const bad = [
    { x: -1, y: 40, z: 10, block: 3 }, { x: 256, y: 40, z: 10, block: 3 }, { x: 10, y: 128, z: 10, block: 3 },
    { x: 10, y: 0, z: 10, block: 3 },      // bedrock layer
    { x: 10, y: 40, z: 10, block: 9 },     // BEDROCK
    { x: 10, y: 40, z: 10, block: 999 }, { x: 10, y: 40, z: 10, block: 'stone' }, { x: 10, y: 40, z: 10 },
  ];
  for (const b of bad) a.send({ type: 'block_place', ...b });
  a.send({ type: 'block_break', x: 10, y: 0, z: 10 });
  a.send({ type: 'block_break', x: 1e9, y: 5, z: 10 });
  await a.none('block_update');
  a.close();
});

test('names, chat and positions are sanitised', async () => {
  const a = client('x'.repeat(100)); await a.ready;
  const b = client('  Bob\u0000\n  '); const wb = await b.ready;
  assert.equal(wb.players[0].name.length, 20);
  assert.equal((await a.next('player_join')).player.name, 'Bob');
  b.send({ type: 'chat', message: 'y'.repeat(500) });
  assert.equal((await a.next('chat')).message.length, 200);
  b.send({ type: 'chat', message: '   ' });
  await a.none('chat');
  b.send({ type: 'move', position: [1e12, -1e12, 5], rotation: [0.5, 0.1, 99] });
  const mv = await a.next('player_move');
  assert.deepEqual(mv.position, [320, -64, 5]);
  assert.deepEqual(mv.rotation, [0.5, 0.1]);
  a.close(); b.close();
});

test('task lifecycle', async () => {
  const a = client('Alice'); await a.ready;
  a.send({ type: 'task_create', name: 'Ship it', description: 'd', size: 'L', position: { x: 50.7, y: 20, z: 60.2 } });
  const { task } = await a.next('task_created');
  assert.deepEqual({ ...task, id: 0 }, {
    id: 0, name: 'Ship it', description: 'd', size: 'L', status: 'todo',
    position: { x: 50, y: 20, z: 60 }, createdBy: 'Alice',
  });
  a.send({ type: 'task_update', id: task.id, status: 'done', name: 'Shipped' });
  let u = (await a.next('task_updated')).task;
  assert.equal(u.status, 'done'); assert.equal(u.name, 'Shipped');
  a.send({ type: 'task_update', id: task.id, status: 'bogus', name: '' });
  u = (await a.next('task_updated')).task;
  assert.equal(u.status, 'done'); assert.equal(u.name, 'Shipped');
  a.send({ type: 'task_move', id: task.id, position: { x: 9999, y: -5, z: 70 }, rotation: 90 });
  u = (await a.next('task_updated')).task;
  assert.deepEqual(u.position, { x: 255, y: 0, z: 70 }); assert.equal(u.rotation, 90);
  a.send({ type: 'task_create', name: 'defaults', size: 'HUGE' });
  const d = (await a.next('task_created')).task;
  assert.equal(d.size, 'M'); assert.ok(Number.isInteger(d.position.x));
  a.send({ type: 'task_delete', id: task.id });
  assert.equal((await a.next('task_deleted')).id, task.id);
  a.send({ type: 'task_delete', id: d.id }); await a.next('task_deleted');
  a.close();
});

test('cross-origin browser WebSockets are rejected; same-origin and origin-less are allowed', async () => {
  const evil = client(null, { headers: { Origin: 'https://evil.example' } });
  await assert.rejects(evil.ready, /403|401|Unexpected server response/);
  const same = client('Same', { headers: { Origin: `http://127.0.0.1:${port}` } });
  await same.ready; same.close();
});

test('oversized WebSocket frames close the connection, not the server', async () => {
  const a = client('Big'); await a.ready;
  const closed = new Promise(r => a.ws.on('close', r));
  a.send({ type: 'chat', message: 'z'.repeat(200000) });
  await closed;
  assert.equal((await api('/healthz')).status, 200);
});

test('import validates, replaces the world and export round-trips', async () => {
  for (const bad of [null, {}, { tasks: 'x' }, []]) {
    assert.equal((await postJson('/api/import', bad)).status, 400);
  }
  assert.equal((await api('/api/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' })).status, 400);

  const a = client('Alice'); await a.ready;
  const res = await postJson('/api/import', {
    tasks: [
      { id: 't1', name: 'Good', size: 'S', status: 'wip', position: { x: 5, y: 0, z: 6 },
        structure: [{ x: 0, y: 0, z: 0, block: 3 }, { x: 0, y: 1, z: 0, block: 99999 }, 'junk'] },
      { name: '<img src=x onerror=1>', size: 'nope', status: 'nope', position: { x: 1, y: 2, z: 3 } },
      { name: 'no position' }, null, 'string', 5,
    ],
    blockChanges: { '1,2,3': 4, '1,0,3': 4, '-1,2,3': 4, 'a,b,c': 1, '1,2,3,4': 1, '7,8,9': 'x', '300,5,5': 1, '4,5,6': 0 },
    nextTaskSlot: 'x',
  });
  assert.deepEqual(await res.json(), { ok: true, tasks: 2, blocks: 3 });
  await a.next('world_reset');
  const exp = await (await api('/api/export')).json();
  assert.deepEqual(exp.blockChanges, { '1,2,3': 4, '1,0,3': 4, '4,5,6': 0 });
  const t1 = exp.tasks.find(t => t.id === 't1');
  assert.deepEqual(t1.structure, [{ x: 0, y: 0, z: 0, block: 3 }]);
  assert.equal(t1.status, 'wip');
  const t2 = exp.tasks.find(t => t.id !== 't1');
  assert.equal(t2.size, 'M'); assert.equal(t2.status, 'todo');
  // Round trip
  assert.deepEqual(await (await postJson('/api/import', exp)).json(), { ok: true, tasks: 2, blocks: 3 });
  a.close();
});

test('state is saved atomically on shutdown and reloaded on start', async () => {
  const dir2 = mkdtempSync(join(tmpdir(), 'craftplan-test2-'));
  const df = join(dir2, 'data.json');
  const env = { DATA_FILE: df };
  let s = await startServer(env);
  const savedPort = port; port = s.port;
  try {
    const a = client('Alice'); await a.ready;
    a.send({ type: 'block_place', x: 3, y: 30, z: 3, block: 7 });
    await a.next('block_update');
    a.send({ type: 'task_create', name: 'Persist me', position: { x: 9, y: 9, z: 9 } });
    await a.next('task_created');
    a.close();
    await stop(s.proc);
    const onDisk = JSON.parse(readFileSync(df, 'utf8'));
    assert.equal(onDisk.blockChanges['3,30,3'], 7);
    assert.equal(onDisk.tasks[0].name, 'Persist me');
    assert.equal(existsSync(`${df}.tmp`), false);

    s = await startServer(env); port = s.port;
    const b = client('Bob'); const w = await b.ready;
    assert.equal(w.blockChanges['3,30,3'], 7);
    assert.equal(w.tasks[0].name, 'Persist me');
    b.close();
    await stop(s.proc);

    // A corrupt file is set aside, not silently overwritten with an empty world.
    writeFileSync(df, '{"tasks": [tru');
    s = await startServer(env); port = s.port;
    assert.equal((await (await api('/healthz')).json()).tasks, 0);
    await stop(s.proc);
    assert.equal(existsSync(df), false, 'clean shutdown with no changes must not write an empty world');
  } finally {
    port = savedPort;
    rmSync(dir2, { recursive: true, force: true });
  }
});

test('ADMIN_TOKEN gates the state-changing endpoints', async () => {
  const s = await startServer({ ADMIN_TOKEN: 's3cret', DATA_FILE: join(dir, 'admin.json') });
  const savedPort = port; port = s.port;
  try {
    const body = { tasks: [], blockChanges: {} };
    assert.equal((await postJson('/api/import', body)).status, 401);
    assert.equal((await postJson('/api/import', body, { 'X-Admin-Token': 'wrong!' })).status, 401);
    assert.equal((await postJson('/api/qa', { decisions: {} })).status, 401);
    assert.equal((await postJson('/api/jira/import', {})).status, 401);
    assert.equal((await postJson('/api/import', body, { 'X-Admin-Token': 's3cret' })).status, 200);
    assert.equal((await api('/api/export')).status, 200);
  } finally { port = savedPort; await stop(s.proc); }
});

test('QA decisions round-trip; JIRA import rejects bad input without calling out', async () => {
  assert.equal((await postJson('/api/qa', { decisions: [] })).status, 400);
  assert.deepEqual(await (await postJson('/api/qa', { decisions: { 'a/b': { status: 'ok' } } })).json(), { ok: true, count: 1 });
  assert.deepEqual((await (await api('/api/qa')).json()).decisions, { 'a/b': { status: 'ok' } });
  assert.equal((await postJson('/api/jira/import', { url: 'x' })).status, 400);
  assert.equal((await postJson('/api/jira/import', { url: 'file:///etc/passwd', email: 'a', token: 'b', jql: 'c' })).status, 400);
  assert.equal((await postJson('/api/jira/import', { url: 'not a url', email: 'a', token: 'b', jql: 'c' })).status, 400);
  assert.equal((await postJson('/api/jira/import', { url: 5, email: [], token: {}, jql: null })).status, 400);
});
