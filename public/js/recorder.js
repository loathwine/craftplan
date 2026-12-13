// Headless recording mode. Activated by ?record=1.
//
// Reads the manuscript (public/js/manuscript.mjs), fetches every referenced
// plan from public/data/plans/, and compiles them into a global timeline.
// The page exposes:
//   window.__demoReady   -- true once world + plans are loaded
//   window.__demoFrame(t) -- update world/avatars/camera/overlays for time t
//   window.__demoState   -- { width, height, duration, fps }
//
// The page never reads a wall clock; the recorder is the clock.
import * as THREE from 'three';
import { World } from './World.js';
import { TaskManager } from './TaskManager.js';
import { MANUSCRIPT as FULL_MANUSCRIPT } from './manuscript.mjs';
import { terrainHeight } from './terrain.js';

// Turn a slug like "dragon-attacking" into "a leaping dragon" for the
// on-screen "@Claude build ..." overlay. Caller can override via the
// ?promptText URL param.
function prettifySlug(slug) {
  const overrides = {
    'dragon-attacking':  'a leaping dragon',
    'dragon-tower':      'a dragon coiled around a tower',
    'dragons-fighting':  'two dragons in combat',
    'hogwarts':          'Hogwarts castle',
    'hogwarts-big':      'a massive Hogwarts castle',
    'naruto-kurama':     'the Nine-Tailed Fox',
    'eiffel-tower':      'the Eiffel Tower',
    'pyramid':           'the Great Pyramid of Giza',
    'stonehenge':        'Stonehenge',
    'colosseum':         'the Roman Colosseum',
    'volcano':           'an erupting volcano',
    'octopus':           'a giant octopus',
    'pirate-ship':       'a pirate ship',
    'glass-pagoda':      'a Japanese pagoda',
    'rocinante':         'a sci-fi spaceship',
    'knight-statue':     'a knight statue',
  };
  return overrides[slug] || slug.replace(/-/g, ' ');
}

