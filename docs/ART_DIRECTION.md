# Art direction

LOST_DC takes place in a working facility in rural Kyushu. The opening sits between familiar everyday routines and something suddenly strange. A quiet kettle, a receipt on a crate, a corridor flashlight and a room full of sleeping equipment give the setting its character.

## References and decisions

- **MOTHER 2 / EarthBound** pairs a clear street plan with compact characters, readable shop signs and unexpected ordinary objects. In LOST_DC, silhouettes and room furnishings identify the route, and people respond to a blackout with their own habits and sense of humor. [Nintendo overview footage](https://www.youtube.com/watch?v=KXQqhRETBeE), [Onett screenshot](https://www.imdb.com/title/tt0208332/).
- **MOTHER 3** uses a few clear colors per material, articulated industrial equipment and sharply separated details. The laboratory still has an understandable floor plan even with a lot of machinery. LOST_DC uses its own cabinet grilles, coolant lines, coupling valves, rack headers and floor markings, against a quieter nighttime palette. Characters have compact limbs, several walk and run frames, and separate portraits. [Nintendo character and setting material](https://www.nintendo.co.jp/n08/a3uj/index.html), [laboratory gameplay example](https://note.com/brave_emu1051/n/nbf8de5fd4616).
- **Among Us** informs the legible room connections and immediate awareness cues. LOST_DC signals suspicion, discovery, searching and escape using readable symbols and distinct audio.

All game art, maps, portraits, sprites, interfaces and music are original. Reference images were viewed for study only.

## Visual language

Plum wall trim and muted indigo passageways set off the warm peach and ochre Staff Lounge. The Data Hall uses blue-gray floor modules, dark rack faces, a subdued teal network cabinet and copper GPU coolant lines. Network Operations has its own wall of green-gray monitors, Auxiliary Power uses painted cabinets and a darker UPS, and Staging is populated with pallets, cartons and a cart. Personal objects and the opening kettle link the public foyer to the staff spaces.

The intro uses three original pixel panoramas of the rice fields and campus, from dusk through complete blackout to the emergency lights. A next-scene button makes each panel readable at the player's pace. Players may enter the chapter from any scene. English and Japanese dialogue and UI use the same presentation and save.

The orthographic world uses actual 3D walls, furniture, varied room sizes and architecture. Animated 32 px characters draw from a shared nearest-filtered atlas. Portraits are composed at 56 px. Floor and equipment art use small motifs with deliberate edge colors, stripe spacing and restrained highlights. Phone drawing buffers run at CSS pixel density, with a capped buffer for large screens. The pixel style comes from the originals and nearest sampling. The screenshot comparison shows the finer outlines after lifting the previous coarse screen reduction. Large room labels and scanline overlay were removed.

The camera stays at one angle. The second floor uses muted blue-green machines and amber workshop furniture. Higher up, office wood and violet upholstery give way to blue fiber cases and a view from the terrace. The yard reads from the painted road, booth, warm lamps, vented generator enclosures, rounded tank and ribbed switchgear. Near foreground walls lower along the player's view ray, and the player remains readable when a rack crosses the sightline. The zoom backs out moderately during a chase, except with reduced motion enabled. Warm floor pools, cabinet status accents and small contact shadows anchor objects. Night vision changes light and palette toward green. Human beams use the same game-world rays as the AI. Mugi's audible attention radius is depicted separately.

## Representative playable area

The corridor connects the Data Hall, Staff Lounge, Reception and Auxiliary Power by walkable doors and side routes. The relay tile gives the player a reason to enter the darker room and cross the central corridor under pressure. The recovery location preserves a warm visual pause.

See the [before/after and actual gameplay captures](m11/README.md). Future art work includes more bespoke room props and animations, richer interstitial scenes, and physical iPhone playtesting.

M1.2 lowers the blackout ambient and directional light by about 62%. A short cool player light preserves nearby silhouettes, amber emergency fixtures light small areas, and enemy flashlights cast warm light onto floors, equipment and walls. Fixtures use a small pool of shared point lights. Night vision uses a higher green fill to reveal navigation and silhouettes while the visor has charge. See the [blackout and chase captures](m12/README.md).
