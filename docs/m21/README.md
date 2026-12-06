# M2.1 · Cinematic opening and soundtrack

Watch the [74-second opening with sound](opening-with-sound.mp4) and hear all 16 tracks in the [soundtrack sampler](soundtrack-sampler.m4a). These are renders of the released animation and score. The game plays the same H.264 video with two separately mixed AAC stems. The sampler presents the pieces in the order below, with a short gap between excerpts.

| Frame | Scene |
| --- | --- |
| [Valley](scene-1.png) | Cloud and rain layers move above the lit settlements. |
| [Mountain road](scene-2.png) | Shuttle headlights and broken puddle reflections move across the road. |
| [Reception](scene-8.png) | Mara and the protagonist cross the same reception you enter in Day 1. |
| [Staff lounge](scene-3.png) | Eli and the protagonist pass one another in the game’s staff lounge. |
| [Data Hall](scene-4.png) | Iman walks into the aisle while the equipment runs. |
| [Blackout](scene-5.png) | The valley loses its lights, the vehicles stop, and rain carries the cut. |
| [Emergency power](scene-6.png) | The lounge returns under generator lighting as the player walks toward the window. |
| [Title](scene-7.png) | The theme enters as the title settles against the dark valley. |

[Portrait title](title-portrait.png) · [Landscape title](title-landscape.png) · [Portrait playback](cinema-portrait.png) · [Landscape playback](cinema-landscape.png)

## Art revision

The outdoor shots use broad, stepped forms in the game’s slate, violet and amber palette. The reception, lounge and Data Hall now come from the game itself. The offline camera runner uses their actual geometry, texture atlases, characters and power-driven lights. The earlier treatment is shown in the two matched compositions below.

| Earlier shot | Revised shot |
| --- | --- |
| ![Earlier valley](valley-before.png) | ![Revised valley](scene-1.png) |
| ![Earlier lounge](lounge-before.png) | ![Revised lounge](scene-3.png) |

## Full soundtrack

| # | Track | Duration |
| --- | --- | --- |
| 01 | [Seven Days in Kyushu](../../public/audio/music/title.m4a) | 91 s |
| 02 | [Rain Over the Valley](../../public/audio/music/rain.m4a) | 101 s |
| 03 | [Another Ordinary Shift](../../public/audio/music/shift.m4a) | 65 s |
| 04 | [The Blackout](../../public/audio/music/blackout.m4a) | 13 s |
| 05 | [Empty Corridors](../../public/audio/music/corridors.m4a) | 74 s |
| 06 | [Someone Is Watching](../../public/audio/music/watching.m4a) | 74 s |
| 07 | [RUN!](../../public/audio/music/run.m4a) | 74 s |
| 08 | [A Little Light](../../public/audio/music/light.m4a) | 94 s |
| 09 | [The People Outside](../../public/audio/music/people.m4a) | 71 s |
| 10 | [Beneath the Building](../../public/audio/music/beneath.m4a) | 107 s |
| 11 | [Ethan](../../public/audio/music/ethan.m4a) | 87 s |
| 12 | [The First Word](../../public/audio/music/word.m4a) | 83 s |
| 13 | [The Array](../../public/audio/music/array.m4a) | 80 s |
| 14 | [Until Morning](../../public/audio/music/morning.m4a) | 98 s |
| 15 | [What Is Intelligence?](../../public/audio/music/intelligence.m4a) | 96 s |
| 16 | [Credits](../../public/audio/music/credits.m4a) | 80 s |

## Release notes

- First-time players choose whether to play the opening with sound, play silently, or skip to the title. The film plays automatically after that choice. Pause, skip, sound and EN/JP are accessible while it runs. Returning players can choose Continue or replay the film from the title menu.
- Music is rendered offline using FluidSynth and GeneralUser GS. Gameplay streams no third-party content. The game starts fetching its own compressed assets after audio is enabled, keeps three decoded gameplay tracks, and preloads the compatible 104 BPM pursuit suite. Exploration, suspicion and pursuit share the same harmony at corresponding bars. Their arrangements crossfade at the current shared position. Discovery and escape retain their own effects. Revisiting an unrelated exploration room resumes its earlier track position.
- Rain under shelter and outdoors, equipment hum, footsteps, electrical cues, the radio, doors, the handheld and Mugi use offline-designed samples. The facility power ledger still controls how much machinery is heard. The blackout cut leaves only the environmental bed for most of the interval between 43 and 50 seconds.
- The save schema, chapter routes, flashlight simulation and five endings are unchanged. The selected browser save is opened via Continue.

## Reproducing the media

The [composition source](../../scripts/music/compositions.py) contains the written melody, harmony, tempi, instrumentation, and phrase forms. [MIDI exports](score-midi.zip) are provided for editing. The music uses a small stereo mix with velocity, articulation, programmed panning, reverb and programmed percussion. The effects are rendered from the [sound-design source](../../scripts/music/sound_design.py). The [cinematic renderer](../../scripts/cinematic/render.py) uses the included exterior plates, the game-rendered interior frames, and original layers for rain, road vehicles and title animation. The [camera runner](../../scripts/cinematic/capture.mjs) supplies the interior frames.

Development media tools are Python 3 with NumPy, SciPy and Pillow, FluidSynth 2.x, DejaVu fonts and FFmpeg with libx264 and AAC encoding. They are offline build tools. The web app has no dependency on them.

```sh
python scripts/music/render.py /path/to/GeneralUser-GS.sf2
python scripts/music/sound_design.py > src/data/effects.ts
npm run dev -- --port 3122  # Separate terminal
node scripts/cinematic/capture.mjs /tmp/lost-dc-score/frames http://localhost:3122
python scripts/cinematic/render.py
python scripts/music/preview.py
```

The 960 × 540 opening is encoded at 24 FPS and loaded on request. A 6.5-second sample in Chromium’s mobile viewport emulation dropped zero video frames in both orientations. See the [asset and instrument credits](LICENSES.md). Although H.264 and AAC were selected for Safari support, physical iPhone playback and sustained performance are pending device testing.
