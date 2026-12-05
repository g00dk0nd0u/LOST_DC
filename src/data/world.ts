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
];
export type Prop = Rect & { kind: string; color?: string };
export const props: Prop[] = [
  { x: 1, z: 2, w: 4, d: 1.4, kind: "desk" },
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
  { x: 17, z: 14, w: 1.5, d: 1.5, kind: "rack" },
  { x: 21, z: 18.5, w: 2, d: 2, kind: "power" },
  { x: 24, z: 18.5, w: 2, d: 2, kind: "power" },
  { x: 27, z: 18.5, w: 2, d: 2, kind: "power" },
  { x: 27, z: 14, w: 1.5, d: 1, kind: "console" },
];
export const walls: Rect[] = [];
const wall = (x: number, z: number, w: number, d: number) =>
  walls.push({ x, z, w, d });
wall(-0.25, -0.25, 30.5, 0.25);
wall(-0.25, 22, 30.5, 0.25);
wall(-0.25, 0, 0.25, 22);
wall(30, 0, 0.25, 22);
for (const x of [10, 20]) {
  wall(x - 0.12, 0, 0.24, 9);
  wall(x - 0.12, 13, 0.24, 9);
}
for (const x of [0, 10, 20])
  for (const z of [9, 13]) {
    wall(x, z - 0.12, 3.8, 0.24);
    wall(x + 6.2, z - 0.12, 3.8, 0.24);
  }
export const solids: Rect[] = [...walls, ...props];
export function blocked(x: number, z: number, r = 0.24) {
  return (
    x < r ||
    z < r ||
    x > 30 - r ||
    z > 22 - r ||
    solids.some(
      (s) =>
        x > s.x - r && x < s.x + s.w + r && z > s.z - r && z < s.z + s.d + r,
    )
  );
}
export function roomAt(x: number, z: number) {
  return rooms.find(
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
