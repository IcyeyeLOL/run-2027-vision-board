"use strict";
const H = 900, OV = 26, TAU = Math.PI * 2;
const ORANGE = "#F97316", CREAM = "#FFF7ED", INK = "#060300", GOLD = "#FFD200", RED = "#E21833",
  NAVY = "#141B38", COBALT = "#1E40C8", SKY = "#3B9BE0", AMBER = "#F5B400", ADCC = "#C8102E", MAT = "#3F7FD0";

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const back = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function poly(c, pts, fill, stroke, lw) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
}
function circle(c, x, y, r, fill, stroke, lw) {
  c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
}
function line(c, x1, y1, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.stroke(); }
function vgrad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function text(c, s, x, y, font, fill, align = "center", base = "alphabetic") { c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); }
function halftone(c, x, y, w, h, color, step, maxR, dir) {
  c.fillStyle = color;
  for (let j = 0, row = 0; j <= h; j += step * 0.87, row++) {
    for (let i = (row % 2) * step / 2; i <= w; i += step) {
      const k = dir === "up" ? 1 - j / h : dir === "left" ? 1 - i / w : dir === "right" ? i / w : j / h;
      const r = maxR * clamp(k);
      if (r > 0.35) { c.beginPath(); c.arc(x + i, y + j, r, 0, TAU); c.fill(); }
    }
  }
}
function wrap(c, s, maxW) {
  const out = []; let cur = "";
  for (const w of s.split(" ")) { const t = cur ? cur + " " + w : w; if (c.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}

/* every motion repeats exactly within LOOP seconds (0 = free running) */
let LOOP = 0;
const wf = w => LOOP ? Math.max(1, Math.round(w * LOOP / TAU)) * TAU / LOOP : w;
const hz = r => LOOP ? Math.max(1, Math.round(r * LOOP)) / LOOP : r;
function spark(c, x, y, r, col) { if (r <= 0.5) return; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = TAU * i / 8, q = i % 2 ? r * 0.22 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

/* ---------- torn paper ---------- */
function tornPts(x0, x1, y0, y1, seed, amp, step) {
  const r = rng(seed), pts = []; let drift = 0;
  for (let y = y0; y <= y1; y += step) { drift = drift * 0.7 + (r() - 0.5) * amp; pts.push([x0 + drift + (r() - 0.5) * 3, y]); }
  pts.push([x1, y1], [x1, y0]); return pts;
}
function slipPath(x, y, w, h, seed, amp = 3) {
  const r = rng(seed), pts = [], n = 22;
  for (let i = 0; i <= n; i++) pts.push([x + w * i / n, y + (r() - 0.5) * amp * 2]);
  for (let i = 1; i <= 8; i++) pts.push([x + w + (r() - 0.5) * amp, y + h * i / 8]);
  for (let i = n; i >= 0; i--) pts.push([x + w * i / n, y + h + (r() - 0.5) * amp * 2]);
  for (let i = 7; i >= 1; i--) pts.push([x + (r() - 0.5) * amp, y + h * i / 8]);
  return pts;
}
function tape(c, x, y, w, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.globalAlpha = 0.82; poly(c, slipPath(-w / 2, -12, w, 24, Math.floor(x * 7 + y), 2), col || "#EAD9A8"); c.globalAlpha = 0.25;
  for (let i = -w / 2; i < w / 2; i += 7) line(c, i, -11, i + 10, 11, "#fff", 2);
  c.restore();
}

function shape(c, start, cmds) {
  c.beginPath(); c.moveTo(start[0], start[1]);
  cmds.forEach(q => q.length === 6 ? c.bezierCurveTo(...q) : q.length === 4 ? c.quadraticCurveTo(...q) : c.lineTo(...q));
  c.closePath(); c.fill();
}
function rrect(c, x, y, w, h, r, fill, stroke, lw) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
}
/* ---------- objects ---------- */
function hexPts(x, y, r) { return Array.from({ length: 6 }, (_, i) => [x + r * Math.cos(TAU * i / 6 - Math.PI / 2), y + r * Math.sin(TAU * i / 6 - Math.PI / 2)]); }
function mdFlag(c, x, y, w, h) {
  const calvert = (qx, qy, qw, qh) => {
    const paint = inv => { for (let i = 0; i < 6; i++) { c.fillStyle = (i % 2 === 0) !== inv ? "#EAAB00" : "#111"; c.fillRect(qx + i * qw / 6, qy, qw / 6 + 0.6, qh); } };
    c.save(); c.beginPath(); c.rect(qx, qy, qw, qh); c.clip(); paint(false);
    poly(c, [[qx, qy], [qx + qw * 0.32, qy], [qx + qw, qy + qh * 0.68], [qx + qw, qy + qh], [qx + qw * 0.68, qy + qh], [qx, qy + qh * 0.32]]);
    c.clip(); paint(true); c.restore();
  };
  const crossland = (qx, qy, qw, qh) => {
    const cx = qx + qw / 2, cy = qy + qh / 2;
    for (let i = 0; i < 4; i++) {
      const left = i % 2 === 0, topQ = i < 2, red = (left === topQ);
      c.save(); c.beginPath(); c.rect(left ? qx : cx, topQ ? qy : cy, qw / 2, qh / 2); c.clip();
      c.fillStyle = red ? "#fff" : RED; c.fillRect(qx, qy, qw, qh);
      const col = red ? RED : "#fff", t = Math.min(qw, qh) * 0.12;
      c.fillStyle = col; c.fillRect(cx - t, qy + qh * 0.16, t * 2, qh * 0.68); c.fillRect(qx + qw * 0.16, cy - t, qw * 0.68, t * 2);
      [[cx, qy + qh * 0.16], [cx, qy + qh * 0.84], [qx + qw * 0.16, cy], [qx + qw * 0.84, cy]].forEach(p => circle(c, p[0], p[1], t * 1.35, col));
      c.restore();
    }
  };
  calvert(x, y, w / 2, h / 2); crossland(x + w / 2, y, w / 2, h / 2); crossland(x, y + h / 2, w / 2, h / 2); calvert(x + w / 2, y + h / 2, w / 2, h / 2);
}
function pine(c, x, y, h, col) {
  c.fillStyle = col; c.fillRect(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.12);
  for (let i = 0; i < 4; i++) { const by = y - h * 0.08 - i * h * 0.2, w = h * (0.27 - i * 0.047); poly(c, [[x - w, by], [x, by - h * 0.34], [x + w, by]], col); }
}
function confettiPiece(c, x, y, s, a, col, flip) { c.save(); c.translate(x, y); c.rotate(a); c.scale(1, flip); c.fillStyle = col; c.fillRect(-s / 2, -s / 4, s, s / 2); c.restore(); }
function glow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); c.fillStyle = g; c.beginPath(); c.arc(x, y, Math.max(1, r), 0, TAU); c.fill(); }

