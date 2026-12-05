# Performance observations

The production build is approximately 551 kB JavaScript / 146 kB gzip, plus 17 kB CSS / 4.6 kB gzip and a small HTML entry. All textures and sprites are generated on-device; no asset downloads follow startup. Vite reports its advisory for a JavaScript chunk above 500 kB. This is a warning, not a build failure.

A reception sample at 390×844 used a 195×351 drawing buffer, approximately 147 visible draw calls and 9,652 triangles. Floor tiles share one instanced draw. Geometry/materials are shared for repeated props. No shadow maps, postprocessing chain, antialiasing, external font loads or runtime APIs are used.

An initial 90-frame headless Chromium sample during concurrent acceptance tests averaged 54.3 ms between frames. This is a software-rendered Cloud measurement under competing load, not an iPhone frame-rate claim. It identifies frame pacing and static prop batching as follow-up work; it does not establish mobile readiness for commercial release. An isolated follow-up, if recorded below, is similarly limited to this environment.

Before M2 expansion: profile Safari on actual iPhones, batch more static props, throttle unchanged DOM HUD writes, measure texture/geometry allocation, and test sustained play/temperature. Maintain the controlled drawing buffer and bounded pathfinding. Add streaming and pooling only when the world grows enough to benefit.
