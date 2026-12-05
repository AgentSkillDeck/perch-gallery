// Builds packs/reindeer/reindeer.glb: Comet the reindeer, a low-poly 3D pet for Perch.
//
// Everything is made from Three.js primitives (no outside art), so the pack is CC0. Parts are rigid and animated with
// node keyframes (no skinning), which keeps the file tiny and plays in Perch's AnimationMixer.
//
// Run it next to a node_modules that has three (Perch's own checkout works):
//   node make-reindeer.mjs out/reindeer.glb
//
// Names inside the model that Perch can use:
//   glow_nose  the nose material: a soft red emissive glow (newer Perch brightens "glow_*" materials at night / in dark mode)
//   perch_hat  an empty node on top of the head: where a hat sits (newer Perch dresses glTF pets there)
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { writeFileSync } from 'node:fs';

// GLTFExporter wants a browser FileReader for binary output; Node has Blob but not FileReader.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = `data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(b).toString('base64')}`;
      this.onloadend?.();
    });
  }
};

const out = process.argv[2] ?? 'reindeer.glb';

// ---------- materials ----------
const mat = (name, color, extra = {}) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.8, metalness: 0, ...extra });
const M = {
  coat: mat('coat', 0x8a5a3b),
  belly: mat('belly', 0xe6c9a0),
  muzzle: mat('muzzle', 0xc99a6c),
  dark: mat('hoof', 0x3a2a22),
  antler: mat('antler', 0xe8cf9c, { roughness: 0.65 }),
  eye: mat('eye', 0x1d1512, { roughness: 0.3 }),
  shine: mat('eye_shine', 0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.4 }),
  ear: mat('ear_inner', 0xe9a89a),
  blush: mat('blush', 0xf0a7a0, { transparent: true, opacity: 0.55 }),
  collar: mat('collar', 0xc4262e, { roughness: 0.6 }),
  bell: mat('bell', 0xf2c14e, { roughness: 0.3, metalness: 0.7 }),
  tail: mat('tail', 0xfaf3e6),
  // The red nose: soft on its own, so it reads as a gentle glow on any theme.
  nose: mat('glow_nose', 0xe8322a, { roughness: 0.35, emissive: 0xff3322, emissiveIntensity: 0.55 }),
};

const sphere = (name, r, m, sx = 1, sy = 1, sz = 1, seg = 20) => {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m);
  mesh.name = name;
  mesh.scale.set(sx, sy, sz);
  return mesh;
};
const cyl = (name, rTop, rBot, h, m, seg = 12) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), m);
  mesh.name = name;
  return mesh;
};
const group = (name, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  return g;
};

// ---------- the reindeer (y up, facing +z, feet on y = 0) ----------
const HIP_Y = 0.42;
const root = group('reindeer');

const body = group('body', 0, 0.5, 0);
root.add(body);
body.add(sphere('torso', 0.27, M.coat, 1, 0.86, 1.42));
const belly = sphere('belly_patch', 0.22, M.belly, 0.82, 0.62, 1.15);
belly.position.set(0, -0.09, 0.04);
body.add(belly);
const chest = sphere('chest_ruff', 0.16, M.belly, 1, 1, 0.8);
chest.position.set(0, 0.02, 0.3);
body.add(chest);

const tail = group('tail', 0, 0.1, -0.37);
const puff = sphere('tail_puff', 0.07, M.tail, 1, 1.15, 0.9);
puff.position.set(0, 0.03, -0.02);
tail.add(puff);
body.add(tail);

// neck + head pivot at the shoulders
const neck = group('neck', 0, 0.08, 0.28);
body.add(neck);
const neckMesh = cyl('neck_mesh', 0.09, 0.12, 0.3, M.coat);
neckMesh.position.set(0, 0.12, 0.04);
neckMesh.rotation.x = 0.38;
neck.add(neckMesh);

const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 24), M.collar);
collar.name = 'collar';
collar.position.set(0, 0.06, 0.02);
collar.rotation.x = Math.PI / 2 + 0.38;
neck.add(collar);
const bell = group('bell', 0, 0.0, 0.13);
const bellBall = sphere('bell_ball', 0.042, M.bell);
bellBall.position.set(0, -0.04, 0);
const bellSlot = cyl('bell_slot', 0.006, 0.006, 0.03, M.dark, 6);
bellSlot.rotation.x = Math.PI / 2;
bellSlot.position.set(0, -0.055, 0.038);
bell.add(bellBall, bellSlot);
neck.add(bell);

