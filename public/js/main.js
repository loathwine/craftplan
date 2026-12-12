import * as THREE from 'three';
import { Block, TASK_SIZES, INVISIBLE_BLOCKS } from './Textures.js';
import { World, WORLD_HEIGHT, WORLD_SIZE } from './World.js';
import { Network } from './Network.js';
import { TaskManager, applyRotation } from './TaskManager.js';
import { UI } from './UI.js';
import { Demo } from './demo.js';
import { setupSky, setupRenderer } from './sky.js';
import { setupComposer } from './composer.js';

// --- State ---
let scene, camera, renderer, clock;
let world, network, taskManager, ui, demo;

const pos = new THREE.Vector3(64, 30, 64);
let yaw = 0, pitch = 0, velY = 0, onGround = false;
let flying = false;
let pointerLocked = false;
const keys = {};
const otherPlayers = new Map();

// Block targeting
let highlight;
let carryHighlight; // separate wireframe shown while carrying a task
let target = null;     // { hit: [x,y,z], place: [x,y,z] } for world blocks
let targetTask = null; // task object if aiming at a task structure
let carriedTask = null;     // task being moved; null when not carrying
let carryRotation = 0;      // 0/90/180/270 in degrees
let carryPos = { x: 0, y: 0, z: 0 };
const REACH = 7; // blocks

let composer;
let lastNetSend = 0;
let disconnectedNotice = false; // show "connection lost" once per outage, not per retry

// --- Constants ---
const GRAVITY = 25;
const JUMP_VEL = 9;
const MOVE_SPEED = 5.5;
const SPRINT_SPEED = 8.5;
const FLY_SPEED = 12;
const EYE_HEIGHT = 1.62;
const PW = 0.29; // player half-width

// Blocks the player walks through: effect cells (fire/electric/steam have no
// geometry at all) and liquids. Everything else is solid.
const PASSABLE = new Set([Block.AIR, Block.WATER, Block.LAVA, ...INVISIBLE_BLOCKS]);

// =====================================================
// INIT
// =====================================================
function init() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 8000);
  const canvas = document.getElementById('game');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  setupRenderer(renderer);

  setupSky(scene, { fogNear: 60, fogFar: 150 });
  composer = setupComposer(renderer, scene, camera, innerWidth, innerHeight);

  clock = new THREE.Clock();

  // World
  world = new World(scene);

  // Block highlight (black) + carry preview highlight (green)
  const hlGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.005, 1.005, 1.005));
  highlight = new THREE.LineSegments(hlGeo, new THREE.LineBasicMaterial({
    color: 0x000000, transparent: true, opacity: 0.45,
  }));
  highlight.visible = false;
  highlight.renderOrder = 2;
  scene.add(highlight);
  carryHighlight = new THREE.LineSegments(hlGeo.clone(), new THREE.LineBasicMaterial({
    color: 0x4ade80, transparent: true, opacity: 0.85, linewidth: 2, depthTest: false,
  }));
  carryHighlight.visible = false;
  carryHighlight.renderOrder = 3;
  scene.add(carryHighlight);

  // Task manager
  taskManager = new TaskManager(scene, world);

  // Demo mode (cinematic flythrough)
  demo = new Demo(camera, taskManager);

  // UI
  ui = new UI({
    onJoin: startGame,
    onTaskCreate: (n, d, s) => {
      network?.sendTaskCreate(n, d, s, getTaskSpawnPosition());
    },
    onTaskUpdate: (id, ch) => network?.sendTaskUpdate(id, ch),
    onTaskDelete: (id) => network?.sendTaskDelete(id),
    onChat: (msg) => network?.sendChat(msg),
  });

  setupControls(canvas);

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.resize(innerWidth, innerHeight);
  });

  animate();
}

// Pointer lock needs a user gesture; when the browser refuses (e.g. the
// welcome arrives long after the click) the returned promise rejects. That is
// expected — the next click on the canvas locks — so don't let it surface as
// an unhandled rejection.
function lockPointer() {
  try { document.getElementById('game').requestPointerLock()?.catch?.(() => {}); } catch { /* older browsers throw */ }
}