// Synthetic single-build manuscript for shorts iteration. Skips the full
// movie and just orbits a camera around one cached plan placed at world
// centre. Driven by URL params:
//   ?single=<slug>   build slug
//   ?dur=<seconds>   shot length (default 10)
//   ?chunks=<n>      world size in chunks (default 6 → 96×96)
//   ?orbitR=<units>  orbit radius (default 50)
//   ?orbitH=<units>  camera height above centre (default 14)
//   ?camY=<units>    centre Y the camera looks at (default 12)
function buildSyntheticManuscript(slug, params) {
  const W = parseInt(params.get('w')) || 1080;
  const H = parseInt(params.get('h')) || 1920;
  // Default 10s: the channel's breakout (Stonehenge, 8s) showed that
  // shorter clips loop more and score far higher on retention. The 18-22s
  // full-rotation experiment looked nice but the data favours short.
  // `parseFloat(x) || default` would turn an explicit 0 (static camera,
  // camY=0, ...) back into the default, so only fall back on absent/garbage.
  const num = (key, dflt) => { const v = parseFloat(params.get(key)); return Number.isFinite(v) ? v : dflt; };
  const dur     = parseFloat(params.get('dur'))    || 10;
  // Full-size world by default so natural terrain forms a backdrop on
  // every side as the camera orbits the build. Down to 6-8 chunks for
  // fast smoke iteration when you don't care about the horizon.
  const chunks  = parseInt(params.get('chunks'))   || 16;
  const orbitR  = parseFloat(params.get('orbitR')) || 50;
  const orbitH  = num('orbitH', 14);
  const camY    = num('camY', 12);
  // sweep × 2π = orbit travel. 0.35 ≈ a 126° pan. We deliberately do NOT
  // do a full revolution by default: figural builds (Moai, dragons,
  // Pikachu) face one direction and their backs are boring. A slow pan
  // centred on the front face keeps the interesting side on screen the
  // whole time. Bump sweep toward 1.0 for builds that look good all-round.
  const sweep   = num('sweep', 0.35);
  // Angle (degrees) the camera sweep is centred on. Empirically, builds
  // the LLM is told to "face toward the viewer" end up facing the −Z
  // side (camera angle −90°), not +Z — confirmed on the Moai. Default to
  // −90 so figural builds show their front. Override per-build with
  // --faceAngleDeg if a particular build faces elsewhere.
  const faceAngleDeg = params.get('faceAngleDeg') != null ? parseFloat(params.get('faceAngleDeg')) : -90;
  const faceAngle = faceAngleDeg * Math.PI / 180;

  const cxParam = parseInt(params.get('cx'));
  const czParam = parseInt(params.get('cz'));
  const cx = Number.isFinite(cxParam) ? cxParam : Math.floor((chunks * 16) / 2);
  const cz = Number.isFinite(czParam) ? czParam : Math.floor((chunks * 16) / 2);
  const groundY = terrainHeight(cx, cz) + 1;

  // Build-order knob:
  //   bottom-up | structural | outline-first | painterly | sparse-then-dense
  //   bfs-corner | dfs-corner
  const order = params.get('order') || 'structural';
  // What fraction of the shot is build-animation? Rest is the multi-angle
  // reveal sequence over the finished build. Reveal gets the bigger share
  // so the always-moving camera has time to glide smoothly between 4
  // positions without feeling rushed.
  const buildFrac = Math.min(1, Math.max(0.01, num('buildFrac', 0.5)));
  const buildSpan = dur * buildFrac;

  const weather = params.get('weather') || 'clear';
  // Camera path mode: 'orbit' = single smooth sweep around the build
  // (default; user feedback preferred this), 'multi' = keyframed reveal
  // angles after the build finishes (more cinematic but jumpier).
  const camMode = params.get('cam') || 'orbit';
  const camStyle = params.get('camStyle') || 'wide';
  // 'cine' = hard cuts between several always-moving shots (wide, close-up,
  // low hero, high, pull-back) framed from the build's bounding box.
  // ?camVariant=0..3 picks a different shot list so consecutive clips of the
  // same subject don't repeat the same moves.
  const camVariant = Math.max(0, parseInt(params.get('camVariant')) || 0);
  // Builder avatar: ?bot=<name tag> and ?botColor=<rrggbb shirt colour>.
  const botName = params.get('bot') || 'Claude';
  const botColor = /^[0-9a-f]{6}$/i.test(params.get('botColor') || '') ? parseInt(params.get('botColor'), 16) : null;
  // On-screen prompt overlay matching the full-manuscript style ("@Claude
  // build <thing>"). Set ?promptText=... or it falls back to the slug.
  const promptText = params.get('promptText') || prettifySlug(slug);

  return {
    fps: 30, width: W, height: H, chunks, weather,
    avatars: botColor != null ? { [botName]: { bodyColor: botColor } } : {},
    setup: [
      { type: 'clearAboveGround',
        min: [cx - 40, cz - 40], max: [cx + 40, cz + 40], topY: 90 },
      // The cut camera comes in low and pulls far back, so trees have to go
      // from a much wider area or they fill the lens.
      ...(camMode === 'cine' ? [{ type: 'clearAboveGround',
        min: [cx - 90, cz - 90], max: [cx + 90, cz + 90], above: 16 }] : []),
    ],
    shots: [{
      id: 'single-' + slug,
      duration: dur,
      // ?hideBot=1: no builder avatar at all (finished-build beauty shots).
      hideBot: params.get('hideBot') === '1',
      // YouTube-thumbnail-style title baked into the render: "I asked an
      // AI to build" (white) above "{noun}." (yellow). Old Shorts had this
      // and YouTube auto-picked it as the thumbnail; user had to hand-
      // craft one for the new format without it.
      // ?promptText=none suppresses the card entirely — used when the clip
      // is a quadrant in a composed grid and the label is drawn by ffmpeg.
      cardTitle: promptText === 'none' ? null : {
        line1: 'I asked an AI to build',
        line2: promptText.endsWith('.') ? promptText : `${promptText}.`,
        t0: 0.3,
        t1: dur - 0.4,
        fadeIn: 0.4,
        fadeOut: 0.6,
      },
      camera: camMode === 'cine'
        ? { type: 'cine', groundY, faceAngle, variant: camVariant }
        : camMode === 'orbit'
        ? {
            type: 'orbit',
            center: [cx, groundY + camY, cz],
            radius: orbitR, height: orbitH,
            startAngle: faceAngle - sweep * Math.PI,
            endAngle:   faceAngle + sweep * Math.PI,
            linear: true,   // constant angular velocity, no ease
          }
        : buildMultiAngleCamera({
            center: [cx, groundY + camY, cz],
            radius: orbitR, height: orbitH,
            sweep, buildSpan, duration: dur, camStyle,
          }),
      build: {
        plan: slug,
        origin: [cx, groundY, cz],
        startT: 0,
        endT: buildSpan,
        order,
        bot: botName,
        // Close-up shots need the builder near its block, not 25 cells out.
        botRadius: camMode === 'cine' ? 9 : orbitR * 0.5,
        botHeight: camMode === 'cine' ? 3 : orbitH,
        // A life-size builder is a few pixels tall next to a 40-block build.
        botScale: camMode === 'cine' ? num('botScale', 2.5) : 1,
      },
    }],
    audioMarkers: [],
  };
}

