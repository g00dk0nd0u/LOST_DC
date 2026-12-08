import { expansionAt, expansionRoomAt } from "./expansion";
import { interiorAt } from "./interiors";
import { districtAt } from "./region";
import {
  campusDoors,
  campusProps,
  campusRooms,
  campusWalls,
  withinCampus,
} from "./campus";

export type Rect = { x: number; z: number; w: number; d: number };
export type Room = Rect & {
  id: string;
  name: string;
  tag: string;
  color: string;
  entry: [number, number];
  description: string;
};
export const rooms: Room[] = [
  {
    id: "reception",
    name: "Reception",
    tag: "01",
    x: 0,
    z: 0,
    w: 10,
    d: 9,
    color: "#686a86",
    entry: [5, 7],
    description: "The paper crane on the desk survived the blackout.",
  },
  {
    id: "noc",
    name: "Network Operations",
    tag: "02",
    x: 10,
    z: 0,
    w: 10,
    d: 9,
    color: "#4c6e80",
    entry: [15, 7],
    description: "A wall of blank screens. One stubborn little green light.",
  },
  {
    id: "mmr",
    name: "Meet-Me Room",
    tag: "03",
    x: 20,
    z: 0,
    w: 10,
    d: 9,
    color: "#56647a",
    entry: [25, 7],
    description:
      "Every conversation with the outside world passes through here.",
  },
  {
    id: "lounge",
    name: "Staff Lounge",
    tag: "04",
    x: 0,
    z: 13,
    w: 10,
    d: 9,
    color: "#8b716c",
    entry: [5, 16],
    description: "Someone has written “SPA, EVENTUALLY” on the kettle.",
  },
  {
    id: "staging",
    name: "Equipment Staging",
    tag: "05",
    x: 10,
    z: 13,
    w: 10,
    d: 9,
    color: "#76716f",
    entry: [15, 16],
    description: "Tomorrow’s deliveries. Yesterday’s coffee.",
  },
  {
    id: "electrical",
    name: "Auxiliary Power",
    tag: "06",
    x: 20,
    z: 13,
    w: 10,
    d: 9,
    color: "#73766f",
    entry: [25, 16],
    description:
      "A fictional training interface. Three signals. One small hope.",
  },
  {
    id: "hall",
    name: "Data Hall",
    tag: "07",
    x: 30,
    z: 0,
    w: 12,
    d: 13,
    color: "#485978",
    entry: [34, 10],
    description:
      "Rows of sleeping racks. A little dog has claimed the warmest aisle.",
  },
  {
    id: "receiving", name: "Receiving Dock", tag: "08",
    x: 10, z: 22, w: 10, d: 7, entry: [15, 25], color: "#a48365",
    description: "A cart waits under the amber dock lamp. Its manifest lists one very urgent kettle.",
  },
  {
    id: "plant", name: "Cooling Gallery", tag: "09",
    x: 20, z: 22, w: 10, d: 7, entry: [25, 25], color: "#578889",
    description: "Three blue fan housings face a broad aisle worn smooth by cart wheels.",
  },
  {
    id: "hall-b", name: "Data Hall B", tag: "10",
    x: 30, z: 13, w: 12, d: 16, entry: [36, 21], color: "#676181",
    description: "Short violet rack banks leave a turning bay for deliveries.",
  },
  ...campusRooms,
];
export type Prop = Rect & { kind: string; color?: string };
export const props: Prop[] = [
  { x: 1, z: 2, w: 2.4, d: 1.4, kind: "desk" },
  { x: 3.8, z: 2, w: 1.2, d: 1.4, kind: "console" },
  { x: 1.3, z: 5, w: 1.3, d: 1, kind: "seat" },
  { x: 7.8, z: 1.3, w: 0.8, d: 0.8, kind: "plant" },
  { x: 1, z: 7, w: 1, d: 1, kind: "plant" },
  { x: 11, z: 1, w: 7.5, d: 0.7, kind: "screens" },
  { x: 11.3, z: 3, w: 2.4, d: 1.3, kind: "console" },
  { x: 16.3, z: 3, w: 2.4, d: 1.3, kind: "console" },
  { x: 11.7, z: 5, w: 1, d: 0.8, kind: "seat" },
  { x: 21, z: 1.2, w: 1.5, d: 3, kind: "rack" },
  { x: 23.5, z: 1.2, w: 1.5, d: 3, kind: "rack" },
  { x: 27, z: 1.2, w: 1.5, d: 3, kind: "rack" },
  { x: 27, z: 6, w: 1.5, d: 1, kind: "console" },
  { x: 1, z: 18.5, w: 3, d: 1.3, kind: "sofa" },
  { x: 1, z: 14, w: 1, d: 1.2, kind: "vending" },
  { x: 7.8, z: 18, w: 1, d: 2.5, kind: "kitchen" },
  { x: 4.5, z: 19, w: 1.8, d: 1, kind: "table" },
  { x: 7.7, z: 14, w: 0.8, d: 0.8, kind: "plant" },
  { x: 11, z: 18, w: 2, d: 2, kind: "crate" },
  { x: 17, z: 19, w: 2, d: 2, kind: "crate" },
  { x: 11, z: 14, w: 1.5, d: 1.5, kind: "crate" },
  { x: 17, z: 14, w: 1.5, d: 1.5, kind: "cart" },
  { x: 21, z: 18.5, w: 2, d: 2, kind: "power" },
  { x: 24, z: 18.5, w: 2, d: 2, kind: "ups" },
  { x: 27, z: 18.5, w: 2, d: 2, kind: "cooling" },
  { x: 32, z: 1, w: 1.6, d: 1.7, kind: "network" },
  { x: 39.6, z: 9.8, w: 1.6, d: 2, kind: "cooling" },
  { x: 2.8, z: 14.25, w: 1.5, d: 0.75, kind: "charger" },
  ...[4, 8].flatMap((z) =>
    [34, 36, 38, 40].map((x, i) => ({
      x: x - 0.52,
      z: z - 0.72,
      w: 1.04,
      d: 1.44,
      kind: i < 2 ? "server" : "gpu",
    })),
  ),
  { x: 27, z: 14, w: 1.5, d: 1, kind: "console" },
  { x: 11, z: 27, w: 3, d: 1, kind: "crate" },
  { x: 17, z: 23, w: 1.5, d: 1, kind: "cart" },
  ...[21, 24, 27].map(x => ({ x, z: 27, w: 1.5, d: 1, kind: "cooling" })),
  ...[16, 19, 23].flatMap(z => [34, 38].map(x => ({
    x, z, w: 1.4, d: 2, kind: "server",
  }))),
  ...campusProps,
];
export const walls: Rect[] = [];
const wall = (x: number, z: number, w: number, d: number) =>
  walls.push({ x, z, w, d });
