"""Original LOST_DC title, 74-second film stem and room loops.

Run with Python + NumPy + ffmpeg: python scripts/music/room_score.py
All instruments are synthesized here from simple oscillators + seeded noise.
Written harmony/motifs are independent of the earlier MIDI score.
"""
import argparse
from dataclasses import dataclass
import math
from pathlib import Path
import re
import subprocess

import numpy as np

RATE = 32000
TAU = 2 * math.pi
TONE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
CHORD = {
    "maj7": [0, 4, 7, 11], "maj9": [0, 4, 7, 11, 14], "6": [0, 4, 7, 9],
    "m7": [0, 3, 7, 10], "m9": [0, 3, 7, 10, 14], "m6": [0, 3, 7, 9],
    "9": [0, 4, 7, 10, 14], "7": [0, 4, 7, 10], "7b9": [0, 4, 7, 10, 13],
    "7#11": [0, 4, 7, 10, 18], "dim7": [0, 3, 6, 9], "sus": [0, 5, 7, 10],
    "m11": [0, 3, 7, 10, 17],
}


@dataclass(frozen=True)
class RoomScore:
    tempo: int
    groove: str
    lead: str
    comp: str
    chords: str
    motif: str


# One chord and one melody string per bar. Dot durations are in eighth notes;
# every space is a deliberate note onset unless explicitly tied by a duration.
SCORE = {
    "title": RoomScore(102, "hop", "reed", "keys",
        "Ebmaj9 F9 Gm7 Bb7b9 Abmaj7 Fm9 B9 Bb7",
        "r Eb5 G5 r F5 C5:2 r | D5:2 r C5 A4 r G4:2 | Bb4 D5 Eb5:2 r G5 A5 Bb5 | A5:2 F5:2 D5 r Cb5:2 | C5 Eb5 G5:2 F5 r Eb5:2 | r F5 Ab5 G5 Eb5:2 C5:2 | Cb5:2 Eb5 r Db5 Ab4:3 | D5 C5 Bb4:2 F4:2 r:2"),
    "room-reception": RoomScore(108, "hop", "mallet", "keys",
        "Cmaj9 D9 Dm9 G7b9 C6 Abmaj7 Dm7 G9",
        "r G4 E5:2 D5 C5:2 r | r A4 F#5 E5 r D5:3 | A4:2 C5 E5:2 r F5 E5 | D5:2 B4 r Ab4 G4:3 | E5 C5 D5:2 B4 r C5:2 | C5 Eb5 G5:2 F5 Eb5 C5:2 | r F5:2 E5 D5 C5 A4:2 | B4:2 D5:2 F5 D5 G4:2"),
    "room-lounge": RoomScore(88, "brush", "bell", "keys",
        "Fmaj9 Am7 Gm9 C9 Fmaj7 Ebmaj9 Abmaj7 C7b9",
        "A4:2 r C5 E5:2 G5:2 | E5:2 C5 A4:2 B4 C5:2 | Bb4:2 D5:2 F5 A5:2 r | G5:2 E5 D5:2 C5 r:2 | A4:2 C5 G5:2 F5 E5:2 | D5:2 G5:2 F5 D5 Bb4:2 | C5:2 Eb5:2 Bb5 Ab5 G5:2 | G5 E5 Db5:2 C5:3 r"),
    "room-crew": RoomScore(120, "shuffle", "reed", "mallet",
        "G6 E7b9 Am7 D9 Bbmaj7 Eb9 G6 D7#11",
        "B4 D5 r E5 D5:2 A4 G4 | G#4:2 B4 D5 F5 E5 C5:2 | C5 B4:2 A4 r E5 G5 A5 | F#5 E5 D5:2 A4:2 C5 A4 | D5:2 C5 Bb4 r A4 Bb4:2 | G4 Bb4 Db5:2 F5:2 G5 F5 | E5 D5 B4:2 A4 r G4:2 | F#4 A4 C5 r G#4:2 A4 r"),
    "room-noc": RoomScore(113, "relay", "pulse", "pad",
        "Em9 Gmaj7 Bbmaj7 A7b9 Em9 Cmaj9 F#7#11 B7b9",
        "E4 B4 E5 r G5:2 F#5 D5 | r D5 G5 A5:2 B5 A5 F#5 | r F5 A5 r Bb5 A5 F5:2 | C#5:2 E5:2 Bb5 A5 G5:2 | E5 r B4 E5 G5 F#5 E5:2 | G5 E5 D5:2 C5 D5 G4:2 | F#4 Bb4 E5:2 C5 Bb4 G#4 r | F#4:2 C5:2 B4 F#4 D#4:2"),
    "room-mmr": RoomScore(93, "air", "bell", "pad",
        "Bm9 Amaj9 Em11 Cmaj9 Bm9 Dmaj9 Cmaj9 F#7b9",
        "r F#5:2 D5 C#5:2 B4:2 | r E5:2 F#5 C#5 E5:2 r | B4:3 D5 r G5:2 F#5 | E5:2 D5:2 C5:3 r | r B4 D5:2 F#5 C#5:2 r | A5:2 F#5 E5:2 D5:3 | E5:2 B4 C5:2 G4:2 r | G4 C#5:2 E5:2 Bb4 F#4:2"),
    "room-power": RoomScore(105, "machine", "plucked", "pad",
        "Dm9 Ebmaj7 Dm6 Bdim7 Dm9 Bbmaj7 Abmaj7 A7b9",
        "D4 r A4 C5:2 F4 A4 r | Eb4 G4 Bb4:2 D5 r Bb4:2 | D4 F4 A4 B4:2 A4 F4:2 | B3 D4 F4 r Ab4 F4 D4:2 | r D4 A4 E5:2 D5 C5:2 | D5:2 F4 A4 Bb4:2 F4 r | Ab4:2 Eb5 G5:2 C5 Bb4:2 | A4 r C#5 E5 Bb4:2 A4:2"),
    "room-hall": RoomScore(111, "machine", "pulse", "keys",
        "Cm9 Dbmaj7 Fm9 G7b9 Cm9 Abmaj9 Em7 G7",
        "G4 C5 Eb5:2 r D5 Bb4:2 | Ab4 C5 Eb5:2 F5 Ab5 F5:2 | C5:2 r Ab4 F4 G4 Ab4 C5 | B4:2 F5:2 Ab5 G5 F5:2 | G4 C5 Eb5:2 G5 F5 D5 C5 | C5:2 Eb5 G5 Bb5 Ab5 G5 F5 | E5 F#5 G5:2 D5 B4 G4:2 | B4:2 D5 F5:2 G5 D5 r"),
}