// Construct a keyframes camera that orbits during the build phase, then
// cycles through several distinct viewing angles so a finished build is
// seen from multiple perspectives — not just one orbit pass.
//
// camStyle:
//   'wide'    (default) — front close → side → high pull-back
//   'low-up'             — ground-up looking up at the build (good for
//                          tall/leaping subjects)
//   'overhead'           — sweep from low side to high overhead
function buildMultiAngleCamera({ center, radius, height, sweep, buildSpan, duration, camStyle = 'wide' }) {
  const [cx, cy, cz] = center;
  const R = radius;
  const H = height;
  const ang = (a) => [cx + R * Math.cos(a), cy + H, cz + R * Math.sin(a)];

  // Build phase: smooth orbit covering 2×sweep radians.
  const orbitStart = -sweep * Math.PI;
  const orbitEnd   =  sweep * Math.PI;

  const revealStart = buildSpan;
  const revealSpan  = Math.max(0.01, duration - buildSpan);

  // Look offsets per style: lookOffset is added to `center`. For low-up
  // shots we want the look to aim at the dragon's FACE (high Y), not just
  // generally upward. H is roughly the build's mid-height so H*1.4 is the
  // top of the build.
  const STYLES = {
    wide: [
      { pos: [cx + R * 0.35, cy + H * 0.25, cz + R * 0.95], lookOffset: [0, 0, 0] },
      { pos: [cx + R * 1.0,  cy + H * 0.8,  cz - R * 0.2],  lookOffset: [0, 0, 0] },
      { pos: [cx - R * 1.05, cy + H * 1.0,  cz + R * 0.55], lookOffset: [0, 0, 0] },
      { pos: [cx + R * 0.3,  cy + H * 1.5,  cz - R * 1.05], lookOffset: [0, 0, 0] },
    ],
    'low-up': [
      // Ground-front: low, far enough back that the full build fits in
      // frame with an upward tilt. Look at face level — orbit camera height
      // (H above centre) is roughly where the build top is for our caches,
      // so lookOffsetY=H aims AT the face not above it.
      { pos: [cx + R * 0.10, cy - 3,        cz + R * 1.4], lookOffset: [0, H * 1.0, 0] },
      // Ground-side: low, off to the side, similar distance.
      { pos: [cx + R * 1.4,  cy - 1,        cz + R * 0.3], lookOffset: [0, H * 0.8, 0] },
      // Rising behind: rear-and-up, look at upper torso.
      { pos: [cx - R * 0.6,  cy + H * 0.4,  cz + R * 1.1], lookOffset: [0, H * 0.5, 0] },
      // High wide pull-back, look back at the build from above.
      { pos: [cx - R * 1.5,  cy + H * 1.2,  cz - R * 0.4], lookOffset: [0, H * 0.1, 0] },
    ],
    overhead: [
      { pos: [cx + R * 0.9,  cy + H * 0.5,  cz + R * 0.3],  lookOffset: [0, 0, 0] },
      { pos: [cx - R * 0.4,  cy + H * 1.4,  cz - R * 0.6],  lookOffset: [0, 0, 0] },
      { pos: [cx,            cy + H * 2.5,  cz],            lookOffset: [0, -H, 0] },
    ],
  };
  const reveals = STYLES[camStyle] || STYLES.wide;
  // No more "hold" pairs — single keyframe per angle and linear (not eased)
  // interpolation between them. The camera glides continuously through
  // every angle instead of jump-and-stop. User feedback: "I want a slow
  // always-moving camera, not jumping fast".
  const slot = revealSpan / Math.max(1, reveals.length - 1);
  const keys = [
    { t: 0,             pos: ang(orbitStart),               look: center, ease: false },
    { t: buildSpan*0.5, pos: ang((orbitStart+orbitEnd)/2),  look: center, ease: false },
    { t: buildSpan,     pos: ang(orbitEnd),                 look: center, ease: false },
  ];
  for (let i = 0; i < reveals.length; i++) {
    const r = reveals[i];
    const look = [
      center[0] + r.lookOffset[0],
      center[1] + r.lookOffset[1],
      center[2] + r.lookOffset[2],
    ];
    const t = revealStart + slot * i;
    keys.push({ t, pos: r.pos, look, ease: false });
  }
  return { type: 'keyframes', keys };
}
import { makeAvatar, setExpression, setTagVisible } from './avatar.js';
import { setupSky, setupRenderer } from './sky.js';
import { setupComposer } from './composer.js';
import { reorderPlan } from './buildOrder.js';
import { setupWeather } from './weather.js';

const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpVec = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp01 = (t) => Math.max(0, Math.min(1, t));

// ---------------------------------------------------------------------------
// Camera path: each shot's camera spec → function(localT) -> { pos, look }
// ---------------------------------------------------------------------------
function makeCameraPath(spec, duration) {
  switch (spec.type) {
    case 'orbit': {
      const { center, radius, height, startAngle, endAngle, linear } = spec;
      return (t) => {
        const raw = duration > 0 ? clamp01(t / duration) : 0;
        const f = linear ? raw : ease(raw);
        const a = startAngle + (endAngle - startAngle) * f;
        return {
          pos: [center[0] + radius * Math.cos(a), center[1] + height, center[2] + radius * Math.sin(a)],
          look: center,
        };
      };
    }
    case 'dolly': {
      const { from, to, lookFrom, lookTo } = spec;
      const look0 = lookFrom, look1 = lookTo || lookFrom;
      return (t) => {
        const f = duration > 0 ? ease(clamp01(t / duration)) : 0;
        return { pos: lerpVec(from, to, f), look: lerpVec(look0, look1, f) };
      };
    }
    case 'still':
      return () => ({ pos: spec.pos, look: spec.look });
    case 'keyframes': {
      // spec.keys: [{ t, pos, look, ease? }, ...]
      // Linearly interpolate (with optional per-segment ease) between keys.
      const keys = spec.keys;
      return (t) => {
        if (t <= keys[0].t) return { pos: keys[0].pos, look: keys[0].look };
        for (let i = 0; i < keys.length - 1; i++) {
          const a = keys[i], b = keys[i + 1];
          if (t <= b.t) {
            const span = Math.max(0.001, b.t - a.t);
            const local = (t - a.t) / span;
            const f = b.ease === false ? local : ease(local);
            return { pos: lerpVec(a.pos, b.pos, f), look: lerpVec(a.look, b.look, f) };
          }
        }
        const last = keys[keys.length - 1];
        return { pos: last.pos, look: last.look };
      };
    }
    case 'cine':
      throw new Error('cine camera needs the build bounds: use makeCineCamera()');
    default:
      throw new Error(`Unknown camera type: ${spec.type}`);
  }
}

