import { patchTrainerPoint, type MaraSignal } from "./mara-signal";
import { expansionAt, expansionRoomAt, type CampusFloor } from "../data/expansion";
import { interiorAt } from "../data/interiors";
import { districtAt, local, restPoint, type District } from "../data/region";
import { isFriendly } from "./party";
import { isDogSnack } from "./items";
import { areaAt, elevation } from "../data/campus";
import {
  blocked,
  center,
  clearLine,
  contains,
  direction,
  doors,
  roomAt,
  type Point,
  type Rect,
} from "../data/world";
import { move, type State } from "./state";
import { CHASE, difficulty, SIM, type Difficulty } from "./tuning";
import { pathfind } from "./navigation";

export const cast = [
  {
    id: "grandpa",
    name: "Mr. Koga",
    route: [
      [13, 11],
      [20, 11],
      [15, 7.2],
      [11, 11],
    ],
    range: 5.4,
    half: 0.75,
    walk: 1.15,
    run: SIM.walk * 0.85,
    notice: 0.95,
  },
  {
    id: "punk",
    name: "Jun",
    route: [
      [24, 11],
      [28.5, 11],
      [23, 11],
    ],
    range: 5,
    half: 0.68,
    walk: 1.5,
    run: SIM.walk * 0.95,
    notice: 1.15,
  },
  {
    id: "shopper",
    name: "Ms. Arai",
    route: [
      [14.5, 16],
      [16, 17.5],
      [15, 11.8],
    ],
    range: 4.6,
    half: 0.82,
    walk: 1.05,
    run: SIM.walk * 0.88,
    notice: 0.9,
  },
  {
    id: "thief",
    name: "The Cart Collector",
    route: [
      [39, 10],
      [35, 10],
      [32, 5],
      [39, 6],
      [44, 10],
    ],
    range: 6.5,
    half: 0.55,
    walk: 1.4,
    run: SIM.walk * 0.9,
    notice: 1.25,
  },
  {
    id: "dog",
    name: "Mugi",
    route: [
      [33, 6],
      [32, 10],
      [37, 6],
    ],
    range: 5.6,
    half: Math.PI,
    walk: 1.7,
    run: SIM.walk * 1.15,
    notice: 1.35,
  },
] as const;
type PatrolStyle = "long-light" | "feint";
type ArrivalWave = {
  at: number;
  actor: 0 | 1 | 2 | 3;
  route: readonly (readonly [number, number])[];
  loop: number;
  style?: PatrolStyle;
};
// Survival reinforcements alternate between the two outdoor areas of the
// fictional level. Stagger solo arrivals so they are visible on their way in;
// once inside, each patrol loops locally instead of heading back to its spawn.
// The 12 reserves are a hard cap (not an endless spawn).
export const arrivalWaves: readonly ArrivalWave[] = [
  { at: 2.5, actor: 1, route: [[-12, 11], [-3, 11], [1.5, 11], [7, 11], [16, 11]], loop: 3 },
  { at: 6, actor: 3, route: [[43, -32], [43, -24], [43, -20], [42, -16], [39, -19]], loop: 2, style: "long-light" },
  { at: 10, actor: 2, route: [[-13, 11.5], [-3, 11.5], [2, 11.45], [10, 11.6], [20, 11.45], [13, 10.5], [18, 10.5]], loop: 3, style: "feint" },
  { at: 15, actor: 1, route: [[42.3, -32], [42.3, -24], [42.2, -20], [40.4, -17], [43, -18.5]], loop: 2 },
  { at: 22, actor: 0, route: [[-14, 10.5], [-3, 10.5], [2, 10.55], [8, 10.4], [14.5, 10.55]], loop: 3 },
  { at: 28, actor: 2, route: [[44.1, -32], [44.3, -24], [44.4, -20], [47.5, -18.2], [51, -19.5]], loop: 2 },
  { at: 35, actor: 1, route: [[-15, 11.6], [-3, 11.55], [1.5, 11.5], [17, 11.45], [24, 11.55]], loop: 3, style: "long-light" },
  { at: 42, actor: 3, route: [[43.8, -31], [43.6, -24], [43.5, -20], [44, -16], [39, -18], [43, -19.5], [40.5, -15.5]], loop: 2, style: "feint" },
  { at: 50, actor: 2, route: [[-10, 10.55], [-3, 10.55], [2, 10.5], [11.8, 10.4], [6.2, 10.55]], loop: 3 },
  { at: 58, actor: 0, route: [[44.5, -32], [44.5, -24], [44.4, -20], [49, -20.8], [51.7, -17.4]], loop: 2 },
  { at: 66, actor: 3, route: [[-12, 11.45], [-3, 11.45], [1.8, 11.5], [14, 11.55], [22, 11.5]], loop: 3 },
  { at: 74, actor: 1, route: [[42.7, -30], [42.6, -24], [42.5, -20], [39, -17], [42.2, -16]], loop: 2 },
] as const;
export type EnemyId = (typeof cast)[number]["id"];
type Phase =
  "wander" | "pause" | "suspicious" | "investigate" | "alert" | "rally" | "pursuit" | "search" | "exhausted" | "return" | "neutral" | "friendly";
