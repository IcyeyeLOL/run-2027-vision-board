/* panel 1: the client. A deal closed by handshake in a golden-hour office, with the automation running on the wall. */
const world1 = (() => {
  const CX = 171, CY = 575;          // where the two hands meet
  const FEET = 800, HT = 390, S = HT / 100;
  const AX = 74, BX = 268;           // body centres once clasped
  const SUN = [171, 580];
  const RIMC = "#FFD58A";

  const MOTES = (() => { const r = rng(61); return Array.from({ length: 26 }, () => ({ x: 40 + r() * 270, y: r(), s: 0.8 + r() * 1.8, f: r() * 6 })); })();

  /* ---------- static background ---------- */
  function sky(c, W) {
    c.fillStyle = vgrad(c, 0, H, [[0, "#22091F"], [0.14, "#4E1130"], [0.27, "#9C2320"], [0.39, "#E2540F"], [0.49, "#FF8A1E"], [0.59, "#FFB13F"], [0.66, "#FFD372"], [0.74, "#FFE3A0"]]);
    c.fillRect(-OV, 0, W + OV, H);
    halftone(c, -OV, 0, W + OV, 300, "rgba(24,6,22,0.55)", 12, 4.4, "up");
    // flat cloud bars, screenprint style (high up, behind the digit)
    const cloud = (x, y, w, col) => { rrect(c, x, y, w, 9, 5, col); rrect(c, x + w * 0.2, y - 7, w * 0.5, 9, 5, col); };
    cloud(-20, 250, 130, "rgba(255,122,50,0.55)"); cloud(236, 214, 140, "rgba(255,110,45,0.45)"); cloud(212, 372, 110, "rgba(255,196,110,0.55)"); cloud(-10, 392, 86, "rgba(255,190,100,0.5)");
  }
  function sunburst(c) {
    const [sx, sy] = SUN;
    c.save(); c.beginPath(); c.rect(-OV, 322, 420, 330); c.clip();
    c.fillStyle = "rgba(255,240,200,0.13)";
    for (let i = 0; i < 18; i++) { const a = TAU * i / 18 + 0.09, b = a + TAU / 40; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * 460, sy + Math.sin(a) * 460); c.lineTo(sx + Math.cos(b) * 460, sy + Math.sin(b) * 460); c.closePath(); c.fill(); }
    c.restore();
    circle(c, sx, sy, 112, "rgba(255,236,170,0.22)"); circle(c, sx, sy, 90, "rgba(255,238,180,0.42)"); circle(c, sx, sy, 70, "#FFF0BC");
  }
  function highrises(c) {
    const tall = (x, y, w, col, seed) => {
      c.fillStyle = col; c.fillRect(x, y, w, 660 - y); c.fillStyle = "rgba(255,150,100,0.35)"; c.fillRect(x, y, w, 2);
      const r = rng(seed); c.fillStyle = "rgba(255,190,110,0.6)";
      for (let j = y + 8; j < 600; j += 10) for (let i = x + 4; i < x + w - 4; i += 7) if (r() < 0.22) c.fillRect(i, j, 2.5, 3.5);
    };
    tall(-26, 238, 44, "#561129", 41); tall(-10, 224, 22, "#561129", 42); c.fillStyle = "#561129"; c.fillRect(0, 196, 2.5, 30);
    tall(292, 262, 30, "#5E132A", 44); poly(c, [[292, 262], [307, 236], [322, 262]], "#5E132A"); c.fillRect(306, 214, 2.5, 26);
    tall(330, 290, 40, "#561129", 45);
  }
  function skyline(c) {
    // far haze layer
    c.fillStyle = "#F09150";
    [[-26, 548, 34], [6, 522, 26], [30, 566, 44], [72, 590, 30], [100, 612, 30], [128, 626, 36], [162, 634, 30], [190, 620, 34], [222, 594, 26], [246, 548, 30], [276, 576, 26], [300, 526, 30], [328, 560, 36]].forEach(([x, y, w]) => c.fillRect(x, y, w, 660 - y));
    [[260, 532, 3, 17], [313, 508, 3, 19], [17, 506, 3, 17], [256, 540, 11, 9], [309, 517, 12, 10]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
    const hazeTower = (x, y, w, seed) => {
      c.fillStyle = "#DC6A45"; c.fillRect(x, y, w, 660 - y); c.fillStyle = "rgba(255,214,150,0.55)"; c.fillRect(x, y, w, 2);
      const r = rng(seed); c.fillStyle = "rgba(255,232,180,0.8)";
      for (let j = y + 7; j < 600; j += 11) for (let i = x + 4; i < x + w - 4; i += 7) if (r() < 0.3) c.fillRect(i, j, 2.5, 4);
    };
    hazeTower(-8, 452, 22, 21); c.fillStyle = "#DC6A45"; c.fillRect(1.5, 430, 3, 24);
    hazeTower(318, 466, 26, 22); poly(c, [[318, 466], [331, 444], [344, 466]], "#DC6A45"); c.fillRect(330, 426, 2.5, 22);
    hazeTower(284, 506, 18, 23); hazeTower(343, 500, 20, 24);
    // near towers: tall and dark on the left (so the orange jacket pops), low on the right (so the navy suit pops)
    const tower = (x, y, w, col, seed, lit) => {
      c.fillStyle = col; c.fillRect(x, y, w, 660 - y);
      c.fillStyle = "rgba(255,190,120,0.35)"; c.fillRect(x, y, w, 2);
      const r = rng(seed);
      for (let j = y + 9; j < 640; j += 12) for (let i = x + 5; i < x + w - 6; i += 9) if (r() < lit) { c.fillStyle = r() < 0.7 ? "#FFC45E" : "#FFE9B8"; c.fillRect(i, j, 3.5, 5.5); }
    };
    tower(-26, 520, 56, "#4B1134", 3, 0.32);
    // the landmark on the left: stepped crown and antenna
    tower(30, 500, 62, "#380B2A", 8, 0.26); tower(40, 482, 42, "#380B2A", 9, 0.2); tower(51, 466, 20, "#380B2A", 10, 0); c.fillStyle = "#380B2A"; c.fillRect(59.5, 440, 3, 28);
    tower(92, 560, 30, "#561537", 4, 0.3); poly(c, [[92, 560], [107, 546], [122, 560]], "#561537");
    tower(122, 622, 28, "#8C2C44", 12, 0.4); tower(150, 640, 40, "#9A3446", 13, 0.3); tower(190, 626, 40, "#8C2C44", 14, 0.4);
    tower(230, 606, 34, "#8A2A38", 15, 0.35); tower(264, 620, 40, "#6A1B38", 16, 0.3); tower(304, 584, 56, "#551436", 17, 0.3);
    // a water tank says "rooftops"
    c.fillStyle = "#6A1B38"; c.fillRect(277, 600, 18, 13); poly(c, [[275, 601], [286, 592], [297, 601]], "#6A1B38"); c.fillRect(279, 612, 2.5, 9); c.fillRect(291, 612, 2.5, 9);
  }
  function windows(c, W) {
    // glass reflections
    c.save(); c.beginPath(); c.rect(-OV, 322, W + OV, 320); c.clip();
    c.fillStyle = "rgba(255,255,255,0.09)";
    poly(c, [[52, 322], [86, 322], [-6, 640], [-40, 640]], c.fillStyle); poly(c, [[96, 322], [106, 322], [14, 640], [4, 640]], c.fillStyle);
    poly(c, [[330, 322], [352, 322], [262, 640], [240, 640]], c.fillStyle);
    c.restore();
    // frames: this is what says "indoors, high up"
    const bar = (x, y, w, h) => { c.fillStyle = "#230816"; c.fillRect(x, y, w, h); };
    bar(-OV, 312, W + OV, 9); c.fillStyle = "rgba(255,178,110,0.5)"; c.fillRect(-OV, 321, W + OV, 2);
    [30, 310].forEach(x => { bar(x, 38, 8, 610); c.fillStyle = "rgba(255,190,120,0.55)"; c.fillRect(x + 8, 40, 2, 600); });
    // ceiling with downlights
    c.fillStyle = "#16040F"; c.fillRect(-OV, 0, W + OV, 36); c.fillStyle = "#2C0B1B"; c.fillRect(-OV, 36, W + OV, 7);
    [46, 134, 222, 310].forEach(x => { glow(c, x, 36, 30, "rgba(255,200,130,0.55)"); c.fillStyle = "#FFE9C2"; c.beginPath(); c.ellipse(x, 35, 11, 3.5, 0, 0, TAU); c.fill(); });
  }
  function plant(c) {
    const leaf = (x0, y0, x1, y1, w, col) => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, dx = Math.cos(a) * w, dy = Math.sin(a) * w;
      c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + dx, my + dy, x1, y1); c.quadraticCurveTo(mx - dx, my - dy, x0, y0); c.fill();
      line(c, x0, y0, x0 + (x1 - x0) * 0.82, y0 + (y1 - y0) * 0.82, "rgba(255,214,140,0.45)", 1.2);
    };
    [[332, 644, 300, 540, 17, "#123B32"], [334, 644, 358, 512, 18, "#0E2F29"], [328, 644, 318, 492, 15, "#1B5141"], [336, 644, 346, 556, 17, "#1B5141"], [326, 644, 296, 588, 14, "#1B5141"], [338, 644, 366, 572, 15, "#123B32"]].forEach(a => leaf(...a));
  }
  /* ---------- people ---------- */
  const L1 = 15.5, L2 = 16;
  function elbowFor(hand) {                      // two-bone arm, elbow hangs low and back
    const sx = 0.5, sy = -76, dx = hand[0] - sx, dy = hand[1] - sy, d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05);
    const a = Math.atan2(dy, dx) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    return [sx + Math.cos(a) * L1, sy + Math.sin(a) * L1];
  }
  function toWorld(o, q) { return [o.x + (o.flip ? -1 : 1) * q[0] * S, o.y + q[1] * S]; }
  function clientHead(c, o, mono) {
    const hx = 1, hy = -91, skin = mono || SKIN, hair = mono || "#544D6C";
    c.fillStyle = skin; c.fillRect(hx - 3.1, hy + 4, 6.2, 9);
    c.beginPath(); c.ellipse(hx, hy, 7, 8, 0, 0, TAU); c.fill();
    shape(c, [hx + 5.6, hy - 2], [[hx + 8.6, hy + 0.8, hx + 9.2, hy + 2.2, hx + 6.2, hy + 3]]);
    c.fillStyle = hair;
    shape(c, [hx + 5.6, hy - 4.8], [[hx + 4.6, hy - 9.6, hx - 3, hy - 10.4, hx - 6.2, hy - 6.6], [hx - 8.4, hy - 3.6, hx - 7.4, hy + 1, hx - 5.6, hy + 4], [hx - 3.4, hy + 3.2], [hx - 2.6, hy - 0.6, hx - 0.6, hy - 2.6], [hx + 1.6, hy - 5.6, hx + 5.6, hy - 4.8]]);
    shape(c, [hx - 0.4, hy + 2], [[hx + 2.4, hy + 5.4, hx + 6.4, hy + 4.4], [hx + 6.4, hy + 6.8, hx + 3.6, hy + 7.9], [hx + 0.2, hy + 8.4, hx - 1.8, hy + 5.4]]);
  }
  const K = 1.12;                    // hand scale
  const UX = 0.966, UY = -0.259;     // forearms slope 15 degrees down into the grip
  function dude(c, o, cx, cy, side) {
    const local = toLocal(o, cx + side * 9, cy), el = elbowFor(local);
    // ownHead: a NaN head makes the rig draw no head at all, so clientHead() can replace it
    o.pose = { rElbow: el, rHand: local, lElbow: [-4.5, -62], lHand: [-2.5, -47], head: o.ownHead ? [NaN, NaN] : [1, -91] };
    // thin sunset rim on the side that faces the window
    c.save(); c.translate(o.x + (o.flip ? -2.8 : 2.8), o.y - 2.6); c.scale(o.flip ? -S : S, S); personParts(c, o, RIMC); if (o.ownHead) clientHead(c, o, RIMC); c.restore();
    person(c, o);
    if (o.ownHead) { c.save(); c.translate(o.x, o.y); c.scale(o.flip ? -S : S, S); clientHead(c, o, null); c.restore(); }
    // suit details: hem, lapel, button, then the reaching arm with its own contour
    const W = q => toWorld(o, q), dk = shade(o.top, 0.72);
    line(c, ...W([-5.6, -47.6]), ...W([5.6, -47.6]), dk, 4);
    poly(c, [[1.8, -80.6], [5.8, -77.4], [4.4, -76], [7, -68], [6.1, -58], [3.4, -71], [1.2, -78]].map(W), dk);
    const arm = [W([0.3, -75.6]), W(el), [cx + side * UX * 50 * K, cy + UY * 50 * K]];
    c.fillStyle = shade(o.top, 0.68); limb(c, arm, [9.4 * S + 3, 7 * S + 3, 25 * K + 2]);
    c.fillStyle = shade(o.top, 0.93); limb(c, arm, [9.4 * S - 2, 7 * S - 2, 25 * K - 2]);
    if (o.tie) { poly(c, [[3.6, -79.5], [6.4, -77.5], [6.8, -68], [5.2, -71]].map(W), "#FFFDF7"); poly(c, [[4.7, -79], [6.4, -78], [7.1, -68.5], [6.1, -67], [5.2, -70]].map(W), o.tie); }
    poly(c, [[0.8, -82.4], [5.2, -81.2], [3.6, -78.2]].map(W), "#FFFDF7", "rgba(40,8,28,0.55)", 1.4);
  }
  // the sleeve ends square to the forearm: suit cuff, then a slim white shirt cuff the wrist runs into
  function cuff(c, x, y, side, sleeveCol) {
    const at = (d, v) => [x + side * (UX * d + UY * v) * K, y + (UY * d - UX * v) * K];
    poly(c, [at(35.5, 13.6), at(45, 13.6), at(45, -13.6), at(35.5, -13.6)], shade(sleeveCol, 0.68));
    poly(c, [at(36.8, 11.7), at(47, 11.7), at(47, -11.7), at(36.8, -11.7)], shade(sleeveCol, 0.93));
    poly(c, [at(41, 11.7), at(42.3, 11.7), at(42.3, -11.7), at(41, -11.7)], shade(sleeveCol, 0.7));
    poly(c, [at(29, 12.6), at(35.8, 12.8), at(35.8, -12.8), at(29, -12.6)], "#FFFDF7", "#7A2F3A", 1.1);
    circle(c, ...at(32.3, -6.6), 1.7, "#E0A100");
  }

  /* ---------- hands ----------
     A flat handshake seen from the side: my hand in front (dark), theirs behind (lighter), a thin light
     edge on every part, both thumbs up and crossed, their four fingers wrapped under onto my hand. */
  const HIS = SKIN, THEM = "#5A3D63", LIT = "#FFD2AE";
  function part(c, path, fill) {
    c.beginPath(); path(c); c.lineJoin = "round"; c.strokeStyle = LIT; c.lineWidth = 3.4; c.stroke(); c.fillStyle = fill; c.fill();
  }
  // a tapered, round-ended finger or thumb along a quadratic curve (radius r0 at the root, r1 at the tip)
  const finger = (a, m, b, r0, r1) => c => {
    const L = [], R = [], A = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, v = 1 - u, x = v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], y = v * v * a[1] + 2 * u * v * m[1] + u * u * b[1];
      const th = Math.atan2(v * (m[1] - a[1]) + u * (b[1] - m[1]), v * (m[0] - a[0]) + u * (b[0] - m[0])), r = r0 + (r1 - r0) * u;
      L.push([x - Math.sin(th) * r, y + Math.cos(th) * r]); R.push([x + Math.sin(th) * r, y - Math.cos(th) * r]); A.push(th);
    }
    c.moveTo(...L[0]); L.forEach(q => c.lineTo(...q));
    c.arc(b[0], b[1], r1, A[12] + Math.PI / 2, A[12] - Math.PI / 2, true);
    for (let i = 12; i >= 0; i--) c.lineTo(...R[i]);
    c.arc(a[0], a[1], r0, A[0] - Math.PI / 2, A[0] + Math.PI / 2, true); c.closePath();
  };
  const myPalm = c => { c.moveTo(-37, -20); c.lineTo(-26.5, -17.5); c.bezierCurveTo(-19, -15.5, -13, -17, -4, -15.5); c.bezierCurveTo(7, -13.5, 16, -9, 18, -2); c.bezierCurveTo(20, 5, 17, 11, 10, 13); c.bezierCurveTo(1, 15.5, -9, 15, -17, 11); c.bezierCurveTo(-23, 8, -27, 3, -31.5, 2); c.lineTo(-42, -1); c.closePath(); };
  const theirPalm = c => { c.moveTo(37, -20); c.lineTo(26.5, -17.5); c.bezierCurveTo(19, -17, 13, -22, 3, -21); c.bezierCurveTo(-9, -20, -16, -12, -16, -2); c.bezierCurveTo(-16, 8, -7, 13, 4, 13.5); c.bezierCurveTo(14, 14, 22, 9, 31.5, 2); c.lineTo(42, -1); c.closePath(); };
  // thumbs grow out of the wrist: the light edge runs over the visible side only, never across the root
  const thumb = (m, edge, root, lit = edge.length) => ({
    edge: c => { c.moveTo(...m); edge.slice(0, lit).forEach(q => c.bezierCurveTo(...q)); },
    body: c => { c.moveTo(...m); edge.forEach(q => c.bezierCurveTo(...q)); root.forEach(q => c.lineTo(...q)); c.closePath(); }
  });
  const THEIR_THUMB = thumb([25, -17.5], [[15, -21, 9, -36, -4, -37], [-12, -37.5, -16, -32, -13, -28], [-10, -24, -4, -27, 1, -25], [7, -22, 7, -13, 11, -7]], [[21, -7]], 3);
  const MY_THUMB = thumb([-25, -17.5], [[-15, -20, -9, -31, 3, -31.5], [11, -32, 18, -29, 16.5, -24.5], [15, -20, 8, -21.5, 3, -20.5], [-3, -19, -7, -14, -8.5, -8]], [[-20, -7]]);
  function digit(c, th, fill) {
    c.beginPath(); th.edge(c); c.lineJoin = "round"; c.lineCap = "butt"; c.strokeStyle = LIT; c.lineWidth = 3.4; c.stroke();
    c.beginPath(); th.body(c); c.fillStyle = fill; c.fill();
  }
  const THEIR_FINGERS = [finger([-10, 14], [-14, 11], [-19, 4.5], 4.5, 3.9), finger([1, 16], [-4, 12], [-9, 2.5], 4.9, 4.3), finger([12, 15.5], [6, 11], [1.5, 0.5], 4.9, 4.3), finger([21, 10.5], [16.5, 6.5], [12, -2], 4.6, 4)];
  function clasp(c, x, y, punch) {
    c.save(); c.translate(x, y); c.scale(K * punch, K * punch);
    part(c, theirPalm, THEM);
    digit(c, THEIR_THUMB, THEM);
    part(c, myPalm, HIS);
    THEIR_FINGERS.forEach(f => part(c, f, THEM));
    digit(c, MY_THUMB, HIS);
    c.restore();
  }
  const openPalm = c => {
    c.moveTo(-37, -20); c.lineTo(-25, -17.5); c.bezierCurveTo(-16, -15, -6, -14, 4, -13); c.lineTo(20, -10.5);
    c.bezierCurveTo(27, -10, 27, -3, 21, -3); c.bezierCurveTo(28, -2.5, 27, 5, 20, 4.5); c.bezierCurveTo(25, 6, 23, 12.5, 16, 11); c.bezierCurveTo(19, 14, 15, 18, 8, 15.5);
    c.bezierCurveTo(-4, 14.5, -14, 12.5, -20, 9); c.lineTo(-31.5, 2); c.lineTo(-42, -1); c.closePath();
  };
  function openHand(c, x, y, side) {             // reaching hand, thumb up (before the grip)
    c.save(); c.translate(x, y); c.scale(-side * K, K);
    const col = side < 0 ? HIS : THEM;
    part(c, openPalm, col);
    [[21, -3, 3, -4], [20, 4.5, 2, 2.5], [16, 11, 1, 9]].forEach(([x0, y0, x1, y1]) => line(c, x0, y0, x1, y1, LIT, 1.7));
    digit(c, MY_THUMB, col);
    c.restore();
  }

  /* ---------- the hanging screen: their automation, running ----------
     Hung between our faces: the real photo card owns y 212..368, so it starts below that. */
  const SC = { x: 126, y: 387, w: 86, h: 78 };
  function mount(c) {                              // steel ceiling pole, plate and tilt joint
    const mx = SC.x + SC.w / 2;
    c.fillStyle = "#1A0612"; c.fillRect(mx - 5.5, 40, 11, SC.y - 40);
    c.fillStyle = "#6E5068"; c.fillRect(mx - 4, 40, 8, SC.y - 40);
    c.fillStyle = "#C79C94"; c.fillRect(mx - 2.6, 40, 2.2, SC.y - 40);
    poly(c, [[mx - 22, 36], [mx + 22, 36], [mx + 13, 48], [mx - 13, 48]], "#8D6F86", "#1A0612", 1.6);
    rrect(c, mx - 18, SC.y - 14, 36, 11, 3, "#8D6F86", "#1A0612", 1.6);
    [-12, 12].forEach(dx => circle(c, mx + dx, SC.y - 9, 1.6, "#1A0612"));
  }
  function screen(c, t, p) {
    const { x, y, w, h } = SC;
    rrect(c, x - 2, y - 2, w + 10, h + 10, 8, "#3D1530");                 // the side of the cabinet
    rrect(c, x - 5, y - 5, w + 10, h + 10, 8, "#120A14", "rgba(255,196,124,0.85)", 1.4);
    const on = ease((p - 0.08) * 5);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
    c.fillStyle = "#0B0714"; c.fillRect(x, y, w, h);
    c.globalAlpha = on;
    c.fillStyle = vgrad(c, y, y + h, [[0, "#1B1440"], [1, "#0E0A24"]]); c.fillRect(x, y, w, h);
    // header: my hex and the LIVE lamp
    poly(c, hexPts(x + 13, y + 13, 9.5), ORANGE, CREAM, 1.4); text(c, "A", x + 13, y + 14, "700 10px Poppins", CREAM, "center", "middle");
    const blink = 0.5 + 0.5 * Math.cos(t * TAU * hz(1));
    glow(c, x + w - 43, y + 13, 11 + blink * 3, `rgba(74,222,128,${0.35 + blink * 0.5})`);
    circle(c, x + w - 43, y + 13, 4.5, "#4ADE80"); text(c, "LIVE", x + w - 5, y + 14, "700 13px Poppins", "#4ADE80", "right", "middle");
    // bars rising
    const base = y + h - 6, hs = [11, 17, 23, 31, 41];
    for (let i = 0; i < 5; i++) {
      const g = ease((p - 0.2 - i * 0.09) * 3.2), bh = Math.max(2, hs[i] * g);
      c.fillStyle = i === 4 ? GOLD : ORANGE; c.fillRect(x + 8 + i * 15, base - bh, 10, bh);
    }
    c.fillStyle = "rgba(255,247,237,0.5)"; c.fillRect(x + 5, base, w - 10, 2);
    // trend line with arrowhead
    const q = ease((p - 0.45) * 2.3);
    if (q > 0) {
      const pts = [[x + 11, y + 51], [x + 27, y + 43], [x + 42, y + 46], [x + 57, y + 34], [x + 73, y + 27]];
      c.strokeStyle = "#4ADE80"; c.lineWidth = 3; c.lineJoin = "round"; c.lineCap = "round"; c.beginPath(); c.moveTo(...pts[0]);
      let end = pts[0], prev = pts[0]; const along = q * 4;
      for (let i = 1; i < 5; i++) { const u = clamp(along - (i - 1)); if (u <= 0) break; prev = pts[i - 1]; end = [prev[0] + (pts[i][0] - prev[0]) * u, prev[1] + (pts[i][1] - prev[1]) * u]; c.lineTo(...end); }
      c.stroke();
      const a = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
      c.save(); c.translate(...end); c.rotate(a); poly(c, [[7, 0], [-4, -5.5], [-4, 5.5]], "#4ADE80"); c.restore();
      if (q >= 1) { const u = (t * hz(0.55) % 1) * 4, k = Math.min(3, Math.floor(u)), f = u - k, at = [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]; glow(c, at[0], at[1], 8, "rgba(255,255,255,0.9)"); circle(c, at[0], at[1], 2.3, "#fff"); }
    }
    c.globalAlpha = 1;
    poly(c, [[x, y], [x + 28, y], [x + 4, y + h], [x, y + h]], "rgba(255,255,255,0.05)");
    c.restore();
  }

  /* ---------- table ---------- */
  function table(c, t, p) {
    const top = 634;
    c.fillStyle = vgrad(c, top, top + 28, [[0, "#C4622A"], [1, "#7E3215"]]); c.fillRect(-OV, top, 420, 28);
    c.fillStyle = "#FFD08A"; c.fillRect(-OV, top, 420, 2.5);
    // the sun pooling on the polished top
    c.save(); c.translate(SUN[0], top + 13); c.scale(1, 0.13); glow(c, 0, 0, 96, "rgba(255,230,170,0.85)"); c.restore();
    c.fillStyle = "#F08A38"; c.fillRect(-OV, top + 28, 420, 7);
    c.fillStyle = vgrad(c, top + 35, 760, [[0, "#4A1C0E"], [1, "#220B08"]]); c.fillRect(-OV, top + 35, 420, H - top - 35);
    halftone(c, -OV, top + 35, 420, 120, "rgba(10,2,4,0.5)", 11, 3.6, "down");
    for (const x of [AX + 4, BX - 4]) { c.fillStyle = "rgba(40,8,0,0.22)"; c.beginPath(); c.ellipse(x, top + 6, 36, 6, 0, 0, TAU); c.fill(); }
    // coffee
    const mx = 36, my = 652;
    c.fillStyle = "rgba(30,6,0,0.35)"; c.beginPath(); c.ellipse(mx + 4, my, 20, 4, 0, 0, TAU); c.fill();
    c.strokeStyle = CREAM; c.lineWidth = 4; c.beginPath(); c.arc(mx + 12, my - 14, 7, -1.3, 1.5); c.stroke();
    rrect(c, mx - 13, my - 27, 26, 27, [3, 3, 9, 9], CREAM);
    c.fillStyle = "rgba(140,60,20,0.25)"; c.fillRect(mx + 3, my - 26, 9, 24);
    poly(c, hexPts(mx - 1, my - 13, 6.5), ORANGE);
    c.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      const u = (t * hz(0.45) + i * 0.5) % 1;
      c.globalAlpha = Math.sin(u * Math.PI) * 0.7; c.strokeStyle = CREAM; c.lineWidth = 2.4;
      const sx = mx - 6 + i * 10, sy = my - 32 - u * 18;
      c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx - 7, sy - 7, sx + 7, sy - 12, sx, sy - 20); c.stroke(); c.globalAlpha = 1;
    }
    // the signed agreement and pen
    c.save(); c.translate(-12, 0);
    poly(c, [[263, 640], [316, 640], [326, 657], [268, 657]], "rgba(30,6,0,0.35)");
    poly(c, [[258, 638], [311, 638], [321, 655], [263, 655]], "#FFFDF7");
    for (let i = 0; i < 3; i++) line(c, 266 + i * 2, 642 + i * 3.6, 304 + i * 2, 642 + i * 3.6, "#C9BBA8", 1.4);
    const sign = clamp((p - 0.45) * 3.5);
    if (sign > 0) { c.save(); c.beginPath(); c.rect(290, 640, 28 * sign, 18); c.clip(); c.strokeStyle = COBALT; c.lineWidth = 1.8; c.beginPath(); c.moveTo(292, 653); c.bezierCurveTo(297, 644, 298, 657, 303, 651); c.bezierCurveTo(306, 646, 309, 656, 316, 649); c.stroke(); c.restore(); }
    line(c, 323, 641, 338, 654, INK, 4.5); line(c, 336, 652, 340, 656, GOLD, 2.5);
    c.restore();
  }

  /* ---------- proof it runs: my phone buzzes while we shake ---------- */
  function notice(c, t, p) {
    const k = back((p - 0.7) * 5), buzz = k > 0 && (t * hz(0.8)) % 1 < 0.18 ? Math.sin(t * wf(90)) * 1.2 : 0;
    // phone lying on the table
    c.save(); c.translate(123 + buzz, 648);
    poly(c, [[-18, -8], [14, -8], [20, 8], [-12, 8]], "rgba(30,6,0,0.4)");
    poly(c, [[-22, -10], [10, -10], [16, 6], [-16, 6]], INK);
    poly(c, [[-18, -7.5], [8, -7.5], [12.5, 3.5], [-13.5, 3.5]], k > 0 ? "#BFF5CF" : "#2A2440");
    if (k > 0) { line(c, -10, -3.5, 3, -3.5, "#1E7A45", 2.2); line(c, -8, 0.5, 0, 0.5, "#1E7A45", 1.8); }
    c.restore();
    if (k <= 0) return;
    glow(c, 120, 646, 30, "rgba(160,255,190,0.55)");
    const y = 687 + Math.sin(t * wf(2.1)) * 2;
    c.save(); c.translate(CX + 2, y); c.scale(k, k); c.rotate(-0.012);
    const card = () => {
      c.beginPath(); c.moveTo(-74, -20); c.lineTo(-62, -20); c.lineTo(-54, -33); c.lineTo(-40, -20); c.lineTo(72, -20);
      c.arcTo(84, -20, 84, -8, 12); c.lineTo(84, 8); c.arcTo(84, 20, 72, 20, 12); c.lineTo(-74, 20); c.arcTo(-86, 20, -86, 8, 12); c.lineTo(-86, -8); c.arcTo(-86, -20, -74, -20, 12); c.closePath();
    };
    c.save(); c.translate(5, 5); card(); c.fillStyle = "rgba(10,0,4,0.45)"; c.fill(); c.restore();
    card(); c.fillStyle = CREAM; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = "round"; c.stroke();
    circle(c, -65, 0, 13, "#22B357", INK, 2);
    c.strokeStyle = "#fff"; c.lineWidth = 3.4; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(-71.5, -0.5); c.lineTo(-66.5, 5); c.lineTo(-58, -5); c.stroke();
    text(c, "MEETING BOOKED", 14, 1.5, "400 19px Anton", INK, "center", "middle");
    c.restore();
  }

  return {
    w: 360, rim: CREAM,
    bg(c) {
      const W = this.w;
      sky(c, W); highrises(c); sunburst(c); skyline(c); windows(c, W); mount(c); plant(c);
    },
    draw(c, t, p) {
      // the hands travel toward each other, then snap into the grip at p 0.34
      const u = clamp(p / 0.28), v = clamp((p - 0.28) / 0.06), joined = p >= 0.34, gap = joined ? 0 : (70 - 34 * u * u * (3 - 2 * u)) * (1 - v * 0.55);
      const pump = joined ? Math.sin(t * wf(7.2)) * 5.5 * clamp((p - 0.34) * 8) : 0;
      glow(c, SUN[0], SUN[1] - 14, 82 + Math.sin(t * wf(1.6)) * 7, "rgba(255,247,214,0.4)");
      for (const m of MOTES) { const u = (t * hz(0.09) + m.y) % 1; c.globalAlpha = Math.sin(u * Math.PI) * 0.8; circle(c, m.x + Math.sin(t * wf(0.9) + m.f) * 6, 640 - u * 250, m.s, "#FFF4CC"); }
      c.globalAlpha = 1;
      screen(c, t, p);
      const A = { x: AX - gap * 0.3, y: FEET, h: HT, view: "side", top: ME_TOP, sleeve: ME_TOP, bottom: "#1B2140", jacket: true, shirt: CREAM };
      const B = { x: BX + gap * 0.3, y: FEET, h: HT, view: "side", flip: true, top: "#263466", sleeve: "#263466", bottom: "#181F42", jacket: true, shirt: CREAM, tie: ADCC, ownHead: true };
      const xa = CX - gap / 2, xb = CX + gap / 2, y = CY + pump;
      dude(c, B, xb, y, 1); dude(c, A, xa, y, -1);
      // my mark on the sleeve (same hexagon as the rig badge, redrawn on top of the reaching arm), glasses on the client
      const pin = toWorld(A, [2.2, -70]), pr = 3.4 * S; poly(c, hexPts(pin[0], pin[1], pr), CREAM, "#7A2E05", pr * 0.16); text(c, "A", pin[0], pin[1] + pr * 0.08, `700 ${pr * 1.25}px Poppins`, "#C2410C", "center", "middle");
      const eye = toWorld(B, [4.6, -92]), ear = toWorld(B, [-1.2, -91.4]);
      c.strokeStyle = CREAM; c.lineWidth = 2.2; c.beginPath(); c.roundRect(eye[0] - 10, eye[1] - 5.5, 14, 11, 4); c.stroke(); line(c, eye[0] + 4, eye[1] - 2, ear[0], ear[1], CREAM, 2);
      if (joined) { clasp(c, CX, y, 1 + 0.16 * (1 - clamp((p - 0.34) / 0.14))); }
      else { openHand(c, xa, y, -1); openHand(c, xb, y, 1); }
      cuff(c, joined ? CX : xa, y, -1, ME_TOP); cuff(c, joined ? CX : xb, y, 1, "#263466");
      // one soft ring the moment they grip
      const b = (p - 0.34) / 0.2;
      if (b >= 0 && b < 1) circle(c, CX, CY - 4, 52 + b * 34, null, `rgba(255,120,40,${0.75 * (1 - b)})`, 6 * (1 - b) + 1);
      table(c, t, p);
      notice(c, t, p);
    }
  };
})();
