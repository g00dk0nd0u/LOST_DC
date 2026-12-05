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

Fixed 30 Hz accumulator, capped wall-clock delta, frame-independent velocities/resources. Render interpolation follows the camera. UI, important dialogue, inactivity and graphics interruption suspend simulation. Ten active seconds between autosaves. The visitor's rules are independent of Three.js and tested with explicit time steps. No network access during gameplay.

Navigation is a bounded uniform-cost search on a 0.5-unit grid. Maps are small; searches run on destination changes, never each frame. Grid endpoints are checked against expanded rectangular collision solids. Axis-separated movement allows sliding along walls. Characters do not block the player's navigation in M1. More complex floors will need navigation regions and level transitions.

## Persistence

The original storage key `last-shift.save.v1` is retained after the LOST_DC title change so existing preview saves continue to work. It stores player position, resources, story stage, choice, trust, discovery list, inventory, transcript and generator budget. Version 1 is the initial schema; there is no legacy version to migrate. Unsupported versions and corrupt coordinates/resources fall back safely to a new shift. Future versions require a migration function plus fixtures. The hostile patrol resets on reload intentionally; story state and player resources persist. Settings are separate local storage keys (text speed); reduced motion and audio currently apply to the session only. Storage failure produces a visible status rather than claiming success.

## Performance

A controlled small drawing buffer, no antialiasing, shared box geometry and color materials, no shadow maps, two scene lights, flat light pools, small generated textures and fixed bounded navigation. Labels update every third rendered frame. The renderer has a disposal path; no scene transitions allocate continually. The 660 floor tiles share one InstancedMesh with per-instance colors. Room props still use many draw calls: batching static props and atlas packing are next optimizations. The renderer requests low-power preference. No object pooling is needed for this chapter's fixed population.

## Sanitized model imports

Room metadata, navigation solids and visual prop descriptors are separate typed data. Today collision descriptors are derived from fictional walls/props; future imported visual meshes must not become collision automatically. Define an adapter delivering visual GLB scenes, coarse collision rectangles/meshes, room IDs/bounds, equipment IDs and explicit navigation transitions. Revit/Rhino/AutoCAD/IFC export and sanitization are out of scope. Never import a real sensitive facility arrangement into this fictional game.

## Future offline support

The compiled app is static and needs no API. A service worker, install manifest, cache version policy and update handling are planned for M5. This build is not claimed as an installable PWA or guaranteed offline on first load. No telemetry, remote fonts or runtime external assets.

## Test harness

Only Vite development mode with `?test=1` exposes a simulation harness. Browser acceptance tests drive real DOM touch actions and collision-aware paths, fast-forwarding fixed steps on long walks. The production build has no harness. Unit tests exercise AI and save data. Chromium software rendering is not a substitute for Safari/iPhone performance verification.

## Static hosting

Vite emits relative asset URLs (`base: "./"`) so the same build works at the Cloud root and the GitHub Pages project subpath `/LOST_DC/`. `scripts/check-pages.mjs` serves the production output under that prefix without a root fallback and exercises the real UI in Chromium. `.github/workflows/pages.yml` tests/builds main, uploads only `dist`, and deploys through the GitHub Pages environment. Pages must first be enabled with Source = GitHub Actions. No backend or custom domain is required.
