"""Render the authored score via FluidSynth and encode stereo AAC with FFmpeg."""
import argparse
import ctypes as ct
from ctypes.util import find_library
import hashlib
import math
from pathlib import Path
import random
import re
import struct
import subprocess
import wave

import numpy as np

from compositions import PIECES

RATE = 44100
ROOT = Path(__file__).resolve().parents[2]
AUDIO = ROOT / "public/audio"
NOTE = dict(zip("C D E F G A B".split(), (0, 2, 4, 5, 7, 9, 11)))
CHORD = {
    "": (0, 4, 7), "m": (0, 3, 7), "maj7": (0, 4, 7, 11), "m7": (0, 3, 7, 10),
    "m9": (0, 3, 7, 10, 14), "9": (0, 4, 7, 10, 14),
    "7": (0, 4, 7, 10), "6": (0, 4, 7, 9), "m6": (0, 3, 7, 9),
    "m7b5": (0, 3, 6, 10), "sus": (0, 5, 7, 10), "add9": (0, 4, 7, 14),
}
RHYTHM = {
    # Positions within a bar and General MIDI drum pitches.
    "ballad": ((0,36),(2.5,42),(4,37),(6,42)),
    "rain": ((1.5,42),(4,37),(6.5,42)),
    "shuffle": ((0,36),(1.33,42),(2,38),(3.33,42),(4,36),(5.33,42),(6,38),(7.33,42)),
    "walk": ((0,36),(1,42),(2,37),(3.5,42),(4.5,36),(6,37),(7,42)),
    "sneak": ((0,36),(1.5,42),(3,37),(4.5,36),(6,42),(7.5,39)),
    "pursuit": ((0,36),(1,42),(2,38),(3,42),(3.5,36),(4,36),(5,42),(6,38),(7,46)),
    "street": ((0,36),(1.5,70),(3,64),(4,36),(5,70),(6,63),(7,70)),
    "cavern": ((0,43),(5,54)),
    "memory": ((2,42),(6,37)),
    "signal": ((1,56),(4,37),(6.5,54)),
    "array": ((.5,54),(2.5,62),(3.5,42),(5.5,64),(7,54)),
    "finale": ((0,36),(3,42),(4,37),(6.5,42)),
    "impact": ((0,49),(2,41),(4,43)),
}

def pitch(name):
    match = re.fullmatch(r"([A-Ga-g])([#b]?)(\d?)", name)
    letter, accidental, octave = match.groups()
    return NOTE[letter.upper()] + {"": 0, "#": 1, "b": -1}[accidental] + (
        (int(octave) + 1) * 12 if octave else 0
    )

def parse_chord(symbol):
    match = re.fullmatch(r"([A-G][b#]?)([^/]*)(?:/([A-G][b#]?))?", symbol)
    root, quality, bass = match.groups()
    low = 36 + pitch(bass or root) % 12
    if low > 43:
        low -= 12
    return low, [48 + pitch(root) % 12 + i for i in CHORD[quality]]

