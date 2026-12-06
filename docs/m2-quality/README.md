# PR #4 quality revision

## Matching camera captures

The same position and camera projection were used for each pair. These are staged lighting and art samples, separate from the production playtest.

| Scene | Before | After |
| --- | --- | --- |
| Rainy arrival | ![Arrival before](arrival-before.png) | ![Arrival after](arrival-after.png) |
| Dark Data Hall | ![Data Hall before](hall-before.png) | ![Data Hall after](hall-after.png) |
| Staff Lounge | ![Lounge before](lounge-before.png) | ![Lounge after](lounge-after.png) |
| Remembered laboratory | ![Laboratory before](laboratory-before.png) | ![Laboratory after](laboratory-after.png) |
| Underground Array | ![Array before](array-before.png) | ![Array after](array-after.png) |

The revision adds authored floor designs, new details on the road and isolation joint, a cloth hanging in the lounge, a purple console in the laboratory, differentiated Ethan and Lina sprites, and relay-responsive lights in the Array. Character atlases use four walking and four running frames per direction. The original map and maze paths are unchanged.

## Listen

[Array scene with in-game audio](array-playthrough.mp4) combines video with the game’s Web Audio output. It starts from a staged late-game position, then uses real touch movement and interaction.

Samples are rendered from the same note, voice, and timing data used in the game with [the score exporter](../../scripts/export-score.mjs). The score has recurring melodic sections, counter-lines and longer pauses. In-game music is scheduled independently of the render frame cadence. Music and effects retain separate gains.

- [Title](title.mp3) · [Rain](rain.mp3) · [Exploration](explore.mp3)
- [Pursuit](pursuit.mp3) · [Recovery](rest.mp3) · [Ethan](ethan.mp3)
- [Underground](lower.mp3) · [Array](array.mp3) · [Ending](dawn.mp3)

## Systems and validation

- A shared lightmap replaces per-fragment loops over walls and racks. It bakes the same collision footprints and directional cones used by enemy sight, with corner rays to retain hard shadow boundaries. Visual boundaries have about 0.11 world-unit texel granularity. Detection retains exact collision rays.
- Adaptive drawing buffers trade output resolution for frame pacing under load. Text, input, navigation and game state stay independent of the drawing buffer. A fixed-step simulation catches up through temporary frames up to 0.5 seconds. Longer stalls are bounded, and inactive/pause states do not accumulate elapsed simulation.
- Day 3 commits a reserve allocation before the 72-hour generator deadline. Fuel, finite reserves, essential loads, cooling, communications, IT and recovered heat each have distinct states. After both supplies expire, the story can continue using plans and records already made. The restart ending alone restores external power. An offline dock has one spare cell, and waste-heat bathing requires usable supply.
- The production playtest launches the compiled game on its own origin. It walks at normal speed using ordinary touch actions, verifies the debug surface is absent, then branches five times from the same legitimately earned save. The separate diagnostic tests still use deterministic stepping and prepared fixtures.
- The signal scenes add player-controlled turns to the recorded lab event and Array encounter. Entering the Array area also reveals two rhythms on the floor, one reacting to the player's position. The explanation of the blackout remains provisional.

The scene work is incremental. A wholesale environment and character redraw, bespoke animated ending sequences, and physical mobile validation remain open.

## Re-measured performance

Same fixed Data Hall starting position and viewport as the M2 notes, 60 animation-frame intervals after a 1.3 s warmup, Chromium SwiftShader in a two-CPU Cloud runtime. The before build is PR HEAD `5cb41b2`. The after build uses its adaptive drawing buffer.

| Scene | Before FPS / 95th-percentile interval | After FPS / 95th-percentile interval | Before → after buffer |
| --- | --- | --- | --- |
| Data Hall 844×390 | 7.6 / 166.7 ms | 23.7 / 66.7 ms | 844×303 → 439×158 |
| Data Hall 390×844 | 7.2 / 183.3 ms | 26.9 / 66.7 ms | 390×746 → 237×454 |
| Roadside 844×390 | 16.7 / 83.4 ms | 25.0 / 66.7 ms | 844×303 → 658×236 |
| Remembered Lab 844×390 | 24.0 / 66.7 ms | 37.5 / 50.1 ms | 844×303 → 844×303 |

The Data Hall exceeds the recorded M1.1 software results of 20.7 FPS horizontally and 25.6 FPS vertically. Under load the display is upscaled with nearest filtering. Actual mobile GPU frame pacing and battery cost need a physical device check. Reproduce with [the benchmark script](../../scripts/benchmark-quality.mjs) and the Vite development URL.
