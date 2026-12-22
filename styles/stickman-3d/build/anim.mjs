// ar0x Video 1 — true code-animated motion graphics (no still images).
// Every frame is a pure function of time t. SVG shapes generated per frame,
// rendered by resvg, piped as PNGs to ffmpeg.
// Usage: node anim.mjs --snapshot   |   node anim.mjs --render out.mp4
import { Resvg } from "@resvg/resvg-js";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, FPS = 30, DUR = 43.5;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeIO = (k) => (k = clamp(k), k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let z = Math.imul(seed ^ seed >>> 15, 1 | seed); z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z; return ((z ^ z >>> 14) >>> 0) / 4294967296; }; }
const D2R = Math.PI / 180;

// ---------- timing data ----------
const wordsRaw = JSON.parse(fs.readFileSync(path.join(HERE, "..", "audio", "words.json"), "utf8"));
const scriptText = fs.readFileSync(path.join(HERE, "..", "script.txt"), "utf8");
const punctTokens = scriptText.match(/[A-Za-z]+(?:[-'][A-Za-z]+)*[.,!?]*/g) || [];
const WORDS = wordsRaw.map((w, i) => ({ w: punctTokens[i] || w.w, s: w.s, e: w.e }));
const SHOTS = [
  { s: 0,     e: 4.91,  f: [540, 1050] },  // 1 wide: one blanket
  { s: 4.91,  e: 8.54,  f: [600, 1050] },  // 2 broken heating
  { s: 8.54,  e: 11.8,  f: [540, 1250] },  // 3 burrito roll
  { s: 11.8,  e: 15.05, f: [540, 1250] },  // 4 stolen blanket
  { s: 15.05, e: 19.0,  f: [540, 1100] },  // 5 shifts
  { s: 19.0,  e: 23.4,  f: [560, 1000] },  // 6 orb heater close
  { s: 23.4,  e: 27.43, f: [540, 1150] },  // 7 warm side rush
  { s: 27.43, e: 32.98, f: [540, 1200] },  // 8 reversal: sleep stealing
  { s: 32.98, e: 38.21, f: [540, 1100] },  // 9 heating back, too hot
  { s: 38.21, e: 43.5,  f: [540, 1050] },  // 10 shrug ending
];
function shotAt(t) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].s) i = k;
  const sh = SHOTS[i], local = t - sh.s;
  return { i, sh, k: clamp(local / (sh.e - sh.s)), local };
}

