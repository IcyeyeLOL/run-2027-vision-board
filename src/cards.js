/* Real photos: each pops up big over its panel, holds, then settles into the slot above the scene.
   CARD_SRC (data URIs) is injected by build.py. PLACEHOLDER draws an empty frame. */
const CARDS = [
  { key: "page",     cap: "Instagram @ajani_automation", w: 318, big: 660, tilt: -0.022, tape: "#FFD9A8", dx: 2 },
  { key: "linkedin", cap: "LinkedIn @KunleAjani",       w: 232, big: 440, tilt: 0.026,  tape: "#FFE680", dx: 8 },
  { key: "comp",     cap: "Picture: comp day",          w: 262, big: 540, tilt: -0.02,  tape: "#FFD1D6", dx: 8 },
  { key: "podium",   cap: "Picture: on the podium",     w: 244, big: 468, tilt: 0.024,  tape: "#CFE4FF", dx: 6 }
];
const CARD_X = [0, 360, 680, 1020], CARD_PW = [360, 320, 340, 420], CARD_Y = 292;
const POP_AT = [1.1, 1.1, 1.1, 1.75], POP_IN = 0.32, POP_HOLD = 0.85, POP_SET = 0.42;
let PLACEHOLDER = false, CARD_SWAY = 1;

function loadCards() { return Promise.all(CARDS.map(async k => { k.img = new Image(); k.img.src = CARD_SRC[k.key]; await k.img.decode(); })); }

// seconds since this card began popping (null = the all-lit hold, where every card sits in its slot)
function cardAge(i, e) { return e === null ? Infinity : e - TIMING.STARTS[i] - POP_AT[i]; }

function drawCard(c, S, i, e, t, focus) {
  const k = CARDS[i], a = cardAge(i, e); if (a <= 0) return;
  const rx = CARD_X[i] + CARD_PW[i] / 2 + k.dx, ry = CARD_Y + Math.sin(t * wf(0.9) + i * 2.1) * 2.5 * CARD_SWAY;
  const u = clamp((a - POP_IN - POP_HOLD) / POP_SET), m = u * u * (3 - 2 * u);   // 0 = big, 1 = settled
  const room = k.big * 0.56 + 14, bx = clamp(rx, room, 1440 - room), by = i === 3 ? 286 : 296;
  const w = k.big + (k.w - k.big) * m, x = bx + (rx - bx) * m, y = by + (ry - by) * m;
  const s = a < POP_IN ? Math.max(0.02, back(a / POP_IN)) : 1, rot = -k.tilt * 1.4 + (k.tilt * 2.4) * m;
  const pad = 6, iw = w - pad * 2, ih = iw * k.img.naturalHeight / k.img.naturalWidth, cap = 17 + w * 0.022, h = ih + pad + cap;
  c.save(); c.translate(x, y); c.rotate(a === Infinity ? k.tilt : rot); c.scale(s, s);
  c.save(); c.shadowColor = "rgba(0,0,0,0.65)"; c.shadowBlur = (16 + 26 * (1 - m)) * S; c.shadowOffsetY = (8 + 10 * (1 - m)) * S;
  rrect(c, -w / 2, -h / 2, w, h, 5, "#FFFDF7"); c.restore();
  if (PLACEHOLDER) {
    rrect(c, -w / 2 + pad, -h / 2 + pad, iw, ih, 3, "#3a2f2a");
    text(c, "PHOTO " + (i + 1), 0, -cap / 2 + pad / 2, "700 20px Poppins", "#FFF7ED", "center", "middle");
  } else c.drawImage(k.img, -w / 2 + pad, -h / 2 + pad, iw, ih);
  text(c, k.cap, 0, h / 2 - cap * 0.27, `700 ${Math.round(cap * 0.86)}px Caveat`, INK);
  tape(c, -w / 2 + 16, -h / 2 + 3, 44, -0.7, k.tape); tape(c, w / 2 - 16, -h / 2 + 3, 44, 0.7, k.tape);
  if (focus > 0.01) rrect(c, -w / 2, -h / 2, w, h, 5, `rgba(5,3,10,${focus})`);
  c.restore();
}

function drawCards(c, S, PAD, e, t) {
  c.save(); c.setTransform(S, 0, 0, S, 0, PAD);
  const popping = i => { const a = cardAge(i, e); return a > 0 && a < POP_IN + POP_HOLD + POP_SET ? 1 : 0; };
  [0, 1, 2, 3].sort((p, q) => popping(p) - popping(q)).forEach(i => {
    const f = e !== null && i < 3 && e > TIMING.STARTS[3] ? 0.4 * clamp((e - TIMING.STARTS[3]) * 2) * clamp((TIMING.END - e) / 0.35) : 0;
    drawCard(c, S, i, e, t, f);
  });
  c.restore();
}

// one transparent sheet of the four finished cards (2 x 2, 800 x 520 cells)
function cardSheet() {
  const k = makeCanvas(1600, 1040), c = k.getContext("2d");
  CARDS.forEach((card, i) => {
    const pad = 12, cap = 58, maxW = 752, maxH = 452, r = card.img.naturalHeight / card.img.naturalWidth;
    const w = Math.min(maxW, (maxH - pad - cap) / r + pad * 2), iw = w - pad * 2, ih = iw * r, h = ih + pad + cap;
    c.save(); c.translate(400 + 800 * (i % 2), 260 + 520 * Math.floor(i / 2));
    rrect(c, -w / 2, -h / 2, w, h, 10, "#FFFDF7"); c.drawImage(card.img, -w / 2 + pad, -h / 2 + pad, iw, ih);
    text(c, card.cap, 0, h / 2 - 16, "700 46px Caveat", INK);
    tape(c, -w / 2 + 34, -h / 2 + 8, 92, -0.7, card.tape); tape(c, w / 2 - 34, -h / 2 + 8, 92, 0.7, card.tape);
    c.restore();
  });
  return k.toDataURL("image/png");
}
