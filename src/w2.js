/* panel 2: full-time software engineer offer. Tiny him, huge New York, looking up.
   Layout: digit ends ~y210, y212..368 is left for the photo card (tower only), billboard from y380,
   lobby from y543, him on the left looking up at the sign, fist to the sky. */
const world2 = (() => {
/* ---------- one camera for the whole street: low, tilted up, so every vertical converges ---------- */
const TH = 25.6 * Math.PI / 180, CT = Math.cos(TH), ST = Math.sin(TH), F = 412, CX = 150, CY = 420, EYE = 1;
const P = (X, Y, Z) => { const zz = (Y - EYE) * ST + Z * CT; return [CX + F * X / zz, CY - F * ((Y - EYE) * CT - Z * ST) / zz]; };
const FRONT = (x0, x1, y0, y1, z) => [P(x0, y1, z), P(x1, y1, z), P(x1, y0, z), P(x0, y0, z)];
const SIDEF = (x, z0, z1, y0, y1) => [P(x, y1, z0), P(x, y1, z1), P(x, y0, z1), P(x, y0, z0)];
const GND = (x0, x1, z0, z1) => [P(x0, 0, z1), P(x1, 0, z1), P(x1, 0, z0), P(x0, 0, z0)];
const mix = (a, b, u) => a + (b - a) * u;

/* ---------- windows: built once, lit by a wave that climbs from street to sky ---------- */
const R = rng(2027);
const WARM = ["#FFD667", "#FFD667", "#FFE9A8", "#FFB547", "#FFF4D6", "#A8E6FF"];
const onCanvas = q => q.some(a => a[0] > -28 && a[0] < 322) && q.some(a => a[1] > -12 && a[1] < 660);
function grid(list, face, cols, y0, y1, fh, o = {}) {
  const mx = o.mx ?? 0.17, my = o.my ?? 0.2;
  for (let y = y0; y + fh * 0.6 < y1; y += fh) {
    const rowOn = R() < (o.row ?? 0);
    for (let j = 0; j < cols; j++) {
      const q = face((j + mx) / cols, (j + 1 - mx) / cols, y + fh * my, y + fh * (1 - my * 0.8));
      const on = R() < (o.prob ?? 0.6) || rowOn, col = WARM[Math.floor(R() * WARM.length)], tw = R() < 0.05 ? R() * 6 : -1;
      if (!onCanvas(q)) continue;
      const cy = (q[0][1] + q[2][1]) / 2;
      if (q[2][1] - q[0][1] < 1.1) continue;
      list.push({ q, y: cy, on, col, tw });
    }
  }
}
const faceF = (x0, x1, z) => (u0, u1, a, b) => FRONT(mix(x0, x1, u0), mix(x0, x1, u1), a, b, z);
const faceS = (x, z0, z1) => (u0, u1, a, b) => SIDEF(x, mix(z0, z1, u0), mix(z0, z1, u1), a, b);
const wave = (y, p) => clamp((p - 0.05 - 0.72 * clamp((648 - y) / 660)) / 0.07);
const batch = (c, quads, fill) => { c.beginPath(); for (const q of quads) { c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.lineTo(q[3][0], q[3][1]); c.closePath(); } c.fillStyle = fill; c.fill(); };
function lights(c, list, p, t, off, alpha = 1) {
  batch(c, list.map(w => w.q), off);
  const steady = new Map(), rest = [];
  for (const w of list) {
    if (!w.on) continue;
    const v = wave(w.y, p); if (v <= 0) continue;
    const dip = w.tw >= 0 && Math.sin(t * wf(1.7) + w.tw * 9) > 0.55 ? 0.22 : 1;
    if (v < 1 || dip < 1) { rest.push([w, v, dip]); continue; }
    if (!steady.has(w.col)) steady.set(w.col, []); steady.get(w.col).push(w.q);
  }
  c.globalAlpha = alpha; steady.forEach((quads, col) => batch(c, quads, col));
  for (const [w, v, dip] of rest) {
    c.globalAlpha = v * alpha * dip; poly(c, w.q, w.col);
    if (v < 1) { c.globalAlpha = Math.sin(v * Math.PI); poly(c, w.q, "#FFFFFF"); }
  }
  c.globalAlpha = 1;
}

/* ---------- far skyline (hazy) ---------- */
const FAR = [ // x0, x1, z, height, face, side, spire
  [-30, -21, 62, 74, "#4F7FD2", "#3F6CC0", 0], [-17.5, -12, 52, 84, "#3F6FC8", "#325DB4", 1],
  [-13, -7, 66, 62, "#5A8BDA", "#4A7AC9", 0], [-9.5, -5.5, 44, 52, "#3560BA", "#2A4FA6", 0],
  [17, 23.5, 56, 128, "#4272C9", "#3460B5", 1], [8, 12.5, 48, 66, "#3864BE", "#2C52A8", 0],
  [12, 19, 70, 84, "#5C8EDC", "#4B7CCB", 0], [26, 34, 60, 78, "#4A79CD", "#3B68BA", 0], [5.5, 9, 75, 100, "#6495E0", "#5484D0", 1]
].sort((a, b) => b[2] - a[2]);
const FARWIN = FAR.map(([x0, x1, z, h]) => { const l = []; grid(l, faceF(x0, x1, z), Math.max(3, Math.round((x1 - x0) / 1.3)), 6, h - 2, 2.6, { prob: 0.3, mx: 0.22, my: 0.3 }); return l; });

/* ---------- the tower at the end of the street: broad enough that its edges run up past the digit ---------- */
const MZ = 24, SEC = [{ hw: 7.6, y0: 0, y1: 19.6, cols: 11 }, { hw: 7.2, y0: 20.2, y1: 52, cols: 9 }, { hw: 6.6, y0: 52.8, y1: 140, cols: 7 }];
const MWIN = [];
grid(MWIN, faceF(-7.6, 7.6, MZ), 11, 6.4, 19.2, 1.3, { prob: 0.6, row: 0.1, mx: 0.2 });
grid(MWIN, faceF(-7.2, 7.2, MZ), 9, 20.6, 51.4, 1.55, { prob: 0.58, row: 0.12, mx: 0.2 });
grid(MWIN, faceF(-6.6, 6.6, MZ), 7, 53.4, 130, 2.1, { prob: 0.56, row: 0.14, mx: 0.2 });

/* ---------- the two near towers framing him ---------- */
const NX = 7.2, NZ0 = 19.4, NZ1 = 23.8, LH = 170, RH = 33;
const LWIN = [], RWIN = [], LSIDE = [], RSIDE = [];
grid(LWIN, faceF(-18, -NX - 0.3, NZ0), 7, 4.5, 120, 1.55, { prob: 0.34, row: 0.08 });
grid(LSIDE, faceS(-NX, NZ0, NZ1), 3, 4.5, 120, 1.55, { prob: 0.45, row: 0.1, mx: 0.14 });
grid(RWIN, faceF(NX + 0.3, 18, NZ0), 7, 4.5, RH - 1, 1.55, { prob: 0.36, row: 0.08 });
grid(RSIDE, faceS(NX, NZ0, NZ1), 3, 4.5, RH - 1, 1.55, { prob: 0.45, row: 0.1, mx: 0.14 });

const lerp2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];

/* ---------- billboard (top edge at y380, under the photo card) ---------- */
const BZ = 23, BW = 5.85, BY0 = 6.0, BY1 = 14.9;
const BQ = FRONT(-BW, BW, BY0, BY1, BZ);
const BT = BQ[0][1], BB = BQ[3][1], halfAt = y => mix(BQ[1][0] - CX, BQ[2][0] - CX, (y - BT) / (BB - BT));
function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
function ticker(c, k, y) {
  const col = "#7DF0FF", font = "700 12px Poppins"; c.font = font;
  const words = k ? ["OFFER ACCEPTED"] : ["INTERN", "FULL-TIME"], w = words.map(s => c.measureText(s).width), total = k ? w[0] : w[0] + w[1] + 26;
  let x = CX - total / 2;
  text(c, words[0], x, y, font, col, "left", "middle");
  if (!k) { const ax = x + w[0] + 5; line(c, ax, y - 0.5, ax + 15, y - 0.5, GOLD, 2.4); line(c, ax + 15, y - 0.5, ax + 10, y - 4.5, GOLD, 2.4); line(c, ax + 15, y - 0.5, ax + 10, y + 3.5, GOLD, 2.4);
    text(c, words[1], x + w[0] + 26, y, font, col, "left", "middle"); }
  [x - 10, x + total + 10].forEach(sx => star(c, sx, y - 0.5, 4.6, GOLD));
}
function billboard(c, t, p) {
  const on = clamp((p - 0.2) / 0.1);
  // bracket shadow and underside (we are looking up at it)
  poly(c, [BQ[3], BQ[2], P(BW, BY0, MZ), P(-BW, BY0, MZ)], "#070B24");
  c.save(); c.translate(0, 8); poly(c, BQ, "rgba(3,6,28,0.45)"); c.restore();
  if (on > 0) { glow(c, CX, (BT + BB) / 2, 150, `rgba(255,214,90,${0.4 * on})`); }
  poly(c, BQ, "#0A0F2E", on > 0 ? GOLD : "#56618F", 5);
  const band = (a, b, col) => poly(c, [[CX - halfAt(a) + 4, a], [CX + halfAt(a) - 4, a], [CX + halfAt(b) - 4, b], [CX - halfAt(b) + 4, b]], col);
  const flash = p > 0.6 && p < 0.74 ? Math.sin((p - 0.6) / 0.14 * Math.PI) : 0;
  band(BT + 4, BB - 4, "#101A52");
  // header
  band(BT + 4, BT + 26, p > 0.66 ? ORANGE : "#1B2668");
  if (p > 0.66) text(c, "</>  WELCOME", CX, BT + 16, "700 13px Poppins", "#FFF7ED", "center", "middle");
  // SOFTWARE / ENGINEER types on
  const words = ["SOFTWARE", "ENGINEER"], typed = Math.floor(clamp((p - 0.28) / 0.32) * 16.001);
  words.forEach((s, i) => {
    const y = BT + (i ? 109 : 68), want = (halfAt(y - 16) - 10) * 2;
    c.font = "400 46px Anton"; const size = 46 * want / c.measureText(s).width;
    c.font = `400 ${size}px Anton`; const full = c.measureText(s).width, n = clamp(typed - i * 8, 0, 8), part = s.slice(0, n);
    c.save(); c.translate(CX - full / 2, y);
    c.scale(1, Math.min(1, 40 / (size * 0.86)));
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = "#FF5A36"; c.fillText(part, 1.8, 2.4); c.fillStyle = i ? "#FFD200" : "#FFF7ED"; c.fillText(part, 0, 0);
    if (p > 0.26 && p < 0.62 && typed >= i * 8 && typed < i * 8 + 8) { c.fillStyle = GOLD; c.fillRect(c.measureText(part).width + 2, -30, 7, 30); }
    c.restore();
  });
  // news ticker
  const ty = BB - 21;
  band(ty, BB - 4, "#05081F");
  if (p > 0.66) {
    c.save(); c.beginPath(); c.rect(CX - halfAt(ty) + 5, ty, halfAt(ty) * 2 - 10, 17); c.clip();
    const ph = (t * hz(0.23) + 0.22) % 1, k = ph < 0.66 ? 0 : 1, since = k ? ph - 0.66 : ph, slide = 1 - ease(since / 0.07);
    ticker(c, k, ty + 9.5 + slide * 17); if (slide > 0) ticker(c, 1 - k, ty - 7.5 + slide * 17);
    c.restore();
  }
  if (flash > 0) { c.globalAlpha = flash * 0.75; poly(c, BQ, "#FFF9E0"); c.globalAlpha = 1; }
  // chasing bulbs
  const per = [[BQ[0], BQ[1], 14], [BQ[1], BQ[2], 10], [BQ[2], BQ[3], 14], [BQ[3], BQ[0], 10]]; let n = 0;
  per.forEach(([a, b, m]) => { for (let i = 0; i < m; i++, n++) { const q = lerp2(a, b, i / m), lit = on > 0 && ((n + Math.floor(t * hz(4.6) * 3 + 1e-6)) % 3 !== 0);
    circle(c, q[0], q[1], 2.7, lit ? "#FFF3B0" : "#6B6030"); } });
}

/* ---------- the building's entrance: glass lobby, canopy, a door that swings open for him ---------- */
const DX = 197, DB = 641;
function lobby(c, t, p) {
  const open = ease((p - 0.55) / 0.3), lit = 0.12 + 0.88 * clamp((p - 0.04) / 0.14);
  const warm = (x, y, w, h) => { c.fillStyle = "#1B2357"; c.fillRect(x, y, w, h); c.globalAlpha = lit; c.fillStyle = vgrad(c, 548, DB, [[0, "#FFF6CF"], [0.6, "#FFD978"], [1, "#F59A2E"]]); c.fillRect(x, y, w, h); c.globalAlpha = 1; };
  // stone portal
  rrect(c, DX - 60, 543, 120, 98, [4, 4, 0, 0], "#080D2A", "#7E9BF2", 2.5);
  // tall transom panes
  warm(DX - 54, 549, 108, 16); for (let i = 1; i < 6; i++) { c.fillStyle = "#24306E"; c.fillRect(DX - 54 + i * 18 - 1, 549, 2, 16); }
  // ground floor glass wall
  warm(DX - 54, 579, 108, DB - 579);
  // inside: reception desk, lamps, a plant
  rrect(c, DX - 52, 620, 24, 21, [6, 6, 0, 0], "rgba(120,55,8,0.55)");
  c.fillStyle = "rgba(120,55,8,0.5)"; c.fillRect(DX - 16, 612, 32, 29); c.fillRect(DX - 8, 600, 16, 12);
  [[-42, 590], [0, 587], [42, 590]].forEach(([dx, y]) => { line(c, DX + dx, 580, DX + dx, y, "#6A3A10", 1.2); glow(c, DX + dx, y + 3, 11, `rgba(255,255,255,${0.9 * lit})`); circle(c, DX + dx, y + 2, 2.6, "#FFFFFF"); });
  for (let i = 0; i < 6; i++) { c.save(); c.translate(DX + 43, 629); c.rotate(-1.2 + i * 0.48); c.fillStyle = "#1E5B4A"; c.beginPath(); c.ellipse(0, -10, 2.8, 10, 0, 0, TAU); c.fill(); c.restore(); }
  c.fillStyle = "#0E1440"; c.fillRect(DX + 36, 628, 14, 13);
  // fixed glass, then the two doors swinging out toward him
  [-54, -28, 28, 54].forEach(dx => { c.fillStyle = "#24306E"; c.fillRect(DX + dx - 1.5, 579, 3, DB - 579); });
  if (open > 0.02) { c.globalAlpha = Math.min(1, open * 1.3); c.fillStyle = vgrad(c, 581, DB, [[0, "#FFF9E0"], [0.5, "#FFE9A0"], [1, "#FFB845"]]); c.fillRect(DX - 26, 581, 52, DB - 581); c.globalAlpha = 1;
    c.save(); c.globalCompositeOperation = "lighter"; glow(c, DX, 612, 58, `rgba(255,190,80,${0.34 * open})`); c.restore(); }
  const ang = open * 1.22, w = 26 * Math.cos(ang), grow = Math.sin(ang) * 11;
  [-1, 1].forEach(d => {
    const hx = DX + d * 26, fx = hx - d * w;
    poly(c, [[fx, 581 - grow * 0.4], [hx, 581], [hx, DB], [fx, DB + grow]], `rgba(120,200,255,${0.32 + open * 0.34})`, "#F2B21B", 2.8);
    const kx = fx + d * 5 * Math.cos(ang); line(c, kx, 603, kx, 621 + grow * 0.5, "#FFFFFF", 2.6);
    line(c, mix(hx, fx, 0.75), 595, mix(hx, fx, 0.3), 586, "rgba(255,255,255,0.75)", 2);
  });
  // canopy, seen from below, carrying the building number
  poly(c, [[DX - 50, 578], [DX + 50, 578], [DX + 56, 586], [DX - 56, 586]], "rgba(5,8,30,0.4)");
  poly(c, [[DX - 58, 564], [DX + 58, 564], [DX + 50, 579], [DX - 50, 579]], "#10184A", "#7E9BF2", 1.5);
  rrect(c, DX - 58, 556, 116, 11, 2, "#8FA6F0");
  rrect(c, DX - 24, 551, 48, 19, 3, p > 0.5 ? GOLD : "#2A3266", INK, 2);
  text(c, "2027", DX, 561.2, "400 14px Anton", p > 0.5 ? "#141B38" : "#66709C", "center", "middle");
  // steps
  poly(c, [[DX - 60, DB], [DX + 60, DB], [DX + 66, DB + 5], [DX - 66, DB + 5]], "#A9B6EA");
  poly(c, [[DX - 66, DB + 5], [DX + 66, DB + 5], [DX + 66, DB + 9], [DX - 66, DB + 9]], "#46528F");
}
/* lit shop windows along the far ends of the block */
function shops(c, p) {
  const lit = clamp((p - 0.04) / 0.14);
  [[-28, 46], [22, 34], [262, 26], [292, 34]].forEach(([x, w], i) => {
    rrect(c, x, 601, w, 40, [w / 2.4, w / 2.4, 0, 0], "#1A2460", "#4C68C8", 2);
    c.globalAlpha = lit * 0.92; rrect(c, x + 3, 605, w - 6, 36, [w / 2.6, w / 2.6, 0, 0], i % 2 ? "#9FDCFF" : "#FFD978"); c.globalAlpha = 1;
    c.fillStyle = "#1A2460"; c.fillRect(x + w / 2 - 1, 605, 2, 36);
  });
}

/* ---------- street furniture ---------- */
function cab(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(0,0,0,0.45)"; c.beginPath(); c.ellipse(0, 0, 62, 6, 0, 0, TAU); c.fill();
  // headlight beam
  c.save(); c.globalCompositeOperation = "lighter"; const hb = c.createLinearGradient(56, 0, 92, 0); hb.addColorStop(0, "rgba(255,226,140,0.3)"); hb.addColorStop(1, "rgba(255,226,140,0)"); poly(c, [[56, -17], [92, -23], [92, -3], [56, -11]], hb); c.restore();
  c.fillStyle = "#FFC400";
  shape(c, [-58, -8], [[-60, -24], [-52, -28], [-34, -29], [-20, -43, -12, -44, 2, -44], [18, -44, 26, -42, 34, -29], [52, -27], [60, -23, 60, -16, 58, -7]]);
  c.fillStyle = "#1B2550";
  poly(c, [[-29, -30], [-19, -40], [-3, -40], [-3, -30]], "#1B2550"); poly(c, [[2, -30], [2, -40], [17, -40], [28, -30]], "#1B2550");
  line(c, -24, -32, -16, -39, "#7FC4F0", 2); line(c, 7, -32, 14, -39, "#7FC4F0", 2);
  for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? "#111" : "#FFF7ED"; c.fillRect(-52 + i * 5.7, -21, 5.7, 3.4); c.fillStyle = i % 2 ? "#FFF7ED" : "#111"; c.fillRect(-52 + i * 5.7, -17.6, 5.7, 3.4); }
  c.fillStyle = "#C98F00"; c.fillRect(-58, -12, 116, 5);
  rrect(c, -11, -54, 25, 10, 2, "#FFF7ED", INK, 1.2); text(c, "TAXI", 1.5, -46.2, "700 8px Poppins", INK);
  circle(c, 56.5, -18, 3.2, "#FFFBE0"); circle(c, -57, -19, 2.6, RED);
  [-35, 36].forEach(wx => { circle(c, wx, -7, 10.5, "#0B0B16"); circle(c, wx, -7, 4.6, "#AAB4D4"); circle(c, wx, -7, 1.8, "#0B0B16"); });
  c.restore();
}
/* waits at the curb (that is the still frame), then pulls away late in the loop and the next one rolls up */
function cabX(t) {
  const T = LOOP || 9.9, u = (((t % T) + T) % T) / T, park = 5;
  if (u > 0.57 && u <= 0.77) { const k = (u - 0.57) / 0.2; return park + k * k * (420 - park); }
  if (u > 0.77 && u < 0.97) return -140 + ease((u - 0.77) / 0.2) * (park + 140);
  return park;
}
function streetPole(c, p) {
  const base = P(2.36, 0, 8), top = P(2.36, 2.34, 8);
  poly(c, [[base[0] - 3.6, base[1]], [base[0] + 3.6, base[1]], [top[0] + 2.6, top[1]], [top[0] - 2.6, top[1]]], "#070A1E");
  line(c, base[0] - 2, base[1] - 3, top[0] - 1.5, top[1] + 4, "#5AA8E8", 1.2);
  poly(c, [[base[0] - 4.5, base[1] - 11], [base[0] + 4.5, base[1] - 11], [base[0] + 7, base[1] + 2], [base[0] - 7, base[1] + 2]], "#070A1E");
  line(c, base[0] - 4.5, base[1] - 11, base[0] + 4.5, base[1] - 11, "#5AA8E8", 1.2);
  // walk signal, clamped to the post by two arms
  const q = lerp2(top, base, 0.37), hx = q[0] - 22, hy = q[1] - 18;
  [-9, 9].forEach(dy => { line(c, q[0], q[1] + dy, q[0] - 8, q[1] + dy, "#070A1E", 3.4); rrect(c, q[0] - 3.5, q[1] + dy - 3, 7, 6, 1.5, "#56679E"); });
  rrect(c, hx, hy, 17, 36, 4, "#E8A600", INK, 2);
  rrect(c, hx + 3, hy + 3, 11, 14, 3, "#0A0A14"); rrect(c, hx + 3, hy + 19, 11, 14, 3, "#0A0A14");
  const go = p > 0.5, wc = go ? "#F4FBFF" : "#FF6A3D", mx = hx + 8.5;
  if (go) { circle(c, mx + 0.4, hy + 6, 1.8, wc); line(c, mx, hy + 8, mx - 0.6, hy + 11.5, wc, 1.7); line(c, mx - 0.6, hy + 11.5, mx - 3, hy + 15, wc, 1.5); line(c, mx - 0.6, hy + 11.5, mx + 2.4, hy + 15, wc, 1.5); line(c, mx - 0.4, hy + 9.2, mx + 3, hy + 11, wc, 1.4); }
  else { rrect(c, mx - 3.6, hy + 24, 7.4, 7, 2, wc); [-2.8, -1, 0.8, 2.6].forEach(dx => line(c, mx + dx, hy + 25, mx + dx, hy + 22.5, wc, 1.4)); }
  // street-name blade capping the post
  rrect(c, top[0] - 33, top[1] - 16, 56, 15, 2, "#0E7A4B", "#FFF7ED", 1.4);
  text(c, "BROADWAY", top[0] - 5, top[1] - 8.2, "700 8.6px Poppins", "#FFFFFF", "center", "middle");
  rrect(c, top[0] - 4.5, top[1] - 2, 9, 7, 2, "#56679E");
  circle(c, top[0], top[1] - 18.5, 2.6, "#56679E");
}