def arrangement(piece):
    events = []
    rng = random.Random(piece.slug)
    feel = piece.feel
    def note(pos, channel, midi, vel, dur):
        start = max(0, pos + (0 if pos == 0 else rng.uniform(-.024, .024)))
        vel = int(max(12, min(116, vel + rng.uniform(-3, 3))))
        events.extend(((start, channel, midi, vel), (start + dur, channel, midi, 0)))
    for section_index, section in enumerate(piece.form):
        phrase_index = "ABC".index(section.upper())
        chorus = section.isupper()
        phase = section_index / max(1, len(piece.form) - 1)
        bars = piece.harmony[phrase_index].split()
        phrases = piece.melody[phrase_index].split("|")
        assert len(bars) == len(phrases) == 4, piece.slug
        for bar, (chord, melody) in enumerate(zip(bars, phrases)):
            pos = section_index * 32 + bar * 8
            bass, tones = parse_chord(chord)
            solo = 0 if chorus else 1
            sparse = not chorus or feel in ("rain", "cavern", "memory", "finale")
            beat = 0
            for token in melody.split():
                name, _, amount = token.partition(":")
                span = float(amount or 1)
                if name != "r":
                    swing = 0.27 if feel == "shuffle" and beat % 2 else 0
                    velocity = 70 + 8 * chorus + 8 * phase + (4 if beat % 2 == 0 else 0)
                    note(pos + beat + swing, solo, pitch(name), velocity, span * (.47 if feel in ("shuffle","pursuit","sneak") else .88))
                beat += span
            assert beat <= 8, (piece.slug, melody, beat)

            if feel in ("shuffle", "pursuit", "sneak"):
                bassline = ((0,bass,1.35),(1.66,bass+12,.64),(2.5,bass+7,1.05),(4,bass,1.1),
                            (5.5,bass+CHORD["m7"][1],.65),(6.25,bass+7,.55),(7,bass+10,.7))
            elif feel in ("walk", "street", "signal"):
                bassline = ((0,bass,2.75),(3.5,bass+7,1.65),(6,bass+12,1.45))
            else:
                bassline = ((0,bass,5.6),(6,bass+7,1.65))
            for time, midi, length in bassline:
                if not sparse or time in (0, 4, 6):
                    note(pos+time, 3, midi, 65 + 7*(feel == "pursuit"), length)

            # Voices stay clear of the melody. Octave changes, rests and tone
            # changes belong to the form, instead of per-note random patches.
            if not sparse:
                hits = (1.5, 4.5, 6.5) if feel in ("shuffle","pursuit","sneak") else (0, 3, 5.5)
                for j, time in enumerate(hits):
                    for k, tone in enumerate(tones[1:]):
                        note(pos+time+.04*k, 1, tone+12, 49 + 4*j, .7 if feel == "pursuit" else 1.3)
            else:
                for k, tone in enumerate(tones):
                    note(pos+.17*k, 2, tone+12, 39 + 11*phase, 6.7-.16*k)
                if bar % 2 or section_index > 2:
                    note(pos+4.5, 0 if solo else 1, tones[-1]+12, 48, 2.75)
            if feel in ("array","signal"):
                for j, time in enumerate((.5,3.5,6.25)):
                    note(pos+time, 2, tones[(j+bar)%len(tones)]+24, 43+j*6, 1.5)

            for time, drum in RHYTHM[feel]:
                if sparse and section_index == 0 and time not in (0, 4, 6.5):
                    continue
                level = 57 if sparse else (77 if feel == "pursuit" else 66)
                note(pos+time, 9, drum, level - (9 if drum == 42 else 0), .36)
            if not sparse and bar == 3 and section_index in (1,3,5,7):
                for j, drum in enumerate((45,47,50)):
                    note(pos+6+j*.60, 9, drum, 63+j*4, .36)
    return sorted(events)

