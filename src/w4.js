/* panel 4: ADCC Trials, the finale. Top step, arms up, crowd all round him. */
const world4 = (() => {
/* y 212..368 is where the real photo card pops up: only crowd, truss, light and confetti live there */
const CX = 210, T1 = 612, T2 = 662, T3 = 670, FLOOR = 716, ME_H = 214, SILVER_H = 172, BRONZE_H = 168;
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const seg = (p, a, b) => clamp((p - a) / (b - a));
/* how much lower a row of seats sits in the middle: the stands wrap around the podium */
const bowl = (x, k) => k * (1 - ((x - CX) / 236) ** 2);

function row(seed, y, r, step, x0, x1, curve, armRate, phoneRate) {
  const R = rng(seed), out = [];
  for (let x = x0 + R() * step; x <= x1; x += step * (0.86 + R() * 0.28)) {
    const arm = R() < armRate ? 1 + Math.floor(R() * 3) : 0;
    out.push({ x, y: y + bowl(x, curve) + (R() - 0.5) * r * 0.55, r: r * (0.88 + R() * 0.24), f: R() * TAU, hair: Math.floor(R() * 6), arm, phone: arm && arm < 3 && R() < phoneRate });
  }
  return out;
}
const UPPER = [row(7, 272, 3.2, 9, -30, 424, 14, 0.1, 0), row(8, 287, 3.4, 9.5, -30, 424, 14, 0.1, 0), row(9, 302, 3.6, 10, -30, 424, 14, 0.12, 0), row(10, 318, 3.8, 10.5, -30, 424, 14, 0.12, 0), row(11, 333, 4.2, 11.5, -30, 424, 14, 0.14, 0.2), row(12, 349, 4.7, 12.5, -30, 424, 14, 0.14, 0.2), row(13, 366, 5.2, 13.5, -30, 424, 14, 0.16, 0.2), row(14, 384, 5.7, 14.5, -30, 424, 14, 0.18, 0.2), row(15, 402, 6.1, 15.5, -30, 424, 16, 0.18, 0.25), row(16, 421, 6.5, 17, -30, 424, 19, 0.2, 0.35)];
const LOWER = [row(21, 439, 6.8, 18.5, -30, 424, 22, 0.2, 0.45), row(22, 463, 7.7, 21, -34, 428, 22, 0.22, 0.45), row(23, 490, 8.7, 23, -30, 428, 22, 0.22, 0.45), row(24, 521, 9.7, 26, -36, 430, 22, 0.24, 0.4), row(26, 553, 10.8, 29, -34, 430, 20, 0.24, 0.4), row(25, 586, 12, 30, -32, 430, 16, 0.22, 0.3).map(q => Object.assign(q, { deep: 10 }))];
LOWER.forEach(list => list.forEach(q => { if (q.x > 334 && q.x < 392 && q.y > 490 && q.y < 566) q.phone = false; }));
const SIDES = [
  [row(31, 592, 12, 28, -26, 66, 0, 0.45, 0.4), row(32, 594, 12, 28, 362, 440, 0, 0.45, 0.4)],
  [row(33, 630, 13.5, 33, -34, 58, 0, 0.5, 0.45), row(34, 632, 13.5, 33, 366, 442, 0, 0.5, 0.45)],
  [row(35, 671, 15, 37, -28, 48, 0, 0.55, 0.45), row(36, 673, 15, 37, 376, 444, 0, 0.55, 0.45)]
];
const FRONT = [ // arm: -1 raises the left arm, 1 the right; hold: "phone" | "open" | "fist"
  { x: 8, y: 709, r: 18.5, arm: 1, hold: "open", f: 0.3, hair: 1 },
  { x: 62, y: 706, r: 17, arm: -1, hold: "phone", f: 2.2, hair: 0 },
  { x: 108, y: 728, r: 15.5, f: 4.1, hair: 4 },
  { x: 152, y: 709, r: 16, arm: 1, hold: "fist", f: 1.1, hair: 2 },
  { x: 212, y: 726, r: 15.5, f: 5.2, hair: 3 },
  { x: 268, y: 709, r: 16, arm: -1, hold: "open", f: 0.9, hair: 0 },
  { x: 313, y: 729, r: 15.5, f: 3.4, hair: 1 },
  { x: 355, y: 706, r: 17, arm: 1, hold: "phone", f: 4.8, hair: 2 },
  { x: 408, y: 712, r: 18.5, arm: -1, hold: "fist", f: 3.9, hair: 4 }
];
const CONF = (() => { const r = rng(77); return Array.from({ length: 180 }, () => ({ x: r() * 456 - 30, u: r(), v: 0.11 + r() * 0.12, s: 6 + r() * 6, a: r() * TAU, w: 2 + r() * 4, sway: 5 + r() * 12, col: [GOLD, CREAM, ADCC, ORANGE, GOLD, CREAM][Math.floor(r() * 6)] })); })();
const FRONTCONF = (() => { const r = rng(88); return Array.from({ length: 16 }, (_, i) => ({ x: (i % 2 ? 300 : -20) + r() * 130, u: r(), v: 0.12 + r() * 0.1, s: 9 + r() * 6, a: r() * TAU, w: 2 + r() * 3, sway: 8 + r() * 10, col: [GOLD, CREAM, ADCC, ORANGE][i % 4] })); })();
const FLASH = [[40, 340], [372, 352], [118, 292], [356, 262], [20, 540], [360, 566], [152, 556], [330, 328], [62, 612], [352, 606], [72, 258], [404, 500], [24, 486], [270, 540]];
const LAMPS = [[6, 0.05, CX - 52, "255,214,150"], [414, 0.12, CX + 52, "255,214,150"], [50, 0.19, CX - 26, "255,70,60"], [370, 0.26, CX + 26, "255,70,60"], [96, 0.33, CX - 6, "255,238,214"], [324, 0.4, CX + 6, "255,238,214"]];
/* phone lights far up in the dark, so the hall feels huge */
const FAR = (() => { const r = rng(57); return Array.from({ length: 80 }, () => { const y = 232 + 70 * Math.sqrt(r()); return { x: r() * 446 - 26, y, s: 0.6 + r() * 0.9, f: r() * TAU, w: 1.5 + r() * 3 }; }); })();
let FLAG = null;

function phone(c, x, y, s, ang) {
  c.save(); c.translate(x, y); c.rotate(ang);
  rrect(c, -s * 0.52, -s * 0.9, s * 1.04, s * 1.8, s * 0.16, "#04020a", "rgba(255,247,237,0.55)", 1);
  c.fillStyle = "#3a0d1c"; c.fillRect(-s * 0.4, -s * 0.76, s * 0.8, s * 1.52);
  c.fillStyle = "#FFB340"; c.fillRect(-s * 0.4, -s * 0.76, s * 0.8, s * 0.72);
  c.fillStyle = CREAM; c.fillRect(-s * 0.2, s * 0.36, s * 0.4, s * 0.4);
  c.fillStyle = ORANGE; c.fillRect(-s * 0.11, -s * 0.1, s * 0.22, s * 0.34);
  line(c, -s * 0.1, -s * 0.06, -s * 0.27, -s * 0.34, ORANGE, s * 0.1); line(c, s * 0.1, -s * 0.06, s * 0.27, -s * 0.34, ORANGE, s * 0.1);
  circle(c, 0, -s * 0.22, s * 0.11, SKIN);
  c.restore();
}
/* ---------- the arena screens: two no-gi grappling moments as bold pictograms (one athlete all orange, one all cream) ---------- */
const SCREENS = [{ x: 6, y: 374, w: 113, h: 100, on: 0.12, scene: 0, cap: "ADCC TRIALS", ink: CREAM }, { x: 301, y: 374, w: 113, h: 100, on: 0.2, scene: 1, cap: "NO-GI GRAPPLING", ink: GOLD }];
const CAP = 17;
const PK = "#08102A", PC = "#FFF4E2";
/* one athlete: hip, shoulder, head, near/far knee-foot and elbow-hand, on a 120 x 104 board with the mat at y 90 */
function picto(c, f, col, grow) {
  const part = (pts, ws, cc) => { c.fillStyle = cc; limb(c, pts, ws.map(w => w + grow)); };
  const near = grow ? PK : col, far = grow ? PK : shade(col, 0.74);
  part([f.sh, f.eF, f.hF], [10, 8.6, 7.4], far);
  part([f.hip, f.kF, f.fF], [13.5, 10.5, 8.4], far);
  part([f.hip, f.sh], [17, 20], near);
  part([f.hip, f.kN, f.fN], [13.5, 10.5, 8.4], near);
  circle(c, f.hd[0], f.hd[1], 9.2 + grow / 2, near);
  part([f.sh, f.eN, f.hN], [10.6, 9, 7.8], near);
  circle(c, f.hN[0], f.hN[1], 4.6 + grow / 2, near);
}
const athlete = (c, f, col) => { picto(c, f, col, 4.4); picto(c, f, col, 0); };
const nudge = (f, dx, dy, keys) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, keys.includes(k) ? [v[0] + dx, v[1] + dy] : v]));
const mirror = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, [120 - v[0], v[1]]]));
/* the tie-up: two wrestlers, heads together, fighting for grips */
const TIE = { hip: [31, 58], sh: [46, 39], hd: [53.5, 27], kN: [46, 72], fN: [47, 91], kF: [20, 73], fF: [9, 91], eN: [56, 58], hN: [69, 55], eF: [60, 46], hF: [71, 35] };
/* mount: one flat on the mat with knees up, the other sitting on his chest */
const UNDER = { hip: [50, 82], sh: [82, 82], hd: [103, 79], kN: [32, 60], fN: [18, 90], kF: [44, 62], fF: [34, 90], eN: [80, 66], hN: [68, 55], eF: [100, 68], hF: [92, 56] };
const OVER = { hip: [58, 62], sh: [67, 37], hd: [73, 21], kN: [76, 88], fN: [48, 91], kF: [46, 84], fF: [28, 88], eN: [82, 52], hN: [85, 72], eF: [52, 52], hF: [66, 70] };
const UPPER_BODY = ["sh", "hd", "eN", "hN", "eF", "hF", "hip"];
function screen(c, S, t, p) {
  const { x, y, w, h } = S, on = p >= S.on, fl = on ? Math.max(0, 1 - (p - S.on) / 0.12) : 0;
  [x + 16, x + w - 16].forEach(hx => line(c, hx, 46, hx, y, "rgba(140,130,156,0.3)", 1.4));
  if (on) glow(c, x + w / 2, y + h / 2, w * 0.68, "rgba(90,150,255,0.16)");
  rrect(c, x, y, w, h, 7, "#0B0912", "#8A8498", 2);
  const iw = w - 8, ih = h - 8 - CAP, k = Math.min(iw / 118, ih / 91);
  c.save(); c.beginPath(); c.rect(x + 4, y + 4, iw, ih); c.clip(); c.translate(x + 4, y + 4);
  if (!on) { c.fillStyle = "#0E0B18"; c.fillRect(0, 0, iw, ih); }
  else {
    c.fillStyle = vgrad(c, 0, ih, [[0, "#122C5E"], [1, "#2F6FC4"]]); c.fillRect(0, 0, iw, ih);
    c.translate((iw - 120 * k) / 2, ih - 101 * k); c.scale(k, k);
    // the mat: a floor band and a gold ring
    c.fillStyle = "#0D1F4A"; c.fillRect(-20, 88, 160, 30);
    c.save(); c.translate(60, 95); c.scale(1, 0.15); circle(c, 0, 0, 57, null, GOLD, 14); c.restore();
    const d = Math.sin(t * wf(2.8));
    if (S.scene === 0) { // push and pull
      const me = nudge(TIE, d * 2.4, Math.abs(d) * 0.8, UPPER_BODY), him = nudge(mirror(TIE), d * 2.4, Math.abs(d) * 0.8, UPPER_BODY);
      athlete(c, him, PC); athlete(c, me, ORANGE);
    } else { // the one on top rides, the one below fights to frame him off
      const me = nudge(OVER, d * 1.6, -Math.max(0, d) * 2.4, ["sh", "hd", "eN", "eF"]);
      const him = nudge(UNDER, d * 1.2, -Math.max(0, d) * 2.2, ["eN", "hN", "eF", "hF", "hd"]);
      athlete(c, him, PC); athlete(c, me, ORANGE);
    }
    c.fillStyle = "rgba(12,4,20,0.14)"; c.fillRect(-40, -40, 200, 180);
    if (fl > 0) { c.fillStyle = `rgba(255,255,255,${fl})`; c.fillRect(-40, -40, 200, 180); }
  }
  c.restore();
  text(c, S.cap, x + w / 2, y + h - 4 - CAP / 2 + 1, "400 13px Anton", on ? S.ink : "#4a4050", "center", "middle");
  circle(c, x + 11, y + 11, 3, on ? "#FF3B3B" : "#3A1018", on ? CREAM : null, 1);
}
/* a front-row fan drawn as one lit silhouette, so a raised hand is always joined to shoulders and a head */
function frontFan(c, q, t, hype) {
  const r = q.r, x = q.x, s = q.arm || 0, inward = x < CX ? 1 : -1;
  const y = q.y - Math.abs(Math.sin(t * wf(5.2) + q.f)) * r * 0.2 * hype;
  const wave = Math.sin(t * wf(6.3) + q.f * 3) * (0.25 + 0.75 * hype);
  const hx = x + s * r * 1.72 + wave * r * 0.32, hy = y - r * 2.05 - Math.abs(wave) * r * 0.18;
  const body = col => {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - r * 1.95, y + r * 7); c.bezierCurveTo(x - r * 2, y + r * 1.4, x - r * 1.25, y + r * 1.05, x - r * 0.42, y + r * 0.95);
    c.lineTo(x + r * 0.42, y + r * 0.95); c.bezierCurveTo(x + r * 1.25, y + r * 1.05, x + r * 2, y + r * 1.4, x + r * 1.95, y + r * 7); c.closePath(); c.fill();
    c.fillRect(x - r * 0.38, y + r * 0.5, r * 0.76, r * 0.62);
    c.beginPath(); c.ellipse(x, y, r * 0.88, r, 0, 0, TAU); c.fill();
    if (q.hair === 1) circle(c, x, y - r * 0.2, r * 1.12, col);
    else if (q.hair === 2) circle(c, x - inward * r * 0.95, y + r * 0.2, r * 0.45, col);
    else if (q.hair === 3) circle(c, x, y - r * 1.02, r * 0.4, col);
    else if (q.hair === 4) { c.beginPath(); c.ellipse(x, y - r * 0.42, r * 1.04, r * 0.66, 0, Math.PI, 0); c.fill(); c.fillRect(x + inward * r * 0.2 - r * 0.7, y - r * 0.5, r * 1.4, r * 0.18); }
    if (!s) return;
    limb(c, [[x + s * r * 1.0, y + r * 1.55], [x + s * r * 2.02, y + r * 0.45], [hx, hy]], [r * 1.12, r * 0.84, r * 0.6]);
    circle(c, hx, hy, r * (q.hold === "fist" ? 0.45 : 0.36), col);
    if (q.hold === "open") {
      [-0.42, -0.14, 0.14, 0.42].forEach(k => line(c, hx + k * r * 0.55, hy - r * 0.08, hx + k * r * 0.95 + wave * r * 0.1, hy - r * (0.78 - Math.abs(k) * 0.35), col, r * 0.22));
      line(c, hx - s * r * 0.2, hy + r * 0.08, hx - s * r * 0.6, hy - r * 0.22, col, r * 0.24);
    }
  };
  c.save(); c.translate(inward * 1.8, -2); body("#D9772B"); c.restore();
  body("#0B0511");
  if (q.hold === "phone") {
    phone(c, hx, hy - r * 0.78, r * 0.86, wave * 0.1 + s * 0.06);
    [-1, 1].forEach(k => circle(c, hx + k * r * 0.45, hy - r * 0.12, r * 0.17, "#0B0511")); // fingertips round the phone
  }
}
/* one spectator: shoulders + head + hair, optional raised arms / phone, rim light from the stage */
function fan(c, q, col, rim, bob, wave) {
  const r = q.r, x = q.x, y = q.y + bob, inward = x < CX ? 1 : -1;
  c.fillStyle = col;
  if (q.arm) {
    const sides = q.arm === 3 ? [-1, 1] : [q.arm === 1 ? 1 : -1];
    sides.forEach(s => {
      const hx = x + s * r * 1.7 + wave * r * 0.55, hy = y - r * (q.phone ? 2.05 : 1.75) - Math.abs(wave) * r * 0.3;
      const big = r > 14;
      c.fillStyle = col; limb(c, [[x + s * r * 1.15, y + r * 1.7], [x + s * r * 2.0, y + r * 0.2], [hx, hy]], big ? [r * 0.95, r * 0.7, r * 0.48] : [r * 0.74, r * 0.56, r * 0.42]);
      circle(c, hx, hy, r * (big ? 0.36 : 0.34), col);
      if (big && !q.phone) {
        [-0.4, -0.135, 0.135, 0.4].forEach(k => line(c, hx + k * r * 0.5, hy - r * 0.08, hx + k * r * 0.82 + wave * r * 0.1, hy - r * (0.66 - Math.abs(k) * 0.3), col, r * 0.2));
        line(c, hx - s * r * 0.2, hy + r * 0.06, hx - s * r * 0.54, hy - r * 0.2, col, r * 0.22);
      }
      if (q.phone) phone(c, hx, hy - r * 0.72, r * 0.82, wave * 0.14 + s * 0.08);
    });
  }
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x - r * 1.85, y + r * (q.deep || 3.4)); c.bezierCurveTo(x - r * 1.9, y + r * 1.45, x - r * 1.2, y + r * 1.08, x - r * 0.42, y + r * 0.98);
  c.lineTo(x + r * 0.42, y + r * 0.98); c.bezierCurveTo(x + r * 1.2, y + r * 1.08, x + r * 1.9, y + r * 1.45, x + r * 1.85, y + r * (q.deep || 3.4)); c.closePath(); c.fill();
  c.fillRect(x - r * 0.36, y + r * 0.5, r * 0.72, r * 0.62);
  c.beginPath(); c.ellipse(x, y, r * 0.88, r, 0, 0, TAU); c.fill();
  if (q.hair === 1) circle(c, x, y - r * 0.22, r * 1.14, col);
  else if (q.hair === 2) circle(c, x - inward * r * 0.98, y + r * 0.18, r * 0.46, col);
  else if (q.hair === 3) circle(c, x, y - r * 1.02, r * 0.4, col);
  else if (q.hair === 4) { c.beginPath(); c.ellipse(x, y - r * 0.42, r * 1.04, r * 0.66, 0, Math.PI, 0); c.fill(); c.fillRect(x + inward * r * 0.2 - r * 0.7, y - r * 0.5, r * 1.4, r * 0.18); }
  if (rim) {
    c.strokeStyle = rim; c.lineWidth = Math.max(1, r * 0.15); c.lineCap = "round";
    const top = q.hair === 1 ? [y - r * 0.22, r * 1.12] : [y, r * 0.94];
    c.beginPath(); c.arc(x, top[0], top[1], Math.PI * (inward > 0 ? 1.3 : 1.12), Math.PI * (inward > 0 ? 1.88 : 1.7)); c.stroke();
  }
}
function crowd(c, list, col, rim, t, hype, amp, roll) {
  const wx = ((t / (LOOP || 8)) % 1) * 620 - 110; // starts and ends off the panel, so the loop has no seam
  list.forEach(q => {
    let bob = -Math.abs(Math.sin(t * wf(5.2) + q.f)) * q.r * amp * hype - Math.sin(t * wf(2) + q.f * 2) * 0.6;
    const k = roll ? hype * clamp(1 - Math.abs(q.x - wx) / 52) : 0;
    if (k > 0) bob -= k * q.r * 1.25;
    fan(c, k > 0.3 ? Object.assign({}, q, { arm: 3, phone: false }) : q, col, rim, bob, Math.sin(t * wf(6.3) + q.f * 3) * (0.25 + 0.75 * hype));
  });
}
function rays(c, cx, cy, R, n, rot, a, b) {
  for (let i = 0; i < n; i++) {
    const a0 = rot + i * TAU / n;
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a0, a0 + TAU / n * 0.52); c.closePath();
    c.fillStyle = i % 2 ? b : a; c.fill();
  }
}
function radial(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function medal(c, x, y, s, metal, shine) {
  line(c, x - 4.6 * s, y - 82 * s, x, y - 67 * s, ADCC, 2.2 * s); line(c, x + 4.6 * s, y - 82 * s, x, y - 67 * s, CREAM, 2.2 * s);
  circle(c, x, y - 63.5 * s, 4.6 * s, metal, "rgba(0,0,0,0.45)", 1.1 * s); circle(c, x, y - 63.5 * s, 2.2 * s, shine);
}
const CLEAR = [[1, 369, 124, 479], [296, 369, 419, 479]];
/* layer 1 = behind the podium, 0 = in front of everything but kept off him */
function confetti(c, t, p, layer) {
  if (p <= 0.58) return;
  const edge = 250 + (p - 0.58) * 1400;
  CONF.forEach((q, i) => {
    if ((i % 3 ? 1 : 0) !== layer) return;
    const u = (t * hz(q.v) + q.u) % 1, y = 250 + u * 510; if (y > edge) return;
    const x = q.x + Math.sin(t * wf(q.w * 0.6) + q.a) * q.sway;
    // keep it off the two screens and the ribbon words; the near layer also leaves him and the medallists alone
    if (CLEAR.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)) return;
    if (!layer && ((Math.abs(x - CX) < 82 && y > 376 && y < 690) || Math.hypot(x - 108, y - 498) < 24 || Math.hypot(x - 312, y - 510) < 24)) return;
    confettiPiece(c, x, y, layer ? q.s * 0.8 : q.s, t * wf(q.w) + q.a, q.col, Math.cos(t * wf(q.w * 1.3) + q.a));
  });
}
function block(c, x0, x1, top, num, size, face, faceLo, cap, ink) {
  poly(c, [[x0, top], [x1, top], [x1 - 8, top - 12], [x0 + 8, top - 12]], cap);
  c.fillStyle = vgrad(c, top, FLOOR, [[0, face], [1, faceLo]]); c.fillRect(x0, top, x1 - x0, FLOOR - top + 30);
  halftone(c, x0 + 3, top + (FLOOR - top) * 0.3, x1 - x0 - 6, (FLOOR - top) * 0.7, "rgba(15,0,8,0.4)", 8, 3, "down");
  c.fillStyle = GOLD; c.fillRect(x0, top, x1 - x0, 4.5);
  line(c, x0 + 1, top + 5, x0 + 1, FLOOR, "rgba(255,247,237,0.4)", 1.6);
  const y = top + 8 + size * 0.5;
  text(c, num, (x0 + x1) / 2 + 3, y + 3, `400 ${size}px Anton`, INK, "center", "middle");
  text(c, num, (x0 + x1) / 2, y, `400 ${size}px Anton`, ink, "center", "middle");
}

