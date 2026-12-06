"""Export an audio sampler and MIDI files for the release notes."""
from pathlib import Path
import subprocess
import tempfile
import zipfile

import numpy as np

from compositions import PIECES
from render import RATE, ROOT, arrangement, encode, midi_file, wav

OUT = ROOT/"docs/m21"
tracks = ROOT/"public/audio/music"

with tempfile.TemporaryDirectory() as temporary:
    work = Path(temporary)
    clips = []
    for index, piece in enumerate(PIECES):
        # Skip the initial instrumental entrance on most tracks.
        start = 0 if piece.slug in ("title", "blackout") else 9 + index % 3
        file = subprocess.run(["ffmpeg","-loglevel","error","-ss",str(start),"-i",
            str(tracks/(piece.slug+".m4a")),"-t","11","-ac","2","-ar",str(RATE),
            "-f","f32le","-"],capture_output=True,check=True)
        clip = np.frombuffer(file.stdout,dtype="<f4").reshape(-1,2).copy()
        ramp=round(RATE*.25)
        clip[:ramp] *= np.linspace(0,1,ramp)[:,None]
        clip[-ramp:] *= np.linspace(1,0,ramp)[:,None]
        clips += [clip,np.zeros((round(RATE*.6),2),dtype=np.float32)]
        midi_file(piece,arrangement(piece),work/(piece.slug+".mid"))
    wav(work/"soundtrack-sampler.wav",np.concatenate(clips))
    encode(work/"soundtrack-sampler.wav",OUT/"soundtrack-sampler.m4a","128k")
    with zipfile.ZipFile(OUT/"score-midi.zip","w",compression=zipfile.ZIP_DEFLATED) as archive:
        for part in sorted(work.glob("*.mid")):
            archive.write(part,part.name)