// ---------- svg helpers ----------
const star = (cx, cy, r, rot = 0, sy = 1) => {
  let pts = "";
  for (let i = 0; i < 8; i++) {
    const rad = (i % 2 ? r * 0.24 : r), a = (rot + i * 45) * D2R;
    pts += `${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad * sy).toFixed(1)} `;
  }
  return `<polygon points="${pts}" fill="url(#starGrad)"/>`;
};
const line = (x1, y1, x2, y2, w, col, op = 1) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
const limb = (pts, w, col) =>
  `<polyline points="${pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// arm from shoulder: angles in deg, 0 = straight down, + = outward (side=+1 right, -1 left)
function armPts(sx, sy, side, a1, a2, l1, l2) {
  const d = (a) => [side * Math.sin(a * D2R), Math.cos(a * D2R)];
  const [dx1, dy1] = d(a1), [dx2, dy2] = d(a2);
  const ex = sx + dx1 * l1, ey = sy + dy1 * l1;
  return [[sx, sy], [ex, ey], [ex + dx2 * l2, ey + dy2 * l2]];
}
const ellipseArc = (cx, cy, rx, ry, rotDeg, a0, a1, n = 24) => {
  const r = rotDeg * D2R, pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * D2R;
    const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
    pts.push(`${(cx + ex * Math.cos(r) - ey * Math.sin(r)).toFixed(1)},${(cy + ex * Math.sin(r) + ey * Math.cos(r)).toFixed(1)}`);
  }
  return pts.join(" ");
};

// ---------- AROX (detailed, code-drawn) ----------
function drawAROX(o) {
  const { x, y, h, t, expr = "calm", pose, tilt = 0, orbGlow = 0 } = o;
  const bob = Math.sin(t * 1.7) * h * 0.012;
  const cy0 = y + bob;
  const hx = x, hy = cy0 - h * 0.79, hr = h * 0.165;
  const ringSpeed = expr === "excited" ? 2.2 : expr === "worried" ? 1.4 : 0.5;
  const ringRot = -16 + Math.sin(t * ringSpeed) * 5;
  const sleeve = (side, ang) => {
    const [a1, a2] = side < 0 ? pose.l : pose.r;
    const sx = x + side * h * 0.145, sy = cy0 - h * 0.55;
    const pts = armPts(sx, sy, side, a1, a2, h * 0.20, h * 0.19);
    const hand = pts[2];
    let s = limb(pts, h * 0.082, "#241a38") + limb(pts, h * 0.058, "#171126");
    s += `<circle cx="${hand[0]}" cy="${hand[1]}" r="${h * 0.034}" fill="#0b0b14"/>`;
    return { svg: s, hand };
  };
  const aL = sleeve(-1), aR = sleeve(1);
  // orb at right hand
  let orb = "";
  if (orbGlow > 0.01) {
    const [ox, oy] = aR.hand, orr = h * 0.062;
    orb = `<circle cx="${ox}" cy="${oy}" r="${h * 0.20}" fill="url(#glowGrad)" opacity="${0.25 + 0.55 * orbGlow}"/>
      <ellipse cx="${ox}" cy="${oy}" rx="${orr * 1.9}" ry="${orr * 0.55}" fill="none" stroke="#c9a6ff" stroke-width="${h * 0.010}" transform="rotate(${-16 + Math.sin(t * 2) * 6} ${ox} ${oy})"/>
      <circle cx="${ox}" cy="${oy}" r="${orr}" fill="url(#orbGrad)"/>
      <ellipse cx="${ox - orr * 0.35}" cy="${oy - orr * 0.4}" rx="${orr * 0.32}" ry="${orr * 0.2}" fill="#ffffff" opacity="0.85"/>`;
  }
  // ribbons (behind robe)
  let rib = "";
  for (const side of [-1, 1]) {
    const sway = Math.sin(t * 2.1 + side * 1.7) * h * 0.045;
    const x0 = x + side * h * 0.15, y0 = cy0 - h * 0.36;
    rib += `<path d="M ${x0} ${y0} C ${x0 + side * h * 0.16 + sway} ${y0 + h * 0.18}, ${x0 + side * h * 0.10 - sway} ${y0 + h * 0.34}, ${x0 + side * h * 0.20 + sway * 1.4} ${y0 + h * 0.48}" fill="none" stroke="#3b2a63" stroke-width="${h * 0.026}" stroke-linecap="round"/>`;
    rib += `<path d="M ${x0} ${y0} C ${x0 + side * h * 0.16 + sway} ${y0 + h * 0.18}, ${x0 + side * h * 0.10 - sway} ${y0 + h * 0.34}, ${x0 + side * h * 0.20 + sway * 1.4} ${y0 + h * 0.48}" fill="none" stroke="#7c4dff" stroke-width="${h * 0.008}" stroke-linecap="round" opacity="0.8"/>`;
  }
  // robe body with wavy hem
  const hem = [];
  for (let i = 0; i <= 8; i++) {
    const px = x - h * 0.27 + (h * 0.54 * i) / 8;
    hem.push(`${px.toFixed(1)},${(cy0 - Math.abs(Math.sin(i * 1.4 + t * 1.8)) * h * 0.018).toFixed(1)}`);
  }
  const robe = `<path d="M ${x - h * 0.165} ${cy0 - h * 0.62} C ${x - h * 0.23} ${cy0 - h * 0.30}, ${x - h * 0.27} ${cy0 - h * 0.10}, ${hem[0]} L ${hem.join(" L ")} C ${x + h * 0.27} ${cy0 - h * 0.10}, ${x + h * 0.23} ${cy0 - h * 0.30}, ${x + h * 0.165} ${cy0 - h * 0.62} C ${x + h * 0.07} ${cy0 - h * 0.68}, ${x - h * 0.07} ${cy0 - h * 0.68}, ${x - h * 0.165} ${cy0 - h * 0.62} Z" fill="url(#robeGrad)" stroke="#57428a" stroke-width="${h * 0.008}"/>`;
  const panel = `<path d="M ${x - h * 0.07} ${cy0 - h * 0.60} L ${x + h * 0.07} ${cy0 - h * 0.60} L ${x + h * 0.045} ${cy0 - h * 0.20} L ${x - h * 0.045} ${cy0 - h * 0.20} Z" fill="#2e2150" opacity="0.85"/>`;
  const pendant = `<polygon points="${x},${cy0 - h * 0.53} ${x + h * 0.035},${cy0 - h * 0.475} ${x},${cy0 - h * 0.42} ${x - h * 0.035},${cy0 - h * 0.475}" fill="url(#starGrad)" stroke="#d8c4ff" stroke-width="${h * 0.006}"/>`;
  const collar = `<polygon points="${x - h * 0.20},${cy0 - h * 0.68} ${x + h * 0.20},${cy0 - h * 0.68} ${x + h * 0.09},${cy0 - h * 0.55} ${x - h * 0.09},${cy0 - h * 0.55}" fill="#191024" stroke="#6d4db3" stroke-width="${h * 0.007}"/>`;
  // head + face
  let face = "";
  if (expr === "worried") face = star(hx - hr * 0.38, hy, hr * 0.20) + star(hx + hr * 0.38, hy, hr * 0.20);
  else if (expr === "annoyed") face = `<g transform="rotate(24 ${hx} ${hy})">${star(hx, hy, hr * 0.48, 0, 0.55)}</g>`;
  else if (expr === "excited") face = `<g transform="translate(${hx} ${hy}) rotate(${(t * 150) % 360}) scale(1.12) translate(${-hx} ${-hy})">${star(hx, hy, hr * 0.50)}</g>`;
  else if (expr === "sad") face = `<g opacity="0.55">${star(hx, hy, hr * 0.34, 180, 0.8)}</g>`;
  else if (expr === "flat") face = star(hx, hy, hr * 0.44, 0, 0.28);
  else face = star(hx, hy, hr * 0.46);
  const head = `<ellipse cx="${hx}" cy="${hy}" rx="${hr * 1.85}" ry="${hr * 0.42}" fill="none" stroke="#a87fe8" stroke-width="${h * 0.013}" opacity="0.85" transform="rotate(${ringRot} ${hx} ${hy})"/>`
    + `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="url(#headGrad)"/>`
    + `<polyline points="${ellipseArc(hx, hy, hr * 1.85, hr * 0.42, ringRot, 15, 165)}" fill="none" stroke="#c9a6ff" stroke-width="${h * 0.015}" stroke-linecap="round"/>`
    + `<ellipse cx="${hx - hr * 0.38}" cy="${hy - hr * 0.45}" rx="${hr * 0.34}" ry="${hr * 0.18}" fill="#ffffff" opacity="0.5" transform="rotate(-24 ${hx - hr * 0.38} ${hy - hr * 0.45})"/>`
    + `<circle cx="${hx}" cy="${hy}" r="${hr * 0.95}" fill="url(#glowGrad)" opacity="0.35"/>${face}`;
  return `<g transform="rotate(${tilt} ${x} ${y})">${rib}${robe}${panel}${collar}${pendant}${aL.svg}${aR.svg}${head}${orb}</g>`;
}

// ---------- humans (guide stickmen) ----------
const SCHEMES = {
  f1: { body: "#3f6fd8", bodyD: "#2c52a8", hair: "glasses" },
  f2: { body: "#3da35d", bodyD: "#2a7a42", hair: "bun" },
  f3: { body: "#d84f3f", bodyD: "#a83a2e", hair: "beanie" },
};
function drawHuman(o) {
  const { x, y, h, t, who, pose = "sit", expr = "sad", lean = 0, shiver = 0, fan = 0 } = o;
  const S = SCHEMES[who];
  const shX = shiver ? Math.sin(t * 26 + x) * 2.2 : 0;
  const gy = y, hipY = gy - h * (pose === "stand" ? 0.46 : pose === "lie" ? 0.30 : 0.34);
  const shY = hipY - h * 0.34, headC = [x + shX, shY - h * 0.20], hr = h * 0.135;
  // legs
  let legs = "";
  if (pose === "stand") {
    legs = limb([[x - h * 0.07, hipY], [x - h * 0.09, hipY + h * 0.24], [x - h * 0.10, gy]], h * 0.030, "#14141c")
         + limb([[x + h * 0.07, hipY], [x + h * 0.09, hipY + h * 0.24], [x + h * 0.10, gy]], h * 0.030, "#14141c");
  } else if (pose === "floor") {
    legs = limb([[x - h * 0.07, hipY], [x - h * 0.16, hipY + h * 0.05], [x - h * 0.15, gy]], h * 0.030, "#14141c")
         + limb([[x + h * 0.07, hipY], [x + h * 0.16, hipY + h * 0.05], [x + h * 0.15, gy]], h * 0.030, "#14141c");
  } else { // sit on sofa
    legs = limb([[x - h * 0.07, hipY], [x - h * 0.15, hipY + h * 0.02], [x - h * 0.14, gy]], h * 0.030, "#14141c")
         + limb([[x + h * 0.07, hipY], [x + h * 0.15, hipY + h * 0.02], [x + h * 0.14, gy]], h * 0.030, "#14141c");
  }
  // arms by pose
  const shL = [x - h * 0.13, shY + h * 0.04], shR = [x + h * 0.13, shY + h * 0.04];
  let armsPose = { l: [18, 25], r: [18, 25] };
  if (pose === "hug" || pose === "blanket") armsPose = { l: [55, 78], r: [55, 78] };
  else if (pose === "cross") armsPose = { l: [24, -52], r: [24, -52] };
  else if (pose === "queue") armsPose = { l: [12, 30], r: [12, 30] };
  else if (pose === "phone") armsPose = { l: [20, 30], r: [58, 96] };
  else if (pose === "fan") armsPose = { l: [95 + Math.sin(t * 11) * 20, 120], r: [95 + Math.sin(t * 11 + 1) * 20, 120] };
  else if (pose === "tugL") armsPose = { l: [70, 60], r: [82, 70] };
  else if (pose === "tugR") armsPose = { l: [82, 70], r: [70, 60] };
  else if (pose === "smug") armsPose = { l: [30, -70], r: [30, -70] };
  const aL = armPts(shL[0], shL[1], -1, ...armsPose.l, h * 0.19, h * 0.17);
  const aR = armPts(shR[0], shR[1], 1, ...armsPose.r, h * 0.19, h * 0.17);
  let arms = limb(aL, h * 0.028, "#14141c") + limb(aR, h * 0.028, "#14141c");
  if (pose === "phone") {
    const hand = aR[2];
    arms += `<rect x="${hand[0] - h * 0.035}" y="${hand[1] - h * 0.10}" width="${h * 0.07}" height="${h * 0.12}" rx="${h * 0.015}" fill="#1b1e2c" stroke="#8fa0c0" stroke-width="${h * 0.008}" transform="rotate(-12 ${hand[0]} ${hand[1]})"/>`;
  }
  // torso bean
  const torso = `<path d="M ${x - h * 0.155} ${hipY} C ${x - h * 0.19} ${hipY - h * 0.22}, ${x - h * 0.15} ${shY - h * 0.05}, ${x} ${shY - h * 0.06} C ${x + h * 0.15} ${shY - h * 0.05}, ${x + h * 0.19} ${hipY - h * 0.22}, ${x + h * 0.155} ${hipY} Z" fill="${S.body}" stroke="#14141c" stroke-width="${h * 0.010}"/>
    <path d="M ${x + h * 0.06} ${shY - h * 0.04} C ${x + h * 0.16} ${hipY - h * 0.20}, ${x + h * 0.15} ${hipY - h * 0.05}, ${x + h * 0.10} ${hipY} L ${x + h * 0.04} ${hipY} Z" fill="${S.bodyD}" opacity="0.55"/>`;
  // head + face
  const [hx, hy] = headC;
  let face = "";
  const eyeY = hy - hr * 0.08;
  if (expr === "happy") face = `<path d="M ${hx - hr * 0.45} ${eyeY} Q ${hx - hr * 0.28} ${eyeY - hr * 0.22} ${hx - hr * 0.12} ${eyeY}" fill="none" stroke="#14141c" stroke-width="${hr * 0.14}" stroke-linecap="round"/><path d="M ${hx + hr * 0.12} ${eyeY} Q ${hx + hr * 0.28} ${eyeY - hr * 0.22} ${hx + hr * 0.45} ${eyeY}" fill="none" stroke="#14141c" stroke-width="${hr * 0.14}" stroke-linecap="round"/><path d="M ${hx - hr * 0.25} ${hy + hr * 0.30} Q ${hx} ${hy + hr * 0.52} ${hx + hr * 0.25} ${hy + hr * 0.30}" fill="none" stroke="#14141c" stroke-width="${hr * 0.13}" stroke-linecap="round"/>`;
  else if (expr === "cold") face = `<path d="M ${hx - hr * 0.42} ${eyeY - hr * 0.08} L ${hx - hr * 0.14} ${eyeY + hr * 0.08} L ${hx - hr * 0.42} ${eyeY + hr * 0.24}" fill="none" stroke="#14141c" stroke-width="${hr * 0.12}" stroke-linecap="round" stroke-linejoin="round"/><path d="M ${hx + hr * 0.42} ${eyeY - hr * 0.08} L ${hx + hr * 0.14} ${eyeY + hr * 0.08} L ${hx + hr * 0.42} ${eyeY + hr * 0.24}" fill="none" stroke="#14141c" stroke-width="${hr * 0.12}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${hx - hr * 0.3},${hy + hr * 0.38} ${hx - hr * 0.15},${hy + hr * 0.28} ${hx},${hy + hr * 0.38} ${hx + hr * 0.15},${hy + hr * 0.28} ${hx + hr * 0.3},${hy + hr * 0.38}" fill="none" stroke="#14141c" stroke-width="${hr * 0.10}" stroke-linejoin="round"/>`;
  else if (expr === "sleepy") face = `<path d="M ${hx - hr * 0.42} ${eyeY} Q ${hx - hr * 0.28} ${eyeY + hr * 0.14} ${hx - hr * 0.12} ${eyeY}" fill="none" stroke="#14141c" stroke-width="${hr * 0.12}" stroke-linecap="round"/><path d="M ${hx + hr * 0.12} ${eyeY} Q ${hx + hr * 0.28} ${eyeY + hr * 0.14} ${hx + hr * 0.42} ${eyeY}" fill="none" stroke="#14141c" stroke-width="${hr * 0.12}" stroke-linecap="round"/><ellipse cx="${hx}" cy="${hy + hr * 0.36}" rx="${hr * 0.12}" ry="${hr * 0.16}" fill="#14141c"/><text x="${hx + hr * 0.75}" y="${hy - hr * 0.55}" font-size="${hr * 0.55}" fill="#8fa0c0" font-family="DejaVu Sans" font-weight="700">z</text>`;
  else if (expr === "hot") face = `<circle cx="${hx - hr * 0.28}" cy="${eyeY}" r="${hr * 0.09}" fill="#14141c"/><circle cx="${hx + hr * 0.28}" cy="${eyeY}" r="${hr * 0.09}" fill="#14141c"/><path d="M ${hx - hr * 0.42} ${eyeY - hr * 0.28} L ${hx - hr * 0.12} ${eyeY - hr * 0.16}" stroke="#14141c" stroke-width="${hr * 0.11}" stroke-linecap="round"/><path d="M ${hx + hr * 0.42} ${eyeY - hr * 0.28} L ${hx + hr * 0.12} ${eyeY - hr * 0.16}" stroke="#14141c" stroke-width="${hr * 0.11}" stroke-linecap="round"/><ellipse cx="${hx}" cy="${hy + hr * 0.36}" rx="${hr * 0.20}" ry="${hr * 0.24}" fill="#14141c"/><ellipse cx="${hx + hr * 0.62}" cy="${hy - hr * 0.35}" rx="${hr * 0.11}" ry="${hr * 0.2}" fill="#7cc4ff"/><ellipse cx="${hx - hr * 0.68}" cy="${hy - hr * 0.2}" rx="${hr * 0.10}" ry="${hr * 0.18}" fill="#7cc4ff"/>`;
  else if (expr === "surprised") face = `<circle cx="${hx - hr * 0.28}" cy="${eyeY}" r="${hr * 0.11}" fill="#14141c"/><circle cx="${hx + hr * 0.28}" cy="${eyeY}" r="${hr * 0.11}" fill="#14141c"/><ellipse cx="${hx}" cy="${hy + hr * 0.38}" rx="${hr * 0.16}" ry="${hr * 0.22}" fill="#14141c"/>`;
  else face = `<circle cx="${hx - hr * 0.28}" cy="${eyeY}" r="${hr * 0.09}" fill="#14141c"/><circle cx="${hx + hr * 0.28}" cy="${eyeY}" r="${hr * 0.09}" fill="#14141c"/><path d="M ${hx - hr * 0.44} ${eyeY - hr * 0.26} L ${hx - hr * 0.14} ${eyeY - hr * 0.14}" stroke="#14141c" stroke-width="${hr * 0.11}" stroke-linecap="round"/><path d="M ${hx + hr * 0.44} ${eyeY - hr * 0.26} L ${hx + hr * 0.14} ${eyeY - hr * 0.14}" stroke="#14141c" stroke-width="${hr * 0.11}" stroke-linecap="round"/><path d="M ${hx - hr * 0.22} ${hy + hr * 0.42} Q ${hx} ${hy + hr * 0.28} ${hx + hr * 0.22} ${hy + hr * 0.42}" fill="none" stroke="#14141c" stroke-width="${hr * 0.11}" stroke-linecap="round"/>`;
  let hair = "";
  if (S.hair === "glasses") hair = `<path d="M ${hx - hr} ${hy - hr * 0.25} A ${hr} ${hr} 0 0 1 ${hx + hr} ${hy - hr * 0.25} L ${hx + hr * 0.82} ${hy - hr * 0.52} A ${hr * 0.82} ${hr * 0.82} 0 0 0 ${hx - hr * 0.82} ${hy - hr * 0.52} Z" fill="#6b4423"/><circle cx="${hx - hr * 0.28}" cy="${eyeY}" r="${hr * 0.24}" fill="none" stroke="#14141c" stroke-width="${hr * 0.07}"/><circle cx="${hx + hr * 0.28}" cy="${eyeY}" r="${hr * 0.24}" fill="none" stroke="#14141c" stroke-width="${hr * 0.07}"/><line x1="${hx - hr * 0.04}" y1="${eyeY}" x2="${hx + hr * 0.04}" y2="${eyeY}" stroke="#14141c" stroke-width="${hr * 0.07}"/>`;
  else if (S.hair === "bun") hair = `<path d="M ${hx - hr} ${hy - hr * 0.2} A ${hr} ${hr} 0 0 1 ${hx + hr} ${hy - hr * 0.2} L ${hx + hr * 0.8} ${hy - hr * 0.55} A ${hr * 0.8} ${hr * 0.8} 0 0 0 ${hx - hr * 0.8} ${hy - hr * 0.55} Z" fill="#2b2118"/><circle cx="${hx + hr * 0.55}" cy="${hy - hr * 1.05}" r="${hr * 0.38}" fill="#2b2118"/>`;
  else hair = `<path d="M ${hx - hr * 1.02} ${hy - hr * 0.18} A ${hr * 1.02} ${hr * 1.02} 0 0 1 ${hx + hr * 1.02} ${hy - hr * 0.18} Z" fill="#8c2f26"/><rect x="${hx - hr * 1.08}" y="${hy - hr * 0.34}" width="${hr * 2.16}" height="${hr * 0.26}" rx="${hr * 0.12}" fill="#5e1f1a"/>`;
  const head = `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="url(#skinGrad)" stroke="#14141c" stroke-width="${h * 0.010}"/>${hair}${face}`;
  return `<g transform="rotate(${lean} ${x} ${gy})">${legs}${torso}${arms}${head}</g>`;
}

// ---------- set ----------
function setSVG(t, o = {}) {
  const { steam = 0, frost = 1 } = o;
  const rnd = mulberry(7);
  let stars = "";
  for (let i = 0; i < 42; i++) {
    const sx = 640 + rnd() * 320, sy = 270 + rnd() * 480;
    stars += `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(1 + rnd() * 1.8).toFixed(1)}" fill="#dfe9ff" opacity="${(0.35 + 0.6 * Math.abs(Math.sin(t * 0.9 + i))).toFixed(2)}"/>`;
  }
  let dust = "";
  const rnd2 = mulberry(21);
  for (let i = 0; i < 20; i++) {
    const dx = (rnd2() * W + t * 7) % W, dy = (rnd2() * H + Math.sin(t * 0.6 + i) * 14) % H;
    dust += `<circle cx="${dx.toFixed(0)}" cy="${dy.toFixed(0)}" r="${(1 + rnd2() * 2).toFixed(1)}" fill="#ffe8b4" opacity="0.25"/>`;
  }
  let steamEls = "";
  if (steam > 0.02) for (let i = 0; i < 7; i++) {
    const cyc = ((t * 0.55 + i / 7) % 1);
    const sx = 700 + (i % 4) * 75 + Math.sin(t * 2 + i * 2.1) * 8, sy = 1060 - cyc * 190;
    steamEls += `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(10 + cyc * 26).toFixed(0)}" fill="#ffffff" opacity="${((1 - cyc) * 0.30 * steam).toFixed(2)}"/>`;
  }
  const lampGlow = 0.9 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 13.7) * 0.03;
  return `
  <rect width="${W}" height="1185" fill="url(#wallGrad)"/>
  <rect y="1120" width="${W}" height="70" fill="#232c4a"/>
  <polygon points="0,1185 ${W},1185 ${W},1920 0,1920" fill="url(#floorGrad)"/>
  ${[1450, 1620, 1810].map((yy, i) => `<line x1="0" y1="${yy}" x2="${W}" y2="${yy}" stroke="#241408" stroke-width="5" opacity="${0.35 - i * 0.06}"/>`).join("")}
  ${[0, 180, 360, 540, 720, 900, 1080].map((xx) => `<line x1="${540 + (xx - 540) * 0.35}" y1="1185" x2="${xx}" y2="1920" stroke="#241408" stroke-width="4" opacity="0.28"/>`).join("")}
  <ellipse cx="540" cy="1600" rx="395" ry="108" fill="#3b2d5e"/><ellipse cx="540" cy="1600" rx="330" ry="86" fill="none" stroke="#8f7bd8" stroke-width="5" opacity="0.7"/><ellipse cx="540" cy="1600" rx="235" ry="58" fill="none" stroke="#c9a6ff" stroke-width="4" opacity="0.5"/>
  <!-- window -->
  <g><rect x="628" y="238" width="372" height="548" rx="28" fill="#0d1120" stroke="#46538a" stroke-width="10"/>
  <clipPath id="winClip"><rect x="644" y="254" width="340" height="516" rx="20"/></clipPath>
  <g clip-path="url(#winClip)"><rect x="644" y="254" width="340" height="516" fill="url(#skyGrad)"/>${stars}
  <circle cx="892" cy="332" r="44" fill="#f4ecd8"/><circle cx="876" cy="320" r="38" fill="#efe3c2"/>
  <polygon points="644,770 720,660 790,720 860,650 984,770" fill="#131a30"/>
  <circle cx="700" cy="300" r="60" fill="#ffffff" opacity="${0.20 * frost}"/><circle cx="950" cy="760" r="70" fill="#ffffff" opacity="${0.16 * frost}"/></g>
  <line x1="814" y1="254" x2="814" y2="770" stroke="#0d1120" stroke-width="12"/></g>
  <!-- picture + shelf left -->
  <rect x="86" y="300" width="176" height="238" rx="10" fill="#101527" stroke="#54639c" stroke-width="7"/>
  <circle cx="174" cy="400" r="34" fill="#8f6fe8"/><ellipse cx="174" cy="400" rx="62" ry="16" fill="none" stroke="#c9a6ff" stroke-width="5" transform="rotate(-14 174 400)"/>
  <!-- lamp -->
  <ellipse cx="148" cy="980" rx="150" ry="170" fill="url(#lampGlowGrad)" opacity="${lampGlow.toFixed(2)}"/>
  <rect x="142" y="990" width="12" height="330" fill="#2c2c38"/><ellipse cx="148" cy="1330" rx="46" ry="12" fill="#2c2c38"/>
  <polygon points="96,880 200,880 182,992 114,992" fill="#ffd9a0" stroke="#8a6a3a" stroke-width="5"/>
  <!-- sofa -->
  <g><rect x="232" y="1032" width="616" height="250" rx="42" fill="#10131f"/>
  <rect x="252" y="1002" width="576" height="238" rx="40" fill="url(#sofaGrad)" stroke="#16222b" stroke-width="6"/>
  ${[300, 490, 680].map((cx) => `<rect x="${cx}" y="1036" width="160" height="170" rx="30" fill="#54707e" stroke="#24363f" stroke-width="5"/>`).join("")}
  <rect x="252" y="1180" width="576" height="86" rx="30" fill="#48626f" stroke="#24363f" stroke-width="5"/>
  <rect x="196" y="1060" width="82" height="246" rx="34" fill="#3d5765" stroke="#16222b" stroke-width="6"/>
  <rect x="802" y="1060" width="82" height="246" rx="34" fill="#3d5765" stroke="#16222b" stroke-width="6"/>
  <rect x="300" y="1090" width="74" height="74" rx="16" fill="#c99a3f" transform="rotate(-10 337 1127)"/>
  <rect x="700" y="1090" width="74" height="74" rx="16" fill="#7c5cc9" transform="rotate(12 737 1127)"/></g>
  <!-- radiator -->
  <g><rect x="648" y="1086" width="340" height="140" rx="18" fill="#c6ccd8" stroke="#7d8496" stroke-width="6"/>
  ${[0, 46, 92, 138, 184, 230, 276].map((dx) => `<rect x="${662 + dx}" y="1104" width="22" height="104" rx="10" fill="#9aa2b4"/>`).join("")}${steamEls}</g>
  ${dust}`;
}
const DEFS = `
<defs>
<linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#39466e"/><stop offset="1" stop-color="#1b233f"/></linearGradient>
<linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5638"/><stop offset="1" stop-color="#43301f"/></linearGradient>
<linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1030"/><stop offset="1" stop-color="#2c3d78"/></linearGradient>
<linearGradient id="sofaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c7c8c"/><stop offset="1" stop-color="#334c59"/></linearGradient>
<linearGradient id="blanketGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93a5c8"/><stop offset="1" stop-color="#5f708f"/></linearGradient>
<linearGradient id="robeGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33254f"/><stop offset="0.55" stop-color="#181126"/><stop offset="1" stop-color="#0d0a18"/></linearGradient>
<radialGradient id="headGrad" cx="0.35" cy="0.30" r="0.85"><stop offset="0" stop-color="#55556e"/><stop offset="0.45" stop-color="#1c1c2a"/><stop offset="1" stop-color="#050508"/></radialGradient>
<radialGradient id="skinGrad" cx="0.4" cy="0.32" r="0.85"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e3ee"/></radialGradient>
<radialGradient id="starGrad"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#d8b4fe"/><stop offset="1" stop-color="#8b3dff"/></radialGradient>
<radialGradient id="orbGrad" cx="0.35" cy="0.32" r="0.9"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#d8b4fe"/><stop offset="1" stop-color="#6d1fd1"/></radialGradient>
<radialGradient id="glowGrad"><stop offset="0" stop-color="#c084fc" stop-opacity="0.85"/><stop offset="1" stop-color="#c084fc" stop-opacity="0"/></radialGradient>
<radialGradient id="lampGlowGrad"><stop offset="0" stop-color="#ffca7a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffca7a" stop-opacity="0"/></radialGradient>
<radialGradient id="vigGrad" cx="0.5" cy="0.46" r="0.75"><stop offset="0.55" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.38"/></radialGradient>
</defs>`;