function icon(c, kind, x, y, col) {
  c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = "round"; c.lineCap = "round"; c.beginPath();
  c.moveTo(x - 11, y + 1); c.lineTo(x - 3, y + 9); c.lineTo(x + 12, y - 8); c.stroke();
}
function bubble(c, s, x, y, mine, q) {
  if (q <= 0) return;
  c.font = "700 12.5px Poppins"; const w = c.measureText(s).width + 26, bx = mine ? x - w : x;
  c.save(); c.translate(mine ? x : x, y + 16); c.scale(q, q); c.translate(mine ? -x : -x, -(y + 16));
  rrect(c, bx + 4, y + 6, w, 32, [16, 16, mine ? 3 : 16, mine ? 16 : 3], "rgba(0,0,0,0.45)");
  rrect(c, bx, y, w, 32, [16, 16, mine ? 3 : 16, mine ? 16 : 3], mine ? ORANGE : CREAM, mine ? CREAM : INK, 2);
  text(c, s, bx + 13, y + 21, "700 12.5px Poppins", INK, "left"); c.restore();
}
function limb(c, pts, widths) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, w1 = widths[i] / 2, w2 = widths[i + 1] / 2, col = c.fillStyle;
    poly(c, [[x1 + Math.cos(a) * w1, y1 + Math.sin(a) * w1], [x2 + Math.cos(a) * w2, y2 + Math.sin(a) * w2], [x2 - Math.cos(a) * w2, y2 - Math.sin(a) * w2], [x1 - Math.cos(a) * w1, y1 - Math.sin(a) * w1]], col);
    circle(c, x1, y1, w1, col); circle(c, x2, y2, w2, col);
  }
}