# Re-orchestrate the opening material for adjacent technical rooms.
ADJACENT = [
    ("room-hall-b", "room-hall", 101, "relay", "plucked", "pad"),
    ("room-hall-c", "room-hall", 94, "air", "bell", "keys"),
    ("room-freight", "room-crew", 104, "shuffle", "mallet", "pad"),
]
for name, parent, tempo, groove, lead, comp in ADJACENT:
    source = SCORE[parent]
    SCORE[name] = RoomScore(tempo, groove, lead, comp, source.chords, source.motif)


def midi(text):
    m = re.fullmatch(r"([A-G])([b#]?)(\d)", text)
    name, accidental, octave = m.groups()
    return 12 * (int(octave) + 1) + TONE[name] + {"b": -1, "": 0, "#": 1}[accidental]


def chords(text):
    out = []
    for token in text.split():
        name, alter, suffix = re.fullmatch(r"([A-G])([b#]?)(.*)", token).groups()
        base = midi(name + alter + "3")
        out.append((base - 12, [base + n for n in CHORD[suffix]]))
    return out


def env(t, a, r, secs):
    return np.minimum(1, t / a) * np.clip((secs - t) / r, 0, 1)


def instrument(mode, pitch, duration, rng):
    n = max(2, int(RATE * duration))
    t = np.arange(n) / RATE
    f = 440 * 2 ** ((pitch - 69) / 12)
    p = TAU * f * t
    sin = np.sin
    if mode == "keys":
        sound = sin(p + (0.75 + .2 * np.exp(-3 * t)) * sin(2 * p)) + .25 * sin(p * 2.002)
        amp = env(t, .013, .13, duration) * np.exp(-1.12 * t) * (.90 + .10 * sin(TAU * 2.15 * t))
    elif mode == "pad":
        sound = .63 * sin(p) + .24 * sin(p * 1.004) + .14 * sin(p * .998 + .38 * sin(p * 2))
        amp = env(t, .19, .29, duration) * (.91 + .09 * sin(TAU * .8 * t))
    elif mode == "reed":
        ph = p + .15 * sin(TAU * 5.2 * t) * np.minimum(1, t * 3)
        sound = .68 * sin(ph) + .28 * sin(2 * ph) + .15 * sin(3 * ph) + .025 * sin(5 * ph)
        amp = env(t, .027, .072, duration) * np.exp(-.73 * t)
    elif mode == "bass":
        sound = .76 * sin(p) + .28 * sin(2 * p) * np.exp(-7 * t) + .12 * sin(3 * p) * np.exp(-13 * t)
        amp = env(t, .011, .064, duration) * np.exp(-2.1 * t)
    elif mode == "pulse":
        # Band-limited near-square, not a hard full-amplitude chiptune beep.
        sound = .76 * sin(p) + .19 * sin(3 * p) + .06 * sin(5 * p)
        amp = env(t, .022, .092, duration) * np.exp(-1.2 * t)
    elif mode in ("mallet", "bell", "plucked"):
        multipliers = {"mallet": (2.75, 4.05), "bell": (2.002, 3.51), "plucked": (2.00, 3.00)}
        q, r = multipliers[mode]
        sound = .82 * sin(p) + .22 * sin(q * p) * np.exp(-6 * t) + .12 * sin(r * p) * np.exp(-14 * t)
        amp = env(t, .011, .10, duration) * np.exp(-({"mallet": 3.4, "bell": 2.1, "plucked": 4.6}[mode]) * t)
    elif mode == "kick":
        sound = sin(TAU * (48 * t + 28 * (1 - np.exp(-28 * t)) / 28))
        amp = env(t, .007, .018, duration) * np.exp(-22 * t)
    else:
        noise = rng.standard_normal(n)
        high = noise - np.r_[0, noise[:-1]]
        if mode == "hat":
            sound = .43 * high
            amp = env(t, .004, .018, duration) * np.exp(-36 * t)
        elif mode == "brush":
            sound = .35 * noise + .05 * sin(TAU * 208 * t)
            amp = env(t, .012, .042, duration) * np.exp(-15 * t)
        else:  # gentle rim knock
            sound = .45 * sin(TAU * 174 * t) + .17 * sin(TAU * 498 * t) + .13 * high
            amp = env(t, .004, .021, duration) * np.exp(-24 * t)
    return sound * amp


