# M1.2 blackout and chase

| Data Hall before | Data Hall in M1.2 | Night vision in M1.2 |
| --- | --- | --- |
| ![M1.1 Data Hall](01-before.png) | ![Blackout Data Hall](02-blackout.png) | ![Data Hall through the visor](03-night-vision.png) |

- [Watch the flashlight from cover](04-avoidance.png)
- [Discovery and pursuit](05-pursuit.png)
- [Catch your breath after escaping](06-escape.png)
- [Play in portrait](07-portrait.png)
- [Watch the real-time escape](stealth.mp4)

The captures use controlled starting positions in the running Chromium game. In the recording, touch movement, detection, pursuit, and escape run at normal game speed. The browser recording has no audio track.

## Chase tuning

| Character | Story | Survival |
| --- | ---: | ---: |
| Player walking | 3.40 | 3.40 |
| Player sprinting | 4.80 | 4.80 |
| Mr. Koga | 2.69 | 2.89 |
| Ms. Arai | 2.78 | 2.99 |
| The Cart Collector | 2.85 | 3.06 |
| Jun | 3.00 | 3.23 |
| Mugi | 3.64 | 3.91 |

Speeds are maximums in world units per second. Humans accelerate into turns and sweep a 4.6–6.5-unit beam, depending on the visitor. Walls, solid equipment and closed doors block the beam. A brief exposure raises suspicion. Remaining exposed brings discovery, followed by a 0.48 s reaction in Story or 0.34 s in Survival. Losing the light stops tracking the player's position. The visitor investigates the last sighting for up to 2.35 s, sweeps for up to 3.2 s in Story or 4.6 s in Survival, and returns to patrol if the player stays hidden. Established safe areas shorten the search.

Mugi can notice a nearby player at up to 2.25 units and running at up to 5.6 units when the path is unobstructed. A shared grace period between tags prevents simultaneous damage. Night vision uses its existing charge and recharges at the lounge dock.

## Validation and performance

The chapter route was played with touch at 390×844, 844×390, 430×932, 932×430 and 1366×768. Verification includes 21 unit tests, 12 browser scenarios, a production build, and a two-viewport smoke test under `/LOST_DC/`. The flashlight regression samples rendered pixels as well as checking whether the same coordinates are visible to the enemy.

The following are isolated headless Chromium / SwiftShader measurements, at the same Data Hall checkpoint with the camera settled. Each sample uses 75 requestAnimationFrame intervals in a two-CPU Cloud container.

| Viewport | Drawing buffer | M1.1 mean FPS / p95 frame interval | M1.2 mean FPS / p95 frame interval | M1.2 draw calls / triangles |
| --- | --- | --- | --- | --- |
| 844×390 | 844×303 | 20.7 / 66.7 ms | 7.8 / 166.7 ms | 46 / 17,934 |
| 390×844 | 390×746 | 25.6 / 66.7 ms | 7.4 / 166.7 ms | 26 / 15,996 |

The current surface occlusion shader is substantially slower on this software renderer. Physical iPhone Safari performance and sustained battery use need device testing. The two browser orientations verify the layout and controls. Review beam shading cost and first-play chase pacing on hardware before broadening the chapter.
