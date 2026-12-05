# LOST_DC: playable opening chapter and project foundation

## Summary

Build an original mobile-first blackout RPG opening from scratch. Explore six connected 3D axonometric spaces, meet four colleagues, avoid a suspicious visitor, restore a fictional auxiliary radio link, decide how to account for neighbors awaiting rescue, and share soup before reaching a saved chapter checkpoint.

## Playable features

- Pixel-rendered Three.js cutaway facility with original procedural sprite portraits and room-specific furniture.
- Touch stick, floor pathfinding, map-assisted walking, sprint, night vision, pinch zoom, responsive DOM dialogue and pause.
- Four named adult NPCs, branching choices and history, a rescue-priority choice reflected in the ending, optional ambiguous clues.
- Visitor detection/pursuit/search/return, HP/stamina/battery, generator budget, one signal puzzle, recovery and validated local saves.
- Design/architecture/art/story/system/test documentation, Japanese README/play instructions, unit/browser tests and GitHub Actions workflows.
- GitHub Pages deployment from main with relative asset paths and a production subpath smoke test.

## Screenshots

![Portrait gameplay](https://raw.githubusercontent.com/g00dk0nd0u/LOST_DC/dev/opening-chapter/docs/gameplay-390x844.png)
![Landscape gameplay](https://raw.githubusercontent.com/g00dk0nd0u/LOST_DC/dev/opening-chapter/docs/gameplay-844x390.png)

## Validation

TypeScript check, six unit tests, production build and six browser tests. Browser chapter sequences cover 390×844, 844×390, 430×932, 932×430 and 1366×768, checking errors, navigation, dialogue consequences, restoration, recovery, chapter completion and reload. A separate browser test covers touch stick, pursuit and pause/inactivity. See TEST_PLAN.md for the precise boundaries. A production smoke test additionally verifies `/LOST_DC/` in portrait and landscape without the development harness. No physical iPhone testing performed.

## Limitations / remaining work

This is a short M1 opening, not a seven-day campaign. The visitor is one archetype; movement animation is minimal. Food/water/fatigue/morale, containment, full plant dependencies, broader encyclopedia/catalog, traitor resolution and multiple rescue routes remain planned. Audio is a synthesized optional hum. PWA/offline installation is not implemented. Saves use this browser's local storage and do not sync.

## Performance

Low-resolution drawing buffer, no antialiasing or shadow maps, shared geometry/materials, instanced floors and bounded navigation. The bundle includes Three.js and triggers Vite's 500 kB advisory; final measurements are recorded in PERFORMANCE.md. Chromium software-rendering measurements do not establish iPhone performance.

## Recommended next milestone

M2 expanded world, after focused on-device M1 usability/performance playtests. Carry the head-count decision into Day 2 and develop the next character scene before adding new survival meters.

## First publication

Set **Settings → Pages → Source = GitHub Actions**, then merge this PR. The `Deploy to GitHub Pages` workflow tests/builds main and publishes only `dist`. The expected project URL is https://g00dk0nd0u.github.io/LOST_DC/ after deployment succeeds. README and the complete initial implementation become visible on main when this PR is merged.