// Cinematic cut camera. Each shot is a short move that never stops:
//   a  [from,to] degrees around the build, 0 = its front face
//   r  [from,to] distance, in units of D (the distance at which the whole
//      build just fits a 9:16 frame)
//   y  [from,to] camera height, in build heights above the ground
//   l  [from,to] look-at height, in build heights
//   w  relative duration
// Three slow moves per clip (four felt hectic, user feedback 2026-12-13). The
// first plays while the build goes up, so it stays wide; every list ends on
// the front face.
const CINE_SHOTS = [
  [ { w: 2.4, a: [-40, -20], r: [1.0, 0.95],  y: [0.55, 0.6],  l: [0.42, 0.45] },
    { w: 2.2, a: [25, 10],   r: [0.55, 0.5],  y: [0.72, 0.78], l: [0.72, 0.76] },
    { w: 2.4, a: [10, -5],   r: [0.8, 1.0],   y: [0.5, 0.62],  l: [0.5, 0.5] } ],
  [ { w: 2.4, a: [45, 25],   r: [1.05, 1.0],  y: [1.3, 1.1],   l: [0.35, 0.4] },
    { w: 2.2, a: [-35, -18], r: [0.9, 0.85],  y: [0.15, 0.2],  l: [0.5, 0.55] },
    { w: 2.4, a: [-15, 0],   r: [1.0, 0.85],  y: [0.4, 0.55],  l: [0.48, 0.52] } ],
  [ { w: 2.4, a: [-15, 5],   r: [1.05, 1.0],  y: [0.3, 0.34],  l: [0.45, 0.48] },
    { w: 2.2, a: [45, 28],   r: [0.6, 0.55],  y: [0.8, 0.72],  l: [0.66, 0.7] },
    { w: 2.4, a: [-20, -5],  r: [0.8, 0.98],  y: [0.3, 0.45],  l: [0.52, 0.5] } ],
  [ { w: 2.4, a: [40, 58],   r: [1.1, 1.0],   y: [0.8, 0.65],  l: [0.4, 0.45] },
    { w: 2.2, a: [-45, -28], r: [0.52, 0.5],  y: [0.52, 0.58], l: [0.62, 0.68] },
    { w: 2.4, a: [20, 5],    r: [0.9, 1.0],   y: [1.1, 0.85],  l: [0.42, 0.5] } ],
];

// bounds: { cx, cz, halfW, height } of the finished build.
function makeCineCamera(spec, bounds, duration) {
  const shots = CINE_SHOTS[spec.variant % CINE_SHOTS.length];
  const g = spec.groundY;
  const Hb = Math.max(8, bounds.height);
  // 70° vertical FOV on a 9:16 frame is ~43° horizontal.
  const D = Math.max(bounds.halfW / Math.tan(21.5 * Math.PI / 180), (Hb / 2) / Math.tan(35 * Math.PI / 180)) + 3;
  const totalW = shots.reduce((n, s) => n + s.w, 0);
  let t0 = 0;
  const segs = shots.map((s) => { const seg = { ...s, t0, t1: t0 + duration * s.w / totalW }; t0 = seg.t1; return seg; });
  return (t) => {
    const seg = segs.find((s) => t < s.t1) || segs[segs.length - 1];
    const f = clamp01((t - seg.t0) / Math.max(0.001, seg.t1 - seg.t0));
    const a = spec.faceAngle + lerp(seg.a[0], seg.a[1], f) * Math.PI / 180;
    const r = lerp(seg.r[0], seg.r[1], f) * D;
    const x = bounds.cx + r * Math.cos(a), z = bounds.cz + r * Math.sin(a);
    // Never dip into a hillside.
    const y = Math.max(g + lerp(seg.y[0], seg.y[1], f) * Hb, terrainHeight(Math.round(x), Math.round(z)) + 3);
    return { pos: [x, y, z], look: [bounds.cx, g + lerp(seg.l[0], seg.l[1], f) * Hb, bounds.cz] };
  };
}

function buildBounds(events, fallback) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y1 = -Infinity, n = 0;
  for (const e of events) {
    if (!e.block) continue;
    n++;
    if (e.x < x0) x0 = e.x; if (e.x > x1) x1 = e.x;
    if (e.z < z0) z0 = e.z; if (e.z > z1) z1 = e.z;
    if (e.y > y1) y1 = e.y;
  }
  if (!n) return fallback;
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, halfW: Math.max(x1 - x0, z1 - z0) / 2 + 1, height: y1 - fallback.groundY + 1 };
}

