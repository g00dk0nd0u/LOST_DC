# Technical architecture

## Local development

Install Node.js 22 and run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000` in a WebGL-capable browser. Run the checks in the [test plan](TEST_PLAN.md) before submitting changes. The browser checks default to `/usr/bin/chromium`. Set `CHROMIUM_PATH` if Chromium is installed elsewhere. See the [GitHub Pages guide](GITHUB_PAGES.md) for deployment and troubleshooting.

## Runtime and boundaries

TypeScript + Vite + Three.js/WebGL; no framework or backend. DOM overlays handle accessible text and responsive controls. Production dependency: Three.js only.

| Concern | Current location | Contract |
| --- | --- | --- |
| State, survival, quest transitions, save validation | `src/game/state.ts` | Pure operations on serializable state; storage wrapper at boundary |
| Navigation | `src/game/navigation.ts` | Deterministic half-unit grid breadth-first path search |
| Room, visual prop and collision metadata | `src/data/world.ts` | Typed original fictional coordinates, solids and room identifiers |
| Story content | `src/data/dialogue.ts` | Structured conversations and choices; no renderer dialogue strings |
| Rendering, camera, labels, cutaways | `src/render/scene.ts` | Reads state/guard; owns Three objects and disposal |
| Art | `src/render/assets.ts` | Locally generated pixel sprites, portraits, tile texture |
| Input, DOM, dialogue presentation, audio lifecycle | `src/main.ts` | UI orchestration, fixed-step loop, browser lifecycle |

This small slice deliberately co-locates related mechanics. Future chapters should extract UI controllers, input, audio, quest engine and AI from orchestration rather than continuing to grow `main.ts`.

## Simulation

Fixed 30 Hz accumulator, capped wall-clock delta, frame-independent velocities/resources. Render interpolation follows the camera. UI, important dialogue, inactivity and graphics interruption suspend simulation. Ten active seconds between autosaves. The visitor state machines in `src/game/chase.ts` are independent of Three.js. The same collision rectangles gate sight rays, movement, manual doors, pathfinding and beam clipping. Repathing is rate limited and search uses the last position an enemy saw. Difficulty and game-time tuning live in `src/game/tuning.ts`. No network access during gameplay.

Navigation is a bounded uniform-cost search on a 0.5-unit grid. Maps are small; searches run on destination changes, never each frame. Grid endpoints are checked against expanded rectangular collision solids. Axis-separated movement allows sliding along walls. Characters do not block the player's navigation in M1. More complex floors will need navigation regions and level transitions.

M1.2 seeds the navigation grid from a clear segment connecting the player's actual position to a free node. A single flashlight descriptor supplies world origin, direction, range and cutoff to the simulation and WebGL shader. The renderer supplies nearby occluder rectangles through a float data texture and intersects them per fragment. Raised surfaces receive light on the nearest face. Floor visibility uses the same footprint and endpoint convention as sight tests. Human turns are rate-limited, and search can only work from the last visible position. Audio settings persist across reloads. Trusted first touch, click or key activation resumes enabled audio.

## Persistence

Version 2 uses `last-shift.save.v2` and reads the previous key when necessary. Migration converts the old elapsed seconds to the game minutes shown by the former UI, recomputes fuel from the unified clock and preserves chapter progress, inventory, transcripts and resources. When added obstacles cover an old coordinate, the migrated arrival position is Reception. The active chase and temporary doors reset on reload. Language and sound settings use separate keys. Transcripts store English source content and localize on display, so no parallel save files are needed.

## Performance

CSS-density phone buffers, capped desktop output, no antialiasing or shadow maps, two scene lights, fixed-size atlas and floor texture sets, and flat light pools. Static geometry uses a shared instanced color batch. Floor tiles batch by room material and walls use one colored mesh per independently lowered segment. Dynamic beam buffers are reused and updated up to 24 Hz. DOM gameplay labels update at 10 Hz and only write changed strings. No runtime network access is required.

## Sanitized model imports

Room metadata, navigation solids and visual prop descriptors are separate typed data. Today collision descriptors are derived from fictional walls/props; future imported visual meshes must not become collision automatically. Define an adapter delivering visual GLB scenes, coarse collision rectangles/meshes, room IDs/bounds, equipment IDs and explicit navigation transitions. Revit/Rhino/AutoCAD/IFC export and sanitization are out of scope. Never import a real sensitive facility arrangement into this fictional game.

## Future offline support

The compiled app is static and needs no API. A service worker, install manifest, cache version policy and update handling are planned for M5. This build is not claimed as an installable PWA or guaranteed offline on first load. No telemetry, remote fonts or runtime external assets.

## Test harness

Only Vite development mode with `?test=1` exposes a simulation harness. Browser acceptance tests drive real DOM touch actions and collision-aware paths, fast-forwarding fixed steps on long walks. The production build has no harness. Unit tests exercise AI and save data. Chromium software rendering is not a substitute for Safari/iPhone performance verification.

## Static hosting

Vite emits relative asset URLs (`base: "./"`) so the same build works at the Cloud root and the GitHub Pages project subpath `/LOST_DC/`. `scripts/check-pages.mjs` serves the production output under that prefix without a root fallback and exercises the real UI in Chromium. `.github/workflows/pages.yml` tests/builds main, uploads only `dist`, and deploys through the GitHub Pages environment. Pages must first be enabled with Source = GitHub Actions. No backend or custom domain is required.

## Campus traversal

The yard and main floor share one continuous navigation area. The raised second and third cutaways use distinct world zones, with explicit stair landings connecting them. Coordinates, rendering elevations, rectangular boundaries, decor and map tabs are defined in `src/data/campus.ts`. Navigation stays on the current floor until the player uses a staircase. Active visitor AI is concentrated on the first floor. Outdoor power assets are fictional scenery and notes.