class Fluid:
    def __init__(self, font):
        libname = find_library("fluidsynth")
        if not libname:
            raise SystemExit("Install libfluidsynth before rendering.")
        self.lib = ct.CDLL(libname)
        def bind(name, args, result=ct.c_int):
            method = getattr(self.lib, name)
            method.argtypes, method.restype = args, result
            return method
        ptr, integer, string = ct.c_void_p, ct.c_int, ct.c_char_p
        settings = bind("new_fluid_settings", [], ptr)()
        self.settings = settings
        setnum = bind("fluid_settings_setnum", [ptr,string,ct.c_double])
        setnum(settings,b"synth.sample-rate",RATE)
        setnum(settings,b"synth.gain",.83)
        setnum(settings,b"synth.reverb.level",.20)
        setnum(settings,b"synth.reverb.room-size",.34)
        self.synth = bind("new_fluid_synth", [ptr], ptr)(settings)
        self.font = bind("fluid_synth_sfload", [ptr,string,integer])(self.synth,str(font).encode(),1)
        if self.font < 0:
            raise SystemExit("FluidSynth could not load the SoundFont.")
        self.select = bind("fluid_synth_program_select",[ptr,integer,integer,integer,integer])
        self.cc = bind("fluid_synth_cc",[ptr,integer,integer,integer])
        self.on = bind("fluid_synth_noteon",[ptr,integer,integer,integer])
        self.off = bind("fluid_synth_noteoff",[ptr,integer,integer])
        self.write = bind("fluid_synth_write_float",[ptr,integer,ptr,integer,integer,ptr,integer,integer])
        self.reset = bind("fluid_synth_system_reset",[ptr])
        self.free_synth = bind("delete_fluid_synth",[ptr],None)
        self.free_settings = bind("delete_fluid_settings",[ptr],None)
    def close(self):
        self.free_synth(self.synth)
        self.free_settings(self.settings)
    def render(self, piece, events):
        self.reset(self.synth)
        for channel, program in enumerate(piece.voices):
            self.select(self.synth, channel, self.font, 0, program)
        self.select(self.synth, 9, self.font, 128, 40 if piece.feel in ("ballad","rain","memory","finale") else 0)
        for n, pan, expression, verb in ((0,56,103,38),(1,80,83,34),(2,46,76,60),(3,65,110,14),(9,65,92,28)):
            for num, value in ((10,pan),(11,expression),(91,verb)):
                self.cc(self.synth,n,num,value)
        tick = RATE*30/piece.tempo
        total = round(len(piece.form)*32*tick)
        result = np.zeros((total, 2),dtype=np.float32)
        cursor = 0
        def append(end):
            nonlocal cursor
            if end <= cursor:
                return
            region = result[cursor:end]
            buffer = region.ctypes.data
            self.write(self.synth,len(region),buffer,0,2,buffer,1,2)
            cursor = end
        for when,ch,n,v in events:
            limit = min(total, round(when*tick))
            append(limit)
            if limit == total:
                break
            if v:
                self.on(self.synth,ch,n,v)
            else:
                self.off(self.synth,ch,n)
        append(total)
        # Zero at the splice while preserving the bar boundary.
        edge = round(RATE*.045)
        result[:edge] *= np.linspace(0,1,edge)[:,None]
        result[-edge:] *= np.linspace(1,0,edge)[:,None]
        rms = np.sqrt(np.mean(result**2))
        result *= min(.84/max(np.max(np.abs(result)),.01),.112/max(rms,.01))
        return result

def varlen(number):
    values = [number & 127]
    while number >= 128:
        number >>= 7
        values.append((number & 127) | 128)
    return bytes(reversed(values))

def midi_file(piece, events, path):
    tempo = round(60_000_000/piece.tempo)
    track = bytearray(b"\x00\xff\x51\x03" + tempo.to_bytes(3,"big"))
    for n, program in enumerate(piece.voices):
        track += bytes((0,192+n,program))
    last = 0
    for time,ch,n,v in events:
        tick = round(time*240)
        track += varlen(tick-last) + bytes((144+ch,n,v))
        last = tick
    track += b"\x00\xff\x2f\x00"
    path.write_bytes(b"MThd" + struct.pack(">IHHH",6,0,1,480) + b"MTrk" + struct.pack(">I",len(track)) + track)

def wav(path, sample, rate=RATE):
    with wave.open(str(path), "wb") as file:
        file.setparams((sample.shape[1],2,rate,0,"NONE",""))
        file.writeframes(np.rint(np.clip(sample,-1,1)*32767).astype("<i2").tobytes())

def encode(source, output, bitrate="112k", rate=RATE):
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(source),
                    "-c:a","aac","-b:a",bitrate,"-ar",str(rate),"-movflags","+faststart",str(output)],check=True)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("soundfont",type=Path)
    parser.add_argument("--work",type=Path,default=Path("/tmp/lost-dc-score"))
    parser.add_argument("--only",nargs="+")
    args = parser.parse_args()
    args.work.mkdir(parents=True,exist_ok=True)
    (args.work/"midi").mkdir(exist_ok=True)
    (AUDIO/"music").mkdir(parents=True,exist_ok=True)
    font = Fluid(args.soundfont)
    print("SoundFont SHA-256", hashlib.sha256(args.soundfont.read_bytes()).hexdigest(), flush=True)
    try:
        for piece in PIECES:
            if args.only and piece.slug not in args.only:
                continue
            events = arrangement(piece)
            render = font.render(piece,events)
            source = args.work/(piece.slug+".wav")
            wav(source,render)
            encode(source,AUDIO/"music"/(piece.slug+".m4a"))
            midi_file(piece,events,args.work/"midi"/(piece.slug+".mid"))
            print(f"{piece.title:26s} {len(render)/RATE:5.1f}s  {len(events)//2} notes",flush=True)
    finally:
        font.close()

if __name__ == "__main__":
    main()