const head = group('head', 0, 0.29, 0.12);
neck.add(head);
head.add(sphere('skull', 0.17, M.coat, 1, 0.94, 1.05));
const snout = sphere('snout', 0.11, M.muzzle, 0.9, 0.78, 1.15);
snout.position.set(0, -0.055, 0.14);
head.add(snout);
const nose = sphere('nose', 0.052, M.nose, 1.1, 0.95, 1);
nose.position.set(0, -0.025, 0.265);
head.add(nose);
for (const s of [-1, 1]) {
  const eye = sphere(`eye_${s < 0 ? 'r' : 'l'}`, 0.032, M.eye, 1, 1.15, 0.7);
  eye.position.set(0.085 * s, 0.045, 0.125);
  head.add(eye);
  const glint = sphere(`glint_${s < 0 ? 'r' : 'l'}`, 0.011, M.shine, 1, 1, 0.6, 8);
  glint.position.set(0.085 * s + 0.01, 0.062, 0.147);
  head.add(glint);
  const cheek = sphere(`blush_${s < 0 ? 'r' : 'l'}`, 0.032, M.blush, 1.2, 0.7, 0.4, 10);
  cheek.position.set(0.12 * s, -0.025, 0.105);
  head.add(cheek);

  const ear = group(s < 0 ? 'ear_r' : 'ear_l', 0.14 * s, 0.07, -0.02);
  ear.rotation.z = -0.9 * s;
  const earOuter = sphere('ear_outer', 0.06, M.coat, 0.55, 1.25, 0.35, 12);
  earOuter.position.set(0, 0.06, 0);
  const earInner = sphere('ear_in', 0.045, M.ear, 0.45, 1.05, 0.25, 10);
  earInner.position.set(0, 0.058, 0.012);
  ear.add(earOuter, earInner);
  head.add(ear);

  // antlers: a curved main beam with two tines, kept modest so the body stays a good size on screen
  const antler = group(s < 0 ? 'antler_r' : 'antler_l', 0.065 * s, 0.13, -0.03);
  antler.rotation.set(-0.25, 0, -0.42 * s);
  const beam1 = cyl('beam1', 0.018, 0.024, 0.14, M.antler, 8);
  beam1.position.set(0, 0.07, 0);
  const beam2 = cyl('beam2', 0.014, 0.018, 0.12, M.antler, 8);
  beam2.position.set(0.03 * s, 0.18, -0.015);
  beam2.rotation.z = -0.45 * s;
  const tine1 = cyl('tine1', 0.011, 0.015, 0.08, M.antler, 8);
  tine1.position.set(-0.02 * s, 0.13, 0.03);
  tine1.rotation.set(0.7, 0, 0.35 * s);
  const tine2 = cyl('tine2', 0.01, 0.013, 0.07, M.antler, 8);
  tine2.position.set(0.075 * s, 0.215, 0.01);
  tine2.rotation.set(0.5, 0, -1.0 * s);
  const tip = sphere('tip', 0.014, M.antler, 1, 1, 1, 8);
  tip.position.set(0.058 * s, 0.235, -0.02);
  antler.add(beam1, beam2, tine1, tine2, tip);
  head.add(antler);
}
// a hat spot on top of the head, between the antlers; scale 0.62: Comet's head is about half a cat's, and a hat can be a touch generous
const hat = group('perch_hat', 0, 0.15, -0.01);
hat.scale.setScalar(0.62);
head.add(hat);

// legs: pivots at the hips/shoulders, hooves on the floor at rest
const LEGS = [
  ['leg_fl', 0.12, 0.2],
  ['leg_fr', -0.12, 0.2],
  ['leg_bl', 0.12, -0.22],
  ['leg_br', -0.12, -0.22],
];
for (const [name, x, z] of LEGS) {
  const leg = group(name, x, HIP_Y, z);
  const upper = cyl(`${name}_upper`, 0.06, 0.045, 0.22, M.coat, 10);
  upper.position.y = -0.1;
  const lower = cyl(`${name}_lower`, 0.04, 0.036, 0.18, M.coat, 10);
  lower.position.y = -0.27;
  const hoof = cyl(`${name}_hoof`, 0.04, 0.046, 0.06, M.dark, 10);
  hoof.position.y = -HIP_Y + 0.03;
  leg.add(upper, lower, hoof);
  root.add(leg);
}

const scene = new THREE.Scene();
scene.add(root);
scene.updateMatrixWorld(true);

// ---------- animation ----------
// Every clip keys the same nodes, so a crossfade never leaves a part stuck in another clip's pose.
const REST = {};
const ANIMATED = ['body', 'neck', 'head', 'ear_l', 'ear_r', 'tail', 'bell', 'antler_l', 'antler_r', ...LEGS.map((l) => l[0])];
for (const n of ANIMATED) {
  const o = scene.getObjectByName(n);
  REST[n] = { pos: o.position.toArray(), rot: [o.rotation.x, o.rotation.y, o.rotation.z] };
}
const TAU = Math.PI * 2;
const smooth = (x) => x * x * (3 - 2 * x);
/** a 0..1..0 bump between a and b (u in 0..1) */
const bump = (u, a, b) => (u <= a || u >= b ? 0 : Math.sin(((u - a) / (b - a)) * Math.PI));