wall(-0.25, -0.25, 30.5, 0.25);
wall(-0.25, 22, 14.25, 0.25);
wall(16, 22, 8, 0.25);
wall(26, 22, 4, 0.25);
wall(10, 22, 0.24, 2);
wall(10, 27, 0.24, 2);
wall(10, 29, 32.24, 0.24);
for (const x of [20, 30]) {
  wall(x, 22, 0.24, 2);
  wall(x, 26, 0.24, 3);
}
wall(-0.25, 0, 0.25, 9.9);
wall(-0.25, 12.1, 0.25, 9.9);
walls.push(...campusWalls);
wall(30, 0, 0.22, 4);
wall(30, 6, 0.22, 4);
wall(30, 12, 0.22, 10);
wall(30, -0.24, 12.24, 0.24);
wall(42, 0, 0.24, 29);
wall(30, 13, 5, 0.24);
wall(37, 13, 5, 0.24);
for (const x of [10, 20]) {
  wall(x - 0.12, 0, 0.24, 4);
  wall(x - 0.12, 6, 0.24, 3);
  wall(x - 0.12, 13, 0.24, 2);
  wall(x - 0.12, 17, 0.24, 5);
}
for (const x of [0, 10, 20])
  for (const z of [9, 13]) {
    wall(x, z - 0.12, 3.8, 0.24);
    wall(x + 6.2, z - 0.12, 3.8, 0.24);
  }
export type Point = { x: number; z: number };
export const doors = [
  { id: "hall-freight", name: "Data Hall B", x: 35, z: 12.85, w: 2, d: 0.3 },
  { id: "hall-front", name: "Data Hall", x: 29.91, z: 10, w: 0.3, d: 2 },
  { id: "hall-side", name: "Data Hall", x: 29.91, z: 4, w: 0.3, d: 2 },
  { id: "staff", name: "Staff Lounge", x: 9.85, z: 15, w: 0.3, d: 2 },
  { id: "staging", name: "Equipment Staging", x: 19.85, z: 15, w: 0.3, d: 2 },
  ...[5, 15, 25].flatMap((x) =>
    [9, 13].map((z) => ({
      id: `door-${x}-${z}`,
      name: "Hallway",
      x: x - 1.2,
      z: z - 0.15,
      w: 2.4,
      d: 0.3,
    })),
  ),
  ...campusDoors,
];
export const center = (r: Rect): Point => ({
  x: r.x + r.w / 2,
  z: r.z + r.d / 2,
});
export const contains = (r: Rect, x: number, z: number, pad = 0) =>
  x > r.x - pad && x < r.x + r.w + pad && z > r.z - pad && z < r.z + r.d + pad;
