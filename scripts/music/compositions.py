"""Original short score. Four-bar phrases, written in eighth-note units."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Piece:
    slug: str
    title: str
    tempo: int
    feel: str
    voices: tuple
    form: str
    harmony: tuple
    melody: tuple

# Each form letter selects a written melody and harmonic phrase. Lowercase
# entries hand the melody to the answering instrument with a sparser rhythm bed.
PIECES = (
    Piece("title", "Seven Days in Kyushu", 84, "ballad", (4,11,48,33), "ABaCBcAB", (
        "Dm9 Bbmaj7 Fadd9 Csus", "Gm9 Dm/F Ebmaj7 A7", "Bbmaj7 Cadd9 Am7 Dm9",
    ), (
        "A4:2 D5:3 C5 E5 F5 | A5:2 G5 E5:2 D5 C5:2 | F5:2 E5 A4:2 C5 D5:2 | G4:2 Bb4 A4:3 r:2",
        "D5:3 F5 G5:2 Bb5:2 | A5:3 E5 F5:2 D5:2 | Eb5:2 G5:2 Bb5 A5 G5:2 | C#5:3 E5 F5 A4:2 r",
        "F5:2 G5 A5:3 C6:2 | G5:2 E5:2 D5:4 | C5:2 B4 A4 E5:4 | F5 E5 D5:5 r",
    )),
    Piece("rain", "Rain Over the Valley", 76, "rain", (73,4,89,32), "aBCabCAB", (
        "Fmaj7 C/E Dm9 Bbadd9", "Gm7 F/A Bbmaj7 Dm/A", "Em7b5 A7 Dm9 Csus",
    ), (
        "r:2 A4:2 C5 E5:3 | G5:2 E5 C5:3 D5:2 | F5:3 E5 D5:3 r | Bb4:2 C5 F5:2 A4:3",
        "D5 G5:3 F5 A5:3 | A5:2 G5 E5:3 C5:2 | D5:2 F5 A5:2 C6:2 Bb5 | F5:2 A4 D5:3 C5:2",
        "E5 G5:3 Bb5:2 G5:2 | G5 E5 C#5:2 Bb4 A4:3 | F4 A4 D5:4 C5:2 | Bb4 C5 G4:4 r:2",
    )),
    Piece("shift", "Another Ordinary Shift", 118, "shuffle", (12,27,17,34), "ABABcBAC", (
        "Cmaj7 A7 Dm7 G7", "F6 Fm6 Em7 A7", "Abmaj7 Bb7 Gm7 C7",
    ), (
        "r E5 G5 A5 D5:2 E5:2 | G5:2 F#5 E5 C#5:2 A4:2 | F5 A5:2 C6 A5 G5 F5:2 | D5:2 B4 G4:2 A4 B4:2",
        "A4 C5 F5:2 E5 G5:3 | Ab5:2 G5 F5:2 D5 F5:2 | E5:2 B4 G4:3 B4 C5 | C#5 E5 G5:2 F5 E5:3",
        "C5 Eb5 Ab5:2 G5:2 Eb5:2 | D5:2 F5 Ab5 Bb5:2 F5:2 | D5 G5:2 A5 Bb5 A5:3 | E5:2 G5 Bb5 A5 G5:2",
    )),
    Piece("blackout", "The Blackout", 72, "impact", (14,10,89,32), "A", (
        "Dm9 Ebmaj7 Em7b5 Dm9",
    ), (
        "D6:3 A5:2 Eb5:2 r | Bb4:3 E5:4 r | G4:2 D5:2 Bb4:4 | D4:2 D3:4 r:2",
    )),
    Piece("corridors", "Empty Corridors", 104, "walk", (4,11,89,33), "AbcBaCBA", (
        "Em9 Cmaj7 Am7 B7", "Em9 Gmaj7 Cmaj7 F#7", "Am9 D9 Gmaj7 Cmaj7",
    ), (
        "r:2 E4:2 A4 B4:2 G4 | E4:2 r B4 E5:2 D5:2 | C5:2 B4 A4:3 G4:2 | F#4 B4 A4:2 D#4:3 r",
        "B4 E5 F#5:2 G5:2 E5:2 | D5:4 A4:2 B4:2 | C5 E5:2 G5 F#5 E5:3 | E5:2 C#5 G#4:2 A#4:2 r",
        "A4:3 D5 E5:2 G5:2 | F#5 G5 A5:2 E5 D5:3 | B4:2 F#5:2 E5:2 D5:2 | G4 B4:2 E5:3 C5:2",
    )),
    Piece("watching", "Someone Is Watching", 104, "sneak", (12,71,17,33), "ABcBaCbA", (
        "Em9 Cmaj7 Am7 B7", "Em9 Gmaj7 Cmaj7 F#7", "Am9 D9 Gmaj7 Cmaj7",
    ), (
        "E4:2 r Bb4 A4 r F#4 G4 | E4 r:2 B4 C5:2 r E4 | A4 C5 r E5:2 Eb5 C5 r | D#4 F#4 A4:2 r C5 B4:2",
        "G4:2 r B4 c5 D5:2 E5 | F#5 r D5:2 G4:2 B4:2 | E5:2 r C5:2 r G4:2 | C#5 E5 r A#4:2 C#5 F#4:2",
        "A4 r E5:2 G5:2 C5:2 | F#4 C5:2 r D5 A4:3 | B4:4 F#4 G4 A4 B4 | E5 C5 B4:2 G4:3 r",
    )),
    Piece("run", "RUN!", 104, "pursuit", (66,81,17,36), "ABCBaCBA", (
        "Em9 Cmaj7 Am7 B7", "Em9 Gmaj7 Cmaj7 F#7", "Am9 D9 Gmaj7 Cmaj7",
    ), (
        "E5 r E5 G5 B5:2 A5 G5 | E5:2 D5 C5 r G4 Bb4 B4 | C5 E5:2 G5 F#5 A5 G5:2 | F#5 r D#5 B4:2 F#5 A5 G5",
        "G5 B5 E6 G6:2 F#6 E6 D6 | B5:2 D6 G5:2 A5 F#5 G5 | E5 G5 C6:2 D6 E6 D6:2 | C#6 E6 A#5 F#5:2 E5 C#5 B4",
        "r A5 C6 E6:2 G6 E6 C6 | D6:2 F#6 E6 D6 A5 C6 A5 | B5 D6:2 F#5 G5 A5:2 B5 | C6:2 B5 A5 G5 E5:3",
    )),
    Piece("light", "A Little Light", 82, "ballad", (0,11,48,32), "AbCABaBC", (
        "Cmaj7 Am9 Fmaj7 Gsus", "D7/F# Fmaj7 C/E E7", "Am9 Em7 Fmaj7 G7",
    ), (
        "E5:2 G5:2 C6:3 B5 | A5:3 G5 E5:4 | C5:2 E5 A5:3 G5:2 | D5:3 F5 E5:3 r",
        "A4 D5:2 F#5:2 E5:3 | A5:3 C6 B5 A5 G5:2 | G5:2 E5 D5:2 C5:3 | B4:2 E5 G#5:2 A5:3",
        "E5 A5:2 B5 C6:4 | D6:2 B5 G5:4 E5 | F5:3 A5:2 C6 A5:2 | G5:2 D5 F5:2 E5:3",
    )),
    Piece("people", "The People Outside", 108, "street", (24,73,12,32), "ABCabABC", (
        "Gmaj7 Bm7 C6 D", "Em7 A7 Cmaj7 G/B", "Bbmaj7 F/A Gm7 D7",
    ), (
        "D5:2 G5 A5 B5:2 G5:2 | F#5:2 D5 F#5 A5:3 r | E5:2 G5 C6:2 B5 A5:2 | F#5:2 A5 G5 F#5 D5:3",
        "G5 B5:3 D6 C6 B5:2 | A5:2 C#6 B5 A5:2 G5:2 | E5 A5:2 G5 E5 C5:3 | D5 B4:2 D5 G5:4",
        "F5:2 Bb5 C6 D6:2 C6:2 | A5:2 C6 F5:4 E5 | D5 G5 A5 Bb5:3 D6:2 | C6 A5 F#5 D5:5",
    )),
    Piece("beneath", "Beneath the Building", 72, "cavern", (11,71,89,32), "AbCaBCAB", (
        "Dm9 Dbmaj7 Bbmaj7 E7", "Gm9 Dm/F Ebmaj7 A7", "Fm9 Cm7 Ebmaj7 Dbmaj7",
    ), (
        "D4:4 r F4:3 | Db4:3 Ab4:2 C5:3 | F4:2 Bb4:3 A4:3 | G#4:2 B4 F4 E4:4",
        "G4:2 D5 C5:3 Bb4:2 | A4:4 F4 E4:3 | G4:2 Bb4:2 F5:3 Eb5 | C#5:2 Bb4 A4:4 r",
        "C5:3 Ab4:3 F4:2 | Eb4:4 G4:2 D5:2 | Bb4:2 G4:3 F4:3 | Ab4:2 Db4 F4:4 r",
    )),
    Piece("ethan", "Ethan", 88, "memory", (0,10,48,32), "ABCacBAB", (
        "Ebmaj7 Cm9 Abmaj7 Bb7", "Gm7 Abmaj7 Eb/G Fm7", "Fm9 Bb7 Gm7 Cm9",
    ), (
        "G4:2 C5:3 Bb4 D5:2 | Eb5:2 G5 F5:2 Eb5:3 | C5:3 Bb4 Ab4:3 G4 | F4:2 Bb4 D5:2 C5:3",
        "D5:2 F5 G5:3 D5:2 | Eb5:2 G5 C6:2 Bb5 G5:2 | F5:2 Eb5 Bb4:3 G4:2 | Ab4:3 F4 C5:3 r",
        "Ab4 C5:2 Eb5:2 G5:3 | F5:2 Ab5 Bb5:2 F5:3 | G5:2 D5 F5 D5 Bb4:3 | Eb5:2 D5 C5:4 r",
    )),
    Piece("word", "The First Word", 92, "signal", (10,12,80,32), "aBCAbCAB", (
        "Cm9 Abmaj7 Ebmaj7 Dbmaj7", "Fm9 Cm/Eb Dm7b5 G7", "Abmaj7 G7 Cm9 D7",
    ), (
        "r:2 G5:2 C6:2 Bb5:2 | Eb6:2 C6:2 r Eb5:3 | G5:3 F5 Eb5:2 Bb4:2 | Db5:2 F5:2 Ab4:4",
        "F5:2 Ab5 C6:2 G5:3 | G5 Eb5:2 C5:3 Bb4:2 | D5:2 Ab5:2 F5 Eb5:3 | B4:3 F5 G5:4",
        "C6:3 Ab5 G5:2 Eb5:2 | B4:2 D5:2 F5:2 G5:2 | Eb5:3 D5 C5:4 | F#4:2 A4 C5:3 E5:2",
    )),
    Piece("array", "The Array", 96, "array", (98,11,88,32), "aBCaBcAB", (
        "Dbmaj7 Dm9 Abmaj7 Em7b5", "Bbmaj7 Cmaj7 Am9 Gbmaj7", "Dm9 Abmaj7 Fm9 Emaj7",
    ), (
        "Db5:2 C5:2 G4:3 r | D4:3 A4:2 E5:3 | Ab4:2 Eb5:2 G5:3 r | Bb4:2 D5 F5:2 E5:3",
        "A5:2 C6:3 Bb5:2 r | B5:2 E5:3 F#5:2 r | C6:2 G5 E5:3 A4:2 | Gb4:2 Db5 F5:3 Ab5:2",
        "D5:3 E5:2 F5:3 | C6:2 Eb6:3 Bb5:2 r | G5:3 Ab5:2 C6:3 | E5:2 B5:2 D#6:3 r",
    )),
    Piece("morning", "Until Morning", 78, "memory", (4,73,48,32), "AbCABcAB", (
        "Dmaj7 F#m7 Bm9 Gmaj7", "Em9 A7 D/F# Gmaj7", "Cmaj7 G/B Bbmaj7 A7",
    ), (
        "F#4:2 A4 D5:3 C#5:2 | A4:2 C#5 E5:4 r | F#5:2 E5 D5:3 B4:2 | A4 B4 G4:4 r:2",
        "G4:2 B4 E5:3 G5:2 | F#5 E5 C#5:2 G4:4 | A4:2 D5:3 E5 F#5:2 | E5 D5:2 B4:3 A4:2",
        "G4:3 C5 D5:2 E5:2 | D5:2 B4 E5:2 G5:3 | F5:3 D5 Bb4:3 C5 | E5:2 C#5 D5:2 E4:3",
    )),
    Piece("intelligence", "What Is Intelligence?", 80, "finale", (0,73,48,33), "aBCAbCAB", (
        "Dm9 Bbmaj7 Fadd9 Csus", "Ebmaj7 Cm9 Abmaj7 Bb7", "Gm9 Dm/F Ebmaj7 Dadd9",
    ), (
        "A4:2 D5:3 C5 E5 F5 | A5:3 F5 G5:3 r | E5:2 A4 C5:3 D5:2 | G4:2 C5 Bb4:2 G4:3",
        "G4:2 C5:3 Bb4 D5:2 | Eb5:2 G5 F5:2 Eb5:3 | C5:2 F5 Ab5:3 G5:2 | F5:2 Bb4 D5:4 r",
        "Bb5:2 A5 G5:3 D5:2 | E5:2 F5 A5:2 C6:3 | Bb5:2 G5 Eb5:3 A4:2 | D5:4 A4:2 E5:2",
    )),
    Piece("credits", "Credits", 108, "street", (73,4,48,33), "aBBACBCaC", (
        "Dm9 Bbmaj7 Fadd9 Cadd9", "Cmaj7 A7 Dm7 G7", "Fmaj7 Dm9 Bbmaj7 Fadd9/A",
    ), (
        "A4:2 D5:3 C5 E5 F5 | A5:2 G5 E5:2 D5 C5:2 | F5:2 A5:2 D6:2 C6:2 | G5:2 E5:2 D5:2 C5:2",
        "r E5 G5 A5 D5:2 E5:2 | G5:2 F#5 E5 C#5:2 A4:2 | F5 A5:2 C6 A5 G5 F5:2 | D5:2 B4 G4:2 A4 B4:2",
        "A5:2 G5 F5 C6:2 A5:2 | F5:2 E5 D5:2 C5 A4:2 | D5 F5 A5:2 D6 C6 A5:2 | F5:3 A4 C5:2 F5:2",
    )),
)

# M2.3 arrangements for places where the valley's ordinary life continues.
PIECES += (
    Piece('arcade', 'Lanterns Before Dawn', 108, 'street', (12,24,73,32), 'ABaCBaCA', (
        'Cmaj7 Am7 Fmaj7 G7', 'Dm7 G7 Cmaj7 A7', 'F6 Fm6 Em7 A7',
    ), (
        'E5:2 G5 A5:2 G5 E5 C5 | A4:2 C5 E5:2 G5 E5 C5 | F5:2 A5 G5 E5 F5:2 C5 | D5 B4 G4:2 B4 D5 G5:2',
        'F5:2 A5 C6:2 A5 F5 E5 | D5:2 G5 B5:2 G5 D5 B4 | E5 G5:2 C6 B5 A5 G5:2 | C#5 E5 A5:2 G5 E5 C#5:2',
        'A4 C5 F5:2 A5 G5 F5:2 | Ab4 C5 F5:2 Ab5 G5 F5:2 | G4 B4 E5:2 G5 F#5 E5:2 | A4:2 C#5 E5 A5:2 E5 r',
    )),
    Piece('waiting', 'The Last Seat Is Yours', 78, 'memory', (0,73,11,32), 'AbCABaBC', (
        'Fmaj7 Dm9 Bbmaj7 Cadd9', 'Gm7 C7 Fmaj7 A7', 'Dm9 Gm9 Bbmaj7 Csus',
    ), (
        'A4:2 C5 F5:3 E5:2 | D5:2 F5 A5:3 G5:2 | F5:2 D5 Bb4:3 C5:2 | E5:2 D5 C5:3 G4:2',
        'Bb4:2 D5 G5:3 F5:2 | E5:2 D5 C5:3 G4:2 | A4 C5 F5:2 A5 G5 F5:2 | E5:2 C#5 A4:3 E5:2',
        'F5 A5 D6:2 C6 A5 F5:2 | G5:2 F5 D5 Bb4:2 A4:2 | Bb4 D5 F5:3 A5:2 | G5:2 E5 D5:2 C5:3',
    )),
    Piece('workroom', 'A Mark in the Margin', 92, 'walk', (10,11,89,33), 'aBCAbCAB', (
        'Em9 Cmaj7 Gmaj7 D7', 'Am9 Em9 Fmaj7 B7', 'Cmaj7 Gmaj7 Am7 D7',
    ), (
        'E4:2 G4 B4:2 E5 D5:2 | C5:2 B4 G4:2 E4:3 | G4 B4 D5:2 B4 G4:2 | A4:2 F#4 D4:2 F#4 A4:2',
        'A4:2 C5 E5:2 G5 E5:2 | G4:2 B4 E5:2 D5 B4:2 | A4 C5 F5:2 E5 C5:2 | B4 D#5 F#5:2 E5 D#5:2',
        'C5:2 E5 G5:2 E5 D5:2 | B4:2 D5 G5:2 F#5 D5:2 | A4 C5 E5:2 G5 E5:2 | F#4 A4 D5:2 C5 A4:2',
    )),
)