export type Enemy = Point & {
  spec: Omit<(typeof cast)[number], "route" | "range"> & {
    route: readonly (readonly [number, number])[];
    range: number;
  };
  // Lamp heading is authoritative for both perception and the surface shader.
  heading: number;
  facing: number;
  pace: number;
  sweep: number;
  reaction: number;
  scanBase: number | null;
  scanTime: number;
  mode: Phase;
  attention: number;
  timer: number;
  memory: Point;
  routeIndex: number;
  patrolStops: number;
  pauseRemaining: number;
  searchPoint: Point | null;
  searchMoves: number;
  pursuitTime: number;
  exhaustedFor: number;
  path: [number, number][];
  repath: number;
  speed: number;
  active: boolean;
  wave?: number;
  patrolStyle?: PatrolStyle;
  surprised: number;
  distracted: number;
  lightTag?: { aim: Point; remaining: number };
};
type RallyCall = {
  origin: Point;
  radius: number;
  readyAt: number;
  relaysLeft: number;
};
type RallyAlarm = {
  target: Point;
  floor: number;
  age: number;
  heard: Set<string>;
  calls: RallyCall[];
};
const RALLY = {
  lifetime: 5,
  cooldown: 11,
  maxRecruits: 6,
  relays: 2,
  firstDelay: 0.25,
  relayDelay: 0.7,
  relayRadius: 7,
  muffledRadius: 4,
  gatherSeconds: 10.5,
  walk: 2.5,
} as const;
export type Chase = {
  enemies: Enemy[];
  doors: Record<string, number>;
  obstacles: Rect[];
  heat: [number, number];
  contact: boolean;
  pursuing: boolean;
  exposed: boolean;
  escaped: number;
  shield: number;
  cooldown: number;
  alarm: { origin: Point; floor: number; ttl: number; caller: EnemyId; heard: string[] } | null;
  arrivalAge: number;
  rally: RallyAlarm | null;
  rallyCooldown: number;
  lightTagCooldown?: number;
  spareRacks?: Point[];
  maraSignal?: MaraSignal;
  maraCrossover?: MaraSignal;
  maraSignalUsed?: boolean;
};
export type Cue =
  | "light-tag-ready" | "light-tag-release"
  | "wet-step"
  | "notice"
  | "discover"
  | "lost"
  | "escape"
  | "bark"
  | "tag"
  | "run"
  | "walk"
  | "door"
  | "link"
  | "item"
  | "dialogue"
  | "recover"
  | "arrival"
  | "rally";
export function createChase(shield = 0): Chase {
  return {
    enemies: cast.map((spec) => ({
      spec,
      x: spec.route[0][0],
      z: spec.route[0][1],
      heading: spec.id === "grandpa" ? -Math.PI / 2 : Math.PI / 2,
      facing: spec.id === "grandpa" ? -Math.PI / 2 : Math.PI / 2,
      pace: 0,
      sweep: 0,
      reaction: 0,
      scanBase: null,
      scanTime: 0,
      mode: "wander",
      attention: 0,
      timer: 0,
      memory: { x: 0, z: 0 },
      routeIndex: 1,
      patrolStops: 0,
      pauseRemaining: 0,
      searchPoint: null,
      searchMoves: 0,
      pursuitTime: 0,
      exhaustedFor: 0,
      path: [],
      repath: 0,
      speed: 0,
      active: spec.id !== "punk" && spec.id !== "shopper",
      surprised: 0,
      distracted: 0,
    })),
    doors: {},
    obstacles: [],
    heat: [0, 0],
    contact: false,
    pursuing: false,
    exposed: false,
    escaped: 0,
    shield,
    cooldown: 0,
    alarm: null,
    arrivalAge: 0,
    rally: null,
    rallyCooldown: 0,
  };
}