// blanket props
const blanketFolded = (x, y, w2) => `<g><rect x="${x - w2}" y="${y}" width="${w2 * 2}" height="34" rx="16" fill="url(#blanketGrad)" stroke="#39465f" stroke-width="4"/><rect x="${x - w2 * 0.8}" y="${y - 26}" width="${w2 * 1.6}" height="30" rx="15" fill="#7e90b5" stroke="#39465f" stroke-width="4"/></g>`;
function blanketBurrito(cx, cy, len, wid, rot, t) {
  let folds = "";
  for (let i = 1; i < 6; i++) folds += `<path d="M ${-len / 2 + (len * i) / 6} ${-wid / 2 + 8} Q ${-len / 2 + (len * i) / 6 + 12} 0 ${-len / 2 + (len * i) / 6} ${wid / 2 - 8}" fill="none" stroke="#43536f" stroke-width="6" opacity="0.7"/>`;
  const faces = [0, 1, 2].map(i => `<circle cx="${len / 2 - 6 - i * 4}" cy="${-wid * 0.18 + i * wid * 0.2}" r="${wid * 0.17}" fill="url(#skinGrad)" stroke="#14141c" stroke-width="4"/><circle cx="${len / 2 - 14 - i * 4}" cy="${-wid * 0.18 + i * wid * 0.2 - 3}" r="3.5" fill="#14141c"/><circle cx="${len / 2 + 2 - i * 4}" cy="${-wid * 0.18 + i * wid * 0.2 - 3}" r="3.5" fill="#14141c"/>`).join("");
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><rect x="${-len / 2}" y="${-wid / 2}" width="${len}" height="${wid}" rx="${wid / 2}" fill="url(#blanketGrad)" stroke="#39465f" stroke-width="6"/>${folds}<ellipse cx="${len / 2}" cy="0" rx="${wid * 0.34}" ry="${wid * 0.46}" fill="#aebdd8" stroke="#39465f" stroke-width="5"/>${faces}</g>`;
}
const shadow = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.16}" fill="#000000" opacity="0.30"/>`;

// ---------- shots ----------
function shotContent(idx, t, local, k) {
  const P = {
    down: { l: [16, 22], r: [16, 22] },
    crossed: { l: [26, -58], r: [26, -58] },
    shrug: { l: [112, 138], r: [112, 138] },
    present: { l: [20, 30], r: [62, 84] },
    wide: { l: [58, 74], r: [58, 74] },
    forehead: { l: [18, 26], r: [128, 150] },
  };
  switch (idx) {
    case 0: return { steam: 0, frost: 1, svg:
      shadow(330, 1345, 170) + shadow(660, 1330, 270)
      + drawHuman({ x: 512, y: 1310, h: 430, t, who: "f1", pose: "sit", expr: "cold", lean: 5, shiver: 1 })
      + drawHuman({ x: 666, y: 1310, h: 430, t, who: "f2", pose: "sit", expr: "cold", lean: 4, shiver: 1 })
      + drawHuman({ x: 820, y: 1310, h: 430, t, who: "f3", pose: "sit", expr: "cold", lean: 5, shiver: 1 })
      + blanketFolded(666, 1322, 155)
      + drawAROX({ x: 322, y: 1360, h: 580, t, expr: "worried", pose: P.down, tilt: -4 }) };
    case 1: return { steam: 0.06, frost: 1, svg:
      shadow(330, 1530, 130) + shadow(770, 1370, 180)
      + drawHuman({ x: 330, y: 1540, h: 540, t, who: "f1", pose: "phone", expr: "sad" })
      + drawAROX({ x: 775, y: 1390, h: 560, t, expr: "sad", pose: P.forehead, tilt: 7 }) };
    case 2: {
      const roll = Math.sin(local * 2.2) * 5;
      return { steam: 0, frost: 0.8, svg:
        shadow(540, 1560, 320) + blanketBurrito(540 + Math.sin(local * 1.1) * 16, 1420, 560, 185, -7 + roll, t)
        + drawAROX({ x: 285, y: 1180, h: 500, t, expr: "worried", pose: P.wide, tilt: -5 }) };
    }
    case 3: {
      const sep = ss(0, 1.1, local);
      return { steam: 0, frost: 0.8, svg:
        shadow(760, 1480, 200) + shadow(420, 1560, 260)
        + drawHuman({ x: 430, y: 1560, h: 480, t, who: "f1", pose: "floor", expr: "cold", lean: -6, shiver: 1 })
        + drawHuman({ x: 560, y: 1580, h: 460, t, who: "f2", pose: "floor", expr: "cold", lean: 5, shiver: 1 })
        + `<g transform="rotate(${-24 + sep * 6} 770 1240)"><rect x="600" y="1080" width="330" height="300" rx="90" fill="url(#blanketGrad)" stroke="#39465f" stroke-width="7"/>${[0, 1, 2, 3].map(i => `<path d="M ${650 + i * 70} 1100 Q ${675 + i * 70} 1230 ${650 + i * 70} 1360" fill="none" stroke="#43536f" stroke-width="7" opacity="0.7"/>`).join("")}</g>`
        + drawHuman({ x: 770, y: 1400, h: 480, t, who: "f3", pose: "hug", expr: "sleepy", lean: 8 })
        + drawAROX({ x: 300, y: 1170, h: 480, t, expr: "flat", pose: P.crossed, tilt: 3 }) };
    }
    case 4: return { steam: 0, frost: 0.7, svg:
      shadow(560, 1360, 240) + shadow(300, 1540, 150) + shadow(830, 1545, 150)
      + drawHuman({ x: 300, y: 1550, h: 520, t, who: "f1", pose: "queue", expr: "sad" })
      + drawHuman({ x: 725, y: 1550, h: 520, t, who: "f3", pose: "queue", expr: "sad" })
      + `<rect x="430" y="1040" width="230" height="260" rx="60" fill="url(#blanketGrad)" stroke="#39465f" stroke-width="6"/>`
      + drawHuman({ x: 545, y: 1330, h: 460, t, who: "f2", pose: "smug", expr: "happy" })
      + drawAROX({ x: 935, y: 1230, h: 520, t, expr: "calm", pose: P.crossed, tilt: -3 }) };
    case 5: {
      const g = ss(0.15, 1.4, local);
      return { steam: 0, frost: 0.5, svg:
        shadow(360, 1400, 170)
        + drawHuman({ x: 335, y: 1410, h: 500, t, who: "f1", pose: "queue", expr: "happy" })
        + drawAROX({ x: 600, y: 1330, h: 640, t, expr: "excited", pose: P.present, orbGlow: g }) };
    }
    case 6: return { steam: 0, frost: 0.4, svg:
      shadow(540, 1420, 330)
      + drawHuman({ x: 285, y: 1500, h: 520, t, who: "f3", pose: "stand", expr: "cold", shiver: 1 })
      + drawHuman({ x: 790, y: 1500, h: 520, t, who: "f1", pose: "stand", expr: "hot" })
      + drawHuman({ x: 920, y: 1470, h: 490, t, who: "f2", pose: "stand", expr: "hot" })
      + drawAROX({ x: 540, y: 1310, h: 580, t, expr: "flat", pose: P.present, orbGlow: 1 }) };
    case 7: {
      const tug = Math.sin(t * 2.4) * 10;
      return { steam: 0, frost: 0.3, svg:
        shadow(310, 1520, 190) + shadow(540, 1500, 180) + shadow(785, 1520, 190)
        + `<path d="M 250 ${1190 + tug * 0.3} Q 540 ${1300 + Math.sin(t * 2.4) * 14} 830 ${1190 - tug * 0.3} L 830 ${1330 - tug * 0.3} Q 540 ${1420 + Math.sin(t * 2.4) * 14} 250 ${1330 + tug * 0.3} Z" fill="url(#blanketGrad)" stroke="#39465f" stroke-width="6"/>`
        + drawAROX({ x: 540, y: 1080, h: 470, t, expr: "flat", pose: P.crossed, tilt: 2 })
        + drawHuman({ x: 300, y: 1560, h: 500, t, who: "f1", pose: "tugL", expr: "sleepy", lean: -13 + tug * 0.35 })
        + drawHuman({ x: 545, y: 1580, h: 480, t, who: "f2", pose: "hug", expr: "sleepy", lean: Math.sin(t * 2.4 + 1) * 3 })
        + drawHuman({ x: 790, y: 1560, h: 500, t, who: "f3", pose: "tugR", expr: "sleepy", lean: 13 - tug * 0.35 }) };
    }
    case 8: {
      const st = ss(0, 1.6, local);
      return { steam: st, frost: 0.12, svg:
        shadow(560, 1400, 280)
        + blanketFolded(555, 1445, 180)
        + drawHuman({ x: 560, y: 1330, h: 440, t, who: "f1", pose: "fan", expr: "hot" })
        + drawHuman({ x: 700, y: 1330, h: 430, t, who: "f2", pose: "fan", expr: "hot" })
        + drawHuman({ x: 420, y: 1330, h: 430, t, who: "f3", pose: "fan", expr: "hot" })
        + drawAROX({ x: 895, y: 1310, h: 540, t, expr: "calm", pose: P.down, tilt: -4 }) };
    }
    default: {
      const shrug = ss(0.1, 1.0, local);
      const pose = { l: [lerp(16, 60, shrug), lerp(22, 122, shrug)], r: [lerp(16, 60, shrug), lerp(22, 122, shrug)] };
      return { steam: 0.35, frost: 0, svg:
        shadow(540, 1380, 260)
        + drawHuman({ x: 300, y: 1320, h: 440, t, who: "f1", pose: "sit", expr: "sleepy", lean: -7 })
        + drawHuman({ x: 565, y: 1310, h: 430, t, who: "f2", pose: "sit", expr: "happy", lean: 5 })
        + drawHuman({ x: 785, y: 1320, h: 430, t, who: "f3", pose: "sit", expr: "happy", lean: -4 })
        + blanketFolded(750, 1288, 125)
        + drawAROX({ x: 428, y: 1352, h: 545, t, expr: "calm", pose, tilt: 0 }) };
  }
}
}

function captionAt(t) {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s - 0.02) idx = i;
  if (idx < 0 || t > WORDS[WORDS.length - 1].e + 0.8) return "";
  return WORDS[idx].w;
}