/* blade sign bolted to the side wall of the left building */
const NQ = (X, Y) => P(X, Y, 20.5);
function neon(c, t, p) {
  const on = p > 0.3 && !(p < 0.42 && Math.sin(p * 190) > 0), X0 = -6.65, X1 = -5.6, Y0 = 5.7, Y1 = 11.3, XM = (X0 + X1) / 2;
  const face = [NQ(X0, Y1), NQ(X1, Y1), NQ(X1, Y0), NQ(X0, Y0)];
  const tie = NQ(-NX, Y1 + 1.8), tip = NQ(X1 - 0.15, Y1);
  line(c, tie[0], tie[1], tip[0], tip[1], "#8CA4E8", 1.6); circle(c, tie[0], tie[1], 2.8, "#8CA4E8");
  [Y0 + 0.7, Y1 - 0.7].forEach(Y => { const a = NQ(-NX, Y), b = NQ(X0 + 0.1, Y); line(c, a[0], a[1], b[0], b[1], "#060918", 5); line(c, a[0], a[1] - 1.6, b[0], b[1] - 1.6, "#8CA4E8", 1.5); rrect(c, a[0] - 3, a[1] - 7, 5.5, 14, 1.5, "#8CA4E8"); });
  poly(c, face.map(q => [q[0] + 4, q[1] + 6]), "rgba(2,4,18,0.45)");
  if (on) { const m = NQ(XM, (Y0 + Y1) / 2); glow(c, m[0], m[1], 54, "rgba(255,90,54,0.5)"); }
  poly(c, face, "#0A0F2E", on ? "#FF5A36" : "#4A3550", 2.6);
  [..."NYC"].forEach((ch, i) => { const Y = Y1 - (i + 0.5) * (Y1 - Y0) / 3, m = NQ(XM, Y), up = NQ(XM, Y + 1);
    c.save(); c.translate(m[0], m[1]); c.rotate(Math.atan2(up[0] - m[0], m[1] - up[1])); text(c, ch, 0, 1, "400 20px Anton", on ? "#FFE680" : "#5A5470", "center", "middle"); c.restore(); });
}

