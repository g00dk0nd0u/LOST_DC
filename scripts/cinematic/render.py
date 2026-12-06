"""Compose and export the actual raster frames of the 74-second opening."""
import argparse
import math
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT/"scripts/music"))
from render import RATE, encode, wav
from sound_design import effect, CUES, stereo, RATE as FX_RATE
from scipy.signal import resample_poly
import wave

W,H = 480,270
FRAME_RATE = 24
LENGTH = 74
FPS = FRAME_RATE
OUT = ROOT/"public/cinema"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
PLATES = {
    key: Image.open(HERE/"plates"/(key+".png")).convert("RGB")
    for key in ("valley","road")
}
FRAMES = Path("/tmp/lost-dc-score/frames")

def limit(t, low=0.0, high=1.0):
    return max(low,min(high,t))

def smooth(t):
    t=limit(t)
    return t*t*(3-2*t)

def dark_plate(img):
    rgb=np.asarray(img).astype(np.float32)
    grey=rgb.mean(axis=2,keepdims=True)
    warm=np.maximum(0,rgb[:,:,0]-rgb[:,:,2]-6)[:,:,None]
    # It is the warm windows and the lit cloud reflections that disappear.
    result=(rgb*.26+grey*.14-warm*.27)*[.72,.88,1.2]+[2,4,8]
    return Image.fromarray(np.uint8(np.clip(result,0,255)))

UNLIT={key:dark_plate(im) for key,im in PLATES.items()}

def view(key, drift, dim=0, angle=0):
    # Integer crop origins preserve the drawing's spatial pixel rhythm.
    image=PLATES[key] if dim <= 0 else UNLIT[key] if dim >= 1 else Image.blend(PLATES[key],UNLIT[key],dim)
    width=round(552-angle*49)
    height=round(width*H/W)
    x=round((576-width)*limit(.5+drift*.43))
    y=round((384-height)*({"valley":.49,"road":.90}[key]))
    return image.crop((x,y,x+width,y+height)).resize((W,H),Image.Resampling.NEAREST)