const safeRooms = new Set(["reception", "lounge", "bath-a", "bath-b", "bath-common"]);
export function refuge(p: Point) {
  const interior = interiorAt(p.x, p.z);
  if (interior) return ['home', 'clinic', 'inn'].includes(interior.theme);
  const district = districtAt(p.x, p.z);
  if (district) {
    const rest = restPoint(district);
    return !district.patrol || Boolean(district.rest && gap(p, rest) < 3.5);
  }
  // Expanded rooms provide their own authored safety metadata.
  if (expansionAt(p.x,p.z)) return expansionRoomAt(p.x,p.z)?.safe ?? false;
  // The first relay cabinet has a small hiding pocket; the aisles still have patrols.
  if (gap(p, SIM.relayAlcove) < SIM.relayAlcove.radius) return true;
  // These are authored recovery spaces. Other floors are not automatically safe.
  if (areaAt(p.x, p.z) === "memory") return true;
  const room = roomAt(p.x, p.z)?.id;
  // The workstation is set back behind the patch racks. The traffic lane
  // through the room remains exposed, but reaching the desk breaks pursuit.
  if (room === "mmr" && gap(p,patchTrainerPoint)<1.18) return true;
  return room !== undefined && safeRooms.has(room);
}
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const threat = (e: Enemy) => e.mode === "pursuit" || e.mode === "search" || e.mode === "exhausted" || e.mode === "investigate" || e.mode === "rally";
export const region = (p: Point) => (p.x < 20 ? 0 : 1);
export function roomStatus(id: string, s: State, c: Chase) {
  if (id === "electrical" && s.stage >= 2) return "restored";
  if (id === "hall" && c.doors["hall-front"] && c.doors["hall-side"] && c.doors["hall-freight"] && c.doors["hall-dock"])
    return "unavailable";
  if (
    c.enemies.some((e) => e.active && threat(e) && roomAt(e.x, e.z)?.id === id)
  )
    return "dangerous";
  return "available";
}

export function toggleDoor(c: Chase, id: string, player: Point) {
  const door = doors.find((d) => d.id === id);
  if (!door) return false;
  if (c.doors[id]) delete c.doors[id];
  else {
    if ([player, ...c.enemies.filter((e) => e.active)].some((p) => contains(door, p.x, p.z, 0.33)))
      return false;
    c.doors[id] = SIM.doorSeconds;
  }
  c.obstacles = doors.filter((d) => c.doors[d.id]);
  for (const e of c.enemies) e.repath = 0;
  return true;
}

export type Flashlight = {
  origin: Point;
  forward: Point;
  range: number;
  cutoff: number;
};
export function flashlight(e: Enemy): Flashlight {
  return {
    origin: e,
    forward: direction(e.heading),
    range: e.spec.range,
    cutoff: Math.cos(e.spec.half),
  };
}

export function inFlashlight(
  lamp: Flashlight,
  point: Point,
  obstacles: readonly Rect[],
) {
  const dx = point.x - lamp.origin.x,
    dz = point.z - lamp.origin.z;
  const distance = Math.hypot(dx, dz);
  return (
    distance <= lamp.range &&
    dx * lamp.forward.x + dz * lamp.forward.z >= distance * lamp.cutoff &&
    clearLine(lamp.origin, point, obstacles)
  );
}

export function detects(
  e: Enemy,
  p: Point,
  obstacles: readonly Rect[],
  sprint: boolean,
) {
  if (e.spec.id === "dog")
    return (
      gap(e, p) <= (sprint ? e.spec.range : 2.25) && clearLine(e, p, obstacles)
    );
  return inFlashlight(flashlight(e), p, obstacles);
}

export const pursuitSpeed = (e: Enemy, mode: Difficulty) =>
  e.spec.id === "dog"
    ? e.spec.run * difficulty[mode].pursuit
    : Math.min(SIM.walk * 0.98, e.spec.run * difficulty[mode].pursuit);

const approach = (from: number, to: number, step: number) =>
  from + Math.max(-step, Math.min(step, to - from));
const angleDelta = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));
const turn = (from: number, to: number, step: number) =>
  from + approach(0, angleDelta(from, to), step);
const aim = (e: Enemy, target: number, dt: number) => {
  e.heading = turn(e.heading, target, CHASE.lampTurn * dt);
};
const brake = (e: Enemy, dt: number) => {
  e.pace = approach(e.pace, 0, CHASE.braking * dt);
};

function travel(
  e: Enemy,
  to: Point,
  speed: number,
  dt: number,
  obstacles: readonly Rect[],
) {
  let target = to;
  if (clearLine(e, to, obstacles, 0.26)) e.path = [];
  else {
    if (e.repath <= 0) {
      e.path = pathfind([e.x, e.z], [to.x, to.z], obstacles);
      e.repath = 0.36;
    }
    while (e.path.length && gap(e, { x: e.path[0][0], z: e.path[0][1] }) < 0.18)
      e.path.shift();
    if (!e.path.length) {
      brake(e, dt);
      return;
    }
    target = { x: e.path[0][0], z: e.path[0][1] };
  }
  const d = gap(e, target);
  if (d < 0.07) {
    brake(e, dt);
    return;
  }
  const desired = Math.atan2(target.x - e.x, target.z - e.z);
  e.facing = turn(e.facing, desired, CHASE.bodyTurn * dt);
  const aligned = Math.max(0, Math.cos(angleDelta(e.facing, desired)));
  const targetPace = Math.min(
    speed * aligned,
    Math.sqrt(2 * CHASE.braking * d),
  );
  e.pace = approach(
    e.pace,
    targetPace,
    (e.pace > targetPace ? CHASE.braking : CHASE.acceleration) * dt,
  );
  const forward = direction(e.facing),
    before = { x: e.x, z: e.z };
  const distance = Math.min(d, e.pace * dt) * aligned;
  move(e, forward.x * distance, forward.z * distance, obstacles);
  e.speed = gap(e, before) / dt;
  if (e.speed < 0.03 && aligned > 0.9 && e.pace > 0.3) {
    e.repath = 0;
    e.pace = 0;
  }
}

