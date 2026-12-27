#!/usr/bin/env python3
"""Draws and animates the Run 2027 vision board (canvas art in a headless browser).

    python build.py

Writes out/run-2027.gif, out/run-2027-cover.png, out/run-2027.mp4 (when FFmpeg is
installed) and inspection frames in out/checks/.
Needs: pip install -r requirements.txt, plus Chrome or Edge
(or: python -m playwright install chromium).
"""
import base64, io, shutil, subprocess, sys, tempfile
from pathlib import Path

try:
    import numpy as np
    from PIL import Image
    from playwright.sync_api import sync_playwright
except ImportError as e:
    sys.exit(f"Missing {e.name}. Run: python -m pip install -r requirements.txt")

ROOT = Path(__file__).resolve().parent
SRC, ASSETS, OUT = ROOT / "src", ROOT / "assets", ROOT / "out"
CHECKS = OUT / "checks"
SCRIPTS = ["core.js", "w1.js", "w2.js", "w3.js", "w4.js", "main.js", "cards.js"]
# the GIF holds the grain and the sway still so the file stays small
HOLD_STILL = [("d.data[n + 3] = r() * 22;", "d.data[n + 3] = 0;"),
              (" + Math.sin(t * wf(1.1) + i * 1.7) * 5", ""),
              ("CARD_SWAY = 1;", "CARD_SWAY = 0;")]

DRIVER = r"""
const WORLDS = [world1, world2, world3, world4];
let panels, master, mc, S, PAD;
window.boot = async (scale, pad) => {
  await Promise.all(["400 100px Anton","500 14px Poppins","700 14px Poppins","700 22px Caveat"].map(f=>document.fonts.load(f)));
  LOOP = TIMING.T; S = scale; PAD = pad; await loadCards();
  panels = WORLDS.map((W,i)=>new Panel(i, document.createElement("canvas"), S, false));
  master = document.createElement("canvas"); master.width = Math.round(1440*S); master.height = Math.round(900*S) + 2*PAD; mc = master.getContext("2d");
  return TIMING;
};
window.frame = (t, type) => {
  let e = t - TIMING.LEAD; if (e < 0 || e > TIMING.END) e = null;
  mc.fillStyle = "#060300"; mc.fillRect(0,0,master.width,master.height);
  let x = 0;
  panels.forEach((pn,i)=>{
    const p = e===null ? 1 : clamp((e-TIMING.STARTS[i])/TIMING.DUR[i]);
    let f = 0; if (e!==null && i<3 && e>TIMING.STARTS[3]) f = 0.4*clamp((e-TIMING.STARTS[3])*2)*clamp((TIMING.END-e)/0.35);
    pn.draw(t, p, f);
    mc.drawImage(pn.c.canvas, (x - pn.ov)*S, PAD);
    x += pn.w;
  });
  if (!BARE && !window.NO_CARDS) drawCards(mc, S, PAD, e, t);
  return master.toDataURL(type, 0.95);
};
"""


def page_source(still):
    faces = (SRC / "fonts.css").read_text(encoding="utf-8")
    cards = ",".join(f"{n}:'data:image/jpeg;base64,{base64.b64encode((ASSETS / (n + '.jpg')).read_bytes()).decode()}'"
                     for n in ("page", "linkedin", "comp", "podium"))
    code = f"const CARD_SRC = {{{cards}}};\n" + "\n".join((SRC / f).read_text(encoding="utf-8") for f in SCRIPTS)
    if still:
        for old, new in HOLD_STILL:
            assert old in code, old
            code = code.replace(old, new)
    return f"<!DOCTYPE html><meta charset=utf-8><style>{faces}</style><body><script>{code}\n{DRIVER}</script>"


def launch(p):
    for channel in ("chrome", "msedge", None):
        try:
            return p.chromium.launch(channel=channel) if channel else p.chromium.launch()
        except Exception:
            pass
    sys.exit("No browser found. Run: python -m playwright install chromium")