def rain(im,t,strength,reflections=False):
    # Near drops fall faster than far drops, both independent of camera easing.
    d=ImageDraw.Draw(im,"RGBA")
    for i in range(130):
        speed=(45+(i*31%160))
        y=int((i*59+t*speed) % (H+30))-20
        x=int((i*197+t*speed*.165)%W)
        ln=3+(i*17%10)
        opacity=int(strength*(20+i*11%79))
        d.line((x,y,x+max(1,ln//5),y+ln), fill=(166,189,206,opacity))
        if reflections and i%11==0 and y>=H-42:
            d.line((x,y,x+4,y),fill=(129,173,193,max(5,opacity//2)))
    return im

def haze(im,t,level):
    fog=Image.new("RGBA",(W,H))
    d=ImageDraw.Draw(fog)
    for i in range(7):
        x=round((i*92+t*(3+i*.35))%(W+190)-100)
        y=54+i*6
        d.polygon(((x,y+3),(x+18,y+3),(x+18,y),(x+51,y),
                   (x+51,y+3),(x+81,y+3),(x+81,y+6),(x,y+6)),
                  fill=(152,143,194,int((8+i%3*4)*level)))
    return Image.alpha_composite(im.convert("RGBA"),fog).convert("RGB")

def street(im,t,stopped=False):
    draw=ImageDraw.Draw(im,"RGBA")
    cars=[(-80,224,30,2,"#9db0b5"),(-269,224,29,2,"#596e84"),(554,235,-34,2,"#938892")]
    for start,y,speed,scale,color in cars:
        traveled = min(t,9.05) if stopped else t
        x=round(start+speed*traveled)
        direction=1 if speed>0 else -1
        if x < -56 or x > W+54:
            continue
        for depth, glow in enumerate((29,16,7)):
            draw.polygon([(x+direction*17,y+2),(x+direction*(39+depth*5),y+3+depth*2),
                          (x+direction*(44+depth*7),y+5+depth*3),(x+direction*17,y+4)],
                         fill=(236,200,139,glow if not stopped else glow//2))
        if stopped:
            color = "#444758" if speed > 0 else "#4b4655"
        draw.rectangle((x-14,y-3,x+14,y+5),fill="#242b3d" if stopped else "#283446")
        draw.polygon([(x-12,y-4),(x-5,y-10),(x+5,y-10),(x+11,y-5),(x+17,y-2),(x+17,y+2),
                      (x-17,y+2),(x-17,y-1)], fill=color)
        draw.polygon([(x-8,y-5),(x-4,y-9),(x+4,y-9),(x+8,y-5)],fill="#445a71")
        draw.line((x-13,y-2,x+14,y-2),fill="#494f61" if stopped else "#b3bbac")
        for wheel in (-9,10):
            draw.rectangle((x+wheel-2,y+2,x+wheel+2,y+6),fill="#222734")
            draw.point((x+wheel,y+3),fill="#68747e")
        draw.line((x+direction*13,y,x+direction*17,y), fill="#ffe19e" if not stopped else "#61526b", width=2)
        draw.point((x-direction*16,y+1),fill="#71525b" if stopped else "#df7464")
        for i in range(5):
            flash=(int(t*19)+i)%5
            draw.line((x+direction*(12-i),y+8+i*2,x+direction*(19+flash),y+8+i*2),fill=(199,169,112,10-i*2 if stopped else 38-i*6))
    return im

def room_capture(t):
    path = FRAMES/(f"{round(t*FPS):04d}.png")
    with Image.open(path) as image:
        return image.convert("RGB")

def title(im,t):
    d=ImageDraw.Draw(im,"RGBA")
    d.rectangle((0,0,W,H),fill=(8,14,33,104))
    alpha=round(255*smooth((t-.3)/2.15))
    y=107+round(9*(1-smooth(t/1.8)))
    main=ImageFont.truetype(MONO,48)
    sub=ImageFont.truetype(SANS,18)
    d.text((W//2+2,y+3),"LOST_DC",font=main,anchor="mm",fill=(13,14,34,alpha))
    d.text((W//2,y),"LOST_DC",font=main,anchor="mm",fill=(254,219,160,alpha))
    d.line((139,y+32,341,y+32),fill=(219,162,108,alpha//2))
    d.text((W//2,y+51),"Seven Days in Kyushu",font=sub,anchor="mm",fill=(232,223,214,alpha))

def frame(t):
    if t < 12:
        u=t/12
        im=haze(view("valley",u-.5,angle=.24*u),t,1.65)
        rain(im,t,.65)
    elif t < 25.5:
        u=(t-12)/13.5
        im=haze(view("road",u-.5,angle=.28*u),t,.95)
        street(im,t-12)
        rain(im,t,1.08,True)
    elif t < 41.45:
        im=room_capture(t)
    elif t < 45.0:
        dim=smooth((t-41.45)*6)
        im=haze(view("valley",.4-(t-41.45)*.09,dim,angle=.19),t,1.4)
        rain(im,t,.94)
        if t < 41.58:
            im=Image.blend(im,Image.new("RGB",(W,H),"#9a8588"),max(0,.21-(t-41.45)))
    elif t < 48.7:
        im=haze(view("road",.03,1,angle=.14),t,.9)
        street(im,9.6,True)
        rain(im,t,1.13,True)
    elif t < 62.8:
        im=room_capture(t)
    else:
        u=(t-62.8)/11.2
        im=haze(view("valley",.24-u*.36,.99,angle=.29*u),t,1.3)
        rain(im,t,.70)
        title(im,t-62.8)
    edge=smooth(t/.72)*smooth((LENGTH-t)/.8)
    return im if edge>=.999 else Image.blend(Image.new("RGB",(W,H),"#0d1427"),im,edge)

def load_wave(path):
    with wave.open(str(path),"rb") as f:
        channels,_,rate,count,_,_=f.getparams()
        samples=np.frombuffer(f.readframes(count),"<i2").astype(np.float32).reshape(-1,channels)/32768
    if rate != RATE:
        divisor=math.gcd(rate,RATE)
        samples=resample_poly(samples,RATE//divisor,rate//divisor,axis=0)
    return samples

def mix(work):
    score=np.zeros((LENGTH*RATE,2),dtype=np.float32)
    fx=np.zeros_like(score)
    def add(target, clip, at, duration, gain, fade_in, fade_out, offset=0):
        clip=clip[round(offset*RATE):round((offset+duration)*RATE)].copy()
        start=round(at*RATE)
        clip=clip[:len(target)-start]
        envelope=np.ones(len(clip),dtype=np.float32)*gain
        for ramp,start_at,direction in ((fade_in,0,1),(fade_out,len(clip),-1)):
            count=min(len(clip),round(ramp*RATE))
            if count:
                start_at -= count if direction<0 else 0
                envelope[start_at:start_at+count] *= np.linspace(0,1,count)[::direction]
        target[start:start+len(clip)]+=clip*envelope[:,None]
    for name,at,length,gain,ins,outs,offset in [
        ("rain",.3,25.9,.82,1.2,1.0,0),
        ("shift",25.4,16.06,.96,.5,.04,0),
        ("blackout",41.45,1.4,.81,0,.57,0),
        ("light",52.15,10.6,.61,2.1,.55,0),
        ("title",62.72,11.27,.98,.18,.68,0)]:
        add(score,load_wave(work/(name+".wav")),at,length,gain,ins,outs,offset)
    for name,at,length,gain,ins,outs in (("rain-field",0,25.5,.72,.38,.3),
        ("rain-roof",25,13,.31,.6,.33),("machine",33.8,7.65,.60,.36,.045),
        ("rain-field",41.45,10.9,.71,.14,.5),("rain-roof",51,22.99,.31,.88,.85)):
        loop=load_wave(work/(name+".wav"))
        add(fx,np.tile(loop,(math.ceil(length/8),1)),at,length,gain,ins,outs)
    for name,at,gain in [
        ("thunder",5.3,.20),("wet-step",16,.14),("thunder",21.3,.12),
        ("door",26.4,.57),("walk",28.6,.32),("walk",29.13,.25),
        ("vending",31.65,.29),("walk",36.3,.28),("walk",37,.28),
        ("power-cut",41.45,.77),("radio",45.05,.37),("alarm",52.03,.32),
        ("walk",54,.38),("walk",54.67,.31),("walk",55.28,.29),
    ]:
        shot=effect(name,CUES[name])
        shot[-240:] *= np.linspace(1,0,240)
        sample=resample_poly(stereo(shot),441,320,axis=0)
        add(fx,sample,at,CUES[name],gain,.006,.012)
    for name,sample in (("opening-music",score),("opening-effects",fx)):
        part=work/(name+".wav")
        wav(part,sample)
        encode(part,ROOT/"public/audio"/(name+".m4a"),"96k")
    wav(work/"opening-final.wav",np.clip(score+fx,-.96,.96))

def render_frames():
    OUT.mkdir(exist_ok=True,parents=True)
    for i, t in enumerate((7,19,30,38,46,57,68,26.8),1):
        frame(t).resize((960,540),Image.Resampling.NEAREST).save(OUT.parents[1]/"docs/m21"/f"scene-{i}.png",optimize=True)
    haze(view("valley",.15,.73,angle=.1),4,1.25).save(OUT/"poster.png",optimize=True)
    proc=subprocess.Popen(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo",
        "-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=960:540:flags=neighbor,format=yuv420p",
        "-an","-c:v","libx264","-preset","fast","-threads","4","-crf","20","-movflags","+faststart",str(OUT/"opening.mp4")],stdin=subprocess.PIPE)
    for number in range(FPS*LENGTH):
        proc.stdin.write(frame(number/FPS).tobytes())
    proc.stdin.close()
    if proc.wait():
        raise SystemExit("Opening video encode failed.")

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work",type=Path,default=Path("/tmp/lost-dc-score"))
    parser.add_argument("--audio-only",action="store_true")
    args=parser.parse_args()
    FRAMES=args.work/"frames"
    if not args.audio_only:
        render_frames()
    mix(args.work)
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(OUT/"opening.mp4"),
                    "-i",str(args.work/"opening-final.wav"),"-c:v","copy","-c:a","aac","-b:a","144k",
                    "-movflags","+faststart",str(ROOT/"docs/m21/opening-with-sound.mp4")],check=True)
