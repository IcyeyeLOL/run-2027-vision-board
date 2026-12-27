from pathlib import Path
import math
import shutil
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out"
OUT.mkdir(exist_ok=True)
R = Image.Resampling.LANCZOS
STARTS = (1.9, 4.0, 6.1, 8.2)
POPS = (3.0, 5.1, 7.2, 9.95)
W, H = 1200, 800

def clamp(x):
    return max(0., min(1., x))

def smooth(x):
    x = clamp(x)
    return x*x*(3-2*x)

def lerp(a, b, t):
    return a+(b-a)*t

art = Image.open(ROOT/"art.png").convert("RGB")
cards = [Image.open(ROOT/"assets"/f"card{i}.png").convert("RGBA") for i in range(1,5)]
caps = [Image.open(ROOT/"assets"/f"caption{i}.png").convert("RGBA") for i in range(1,5)]

# Locate the white paper seams in the supplied art, following each edge row by row.
a = np.asarray(art).astype(np.int16)
white = (a.min(2)>205) & ((a.max(2)-a.min(2))<50)
seams = []
for lo, hi, guess in [(340,390,367),(695,745,723),(1050,1100,1075)]:
    path = []
    previous = guess
    for y in range(art.height):
        xs = np.flatnonzero(white[y,lo:hi])+lo
        if len(xs):
            runs = np.split(xs, np.where(np.diff(xs)>1)[0]+1)
            candidates = [float(g.mean()) for g in runs if len(g)>=2]
            if candidates:
                previous = min(candidates, key=lambda x: abs(x-previous))
        path.append(previous)
    seams.append(np.array(path))

def bounds(width, height):
    ys = np.minimum((np.arange(height)*art.height/height).astype(int), art.height-1)
    return [np.zeros(height)] + [s[ys]*width/art.width for s in seams] + [np.full(height,width)]

def panel_data(width, height):
    edges = bounds(width,height)
    xx = np.arange(width)[None,:]
    masks = []
    for i in range(4):
        masks.append(((xx>=edges[i][:,None]) & (xx<edges[i+1][:,None])).astype(np.float32))
    centers = [float((edges[i].mean()+edges[i+1].mean())/2) for i in range(4)]
    widths = [float((edges[i+1]-edges[i]).mean()) for i in range(4)]
    return masks, centers, widths

def place(base, source, cx, cy, maxw, maxh, angle=0, brightness=1, opacity=1, shadow=True):
    if opacity <= 0:
        return
    scale = min(maxw/source.width, maxh/source.height)
    size = (max(1,round(source.width*scale)), max(1,round(source.height*scale)))
    tile = source.resize(size,R)
    if brightness != 1:
        rgb = ImageEnhance.Brightness(tile.convert("RGB")).enhance(brightness)
        rgb.putalpha(tile.getchannel("A"))
        tile = rgb
    if opacity < 1:
        tile.putalpha(tile.getchannel("A").point(lambda v: round(v*opacity)))
    if angle:
        tile = tile.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    x,y = round(cx-tile.width/2), round(cy-tile.height/2)
    if shadow:
        pad = 18
        sh = Image.new("RGBA",(tile.width+2*pad,tile.height+2*pad))
        ink = Image.new("RGBA",tile.size,(9,6,14,0))
        ink.putalpha(tile.getchannel("A").point(lambda v: round(v*.55)))
        sh.alpha_composite(ink,(pad,pad+4))
        sh = sh.filter(ImageFilter.GaussianBlur(7))
        base.alpha_composite(sh,(x-pad,y-pad))
    base.alpha_composite(tile,(x,y))

def photo(base, i, centers, widths, t, initial=False):
    width,height = base.size
    unit = width/1200
    if initial:
        opacity, big = 1., 0.
    elif t < 1.8:
        opacity, big = 1-smooth((t-1.4)/.4), 0.
    elif t < POPS[i]:
        return
    else:
        age = t-POPS[i]
        # A damped overshoot gives the entrance a short bounce.
        if age < .32:
            u = clamp(age/.32)
            big = 1-(1-u)**2 * math.cos(2.1*u*math.pi)
            big = max(0.,min(1.08,big))
        elif age < 1.42:
            big = 1.
        else:
            big = 1-smooth((age-1.42)/.42)
        opacity = smooth(age/.10)
    cx = lerp(centers[i], width/2, big)
    cy = lerp(height*.30, height*.50, big)
    ww = lerp(widths[i]*.79, width*.40, big)
    hh = lerp(height*.115, height*.44, big)
    angle = lerp((2.5,-2.5,2,-3)[i], 0, big)
    place(base,cards[i],cx,cy,ww,hh,angle,opacity=opacity)

