# Main building ground floor

![Ground floor drawn from game collision geometry](ground-floor.svg)

West is up, north is left. The four 26 × 26 halls have independent access on two faces. Follow the amber freight gallery from staging to the east face of the destination hall. On its opposite face, follow the matching green vestibule to the outdoor west walk. Each vestibule opens into three separately accessible rooms. For example, EC, UC and MC contain electrical, UPS and cooling equipment for Hall C. The westward arrows lead outdoors. Staff use Reception and the concourse between service groups A and B. The Day 1 relay remains near the staff entrance to Hall A.

[Room adjacency and access faces](adjacency.md) · [Functional diagram](functional-study.svg)
![Three routes on the collision plan](routes.svg)

Regenerate both scale sheets with `node scripts/draw-main-building.mjs`.

## Scale comparison

| Ground floor, game units | First draft a99d812 | Loading court 2707c3f | Hall-specific plant |
|---|---:|---:|---:|
| Bounding rectangle | 42 × 29 | 62 × 114 | 62 × 114 |
| Indoor footprint | 1,148 | 5,688 | 6,768 |
| Reachable indoor tile centers | 966 | 4,842 | 5,616 |

Counts use unit tiles centered at half-integer coordinates and the normal 0.24 player radius. Starting at Reception, the flood follows clear swept segments between neighboring centers and can cross outdoor circulation. Only indoor centers count. In the new layout all 5,616 clear indoor centers are reachable. Each of the four halls has eight continuous rack banks. The upper floor remains accessible from the existing stair.

## Design references

Hawkins\\Brown's Stevenage DC1 and DC2 proposals repeat large halls with substantial support space and separate visitor and delivery functions. The adjacent sections show a two-storey building. The fictional footprint, doors, hall-specific service groups, game dimensions and walking routes were designed for LOST_DC. [Ground-floor plans, PDF sheets 14–15, and section on sheet 16](https://docs.planning.org.uk/20251223/235/T7H72HPHMFU00/7tvgolwymbespm6q.pdf#page=14)

Ishikari illustrates repeatable modules and the space required for cooling equipment. [Sakura Internet facility description](https://datacenter.sakura.ad.jp/location/ishikari/) · [Taisei Design equipment section](https://www.taisei-design.jp/de/works/2024/img/ph_zed_03.jpg)

## Game views

[English portrait map](map.png) · [English landscape map](map-landscape.png) · [Japanese portrait](map-ja-390.png) · [Japanese landscape](map-ja-844.png)

[North delivery court](apron.png) · [Receiving](dock.png) · [Hall C](hall.png) · [Service vestibule C](service-c.png) · [Cooling plant C](plant.png)

## Touch floor plan

Choose **Explore floor plan** on the First Floor map. The full-screen view shows the current room and Day 1 destination. Zoom in and swipe to inspect an area. Tap a room to see its name, then choose **Walk here** to start walking. **Back to map** restores the room list and **Resume game** returns directly to play.

[English landscape detail](map-detail-en-844.png) · [Japanese landscape detail](map-detail-ja-844.png) · [English portrait detail](map-detail-en-390.png) · [Japanese portrait detail](map-detail-ja-390.png)