// ---------------------------------------------------------------------------
// Overlays (DOM): prompt card (top), dialog/subtitle (bottom), title (center)
// ---------------------------------------------------------------------------
function ensureOverlays() {
  let prompt = document.getElementById('demo-rec-prompt');
  if (!prompt) {
    prompt = document.createElement('div');
    prompt.id = 'demo-rec-prompt';
    Object.assign(prompt.style, {
      position: 'fixed', left: '50%', top: '40px', transform: 'translateX(-50%)',
      padding: '14px 28px', borderRadius: '12px', background: 'rgba(0,0,0,0.6)',
      color: '#fff', fontFamily: 'system-ui, sans-serif', fontSize: '28px',
      fontWeight: 600, letterSpacing: '0.5px', opacity: 0, pointerEvents: 'none',
      textShadow: '0 2px 6px rgba(0,0,0,0.5)', maxWidth: '90%', textAlign: 'center',
    });
    document.body.appendChild(prompt);
  }
  let dialog = document.getElementById('demo-rec-dialog');
  if (!dialog) {
    dialog = document.createElement('div');
    dialog.id = 'demo-rec-dialog';
    Object.assign(dialog.style, {
      position: 'fixed', left: '50%', bottom: '60px', transform: 'translateX(-50%)',
      padding: '12px 22px', borderRadius: '6px', background: 'rgba(0,0,0,0.7)',
      color: '#fff', fontFamily: 'system-ui, sans-serif', fontSize: '24px',
      fontWeight: 500, opacity: 0, pointerEvents: 'none', maxWidth: '80%',
      textAlign: 'center', borderLeft: '4px solid #4ade80',
    });
    document.body.appendChild(dialog);
  }
  let title = document.getElementById('demo-rec-title');
  if (!title) {
    title = document.createElement('div');
    title.id = 'demo-rec-title';
    Object.assign(title.style, {
      position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
      color: '#fff', fontFamily: 'system-ui, sans-serif', fontSize: '88px',
      fontWeight: 800, letterSpacing: '3px', opacity: 0, pointerEvents: 'none',
      textShadow: '0 6px 24px rgba(0,0,0,0.8)', textAlign: 'center',
      whiteSpace: 'nowrap',
    });
    document.body.appendChild(title);
  }

  // YouTube-thumbnail-style title card: two lines at the top of the frame,
  // "I asked an AI to build" in white, "{noun}." in yellow. Built into the
  // render so YouTube's auto-thumbnail picks a frame with the title baked
  // in — no need to hand-craft a thumbnail.
  let card = document.getElementById('demo-rec-card');
  if (!card) {
    card = document.createElement('div');
    card.id = 'demo-rec-card';
    Object.assign(card.style, {
      position: 'fixed', left: 0, right: 0, top: '5%',
      padding: '14px 18px', opacity: 0, pointerEvents: 'none',
      color: '#fff', fontFamily: 'system-ui, sans-serif', textAlign: 'center',
      background: 'rgba(10, 14, 24, 0.6)',
      // Two child spans hold the two lines so each can be styled
      // independently. Set via cardTitle.line1 / line2.
    });
    const l1 = document.createElement('div');
    l1.id = 'demo-rec-card-l1';
    Object.assign(l1.style, {
      fontSize: '54px', fontWeight: 700, color: '#fff',
      textShadow: '0 4px 12px rgba(0,0,0,0.85)', lineHeight: 1.05,
    });
    const l2 = document.createElement('div');
    l2.id = 'demo-rec-card-l2';
    Object.assign(l2.style, {
      fontSize: '74px', fontWeight: 800, color: '#ffe34a',
      textShadow: '0 4px 12px rgba(0,0,0,0.85)', lineHeight: 1.05,
      marginTop: '6px',
    });
    card.appendChild(l1);
    card.appendChild(l2);
    document.body.appendChild(card);
  }
  let fader = document.getElementById('demo-rec-fader');
  if (!fader) {
    fader = document.createElement('div');
    fader.id = 'demo-rec-fader';
    Object.assign(fader.style, {
      position: 'fixed', inset: 0, background: '#000', opacity: 0,
      pointerEvents: 'none', zIndex: 100,
    });
    document.body.appendChild(fader);
  }
  return {
    prompt, dialog, title, fader, card,
    cardL1: document.getElementById('demo-rec-card-l1'),
    cardL2: document.getElementById('demo-rec-card-l2'),
  };
}

function overlayOpacity(o, localT) {
  if (!o) return 0;
  const t0 = o.t0 ?? 0, t1 = o.t1 ?? Infinity;
  if (localT < t0 || localT > t1) return 0;
  const fadeIn = o.fadeIn ?? 0.3;
  const fadeOut = o.fadeOut ?? 0.6;
  const sinceStart = localT - t0;
  const tillEnd = t1 - localT;
  if (sinceStart < fadeIn) return sinceStart / fadeIn;
  if (tillEnd < fadeOut) return Math.max(0, tillEnd / fadeOut);
  return 1;
}

// ---------------------------------------------------------------------------
// Build replay: a shot's `build` is compiled to events + bot motion.
// ---------------------------------------------------------------------------
async function fetchPlan(slug) {
  const r = await fetch(`/data/plans/${slug}.json`);
  if (!r.ok) throw new Error(`failed to load plan ${slug}: ${r.status}`);
  return r.json();
}