rng = np.random.default_rng(2027)
particles = [[tuple(rng.random(6)) for _ in range(70)] for _ in range(4)]
colors = [(255,194,54),(255,112,36),(255,234,170),(255,70,82),(82,211,255)]

def effects(size, i, t, cx, pw, strength):
    w,h = size
    layer = Image.new("RGBA",size)
    d = ImageDraw.Draw(layer)
    left = cx-pw/2
    for j,(u,v,z,q,r,s) in enumerate(particles[i]):
        col = colors[j%len(colors)]
        alpha = round((100+130*s)*strength)
        color = (*col,alpha)
        phase = t-STARTS[i]
        if i == 0:
            x = left+pw*(.05+.9*u)+math.sin(phase*2+q*9)*9
            y = h*(.78-((v+phase*(.12+.10*z))%.52))
            rad = 1+2*r
            d.line((x,y,x-2,y+5+5*r),fill=color,width=1)
            d.ellipse((x-rad,y-rad,x+rad,y+rad),fill=color)
        elif i == 1:
            x = left+pw*((u+phase*(.10+.12*z))%1)
            y = h*(.28+.48*v)+math.sin(phase*3+q*8)*10
            d.line((x,y,x+5+9*r,y+3*math.sin(q*9)),fill=color,width=2)
        elif i == 2:
            cycle = (phase*.55+z*.35)%1
            if cycle > .76:
                continue
            x0 = left+pw*(.22+.56*u)
            y0 = h*(.29+.30*v)
            theta = q*2*math.pi
            radius = (8+32*r)*math.sin(cycle/.76*math.pi)
            x,y = x0+math.cos(theta)*radius,y0+math.sin(theta)*radius
            d.line((x,y,x-math.cos(theta)*5,y-math.sin(theta)*5),fill=color,width=2)
        else:
            x = left+pw*((u+.08*math.sin(phase*2+q*8))%1)
            y = h*(.25+((v+phase*(.10+.12*z))%.53))
            d.polygon([(x,y),(x+4+3*r,y-2),(x+6+3*r,y+3),(x+2,y+5)],fill=color)
    if i == 3:
        flash = max(0,1-abs(((t*1.7)%1)-.12)/.07)*strength
        for x,y in [(left+pw*.17,h*.49),(left+pw*.83,h*.56)]:
            if flash:
                col = (255,245,210,round(220*flash))
                d.line((x-13,y,x+13,y),fill=col,width=2)
                d.line((x,y-13,x,y+13),fill=col,width=2)
                d.ellipse((x-3,y-3,x+3,y+3),fill=col)
    return layer