class Mix:
    def __init__(self, seconds, seed=14):
        self.samples = np.zeros((round(RATE * seconds), 2), dtype=np.float64)
        self.rng = np.random.default_rng(seed)

    def add(self, data, position, gain=1.0, pan=0):
        at = round(position * RATE)
        if at >= len(self.samples):
            return
        head = max(0, -at)
        index = max(0, at)
        length = min(len(data) - head, len(self.samples) - index)
        if length <= 0:
            return
        if data.ndim == 1:
            stereo = np.array([math.sqrt((1 - pan) / 2), math.sqrt((1 + pan) / 2)])
            self.samples[index:index + length] += data[head:head + length, None] * stereo * gain
        else:
            self.samples[index:index + length] += data[head:head + length] * gain

    def note(self, mode, pitch, seconds, start, gain, pan=0, echo=False):
        data = instrument(mode, pitch, seconds, self.rng)
        self.add(data, start, gain, pan)
        if echo:
            self.add(data, start + .137, gain * .14, min(1, -pan + .22))
            self.add(data, start + .269, gain * .075, max(-1, -pan - .27))

    def music(self, spec, at=0, repeats=1, gain=1, bare=False):
        beat = 60 / spec.tempo
        harmonies = chords(spec.chords)
        melody = spec.motif.split("|")
        assert len(harmonies) == len(melody)
        for bar in range(len(harmonies) * repeats):
            root, voicing = harmonies[bar % len(harmonies)]
            pos = at + bar * beat * 4
            groove = spec.groove
            swing = .095 if groove in ("brush", "shuffle", "hop") else 0
            if groove == "brush":
                comping = ((0.06, 1.52, .107), (2.1, 1.72, .118))
                bass = ((0, .93, 0), (1.56, .39, 7), (2.15, 1.00, 0), (3.59, .26, 7))
            elif groove == "relay":
                comping = ((.38, 1.18, .099), (2.01, 1.81, .104))
                bass = ((0, .58, 0), (.75, .31, 0), (1.75, .34, 12), (2.5, .55, 0), (3.28, .33, 7))
            elif groove == "air":
                comping = ((0.0, 3.72, .117),)
                bass = ((0, 1.68, 0), (2.5, 1.0, 7))
            elif groove == "machine":
                comping = ((0.0, .98, .10), (1.75, 1.82, .107))
                bass = ((0, .52, 0), (1.25, .35, 0), (1.75, .23, 7), (2.5, .63, 0), (3.5, .32, 12))
            else:
                comping = ((.52 + swing, .59, .128), (1.58 + swing, .39, .09), (2.5 + swing, .82, .13))
                bass = ((0, .64, 0), (.86, .32, 0), (1.55, .29, 7), (2.22, .57, 12), (3.49, .30, 7))
            for offset, length, amp in comping:
                for j, note in enumerate(voicing):
                    # Loose two-handed spacing, never a block chord click.
                    self.note(spec.comp, note, beat * length, pos + offset * beat + .011 * j,
                        gain * amp * (.84 if j == 0 else 1), (-.62 + j * .31), echo=False)
            for offset, length, interval in bass:
                self.note("bass", root + interval, beat * length, pos + offset * beat, gain * .23, 0)
            cursor = 0
            for i, token in enumerate(melody[bar % len(melody)].split()):
                name, _, length = token.partition(":")
                steps = int(length or 1)
                timing = (cursor * .5 + (swing if cursor % 2 else 0)) * beat
                if name != "r":
                    length = min(3.9 * beat - timing, steps * .5 * beat + .091)
                    self.note(spec.lead, midi(name), max(.09, length), pos + timing,
                        gain * (.21 + (.02 if steps > 1 else 0) + (.013 if i % 3 == 0 else 0)), .19, echo=True)
                cursor += steps
            if bare:
                continue
            if groove == "air":
                if bar % 2:
                    self.note("brush", 0, .18, pos + 2.4 * beat, .10 * gain, -.34)
                continue
            kick = (0, 1.75, 2.63) if groove in ("relay", "hop") else (0, 2.5)
            if groove == "brush":
                kick = (0, 2.03)
            for off in kick:
                self.note("kick", 0, .19, pos + off * beat, gain * (.24 if groove not in ("brush", "machine") else .15))
            for off in (1.02, 3.04):
                self.note("brush" if groove == "brush" else "rim", 0, .135, pos + off * beat, gain * .16, -.25)
            for k in range(8):
                off = k * .5 + (swing if k % 2 else 0)
                if groove != "machine" or k % 3:
                    self.note("hat", 0, .085, pos + off * beat, gain * (.046 + .03 * (k % 2)), .36)