const DIGITS = [
  { ch: "2", size: 196, fill: CREAM, shadow: INK, dot: "rgba(249,115,22,0.6)", rot: -0.035, x: 178 },
  { ch: "0", size: 196, fill: GOLD, shadow: "#FF5A36", dot: "rgba(30,64,200,0.45)", rot: 0.025, x: 160 },
  { ch: "2", size: 196, fill: GOLD, shadow: INK, dot: "rgba(226,24,51,0.55)", rot: -0.025, x: 170 },
  { ch: "7", size: 208, fill: "#fff", shadow: ADCC, dot: "rgba(63,127,208,0.6)", rot: 0.03, x: 212 }
];
const LABELS = [
  { n: "01", head: "CLIENT LIVE", goal: "Running a successful|automation business", step: "Jan: pick one success number", acc: "#C2410C" },
  { n: "02", head: "SOFTWARE|ENGINEER", goal: "Full-time, from my internship", step: "Jan: ask what earns it", acc: "#1E40C8" },
  { n: "03", head: "HACKATHON WIN", goal: "Winning a hackathon at UMD", step: "Spring: enter Bitcamp", acc: "#C10F28" },
  { n: "04 · FINALE", head: "ADCC TRIALS", goal: "Top of the podium, no gi", step: "Jan: plan it with my coach", acc: ADCC }
];
let BARE = false;
function makeCanvas(w, h) { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; }

function digitSprite(d, scale) {
  const w = 300, h = 360, k = makeCanvas(w * scale, h * scale), c = k.getContext("2d"); c.scale(scale, scale);
  const f = makeCanvas(k.width, k.height), fc = f.getContext("2d"); fc.scale(scale, scale);
  text(fc, d.ch, w / 2, h / 2 + 8, `400 ${d.size}px Anton`, d.fill, "center", "middle");
  fc.globalCompositeOperation = "source-atop"; halftone(fc, 0, h / 2, w, h / 2, d.dot, 10, 4.6, "down");
  c.font = `400 ${d.size}px Anton`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 16 * scale; c.shadowOffsetX = 10 * scale; c.shadowOffsetY = 14 * scale;
  c.strokeStyle = CREAM; c.lineWidth = 30; c.strokeText(d.ch, w / 2, h / 2 + 8);
  c.shadowColor = "transparent";
  c.strokeStyle = d.shadow; c.lineWidth = 14; c.strokeText(d.ch, w / 2, h / 2 + 8);
  c.fillStyle = d.shadow; c.fillText(d.ch, w / 2 + 8, h / 2 + 16);
  c.drawImage(f, 0, 0, w, h);
  return k;
}

