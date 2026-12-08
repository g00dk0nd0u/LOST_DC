import { apron, apronApproach, westWalk } from "./main-building";
import type { Point, Prop, Rect, Room } from "./world";

export const campusAreas = [
  {...apron, id:"yard", elevation:0},
  {...apronApproach, id:"yard", elevation:0},
  { id: "yard", x: -26, z: 1, w: 26, d: 21, elevation: 0 },
  { id: "ground", x: 0, z: 0, w: 30, d: 22, elevation: 0 },
  { id: "ground", x: 30, z: -23, w: 32, d: 114, elevation: 0 },
  {...westWalk, id:"yard", elevation:0},
  { id:"ground", x:0,z:-13,w:30,d:13,elevation:0 },
  { id: "ground", x: 0, z: 22, w: 30, d: 69, elevation: 0 },
  { id: "yard", x: -5, z: -21, w: 5, d: 22, elevation: 0 },
  { id: "yard", x: 0, z: -21, w: 30, d: 6, elevation: 0 },
  { id: "second", x: 64, z: 0, w: 24, d: 18, elevation: 3.5 },
  { id: "yard", x: -39, z: 1, w: 13, d: 21, elevation: 0 },
  { id: "lower", x: 154, z: 0, w: 20, d: 17, elevation: -3.5 },
  { id: "memory", x: 190, z: 0, w: 17, d: 13, elevation: 10.5 },
  { id: "third", x: 114, z: 0, w: 24, d: 18, elevation: 7 },
] as const;

