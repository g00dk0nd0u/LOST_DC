# LAST SHIFT
### Seven Days in Kyushu

An original, mobile-first blackout RPG. A fictional AI data center in rural Kyushu loses its connection to the world. Four colleagues, a stranger in the corridor, and one very determined kettle stand between you and a long night.

## Play the opening chapter

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. All game assets are generated locally; play requires no account, backend, telemetry, or external asset service. A WebGL-capable browser is required. Landscape is recommended; portrait works too.

Drag the left stick or tap the floor to walk. The Map also provides collision-aware “walk here” routes. Use the large star button to talk, hold Run to sprint, and toggle night vision when you need it. Pinch/scroll to zoom. Keyboard: WASD/arrows, E, N, Shift, Escape.

### Chapter route

1. Read the opening and talk to **Mara in Reception**.
2. Cross the corridor carefully. The visitor can spot and pursue you. Night vision improves visibility but drains battery.
3. Find **Iman in Auxiliary Power**. Match the three fictional signals (II, I, III) to restore the emergency communications link.
4. Return to Mara. Choose how the dispatcher should account for the family at the gate.
5. Find **Eli in the Staff Lounge** and share soup. Recover HP and battery; reach the chapter checkpoint.
6. Reload to resume. Progress saves after story events, every ten active seconds, and when leaving the application. Save manually in Pause as well.

Ren in Network Operations has optional conversations, including a clue that should not be mistaken for proof of sabotage. Talk to every colleague; all four have portraits, three choices, and personal concerns.

## Implemented

- Six continuously connected original 3D axonometric rooms, retro pixel rendering, generated 24×32 character art, architectural props, collision, responsive camera and proximity wall cutaways.
- Analog touch stick, floor navigation, map routing, sprint, zoom, context interaction, night vision, compact journal/pack/field notes and pause controls.
- Opening scene, four named adult colleagues, branching external dialogue data, typewriter/skip/text speed, replayable conversation history, a consequence reflected in the ending.
- One hostile visitor: suspicion, alert, pursuit, search and patrol return, readable flashlight zone, abstract nonlethal HP loss.
- HP, stamina, night-vision battery, active time, initial 72-hour generator budget; one abstract restoration puzzle; soup recovery; saved chapter ending.
- Versioned, validated local storage, inactivity pause, reduced visual motion option, opt-in generated ambient hum.

This is an M0/M1 vertical slice, not the complete seven-day game. It takes roughly 5–12 minutes including optional dialogue; the eventual 2–4 hour target requires later chapters and playtesting. See [roadmap](docs/ROADMAP.md).

## Verify

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Browser tests use `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` to another installed compatible Chromium executable. CI installs Playwright Chromium and passes its executable path. Tests capture all five requested viewports in `docs/gameplay-*.png`; Chromium screenshots are not iPhone hardware verification.

## Engineering notes

Game rules live in `src/game`; room/collision/prop data in `src/data/world.ts`; structured dialogue in `src/data/dialogue.ts`; original procedural art and Three.js rendering in `src/render`. DOM interface orchestration is in `src/main.ts`. [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md) explains the current tradeoffs and extension points.

All layouts and interactions are fictional gameplay abstractions. The game teaches general concepts, never real infrastructure operations. Contemporary GPU manufacturer specifications are intentionally absent until verified sources are available.

## Repository provenance

The requested remote returned 404 through both Git and the connected GitHub API at task start. No remote HEAD could be verified. Development began from an explicitly local empty baseline (`3b0d134`) on `dev/opening-chapter`; this is not represented as the remote HEAD. Publishing the branch and PR requires access to the requested repository.