/* ---------- him: side on, head tipped back at the sign, one fist to the sky ---------- */
const ME = { x: 86, y: 716, h: 148 };
function me(c, t, p) {
  const look = ease((p - 0.08) / 0.44);                       // his head follows the lights up the tower
  const up = back(clamp((p - 0.66) / 0.2)), k = clamp(up);     // then the fist goes up
  const hop = Math.sin(clamp((p - 0.68) / 0.24) * Math.PI) * 5;
  const pump = k * Math.sin(t * wf(5.2));
  const tilt = 0.04 + 0.55 * look + 0.018 * look * Math.sin(t * wf(1.4)), lean = -0.012 - 0.065 * look;
  const arc = (o, deg, len) => [o[0] + Math.cos(deg * Math.PI / 180) * len, o[1] + Math.sin(deg * Math.PI / 180) * len];
  const elbow = arc([0.5, -76], mix(93, -48, up), mix(14, 17, k)), fist = arc(elbow, mix(83, -71, up) + pump * 3, mix(15.5, 21, k));
  const y = ME.y - hop;
  c.fillStyle = `rgba(3,5,22,${0.6 - hop * 0.02})`; c.beginPath(); c.ellipse(ME.x, ME.y + 1.5, 31 - hop, 5.5, 0, 0, TAU); c.fill();
  const o = { x: ME.x, y, h: ME.h, view: "side", lean, tilt, badge: true, top: ME_TOP, sleeve: ME_TOP, bottom: "#2A3884", shoe: "#FFF7ED", pack: "#3553C4",
    pose: { lElbow: [-3, -63], lHand: [2, -50], rElbow: elbow, rHand: fist, lKnee: [-7, -26], lFoot: [-11, -2], rKnee: [5, -26], rFoot: [9, -2] } };
  person(c, { ...o, rim: "#6FB8FF", rimDx: -1.6 });           // cool light on his back
  person(c, { ...o, rim: "#FFE39A", rimDx: 1.7 });            // warm light on his face and chest
  const j = clamp((p - 0.82) / 0.1); if (j <= 0) return;
  const s = ME.h / 100, lx = fist[0] * s, ly = fist[1] * s, fx = ME.x + lx * Math.cos(lean) - ly * Math.sin(lean), fy = y + lx * Math.sin(lean) + ly * Math.cos(lean);
  [-150, -100, -45, 0].forEach((deg, i) => { const a = deg * Math.PI / 180, r1 = 11 + (5 + 2.5 * Math.sin(t * wf(6) + i * 2)) * j;
    line(c, fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, fx + Math.cos(a) * r1, fy + Math.sin(a) * r1, GOLD, 2.4); });
}

