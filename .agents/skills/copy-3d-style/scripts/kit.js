// Helpers for 3D style videos rendered with HyperFrames (needs an import map for "three" and "three/addons/"). Everything is a pure function of time t (HyperFrames seeks frames out of order).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------- math ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeInOut = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIn = (k) => Math.pow(clamp(k), 3);
export const ramp = (t, a, b) => clamp((t - a) / (b - a)); // 0 before a, 1 after b
export function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- renderer ----------
export function makeRenderer(canvas, w, h, { bloom = 0.35, bloomRadius = 0.5, bloomThreshold = 0.85, exposure = 1, shadows = true, envIntensity = 0.4 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;
  const camera = new THREE.PerspectiveCamera(35, w / h, 0.05, 400);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), bloom, bloomRadius, bloomThreshold);
  if (bloom > 0) composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  return { renderer, scene, camera, composer, bloomPass, render: () => composer.render() };
}

// camera move: from/to {pos:[x,y,z], look:[x,y,z], fov} eased over k in 0..1
export function moveCamera(camera, from, to, k, ease = easeInOut) {
  const e = ease(k);
  camera.position.set(lerp(from.pos[0], to.pos[0], e), lerp(from.pos[1], to.pos[1], e), lerp(from.pos[2], to.pos[2], e));
  camera.lookAt(lerp(from.look[0], to.look[0], e), lerp(from.look[1], to.look[1], e), lerp(from.look[2], to.look[2], e));
  const fov = lerp(from.fov ?? 35, to.fov ?? from.fov ?? 35, e);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// pick the active shot: shots = [{start, end, ...}] -> {shot, k (0..1 inside the shot), local seconds}
export function activeShot(shots, t) {
  let s = shots[0];
  for (const x of shots) if (t >= x.start) s = x;
  return { shot: s, k: clamp((t - s.start) / (s.end - s.start)), local: t - s.start };
}

// ---------- canvas textures ----------
export function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}
export function noise(ctx, w, h, amount = 18, seed = 1, alpha = 1) {
  const r = mulberry32(seed), img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amount * alpha; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  ctx.putImageData(img, 0, 0);
}
export function woodPlanks(seed = 3, base = '#9a6a3f', planks = 6) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const r = mulberry32(seed), ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const tone = 0.85 + r() * 0.3;
      g.fillStyle = shade(base, tone); g.fillRect(0, i * ph, w, ph);
      for (let k = 0; k < 40; k++) { // grain lines
        g.strokeStyle = `rgba(60,30,10,${0.05 + r() * 0.12})`; g.lineWidth = 1 + r() * 2;
        const y = i * ph + r() * ph; g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + k) * 3 * r());
        g.stroke();
      }
      g.fillStyle = 'rgba(30,15,5,0.55)'; g.fillRect(0, i * ph, w, 3); // seam
      const cut = r() * w; g.fillRect(cut, i * ph, 3, ph);
    }
    noise(g, w, h, 14, seed);
  });
}
export function shade(hex, k) {
  const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString();
}
export function fabric(seed = 5, base = '#b8862b') {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${y % 6 ? 0.05 : 0.1})`; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,255,255,${x % 6 ? 0.03 : 0.06})`; g.fillRect(x, 0, 1, h); }
    noise(g, w, h, 20, seed);
  });
}

// ---------- captions (word by word) ----------
// words = [{w, s, e}] in seconds relative to voice start; offset = voice data-start
export function captionAt(words, t, offset = 0, group = 1) {
  const tt = t - offset;
  let idx = -1;
  for (let i = 0; i < words.length; i++) if (tt >= words[i].s - 0.02) idx = i;
  if (idx < 0) return '';
  const last = words[words.length - 1];
  if (tt > last.e + 0.6) return '';
  const start = Math.floor(idx / group) * group;
  return words.slice(start, idx + 1).map((x) => x.w).join(' ');
}

// sound helpers are plain <audio> tags in the HTML (HyperFrames mixes them)