const gateRounds = [
  [-6.5, 11],
  [-18, 11.5],
  [-22, 10.5],
] as const;
const nightWatch = [
  [25.5, 11],
  [27, 15.5],
  [23.5, 16],
] as const;
const loadingAisle = [
  [40, 9.3],
  [41.2, 6.3],
  [38.5, 6.3],
] as const;
export function patrolRoute(e: Enemy, day: number) {
  if (e.wave !== undefined || expansionAt(e.x,e.z)) return e.spec.route;
  if (districtAt(e.x, e.z)) return e.spec.route;
  if (e.spec.id === "grandpa" && day >= 4) return gateRounds;
  if (e.spec.id === "punk" && day >= 4) return nightWatch;
  if (e.spec.id === "thief" && day === 3) return loadingAisle;
  return e.spec.route;
}
export function dawnPatrols(day: number, shield = 0) {
  const chase = createChase(shield);
  if (day === 1) return chase;
  for (const enemy of chase.enemies) {
    const [first, next] = patrolRoute(enemy, day);
    [enemy.x, enemy.z] = first;
    enemy.heading = enemy.facing = Math.atan2(
      next[0] - first[0],
      next[1] - first[1],
    );
  }
  return chase;
}
export function districtPatrol(district: District) {
  const chase = createChase(1.8);
  for (const enemy of chase.enemies) {
    enemy.active = enemy.spec.id === district.patrol;
    if (!enemy.active) continue;
    const [start, stop, turn] = district.id === "annex"
      ? [local(district, 21.5, 17), local(district, 15, 17), local(district, 15, 23)]
      : [local(district, 22, 17), local(district, 13, 17), local(district, 13, 23)];
    enemy.spec = { ...enemy.spec, route: [[start.x, start.z], [stop.x, stop.z], [turn.x, turn.z]] };
    Object.assign(enemy, start, { heading: -Math.PI / 2, facing: -Math.PI / 2 });
  }
  return chase;
}
/** One floor's bounded patrol set. No character receives a remote player position. */
export function expansionPatrol(floor: CampusFloor, shield = 1.8): Chase {
  const chase = createChase(shield);
  const primary: EnemyId | undefined = floor.id === "arrival" ? undefined :
    floor.id === "operations" ? "grandpa" : floor.id === "compute-one" ? "punk" :
    floor.id === "compute-two" ? "thief" : floor.id === "power" ? "thief" :
    floor.id === "cooling" ? "shopper" : floor.id === "roof" ? "punk" : "grandpa";
  const secondary: EnemyId | undefined = floor.id === "compute-one" ? "thief" :
    floor.id === "compute-two" ? "dog" : undefined;
  chase.enemies.forEach((enemy, index) => {
    const route = enemy.spec.id === secondary
      ? [floor.patrols[1],floor.patrols[2],floor.patrols[0]]
      : index % 2 ? [...floor.patrols].reverse() : [...floor.patrols];
    const start = route[0], next = route[1];
    enemy.spec = { ...enemy.spec, route };
    enemy.x = start[0];
    enemy.z = start[1];
    enemy.heading = enemy.facing = Math.atan2(next[0]-start[0],next[1]-start[1]);
    enemy.active = enemy.spec.id === primary || enemy.spec.id === secondary;
  });
  return chase;
}
function patrol(e: Enemy, dt: number, obstacles: readonly Rect[], day: number) {
  const route = patrolRoute(e, day);
  const [x, z] = route[e.routeIndex % route.length];
  if (gap(e, { x, z }) < 0.24) {
    e.routeIndex++;
    // Koga checks the operations room every other round. On the other
    // round he stays in the corridor and remains visible at the junction.
    if (route === cast[0].route && e.routeIndex % route.length === 2 &&
        Math.floor(e.routeIndex / route.length) % 2 === 1) e.routeIndex++;
    // The Collector only checks the service side of the rack lane on
    // alternate rounds, leaving a predictable window to swap sides.
    if (route === cast[3].route && e.routeIndex % route.length === 4 &&
        Math.floor(e.routeIndex / route.length) % 2 === 1) e.routeIndex++;
    if (e.wave !== undefined && e.routeIndex >= route.length) e.routeIndex = arrivalWaves[e.wave].loop;
    e.patrolStops++;
    e.repath = 0;
    const pauseEvery = e.spec.id === "punk" ? 3 : e.spec.id === "thief" ? 2 : 2;
    const fakesAStop = e.patrolStyle === "feint" && e.patrolStops >= 3 && e.patrolStops % 3 !== 1;
    if (fakesAStop || e.patrolStops % pauseEvery === 0) {
      const base = fakesAStop ? 1.1 : e.spec.id === "thief" ? 1.15 : e.spec.id === "grandpa" ? .62 : .35;
      const variation = ((e.patrolStops * 7 + day * 3 + e.spec.name.length) % 5) * .12;
      e.pauseRemaining = base + variation;
      e.mode = "pause";
    } else e.mode = "wander";
    brake(e, dt);
  } else {
    const rhythm = e.spec.id === "thief" ? (Math.sin(e.sweep * .58) > .7 ? 1.34 : .72) : 1;
    travel(e, { x, z }, e.spec.walk * rhythm, dt, obstacles);
  }
  const pace = e.spec.id === "punk" ? 1.18 : e.spec.id === "thief" ? .8 : 1;
  e.sweep += dt * CHASE.patrolTempo * pace;
  aim(e, e.facing + Math.sin(e.sweep) * CHASE.patrolSweep * pace, dt);
}

