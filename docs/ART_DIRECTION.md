# Art direction

## Original visual language

Quiet indigo architecture, dusty lavender walls, slate floor tiles, biscuit-colored emergency accents, muted evergreen foliage, and warm workwear. Architecture is genuinely 3D under a fixed-angle orthographic camera. Characters are original 24×32 RGBA sprites billboarded into that space. No copied assets or externally hosted fonts are used.

The drawing buffer runs at roughly one-half to two-fifths CSS resolution, upscaled with `image-rendering: pixelated`. Textures use nearest-neighbor filtering. Anti-aliasing is disabled. DOM text stays at native resolution for readability. Lighting is deliberately restrained: ambient/directional light plus flat warm pools and a flashlight wedge rather than bloom. Night vision changes lighting and screen color visibly.

## Reusable asset vocabulary

`src/render/assets.ts` creates pixel floor textures and character art from deterministic drawing primitives. Uniform sprite pixel density, expressive faces, small badges, workwear details, Mara's bun, Ren's glasses, Iman's hair and Eli's cap make staff distinguishable. The same art generates dialogue portraits.

`src/render/scene.ts` builds desks, consoles, monitor walls, racks, crates, kitchenette, couch, vending machine and potted plants with shared box geometry/materials. Cedar silhouettes, a service road and abstract mountains place the campus in a rural landscape. Rack status details are decorative and fictional.

## Occlusion

No roofs obscure play. Front and divider walls are low; rear/perimeter walls provide volume. Nearby wall segments lower smoothly and their caps follow, exposing the player. Sprites depth-test against the architecture. The camera follows with easing and supports pinch/scroll zoom without rotating the projection.

## Remaining polish

M1 sprites use limited bob animation, not full directional walking sheets. The fixed flashlight wedge is an abstract readability device, not a physically accurate beam. Pools are painted geometry rather than dynamic shadows. More animation, denser room-specific storytelling, sprite atlas packing, selective instancing, footsteps and original music are production work. The art remains deliberately compact, never photorealistic or cyberpunk.