export const solids: Rect[] = [...walls, ...props];
export const localSolids = (x: number, z: number) => expansionAt(x,z)?.solids ?? interiorAt(x,z)?.solids ?? districtAt(x,z)?.solids ?? solids;
export const radius = 0.24;
export function blocked(
  x: number,
  z: number,
  r = radius,
  extra: readonly Rect[] = [],
) {
  const expansion = expansionAt(x,z);
  if (expansion)
    return expansionAt(x-r,z-r)!==expansion || expansionAt(x+r,z+r)!==expansion ||
      expansion.solids.some(obstacle=>contains(obstacle,x,z,r)) || extra.some(obstacle=>contains(obstacle,x,z,r));
  const interior = interiorAt(x, z);
  if (interior)
    return interiorAt(x - r, z - r) !== interior || interiorAt(x + r, z + r) !== interior ||
      interior.solids.some((obstacle) => contains(obstacle, x, z, r)) ||
      extra.some((obstacle) => contains(obstacle, x, z, r));
  const district = districtAt(x, z);
  if (district)
    return districtAt(x - r, z - r) !== district || districtAt(x + r,z + r) !== district ||
      district.solids.some((obstacle) => contains(obstacle, x, z, r)) ||
      extra.some((obstacle) => contains(obstacle, x, z, r));
  return (
    !withinCampus(x - r, z - r) ||
    !withinCampus(x + r, z - r) ||
    !withinCampus(x - r, z + r) ||
    !withinCampus(x + r, z + r) ||
    solids.some((s) => contains(s, x, z, r)) ||
    extra.some((s) => contains(s, x, z, r))
  );
}

// Heading zero points toward +Z. Rays, movement, vision and the beam mesh use world X/Z.
export function direction(heading: number) {
  return { x: Math.sin(heading), z: Math.cos(heading) };
}
export function rayDistance(
  origin: Point,
  dx: number,
  dz: number,
  range: number,
  extra: readonly Rect[] = [],
  pad = 0,
  staticBlockers: readonly Rect[] = localSolids(origin.x, origin.z),
) {
  let nearest = range;
  const endX = origin.x + dx * range,
    endZ = origin.z + dz * range;
  const minX = Math.min(origin.x, endX),
    maxX = Math.max(origin.x, endX);
  const minZ = Math.min(origin.z, endZ),
    maxZ = Math.max(origin.z, endZ);
  const ix = dx ? 1 / dx : 0,
    iz = dz ? 1 / dz : 0;
  for (const group of [staticBlockers, extra])
    for (const r of group) {
      const left = r.x - pad,
        right = r.x + r.w + pad,
        front = r.z - pad,
        back = r.z + r.d + pad;
      if (maxX < left || minX > right || maxZ < front || minZ > back) continue;
      const ax = ix ? (left - origin.x) * ix : -Infinity;
      const bx = ix ? (right - origin.x) * ix : Infinity;
      const az = iz ? (front - origin.z) * iz : -Infinity;
      const bz = iz ? (back - origin.z) * iz : Infinity;
      const enter = Math.max(Math.min(ax, bx), Math.min(az, bz));
      const exit = Math.min(Math.max(ax, bx), Math.max(az, bz));
      if (exit > 1e-6 && enter <= exit)
        nearest = Math.min(nearest, Math.max(0, enter));
    }
  return nearest;
}
export function clearLine(
  a: Point,
  b: Point,
  extra: readonly Rect[] = [],
  pad = 0,
) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz);
  return d < 1e-6 || rayDistance(a, dx / d, dz / d, d, extra, pad) >= d - 1e-6;
}
export function roomAt(x: number, z: number) {
  return expansionRoomAt(x,z) ?? rooms.find(
    (r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d,
  );
}
export const actors = [
  {
    id: "mara",
    name: "Mara Santos",
    role: "Facility manager",
    x: 6.5,
    z: 5.5,
    color: "#cf9373",
    hair: "#312d43",
    shirt: "#d79769",
    line: "A little light, then a way home.",
  },
  {
    id: "ren",
    name: "Ren Mori",
    role: "Network engineer",
    x: 15,
    z: 5.5,
    color: "#e2b495",
    hair: "#202638",
    shirt: "#80a6a2",
    line: "Packets are easier than people.",
  },
  {
    id: "iman",
    name: "Iman Okafor",
    role: "Electrical engineer",
    x: 25,
    z: 17,
    color: "#986b60",
    hair: "#29283d",
    shirt: "#e4bd75",
    line: "We fix one small thing at a time.",
  },
  {
    id: "eli",
    name: "Eli Bennett",
    role: "Logistics coordinator",
    x: 6,
    z: 17.5,
    color: "#e2b798",
    hair: "#bb8558",
    shirt: "#a5a5bd",
    line: "I counted the biscuits. Twice.",
  },
];
