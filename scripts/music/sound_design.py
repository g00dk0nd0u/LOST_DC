"""Build the original environmental stems and an AAC effects sprite."""
from pathlib import Path
import numpy as np
from scipy import signal
from render import AUDIO, encode, wav

RATE = 32000
rng = np.random.default_rng(1296)

def clock(seconds):
    return np.arange(round(RATE*seconds))/RATE

def noise(t, low, high):
    raw = rng.normal(0,1,len(t))
    flt = signal.butter(2, (low, high), "bandpass", fs=RATE, output="sos")
    return signal.sosfilt(flt, raw)

def chirp(t, freq, rate=0, harmonics=(1,)):
    phase = 2*np.pi*(freq*t + rate*t*t/2)
    return sum(a*np.sin((i+1)*phase) for i,a in enumerate(harmonics))

def struck(t, freq, decay, gain=1):
    return gain*chirp(t,freq,0,(1,.35,.18,.08))*np.exp(-t*decay)*np.minimum(1,t*200)

def stereo(x, side=.16):
    offset = 211
    reflections = np.r_[np.zeros(offset),x[:-offset]]
    return np.column_stack((x+side*reflections,x-side*reflections))

def bell(t, notes, delta=.09):
    out = np.zeros(len(t))
    for i, hz in enumerate(notes):
        at = round(RATE*i*delta)
        s = t[:len(t)-at]
        out[at:] += struck(s,hz,8,.25) + struck(s,hz*2.81,13,.062)
    return out

def effect(name, duration):
    t = clock(duration)
    if name in ("walk","wet-step","run"):
        smear = noise(t,100,2900)*np.exp(-t*22)
        impact = chirp(t,122,-310,(1,.2))*np.exp(-t*31)
        puddle = noise(t,1000,6200)*np.exp(-np.abs(t-.055)*29)
        return .24*smear+.27*impact+(.28*puddle if name=="wet-step" else 0)
    if name == "door":
        return .55*struck(t,92,9) + noise(t,140,2600)*np.exp(-abs(t-.13)*30)*.33 + bell(t,[280,155],.13)*.46
    if name == "bark":
        dog = np.zeros(len(t))
        for when,start in ((0,210),(.24,178)):
            at = round(when*RATE)
            x = t[:len(t)-at]
            dog[at:] += (chirp(x,start,-265,(1,.3,.34,.22,.09))*.32+noise(x,730,2400)*.23)*np.minimum(1,x*260)*np.exp(-x*18)
        return dog
    if name == "thunder":
        return (noise(t,24,170)*.59 + noise(t,185,470)*.13) * np.minimum(1,t*13) * np.exp(-t*1.25)
    if name == "radio":
        return (.30*noise(t,450,4200)+.06*chirp(t,890,-370))*np.clip(1.7*np.sin(t*74)-.1,0,1)*np.exp(-t*3)
    if name == "vending":
        return noise(t,210,2100)*np.exp(-t*5)*.17 + bell(t,[140,245,113],.14)
    if name == "power-cut":
        return (.43*chirp(t,110,-122,(1,.3,.1)) + .57*noise(t,60,1600))*np.exp(-t*7)*np.minimum(1,t*170)
    notes = {
        "notice": [586,520], "discover": [330,470,660,920],
        "escape": [392,523,659,698,784], "lost": [488,366],
        "tag": [185,142,92], "item": [520,680,840],
        "dialogue": [685], "recover": [350,520,655,780,875],
        "link": [410,530,660,822], "handheld": [1053,1323,585],
        "pulse": [165,416,291], "alarm": [311,415,311],
    }
    return bell(t,notes[name],.09 if name != "alarm" else .19)

CUES = {
    "wet-step":.24,"walk":.24,"run":.24,"door":.47,
    "notice":.33,"discover":.58,"bark":.60,"escape":.72,
    "lost":.44,"tag":.49,"item":.51,"dialogue":.20,"recover":.84,
    "link":.69,"radio":.65,"vending":.66,"handheld":.49,
    "pulse":.63,"alarm":.77,"thunder":2.4,"power-cut":.68,
}
AMBIENCE = ("rain-field","rain-roof","machine")
def atmosphere(name, seconds):
    t=clock(seconds)
    if name == "machine":
        bed= .19*chirp(t,58,0,(1,.14,.065))*(.8+.2*np.cos(t*np.pi*2/seconds))
        bed += .074*chirp(t,116)+(noise(t,160,2200)*.12)
    else:
        bed = .15*noise(t,230,3100)+.20*noise(t,75,670)
        for at in rng.uniform(.05,seconds-.05, 125 if name=="rain-field" else 154):
            s = int(at*RATE)
            u = t[:min(round(.05*RATE),len(t)-s)]
            bed[s:s+len(u)] += rng.uniform(.018,.10)*noise(u,550,3600)*np.exp(-u*129)
        if name == "rain-roof":
            bed=.65*bed+.21*noise(t,80,330)
    out=stereo(bed)
    count=round(RATE*.08)
    # Fade across a seam so looping does not click.
    out[:count] *= np.linspace(0,1,count)[:,None]
    out[-count:] *= np.linspace(1,0,count)[:,None]
    return out

def sound_assets(work):
    durations=[]
    sprites=[]
    pos=0
    for name, length in CUES.items():
        mono=effect(name,length)
        mono[:64] *= np.linspace(0,1,64)
        mono[-240:] *= np.linspace(1,0,240)
        samples=stereo(mono)
        durations.append((name,round(pos/RATE,4),length))
        silence=np.zeros((round(RATE*.08),2))
        sprites += [samples,silence]
        pos += len(samples)+len(silence)
    wav(work/"effects.wav",np.concatenate(sprites),RATE)
    encode(work/"effects.wav",AUDIO/"effects.m4a","76k",RATE)
    for name in AMBIENCE:
        wav(work/(name+".wav"), atmosphere(name,8),RATE)
        encode(work/(name+".wav"),AUDIO/(name+".m4a"),"64k",RATE)
    table = "\n".join(f'  "{name}": [{start}, {length}],' for name,start,length in durations)
    print("export const effects = {\n"+table+"\n} as const;")

if __name__ == "__main__":
    work=Path("/tmp/lost-dc-score")
    work.mkdir(exist_ok=True)
    AUDIO.mkdir(parents=True,exist_ok=True)
    sound_assets(work)