/* ---------- ticker tape: twisting paper streamers and tumbling slips ---------- */
const TAPE = (() => { const r = rng(61); return Array.from({ length: 56 }, (_, i) => ({ x: r() * 350 - 24, y: r() * 760, s: r(), a: r() * TAU, w: r() * 6, col: ["#FFD200", "#FFF7ED", "#FF8A2B", "#7FD3FF", "#FFE680", "#FF5A36"][i % 6 === 5 ? 3 : Math.floor(r() * 6)] })); })();
function streamer(c, x, y, len, a, ph, col) {
  const ca = Math.cos(a), sa = Math.sin(a), dark = shade(col, 0.82), N = 8, pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, bend = Math.sin(u * 5.4 + ph) * 4.2, tw = Math.cos(u * 4.6 + ph + 1.3), half = 1.2 + 2.1 * Math.abs(tw);
    const mx = x + ca * len * (u - 0.5) - sa * bend, my = y + sa * len * (u - 0.5) + ca * bend;
    pts.push([[mx - sa * half, my + ca * half], [mx + sa * half, my - ca * half], tw]);
  }
  for (let i = 0; i < N; i++) { const col2 = pts[i][2] + pts[i + 1][2] > 0 ? col : dark; poly(c, [pts[i][0], pts[i + 1][0], pts[i + 1][1], pts[i][1]], col2, col2, 0.6); }
}
function slip(c, x, y, w, h, a, flip, col) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(1, 0.45 + 0.55 * Math.abs(flip));
  c.fillStyle = flip < 0 ? shade(col, 0.82) : col; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
}
// never over the sign words, the street sign, the door number, or his face and fist
const busy = (x, y) => (x > 30 && x < 270 && y > 364 && y < 530) || (x > 140 && x < 310 && y > 505 && y < 592) || Math.hypot(x - 84, y - 575) < 54;
function confetti(c, t, p, from, to, keepClear) {
  const a = clamp((p - 0.7) / 0.12); if (a <= 0) return;
  c.globalAlpha = a;
  const v = 760 / (LOOP || 9.9);
  for (let i = from; i < to; i++) {
    const q = TAPE[i], y = ((q.y + t * v) % 760) - 40, x = q.x + Math.sin(t * wf(1.5) + q.w) * 9;
    if (y > 700 || (keepClear && busy(x, y))) continue;
    if (i % 5 < 2) streamer(c, x, y, 24 + q.s * 14, q.a + Math.sin(t * wf(1.6) + q.w) * 0.6, t * wf(4.4) + q.w, q.col);
    else slip(c, x, y, 8 + q.s * 3.5, 5.5 + q.s * 2, q.a + t * wf(1.3) * (i % 2 ? 1 : -1), Math.cos(t * wf(3.4) + q.w), q.col);
  }
  c.globalAlpha = 1;
}
/* two celebration searchlights behind the skyline */
function beams(c, t, p) {
  const k = clamp((p - 0.55) / 0.25); if (k <= 0) return;
  c.save(); c.globalCompositeOperation = "lighter";
  [[262, 330, -1.6, 0], [296, 310, -1.12, 2.4]].forEach(([x, y, a0, ph]) => {
    const a = a0 + Math.sin(t * wf(0.72) + ph) * 0.18, ex = x + Math.cos(a) * 520, ey = y + Math.sin(a) * 520;
    [[44, 0.2], [24, 0.22], [10, 0.2]].forEach(([half, al]) => { const nx = -Math.sin(a) * half, ny = Math.cos(a) * half;
      const g = c.createLinearGradient(x, y, ex, ey); g.addColorStop(0, `rgba(190,225,255,${al * k})`); g.addColorStop(1, "rgba(190,225,255,0)");
      poly(c, [[x - 2, y], [ex + nx, ey + ny], [ex - nx, ey - ny], [x + 2, y]], g); });
  });
  c.restore();
}
function cloud(c, x, y, s) {
  [["#6E96E8", 0], ["#2B4AA8", 3]].forEach(([col, dy0]) => { c.fillStyle = col; c.beginPath();
    [[-30, 2, 11], [-14, -5, 15], [6, -9, 17], [25, -2, 12], [38, 3, 8]].forEach(([dx, dy, r]) => { const cx = x + dx * s, cy = y + dy * s + dy0, rr = r * s - dy0 * 0.3; c.moveTo(cx + rr, cy); c.arc(cx, cy, rr, 0, TAU); });
    c.rect(x - 34 * s, y + 2 * s + dy0, 74 * s, 9 * s - dy0); c.fill(); });
}