function search(e: Enemy, c: Chase, s: State, dt: number, safe: boolean) {
  if (
    e.scanBase === null &&
    (gap(e, e.memory) < 0.38 || e.timer >= CHASE.investigateLimit)
  ) {
    e.scanBase = e.heading;
    e.scanTime = 0;
  }
  if (e.scanBase === null) {
    travel(e, e.memory, pursuitSpeed(e, s.difficulty) * 0.64, dt, c.obstacles);
    aim(e, e.facing, dt);
  } else {
    e.scanTime += dt;
    if (!safe && e.scanTime > .65 && e.searchMoves === 0) {
      // The only anchor is the last sighting. The bounded offset never reveals
      // the player's current position and is clipped by the same world geometry.
      const side = (e.routeIndex + s.campaign.day) % 2 ? 1 : -1;
      const offset = e.spec.id === "punk" ? 1.45 : e.spec.id === "thief" ? .65 : 1.0;
      const candidate = { x: e.memory.x + side * offset, z: e.memory.z + offset * .55 };
      if (!blocked(candidate.x, candidate.z, .28, c.obstacles) &&
          elevation(candidate.x, candidate.z) === elevation(e.x, e.z) &&
          clearLine(e, candidate, c.obstacles, .28)) e.searchPoint = candidate;
      e.searchMoves++;
    }
    if (e.searchPoint && gap(e,e.searchPoint) > .24) {
      travel(e,e.searchPoint,e.spec.walk,dt,c.obstacles);
    } else {
      e.searchPoint = null;
      brake(e, dt);
    }
    aim(
      e,
      e.scanBase + Math.sin(e.scanTime * CHASE.searchTempo * (e.spec.id === "punk" ? 1.25 : 1)) * CHASE.searchSweep,
      dt,
    );
  }
  if (
    e.scanTime >= difficulty[s.difficulty].search * (e.spec.id === "grandpa" ? 1.12 : e.spec.id === "punk" ? .88 : 1) ||
    (safe && e.timer >= 1.3)
  ) {
    e.mode = "return";
    e.attention = 0;
    e.timer = 0;
    e.repath = 0;
    e.path = [];
  }
}

export function distractDog(c: Chase, s: State, preference?: string) {
  const dog = c.enemies.find((e) => e.spec.id === "dog")!;
  const item = s.inventory.findIndex((name) => isDogSnack(name) && (!preference || name === preference));
  if (item < 0 || gap(s, dog) > 5.8 || !clearLine(s, dog, c.obstacles))
    return false;
  const [snack] = s.inventory.splice(item, 1);
  if (s.campaign.day > 1 && snack === "Mugi's biscuit" && !s.campaign.flags.includes("mugi-friend"))
    s.campaign.flags.push("mugi-friend");
  dog.distracted = SIM.distractionSeconds;
  dog.mode = "wander";
  dog.attention = 0;
  dog.timer = 0;
  dog.reaction = 0;
  dog.pace = 0;
  return true;
}