// =====================================================
// START GAME (after join)
// =====================================================
function startGame(name) {
  network = new Network({
    onWelcome(msg, reconnected) {
      // After a reconnect the welcome is a full resync: drop what we knew
      // about other players and tasks and rebuild from the server's state.
      for (const id of [...otherPlayers.keys()]) removeRemotePlayer(id, true);
      cancelCarry();
      ui.hideTaskDetail();
      for (const t of taskManager.getTasks()) taskManager.removeTask(t.id);

      for (const p of msg.players) addRemotePlayer(p);
      for (const t of msg.tasks) taskManager.addTask(t);
      ui.renderTaskList(taskManager.getTasks());
      if (msg.blockChanges && Object.keys(msg.blockChanges).length)
        world.applyBlockChanges(msg.blockChanges);
      ui.updatePlayerCount(otherPlayers.size + 1);

      disconnectedNotice = false;
      if (reconnected) {
        ui.addChatMessage('', 'Reconnected.', true);
        return;
      }
      ui.hideJoinScreen();
      // Spawn above terrain
      const sy = world.getHighestBlock(64, 64) + 2;
      pos.set(64, sy, 64);
      ui.addChatMessage('', 'Welcome to CraftPlan! Press T to manage tasks.', true);
      // If ?demo=1 in URL, arm the demo (waits for Space)
      if (new URLSearchParams(location.search).has('demo')) {
        demo.arm();
      } else {
        lockPointer();
      }
    },

    onPlayerJoin(p) {
      addRemotePlayer(p);
      ui.addChatMessage('', `${p.name} joined`, true);
      ui.updatePlayerCount(otherPlayers.size + 1);
    },

    onPlayerMove(msg) {
      const p = otherPlayers.get(msg.id);
      if (p) {
        p.targetPos.set(msg.position[0], msg.position[1], msg.position[2]);
        p.targetRotY = msg.rotation[0];
      }
    },

    onPlayerLeave(id) {
      removeRemotePlayer(id);
      ui.updatePlayerCount(otherPlayers.size + 1);
    },

    onChat(msg) { ui.addChatMessage(msg.name, msg.message); },

    onBlockUpdate(msg) { world.setBlock(msg.x, msg.y, msg.z, msg.block); },

    onTaskCreated(task) {
      taskManager.addTask(task);
      ui.renderTaskList(taskManager.getTasks());
      ui.addChatMessage('', `New task: "${task.name}" [${task.size}]`, true);
    },

    onTaskUpdated(task) {
      taskManager.updateTask(task);
      ui.renderTaskList(taskManager.getTasks());
      ui.updateTaskDetail(task);
    },

    onTaskDeleted(id) {
      taskManager.removeTask(id);
      ui.renderTaskList(taskManager.getTasks());
    },

    onDisconnect(willRetry) {
      if (!disconnectedNotice) {
        ui.addChatMessage('', willRetry ? 'Connection lost — reconnecting…' : 'Disconnected from server', true);
      }
      disconnectedNotice = true;
    },
    onWorldReset() { location.reload(); },
  });

  network.connect(name);
}