def film_score():
    """Picture-synced first motif, kitchen joke, outage, reprise."""
    m = Mix(74)
    for at, duration, voice, notes, gain in [
        (.25, 4.6, "pad", ["Eb3", "Bb3", "D4"], .115),
        (4.82, 3.7, "pad", ["Ab3", "C4", "G4"], .089),
        (9.19, 3.85, "pad", ["Eb3", "G3", "Bb3"], .095),
        (14.72, 4.03, "pad", ["C3", "Eb4", "Bb4"], .102),
        (43.10, 5.2, "pad", ["Eb3", "E3", "Bb3"], .065),
        (48.50, 3.4, "pad", ["E3", "B3", "D4"], .072),
        (52.20, 3.9, "pad", ["F3", "C4", "Ab4"], .084),
        (56.10, 4.9, "pad", ["Ab3", "C4", "G4"], .102),
    ]:
        for i, n in enumerate(notes):
            m.note(voice, midi(n), duration, at + .03 * i, gain, -.4 + .40 * i)
    for at, note, length in [(1.77, "G4", .9), (5.12, "Eb5", .54), (5.56, "G5", .74), (7.28, "F5", 1.05),
                            (10.3, "C5", .9), (14.98, "Bb4", .8), (16.41, "F5", .7), (17.25, "Eb5", .91)]:
        m.note("bell", midi(note), length, at, .16, .16, echo=True)
    movement = Mix(27)
    movement.music(SCORE["title"], 0, 2, .64)
    x = movement.samples
    # Open up with the shuttle; withhold the music before the blackout cut.
    n = len(x)
    x[:RATE] *= np.linspace(0, 1, RATE)[:, None]
    stop = int((41.45 - 14.75) * RATE)
    x[stop - 1920:stop] *= np.linspace(1, 0, 1920)[:, None]
    x[stop:] = 0
    m.add(x, 14.75)
    for at, note in [(28.06, "Bb5"), (28.40, "F5"), (32.44, "G5"), (36, "Eb5"), (40.6, "A4")]:
        m.note("mallet", midi(note), .55, at, .19, .42, echo=True)
    for at, note in [(44.56, "B3"), (47.07, "F4"), (51.74, "E4"), (53.81, "C5"), (56.04, "G4"),
                     (59.78, "Bb4"), (61.56, "C5")]:
        m.note("bell", midi(note), 1.4, at, .137, .04, echo=True)
    outro = Mix(11.18)
    outro.music(SCORE["title"], 0, 1, .75)
    outro.samples[:RATE // 4] *= np.linspace(0, 1, RATE // 4)[:, None]
    outro.samples[-RATE:] *= np.linspace(1, 0, RATE)[:, None]
    m.add(outro.samples, 62.8)
    return m.samples


def make_loop(spec):
    bar = 4 * 60 / spec.tempo
    phrase = len(spec.chords.split()) * bar
    m = Mix(phrase * 3)
    # Render steady-state loops including the quiet preceding notes' echo tails.
    m.music(spec, repeats=3)
    length = round(RATE * phrase)
    return m.samples[length:length * 2].copy()


def encode(output, samples, target, rate="64k"):
    # Stable perceived level against the previous score; reserve peak headroom for effects.
    rms = math.sqrt(np.mean(samples ** 2))
    peak = np.max(np.abs(samples))
    samples = samples * min(10 ** (target / 20) / rms, .68 / peak)
    # Remove any discontinuity introduced by encoder priming / added edge padding.
    samples[:256] *= np.linspace(0, 1, 256)[:, None]
    samples[-256:] *= np.linspace(1, 0, 256)[:, None]
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
        "-i", "-", "-map_metadata", "-1", "-c:a", "aac", "-b:a", rate, "-movflags", "+faststart", str(output)],
        input=samples.astype("<f4").tobytes(), check=True)
    print(f"{output.name} {len(samples) / RATE:.3f}s ({output.stat().st_size:,} bytes)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dest", type=Path, default=Path(__file__).resolve().parents[2] / "public/audio")
    args = parser.parse_args()
    quieter = {name for name, *_ in ADJACENT}
    for key, piece in SCORE.items():
        encode(args.dest / "music" / (key + ".m4a"), make_loop(piece), -22 if key in quieter else -20.5, "60k")
    encode(args.dest / "opening-music.m4a", film_score(), -21.8, "56k")


if __name__ == "__main__":
    main()
