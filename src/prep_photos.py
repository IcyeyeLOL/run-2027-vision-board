"""Cut the four real photos into card images (needs opencv-python; the original photos are not in the repo).
    python src/prep_photos.py PHOTO_FOLDER assets"""
import io, sys
from pathlib import Path
from PIL import Image, ImageCms, ImageDraw, ImageOps

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)

def load(name):
    im = Image.open(SRC / name); icc = im.info.get("icc_profile")
    im = ImageOps.exif_transpose(im).convert("RGB")
    if icc:   # iPhone screenshots are Display P3
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
    return im

def save(im, name):
    im.save(OUT / f"{name}.jpg", quality=92); print(name, im.size, f"ratio {im.width / im.height:.2f}")

# 1. Instagram page: four posts from his grid
ig = load("photo1-instagram.jpg")
def clean_handle(im, box):
    """Lift the big white @ajani_automation overlay where it spills into a tile."""
    import cv2, numpy as np
    arr = np.array(im); x0, y0, x1, y1 = box; roi = arr[y0:y1, x0:x1]
    m = cv2.dilate((roi.min(axis=2) > 200).astype(np.uint8) * 255, np.ones((7, 7), np.uint8))
    full = np.zeros(arr.shape[:2], np.uint8); full[y0:y1, x0:x1] = m
    return Image.fromarray(cv2.inpaint(arr, full, 6, cv2.INPAINT_TELEA))
def padded(tile, ratio=0.8):
    h = round(tile.width / ratio); out = Image.new("RGB", (tile.width, h), tile.getpixel((tile.width // 2, tile.height - 3)))
    out.paste(tile, (0, 0)); return out
nov = clean_handle(ig, (296, 1036, 392, 1130)).crop((0, 953, 388, 1440))    # "November income"
system = ig.crop((442, 480, 712, 818))                                       # lead -> reply -> booked -> onboarded
scale = padded(ig.crop((783, 0, 1170, 428)))                                 # "$10K / month"
dev = ig.crop((414, 0, 757, 428))                                            # "$70/hr developer"
TW, TH, GAP = 300, 375, 7
sheet = Image.new("RGB", (TW * 4 + GAP * 3, TH), (255, 255, 255))
for n, tile in enumerate((nov, system, scale, dev)):
    sheet.paste(ImageOps.fit(tile, (TW, TH), Image.LANCZOS), (n * (TW + GAP), 0))
save(sheet, "page")

# 2. LinkedIn header: banner, photo, name. Edit pencils and the badge are removed.
li = load("photo2-linkedin.png")
ImageDraw.Draw(li).rectangle((906, 328, 1000, 420), fill=li.getpixel((880, 372)))
save(li.crop((0, 0, 1008, 572)), "linkedin")

# 3. Coding room: full width so everyone who was there stays in
save(load("photo3-comp-day.png").crop((0, 140, 1170, 752)), "comp")

# 4. Podium: all three, half-cut banner text trimmed off
save(load("photo4-podium.png").crop((165, 92, 1050, 613)), "podium")
