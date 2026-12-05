# Test plan and acceptance evidence

## Commands

`npm run typecheck` · `npm test` · `npm run build` · `npm run test:e2e`

M1.1 runs sixteen unit tests and ten Playwright scenarios. The suite covers all five viewport sizes, both languages, pursuit and retry, input cancellation, charging, and traversal of the yard and both upstairs levels. The browser runner uses installed Chromium; CI installs its own Playwright-compatible executable.

## Acceptance mapping

| Criterion | Evidence |
| --- | --- |
| TypeScript and production bundle | Typecheck and Vite production build |
| Frame-independent resources | One 10-second update compared with 300 fixed steps; battery exhaustion disables night vision |
| Collision | Unit tests prevent wall/furniture penetration; all six navigation destinations produce paths containing only legal points |
| Meaningful dialogue | Browser chooses neighbor inclusion; trust becomes 2 and choice survives reload |
| Hostile detection/pursuit | Unit simulation enters pursuit, loses sight, searches and returns; browser verifies pursuit state |
| Night vision | Touch toggle on/off; browser observes battery decrease |
| Restoration | Touch-only signal matching updates stage and changes Iman's dialogue |
| Recovery | Soup interaction yields 100 HP and a reachable chapter checkpoint |
| Saving/resuming | Reload preserves chapter completion and choice; unit round-trip compares all state fields |
| Invalid saves | Malformed JSON, unsupported versions, invalid coordinates and out-of-range HP rejected |
| Mobile movement | Touchscreen map routes use collision-aware navigation; separate CDP touch drag drives virtual stick |
| Pause/inactivity | Menu stops elapsed time; document visibility event stops simulation |
| Assets/console | Each viewport sequence collects page errors, console errors and HTTP failures; expects none |
| Overflow | Document width stays within viewport; visual screenshots and menu interaction checks |

The browser harness accelerates long walks through real fixed-step movement along computed paths. It does not teleport or grant quest stages in the five chapter tests. The separate pursuit test positions the player to isolate detection. All story actions and mini-game inputs use the DOM. The harness exists only in development with `?test=1`.

## Viewports and screenshots

- [390×844 portrait](gameplay-390x844.png)
- [844×390 landscape](gameplay-844x390.png)
- [430×932 portrait](gameplay-430x932.png)
- [932×430 landscape](gameplay-932x430.png)
- [1366×768 desktop](gameplay-1366x768.png)

Inspect actual renders for art consistency, control overlap, legible portraits/text, clean upscaling and context cues. Browser captures validate CSS/layout and WebGL software rendering, not real iPhone hardware, Safari compatibility, thermal behavior or safe-area behavior on a physical device.

## Manual follow-up before production

Play without the harness on iPhone Safari in both orientations; close/reopen mid-quest; test low battery/low stamina and privacy storage restrictions; confirm multi-touch sprint plus joystick; test notch safe areas and interrupted audio; profile GPU timing and sustained frame pacing. Conduct narrative playtests for the visitor's readability and the three head-count choices. Full keyboard-free assistive-technology access needs further design.

## Scope limits

No tests claim the planned seven-day game, multiple rescue routes, full facility simulation, room containment, PWA installation or unimplemented GPU specifications. CI is authored but cannot be claimed as hosted/passing until repository publication succeeds.

## Recorded local result

The implementation has passed six Vitest tests and all six Playwright tests across the requested viewport matrix. TypeScript and the production build pass. A separate production-bundle smoke check opened the chapter, interacted with Mara and enabled night vision with zero console/page errors; all resource requests stayed on the local origin and the development test harness was absent. See PERFORMANCE.md for measured observations. The GitHub Actions workflow runs on pushes and pull requests; hosted results are tracked on the initial PR.

## GitHub Pages production smoke check

After `npm run build`, run `npm run test:pages`. This serves only `/LOST_DC/` and its production files, checks portrait and landscape, opens the story and Mara conversation, rejects console/page/HTTP errors, verifies all requested resources stay under the project prefix, and confirms the development harness is absent. The Pages workflow runs this plus the full type/unit/browser checks before deploying. A successful local smoke check does not claim the public site is already live.


## M1.1 coverage

- Brief suspicious and alert sightings expire. Sixteen headings spanning a full turn share the same simulated and visible beam vectors. An actual wall blocks sight.
- Regional escalation activates another visitor. Pursuers use collision-aware movement, search from their last contact, and eventually return. Mugi responds to running and consumes one cracker distraction.
- Tags can reduce HP to zero. A retry preserves stage and charges game time. Generator depletion uses the same clock as the HUD. Battery does not refill when switched off, and the lounge dock explicitly recharges it.
- Chromium touch tests drive two simultaneous contacts for the stick and sprint, cancel them, and verify automatic movement stops when the stick takes over. The story tests cover relay pickup, Iman's puzzle, Mara's decision, Eli's recovery and reload.
- The EN/JP test walks the illustrated intro, changes language, opens Japanese dialogue, advances the story choice and reloads. The localization unit test checks all story dialogue branches.
- The campus test walks through the yard gate, uses both staircases, visits the second-floor mechanical room and resumes on the third-floor terrace.

See [the M1.1 comparison and actual gameplay captures](m11/README.md).

## M1.2 stealth regressions

- Assert that a walk can start beside the Reception desk when the rounded grid cell is blocked.
- Compare sampled Chromium pixels with detection in the same world coordinates. The beam brightens the near floor and wall face while the far side stays dark. Unit sight tests cover all headings, rack occlusion and closed doors.
- Check suspicion decay, reaction delay, last-sighting memory, return to patrol, chase speeds, Mugi's audible range and a shared tag cooldown.
- Use a real mobile canvas tap and normal game time to escape pursuit on foot. Exercise capture, retry, save/load, multi-touch and completion in the browser suite.
- Resume a save with audio enabled, verify that a synthetic event cannot unlock sound, and use the first trusted touch to wake Web Audio.

See [captures, timing and limitations](m12/README.md).