def open_board(browser, folder, scale, pad, still=False):
    """Loads the board and returns a function that gives the picture at second t."""
    path = folder / "board.html"
    path.write_text(page_source(still), encoding="utf-8")
    page = browser.new_page(viewport={"width": 1560, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(path.as_uri())
    if errors:
        sys.exit(f"Page errors: {errors[:5]}")
    seconds = page.evaluate("([s,p]) => boot(s,p)", [scale, pad])["T"]

    def grab(t, mime="image/png"):
        return base64.b64decode(page.evaluate("([t,m]) => frame(t,m)", [t, mime]).split(",")[1])

    return grab, seconds


def save_gif(frames, path, limit=9.5e6):
    """One shared palette, no dithering. Pixels already close enough on screen are
    stored as see-through, a little more loosely each try, until the file fits."""
    w, h = frames[0].size
    sheet = Image.new("RGB", (w * 2, h * 2 + 600))
    for i, k in enumerate((0, 40, 75, 100)):
        sheet.paste(frames[k], ((i % 2) * w, (i // 2) * h))
    for i, box in enumerate([(80, 585, 108, 615), (762, 374, 826, 396), (130, 346, 182, 362)]):  # small colours worth keeping
        sheet.paste(frames[0].crop(box).resize((800, 600), Image.NEAREST), (i * 800, h * 2))
    pal_img = sheet.quantize(colors=255, method=Image.Quantize.MEDIANCUT)
    pal = (pal_img.getpalette()[:255 * 3] + [0] * 768)[:768]
    lut = np.array(pal, np.uint8).reshape(256, 3)
    dark = int(lut[:255].astype(int).sum(axis=1).argmin())
    indexed = []
    for f in frames:
        idx = np.array(f.quantize(palette=pal_img, dither=Image.Dither.NONE), np.uint8)
        idx[idx == 255] = dark
        indexed.append(idx)
    for slack in (5, 8, 11, 14):
        out, shown = [], None
        for f, idx in zip(frames, indexed):
            new = lut[idx]
            if shown is None:
                kept, shown = idx, new
            else:
                close = np.abs(np.asarray(f, np.int16) - shown).max(axis=2) <= slack
                skip = close | (new == shown).all(axis=2)
                kept = np.where(skip, 255, idx).astype(np.uint8)
                shown = np.where(skip[..., None], shown, new)
            im = Image.frombytes("P", (w, h), kept.tobytes())
            im.putpalette(pal)
            out.append(im)
        out[0].save(path, save_all=True, append_images=out[1:], duration=100, loop=0,
                    optimize=False, disposal=1, transparency=255)
        if path.stat().st_size <= limit:
            break
    return path.stat().st_size / 1e6


def main():
    CHECKS.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        tmp = Path(tmp)
        browser = launch(p)

        grab, _ = open_board(browser, tmp, 2, 0)
        cover = Image.open(io.BytesIO(grab(0.4))).convert("RGB")
        cover.resize((1920, 1200), Image.LANCZOS).save(OUT / "run-2027-cover.png")
        print("cover saved", flush=True)

        grab, seconds = open_board(browser, tmp, 1200 / 1440, 25, still=True)
        frames = [Image.open(io.BytesIO(grab(i / 10))).convert("RGB") for i in range(round(seconds * 10))]
        for i in (0, 35, 76, 106):
            frames[i].save(CHECKS / f"frame-{i / 10:.1f}.png")
        print(f"GIF saved ({save_gif(frames, OUT / 'run-2027.gif'):.1f} MB)", flush=True)

        if shutil.which("ffmpeg"):
            grab, seconds = open_board(browser, tmp, 1200 / 1440, 25)
            proc = subprocess.Popen(
                ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-i", "-",
                 "-vf", "format=yuv420p", "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart",
                 str(OUT / "run-2027.mp4")], stdin=subprocess.PIPE)
            for i in range(round(seconds * 30)):
                proc.stdin.write(grab(i / 30, "image/jpeg"))
            proc.stdin.close()
            if proc.wait():
                sys.exit("FFmpeg failed")
            print("MP4 saved", flush=True)
        browser.close()


if __name__ == "__main__":
    main()