export type Area = (typeof campusAreas)[number]["id"];
export const floorNames: Record<Area, string> = {
  ground: "First Floor",
  second: "Second Floor",
  third: "Third Floor",
  yard: "Campus Yard",
  lower: "Underground",
  memory: "Remembered Lab",
};
export function areaAt(x: number, z: number): Area {
  return (
    campusAreas.find(
      (r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d,
    )?.id || "ground"
  );
}
export function elevation(x: number, z: number) {
  return (
    campusAreas.find(
      (r) =>
        r.elevation &&
        x >= r.x - 0.3 &&
        x <= r.x + r.w + 0.3 &&
        z >= r.z - 0.3 &&
        z <= r.z + r.d + 0.3,
    )?.elevation || 0
  );
}
export function withinCampus(x: number, z: number) {
  return campusAreas.some(
    (r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d,
  );
}

type Landing = Point & {
  label: string;
  to: Point;
  area: Area;
  heading: number;
};
export const stairs: Landing[] = [
  {
    x: 8.35,
    z: 3.15,
    label: "STAIRS · 2F",
    to: { x: 66.55, z: 9.75 },
    area: "second",
    heading: Math.PI,
  },
  {
    x: 66.55,
    z: 8.85,
    label: "STAIRS · 1F",
    to: { x: 8.35, z: 4 },
    area: "ground",
    heading: Math.PI,
  },
  {
    x: 85.55,
    z: 8.85,
    label: "STAIRS · 3F",
    to: { x: 117.0, z: 9.75 },
    area: "third",
    heading: Math.PI,
  },
  {
    x: 117.0,
    z: 8.85,
    label: "STAIRS · 2F",
    to: { x: 85.55, z: 9.75 },
    area: "second",
    heading: Math.PI,
  },
  {
    x: 8.45,
    z: 16.5,
    label: "STAIRS · B1",
    to: { x: 155.5, z: 8.5 },
    area: "lower",
    heading: Math.PI,
  },
  {
    x: 155.5,
    z: 7,
    label: "STAIRS · 1F",
    to: { x: 6.8, z: 16.5 },
    area: "ground",
    heading: 0,
  },
  {
    x: 170,
    z: 7,
    label: "ENTER RECORD",
    to: { x: 191.5, z: 7.5 },
    area: "memory",
    heading: Math.PI,
  },
  {
    x: 191.5,
    z: 6,
    label: "LEAVE RECORD",
    to: { x: 168.5, z: 7 },
    area: "lower",
    heading: 0,
  },
];

function room(
  id: string,
  name: string,
  tag: string,
  x: number,
  z: number,
  w: number,
  d: number,
  color: string,
  entry: [number, number],
  description: string,
): Room {
  return { id, name, tag, x, z, w, d, color, entry, description };
}

export const campusRooms = [
  room(
    "gatehouse",
    "Guardhouse",
    "Y1",
    -24,
    2,
    7,
    6,
    "#908b84",
    [-20.5, 6.25],
    "Someone left the night watch log open to a doodle of Mugi.",
  ),
  room(
    "generator",
    "Generator Annex",
    "Y2",
    -14,
    2,
    11,
    6,
    "#76847b",
    [-9, 6.5],
    "The annex hums through the concrete. There’s a half-finished crossword on the desk.",
  ),
  room(
    "carport",
    "Carport",
    "Y3",
    -24,
    14,
    12,
    7,
    "#8e8494",
    [-17.5, 15],
    "Two parked cars and an umbrella that’s seen better winters.",
  ),
  room(
    "fuel",
    "Oil Tank Yard",
    "Y4",
    -11,
    14,
    5.5,
    7,
    "#83787f",
    [-8.25, 15.5],
    "The reserve oil tank casts a long shadow across the yard.",
  ),
  room(
    "gis",
    "GIS Yard",
    "Y5",
    -5,
    14,
    4.5,
    7,
    "#778888",
    [-2.75, 15.5],
    "The gas-insulated switchgear stands silent behind the painted curb.",
  ),
  room(
    "battery",
    "UPS & Battery Room",
    "21",
    64,
    0,
    10,
    7,
    "#796780",
    [69, 5],
    "The backup cabinets are labeled in color. Someone drew a little umbrella on the last one.",
  ),
  room(
    "mechanical",
    "Mechanical Plant",
    "22",
    74,
    0,
    14,
    7,
    "#648687",
    [81, 5.5],
    "The chilled-water pipes are cold to the touch. Iman’s tool roll hasn’t moved.",
  ),
  room(
    "workshop",
    "Service Workshop",
    "23",
    64,
    11,
    14,
    7,
    "#87706b",
    [71, 13],
    "A tray of spare screws sits beside a tiny paper instruction that reads ‘PLEASE COME BACK.’",
  ),
  room(
    "stores",
    "Spare Parts Store",
    "24",
    78,
    11,
    10,
    7,
    "#857969",
    [83, 13],
    "Bins of spare patch cords, tape and a surprisingly fancy tea tin.",
  ),
  room(
    "client",
    "Client Suite",
    "31",
    114,
    0,
    10,
    7,
    "#8c6e91",
    [119, 5],
    "A meeting agenda with one item circled twice. It can wait.",
  ),
  room(
    "training",
    "Training Lab",
    "32",
    124,
    0,
    14,
    7,
    "#5c8096",
    [131, 5],
    "Practice machines, labeled switches and a sign asking you to put the stools back.",
  ),
  room(
    "fiber",
    "Fiber Gallery",
    "33",
    114,
    11,
    11,
    7,
    "#698b9d",
    [119, 13],
    "Rows of neatly labeled patch ports. Someone used a plum blossom sticker to mark a spare.",
  ),
  room(
    "terrace",
    "Terrace",
    "34",
    125,
    11,
    13,
    7,
    "#907c88",
    [131.5, 13],
    "From the third floor, you can see the dark valley. A few farmhouses still have lights.",
  ),
  room(
    "roadside",
    "Roadside Shelter",
    "Y6",
    -38,
    6,
    10,
    8,
    "#688487",
    [-33, 11],
    "The shuttle stopped here. Neighbors left blankets on an old bench.",
  ),
  room(
    "isolation",
    "Isolation Gallery",
    "B1",
    154,
    0,
    10,
    6,
    "#555776",
    [159, 4.5],
    "Cold air slips around the columns and rings in the gap under your shoes.",
  ),
  room(
    "archive",
    "Underground Archive",
    "B2",
    164,
    0,
    10,
    9,
    "#766b83",
    [169, 5.5],
    "A dry table holds borrowed things that nobody signed back in.",
  ),
  room(
    "bath-a",
    "Men’s Bath",
    "B3",
    154,
    10,
    6,
    7,
    "#597b7e",
    [157, 12],
    "Faded tiles tell you where the old waterline used to be.",
  ),
  room(
    "bath-common",
    "Waste-Heat Rest Room",
    "B4",
    160,
    10,
    8,
    7,
    "#9b8676",
    [164, 12],
    "There are fresh towels next to the kettle underneath a seriously crooked clock.",
  ),
  room(
    "bath-b",
    "Women’s Bath",
    "B5",
    168,
    10,
    6,
    7,
    "#7b6d81",
    [171, 12],
    "Rain sounds far away in here.",
  ),
  room(
    "bench",
    "Ethan’s Bench",
    "R1",
    190,
    0,
    9,
    9.5,
    "#af946f",
    [194.5, 5.5],
    "The second monitor is missing its cable. The work lamp smells of hot dust.",
  ),
  room(
    "records",
    "Lina’s Records",
    "R2",
    199,
    0,
    8,
    9.5,
    "#907f79",
    [203.5, 5.5],
    "Lina has written a question on every folder tab.",
  ),
];

export const campusProps: Prop[] = [
  { x: -23, z: 3, w: 3, d: 1.1, kind: "desk" },
  { x: -22.9, z: 4.75, w: 1.04, d: 0.85, kind: "seat" },
  { x: -18.1, z: 3, w: 0.7, d: 0.7, kind: "plant" },
  { x: -13.4, z: 2.8, w: 2.5, d: 2.5, kind: "generator" },
  { x: -9.4, z: 2.8, w: 2.5, d: 2.5, kind: "generator" },
  { x: -5.7, z: 3, w: 1.6, d: 1.65, kind: "power" },
  { x: -13, z: 6.8, w: 2.4, d: 0.8, kind: "table" },
  { x: -22.4, z: 16.9, w: 2.6, d: 3, kind: "car" },
  { x: -16.5, z: 17, w: 2.6, d: 3, kind: "car" },
  { x: -10.4, z: 17.05, w: 4.05, d: 2.55, kind: "tank" },
  { x: -4.7, z: 17, w: 1.55, d: 3.1, kind: "gis" },
  { x: -2.65, z: 17.05, w: 1.3, d: 2.6, kind: "gis" },
  { x: 65, z: 1, w: 1.8, d: 2.3, kind: "ups" },
  { x: 67.8, z: 1, w: 1.8, d: 2.3, kind: "ups" },
  { x: 70.7, z: 1, w: 1.9, d: 2.1, kind: "power" },
  { x: 74.8, z: 1, w: 3, d: 2.2, kind: "cooling" },
  { x: 79.6, z: 1, w: 3, d: 2.2, kind: "cooling" },
  { x: 85, z: 1, w: 2.1, d: 2.6, kind: "power" },
  { x: 75.1, z: 5.2, w: 2.7, d: 0.8, kind: "table" },
  { x: 65, z: 15, w: 4, d: 1.2, kind: "desk" },
  { x: 66.5, z: 13.8, w: 1, d: 0.8, kind: "seat" },
  { x: 73, z: 15.5, w: 2, d: 1.7, kind: "cart" },
  { x: 78.8, z: 15.4, w: 1.63, d: 1.9, kind: "crate" },
  { x: 82.1, z: 15.1, w: 2, d: 1.8, kind: "crate" },
  { x: 85.4, z: 15, w: 1.7, d: 1.7, kind: "crate" },
  { x: 115.1, z: 1.8, w: 4.6, d: 1.9, kind: "table" },
  { x: 115.4, z: 4, w: 1, d: 0.8, kind: "seat" },
  { x: 117.5, z: 4, w: 1, d: 0.8, kind: "seat" },
  { x: 121.8, z: 1.5, w: 1, d: 1, kind: "plant" },
  { x: 125.6, z: 1.2, w: 4, d: 1.2, kind: "console" },
  { x: 132.6, z: 1.3, w: 4.1, d: 1.2, kind: "console" },
  { x: 126.2, z: 4.4, w: 1.2, d: 0.9, kind: "seat" },
  { x: 135.9, z: 4, w: 1, d: 0.8, kind: "seat" },
  { x: 115, z: 14.9, w: 1.8, d: 2, kind: "network" },
  { x: 118.1, z: 15, w: 1.8, d: 2, kind: "network" },
  { x: 121.3, z: 15, w: 1.8, d: 2, kind: "network" },
  { x: 126.2, z: 15.2, w: 3.3, d: 1.2, kind: "sofa" },
  { x: 132.2, z: 15.2, w: 1.7, d: 1.05, kind: "table" },
  { x: 136.1, z: 14.8, w: 0.92, d: 0.91, kind: "plant" },
  { x: 135.6, z: 12.1, w: 0.92, d: 0.91, kind: "plant" },
  { x: -37, z: 7, w: 3, d: 1.2, kind: "sofa" },
  { x: -33, z: 7.5, w: 2.6, d: 3, kind: "car" },
  { x: -30, z: 12, w: 1.5, d: 1.1, kind: "crate" },
  { x: 155, z: 1.5, w: 1.5, d: 1.5, kind: "bearing" },
  { x: 158, z: 1.5, w: 1.5, d: 1.5, kind: "bearing" },
  { x: 161, z: 1.5, w: 1.5, d: 1.5, kind: "bearing" },
  { x: 165, z: 1.1, w: 2.3, d: 1.2, kind: "desk" },
  { x: 170.5, z: 1.2, w: 2.5, d: 1.4, kind: "network" },
  { x: 155, z: 14, w: 4, d: 2, kind: "bath" },
  { x: 169, z: 14, w: 4, d: 2, kind: "bath" },
  { x: 160.7, z: 14.1, w: 3, d: 1.2, kind: "sofa" },
  { x: 166, z: 14.4, w: 1, d: 1.1, kind: "plant" },
  { x: 191.5, z: 1.5, w: 5.5, d: 1.4, kind: "console" },
  { x: 193.5, z: 3.4, w: 1, d: 0.8, kind: "seat" },
  { x: 200, z: 1.4, w: 5.4, d: 1.3, kind: "desk" },
  { x: 205, z: 3.2, w: 0.9, d: 0.9, kind: "plant" },
];

type CampusDoor = Rect & { id: string; name: string };
export const campusDoors: CampusDoor[] = [];
export const campusWalls: Rect[] = [];
function wall(x: number, z: number, w: number, d: number) {
  if (w > 0 && d > 0) campusWalls.push({ x, z, w, d });
}
function frontage(
  id: string,
  start: number,
  end: number,
  z: number,
  at: number,
) {
  wall(start, z - 0.1, at - 1 - start, 0.2);
  wall(at + 1, z - 0.1, end - at - 1, 0.2);
  campusDoors.push({
    id,
    name: "Hallway",
    x: at - 1,
    z: z - 0.12,
    w: 2,
    d: 0.24,
  });
}
for (const x of [64, 114]) {
  wall(x, -0.23, 24, 0.23);
  wall(x, 18, 24, 0.22);
  wall(x - 0.22, 0, 0.22, 18);
  wall(x + 24, 0, 0.22, 18);
  const split = x === 64 ? 14 : 11;
  wall(x + 9.88, 0, 0.24, 7);
  wall(x + split - 0.12, 11, 0.24, 7);
  frontage(`floor-${x}-nw`, x, x + 10, 7, x + 5);
  frontage(`floor-${x}-ne`, x + 10, x + 24, 7, x + 17);
  frontage(`floor-${x}-sw`, x, x + split, 11, x + 6);
  frontage(`floor-${x}-se`, x + split, x + 24, 11, x + 19);
}
for (const r of campusRooms.slice(0, 2)) {
  wall(r.x, r.z, r.w, 0.2);
  wall(r.x, r.z, 0.2, r.d);
  wall(r.x + r.w - 0.2, r.z, 0.2, r.d);
  frontage(`yard-${r.id}`, r.x, r.x + r.w, r.z + r.d, r.x + r.w * 0.5);
}
campusDoors.push({
  id: "campus-gate",
  name: "Campus Yard",
  x: -0.18,
  z: 9.9,
  w: 0.32,
  d: 2.2,
});

for (const [x, width, length] of [
  [154, 20, 17],
  [190, 17, 13],
]) {
  wall(x, -0.22, width, 0.22);
  wall(x, length, width, 0.22);
  wall(x - 0.22, 0, 0.22, length);
  wall(x + width, 0, 0.22, length);
}
wall(164, 0, 0.22, 6);
wall(199, 0, 0.22, 4);
wall(160, 10, 0.22, 7);
wall(168, 10, 0.22, 7);
for (const [x, end, gap] of [
  [154, 160, 157],
  [160, 168, 164],
  [168, 174, 171],
]) {
  frontage(`bath-${x}`, x, end, 10, gap);
}
