# Kyushu main building · ground floor

Original block study, before implementation. North is up. Dimensions are game units.
Every hall is 26 × 26. The first entrance opens onto A's relay aisle, so the
opening shift uses the front edge of one hall. Later exploration runs south.
The stair in Reception serves the existing upper-floor functions.

```
                  WEST                 EAST
                         ┌───────────────┬─────────┐
                         │ Receiving dock│ Unpack  │  z −23
                         ├───────────────┼─────────┤
                         │               │ Staging │
 ┌─────────┬──────┬──────┤    HALL A     ├─────────┤  z 0
 │Reception│ NOC  │ MMR  │  relay aisle  │         │
 ├─────────┴──────┴──────┤               │         │
 │ Staff concourse       ├───────────────┤  z 13   │
 ├─────────┬──────┬──────┤               │         │
 │ Lounge  │ Crew │ Aux  │    HALL B     │         │
 └─────────┼──────┴───┬──┤               │ Freight │
           │ UPS      │  ├───────────────┤ gallery │  z 39
           ├──────────┤  │               │         │
           │ Cooling  │ S│    HALL C     │         │
           │ gallery  │ v│               │         │
           ├──────────┤ c├───────────────┤         │  z 65
           │ Electrical  │               │         │
           │ plant    │  │    HALL D     │         │
           └──────────┴──┴───────────────┴─────────┘  z 91
```

Review: A–D form the largest aggregate use (2,704 square game units).
The plant occupies a continuous 20 × 69 strip including its service aisle.
A northwest delivery court feeds receiving, unpacking and the freight gallery.
Freight reaches each module from its east edge. The west staff entrance stays
on the short Day 1 loop. An inter-hall door connects A and B for the detour.
The module count and all proportions are authored for the game.

References: Hawkins\\Brown, *Stevenage Elevate Quarter*, printed pp. 107–109
(PDF sheets 14–16), [ground plans and two-storey sections](https://docs.planning.org.uk/20251223/235/T7H72HPHMFU00/7tvgolwymbespm6q.pdf#page=14).
Both proposals repeat halls, give substantial space to supporting plant and
distinguish reception from large-vehicle handling. Vertical plant and the
upper level matter to the building mass. Supporting precedents:
[Ishikari modular design](https://datacenter.sakura.ad.jp/location/ishikari/),
[ZED Ishikari equipment section](https://www.taisei-design.jp/de/works/2024/img/ph_zed_03.jpg).

## Measured floor areas

| Ground floor only | Previous draft (a99d812) | Revision |
|---|---:|---:|
| Bounding rectangle | 42 × 29 | 62 × 114 |
| Indoor footprint | 1,148 | 5,688 |
| Reachable indoor tile centers | 966 | 4,842 |

All lengths and areas use game units. The stepped footprint excludes outside
courts and upper floors. Sample centers of unit tiles at half-integer X/Z,
using the normal 0.24 player radius. Flood from the Reception spawn tile to
four neighbors only when the swept segment is clear; allow crossing the yard
but count only indoor tiles. All clear ground-floor tile centers were reached
in both versions. The net ratio is 5.01. Rack banks, walls and machinery are
included in the collision check. The [scale drawing](ground-floor.svg) uses
the same room, wall and furniture coordinates as the in-game map. Its long
axis runs across the screen.

A–D identify the four technical halls. U/M/E are UPS, cooling and electrical
plant. S is the plant service aisle. LD/UP/ST/FG mark receiving, unpacking,
staging and the freight gallery. Pale lines are walls, dark blocks equipment.

## Production play evidence

[Live floor map](map.png) · [Hall C](hall.png) · [Cooling gallery](plant.png) · [Receiving dock](dock.png)

Chromium touch emulation, production bundle, ordinary New Game and map walking.
The 390 × 844 run reached Day 2 in 41.7 seconds and the 844 × 390 run in 56.1
seconds from opening the page, including scripted taps, dialogue and puzzle
input. These are automation timings, not expected human completion times.
The landscape run continued on foot to each photographed space. Neither run
used a debug API or edited player coordinates. The PR #9 build's Day 1 save
also resumed via Continue. Local checks passed: 73 logic tests, 32 browser
tests, TypeScript, production build and Pages subpath startup in both orientations.

## Receiving yard revision

The exterior court and the raised middle shutter now meet at the north wall.
Bay 2 is open at grade. The two other shutters carry offline signs and remain
solid. The floor map marks the open threshold in green and closed bays in red.
The normal movement regression starts in the lounge, crosses the yard into
the court, passes through receiving, unpacking and staging, then enters each
hall from its freight-side aisle. A second regression restores an old save
standing in the former side doorway to the receiving floor.

[Exterior court](apron.png) · [Dock interior](dock.png) ·
[English portrait](map.png) · [English landscape](map-landscape.png) ·
[Japanese portrait](map-ja-390.png) · [Japanese landscape](map-ja-844.png)