function drawLabel(c, i, w, p) {
  const L = LABELS[i], big = i === 3, x = big ? 30 : 16, bw = w - (big ? 60 : 52), y = 736, bh = 150;
  const k = back(p * 2 - 0.6); if (k <= 0) return;
  c.save(); c.translate(x + bw / 2, y + bh / 2); c.rotate([-0.022, 0.018, -0.015, 0.012][i]); c.scale(k, k); c.translate(-bw / 2, -bh / 2);
  poly(c, slipPath(7, 10, bw, bh, 30 + i), "rgba(0,0,0,0.4)");
  poly(c, slipPath(0, 0, bw, bh, 30 + i), big ? "#FFFDF7" : CREAM);
  text(c, L.n, 16, 26, "700 13px Poppins", L.acc, "left");
  const heads = L.head.split("|"), two = heads.length > 1;
  let size = big ? 62 : two ? 36 : 40; c.font = `400 ${size}px Anton`; while (Math.max(...heads.map(h => c.measureText(h).width)) > bw - 30) { size -= 2; c.font = `400 ${size}px Anton`; }
  heads.forEach((h, j) => text(c, h, 15, big ? 82 : two ? 61 + j * 34 : 68, `400 ${size}px Anton`, INK, "left"));
  c.font = "500 16px Poppins"; const lines = L.goal.split("|").flatMap(g => wrap(c, g, bw - 30));
  lines.forEach((s, j) => text(c, s, 15, (big ? 106 : two ? 115 : 92) + j * 18, "500 16px Poppins", "#2b2420", "left"));
  let st = 25; c.font = `700 ${st}px Caveat`; while (c.measureText("→ " + L.step).width > bw - 24) { st--; c.font = `700 ${st}px Caveat`; }
  text(c, "→ " + L.step, 15, bh - 10, `700 ${st}px Caveat`, L.acc, "left");
  tape(c, bw * 0.78, -2, 74, 0.09 - i * 0.05, ["#FFD9A8", "#FFE680", "#FFD1D6", "#CFE4FF"][i]);
  c.restore();
}

class Panel {
  constructor(i, canvas, scale, stack) {
    this.i = i; this.W = WORLDS[i]; this.c = canvas.getContext("2d"); this.scale = scale;
    this.ov = i && !stack ? OV : 0; this.w = this.W.w;
    canvas.width = Math.round((this.w + this.ov) * scale); canvas.height = Math.round(H * scale);
    this.bgc = makeCanvas(Math.round((this.w + OV) * scale), Math.round(H * scale));
    const b = this.bgc.getContext("2d"); b.scale(scale, scale); b.translate(OV, 0); this.W.bg(b);
    this.digit = digitSprite(DIGITS[i], scale);
    if (i) {
      if (stack) {
        const r = rng(200 + i), top = []; for (let x = -10; x <= this.w + 10; x += 11) top.push([x, 8 + (r() - 0.5) * 9]);
        this.outer = [...top, [this.w + 10, H + 10], [-10, H + 10]];
        this.inner = [...top.map((q, n) => [q[0], q[1] + 7 + (n * 7) % 5]), [this.w + 10, H + 10], [-10, H + 10]];
      } else {
        this.outer = tornPts(-OV + 5, this.w, -10, H + 10, 100 + i, 9, 11);
        this.inner = this.outer.map((q, n) => n < this.outer.length - 2 ? [q[0] + 7 + ((n * 7) % 5), q[1]] : q);
      }
    }
    const g = makeCanvas(256, 256), gc = g.getContext("2d"), d = gc.createImageData(256, 256), r = rng(3 + i);
    for (let n = 0; n < d.data.length; n += 4) { const v = r() > 0.5 ? 255 : 0; d.data[n] = d.data[n + 1] = d.data[n + 2] = v; d.data[n + 3] = r() * 22; }
    gc.putImageData(d, 0, 0); this.grain = this.c.createPattern(g, "repeat");
  }
  draw(t, p, focus) {
    const c = this.c, w = this.w, i = this.i;
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0); c.clearRect(0, 0, w + this.ov, H); c.translate(this.ov, 0);
    c.save();
    if (i) {
      c.save(); c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 18; c.shadowOffsetX = -6; poly(c, this.outer, CREAM); c.restore();
      c.beginPath(); this.inner.forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
    }
    c.drawImage(this.bgc, -OV, 0, w + OV, H);
    this.W.draw(c, t, p);
    const d = DIGITS[i], k = back(p * 2.4);
    if (k > 0 && !BARE) { c.save(); c.translate(d.x, (i === 3 ? 126 : 124) + Math.sin(t * wf(1.1) + i * 1.7) * 5); c.rotate(d.rot); c.scale(k, k); c.drawImage(this.digit, -150, -180, 300, 360); c.restore(); }
    if (this.W.front) this.W.front(c, t, p);
    if (!BARE) drawLabel(c, i, w, p);
    c.fillStyle = this.grain; c.fillRect(-OV, 0, w + OV, H);
    const dim = Math.max((1 - clamp(p * 2.2)) * 0.82, focus);
    if (dim > 0.01) { c.fillStyle = `rgba(5,3,10,${dim})`; c.fillRect(-OV, 0, w + OV, H); }
    c.restore();
  }
}