// =====================================================
// CONTROLS
// =====================================================
function setupControls(canvas) {
  canvas.addEventListener('click', () => {
    if (!ui.isInputFocused() && !ui.isTaskPanelOpen && !ui.isTaskDetailOpen) {
      lockPointer();
    }
  });

  document.addEventListener('pointerlockchange', () => {
    pointerLocked = document.pointerLockElement === canvas;
  });

  document.addEventListener('mousemove', (e) => {
    if (!pointerLocked) return;
    yaw -= e.movementX * 0.006;
    pitch -= e.movementY * 0.006;
    pitch = Math.max(-1.55, Math.min(1.55, pitch));
  });

  canvas.addEventListener('mousedown', (e) => {
    if (!pointerLocked) return;
    if (carriedTask) { if (e.button === 0) commitCarry(); return; }
    if (e.button === 0) breakBlock();
    if (e.button === 2) placeBlock();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (ui.isInputFocused()) return;

    // Demo controls
    if (demo && document.body.classList.contains('demo-mode')) {
      if (e.code === 'Space' && !demo.active) { e.preventDefault(); demo.start(); return; }
      if (e.code === 'Escape') { demo.stop(); lockPointer(); return; }
    }

    if (e.code === 'KeyT' && !ui.isChatActive) {
      e.preventDefault();
      const open = ui.toggleTaskPanel();
      if (open) document.exitPointerLock();
    }
    if (e.code === 'Enter' && !ui.isChatActive && !ui.isTaskPanelOpen) {
      e.preventDefault();
      ui.activateChat();
      document.exitPointerLock();
    }
    if (e.code === 'KeyF' && !ui.isChatActive && !ui.isTaskPanelOpen) {
      flying = !flying;
      velY = 0;
      ui.addChatMessage('', flying ? 'Fly mode ON' : 'Fly mode OFF', true);
    }
    if (e.code === 'KeyE') {
      if (ui.isTaskDetailOpen) {
        ui.hideTaskDetail();
        lockPointer();
      } else if (pointerLocked && targetTask) {
        ui.showTaskDetail(targetTask);
        document.exitPointerLock();
      }
    }
    // Pick up / drop a task with G
    if (e.code === 'KeyG' && pointerLocked) {
      if (carriedTask) {
        cancelCarry();
      } else if (targetTask) {
        beginCarry(targetTask);
      }
    }
    // Rotate while carrying
    if (e.code === 'KeyR' && carriedTask) {
      carryRotation = (carryRotation + 90) % 360;
    }
    if (e.code === 'Escape') {
      if (carriedTask) {
        cancelCarry();
      } else if (ui.isTaskDetailOpen) {
        ui.hideTaskDetail();
        lockPointer();
      } else if (ui.isTaskPanelOpen) {
        ui.toggleTaskPanel();
        lockPointer();
      }
    }
    const num = parseInt(e.key);
    if (num >= 1 && num <= 9) ui.handleNumberKey(num);
  });

  document.addEventListener('keyup', (e) => { keys[e.code] = false; });
  // Alt-tabbing (or opening a panel) mid-keypress swallows the keyup and the
  // player kept walking forever. Release everything when focus goes away.
  const releaseKeys = () => { for (const k in keys) keys[k] = false; };
  window.addEventListener('blur', releaseKeys);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseKeys(); });

  canvas.addEventListener('wheel', (e) => {
    if (pointerLocked) ui.handleScroll(e.deltaY);
  });
}

// =====================================================
// PHYSICS
// =====================================================
function canStandAt(x, y, z) {
  for (let bx = Math.floor(x - PW); bx <= Math.floor(x + PW); bx++) {
    for (let bz = Math.floor(z - PW); bz <= Math.floor(z + PW); bz++) {
      for (let by = Math.floor(y); by <= Math.floor(y + 1.79); by++) {
        if (!PASSABLE.has(world.getBlock(bx, by, bz))) return false;
      }
    }
  }
  return true;
}

function updatePhysics(dt) {
  if (!network) return;
  dt = Math.min(dt, 0.05);
  const inputOk = !ui.isInputFocused();

  if (flying) {
    // --- Fly mode: no gravity, no collision ---
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3();
    if (inputOk) {
      if (keys['KeyW']) move.add(fwd);
      if (keys['KeyS']) move.sub(fwd);
      if (keys['KeyD']) move.add(right);
      if (keys['KeyA']) move.sub(right);
      if (keys['Space']) move.y += 1;
      if (keys['ShiftLeft'] || keys['ShiftRight']) move.y -= 1;
    }
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(FLY_SPEED * dt);
      pos.add(move);
    }
    velY = 0;
  } else {
    // --- Normal mode: gravity + collision ---
    velY -= GRAVITY * dt;
    velY = Math.max(velY, -35);
    const newY = pos.y + velY * dt;

    if (canStandAt(pos.x, newY, pos.z)) {
      pos.y = newY;
      onGround = false;
    } else {
      if (velY <= 0) {
        let gy = Math.floor(pos.y);
        while (gy > 0 && canStandAt(pos.x, gy - 1, pos.z)) gy--;
        pos.y = gy;
        onGround = true;
      }
      velY = 0;
    }

    if (keys['Space'] && onGround && inputOk) {
      velY = JUMP_VEL;
      onGround = false;
    }

    if (inputOk) {
      const sprint = keys['ShiftLeft'] || keys['ShiftRight'];
      const speed = sprint ? SPRINT_SPEED : MOVE_SPEED;
      const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const move = new THREE.Vector3();
      if (keys['KeyW']) move.add(fwd);
      if (keys['KeyS']) move.sub(fwd);
      if (keys['KeyD']) move.add(right);
      if (keys['KeyA']) move.sub(right);
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed * dt);
        if (canStandAt(pos.x + move.x, pos.y, pos.z)) pos.x += move.x;
        if (canStandAt(pos.x, pos.y, pos.z + move.z)) pos.z += move.z;
      }
    }
  }

  // World bounds & void respawn
  pos.x = Math.max(0.5, Math.min(WORLD_SIZE - 0.5, pos.x));
  pos.z = Math.max(0.5, Math.min(WORLD_SIZE - 0.5, pos.z));
  pos.y = Math.max(-10, Math.min(WORLD_HEIGHT + 20, pos.y));
  if (pos.y <= -10) { pos.y = world.getHighestBlock(64, 64) + 2; velY = 0; }
}