/**
 * Sample a clip. `pose(u)` (u = 0..1 over the clip) returns offsets per node: { pos: [dx,dy,dz], rot: [rx,ry,rz] }
 * added to the rest pose. Loops are sampled so u = 1 equals u = 0.
 */
function clip(name, duration, pose, fps = 24) {
  const n = Math.max(2, Math.round(duration * fps) + 1);
  const times = [];
  const pos = Object.fromEntries(ANIMATED.map((k) => [k, []]));
  const rot = Object.fromEntries(ANIMATED.map((k) => [k, []]));
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    times.push(u * duration);
    const p = pose(u);
    for (const k of ANIMATED) {
      const r = REST[k];
      const d = p[k] ?? {};
      const dp = d.pos ?? [0, 0, 0];
      const dr = d.rot ?? [0, 0, 0];
      pos[k].push(r.pos[0] + dp[0], r.pos[1] + dp[1], r.pos[2] + dp[2]);
      e.set(r.rot[0] + dr[0], r.rot[1] + dr[1], r.rot[2] + dr[2]);
      q.setFromEuler(e);
      rot[k].push(q.x, q.y, q.z, q.w);
    }
  }
  const tracks = [];
  for (const k of ANIMATED) {
    tracks.push(new THREE.VectorKeyframeTrack(`${k}.position`, times, pos[k]));
    tracks.push(new THREE.QuaternionKeyframeTrack(`${k}.quaternion`, times, rot[k]));
  }
  return new THREE.AnimationClip(name, duration, tracks);
}

const legs = (fl, fr, bl, br, extra = {}) => ({
  leg_fl: { rot: [fl, 0, 0], ...(extra.fl ?? {}) },
  leg_fr: { rot: [fr, 0, 0], ...(extra.fr ?? {}) },
  leg_bl: { rot: [bl, 0, 0], ...(extra.bl ?? {}) },
  leg_br: { rot: [br, 0, 0], ...(extra.br ?? {}) },
});

/** Lying down with the legs folded under: shared by Sit and Sleep. */
function lying(drop) {
  const fold = (front) => ({ rot: [front ? 1.5 : -1.5, 0, 0], pos: [0, -drop, front ? -0.04 : 0.05] });
  return {
    body: { pos: [0, -drop, 0] },
    leg_fl: fold(true),
    leg_fr: fold(true),
    leg_bl: fold(false),
    leg_br: fold(false),
  };
}

