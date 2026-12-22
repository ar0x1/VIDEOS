// Helpers for demos built on still images (free Flow stills) animated in a 2D canvas. Pure functions of time.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const easeInOut = (k) => (k = clamp(k), k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIn = (k) => Math.pow(clamp(k), 3);
export function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// load images and register a HyperFrames build-ready promise
export function loadImages(paths) {
  const imgs = paths.map((p) => { const im = new Image(); im.src = p; return im; });
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady.stills = Promise.all(imgs.map((im) => im.decode()));
  return imgs;
}

// camera over a still: scale s around focus (fx, fy in 0..1 of the image), optional pan (px) and roll (rad).
// Returns the transform so overlays can map image coordinates (u, v in 0..1) to the frame.
export function view(c, W, H, im, s, fx = 0.5, fy = 0.5, dx = 0, dy = 0, rot = 0, filter = 'none') {
  const k = Math.max(W / im.width, H / im.height) * s, w = im.width * k, h = im.height * k;
  let x = W / 2 - fx * w + dx, y = H / 2 - fy * h + dy;
  x = clamp(x, W - w, 0); y = clamp(y, H - h, 0);
  c.save(); c.translate(W / 2, H / 2); c.rotate(rot); c.translate(-W / 2, -H / 2); c.filter = filter; c.drawImage(im, x, y, w, h); c.filter = 'none'; c.restore();
  return { map: (u, v) => { const px = x + u * w, py = y + v * h; const cx = px - W / 2, cy = py - H / 2; return [W / 2 + cx * Math.cos(rot) - cy * Math.sin(rot), H / 2 + cx * Math.sin(rot) + cy * Math.cos(rot)]; }, scale: k / Math.max(W / im.width, H / im.height) };
}
// zoom-blur push (fast move into a point): draws a few scaled copies with falling alpha
export function zoomBlur(c, W, H, im, s, fx, fy, strength) {
  view(c, W, H, im, s, fx, fy);
  for (let i = 1; i <= 4; i++) { c.globalAlpha = 0.18 * strength; view(c, W, H, im, s * (1 + 0.035 * i * strength), fx, fy); }
  c.globalAlpha = 1;
}
export function glow(c, x, y, r, rgb, a, mode = 'screen') { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.save(); c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
export function beams(c, t, x, y, ang, n, rgb, a = 0.08) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const g = ang + (i - n / 2) * 0.07; c.fillStyle = `rgba(${rgb},${a + 0.035 * Math.sin(t * 1.4 + i * 1.7)})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(g - 0.03) * 3000, y + Math.sin(g - 0.03) * 3000); c.lineTo(x + Math.cos(g + 0.03) * 3000, y + Math.sin(g + 0.03) * 3000); c.fill(); } c.restore(); }
export function dust(c, W, H, t, n, seed, rgb = '255,232,180', a = 0.6) { const r = rng(seed); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const x = (r() * W + t * (6 + r() * 16)) % W, y = (r() * H - t * (8 + r() * 22) + H * 10) % H, s = 1.5 + r() * 3.5; c.fillStyle = `rgba(${rgb},${a * (0.3 + 0.7 * r()) * (0.6 + 0.4 * Math.sin(t * 3 + i))})`; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } c.restore(); }
export function vignette(c, W, H, a, inner = 520, outer = 1250, rgb = '0,0,0', cy = 0.45) { const v = c.createRadialGradient(W / 2, H * cy, inner, W / 2, H * cy, outer); v.addColorStop(0, `rgba(${rgb},0)`); v.addColorStop(1, `rgba(${rgb},${a})`); c.fillStyle = v; c.fillRect(0, 0, W, H); }
const GRAINS = {};
export function grain(c, W, H, t, a = 1) { const key = W + 'x' + H; if (!GRAINS[key]) GRAINS[key] = [0, 1, 2, 3].map((s) => { const g = document.createElement('canvas'); g.width = W / 2; g.height = H / 2; const x = g.getContext('2d'), img = x.createImageData(g.width, g.height), d = img.data, r = rng(90 + s); for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 30; } x.putImageData(img, 0, 0); return g; });
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.drawImage(GRAINS[key][Math.floor(t * 12) % 4], 0, 0, W, H); c.restore(); }
export function flash(c, W, H, t, at, dur = 0.35, rgb = '255,250,240') { if (t < at || t > at + dur) return; c.fillStyle = `rgba(${rgb},${1 - (t - at) / dur})`; c.fillRect(0, 0, W, H); }
// captions: groups of n words from whisper word timings
export function caption(words, t, offset, n = 3, hold = 0.6) { const tt = t - offset; let i = -1; words.forEach((w, k) => { if (tt >= w.s - 0.02) i = k; }); if (i < 0 || tt > words[words.length - 1].e + hold) return ''; const st = Math.floor(i / n) * n; return words.slice(st, i + 1).map((w) => w.w).join(' '); }
export function activeShot(shots, t) { let s = shots[0]; for (const x of shots) if (t >= x.start) s = x; return { shot: s, k: clamp((t - s.start) / (s.end - s.start)), local: t - s.start }; }