function frameSVG(t) {
  const { i, sh, k } = shotAt(t);
  const content = shotContent(i, t, t - sh.s, k);
  const s = lerp(1.02, 1.11, easeIO(k));
  const [fx, fy] = sh.f;
  const cap = captionAt(t);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}
  <g transform="translate(${fx} ${fy}) scale(${s.toFixed(4)}) translate(${-fx} ${-fy})">
  ${setSVG(t, content)}${content.svg}
  </g>
  <rect width="${W}" height="${H}" fill="url(#vigGrad)"/>
  ${cap ? `<text x="540" y="1625" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-weight="800" font-size="64" fill="#ffffff" stroke="#000000" stroke-width="11" paint-order="stroke">${cap.replace(/&/g, "&"+"amp;").replace(/</g, "&"+"lt;")}</text>` : ""}
  </svg>`;
}

// ---------- modes ----------
const mode = process.argv[2];
(async () => {
  if (mode === "--snapshot") {
    const times = [1, 6.5, 10, 13, 17, 21, 26, 30, 35, 40];
    fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
    for (const t of times) {
      const png = new Resvg(frameSVG(t), { fitTo: { mode: "width", value: W } }).render().asPng();
      fs.writeFileSync(path.join(HERE, "out", "snap-" + String(t).replace(".", "_") + ".png"), png);
      console.error("snap", t);
    }
  } else {
    const out = process.argv[3] || "out/video-raw.mp4";
    fs.mkdirSync(path.dirname(path.join(HERE, out)), { recursive: true });
    const ff = spawn("/tmp/skilltest-bin/ffmpeg", ["-y", "-framerate", String(FPS), "-f", "image2pipe", "-vcodec", "png", "-i", "-", "-i", path.join(HERE, "audio/voice-full.wav"), "-i", path.join(HERE, "audio/music.wav"), "-i", path.join(HERE, "audio/sfx-track.wav"),
      "-filter_complex", "[1:a]volume=1.0[voice];[2:a]volume=0.32[mus];[3:a]volume=0.85[sfx];[voice][mus][sfx]amix=inputs=3:duration=longest:normalize=0[aout]",
      "-map", "0:v", "-map", "[aout]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", out], { stdio: ["pipe", "inherit", "inherit"] });
    const frames = Math.round(DUR * FPS);
    for (let f = 0; f < frames; f++) {
      const png = new Resvg(frameSVG(f / FPS), { fitTo: { mode: "width", value: W } }).render().asPng();
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once("drain", r));
      if (f % 150 === 0) console.error("frame", f, "/", frames);
    }
    ff.stdin.end();
    ff.on("exit", (code) => process.exit(code ?? 0));
  }
})();