function compileBuild(buildSpec, planJson) {
  const { startT, endT, bot } = buildSpec;
  const span = Math.max(0.001, endT - startT);
  const origin = buildSpec.origin
    ? { x: buildSpec.origin[0], y: buildSpec.origin[1], z: buildSpec.origin[2] }
    : planJson.origin;
  const rotY = buildSpec.rotateY ? Math.round(buildSpec.rotateY / (Math.PI / 2)) & 3 : 0;
  const rotate = ([x, z]) => {
    switch (rotY) {
      case 1: return [-z, x];
      case 2: return [-x, -z];
      case 3: return [z, -x];
      default: return [x, z];
    }
  };
  const rotated = planJson.plan.map(b => {
    const [rx, rz] = rotate([b.x, b.z]);
    return { x: rx, y: b.y, z: rz, block: b.block };
  });
  // Resolve the plan to its final SOLID state before animating. The LLM
  // often builds a solid mass then carves the shape with AIR ops (the
  // T-Rex was 4148/7000 AIR). If we animate those AIR ops they take time
  // slots placing nothing visible — the bot appears to "draw empty
  // blocks" for the first few seconds. Replaying the plan in order
  // (AIR deletes) collapses it to just the blocks that actually survive,
  // so the reveal animates only visible blocks and the carving is baked
  // in for free.
  const finalState = new Map();
  for (const b of rotated) {
    const key = `${b.x},${b.y},${b.z}`;
    if (b.block === 0) finalState.delete(key);
    else finalState.set(key, b);
  }
  const solid = [...finalState.values()];
  // AIR ops whose position never ends up solid are terrain carves (craters,
  // half-buried hulls, dug-in foundations). Apply them all on the shot's
  // first frame so the dig is baked in before the build animates.
  const carveKeys = new Set();
  const carves = [];
  for (const b of rotated) {
    const key = `${b.x},${b.y},${b.z}`;
    if (b.block === 0 && !finalState.has(key) && !carveKeys.has(key)) {
      carveKeys.add(key);
      carves.push({ t: 0, x: origin.x + b.x, y: origin.y + b.y, z: origin.z + b.z, block: 0 });
    }
  }
  const ordered = reorderPlan(solid, buildSpec.order || 'bottom-up');
  const events = carves.concat(ordered.map((b, i) => ({
    t: startT + (span * i) / ordered.length,
    x: origin.x + b.x, y: origin.y + b.y, z: origin.z + b.z,
    block: b.block,
  })));
  const radius = buildSpec.botRadius ?? 5;
  const heightOff = buildSpec.botHeight ?? 3;
  function botAt(localT, cameraPos) {
    if (localT <= startT || events.length === 0) {
      return { pos: [origin.x + radius, origin.y + heightOff, origin.z], look: [origin.x, origin.y, origin.z] };
    }
    const progress = clamp01((localT - startT) / span);
    const idx = Math.min(events.length - 1, Math.floor(progress * events.length));
    const b = events[idx];
    if (cameraPos) {
      const toCamX = cameraPos[0] - b.x, toCamZ = cameraPos[2] - b.z;
      const len = Math.hypot(toCamX, toCamZ) || 1;
      const ux = toCamX / len, uz = toCamZ / len;
      const perpX = -uz, perpZ = ux;
      const swing = Math.sin(localT * 0.5);
      // Stay well clear of the lens when the camera is close to the block.
      const front = Math.min(radius * 0.6, len * 0.25);
      const side = radius * 0.6 * swing;
      return {
        pos: [b.x + ux * front + perpX * side, b.y + heightOff, b.z + uz * front + perpZ * side],
        look: [b.x, b.y, b.z],
      };
    }
    const orbit = 0.6 * localT;
    return {
      pos: [b.x + radius * Math.cos(orbit), b.y + heightOff, b.z + radius * Math.sin(orbit)],
      look: [b.x, b.y, b.z],
    };
  }
  return { events, botAt, botName: bot, botScale: buildSpec.botScale ?? 1 };
}

