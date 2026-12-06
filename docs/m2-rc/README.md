# M2 release candidate

## Matching camera captures

The before images are from PR #4 at `aec9f8d`. Each pair uses the same orthographic view and player position. These are prepared visual fixtures, separate from the normal production playtest.

| Existing scene | Before | Release candidate |
| --- | --- | --- |
| Rainy campus arrival | ![Arrival before](arrival-before.png) | ![Arrival RC](arrival-rc.png) |
| Dark Data Hall | ![Hall before](hall-before.png) | ![Hall RC](hall-rc.png) |
| Staff Lounge | ![Lounge before](lounge-before.png) | ![Lounge RC](lounge-rc.png) |
| Historical laboratory | ![Laboratory before](laboratory-before.png) | ![Laboratory RC](laboratory-rc.png) |
| Array encounter | ![Array before](array-before.png) | ![Array RC](array-rc.png) |

The main visual changes are switching lighting circuits, a working handheld screen, position- and input-responsive Array patterns, and short pixel epilogues. The existing campus, authored surfaces and silhouettes carry over.

## What changed

- Iman's adult daughter and her first night shift preserve the seven-minute discrepancy. The radio, handheld and Eli dialogue also establish adult participants in English and Japanese.
- The chapter is the story sequence. The campus calendar starts at 19:14 on Day 1. Generator fuel expires after exactly 72 elapsed hours, at 19:14 on Day 4. The Chapter 3 decision plans finite reserves. When a chapter runs late, the next chapter waits for the next real 07:00 instead of rewinding time. The HUD distinguishes a later calendar day from the chapter number. Walking in the remembered lab suspends present-day consumption.
- Facility lights and indicators are grouped by independent, essential, cooling and IT supply. Reserve loads are dimmer and selective. Offline main circuits are dark and quiet, but local cells, the emergency lamps specifically tagged independent, and flashlight rays still work. External power changes the whole campus atmosphere. The room-powered sound bed follows the same ledger.
- A late Data Hall scene uses a saved record on a battery-powered reader when the rack is off. Helping the neighbors also gives players the option to read Iman's copy in the Staff Lounge. Later dispatches can travel by runner. The Array's observation equipment has a separate supply, distinct from active campus IT.
- Regional alert and temporary door states expire overnight. On Chapter 3 the Cart Collector searches the far rack aisle while Mugi still patrols near the entrance. Jun spends the rest of that chapter helping at the shelter if you start a passenger list together. Chapter 4 switches Koga and Jun to different routes. Shared supplies and other choices can neutralize specific later encounters. The player speed advantage, dog behavior and exact flashlight sight remain in place. Detection checks floor elevation.
- Completion freezes failure and survival changes. Pause provides the current Git revision, replay of the selected ending and the existing new-shift confirmation. The localized version-3 save schema still reads prior supported saves.

## Validation scope

The existing full production campaign retains ordinary-speed touch navigation and all five earned endings. Separate production fixtures exercise Japanese SURVIVAL at energy boundaries and capture/retry. Unit tests cover the actual fuel deadline, delayed dawn, memory-time suspension, reserve loads, and patrol progression.

The performance tests use Chromium SwiftShader, not a physical iPhone. The route benchmark is a controlled scene fixture, while the sustain sample walks between two real rack aisles for 30 seconds before measuring again. The pursuit sample reports how many of the 61 frame timestamps were in active pursuit.

## Power and handheld examples

[Generator](power-generator.png) · [Reserve](power-reserve.png) · [Offline](power-offline.png) · [External restoration](power-restored.png) · [Handheld in Japanese portrait](handheld-portrait.png)

## Frame pacing

Each sample covers 60 rendered frames. The pre-RC and RC tests use the same CPU software renderer and initial camera checkpoint. Adaptive resolution retains its existing 52% lower bound. Intervals are requestAnimationFrame timings with a render-count check.

| Data Hall case | Landscape FPS / p95 / buffer | Portrait FPS / p95 / buffer |
| --- | --- | --- |
| Pre-RC, repeat measurement | 23.4 / 66.7 ms / 439×158 | 25.0 / 66.7 ms / 237×454 |
| RC, exploration | 22.9 / 66.7 ms / 513×184 | 27.3 / 66.6 ms / 237×454 |
| RC, active pursuit | 22.9 / 66.7 ms / 439×158 | 24.3 / 66.7 ms / 237×454 |
| RC, after 30 seconds of walking | 27.1 / 50.1 ms / 439×158 | 28.8 / 66.6 ms / 237×454 |

The RC landscape exploration sample uses a larger buffer with a small measured FPS decrease. In both pursuit tests, all 61 timestamps were in pursuit and neither run ended in capture. Reproduce with `node scripts/benchmark-quality.mjs http://localhost:3112 hall`, replacing `hall` with `pursuit` or `sustained` for those samples. These short software samples cannot establish battery drain or sustained performance on physical mobile hardware.
