/* panel 3: hackathon night at UMD. The build ships, his team takes first place, he lifts the cup. */
const world3 = (() => {
  const CX = 167, FEET = 720, HT = 208, S = HT / 100;          // him
  const CUP = 0.94;                                            // cup top stays below y 376 (photo card above)
  const FIRE = "#FFB04A", GLINT = "#FFD86B";
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const seg = (p, a, b) => clamp((p - a) / (b - a));

  const STARS = (() => { const r = rng(5); return Array.from({ length: 95 }, () => ({ x: r() * 370 - 26, y: r() * 440, s: r() * 1.6 + 0.4, f: r() * 6 })); })();
  const CONF = (() => { const r = rng(33); return Array.from({ length: 62 }, (_, i) => ({ x: r() * 350 - 20, y: r() * 440, s: 6 + r() * 6, a: r() * TAU, k: 1 + (r() > 0.65), w: r() * 6, col: [GOLD, CREAM, ORANGE, "#FF4D5E", "#7FE3FF", GOLD][i % 6] })); })();
  let FLAG = null;
  const flag = () => { if (!FLAG) { FLAG = makeCanvas(160, 120); mdFlag(FLAG.getContext("2d"), 0, 0, 160, 120); } return FLAG; };

  /* ---------- static: far pines, the library, the lawn ---------- */
  function scene(c, W) {
    const r = rng(19);
    for (let x = -30; x < W + 10; x += 15) pine(c, x + r() * 6, 606, 48 + r() * 44, "#56091E");
    pine(c, -4, 640, 262, "#0A1F1D"); pine(c, 36, 618, 176, "#12322E");
    pine(c, 322, 642, 272, "#0A1F1D"); pine(c, 288, 614, 168, "#12322E");

    // wings
    [[8, 92], [236, 320]].forEach(([x0, x1]) => {
      c.fillStyle = "#74141F"; c.fillRect(x0, 532, x1 - x0, 98);
      c.fillStyle = "#4A0A17"; c.fillRect(x0, 518, x1 - x0, 12);
      c.fillStyle = "#D8B7A0"; c.fillRect(x0 - 2, 529, x1 - x0 + 4, 6); c.fillRect(x0 - 2, 574, x1 - x0 + 4, 3);
      for (let x = x0 + 3; x < x1 - 4; x += 9) c.fillRect(x, 520, 3, 9);
    });
    // portico: brick backing, shade behind the columns
    c.fillStyle = "#8C1B28"; c.fillRect(86, 524, 156, 106);
    c.fillStyle = "#55101D"; c.fillRect(92, 536, 144, 80);
    // pediment + frieze
    poly(c, [[76, 525], [164, 476], [252, 525]], "#EDD5C0", "#4A0A17", 3);
    poly(c, [[101, 519], [164, 485], [227, 519]], "#CFA58F");
    rrect(c, 80, 523, 168, 13, 1, "#F3DFCB");
    for (let x = 84; x < 246; x += 8) { c.fillStyle = "#B98C79"; c.fillRect(x, 531, 4, 4); }
    // six white columns
    for (let i = 0; i < 6; i++) {
      const x = 91 + i * 27.4;
      c.fillStyle = "#F6E6D4"; c.fillRect(x, 536, 10, 78);
      c.fillStyle = "#C79E8A"; c.fillRect(x + 6.5, 536, 3.5, 78);
      c.fillStyle = "#F6E6D4"; c.fillRect(x - 2.5, 536, 15, 5); c.fillRect(x - 2.5, 609, 15, 6);
    }
    // steps
    [[82, 246, "#E7CDB8"], [74, 254, "#C9A692"], [66, 262, "#A88378"]].forEach(([x0, x1, col], i) => { c.fillStyle = col; c.fillRect(x0, 614 + i * 6, x1 - x0, 6); });

    // night air over the whole background, so the people and the cup sit in front of it
    c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(44,6,40,0.24)"; c.fillRect(-OV, 0, W + OV, H); c.restore();
    // lawn and the brick walk of the Mall
    poly(c, [[-OV, 626], [66, 632], [262, 632], [W, 624], [W, H], [-OV, H]], "#103230");
    poly(c, [[-OV, 676], [110, 662], [230, 668], [W, 658], [W, H], [-OV, H]], "#0B2226");
    poly(c, [[122, 632], [206, 632], [262, 780], [66, 780]], "#3B1620");
    for (let i = 0, y = 636; y < 780; i++, y += 5 + i * 1.3) { const k = (y - 632) / 148; line(c, 122 - 56 * k, y, 206 + 56 * k, y, "rgba(255,150,110,0.14)", 1.2); }
    halftone(c, -OV, 660, W + OV, 240, "rgba(3,8,16,0.55)", 9, 3, "down");
    const g = rng(91);
    for (let i = 0; i < 46; i++) { const x = g() * 370 - 26, y = 640 + g() * 90; if (x > 100 && x < 228) continue;
      line(c, x, y, x - 2, y - 5 - g() * 4, "#1F5A4A", 1.3); line(c, x + 2, y, x + 4, y - 4 - g() * 3, "#17463C", 1.3); }
  }

  /* ---------- library lights ---------- */
  function arch(c, x, y, w, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.fill(); }
  function windows(c, t, p) {
    const wins = [];
    [16, 40, 64, 242, 266, 290].forEach((x, i) => [541, 584].forEach((y, j) => wins.push([x, y, 11, j ? 25 : 23, 0.04 + ((i * 5 + j * 7) % 11) * 0.022])));
    for (let i = 0; i < 5; i++) wins.push([105 + i * 27.4, i === 2 ? 562 : 551, i === 2 ? 14 : 10, i === 2 ? 52 : 38, 0.08 + Math.abs(i - 2) * 0.05]);
    wins.forEach(([x, y, w, h, at], i) => {
      arch(c, x - 1.5, y - 1.5, w + 3, h + 3, "#D8B7A0");
      arch(c, x, y, w, h, "#2A0712");
      const k = clamp((p - at) / 0.07); if (k <= 0) return;
      c.globalAlpha = k * (i % 7 === 3 ? 0.35 : 0.92);
      arch(c, x, y, w, h, i % 4 === 1 ? "#FF9C3C" : "#FFD06A");
      c.globalAlpha = 1;
      line(c, x + w / 2, y + 2, x + w / 2, y + h, "rgba(90,20,20,0.55)", 1); line(c, x + 1, y + h * 0.55, x + w - 1, y + h * 0.55, "rgba(90,20,20,0.55)", 1);
    });
    const up = seg(p, 0.1, 0.3); if (up <= 0) return;
    c.save(); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) glow(c, 96 + i * 27.4, 612, 22, `rgba(255,150,60,${0.34 * up})`);
    c.restore();
  }

  /* ---------- sky ---------- */
  function fireworks(c, t, p) {
    const on = seg(p, 0.6, 0.72); if (on <= 0) return;
    // x, y, radius, colour, second colour, phase
    [[48, 170, 32, "#FFD200", CREAM, 0.34], [294, 144, 30, "#7FE3FF", CREAM, 0.68], [292, 398, 28, "#FF8A9A", GOLD, 0.02], [58, 322, 24, CREAM, "#FF9A3C", 0.72]].forEach(([x, y, R, a, b, ph], n) => {
      const u = (t * hz(0.42) + ph) % 1;
      if (u <= 0.01) return;
      const r = R * ease(u * 1.5), al = (1 - clamp((u - 0.55) / 0.45)) * on, drop = 16 * u * u;
      c.globalAlpha = al;
      glow(c, x, y + drop, r * 1.15, "rgba(255,210,150,0.28)");
      for (let i = 0; i < 16; i++) {
        const an = TAU * i / 16 + n, q = i % 2 ? 0.66 : 1, col = i % 2 ? b : a;
        const x1 = x + Math.cos(an) * r * q * 0.5, y1 = y + Math.sin(an) * r * q * 0.5 + drop * 0.6, x2 = x + Math.cos(an) * r * q, y2 = y + Math.sin(an) * r * q + drop;
        line(c, x1, y1, x2, y2, col, 2.2); circle(c, x2, y2, 2.2 * (1 - u * 0.5), col);
      }
      c.globalAlpha = 1;
    });
  }
  function burst(c, t, p) {                                     // soft light off the cup, kept calm
    const k = ease(seg(p, 0.52, 0.72)); if (k <= 0) return;
    c.save(); c.translate(CX, 437);
    const g = c.createRadialGradient(0, 0, 30, 0, 0, 165); g.addColorStop(0, `rgba(255,196,60,${0.34 * k})`); g.addColorStop(0.6, `rgba(255,160,40,${0.14 * k})`); g.addColorStop(1, "rgba(255,150,40,0)");
    c.fillStyle = g;
    const rot = t * (TAU / 14) / (LOOP || 8);
    for (let i = 0; i < 14; i++) { const a = rot + TAU * i / 14; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 168, a, a + TAU / 34); c.closePath(); c.fill(); }
    circle(c, 0, 0, 110, g);
    c.restore();
  }

  /* ---------- string lights along the library roofline ---------- */
  const BULBS = (() => { const out = []; const run = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) { const u = i / n; out.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(((u * n / 3) % 1) * Math.PI) * 4]); } };
    run(-18, 518, 76, 522, 10); run(76, 522, 164, 473, 11); run(164, 473, 252, 522, 11); run(252, 522, 338, 518, 9); return out; })();
  function lights(c, t, p) {
    BULBS.forEach(([x, y], i) => {
      if (p < 0.05 + (i % 9) * 0.012 + Math.abs(x - CX) / 1400) return;
      const tw = 0.7 + 0.3 * Math.sin(t * wf(3.4) + i * 2.1);
      glow(c, x, y + 3, 9, `rgba(255,205,110,${0.7 * tw})`); circle(c, x, y + 3, 2.2, i % 5 === 2 ? "#FFB45A" : "#FFF1B8");
    });
  }

  /* ---------- the event banner, hung from a campus lamp post (below the photo card) ---------- */
  function banner(c, t, p) {
    const px = 6, x0 = 12, x1 = 94, y0 = 404, y1 = 483, mx = (x0 + x1) / 2;
    const metal = (ax, ay, bx, by, w) => { line(c, ax, ay, bx, by, INK, w + 3); line(c, ax, ay, bx, by, "#8A93AE", w); };
    metal(px, 396, px, 656, 4); metal(px, 401, x1 + 2, 401, 3); metal(px, 416, px + 14, 401, 2);
    circle(c, x1 + 3, 401, 2.8, GOLD, INK, 1.4);
    // lantern on top
    glow(c, px, 387, 26, `rgba(255,200,110,${0.55 + 0.06 * Math.sin(t * wf(3))})`);
    poly(c, [[px - 6, 382], [px + 6, 382], [px + 4, 395], [px - 4, 395]], "#FFE7A8", INK, 2);
    poly(c, [[px - 8, 383], [px, 376], [px + 8, 383]], "#8A93AE", INK, 2);
    // cloth: a Maryland flag band over the lettering, swallowtail hem that sways
    const sw = Math.sin(t * wf(1.9)) * 1.3;
    const pts = [[x0, y0], [x1, y0], [x1 + sw, y1], [mx + sw, y1 - 9], [x0 + sw, y1]];
    poly(c, pts.map(q => [q[0] + 3, q[1] + 4]), "rgba(10,0,6,0.45)");
    poly(c, pts, CREAM);
    c.save(); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
    c.drawImage(flag(), x0, y0, x1 - x0, 16); line(c, x0, y0 + 17, x1, y0 + 17, INK, 2);
    c.restore();
    poly(c, pts, null, INK, 2.5);
    text(c, "UMD", mx, y0 + 37, "400 28px Anton", RED, "center", "middle");
    text(c, "HACKATHON", mx, y0 + 61, "400 17.5px Anton", INK, "center", "middle");
  }

  /* ---------- the big screen: countdown, SHIPPED, then his team takes first ---------- */
  function hexA(c, x, y, r) { poly(c, hexPts(x, y, r), ORANGE, CREAM, 1.1); text(c, "A", x, y + 0.4, `700 ${r * 1.2}px Poppins`, CREAM, "center", "middle"); }
  function bigScreen(c, t, p) {
    const x = 237, y = 434, w = 77, h = 66, mx = x + w / 2;
    // metal tripod
    [[-22, 212], [2, 222], [14, 212]].forEach(([dx, dy]) => { line(c, mx + 8, y + h + 30, mx + 8 + dx, y + dy, INK, 5.5); line(c, mx + 8, y + h + 30, mx + 8 + dx, y + dy, "#8A93AE", 2.4); });
    line(c, mx + 8, y + h, mx + 8, y + h + 32, INK, 7.5); line(c, mx + 8, y + h, mx + 8, y + h + 32, "#B9C1D8", 3.6);
    const done = p >= 0.44, board = p >= 0.62;
    const pop = done ? 1 + 0.12 * Math.sin(seg(p, 0.44, 0.58) * Math.PI) : 1;
    c.save(); c.translate(mx, y + h / 2); c.scale(pop, pop); c.translate(-mx, -y - h / 2);
    if (done) glow(c, mx, y + h / 2, 74, `rgba(74,222,128,${0.26 + 0.06 * Math.sin(t * wf(4))})`);
    rrect(c, x - 1, y - 1 + 4, w + 6, h + 4, 7, "rgba(10,0,6,0.5)");
    rrect(c, x - 3, y - 3, w + 6, h + 6, 7, "#D9DDE8", INK, 3);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
    c.fillStyle = "#081226"; c.fillRect(x, y, w, h);
    if (!done) {
      const s = p < 0.2 ? "00:03" : p < 0.32 ? "00:02" : "00:01";
      text(c, s, mx, y + 30, "400 29px Anton", "#6EDCFF", "center", "middle");
      c.fillStyle = "#1D3458"; c.fillRect(x + 9, y + 51, w - 18, 6); c.fillStyle = "#6EDCFF"; c.fillRect(x + 9, y + 51, (w - 18) * (1 - clamp(p / 0.44)), 6);
    } else if (!board) {
      c.fillStyle = "#15803D"; c.fillRect(x, y, w, h);
      text(c, "SHIPPED", mx, y + 22, "400 23px Anton", "#fff", "center", "middle");
      const k = back(seg(p, 0.46, 0.56)); c.save(); c.translate(mx, y + 48); c.scale(k, k); circle(c, 0, 0, 12, CREAM);
      c.strokeStyle = "#15803D"; c.lineWidth = 4; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-1.6, 4.6); c.lineTo(6.4, -4.6); c.stroke(); c.restore();
    } else {
      c.fillStyle = "#16A34A"; c.fillRect(x, y, w, 23);
      text(c, "SHIPPED", mx - 8, y + 12.5, "400 16.5px Anton", "#fff", "center", "middle");
      circle(c, x + w - 12, y + 11.5, 7.5, CREAM); c.strokeStyle = "#15803D"; c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(x + w - 16, y + 11.5); c.lineTo(x + w - 13, y + 14.5); c.lineTo(x + w - 8, y + 8.5); c.stroke();
      // the leaderboard: his row climbs from third to first
      const climb = ease(seg(p, 0.66, 0.82)), rows = [["#5B6B8C", 30, climb, false], ["#5B6B8C", 22, climb + 1, false], [GOLD, 41, 2 - 2 * climb, true]];
      rows.sort((a, b) => Number(a[3]) - Number(b[3])).forEach(([col, len, at, mine]) => {
        const ry = y + 27 + at * 13;
        if (mine) { rrect(c, x + 3, ry - 1, w - 6, 13, 3, "#3A2C05", GOLD, 1.2); }
        text(c, String(Math.round(at) + 1), x + 10, ry + 6, "400 11px Anton", mine ? GOLD : "#9DB0D4", "center", "middle");
        if (mine) { hexA(c, x + 22, ry + 5.6, 5.8); c.fillStyle = col; c.fillRect(x + 31, ry + 3, len - 4, 5.5); spark(c, x + w - 10, ry + 5.6, 7 + 1.5 * Math.sin(t * wf(5)), GOLD); }
        else { circle(c, x + 22, ry + 5.6, 3.6, col); c.fillStyle = col; c.fillRect(x + 31, ry + 3, len, 5.5); }
      });
    }
    c.fillStyle = "rgba(255,255,255,0.07)"; poly(c, [[x, y], [x + 30, y], [x + 4, y + h], [x, y + h]], c.fillStyle);
    c.restore();
    c.restore();
  }

  /* ---------- dome tents, lit from inside ---------- */
  function tent(c, x, y, s, lit, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = "rgba(0,0,0,0.4)"; c.beginPath(); c.ellipse(0, 1, 70, 7, 0, 0, TAU); c.fill();
    [[-44, -48, -84], [44, -48, 84]].forEach(([ax, ay, ex]) => { line(c, ax, ay, ex, 3, "rgba(255,230,200,0.6)", 1.4); line(c, ex, 4, ex + (ex < 0 ? -3 : 3), -4, "#D9C7AC", 2.6); });
    const dome = () => { c.beginPath(); c.moveTo(-62, 0); c.bezierCurveTo(-60, -52, -32, -70, 0, -70); c.bezierCurveTo(32, -70, 60, -52, 62, 0); c.closePath(); };
    dome(); c.save(); c.clip(); c.drawImage(flag(), -62, -72, 124, 74);
    c.fillStyle = "rgba(10,0,20,0.3)"; c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(30, -56, 34, -26, 34, 0); c.lineTo(64, 0); c.lineTo(64, -72); c.fill();
    if (lit > 0) { c.globalCompositeOperation = "lighter"; glow(c, 0, -14, 62, `rgba(255,150,40,${0.36 * lit})`); }
    c.restore();
    // pole seams and the ridge loop
    c.strokeStyle = "rgba(6,3,0,0.75)"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-30, -52, 0, -70); c.moveTo(42, 0); c.quadraticCurveTo(32, -52, 0, -70); c.stroke();
    dome(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    // zipped-back door, lamp inside
    const door = (r, top) => { c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r, top * 0.72, -r * 0.55, top, 0, top); c.bezierCurveTo(r * 0.55, top, r, top * 0.72, r, 0); c.closePath(); };
    door(25, -48); c.fillStyle = lit > 0 ? vgrad(c, -48, 0, [[0, "#FF8A1E"], [0.6, "#FFD36A"], [1, "#FFF2B8"]]) : "#2a1408"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    poly(c, [[2, -47], [24, -14], [25, 0], [15, 0], [12, -18]], "#8E1B25", INK, 2);
    circle(c, -7, -26, 3.6, lit > 0 ? "#FFFBE0" : "#555");
    line(c, 0, -70, 0, -84, CREAM, 2.4); const fl = Math.sin(t * wf(3.1) + x) * 2.5; poly(c, [[1, -84], [18, -79 + fl], [1, -74]], GOLD);
    c.restore();
  }

  /* Testudo on his plinth, by the steps */
  function testudo(c, x, y) {
    c.save(); c.translate(x, y); c.scale(0.86, 0.86);
    c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.ellipse(2, 1, 24, 4, 0, 0, TAU); c.fill();
    rrect(c, -18, -14, 36, 14, 2, "#B9A291", INK, 2); c.fillStyle = "#8D776C"; c.fillRect(6, -13, 11, 12);
    rrect(c, -21, -18, 42, 5, 2, "#D8C3B0", INK, 1.6);
    [[-13, 5], [6, 5]].forEach(([dx, w]) => rrect(c, dx, -24, w + 2, 7, 2, "#8A5A24", INK, 1.4));
    c.beginPath(); c.moveTo(10, -26); c.quadraticCurveTo(15, -40, 23, -37); c.quadraticCurveTo(28, -34, 23, -31); c.quadraticCurveTo(18, -30, 17, -23); c.closePath(); c.fillStyle = "#B57B33"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    circle(c, 22.6, -35, 1.2, INK);
    c.beginPath(); c.moveTo(-18, -22); c.bezierCurveTo(-17, -41, 12, -43, 15, -22); c.closePath(); c.fillStyle = "#9A6426"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "#E0A74E"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9, -35); c.lineTo(-3, -30); c.lineTo(4, -36); c.moveTo(-3, -30); c.lineTo(-3, -23); c.moveTo(-13, -28); c.lineTo(-3, -30); c.lineTo(11, -27); c.stroke();
    c.restore();
  }

  /* ---------- the cup. origin: bottom-middle of its base; about 116 tall ---------- */
  const handle = (c, d) => { c.beginPath(); c.moveTo(d * 42, -100); c.bezierCurveTo(d * 70, -108, d * 71, -66, d * 47, -60); c.quadraticCurveTo(d * 34, -57, d * 22, -50); };
  const bowl = c => { c.beginPath(); c.moveTo(-47, -108); c.lineTo(47, -108); c.bezierCurveTo(46, -70, 32, -44, 10, -39); c.lineTo(-10, -39); c.bezierCurveTo(-32, -44, -46, -70, -47, -108); c.closePath(); };
  function cup(c) {
    const GD = "#E39C00", GL = "#FFF3A6";
    // cream die-cut edge so the whole shape stays crisp against anything
    c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = CREAM;
    [-1, 1].forEach(d => { handle(c, d); c.lineWidth = 22; c.stroke(); });
    bowl(c); c.lineWidth = 12; c.stroke();
    c.beginPath(); c.ellipse(0, -108, 50, 8, 0, 0, TAU); c.lineWidth = 12; c.stroke();
    c.beginPath(); c.roundRect(-30, -16, 60, 16, 3); c.stroke();
    c.beginPath(); c.moveTo(-22, -16); c.lineTo(-8, -44); c.lineTo(8, -44); c.lineTo(22, -16); c.closePath(); c.stroke();
    [-1, 1].forEach(d => {
      handle(c, d); c.strokeStyle = INK; c.lineWidth = 15; c.stroke();
      handle(c, d); c.strokeStyle = d < 0 ? GOLD : GD; c.lineWidth = 9; c.stroke();
      handle(c, d); c.strokeStyle = GL; c.lineWidth = 2.2; c.stroke();
    });
    // base with its plate
    rrect(c, -30, -16, 60, 16, 3, "#3A140B", INK, 3);
    rrect(c, -20, -12.5, 40, 9, 2, GOLD); text(c, "1ST", 0, -4.8, "400 9px Anton", INK);
    poly(c, [[-22, -16], [22, -16], [15, -24], [-15, -24]], GOLD, INK, 2.5);
    poly(c, [[-6, -24], [6, -24], [5, -42], [-5, -42]], GD, INK, 2.5);
    c.beginPath(); c.ellipse(0, -31, 11, 5.5, 0, 0, TAU); c.fillStyle = GOLD; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    // bowl: flat gold, one shadow tone, two shine stripes
    bowl(c); c.fillStyle = GOLD; c.fill();
    c.save(); bowl(c); c.clip();
    c.fillStyle = GD; c.beginPath(); c.moveTo(27, -110); c.bezierCurveTo(30, -74, 20, -50, -2, -38); c.lineTo(52, -38); c.lineTo(52, -110); c.fill();
    halftone(c, 8, -100, 40, 60, "rgba(150,72,0,0.5)", 6, 2.4, "right");
    poly(c, [[-40, -108], [-28, -108], [-13, -40], [-22, -40]], GL);
    poly(c, [[-24, -108], [-20, -108], [-7, -40], [-9, -40]], "rgba(255,255,255,0.75)");
    c.restore();
    bowl(c); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    c.beginPath(); c.ellipse(0, -108, 50, 8, 0, 0, TAU); c.fillStyle = GL; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(0, -108, 42, 4.4, 0, 0, TAU); c.fillStyle = "#B67600"; c.fill();
    // </> : what this cup is for
    const code = (dx, dy, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
      c.moveTo(-12 + dx, -86 + dy); c.lineTo(-24 + dx, -75 + dy); c.lineTo(-12 + dx, -64 + dy);
      c.moveTo(6 + dx, -90 + dy); c.lineTo(-6 + dx, -60 + dy);
      c.moveTo(12 + dx, -86 + dy); c.lineTo(24 + dx, -75 + dy); c.lineTo(12 + dx, -64 + dy); c.stroke(); };
    code(1.6, 2, GL, 7); code(0, 0, "#B50D28", 6.4);
  }

  /* his fist on the cup, in pose units; d = -1 left hand, 1 right hand */
  function grip(c, x, y, d) {
    c.save(); c.translate(x, y); c.scale(S * -d, S);              // drawn as a left hand, mirrored for the right
    c.fillStyle = SKIN; c.beginPath(); c.ellipse(-0.8, 0, 4, 4.3, -0.35, 0, TAU); c.fill();
    [-5.2, -2.6, 0].forEach((dy, i) => { line(c, -1.5, dy + 1.3, 4.3 - i * 0.2, dy + 0.5, HAIR, 2.9); line(c, -1.5, dy + 1.3, 4.3 - i * 0.2, dy + 0.5, "#3D2546", 2.15); });
    c.strokeStyle = "rgba(255,196,100,0.95)"; c.lineWidth = 0.75; c.lineCap = "round"; c.beginPath(); c.arc(-0.8, 0, 4.2, Math.PI * 0.55, Math.PI * 1.35); c.stroke();
    c.restore();
  }

  /* ---------- him ---------- */
  function hero(c, t, p) {
    const lift = ease(seg(p, 0.48, 0.66)), hop = Math.sin(seg(p, 0.55, 0.76) * Math.PI) * 7;
    const drop = 8 * (1 - lift), pump = lift * Math.sin(t * wf(5.2)) * 0.9;
    const y = FEET + drop * S - hop;
    const pose = {
      lElbow: mix([-19, -61], [-22, -90 - pump * 0.5], lift), lHand: mix([-7, -68], [-12.4, -106 - pump], lift),
      rElbow: mix([19, -61], [22, -90 - pump * 0.5], lift), rHand: mix([7, -68], [12.4, -106 - pump], lift),
      lKnee: mix([-12, -28], [-9.5, -26], lift), lFoot: mix([-12, -2 - drop], [-13.5, -2], lift),
      rKnee: mix([12, -28], [9.5, -26], lift), rFoot: mix([12, -2 - drop], [13.5, -2], lift),
      head: [0, -90]
    };
    c.fillStyle = "rgba(2,6,14,0.6)"; c.beginPath(); c.ellipse(CX, FEET + 2, 40 - hop * 0.5, 7 - hop * 0.1, 0, 0, TAU); c.fill();
    glow(c, CX, y - 70 * S, 70, `rgba(255,200,80,${0.36 * lift})`);
    const me = { x: CX, y, h: HT, top: ME_TOP, sleeve: ME_TOP, bottom: "#222E66", shoe: "#FFF7ED", pose };
    person(c, Object.assign({ rim: GLINT, rimDx: 1.2 }, me));
    person(c, Object.assign({ rim: FIRE, rimDx: -1.35, badge: true }, me));
    // hoodie seams so the orange reads as a shirt
    c.save(); c.translate(CX, y); c.scale(S, S);
    poly(c, [[10.5, -60], [15.2, -73.5], [10.8, -76], [8, -64], [9.6, -47.6], [10.5, -47.6], [9.2, -55]], "#C9500A");
    line(c, -9.8, -48.2, 9.8, -48.2, "#B7480A", 2);
    poly(c, [[-5.4, -83.4], [0, -77.6], [5.4, -83.4], [3.4, -83.8], [0, -81], [-3.4, -83.8]], "#C9500A");
    c.restore();
    // the cup pops into his hands as it goes up
    const k = back(seg(p, 0.48, 0.64));
    if (k > 0) {
      const handY = y + pose.lHand[1] * S, size = k * (0.62 + 0.38 * lift) * CUP;
      c.save(); c.translate(CX, handY + 1); c.rotate(Math.sin(t * wf(2.6)) * 0.012); c.scale(size, size); cup(c); c.restore();
      grip(c, CX + pose.lHand[0] * S, handY, -1); grip(c, CX + pose.rHand[0] * S, handY, 1);
      if (p > 0.7) [[-34, -90, 0], [40, -100, 2.1], [32, -47, 4.2], [-54, -58, 1.1]].forEach(([dx, dy, ph]) => spark(c, CX + dx, handY + dy, 13 * Math.max(0, Math.sin(t * wf(3.6) + ph)), "#FFFDF0"));
    }
  }

  /* ---------- the team ---------- */
  function extras(c, o, fn) { const s = o.h / 100; c.save(); c.translate(o.x, o.y); c.scale(s, s); fn(c, o.pose); c.restore(); }
  function lanyard(c, col) { line(c, -4.4, -82.6, 0, -68, col, 1.3); line(c, 4.4, -82.6, 0, -68, col, 1.3); rrect(c, -3.6, -68.6, 7.2, 9, 1.2, CREAM, INK, 0.6); c.fillStyle = col; c.fillRect(-2.4, -66.8, 4.8, 1.8); c.fillRect(-2.4, -63.6, 3.4, 1.1); }
  function jumper(c, t, p) {                         // left: both fists up, off the ground
    const k = ease(seg(p, 0.5, 0.68)), hop = k * (13 + Math.abs(Math.sin(t * wf(5.6))) * 9);
    const o = { x: 57, y: 686 - hop, h: 160, top: "#14968C", sleeve: "#14968C", forearm: SKIN, bottom: "#14203F", shoe: "#FFF7ED", rim: FIRE, rimDx: 1.6,
      pose: { lElbow: mix([-17, -63], [-21, -87], k), lHand: mix([-18, -47], [-23, -106], k), rElbow: mix([17, -63], [21.5, -84], k), rHand: mix([18, -47], [25, -103], k),
        lKnee: mix([-7.5, -26], [-12, -27], k), lFoot: mix([-9.5, -2], [-17, -11], k), rKnee: mix([7.5, -26], [10, -30], k), rFoot: mix([9.5, -2], [8, -8], k), head: [0, -90] } };
    c.fillStyle = "rgba(2,6,14,0.45)"; c.beginPath(); c.ellipse(57, 688, 24 - hop * 0.4, 4.5, 0, 0, TAU); c.fill();
    person(c, o);
    extras(c, o, () => {                              // lanyard, headphones round the neck
      lanyard(c, "#FF4D5E");
      c.strokeStyle = CREAM; c.lineWidth = 2.1; c.lineCap = "round"; c.beginPath(); c.arc(0, -83.5, 7.4, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      rrect(c, -10.2, -84.6, 4.6, 6.4, 2, "#FF4D5E", INK, 0.7); rrect(c, 5.6, -84.6, 4.6, 6.4, 2, "#FF4D5E", INK, 0.7);
    });
  }
  function pumper(c, t, p) {                          // right: one fist pumping
    const k = ease(seg(p, 0.52, 0.72)), j = Math.abs(Math.sin(t * wf(5.6) + 1.3)) * k;
    const o = { x: 255, y: 678 - j * 6, h: 154, top: "#3D63DD", sleeve: "#3D63DD", bottom: "#141B38", shoe: "#FFF7ED", rim: GLINT, rimDx: -1.6,
      pose: { lElbow: mix([-17, -63], [-21, -63], k), lHand: mix([-18, -47], [-18, -81 - j * 4], k), rElbow: mix([17, -63], [21, -82 - j * 4], k), rHand: mix([18, -47], [19, -101 - j * 4], k), head: [-1, -90] } };
    person(c, o);
    extras(c, o, () => { c.fillStyle = HAIR; c.beginPath(); c.arc(-1, -100.6, 4.6, 0, TAU); c.fill(); line(c, -5, -97.4, 3, -97.4, "#FF4D5E", 1.8);
      c.strokeStyle = "rgba(255,200,110,0.8)"; c.lineWidth = 0.9; c.beginPath(); c.arc(-1, -100.6, 4.4, Math.PI * 1.05, Math.PI * 1.55); c.stroke(); lanyard(c, GOLD); });
  }
  /* rows of syntax on a laptop screen */
  function codeLines(c, x, y, gap, typed) {
    const rows = [[0, ["#FF6B8A", 13], ["#7FE3FF", 19]], [1, ["#FFD200", 9], [CREAM, 22]], [1, ["#7FE3FF", 16], ["#4ADE80", 10]], [2, [CREAM, 25]], [1, ["#FF6B8A", 8], ["#FFD200", 17]], [0, ["#7FE3FF", 11], [CREAM, 14]]];
    rows.forEach(([ind, ...parts], i) => {
      const q = clamp(typed - i); if (q <= 0) return;
      let cx = x + ind * 5, left = parts.reduce((a, b) => a + b[1] + 3, 0) * q;
      parts.forEach(([col, len]) => { const d = Math.min(len, left); if (d > 0) { c.fillStyle = col; c.fillRect(cx, y + i * gap, d, 2.7); } cx += len + 3; left -= len + 3; });
    });
  }
  function laptop(c, x, y, w, h, t, p, tick) {        // screen faces us
    c.save(); c.translate(x, y); c.rotate(tick ? -0.04 : 0.05);
    c.save(); c.globalCompositeOperation = "lighter"; glow(c, 0, -h / 2, w * 0.85, "rgba(90,200,255,0.3)"); c.restore();
    rrect(c, -w / 2, -h - 2, w, h, 4, "#C9CFDD", INK, 2);
    rrect(c, -w / 2 + 3.5, -h + 1.5, w - 7, h - 8, 1.5, "#0A1028");
    codeLines(c, -w / 2 + 7, -h + 5.5, (h - 13) / 6, clamp(p * 1.9) * 6);
    if ((t * hz(1.4)) % 1 < 0.5) { c.fillStyle = "#fff"; c.fillRect(w / 2 - 14, -13, 2.6, 4.4); }
    const k = tick ? back(seg(p, 0.45, 0.6)) : 0;
    if (k > 0) { c.save(); c.translate(w / 2 - 18, -h / 2 - 1); c.scale(k, k); glow(c, 0, 0, 24, "rgba(74,222,128,0.6)"); circle(c, 0, 0, 13, "#22B357", CREAM, 2.2);
      c.strokeStyle = "#fff"; c.lineWidth = 4; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(-6.5, 0.5); c.lineTo(-2, 5.5); c.lineTo(7, -5); c.stroke(); c.restore(); }
    poly(c, [[-w / 2 + 3.5, -h + 1.5], [-w / 2 + 18, -h + 1.5], [-w / 2 + 3.5, -h + 24]], "rgba(255,255,255,0.09)");
    poly(c, [[-w / 2 - 3, -3], [w / 2 + 3, -3], [w / 2 + 9, 6], [-w / 2 - 9, 6]], "#C9CFDD", INK, 2);
    line(c, -w / 2 + 6, 0.5, w / 2 - 6, 0.5, "#8C93A8", 1.6);
    c.restore();
  }
  function coder(c, t, p) {                           // front right: cross-legged, showing us the build
    const x = 266, s = 1.46, k = ease(seg(p, 0.56, 0.74)), j = Math.sin(t * wf(5.6) + 2.4) * k;
    const o = { x, y: 705 + 49 * s, h: s * 100, top: "#7C4FC4", sleeve: "#7C4FC4", bottom: "#27336A", shoe: "#FFF7ED", rim: FIRE, rimDx: -1.5,
      pose: { lKnee: [-25, -46], lFoot: [3, -44.5], rKnee: [25, -46], rFoot: [-3, -44.5], lElbow: [-20, -62], lHand: [-22, -52], rElbow: mix([20, -62], [24, -83], k), rHand: mix([20, -52], [25, -107 - j * 3], k), head: [0, -92] } };
    c.fillStyle = "rgba(2,6,14,0.55)"; c.beginPath(); c.ellipse(x, 718, 46, 6, 0, 0, TAU); c.fill();
    glow(c, x, 640, 30, "rgba(150,230,255,0.42)");
    person(c, o);
    glow(c, x, 652, 24, "rgba(120,220,255,0.28)");
    extras(c, o, () => { c.strokeStyle = CREAM; c.lineWidth = 1.1; c.beginPath(); c.roundRect(-6, -93.6, 4.8, 3.8, 1.4); c.roundRect(1.2, -93.6, 4.8, 3.8, 1.4); c.moveTo(-1.2, -92); c.lineTo(1.2, -92); c.stroke(); });
    laptop(c, x - 6, 714, 60, 40, t, p, true);
    c.fillStyle = SKIN; c.beginPath(); c.ellipse(x - 36, 700, 4.6, 5.6, 0.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - 32, 695.5, 4, 2, 0.5, 0, TAU); c.fill();
  }

  /* ---------- the table stuff: a second laptop, energy cans, cables, a power strip ---------- */
  function crate(c, t, p) {
    c.save(); c.translate(22, 728);
    c.fillStyle = "rgba(0,0,0,0.4)"; c.beginPath(); c.ellipse(2, 0, 40, 5, 0, 0, TAU); c.fill();
    rrect(c, -30, -26, 60, 26, 2, "#8A4B22", INK, 2.5);
    [-18, -9].forEach(yy => line(c, -28, yy, 28, yy, "#5A2C10", 2)); line(c, -22, -24, -22, -2, "#A8642F", 3); line(c, 22, -24, 22, -2, "#A8642F", 3);
    line(c, -28, -25, 28, -25, "#D9975A", 2);
    c.restore();
    laptop(c, 21, 697, 50, 35, t, p, false);
  }
  function can(c, x, y, col, tip) {
    c.save(); c.translate(x, y); c.rotate(tip || 0);
    rrect(c, -5.5, -23, 11, 23, 2.5, col, INK, 1.7);
    c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(-3.8, -20.5, 1.8, 18);
    poly(c, [[1.8, -19], [-2.6, -11], [0.2, -11], [-1.6, -4], [3.6, -13.4], [0.8, -13.4], [3.4, -19]], GOLD, INK, 0.8);
    rrect(c, -4.2, -25.4, 8.4, 3, 1, "#D9DDE8", INK, 1);
    c.restore();
  }
  function cable(c, pts, col) {
    const path = () => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 3) c.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]); };
    c.lineCap = "round"; path(); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); path(); c.strokeStyle = col; c.lineWidth = 1.8; c.stroke();
  }
  function backCables(c) {
    cable(c, [[280, 640], [282, 674], [224, 650], [218, 690], [214, 716], [196, 710], [176, 722]], "#FF7A3C");
    cable(c, [[44, 703], [62, 704], [70, 712], [96, 712], [126, 712], [134, 725], [156, 724]], "#58C7F3");
  }
  function powerStrip(c, t) {
    cable(c, [[232, 718], [214, 732], [200, 722], [181, 723]], "#4ADE80");
    c.save(); c.translate(167, 724); c.rotate(-0.04);
    rrect(c, -18, -6, 36, 11, 3, "#E9E4DA", INK, 2);
    [-10, -1, 8].forEach(x => rrect(c, x - 3, -9.5, 6, 6, 1.5, "#2A2440", INK, 1));
    glow(c, 14, -0.5, 9, `rgba(255,120,40,${0.6 + 0.2 * Math.sin(t * wf(4))})`); circle(c, 14, -0.5, 2, "#FF7A18");
    c.restore();
  }

  /* ---------- campfire ---------- */
  function campfire(c, t, p) {
    const fx = 97, fy = 712, f = ease((p - 0.02) * 2) * 0.9 + 0.1;
    c.save(); c.translate(fx, fy + 4); c.scale(1, 0.26); glow(c, 0, 0, 98 + Math.sin(t * wf(7)) * 5, `rgba(255,140,40,${0.82 * f})`); c.restore();
    c.save(); c.globalCompositeOperation = "lighter"; glow(c, fx, fy - 28, 58 + Math.sin(t * wf(9)) * 5, `rgba(255,120,30,${0.24 * f})`); c.restore();
    const flame = (w, h, col, ph) => { const j = Math.sin(t * wf(8) + ph) * 5, j2 = Math.sin(t * wf(11) + ph * 2) * 3.5; c.beginPath(); c.moveTo(fx - w, fy);
      c.bezierCurveTo(fx - w * 1.2, fy - h * 0.5, fx - w * 0.2 + j2, fy - h * 0.55, fx + j, fy - h);
      c.bezierCurveTo(fx + w * 0.3 - j2, fy - h * 0.6, fx + w * 1.25, fy - h * 0.45, fx + w, fy); c.quadraticCurveTo(fx, fy + 11, fx - w, fy); c.fillStyle = col; c.fill(); };
    flame(22 * f, 64 * f, RED, 0); flame(16 * f, 49 * f, "#FF7A18", 2); flame(10.5 * f, 33 * f, GOLD, 4); flame(5 * f, 17 * f, "#FFF3C4", 1);
    line(c, fx - 25, fy + 6, fx + 21, fy - 5, "#4A220E", 10); line(c, fx - 21, fy - 5, fx + 25, fy + 6, "#6E3414", 10);
    circle(c, fx + 25, fy + 6, 4, "#C9804A"); circle(c, fx - 25, fy + 6, 4, "#A8602E");
    for (let i = 0; i < 7; i++) { const x = fx - 29 + i * 9.7, yy = fy + 10 + Math.sin(i / 6 * Math.PI) * 5; c.fillStyle = i % 2 ? "#6E5A62" : "#57464F"; c.beginPath(); c.ellipse(x, yy, 6, 4.2, 0, 0, TAU); c.fill(); line(c, x - 3.4, yy - 2.6, x + 2.6, yy - 3.2, "rgba(255,170,80,0.85)", 1.3); }
    for (let i = 0; i < 14; i++) { const u = (t * hz(0.4) + i * 0.137) % 1;
      circle(c, fx + Math.sin(i * 7 + t * wf(2)) * 22 * u, fy - 38 - u * 130, 2.3 * (1 - u) * f, i % 2 ? GOLD : "#FF9A3C"); }
  }

  function confetti(c, t, p, from, to, keep) {
    const a = seg(p, 0.6, 0.72); if (a <= 0) return;
    const fall = 150 + seg(p, 0.6, 0.95) * 600;
    c.globalAlpha = a;
    for (let i = from; i < to; i++) {
      const q = CONF[i], v = LOOP ? 440 * q.k / LOOP : 55 * q.k;
      const y = 292 + ((q.y + t * v) % 440), x = q.x + Math.sin(t * wf(1.5) + q.w) * 8;
      if (y > 292 + fall) continue;
      if (keep && ((Math.abs(x - CX) < 78 && y > 372 && y < 560) || (Math.abs(x - CX) < 42 && y >= 560 && y < 632) || (x > 230 && y > 424 && y < 508) || (x < 102 && y > 394 && y < 486) || [[57, 530], [255, 535], [266, 650]].some(([hx, hy]) => Math.hypot(x - hx, y - hy) < 24))) continue;
      confettiPiece(c, x, y, q.s, q.a + t * wf(1.6) * (i % 2 ? 1 : -1), q.col, Math.cos(t * wf(3.4) + q.w));
    }
    c.globalAlpha = 1;
  }

  return {
    w: 340, rim: CREAM,
    bg(c) {
      const W = this.w;
      c.fillStyle = vgrad(c, 0, H, [[0, "#1C0510"], [0.2, "#48061A"], [0.38, "#8B0A22"], [0.52, "#C40F2C"], [0.61, "#EE4A2E"], [0.68, "#FF9440"], [1, NAVY]]); c.fillRect(-OV, 0, W + OV, H);
      halftone(c, -OV, 0, W + OV, 340, "rgba(18,6,22,0.6)", 12, 4.4, "up");
      // crescent moon
      glow(c, 44, 92, 48, "rgba(255,247,237,0.4)");
      c.save(); c.beginPath(); c.rect(0, 45, 100, 100); c.arc(56, 83, 19, 0, TAU, true); c.clip("evenodd"); circle(c, 44, 92, 23, CREAM); c.restore();
      const k = c.getTransform().a || 1;
      this.land = makeCanvas(Math.ceil((W + OV) * k), Math.ceil(H * k));
      const l = this.land.getContext("2d"); l.scale(k, k); l.translate(OV, 0); scene(l, W);
    },
    draw(c, t, p) {
      STARS.forEach(s => circle(c, s.x, s.y, s.s * (0.7 + 0.3 * Math.sin(t * wf(2) + s.f)), "rgba(255,247,237,0.8)"));
      fireworks(c, t, p);
      burst(c, t, p);
      c.drawImage(this.land, -OV, 0, this.w + OV, H);
      windows(c, t, p);
      lights(c, t, p);
      banner(c, t, p);
      tent(c, 13, 653, 0.76, seg(p, 0.08, 0.22), t);
      tent(c, 306, 648, 0.64, seg(p, 0.14, 0.3), t);
      bigScreen(c, t, p);
      testudo(c, 213, 645);
      jumper(c, t, p);
      pumper(c, t, p);
      backCables(c);
      hero(c, t, p);
      crate(c, t, p);
      can(c, 57, 728, "#12B886");
      campfire(c, t, p);
      coder(c, t, p);
      powerStrip(c, t);
      can(c, 301, 723, "#12B886");
      confetti(c, t, p, 0, 52, true);
    },
    front(c, t, p) {                                           // a few pieces falling in front of the digit
      const a = seg(p, 0.64, 0.76); if (a <= 0) return;
      const fall = seg(p, 0.64, 1) * 640;
      c.globalAlpha = a;
      for (let i = 52; i < 62; i++) {
        const q = CONF[i], v = LOOP ? 660 * q.k / LOOP : 55 * q.k, y = 30 + ((q.y * 1.5 + t * v) % 660);
        const x = (i % 2 ? 24 + (i - 52) * 6 : 318 - (i - 52) * 6) + Math.sin(t * wf(1.5) + q.w) * 10;
        if (y > 30 + fall || (y > 424 && y < 508 && x > 230) || (y > 394 && y < 486 && x < 102)) continue;
        confettiPiece(c, x, y, q.s * 1.1, q.a + t * wf(1.6) * (i % 2 ? 1 : -1), q.col, Math.cos(t * wf(3.4) + q.w));
      }
      c.globalAlpha = 1;
    }
  };
})();