const clips = [
  // Idle: breathing, a look round, an ear flick, a tail flick, then a festive head toss that rings the bell.
  clip('Idle', 6, (u) => {
    const breathe = Math.sin(u * TAU * 3) * 0.006;
    const look = Math.sin(u * TAU) * 0.28 * (1 - bump(u, 0.68, 0.9));
    const toss = bump(u, 0.7, 0.86);
    const shake = Math.sin(u * TAU * 18) * toss;
    return {
      body: { pos: [0, breathe, 0] },
      neck: { rot: [-0.12 * toss + Math.sin(u * TAU * 2) * 0.03, 0, 0] },
      head: { rot: [-0.35 * toss, look, shake * 0.22] },
      ear_l: { rot: [0, 0, 0.5 * bump(u, 0.22, 0.27) + 0.25 * shake] },
      ear_r: { rot: [0, 0, -0.25 * shake] },
      tail: { rot: [0.5 * bump(u, 0.45, 0.55), Math.sin(u * TAU * 12) * 0.5 * bump(u, 0.45, 0.6), 0] },
      bell: { rot: [shake * 0.5, 0, shake * 0.6] },
    };
  }),
  // Walk: a trot, diagonal pairs.
  clip('Walk', 0.8, (u) => {
    const s = Math.sin(u * TAU) * 0.5;
    const bob = Math.abs(Math.sin(u * TAU)) * 0.02;
    return {
      ...legs(s, -s, -s, s),
      body: { pos: [0, bob, 0], rot: [0, 0, Math.sin(u * TAU) * 0.03] },
      neck: { rot: [Math.sin(u * TAU * 2) * 0.05, 0, 0] },
      head: { rot: [Math.sin(u * TAU * 2 + 1) * 0.06, 0, 0] },
      tail: { rot: [0, Math.sin(u * TAU) * 0.3, 0] },
      bell: { rot: [Math.sin(u * TAU * 2) * 0.35, 0, Math.sin(u * TAU) * 0.3] },
    };
  }),
  // Run: a bounding gallop, front pair then back pair, the body rocking.
  clip('Run', 0.5, (u) => {
    const a = Math.sin(u * TAU);
    const b = Math.sin(u * TAU + 1.6);
    return {
      ...legs(a * 0.85, a * 0.75, -b * 0.85, -b * 0.75),
      body: { pos: [0, Math.max(0, Math.sin(u * TAU)) * 0.06, 0], rot: [Math.cos(u * TAU) * 0.1, 0, 0] },
      neck: { rot: [-Math.cos(u * TAU) * 0.12, 0, 0] },
      ear_l: { rot: [-0.4, 0, -0.3] },
      ear_r: { rot: [-0.4, 0, 0.3] },
      tail: { rot: [0.6, 0, 0] },
      bell: { rot: [Math.sin(u * TAU * 2) * 0.6, 0, 0] },
    };
  }),
  // Sit: lies down, legs tucked, head up, the odd ear twitch.
  clip('Sit', 4, (u) => ({
    ...lying(0.24),
    head: { rot: [0.05, Math.sin(u * TAU) * 0.15, 0] },
    ear_l: { rot: [0, 0, 0.4 * bump(u, 0.5, 0.56)] },
    ear_r: { rot: [0, 0, -0.4 * bump(u, 0.15, 0.21)] },
    tail: { rot: [0, Math.sin(u * TAU * 2) * 0.15, 0] },
  })),
  // Sleep: lies down, head resting low and to one side, slow breathing, ears drooped.
  clip('Sleep', 4, (u) => {
    const l = lying(0.26);
    const br = Math.sin(u * TAU) * 0.012;
    return {
      ...l,
      body: { pos: [0, -0.26 + br, 0] },
      neck: { rot: [0.75, 0.35, 0] },
      head: { rot: [0.2, 0.25, 0.45] },
      ear_l: { rot: [0, 0, -0.5] },
      ear_r: { rot: [0, 0, 0.5] },
    };
  }),
  // Drag: dangling from your cursor, legs kicking in turn, peering down.
  clip('Hang', 1.2, (u) => {
    const k = Math.sin(u * TAU * 2);
    return {
      ...legs(0.2 + k * 0.4, 0.2 - k * 0.4, -0.2 - k * 0.4, -0.2 + k * 0.4),
      body: { rot: [0.12, 0, Math.sin(u * TAU) * 0.08] },
      neck: { rot: [0.35, 0, 0] },
      head: { rot: [0.25, Math.sin(u * TAU) * 0.2, 0] },
      ear_l: { rot: [0, 0, -0.35] },
      ear_r: { rot: [0, 0, 0.35] },
      tail: { rot: [-0.4, Math.sin(u * TAU * 4) * 0.4, 0] },
      bell: { rot: [Math.sin(u * TAU * 2) * 0.5, 0, 0] },
    };
  }),
  // Fall: legs out like a starfish, ears up.
  clip('Fall', 0.6, (u) => {
    const w = Math.sin(u * TAU) * 0.08;
    const out = (s, f) => ({ rot: [f * 0.5, 0, s * (0.7 + w)] });
    return {
      leg_fl: out(1, -1), leg_fr: out(-1, -1), leg_bl: out(1, 1), leg_br: out(-1, 1),
      neck: { rot: [-0.25, 0, 0] },
      head: { rot: [-0.25, 0, 0] },
      ear_l: { rot: [0, 0, 0.55] },
      ear_r: { rot: [0, 0, -0.55] },
      tail: { rot: [0.8, 0, 0] },
      bell: { rot: [-0.6, 0, 0] },
    };
  }),
  // Happy: a reindeer prance. Two springy hops with the legs tucked, a head toss, a busy tail and a ringing bell.
  clip('Prance', 1.4, (u) => {
    const hop = (v) => Math.max(0, Math.sin(v * Math.PI));
    const phase = (u * 2) % 1;
    const h = hop(phase);
    const tuck = smooth(h);
    return {
      ...legs(-0.9 * tuck, -0.9 * tuck, 0.8 * tuck, 0.8 * tuck),
      body: { pos: [0, h * 0.16, 0], rot: [-0.15 * Math.sin(phase * TAU), 0, 0] },
      neck: { rot: [-0.3 * h, 0, 0] },
      head: { rot: [-0.25 * h, 0, Math.sin(u * TAU * 2) * 0.15] },
      ear_l: { rot: [0, 0, 0.3 * h] },
      ear_r: { rot: [0, 0, -0.3 * h] },
      tail: { rot: [0.4, Math.sin(u * TAU * 8) * 0.6, 0] },
      bell: { rot: [Math.sin(u * TAU * 6) * 0.7, 0, Math.sin(u * TAU * 4) * 0.5] },
    };
  }),
];

const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(scene, { binary: true, animations: clips, onlyVisible: true });
writeFileSync(out, Buffer.from(glb));
console.log(`wrote ${out} (${Buffer.from(glb).length} bytes, ${clips.length} clips)`);
