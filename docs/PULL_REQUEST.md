# LAST SHIFT: playable opening chapter and project foundation

## Summary

Build an original mobile-first blackout RPG opening from scratch. Explore six connected 3D axonometric spaces, meet four colleagues, avoid a suspicious visitor, restore a fictional auxiliary radio link, decide how to account for neighbors awaiting rescue, and share soup before reaching a saved chapter checkpoint.

## Playable features

- Pixel-rendered Three.js cutaway facility with original procedural sprite portraits and room-specific furniture.
- Touch stick, floor pathfinding, map-assisted walking, sprint, night vision, pinch zoom, responsive DOM dialogue and pause.
- Four named adult NPCs, branching choices and history, a rescue-priority choice reflected in the ending, optional ambiguous clues.
- Visitor detection/pursuit/search/return, HP/stamina/battery, generator budget, one signal puzzle, recovery and validated local saves.
- Design/architecture/art/story/system/test documentation, unit/browser tests and GitHub Actions workflow.

## Screenshots

![Portrait gameplay](gameplay-390x844.png)
![Landscape gameplay](gameplay-844x390.png)

## Validation

TypeScript check, six unit tests, production build and six browser tests. Browser chapter sequences cover 390×844, 844×390, 430×932, 932×430 and 1366×768, checking errors, navigation, dialogue consequences, restoration, recovery, chapter completion and reload. A separate browser test covers touch stick, pursuit and pause/inactivity. See TEST_PLAN.md for the precise boundaries. No physical iPhone testing performed.

## Limitations / remaining work

This is a short M1 opening, not a seven-day campaign. The visitor is one archetype; movement animation is minimal. Food/water/fatigue/morale, containment, full plant dependencies, broader encyclopedia/catalog, traitor resolution and multiple rescue routes remain planned. Audio is a synthesized optional hum. PWA/offline installation is not implemented. Saves use this browser's local storage and do not sync.

## Performance

Low-resolution drawing buffer, no antialiasing or shadow maps, shared geometry/materials, instanced floors and bounded navigation. The bundle includes Three.js and triggers Vite's 500 kB advisory; final measurements are recorded in PERFORMANCE.md. Chromium software-rendering measurements do not establish iPhone performance.

## Recommended next milestone

M2 expanded world, after focused on-device M1 usability/performance playtests. Carry the head-count decision into Day 2 and develop the next character scene before adding new survival meters.

## Publication status

Prepared locally on `dev/opening-chapter`. The requested repository returned 404 to Git and the connected GitHub API; remote HEAD verification, push and PR creation remain blocked until access is available. This file is the prepared PR body, not evidence of an opened PR.