// ---------------------------------------------------------------------------
// Avatar registry: one persistent group per character in the scene.
// ---------------------------------------------------------------------------
function buildAvatarRegistry(scene, manuscript) {
  const defs = manuscript.avatars || {};
  const reg = new Map();
  for (const [name, def] of Object.entries(defs)) {
    const av = makeAvatar({ name, ...def });
    av.visible = false;
    scene.add(av);
    reg.set(name, av);
  }
  // Ensure any bot referenced by a build but not declared in MANUSCRIPT.avatars
  // still gets a default avatar.
  function ensure(name) {
    if (reg.has(name)) return reg.get(name);
    const av = makeAvatar({ name });
    av.visible = false;
    scene.add(av);
    reg.set(name, av);
    return av;
  }
  return { reg, ensure };
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------
export async function startRecorder() {
  for (const id of ['join-screen', 'hud', 'task-panel', 'chat', 'task-detail']) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }
  document.body.style.margin = '0';
  document.body.style.background = '#000';

  // URL params win so the headless recorder can request a specific render
  // size without us re-publishing the manuscript.
  const params = new URLSearchParams(location.search);
  const singleSlug = params.get('single');
  const MANUSCRIPT = singleSlug ? buildSyntheticManuscript(singleSlug, params) : FULL_MANUSCRIPT;
  const W = parseInt(params.get('w')) || MANUSCRIPT.width;
  const H = parseInt(params.get('h')) || MANUSCRIPT.height;
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 8000);
  const canvas = document.getElementById('game');
  canvas.width = W; canvas.height = H;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  setupRenderer(renderer);

  const moonlight = params.get('moonlight') === '1';
  const qaFlat = params.get('qaFlat') === '1';
  const skyHandle = setupSky(scene, { fogNear: 120, fogFar: 360, moonlight, qaFlat });
  // Stronger bloom for moonlight: the moon disc + any bright rim lighting
  // should bloom harder against the dark sky to sell the night atmosphere.
  const composer = setupComposer(renderer, scene, camera, W, H, moonlight
    ? { bloomThreshold: 0.55, bloomStrength: 0.95, bloomRadius: 0.7 }
    : {});
  const weather = setupWeather(scene, MANUSCRIPT.weather);

  const world = new World(scene, { chunks: MANUSCRIPT.chunks, fluids: params.get('fluids') === '1', winter: params.get('winter') === '1' });
  // Rain soaks the world: ?wet=0..1 overrides; otherwise from the weather preset.
  {
    const wk = MANUSCRIPT.weather?.kind ?? MANUSCRIPT.weather;
    const wet = params.has('wet') ? +params.get('wet') : wk === 'storm' ? 1 : wk === 'rain' ? 0.7 : 0;
    if (wet > 0) world.setWetness(wet);
  }
  const _tm = new TaskManager(scene, world);

  // Apply pre-timeline setup (clear forest at build sites etc.)
  if (MANUSCRIPT.setup) {
    const bulk = {};
    for (const op of MANUSCRIPT.setup) {
      if (op.type === 'clear') {
        const [x0, y0, z0] = op.min, [x1, y1, z1] = op.max;
        for (let x = x0; x <= x1; x++)
          for (let y = y0; y <= y1; y++)
            for (let z = z0; z <= z1; z++)
              bulk[`${x},${y},${z}`] = 0;
      } else if (op.type === 'clearAboveGround') {
        const [x0, z0] = op.min, [x1, z1] = op.max, topY = op.topY;
        for (let x = x0; x <= x1; x++) {
          for (let z = z0; z <= z1; z++) {
            const h = terrainHeight(x, z);
            const top = op.above ? h + op.above : topY;
            for (let y = h + 1; y <= top; y++) bulk[`${x},${y},${z}`] = 0;
          }
        }
      } else if (op.type === 'block') {
        bulk[`${op.x},${op.y},${op.z}`] = op.block;
      }
    }
    if (Object.keys(bulk).length) world.applyBlockChanges(bulk);
  }

  // Avatars
  const avatars = buildAvatarRegistry(scene, MANUSCRIPT);

  // Compile shots → global timeline
  const shots = [];
  let totalDuration = 0;
  for (const s of MANUSCRIPT.shots) {
    const start = totalDuration;
    const shot = {
      ...s,
      start,
      end: start + s.duration,
      cameraFn: s.camera.type === 'cine' ? null : makeCameraPath(s.camera, s.duration),
    };
    if (s.build) {
      const planJson = await fetchPlan(s.build.plan);
      const compiled = compileBuild(s.build, planJson);
      shot.events = compiled.events;
      shot.appliedIdx = 0;
      shot.botFn = compiled.botAt;
      shot.botName = compiled.botName;
      avatars.ensure(compiled.botName).scale.setScalar(compiled.botScale);
    }
    if (s.camera.type === 'cine') {
      const o = s.build?.origin || [0, s.camera.groundY, 0];
      const fallback = { cx: o[0], cz: o[2], halfW: 12, height: 20, groundY: s.camera.groundY };
      shot.cameraFn = makeCineCamera(s.camera, buildBounds(shot.events || [], fallback), s.duration);
    }
    // Cached placements: { slug, origin, rotateY?, t? } drop a whole cached
    // plan into the shot's event list at an instant time (default 0.05).
    if (s.placements) {
      const placed = [];
      for (const p of s.placements) {
        const plan = await fetchPlan(p.slug);
        const t = p.t ?? 0.05;
        const rotN = p.rotateY ? Math.round(p.rotateY / (Math.PI / 2)) & 3 : 0;
        const rot = (x, z) => {
          switch (rotN) {
            case 1: return [-z, x];
            case 2: return [-x, -z];
            case 3: return [z, -x];
            default: return [x, z];
          }
        };
        for (const b of plan.plan) {
          const [rx, rz] = rot(b.x, b.z);
          placed.push({ t, x: p.origin[0] + rx, y: p.origin[1] + b.y, z: p.origin[2] + rz, block: b.block });
        }
      }
      shot.events = (shot.events || []).concat(placed);
    }
    // Pre-sort explicit events if the shot provides them directly
    if (s.events && !shot.events) {
      shot.events = [...s.events].sort((a, b) => a.t - b.t);
      shot.appliedIdx = 0;
    } else if (s.events) {
      shot.events = [...shot.events, ...s.events].sort((a, b) => a.t - b.t);
      shot.appliedIdx = 0;
    } else if (shot.events) {
      shot.events.sort((a, b) => a.t - b.t);
      shot.appliedIdx = 0;
    }
    shots.push(shot);
    totalDuration += s.duration;
  }

  const overlays = ensureOverlays();
  let lastFrameT = 0;

  function frame(t) {
    // Find current shot
    let shot = shots[shots.length - 1];
    for (const s of shots) { if (t < s.end) { shot = s; break; } }
    const localT = Math.max(0, t - shot.start);
    const dt = Math.max(0, Math.min(0.1, t - lastFrameT));
    lastFrameT = t;
    weather.update(dt, camera);
    if (skyHandle.ocean && skyHandle.ocean.material.uniforms?.uTime) {
      skyHandle.ocean.material.uniforms.uTime.value += dt;
    }

    // Apply pending world events (batched)
    if (shot.events && shot.appliedIdx < shot.events.length) {
      const batch = {};
      let n = 0;
      while (shot.appliedIdx < shot.events.length && shot.events[shot.appliedIdx].t <= localT) {
        const e = shot.events[shot.appliedIdx++];
        batch[`${e.x},${e.y},${e.z}`] = e.block;
        n++;
      }
      if (n > 0) world.applyBlockChanges(batch);
    }
    // After this frame's blocks land: fluids, water ripples, particles.
    world.setTime(t);

    // Camera
    const cam = shot.cameraFn(localT);
    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);

    // Hide all avatars, then position the active ones for this shot
    for (const av of avatars.reg.values()) av.visible = false;

    // Build-driven bot (montage shots)
    if (shot.botFn && shot.botName) {
      const av = avatars.ensure(shot.botName);
      const { pos: bp, look: bl } = shot.botFn(localT, cam.pos);
      av.position.set(bp[0], bp[1], bp[2]);
      const dx = bl[0] - bp[0], dz = bl[2] - bp[2];
      av.rotation.y = Math.atan2(dx, dz);
      av.visible = !shot.hideBot;
      if (shot.botExpression) setExpression(av, shot.botExpression);
    }

    // Explicit per-shot avatar positions (skit shots). Format:
    //   shot.avatars = { Name: { pos, look, posTo?, lookTo?, expression?,
    //                            expressionAt?, lookAtCamera?, showTag?, still? } }
    if (shot.avatars) {
      for (const [name, spec] of Object.entries(shot.avatars)) {
        const av = avatars.ensure(name);
        const f = clamp01(localT / Math.max(0.001, shot.duration));
        const p = spec.posTo ? lerpVec(spec.pos, spec.posTo, ease(f)) : spec.pos;
        let l = spec.lookTo ? lerpVec(spec.look ?? spec.pos, spec.lookTo, ease(f)) : (spec.look ?? spec.pos);
        if (spec.lookAtCamera) l = cam.pos;
        // Subtle idle: gentle head bob so characters don't read as statues.
        // Disable with `still: true` for shots that need locked framing.
        const bob = spec.still ? 0 : 0.04 * Math.sin(t * 2.6 + (name.charCodeAt(0) || 0));
        av.position.set(p[0], p[1] + bob, p[2]);
        const dx = l[0] - p[0], dz = l[2] - p[2];
        if (dx !== 0 || dz !== 0) av.rotation.y = Math.atan2(dx, dz);
        av.visible = true;
        if (spec.showTag !== undefined) setTagVisible(av, !!spec.showTag);
        if (spec.expressionAt) {
          let exp = spec.expression || 'neutral';
          for (const ex of spec.expressionAt) {
            if (localT >= ex.t) exp = ex.expression;
            else break;
          }
          setExpression(av, exp);
        } else if (spec.expression) {
          setExpression(av, spec.expression);
        }
      }
    }
    // Shot-wide tag default for build-driven bots
    if (shot.botName && shot.hideTags) {
      const av = avatars.ensure(shot.botName);
      setTagVisible(av, false);
    } else if (shot.botName) {
      const av = avatars.ensure(shot.botName);
      setTagVisible(av, true);
    }

    // Overlays
    overlays.prompt.style.opacity = overlayOpacity(shot.overlay, localT);
    if (shot.overlay) overlays.prompt.textContent = shot.overlay.html;

    overlays.dialog.style.opacity = overlayOpacity(shot.dialog, localT);
    if (shot.dialog) {
      const speaker = shot.dialog.speaker ? `${shot.dialog.speaker}: ` : '';
      overlays.dialog.textContent = speaker + shot.dialog.text;
    }

    overlays.title.style.opacity = overlayOpacity(shot.title, localT);
    if (shot.title) overlays.title.textContent = shot.title.html;

    overlays.card.style.opacity = overlayOpacity(shot.cardTitle, localT);
    if (shot.cardTitle) {
      overlays.cardL1.textContent = shot.cardTitle.line1 || '';
      overlays.cardL2.textContent = shot.cardTitle.line2 || '';
    }

    // Fade at shot boundaries. Per-side color (fadeInColor/fadeOutColor)
    // lets a transition flash white for music drops or stay black for cuts.
    const fIn  = shot.fadeIn  ?? shot.fade ?? 0;
    const fOut = shot.fadeOut ?? shot.fade ?? 0;
    let fade = 0;
    let fadeColor = '#000';
    if (fIn > 0 && localT < fIn) {
      fade = 1 - localT / fIn;
      fadeColor = shot.fadeInColor ?? shot.fadeColor ?? '#000';
    } else if (fOut > 0 && localT > shot.duration - fOut) {
      fade = (localT - (shot.duration - fOut)) / fOut;
      fadeColor = shot.fadeOutColor ?? shot.fadeColor ?? '#000';
    }
    overlays.fader.style.background = fadeColor;
    overlays.fader.style.opacity = Math.max(0, Math.min(1, fade));

    composer.render();
  }

  frame(0);

  // Audio markers: one per shot start, plus any custom cues from the manuscript.
  // Recorder script reads this and writes a sidecar JSON for post-production.
  const markers = [];
  for (const s of shots) {
    markers.push({ t: +s.start.toFixed(3), kind: 'shot', id: s.id });
    if (s.audio) markers.push({ t: +s.start.toFixed(3), kind: 'audio', ...s.audio });
  }
  if (MANUSCRIPT.audioMarkers) for (const m of MANUSCRIPT.audioMarkers) markers.push({ kind: 'audio', ...m });
  markers.sort((a, b) => a.t - b.t);

  window.__demoFrame = frame;
  window.__demoMarkers = markers;
  window.__demoState = { width: W, height: H, duration: totalDuration, fps: MANUSCRIPT.fps };
  window.__demoReady = true;
}