return {
  w: 320, rim: CREAM,
  bg(c) {
    const W = this.w;
    c.fillStyle = vgrad(c, 0, 660, [[0, "#0A1038"], [0.22, "#142478"], [0.46, COBALT], [0.68, SKY], [1, "#BFE3F7"]]); c.fillRect(-OV, 0, W + OV, H);
    halftone(c, -OV, 0, W + OV, 420, "rgba(6,10,44,0.55)", 12, 4.2, "up");
    const r = rng(12);
    for (let i = 0; i < 40; i++) circle(c, r() * 346 - 26, r() * 230, r() * 1.2 + 0.3, "rgba(255,247,237,0.7)");
    /* ground: far sidewalk and curb, flat asphalt, centre line, one clean crosswalk to the door */
    const hz0 = P(0, 0, 30)[1];
    c.fillStyle = "#0E1232"; c.fillRect(-OV, hz0, W + OV, H - hz0);
    poly(c, GND(-30, 30, 16.5, 30), "#37427A");
    poly(c, GND(-30, 30, 16, 16.5), "#8E9BD6");
    [[12.3, 12.55], [12.95, 13.2]].forEach(([a, b]) => poly(c, GND(-30, 30, a, b), "#B98A10"));
    for (let z = 6.05; z < 11.5; z += 1.05) poly(c, GND(-1.5, 1.95, z, z + 0.55), "#C6C9E2");

    const k = c.getTransform().a || 1;
    this.dots = makeCanvas(Math.ceil(134 * k), Math.ceil(476 * k));
    const d = this.dots.getContext("2d"); d.scale(k, k); halftone(d, 2, 2, 130, 470, "rgba(5,7,34,0.5)", 8, 3.6, "down");
  },
  draw(c, t, p) {
    // a cloud, searchlights, and a plane climbing over the city
    cloud(c, 262 + Math.sin(t * wf(0.72)) * 14, 118, 0.85);
    beams(c, t, p);
    const pu = (t * hz(0.115) + 0.45) % 1, px = -40 + pu * 420, py = 118 - pu * 90;
    line(c, px - 34, py + 7, px - 7, py + 1.5, "rgba(255,247,237,0.35)", 2);
    poly(c, [[px - 8, py], [px + 8, py - 3], [px + 10, py - 1], [px - 6, py + 3]], CREAM); poly(c, [[px - 2, py], [px - 7, py - 7], [px - 4, py - 7], [px + 3, py - 1]], CREAM);
    if (Math.sin(t * wf(7)) > 0.3) circle(c, px + 10, py - 2, 2.2, "#FF5A36");

    /* far skyline */
    FAR.forEach(([x0, x1, z, h, face, sd, spire], i) => {
      poly(c, x0 + x1 < 0 ? SIDEF(x1, z, z + 5, 0, h) : SIDEF(x0, z, z + 5, 0, h), sd);
      poly(c, FRONT(x0, x1, 0, h, z), face);
      poly(c, FRONT(mix(x0, x1, 0.18), mix(x0, x1, 0.82), h, h + 4, z), face);
      if (spire) { const a = P((x0 + x1) / 2, h + 4, z), b = P((x0 + x1) / 2, h + 22, z); line(c, a[0], a[1], b[0], b[1], face, 2.2); if (Math.sin(t * wf(3) + i) > 0) circle(c, b[0], b[1], 2, "#FF6A4D"); }
      lights(c, FARWIN[i], p, t, "rgba(20,40,110,0.28)", 0.75);
    });

    /* main tower */
    SEC.forEach((s, i) => {
      poly(c, FRONT(-s.hw, s.hw, s.y0, s.y1, MZ), ["#1D3290", "#243DA4", "#2C49B6"][i]);
      for (let j = 0; j <= s.cols; j++) { const x = -s.hw + 2 * s.hw * j / s.cols, w = j === 0 || j === s.cols ? 0.22 : 0.09;
        poly(c, FRONT(x - w, x + w, i ? s.y0 : 5.2, s.y1, MZ), "#3F62CF"); }
    });
    lights(c, MWIN, p, t, "#111D5C");
    SEC.forEach(s => [-1, 1].forEach(d => { const a = P(d * s.hw, Math.max(5.7, s.y0), MZ), b = P(d * s.hw, Math.min(90, s.y1), MZ); line(c, a[0], a[1], b[0], b[1], "#9AD4FF", 2.6); }));
    SEC.slice(0, 2).forEach(s => {
      const hw = s.hw + 0.35, z = MZ - 0.5, y = s.y1;
      poly(c, [P(-hw, y, z), P(hw, y, z), P(s.hw, y, MZ), P(-s.hw, y, MZ)], "#0B1445");
      poly(c, FRONT(-hw, hw, y, y + 0.6, z), "#8CB0FF");
    });
    // stone base: kept plain behind him, so his head and fist read
    poly(c, FRONT(-7.6, 7.6, 0, 5.2, MZ), vgrad(c, 532, 641, [[0, "#101A50"], [1, "#1B2A72"]]));
    [-7.6, 7.6].forEach(x => poly(c, FRONT(x - 0.22, x + 0.22, 0, 5.2, MZ), "#2B3F93"));
    poly(c, FRONT(-7.9, 7.9, 5.2, 5.7, MZ - 0.3), "#5C7AD6");

    /* near towers */
    const tower = (dir, H0, front, side) => {
      const x = dir * NX;
      poly(c, dir < 0 ? FRONT(-22, x, 0, H0, NZ0) : FRONT(x, 22, 0, H0, NZ0), "#090D2B");
      poly(c, SIDEF(x, NZ0, NZ1, 0, H0), "#17225C");
      lights(c, front, p, t, "#10163F", 0.5); lights(c, side, p, t, "#0B1138", 0.8);
      const top = Math.min(H0, 90), rail = (X, z, col, lw) => { const a = P(X, 4.2, z), b = P(X, top, z); line(c, a[0], a[1], b[0], b[1], col, lw); };
      for (let i = 1; i < 7; i++) rail(x + dir * (0.3 + i * (18 - NX - 0.3) / 7), NZ0, "#1B2560", 1.6);
      for (let i = 1; i < 3; i++) rail(x, mix(NZ0, NZ1, i / 3), "#2B3A8C", 1.4);
      c.save(); const wall = dir < 0 ? FRONT(-22, x, 0, H0, NZ0) : FRONT(x, 22, 0, H0, NZ0), flank = SIDEF(x, NZ0, NZ1, 0, H0);
      c.beginPath(); [wall, flank].forEach(q => { q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); }); c.clip("nonzero");
      c.drawImage(this.dots, dir < 0 ? -OV : 200, 190, 134, 476); c.restore();
      const a = P(x, 0, NZ1), b = P(x, H0, NZ1), a2 = P(x, 0, NZ0), b2 = P(x, H0, NZ0);
      line(c, a[0], a[1], b[0], b[1], "#6FC0FF", 2.4); line(c, a2[0], a2[1], b2[0], b2[1], "#3450B0", 2);
      for (let y = 4.2; y < Math.min(H0, 90); y += 7.75) poly(c, SIDEF(x, NZ0, NZ1, y, y + 0.34), "#3450B0");
    };
    tower(-1, LH, LWIN, LSIDE);
    tower(1, RH, RWIN, RSIDE);
    // right tower roof line
    { const a = P(NX, RH, NZ1), b = P(NX, RH, NZ0), d = P(22, RH, NZ0);
      line(c, a[0], a[1], b[0], b[1], "#8CCBFF", 3); line(c, b[0], b[1], d[0], d[1], "#8CCBFF", 3);
      const m0 = P(NX + 1.2, RH, NZ0 + 1), m1 = P(NX + 1.2, RH + 6, NZ0 + 1); line(c, m0[0], m0[1], m1[0], m1[1], "#7FA6F0", 1.8);
      [[0.18, 6], [0.42, 4.6], [0.66, 3.2]].forEach(([u, w]) => { const y = mix(m0[1], m1[1], u), x = mix(m0[0], m1[0], u); line(c, x - w, y, x + w, y, "#7FA6F0", 1.4); });
      line(c, m0[0] - 8, m0[1], mix(m0[0], m1[0], 0.42), mix(m0[1], m1[1], 0.42), "#5C7BD0", 1.1); line(c, m0[0] + 8, m0[1], mix(m0[0], m1[0], 0.42), mix(m0[1], m1[1], 0.42), "#5C7BD0", 1.1);
      if (Math.sin(t * wf(2.6)) > 0.05) circle(c, m1[0], m1[1], 2.6, "#FF6A4D"); }

    // soft spill from the sign on the wall behind him
    glow(c, 72, 588, 62, "rgba(108,150,255,0.62)");

    confetti(c, t, p, 0, 30);
    neon(c, t, p);
    billboard(c, t, p);
    shops(c, p);
    lobby(c, t, p);

    /* light from the open door reaching across the street to his feet */
    const open = ease((p - 0.55) / 0.3);
    if (open > 0) {
      c.save(); c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) { const k = i / 2;
        poly(c, [[DX - 22 + k * 6, DB + 8], [DX + 22 - k * 6, DB + 8], [150 - k * 22, 724], [52 + k * 18, 724]], vgrad(c, DB, 724, [[0, `rgba(255,170,60,${0.15 * open})`], [1, `rgba(255,150,40,${0.05 * open})`]])); }
      c.translate(ME.x + 4, ME.y); c.scale(1, 0.2); glow(c, 0, 0, 76, `rgba(255,176,70,${0.5 * open})`); c.restore();
    }

    cab(c, cabX(t), 659, 0.9);
    streetPole(c, p);
    me(c, t, p);
    confetti(c, t, p, 30, 50, true);
  },
  front(c, t, p) { confetti(c, t, p, 50, 56, true); }
};
})();