// =====================================================
// BLOCK INTERACTION
// =====================================================
function getTaskSpawnPosition() {
  const fx = Math.max(1, Math.min(WORLD_SIZE - 2, Math.floor(pos.x - Math.sin(yaw) * 6)));
  const fz = Math.max(1, Math.min(WORLD_SIZE - 2, Math.floor(pos.z - Math.cos(yaw) * 6)));
  return { x: fx, y: world.getHighestBlock(fx, fz) + 1, z: fz };
}

// --- Carry (move + rotate) tasks ---
function beginCarry(task) {
  carriedTask = task;
  carryRotation = task.rotation || 0;
  // Hide the original rendering
  if (task.container) task.container.visible = false;
  ui.addChatMessage('', 'Carrying task. LMB drop · R rotate · G/Esc cancel', true);
}

function cancelCarry() {
  if (carriedTask?.container) carriedTask.container.visible = true;
  carriedTask = null;
  carryHighlight.visible = false;
}

function commitCarry() {
  if (!carriedTask) return;
  network?.sendTaskMove(carriedTask.id, carryPos, carryRotation);
  // The task_updated broadcast will replace the task; meanwhile keep the ghost up.
  carriedTask = null;
  carryHighlight.visible = false;
}

// Compute extents for a structure with rotation applied (for ghost preview)
function computeRotatedExtents(task, rot) {
  if (task.structure?.length) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, maxY = 0;
    for (const raw of task.structure) {
      const b = applyRotation(raw, rot);
      if (b.x < minX) minX = b.x;
      if (b.x > maxX) maxX = b.x;
      if (b.z < minZ) minZ = b.z;
      if (b.z > maxZ) maxZ = b.z;
      if (b.y > maxY) maxY = b.y;
    }
    return {
      minX, maxX: maxX + 1, minZ, maxZ: maxZ + 1,
      cx: (minX + maxX + 1) / 2, cz: (minZ + maxZ + 1) / 2,
      height: maxY + 1,
    };
  }
  // Fallback: default tower (rotation-symmetric)
  const d = TASK_SIZES[task.size] || TASK_SIZES.M;
  return { minX: 0, maxX: d.w, minZ: 0, maxZ: d.w, cx: d.w / 2, cz: d.w / 2, height: d.h };
}

// Manual AABB ray test for task structures (InstancedMesh raycasting is unreliable)
const _ray = new THREE.Ray();
const _hitPt = new THREE.Vector3();
const _box = new THREE.Box3();

function findTargetedTask(origin, dir) {
  _ray.set(origin, dir);
  let best = null;
  let bestDist = 20;
  for (const task of taskManager.getTasks()) {
    let minX, maxX, minZ, maxZ, height;
    if (task.extents) {
      minX = task.extents.minX; maxX = task.extents.maxX;
      minZ = task.extents.minZ; maxZ = task.extents.maxZ;
      height = task.extents.height;
    } else {
      const d = TASK_SIZES[task.size] || TASK_SIZES.M;
      minX = 0; maxX = d.w; minZ = 0; maxZ = d.w; height = d.h;
    }
    _box.min.set(task.position.x + minX, task.baseY, task.position.z + minZ);
    _box.max.set(task.position.x + maxX, task.baseY + height, task.position.z + maxZ);
    if (_ray.intersectBox(_box, _hitPt)) {
      const dist = _hitPt.distanceTo(origin);
      if (dist < bestDist) { bestDist = dist; best = { task, dist }; }
    }
  }
  return best;
}