function updateArrivals(c: Chase, s: State, dt: number, cue: (kind: Cue) => void) {
  if (s.difficulty !== "survival" || s.campaign.day !== 1 ||
      expansionAt(s.x, s.z) || districtAt(s.x, s.z) || interiorAt(s.x, s.z) ||
      elevation(s.x, s.z) !== 0) return;
  c.arrivalAge += dt;
  const wave = c.enemies.length - cast.length;
  const next = arrivalWaves[wave];
  if (!next || c.arrivalAge < next.at) return;
  const [start, target] = next.route;
  const heading = Math.atan2(target[0] - start[0], target[1] - start[1]);
  const seed = createChase().enemies[next.actor];
  const spec = { ...seed.spec, route: next.route };
  if (next.style === "long-light") {
    // Both visibility rendering and detection use flashlight(e), so the tip of
    // this narrower beam always means the same thing to the player and AI.
    spec.range *= 1.6;
    spec.half *= .7;
  }
  c.enemies.push({ ...seed, spec,
    x: start[0], z: start[1], heading, facing: heading, active: true, wave,
    patrolStyle: next.style });
  cue("arrival");
}

function callForBackup(c: Chase, e: Enemy, key: string) {
  // Do not direct another patrol to an authored refuge, even if this caller
  // happened to see out of it. Existing safe-room and tag grace rules remain.
  if (c.rallyCooldown > 0 || refuge(e)) return;
  const origin = { x: e.x, z: e.z };
  c.rally = {
    target: origin,
    floor: elevation(e.x, e.z),
    age: 0,
    heard: new Set([key]),
    calls: [{ origin, radius: e.spec.id === "shopper" ? 11 : 9.5,
      readyAt: RALLY.firstDelay, relaysLeft: RALLY.relays }],
  };
  c.rallyCooldown = RALLY.cooldown;
}

function hearBackup(c: Chase, e: Enemy, key: string, canWake: boolean, cue: (kind: Cue) => void) {
  const rally = c.rally;
  if (!rally || rally.heard.has(key) || rally.heard.size > RALLY.maxRecruits ||
      e.distracted > 0 || (!e.active && !canWake) ||
      elevation(e.x, e.z) !== rally.floor ||
      (e.mode !== "wander" && e.mode !== "pause" && e.mode !== "return")) return;
  const call = rally.calls.find(signal => {
    if (rally.age < signal.readyAt) return false;
    const distance = gap(e, signal.origin);
    return distance < signal.radius &&
      (distance < RALLY.muffledRadius || clearLine(e, signal.origin, c.obstacles));
  });
  if (!call) return;
  rally.heard.add(key);
  if (rally.heard.size === 2) cue("rally");
  e.active = true;
  e.mode = "rally";
  e.memory = { ...rally.target };
  e.timer = e.pauseRemaining = e.repath = 0;
  e.attention = .25;
  e.path = [];
  // Echo from the listener's location, with a delay and finite relay budget.
  // Everyone still checks the original caller, not the player's coordinates.
  if (call.relaysLeft > 0) rally.calls.push({
    origin: { x: e.x, z: e.z }, radius: RALLY.relayRadius,
    readyAt: rally.age + RALLY.relayDelay, relaysLeft: call.relaysLeft - 1,
  });
}

// The collector commits to a spot before releasing a fictional light-tag
// pulse. It never tracks a dodging player during the wind-up.
function collectorTag(e: Enemy, c: Chase, s: State, dt: number, safe: boolean,
  cue: (kind: Cue) => void) {
  if (e.lightTag) {
    const shot = e.lightTag;
    brake(e, dt);
    aim(e, Math.atan2(shot.aim.x-e.x,shot.aim.z-e.z),dt);
    shot.remaining -= dt;
    if (shot.remaining > 0) return true;
    delete e.lightTag;
    c.lightTagCooldown = 12;
    e.reaction = 1.35;
    cue("light-tag-release");
    if (!safe && c.cooldown <= 0 && gap(s,shot.aim) < .72 &&
        clearLine(e,s,c.obstacles)) {
      s.hp = Math.max(0,s.hp-8);
      c.cooldown = difficulty[s.difficulty].tagGrace;
    }
    return true;
  }
  const distance = gap(e,s);
  if (e.mode !== "pursuit" || safe ||
      (c.lightTagCooldown ?? 0) > 0 || distance < 2.6 || distance > e.spec.range ||
      roomAt(e.x,e.z)?.id !== "hall" || roomAt(s.x,s.z)?.id !== "hall" ||
      !clearLine(e,s,c.obstacles)) return false;
  e.lightTag = {aim:{x:s.x,z:s.z},remaining:1.2};
  e.pace = 0;
  cue("light-tag-ready");
  return true;
}

