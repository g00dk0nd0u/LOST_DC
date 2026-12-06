# M2 visual and playtest evidence

These are browser captures of the running game. The chapter walkthrough uses accelerated automatic walking between landmarks, with each story choice and destination exercised through the game UI. The separate flashback clip starts from a prepared late-game location and uses normal-speed touch movement and dialogue. Browser recordings omit the audio track. In the game, turn on Sound and use the independent Music and Effects controls in Pause.

| Earlier opening | M2 rainy opening |
| --- | --- |
| ![M1.1 opening](../m11/11-intro-english.png) | ![M2 opening](day-1.png) |

| Chapter | Location | Scene |
| --- | --- | --- |
| Day 1 | [Rainy arrival](day-1.png) | The blackout |
| Day 2 | [Stranded shuttle](world-2.png) | [Ren’s decision](day-2.png) |
| Day 3 | [Roadside shelter](world-3.png) | [Arai and the neighbors](day-3.png) |
| Day 4 | [Client floor](world-4.png) | [Mara’s record](day-4.png) |
| Day 5 | [Remembered laboratory](world-5.png) | [Ethan’s bench](day-5.png) |
| Day 6 | [Research records](world-6.png) | [Lina’s comparison](day-6.png) |
| Day 7 | [Isolation gallery](world-7.png) | [The Array](day-7.png) |

[Convoy ending](ending-convoy.png) · [Archive ending](ending-listen.png) · [Japanese portrait layout](portrait-jp.png)

[Campaign walkthrough](campaign.mp4) · [Normal-speed playable flashback](flashback.mp4)

See [the narrative and provisional explanation](NARRATIVE.md) and [technical notes](ARCHITECTURE.md).

## Test results and frame pacing

- TypeScript, 22 Vitest tests, 13 Playwright tests and the production build passed. The browser suite includes touch-only checks at 390×844, 844×390, 430×932, 932×430 and 1366×768. The production path smoke test passed under `/LOST_DC/` in both mobile orientations.
- The Data Hall comparison uses the same controlled checkpoint as the M1.2 performance notes. The table samples 60 animation-frame intervals per scene in headless Chromium with SwiftShader in a two-CPU Cloud container. It records observed frame pacing rather than hardware GPU time.

| Scene and viewport | FPS | p95 interval | Draw calls |
| --- | ---: | ---: | ---: |
| Data Hall, 844×390 | 7.7 | 166.7 ms | 44 |
| Data Hall, 390×844 | 7.1 | 183.3 ms | 28 |
| Roadside shelter in rain, 844×390 | 17.1 | 83.3 ms | 19 |
| Remembered laboratory, 844×390 | 23.7 | 66.7 ms | 18 |

The Data Hall remains near the M1.2 software-rendered baseline of 7.8 FPS in landscape and 7.4 in portrait. The per-surface flashlight calculation remains costly. 30 FPS and physical iPhone Safari performance are unverified. Vite reports a single JavaScript chunk of about 658 kB, or 192 kB gzip. The campaign's asset and audio treatment is focused on the documented scenes. Richer environmental SFX, full animation variants, additional side stories and a physical phone profile remain future work.