// Voxel DDA (Amanatides & Woo): walk the grid cells the view ray crosses and
// return the first non-air one. Replaces a per-frame THREE raycast against
// every chunk mesh — exact, allocation-free, and it also finds blocks that
// have no mesh (fire / electric / steam), which used to be unremovable.
// Returns { hit: [x,y,z], place: [x,y,z], dist } or null.
function raycastVoxel(origin, dir, maxDist) {
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x), stepY = Math.sign(dir.y), stepZ = Math.sign(dir.z);
  const tDeltaX = stepX ? Math.abs(1 / dir.x) : Infinity;
  const tDeltaY = stepY ? Math.abs(1 / dir.y) : Infinity;
  const tDeltaZ = stepZ ? Math.abs(1 / dir.z) : Infinity;
  const frac = (v, step) => (step > 0 ? 1 - (v - Math.floor(v)) : v - Math.floor(v));
  let tMaxX = stepX ? frac(origin.x, stepX) * tDeltaX : Infinity;
  let tMaxY = stepY ? frac(origin.y, stepY) * tDeltaY : Infinity;
  let tMaxZ = stepZ ? frac(origin.z, stepZ) * tDeltaZ : Infinity;
  let px = x, py = y, pz = z, t = 0;
  // The cell the eye is in is never a target (you can't aim at a block from inside it).
  for (let i = 0; i < 64; i++) {
    px = x; py = y; pz = z;
    if (tMaxX <= tMaxY && tMaxX <= tMaxZ) { x += stepX; t = tMaxX; tMaxX += tDeltaX; }
    else if (tMaxY <= tMaxZ)              { y += stepY; t = tMaxY; tMaxY += tDeltaY; }
    else                                  { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; }
    if (t > maxDist) return null;
    if (world.getBlock(x, y, z) !== Block.AIR) return { hit: [x, y, z], place: [px, py, pz], dist: t };
  }
  return null;
}

function updateTarget() {
  if (!pointerLocked) { highlight.visible = false; carryHighlight.visible = false; target = null; targetTask = null; return; }

  // Single ray from current player state (camera lags one frame behind)
  const origin = new THREE.Vector3(pos.x, pos.y + EYE_HEIGHT, pos.z);
  const dir = new THREE.Vector3(
    -Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch)
  ).normalize();

  // Carrying mode: project drop position 6 blocks ahead, show ghost outline
  if (carriedTask) {
    highlight.visible = false;
    targetTask = null;
    target = null;
    const fx = Math.max(1, Math.min(WORLD_SIZE - 2, Math.floor(pos.x - Math.sin(yaw) * 6)));
    const fz = Math.max(1, Math.min(WORLD_SIZE - 2, Math.floor(pos.z - Math.cos(yaw) * 6)));
    carryPos = { x: fx, y: world.getHighestBlock(fx, fz) + 1, z: fz };
    const ext = computeRotatedExtents(carriedTask, carryRotation);
    const w = ext.maxX - ext.minX, depth = ext.maxZ - ext.minZ;
    carryHighlight.position.set(
      carryPos.x + ext.cx,
      carryPos.y + ext.height / 2,
      carryPos.z + ext.cz,
    );
    carryHighlight.scale.set(w + 0.1, ext.height + 0.1, depth + 0.1);
    carryHighlight.visible = true;
    return;
  }

  carryHighlight.visible = false;

  const taskResult = findTargetedTask(origin, dir);
  const blockHit = raycastVoxel(origin, dir, REACH);
  const chunkDist = blockHit?.dist ?? Infinity;
  const taskDist = taskResult?.dist ?? Infinity;

  if (taskResult && taskDist <= chunkDist) {
    // Aiming at a task structure - highlight the whole thing
    const t = taskResult.task;
    let cx, cz, w, depth, height;
    if (t.extents) {
      cx = t.extents.cx; cz = t.extents.cz;
      w = t.extents.maxX - t.extents.minX;
      depth = t.extents.maxZ - t.extents.minZ;
      height = t.extents.height;
    } else {
      const d = TASK_SIZES[t.size] || TASK_SIZES.M;
      cx = d.w / 2; cz = d.w / 2; w = d.w; depth = d.w; height = d.h;
    }
    highlight.position.set(t.position.x + cx, t.baseY + height / 2, t.position.z + cz);
    highlight.scale.set(w + 0.1, height + 0.1, depth + 0.1);
    highlight.visible = true;
    targetTask = t;
    target = null;
  } else if (blockHit) {
    // Aiming at a world block
    highlight.scale.set(1, 1, 1);
    const { hit, place } = blockHit;
    highlight.position.set(hit[0] + 0.5, hit[1] + 0.5, hit[2] + 0.5);
    highlight.visible = true;
    targetTask = null;
    target = { hit, place };
  } else {
    highlight.visible = false;
    target = null;
    targetTask = null;
  }
}