export function tickChase(
  c: Chase,
  s: State,
  dt: number,
  sprint: boolean,
  cue: (kind: Cue) => void = () => {},
) {
  const cfg = difficulty[s.difficulty];
  c.lightTagCooldown = Math.max(0,(c.lightTagCooldown ?? 0)-dt);
  c.shield = Math.max(0, c.shield - dt);
  c.cooldown = Math.max(0, c.cooldown - dt);
  c.escaped = Math.max(0, c.escaped - dt);
  if (c.alarm && (c.alarm.ttl -= dt) <= 0) c.alarm = null;
  c.rallyCooldown = Math.max(0, c.rallyCooldown - dt);
  if (c.rally && (c.rally.age += dt) >= RALLY.lifetime) c.rally = null;
  for (const door of doors)
    if (c.doors[door.id]) {
      c.doors[door.id] -= dt;
      if (c.doors[door.id] <= 0) {
        delete c.doors[door.id];
        c.obstacles = doors.filter((d) => c.doors[d.id]);
      }
    }
  for (const i of [0, 1] as const)
    c.heat[i] = Math.max(0, c.heat[i] - dt * 0.035);
  const floor = elevation(s.x, s.z);
  const safe = refuge(s) || (s.stage === 0 && s.difficulty !== "survival") || c.shield > 0;
  updateArrivals(c, s, dt, cue);
  c.exposed = false;
  const district = districtAt(s.x, s.z);
  const mainGround = floor === 0 && !district && !expansionAt(s.x, s.z) && !interiorAt(s.x, s.z);
  for (const e of c.enemies) {
    e.speed = 0;
    const key = e.wave === undefined ? e.spec.id : `arrival-${e.wave}`;
    const allied = e.wave === undefined && (isFriendly(s, e.spec.id) ||
      Boolean(district && e.spec.id === "punk" && s.campaign.flags.includes("passenger-list")));
    if (allied || (district && e.spec.id !== district.patrol)) {
      delete e.lightTag;
      e.active = false;
      e.mode = allied ? "friendly" : "neutral";
      continue;
    }
    if (e.mode === "friendly" || e.mode === "neutral") e.mode = "wander";
    // Calls travel only to characters close to the caller. They convey danger,
    // never the player's position or a path to the player's current location.
    if (s.difficulty === "survival") {
      hearBackup(c, e, key, mainGround && (key === "punk" || key === "shopper"), cue);
    } else if (c.alarm && !c.alarm.heard.includes(key) &&
        elevation(e.x,e.z) === c.alarm.floor &&
        gap(e,c.alarm.origin) < (c.alarm.caller === "shopper" ? 11.5 : 10) &&
        c.heat[region(e)] >= cfg.heat) {
      c.alarm.heard.push(key);
      e.active = true;
      if (e.mode === "wander" || e.mode === "pause" || e.mode === "return") {
        e.mode = "alert";
        e.attention = .6;
        // The caller's location is known; the player's hidden location is not.
        e.memory = { ...c.alarm.origin };
        e.pauseRemaining = 0;
      }
    }
    if (!e.active) continue;
    e.repath -= dt;
    e.surprised = Math.max(0, e.surprised - dt);
    e.reaction = Math.max(0, e.reaction - dt);
    if (e.distracted > 0) {
      if (e.lightTag) {
        delete e.lightTag;
        c.lightTagCooldown = 12;
      }
      e.distracted -= dt;
      continue;
    }

    if (mainGround && s.difficulty === "survival" && e.wave === undefined &&
        e.spec.id === "thief" && collectorTag(e,c,s,dt,safe,cue)) continue;
    const dog = e.spec.id === "dog";
    const sees =
      !safe &&
      elevation(e.x, e.z) === floor &&
      detects(e, s, c.obstacles, sprint);
    if (e.mode === "exhausted") {
      // Catch a breath without learning the player's unseen location.
      if (sees) {
        c.exposed ||= !dog;
        e.memory = {x:s.x,z:s.z};
      }
      e.exhaustedFor -= dt;
      brake(e,dt);
      e.sweep += dt * CHASE.searchTempo;
      aim(e,e.facing + Math.sin(e.sweep)*.35,dt);
      if (e.exhaustedFor <= 0) {
        e.mode = sees ? "pursuit" : "search";
        e.reaction = sees ? cfg.reaction : 0;
        e.timer = 0;
        e.scanBase = null;
        e.scanTime = 0;
        e.searchPoint = null;
        e.searchMoves = 0;
        e.pursuitTime = 0;
      }
      continue;
    }
    if (sees) {
      c.exposed ||= !dog;
      e.timer = 0;
      // No state writes a new target while the player is out of the beam.
      e.memory = { x: s.x, z: s.z };
      const prior = e.mode;
      e.attention = Math.min(1, e.attention + dt * e.spec.notice * cfg.notice);
      if (prior === "search" || e.attention >= 1) e.mode = "pursuit";
      else if (prior !== "pursuit")
        e.mode = e.attention >= 0.52 ? "alert" : "suspicious";

      if (
        e.mode === "suspicious" &&
        prior !== "suspicious" &&
        prior !== "alert"
      )
        cue(dog ? "bark" : "notice");
      if (e.mode === "pursuit" && prior !== "pursuit" && prior !== "search") {
        e.surprised = 0.8;
        e.pursuitTime = 0;
        e.reaction = cfg.reaction;
        e.pace = 0;
        c.heat[region(e)] = Math.min(1, c.heat[region(e)] + 0.58);
        cue(dog ? "bark" : "discover");
        if (s.difficulty === "survival") callForBackup(c, e, key);
        else c.alarm = { origin:{x:e.x,z:e.z}, floor:elevation(e.x,e.z), ttl:1.2,
          caller:e.spec.id, heard:[key] };
      }
      aim(e, Math.atan2(e.memory.x - e.x, e.memory.z - e.z), dt);
    } else {
      e.timer += dt;
      e.attention = Math.max(0, e.attention - dt * 0.85);
      if (e.mode === "pursuit") {
        e.mode = "search";
        e.timer = 0;
        e.scanBase = null;
        e.scanTime = 0;
        e.searchPoint = null;
        e.searchMoves = 0;
        e.repath = 0;
        e.path = [];
      }
      if ((e.mode === "suspicious" || e.mode === "alert") && e.attention <= 0) {
        e.mode = safe ? "wander" : "investigate";
        e.timer = 0;
        e.path = [];
        e.repath = 0;
      }
    }

    switch (e.mode) {
      case "pursuit": {
        e.pursuitTime += dt;
        const limit = e.spec.id === "thief" ? 5.5 : e.spec.id === "punk" ? 7 :
          e.spec.id === "shopper" ? 7.5 : e.spec.id === "dog" ? 9 : 10;
        if (e.pursuitTime >= limit) {
          e.mode = "exhausted";
          e.exhaustedFor = e.spec.id === "thief" ? 1.4 : .85;
          brake(e,dt);
          break;
        }
        c.heat[region(e)] = Math.min(1, c.heat[region(e)] + dt * 0.065);
        if (e.reaction > 0) {
          brake(e, dt);
          break;
        }
        if (sees && gap(e, s) < CHASE.tagReach && c.cooldown <= 0) {
          s.hp = Math.max(0, s.hp - cfg.damage);
          c.cooldown = cfg.tagGrace;
          e.reaction = CHASE.tagPause;
          e.pace = 0;
          cue("tag");
          break;
        }
        travel(e, e.memory, pursuitSpeed(e, s.difficulty), dt, c.obstacles);
        break;
      }
      case "rally":
        if (e.timer >= RALLY.gatherSeconds) {
          e.mode = "return";
          e.path = [];
          e.repath = 0;
        } else if (gap(e, e.memory) < .65) {
          e.mode = "search";
          e.timer = e.scanTime = e.searchMoves = 0;
          e.scanBase = e.heading;
          e.searchPoint = null;
          e.path = [];
          e.repath = 0;
        } else {
          travel(e, e.memory, RALLY.walk, dt, c.obstacles);
          aim(e, e.facing, dt);
        }
        break;
      case "investigate":
        if (gap(e,e.memory) < .4 || e.timer > 2.4) {
          e.mode = "return";
          e.path = [];
          e.repath = 0;
        } else {
          travel(e,e.memory,e.spec.walk,dt,c.obstacles);
          aim(e,e.facing,dt);
        }
        break;
      case "search":
        search(e, c, s, dt, safe);
        break;
      case "pause":
        brake(e, dt);
        e.pauseRemaining -= dt;
        e.sweep += dt * CHASE.patrolTempo;
        if (e.patrolStyle === "feint" && e.patrolStops >= 3) {
          const [x, z] = e.spec.route[e.routeIndex % e.spec.route.length];
          const nextHeading = Math.atan2(x - e.x, z - e.z);
          const side = e.patrolStops % 2 ? 1 : -1;
          // Look off the current lane, then point at the backtrack before moving.
          // Authored stops and normal steering keep this readable and repeatable.
          aim(e, e.pauseRemaining > .48 ? e.facing + side * 1.4 : nextHeading, dt);
        } else aim(e, e.facing + Math.sin(e.sweep) * CHASE.patrolSweep, dt);
        if (e.pauseRemaining <= 0) e.mode = "wander";
        break;
      case "return":
      case "wander":
        patrol(e, dt, c.obstacles, s.campaign.day);
        break;
      default:
        brake(e, dt);
    }
  }
  const pursuing = c.enemies.some((e) => e.active && (e.mode === "pursuit" || e.mode === "exhausted"));
  if (c.pursuing && !pursuing) cue("lost");
  c.pursuing = pursuing;
  const contact = c.enemies.some((e) => e.active && threat(e));
  if (c.contact && !contact) {
    c.escaped = 2.8;
    c.shield = 1.35;
    cue("escape");
  }
  c.contact = contact;
}
export function beamPoint(e: Enemy, edge: number) {
  return direction(e.heading + e.spec.half * edge);
}
export const doorCenter = center;