class Board:
    def __init__(self,size):
        self.size=size
        w,h=size
        self.art=art.resize(size,R)
        self.rgb=np.asarray(self.art).astype(np.float32)
        self.masks,self.centers,self.widths=panel_data(w,h)
        # Keep the actual white paper fibers bright as the scenes dim.
        sample=np.asarray(self.art).astype(np.int16)
        paper=(sample.min(2)>205)&((sample.max(2)-sample.min(2))<50)
        near=np.zeros((h,w),dtype=bool)
        for edge in bounds(w,h)[1:-1]:
            near |= abs(np.arange(w)[None,:]-edge[:,None])<8*w/1536
        self.paper=paper & near

    def frame(self,t,cover=False):
        w,h=self.size
        if cover or t<1.4:
            levels=[1.]*4
        else:
            down=smooth((t-1.4)/.4)
            levels=[(1-.64*down)+.64*smooth((t-s)/.35) for s in STARTS]
        if all(v==1 for v in levels):
            base=self.art.convert("RGBA")
        else:
            light=np.zeros((h,w),np.float32)
            for mask,level in zip(self.masks,levels):
                light+=mask*level
            light[self.paper]=1
            pixels=np.clip(self.rgb*light[:,:,None],0,255).astype(np.uint8)
            base=Image.fromarray(pixels).convert("RGBA")
        if not cover and t>=1.9:
            end=smooth((12.9-t)/.5)
            for i in range(4):
                strength=smooth((t-STARTS[i])/.35)*end
                if strength:
                    layer=effects(self.size,i,t,self.centers[i],self.widths[i],strength)
                    alpha=np.asarray(layer.getchannel("A")).astype(np.float32)*self.masks[i]
                    layer.putalpha(Image.fromarray(alpha.astype(np.uint8)))
                    base.alpha_composite(layer)
        for i in range(4):
            level=levels[i]
            cap=caps[i]
            cw=self.widths[i]*.90
            ch=min(h*.23,cw*cap.height/cap.width)
            place(base,cap,self.centers[i],h*.975-ch/2,cw,ch,
                  brightness=level,shadow=False)
        for i in range(4):
            if cover:
                place(base,cards[i],self.centers[i],h*.30,self.widths[i]*.79,h*.115,
                      (2.5,-2.5,2,-3)[i])
            else:
                photo(base,i,self.centers,self.widths,t)
        return base.convert("RGB")

def main():
    cover=Board((1536,1024)).frame(0,cover=True)
    cover.save(OUT/"run-2027-cover.png")
    board=Board((W,H))
    ffmpeg=shutil.which("ffmpeg")
    proc=None
    if ffmpeg:
        proc=subprocess.Popen([ffmpeg,"-y","-loglevel","error","-f","rawvideo",
            "-pix_fmt","rgb24","-s",f"{W}x{H}","-r","10","-i","-",
            "-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",
            "-movflags","+faststart",str(OUT/"run-2027.mp4")],stdin=subprocess.PIPE)
    frames=[]
    samples=[]
    checks={0,35,76,106}
    checkdir=OUT/"checks"
    checkdir.mkdir(exist_ok=True)
    for n in range(130):
        im=board.frame(n/10)
        if n in checks:
            im.save(checkdir/f"frame-{n/10:.1f}.png")
        if proc:
            proc.stdin.write(im.tobytes())
        frames.append(im)
        if n in (0,18,23,35,48,56,68,76,86,94,106,117):
            samples.append(im.resize((300,200),R))
        if n%20==0:
            print(f"Rendered {n+1}/130",flush=True)
    if proc:
        proc.stdin.close()
        if proc.wait()!=0:
            raise RuntimeError("ffmpeg failed")
    # Train one palette on lit and dim frames, with one index reserved for transparency.
    atlas=Image.new("RGB",(1200,600))
    for k,im in enumerate(samples):
        atlas.paste(im,((k%4)*300,(k//4)*200))
    for count in (240,192,160,128,96,80,64):
        palette=atlas.quantize(colors=count,method=Image.Quantize.MEDIANCUT,
                               dither=Image.Dither.NONE)
        pal=palette.getpalette()
        pal=(pal+[0]*768)[:768]
        pal[765:768]=[0,0,0]
        p=Image.new("P",(1,1))
        p.putpalette(pal)
        encoded=[]
        previous=None
        for im in frames:
            q=im.quantize(palette=p,dither=Image.Dither.NONE)
            ix=np.asarray(q).copy()
            # Quantizers may select the reserved index for black.
            ix[ix==255]=0
            if previous is not None:
                delta=ix.copy()
                delta[ix==previous]=255
            else:
                delta=ix
            f=Image.fromarray(delta,"P")
            f.putpalette(pal)
            encoded.append(f)
            previous=ix
        target=OUT/"run-2027.gif"
        encoded[0].save(target,save_all=True,append_images=encoded[1:],
                        duration=100,loop=0,transparency=255,disposal=1,
                        optimize=False)
        print(f"{count} colors: {target.stat().st_size} bytes",flush=True)
        if target.stat().st_size < 9_500_000:
            break
    if target.stat().st_size >= 9_500_000:
        raise RuntimeError("GIF exceeds size limit")

if __name__=="__main__":
    main()