function breakBlock() {
  if (targetTask) { ui.showTaskDetail(targetTask); document.exitPointerLock(); return; }
  if (!target) return;
  const [x, y, z] = target.hit;
  const block = world.getBlock(x, y, z);
  if (block === Block.BEDROCK) return;
  world.setBlock(x, y, z, Block.AIR);
  network?.sendBlockBreak(x, y, z);
}

function placeBlock() {
  if (!target) return;
  const [x, y, z] = target.place;
  if (y < 0 || y >= WORLD_HEIGHT) return;

  // Don't place inside self
  if (x >= Math.floor(pos.x - PW) && x <= Math.floor(pos.x + PW) &&
      z >= Math.floor(pos.z - PW) && z <= Math.floor(pos.z + PW) &&
      y >= Math.floor(pos.y) && y <= Math.floor(pos.y + 1.8)) return;

  const bt = ui.selectedBlock;
  world.setBlock(x, y, z, bt);
  network?.sendBlockPlace(x, y, z, bt);
}

// =====================================================
// REMOTE PLAYERS
// =====================================================
function addRemotePlayer(data) {
  if (otherPlayers.has(data.id)) removeRemotePlayer(data.id, true);
  const group = new THREE.Group();
  const col = new THREE.Color(data.color);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 1.2, 0.35),
    new THREE.MeshLambertMaterial({ color: col })
  );
  body.position.y = 0.6;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.42),
    new THREE.MeshLambertMaterial({ color: 0xffcc88 })
  );
  head.position.y = 1.42;
  group.add(head);

  const tag = makeNameSprite(data.name);
  tag.position.y = 2.0;
  group.add(tag);

  group.position.set(...data.position);
  scene.add(group);

  otherPlayers.set(data.id, {
    mesh: group,
    targetPos: new THREE.Vector3(...data.position),
    targetRotY: data.rotation?.[0] || 0,
    name: data.name,
  });
}

function removeRemotePlayer(id, silent = false) {
  const p = otherPlayers.get(id);
  if (!p) return;
  scene.remove(p.mesh);
  p.mesh.traverse(c => {
    if (c.geometry) c.geometry.dispose();
    if (c.material) { c.material.map?.dispose(); c.material.dispose(); }
  });
  if (!silent) ui.addChatMessage('', `${p.name} left`, true);
  otherPlayers.delete(id);
}

function makeNameSprite(name) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.roundRect(0, 0, 256, 64, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 128, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const s = new THREE.Sprite(mat);
  s.scale.set(2.5, 0.625, 1);
  s.renderOrder = 1;
  return s;
}

function updateRemotePlayers(dt) {
  for (const [, p] of otherPlayers) {
    p.mesh.position.lerp(p.targetPos, Math.min(1, dt * 10));
    p.mesh.children[0].rotation.y = -p.targetRotY;
  }
}

// =====================================================
// GAME LOOP
// =====================================================
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  if (!demo?.active) {
    updatePhysics(dt);
    updateTarget();
  }
  updateRemotePlayers(dt);

  // Demo drives the camera if active; otherwise normal player camera
  const demoDriving = demo?.update(dt);
  if (!demoDriving) {
    camera.position.set(pos.x, pos.y + EYE_HEIGHT, pos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(pitch, yaw, 0);
  }

  // Network sync @ 10 Hz
  const now = performance.now();
  if (network && now - lastNetSend > 100) {
    lastNetSend = now;
    network.sendMove([pos.x, pos.y, pos.z], [yaw, pitch]);
  }

  ui.updateCoords(pos.x, pos.y, pos.z, flying);
  composer.render();
}

// =====================================================
const params = new URLSearchParams(location.search);
// On static hosts (github.io, netlify, …) there's no WebSocket server, so
// default to the explore mode instead of the live join screen which would
// hang on a failed connection. Pass ?live=1 to force the multiplayer flow.
const isLocal = ['localhost', '127.0.0.1', '0.0.0.0'].includes(location.hostname)
             || location.protocol === 'file:';
if (params.has('record')) {
  const { startRecorder } = await import('./recorder.js');
  // Surface setup failures (e.g. a missing plan file) to the headless driver,
  // which otherwise just waits out its ready-timeout.
  Promise.resolve(startRecorder()).catch((e) => {
    window.__demoError = String(e?.stack || e);
    throw e;
  });
} else if (params.has('explore') || (!params.has('live') && !isLocal)) {
  const { startExplore } = await import('./explore.js');
  startExplore();
} else {
  init();
}