return {
  w: 420, rim: CREAM,
  bg(c) {
    const W = this.w;
    c.fillStyle = vgrad(c, 0, H, [[0, "#030106"], [0.3, "#0d0310"], [0.45, "#23061a"], [0.68, "#14040f"], [0.82, "#07020a"], [1, "#030105"]]); c.fillRect(-OV, 0, W + OV, H);
    halftone(c, -OV, 150, W + OV, 190, "rgba(200,16,46,0.22)", 11, 3.2, "down");
    // lighting truss
    for (const y of [16, 46]) line(c, -OV, y, W, y, "#3A3442", 5);
    for (let x = -OV; x < W; x += 30) { line(c, x, 16, x + 15, 46, "#2C2733", 3); line(c, x + 15, 46, x + 30, 16, "#2C2733", 3); }
    for (const y of [15, 45]) line(c, -OV, y, W, y, "rgba(255,247,237,0.16)", 1.5);
  },
  draw(c, t, p) {
    const W = this.w;
    const lit = seg(p, 0.05, 0.45), burst = ease(seg(p, 0.3, 0.66)), hype = ease(seg(p, 0.46, 0.7));
    const u0 = seg(p, 0.22, 0.47), up = u0 * u0 * (3 - 2 * u0), arms = seg(p, 0.46, 0.63);

    /* ---- light behind him: a slow sunburst, then a hot core ---- */
    const RY = 468;
    c.save(); c.translate(CX, RY); c.scale(1.12, 0.72); c.translate(-CX, -RY);
    c.fillStyle = radial(c, CX, RY, 10, 250, [[0, `rgba(255,120,30,${0.35 + 0.5 * burst})`], [0.45, `rgba(200,16,46,${0.3 + 0.35 * burst})`], [1, "rgba(200,16,46,0)"]]); circle(c, CX, RY, 250, c.fillStyle);
    if (burst > 0) {
      c.globalAlpha = burst;
      rays(c, CX, RY, 340, 28, t * (TAU / 14) / (LOOP || 8),
        radial(c, CX, RY, 20, 300, [[0, "rgba(255,210,0,0.85)"], [0.55, "rgba(249,115,22,0.42)"], [1, "rgba(249,115,22,0)"]]),
        radial(c, CX, RY, 20, 320, [[0, "rgba(255,150,30,0.8)"], [0.55, "rgba(226,24,51,0.55)"], [1, "rgba(226,24,51,0)"]]));
      c.globalAlpha = 1;
    }
    c.restore();

    /* ---- far lights and the balcony rail ---- */
    FAR.forEach(q => circle(c, q.x, q.y + bowl(q.x, 8), q.s, `rgba(255,236,200,${(0.16 + 0.5 * Math.max(0, Math.sin(t * wf(q.w) + q.f))) * lit})`));
    c.beginPath(); for (let x = -OV; x <= W; x += 22) c[x === -OV ? "moveTo" : "lineTo"](x, 306 + bowl(x, 14)); c.strokeStyle = "#1a0512"; c.lineWidth = 5; c.stroke();
    for (let x = -14; x <= W; x += 19) circle(c, x, 306 + bowl(x, 14), 1.5, `rgba(255,214,140,${0.25 + 0.65 * lit})`);

    /* ---- upper stands ---- */
    const UC = ["#2E0A22", "#3A0E28", "#461130", "#4E1433", "#47122F", "#3F0F2A", "#350C24", "#2B091F", "#2D0A21", "#31081F"];
    UPPER.forEach((list, i) => {
      crowd(c, list, UC[i], `rgba(255,150,80,${0.22 + 0.3 * lit})`, t, hype, 0.45, true);
    });
    /* ---- lower stands, wrapping round behind the podium ---- */
    const LC = ["#360C25", "#2E0920", "#26071C", "#1E0518", "#180414", "#120310"];
    LOWER.forEach((list, i) => crowd(c, list, LC[i], `rgba(255,${160 - i * 18},60,${0.34 + 0.34 * lit})`, t, hype, 0.4));
    // haze so he reads against them
    c.save(); c.globalCompositeOperation = "screen";
    c.translate(CX, 512); c.scale(1, 1.2);
    c.fillStyle = radial(c, 0, 0, 0, 122, [[0, `rgba(255,150,40,${0.2 + 0.5 * burst})`], [0.55, `rgba(230,60,30,${0.12 + 0.24 * burst})`], [1, "rgba(200,16,46,0)"]]);
    circle(c, 0, 0, 122, c.fillStyle); c.restore();

    /* ---- spotlights snap on one by one ---- */
    c.save(); c.globalCompositeOperation = "screen";
    LAMPS.forEach(([lx, on, tx, rgb], i) => {
      if (p < on) return;
      const fl = Math.max(0, 1 - (p - on) / 0.1), ex = tx + Math.sin(t * wf(0.8) + i * 1.9) * 9, ey = 610;
      const g = c.createLinearGradient(lx, 60, ex, ey);
      g.addColorStop(0, `rgba(${rgb},${0.5 + 0.4 * fl})`); g.addColorStop(0.55, `rgba(${rgb},${0.17 + 0.3 * fl})`); g.addColorStop(1, `rgba(${rgb},${0.03 + 0.1 * fl})`);
      poly(c, [[lx - 6, 60], [lx + 6, 60], [ex + 34, ey], [ex - 34, ey]], g);
    });
    c.restore();
    LAMPS.forEach(([lx, on, tx], i) => {
      const onn = p >= on, fl = onn ? Math.max(0, 1 - (p - on) / 0.1) : 0, ang = Math.atan2(tx - lx, 560);
      c.save(); c.translate(lx, 58); c.rotate(-ang);
      rrect(c, -10, -12, 20, 20, 4, "#17141d", "#4c4656", 1.5); c.fillStyle = onn ? "#FFF6DF" : "#3a3440"; c.beginPath(); c.ellipse(0, 9, 8.5, 4, 0, 0, TAU); c.fill(); c.restore();
      if (onn) { glow(c, lx, 66, 22 + 30 * fl, "rgba(255,236,190,0.9)"); if (fl > 0) spark(c, lx, 66, 30 * fl, "#fff"); }
    });

    /* ---- the two arena screens, hung from the truss ---- */
    SCREENS.forEach(S => screen(c, S, t, p));

    /* ---- near stands either side of the podium ---- */
    SIDES.forEach((pair, i) => pair.forEach((list, side) => {
      const y = [592, 631, 672][i];
      c.save(); c.translate(side ? 408 : 8, y); c.scale(1, 0.34); glow(c, 0, 0, 90, `rgba(190,24,54,${0.34 + 0.18 * lit})`); c.restore();
      crowd(c, list, ["#1C0517", "#150312", "#10020E"][i], `rgba(255,${140 - i * 18},60,${0.34 + 0.3 * lit})`, t, hype, 0.34);
    }));
    [{ x: 40, y: 588, r: 12.5, f: 2, hair: 1 }, { x: 380, y: 590, r: 12.5, f: 4, hair: 0 }].forEach(q => fan(c, q, "#1C0517", "rgba(255,150,60,0.75)", -Math.abs(Math.sin(t * wf(5.2) + q.f)) * 3 * hype, 0));
    // a Maryland flag in the stands
    if (!FLAG) { FLAG = makeCanvas(120, 80); mdFlag(FLAG.getContext("2d"), 0, 0, 120, 80); }
    {
      const fx = 17, fy = 488 - Math.abs(Math.sin(t * wf(2.6))) * 3 * hype, sw = Math.sin(t * wf(2.6)) * 0.05;
      c.save(); c.translate(fx, fy + 100); c.rotate(sw); c.translate(-fx, -(fy + 100));
      line(c, fx, fy - 2, fx + 6, fy + 118, "#C9B9A6", 3);
      for (let i = 0; i < 12; i++) { const dy = Math.sin(i * 0.55 - t * wf(5)) * 2.6 * (i / 11); c.drawImage(FLAG, i * 10, 0, 10.5, 80, fx + 1 + i * 3.9, fy + dy, 4.3, 30); }
      c.fillStyle = "#1C0517"; limb(c, [[fx + 24, fy + 112], [fx + 24, fy + 90], [fx + 4, fy + 68]], [13, 10, 7]); circle(c, fx + 3.8, fy + 67, 5, "#1C0517");
      line(c, fx + 9, fy + 68, fx + 26, fy + 88, "rgba(255,150,60,0.75)", 1.4);
      c.restore();
    }

    {
      const bob = Math.abs(Math.sin(t * wf(4.2) + 1)) * 6 * hype;
      c.save(); c.translate(391, 556 - bob); c.rotate(0.12 + Math.sin(t * wf(4.2)) * 0.1 * hype); c.scale(0.9, 0.9);
      c.fillStyle = "#1C0517"; limb(c, [[-6, 46], [9, 30], [2, 14]], [14, 11, 8]); line(c, 13, 29, 8, 15, "rgba(255,150,60,0.75)", 1.4);
      rrect(c, -5, -30, 9, 24, 4.5, ADCC); rrect(c, -11, -12, 24, 27, 7, ADCC);
      c.fillStyle = ADCC; c.beginPath(); c.ellipse(-12, 1, 4, 8, -0.5, 0, TAU); c.fill();
      [0, 1].forEach(i => line(c, 3.5 + i * 4.5, -10, 3.5 + i * 4.5, -4, "#7d0b20", 1.4));
      text(c, "1", 1, 3, "400 17px Anton", CREAM, "center", "middle");
      c.restore();
    }

    /* ---- flashes in the stands ---- */
    FLASH.forEach(([x, y], i) => {
      if (p < 0.2 || (p < 0.6 && i % 3)) return;
      const volley = p > 0.6 && p < 0.84 ? Math.max(0, 1 - Math.abs(p - 0.63 - (i % 7) * 0.028) / 0.035) : 0;
      const u = volley > 0 ? 0.1 * (1 - volley) : (t * hz(0.55 + (i % 4) * 0.12) + i * 0.381) % 1; if (u > 0.1) return;
      const k = 1 - u / 0.1; glow(c, x, y, 10 + 20 * k, "rgba(255,255,255,0.8)"); spark(c, x, y, 5 + 11 * k, "#fff");
    });

    confetti(c, t, p, 1);

    /* ---- podium ---- */
    c.save(); c.translate(CX, FLOOR - 2); c.scale(1, 0.16); circle(c, 0, 0, 190, "rgba(0,0,0,0.6)"); c.restore();
    block(c, 60, 159, T2, "2", 36, "#8E0C24", "#4A0616", "#C9364A", "#EEF2FA");
    block(c, 261, 360, T3, "3", 30, "#8E0C24", "#4A0616", "#C9364A", "#F4B27A");
    block(c, 157, 263, T1, "1", 72, "#E21833", "#8A0A20", "#FF7A5C", "#FFE14A");
    // block 1 throws a shadow on its neighbours
    [[157, -26, T2], [263, 26, T3]].forEach(([x, w, top]) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "rgba(20,0,8,0.55)"); g.addColorStop(1, "rgba(20,0,8,0)"); c.fillStyle = g; c.fillRect(Math.min(x, x + w), top + 4.5, Math.abs(w), FLOOR - top); });
    glow(c, CX, T1 - 6, 62, `rgba(255,235,170,${0.55 * lit})`);

    /* ---- the other two medallists: silver stands easy, bronze puts one fist up ---- */
    const sway = Math.sin(t * wf(2.2)) * 0.5;
    person(c, { x: 108, y: T2 - 5, h: SILVER_H, top: "#2E5266", bottom: SKIN, shorts: "#100c1c", shoe: SKIN, rim: "#8C4A42", rimDx: 1.6,
      pose: { lElbow: [-17, -62], lHand: [-18, -46.5], rElbow: [17, -62], rHand: [18, -46.5], head: [1.4 + sway * 0.3, -91] } });
    medal(c, 108, T2 - 5, SILVER_H / 100, "#C9CFDD", "#F4F7FF");
    const wv = Math.sin(t * wf(6)) * 2.6 * (0.3 + 0.7 * hype);
    person(c, { x: 312, y: T3 - 5, h: BRONZE_H, top: "#4C3A5E", bottom: SKIN, shorts: "#100c1c", shoe: SKIN, rim: "#8C4A42", pose: { rElbow: [23.5, -74], rHand: [24.5 + wv, -93], head: [-1.2, -91] } });
    medal(c, 312, T3 - 5, BRONZE_H / 100, "#B86E35", "#E9A56A");

    /* ---- him ---- */
    const s = ME_H / 100, y = T1 - 5 + (1 - up) * 46, a = Math.min(back(arms), 1.035);
    const pump = hype * Math.sin(t * wf(5.2)) * 1.1, breathe = Math.sin(t * wf(2.6)) * 0.5 * up;
    const pose = {
      lKnee: mix([-9, -24], [-8, -26], up), lFoot: [-9.5, -2], rKnee: mix([14, -40], [8, -26], up), rFoot: mix([10, -22], [10, -2], up),
      lElbow: mix([-17, -63], [-24, -84 - pump * 0.6], a), lHand: mix([-18.5, -47], [-33, -96.5 - pump], a),
      rElbow: mix([17, -63], [24, -84 - pump * 0.6], a), rHand: mix([18.5, -47], [33, -96.5 - pump], a),
      head: [0, -91 - breathe * 0.5]
    };
    glow(c, CX, y - 72 * s, 108, `rgba(255,214,90,${0.6 * burst})`);
    const pop = seg(p, 0.6, 0.8);
    if (pop > 0 && pop < 1) glow(c, CX, y - 92 * s, 70 + pop * 170, `rgba(255,238,190,${0.75 * (1 - pop)})`);
    c.save();
    if (up < 1) { c.beginPath(); c.rect(-OV, 0, W + OV * 2, T1 - 1); c.clip(); }
    const rimG = c.createLinearGradient(0, -106, 0, 0); // local body units: 0 = above his head, 1 = feet
    [[0, 0.45], [0.19, 0.4], [0.24, 1], [1, 1]].forEach(([k, al]) => rimG.addColorStop(k, `rgba(255,196,92,${al})`));
    const me = { x: CX, y, h: ME_H, top: ME_TOP, bottom: SKIN, shorts: "#222A62", shoe: SKIN, badge: true, rim: rimG, pose };
    person(c, Object.assign({ rimDx: 1.15 }, me)); person(c, Object.assign({ rimDx: -1.15 }, me));
    // rash guard cut: darker side panels and raglan seams
    c.save(); c.translate(CX, y); c.scale(s, s);
    [-1, 1].forEach(d => {
      poly(c, [[d * 13.6, -70], [d * 10.3, -60], [d * 9.2, -55], [d * 10.4, -47.4], [d * 6.4, -47.4], [d * 6, -56], [d * 8.6, -66]], "#A8400A");
      line(c, d * 4.6, -82.6, d * 11.6, -71.5, "#A8400A", 1.1);
      // shorts: side stripe, leg hem and a lit inner seam, so they read as shorts and not a slab
      const k = d < 0 ? pose.lKnee : pose.rKnee, ex = d * 5.5 * 0.22 + k[0] * 0.78, ey = -49 * 0.22 + k[1] * 0.78;
      line(c, d * 10, -49, ex + d * 3.2, ey - 0.6, GOLD, 1.5);
      line(c, ex - 3.5, ey + 2.5, ex + 3.5, ey + 2.5, GOLD, 1.3);
      line(c, d * 1.1, -45.5, ex - d * 3.6, ey - 0.4, "rgba(255,196,92,0.55)", 0.8);
    });
    line(c, -9.8, -48.4, 9.8, -48.4, "#A8400A", 1.3);
    c.restore();
    // his medal, hung low enough to clear the hexagon on his chest
    c.save(); c.translate(CX, y); c.scale(s, s);
    line(c, -4.4, -82, -0.2, -63.5, ADCC, 2.2); line(c, 4.4, -82, 0.2, -63.5, CREAM, 2.2);
    circle(c, 0, -59.5, 4.8, GOLD, "#8a6100", 1.1); circle(c, 0, -59.5, 2.3, "#FFF0A0");
    c.restore();
    c.restore();
    if (up >= 1) { c.save(); c.translate(CX, T1 - 4); c.scale(1, 0.18); circle(c, 0, 0, 30, "rgba(0,0,0,0.28)"); c.restore(); }
    // medal glint
    if (p > 0.5) spark(c, CX + 5, y - 62 * s, 5 + 9 * Math.max(0, Math.sin(t * wf(3.3) + 1)), "#FFFBE0");

    /* ---- the front of the crowd, filming ---- */
    c.save(); c.globalCompositeOperation = "screen";
    c.fillStyle = vgrad(c, 650, 790, [[0, "rgba(226,24,51,0)"], [0.5, `rgba(226,24,51,${0.25 + 0.3 * lit})`], [1, "rgba(120,8,30,0.2)"]]); c.fillRect(-OV, 650, W + OV, 140);
    [[20, 716], [402, 712]].forEach(([x, gy]) => glow(c, x, gy, 82, `rgba(249,115,22,${0.55 * burst})`));
    c.restore();
    FRONT.forEach(q => frontFan(c, q, t, hype));

    confetti(c, t, p, 0);
  },
  front(c, t, p) {
    if (p <= 0.62) return;
    const edge = 100 + (p - 0.62) * 1900;
    FRONTCONF.forEach(q => {
      const u = (t * hz(q.v) + q.u) % 1, yy = 60 + u * 760, x = q.x + Math.sin(t * wf(q.w * 0.6) + q.a) * q.sway;
      if (yy > edge || CLEAR.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && yy > y0 && yy < y1)) return;
      confettiPiece(c, x, yy, q.s, t * wf(q.w) + q.a, q.col, Math.cos(t * wf(q.w * 1.3) + q.a));
    });
  }
};
})();