/* ---------- people: ONE rig, so "me" looks the same in every panel ----------
   person(c, {x, y, h, view:"front"|"back"|"side", flip, lean, pose:{...}, top, sleeve, forearm, bottom, shorts,
              shoe, skin, hair, jacket, shirt, tie, stripe, pack, medal, rim, rimDx, tilt, badge})
   tilt = head tilt in radians, side view, positive = looking up. badge: true draws my hexagon "A".
   x,y = point on the ground between the feet; h = total height in canvas units.
   Pose points are in a 100-tall local space: (0,0) between the feet, up is negative.
   l* = screen-left limb, r* = screen-right limb. view "side": l* = far limb, r* = near limb, faces right (flip:true faces left).
   Use toLocal(o, X, Y) to turn a canvas point into pose space (for hands that must meet something).
   "me" = ME_TOP clothing in every panel. Everyone is the same deep-plum silhouette skin; clothes carry the color. */
const SKIN = "#2B1A30", HAIR = "#0C0610", ME_TOP = "#F26A12";
const STAND = { lElbow: [-17, -63], lHand: [-18.5, -47], rElbow: [17, -63], rHand: [18.5, -47], lKnee: [-7.5, -26], lFoot: [-9.5, -2], rKnee: [7.5, -26], rFoot: [9.5, -2], head: [0, -91] };
const SIDE = { lElbow: [-4, -63], lHand: [-1, -48], rElbow: [0, -62], rHand: [2, -47], lKnee: [-3, -26], lFoot: [-7, -2], rKnee: [3, -26], rFoot: [6, -2], head: [1, -91] };
function shade(col, k) { if (col[0] !== "#" || col.length !== 7) return col; const n = parseInt(col.slice(1), 16), f = v => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function toLocal(o, X, Y) { const s = o.h / 100; return [(X - o.x) / s * (o.flip ? -1 : 1), (Y - o.y) / s]; }
function person(c, o) {
  const s = o.h / 100;
  c.save(); c.translate(o.x, o.y); c.scale(o.flip ? -s : s, s); if (o.lean) c.rotate(o.lean);
  if (o.rim) { c.save(); c.translate((o.rimDx ?? -1.5) * (o.flip ? -1 : 1), -1.2); personParts(c, o, o.rim); c.restore(); }
  personParts(c, o, null);
  c.restore();
}
function personParts(c, o, mono) {
  const view = o.view || "front", side = view === "side";
  const P = Object.assign({}, side ? SIDE : STAND, o.pose || {});
  const top = mono || o.top || "#1C2340", sleeve = mono || o.sleeve || o.top || "#1C2340", fore = mono || o.forearm || o.sleeve || o.top || "#1C2340";
  const bottom = mono || o.bottom || "#15121F", shoe = mono || o.shoe || "#0A0810", skin = mono || o.skin || SKIN, hair = mono || o.hair || HAIR;
  const far = col => mono || shade(col, 0.68);
  const hipL = side ? [-1.5, -49] : [-5.5, -49], hipR = side ? [1.5, -49] : [5.5, -49];
  const shL = side ? [-1.5, -76] : [-12, -76.5], shR = side ? [0.5, -76] : [12, -76.5];
  const leg = (hip, knee, foot, col, sh, short, dir) => {
    const calf = [knee[0] + (foot[0] - knee[0]) * 0.34 - (side ? 0.7 : 0), knee[1] + (foot[1] - knee[1]) * 0.34];
    c.fillStyle = col; limb(c, [hip, knee, calf, foot], [10.6, 6.6, 8, 4.4]);
    c.fillStyle = sh; c.beginPath(); c.ellipse(foot[0] + dir * (side ? 3 : 1.6), foot[1] + 0.3, side ? 6.2 : 4.6, 2.9, 0, 0, TAU); c.fill();
    if (short) { c.fillStyle = short; limb(c, [hip, [hip[0] * 0.22 + knee[0] * 0.78, hip[1] * 0.22 + knee[1] * 0.78]], [11.4, 8.8]); }
  };
  const arm = (sh, el, hand, up, low, hc) => {
    c.fillStyle = up; limb(c, [sh, el], [8.6, 6.2]); c.fillStyle = low; limb(c, [el, hand], [6.2, 4.4]);
    // a fist with a thumb, pointed along the forearm (thumb turns toward the body)
    const a = Math.atan2(hand[1] - el[1], hand[0] - el[0]), ux = Math.cos(a), uy = Math.sin(a);
    let px = -uy, py = ux; const inward = side ? 1 : -Math.sign(sh[0] || 1);
    if (px * inward < -0.15 || (Math.abs(px) <= 0.15 && py > 0)) { px = -px; py = -py; }
    c.fillStyle = hc; c.beginPath(); c.ellipse(hand[0] + ux * 0.7, hand[1] + uy * 0.7, 3.9, 3.1, a, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(hand[0] + px * 2.9 + ux * 0.2, hand[1] + py * 2.9 + uy * 0.2, 2.5, 1.25, a - 0.35 * Math.sign(px * uy - py * ux || 1), 0, TAU); c.fill();
  };
  const shorts = o.shorts ? mono || o.shorts : null;

  if (side) { arm(shL, P.lElbow, P.lHand, far(o.sleeve || o.top || "#1C2340"), far(o.forearm || o.sleeve || o.top || "#1C2340"), far(o.skin || SKIN));
    leg(hipL, P.lKnee, P.lFoot, far(o.bottom || "#15121F"), far(o.shoe || "#0A0810"), o.shorts && far(o.shorts), 1); }
  else leg(hipL, P.lKnee, P.lFoot, bottom, shoe, shorts, -1);
  leg(hipR, P.rKnee, P.rFoot, bottom, shoe, shorts, 1);
  // pelvis, then torso
  c.fillStyle = shorts || bottom;
  if (side) shape(c, [-6, -53], [[6, -53], [5, -43], [-5, -43]]); else shape(c, [-10, -53], [[10, -53], [9, -43], [0, -46], [-9, -43]]);
  c.fillStyle = top;
  if (side) shape(c, [-4.5, -81], [[3, -85, 7.5, -76, 7, -68], [5.6, -57], [6, -47], [-6, -47], [-6.5, -62, -8.5, -74, -4.5, -81]]);
  else shape(c, [-5, -83.5], [[-11, -82, -15.5, -81, -15.5, -73], [-10.5, -60], [-9.2, -55], [-10.5, -47], [10.5, -47], [9.2, -55], [10.5, -60], [15.5, -73], [15.5, -81, 11, -82, 5, -83.5]]);
  if (!mono) {
    if (o.stripe) { if (side) line(c, 1, -77, 2, -50, o.stripe, 2.4); else { line(c, -12.5, -75, -8.6, -50, o.stripe, 2.2); line(c, 12.5, -75, 8.6, -50, o.stripe, 2.2); } }
    if (o.jacket && view === "front") {
      poly(c, [[-4.8, -83], [4.8, -83], [0, -65]], o.shirt || "#F4EFE6");
      if (o.tie) poly(c, [[-1.3, -82], [1.3, -82], [2.1, -71], [0, -66.5], [-2.1, -71]], o.tie);
      const lap = shade(o.top, 0.76);
      poly(c, [[-5.2, -83], [0, -65], [-7.6, -72.5], [-5.8, -74.5], [-8.6, -76.5]], lap); poly(c, [[5.2, -83], [0, -65], [7.6, -72.5], [5.8, -74.5], [8.6, -76.5]], lap);
      line(c, 0, -65, 0, -48, shade(o.top, 0.66), 0.9); circle(c, 1.9, -60, 1, shade(o.top, 0.5));
    }
    if (o.jacket && side) { poly(c, [[2.5, -82], [6.6, -75], [6.4, -67], [3, -73]], o.shirt || "#F4EFE6"); if (o.tie) line(c, 5.6, -78, 6, -66, o.tie, 1.6); line(c, 2.5, -82, 6.3, -66, shade(o.top, 0.7), 1.1); }
  }
  if (o.pack) { const pk = mono || o.pack; if (view === "back") { rrect(c, -9.5, -77, 19, 26, 7, pk); if (!mono) { rrect(c, -6, -64, 12, 10, 3, shade(o.pack, 0.78)); line(c, -8, -81, -6, -73, shade(o.pack, 0.7), 2.4); line(c, 8, -81, 6, -73, shade(o.pack, 0.7), 2.4); } } else if (side) rrect(c, -13, -78, 8.5, 25, 4, pk); }
  if (!side) { arm(shL, P.lElbow, P.lHand, sleeve, fore, skin); arm(shR, P.rElbow, P.rHand, sleeve, fore, skin); }
  if (o.medal && !mono && view === "front") { line(c, -4.6, -82, 0, -67, ADCC, 2.2); line(c, 4.6, -82, 0, -67, CREAM, 2.2); circle(c, 0, -63.5, 4.6, GOLD, "#8a6100", 1.1); circle(c, 0, -63.5, 2.2, "#FFF0A0"); }
  // neck, head, hair
  const [hx, hy] = P.head;
  c.fillStyle = skin; c.fillRect(hx - 3.1, hy + 4, 6.2, -80 - (hy + 4) + 2);
  c.save(); if (o.tilt) { c.translate(hx - 1, hy + 7); c.rotate(-o.tilt); c.translate(1 - hx, -hy - 7); }
  if (!side) { circle(c, hx - 6.9, hy + 1, 1.9, skin); circle(c, hx + 6.9, hy + 1, 1.9, skin); }
  c.fillStyle = skin; c.beginPath(); c.ellipse(hx, hy, 7, 8, 0, 0, TAU); c.fill();
  if (side) shape(c, [hx + 5.6, hy - 2.4], [[hx + 8, hy - 0.6, hx + 8.6, hy + 1.3], [hx + 8.8, hy + 3, hx + 5.8, hy + 3]]);
  c.fillStyle = hair;
  if (view === "back") { c.beginPath(); c.ellipse(hx, hy - 1.1, 7.6, 8, 0, 0, TAU); c.fill(); }
  else if (side) shape(c, [hx - 7.2, hy + 2.5], [[hx - 9.6, hy - 6, hx - 5.5, hy - 11.4, hx + 0.5, hy - 10.4], [hx + 4.4, hy - 9.8, hx + 6.3, hy - 7.6, hx + 5.7, hy - 4.9], [hx + 3, hy - 5.7], [hx + 0.2, hy - 4, hx - 0.6, hy - 1.2], [hx - 1.6, hy + 1.6, hx - 4, hy + 2.6, hx - 7.2, hy + 2.5]]);
  else shape(c, [hx - 7.4, hy - 0.5], [[hx - 9, hy - 12, hx + 9, hy - 12, hx + 7.4, hy - 0.5], [hx + 5.8, hy - 4.6], [hx, hy - 6.4, hx - 5.8, hy - 4.6]]);
  c.restore();
  if (side) arm(shR, P.rElbow, P.rHand, sleeve, fore, skin);
  if (o.badge && !mono) { // my mark: cream hexagon "A" (sleeve in side view, upper back from behind, chest from the front)
    const [bx, by] = side ? [2.2, -70] : view === "back" ? [0, -71] : [-6.6, -70];
    const r = view === "back" ? 5.2 : 3.4;
    poly(c, hexPts(bx, by, r), CREAM, "#7A2E05", r * 0.16); text(c, "A", bx, by + r * 0.08, `700 ${r * 1.25}px Poppins`, "#C2410C", "center", "middle");
  }
}
