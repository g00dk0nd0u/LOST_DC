import { interiorAt } from "../data/interiors";
import { districtAt, local, restPoint, type District } from "../data/region";
import { isFriendly } from "./party";
import { isDogSnack } from "./items";
import { elevation } from "../data/campus";
import {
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
export type EnemyId = (typeof cast)[number]["id"];
type Phase =
  "wander" | "suspicious" | "alert" | "pursuit" | "search" | "return";
export type Enemy = Point & {
  spec: Omit<(typeof cast)[number], "route"> & { route: readonly (readonly [number, number])[] };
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
  path: [number, number][];
  repath: number;
  speed: number;
  active: boolean;
  surprised: number;
  distracted: number;
};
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
};
export type Cue =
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
  | "recover";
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
  };
}

export function refuge(p: Point) {
  const interior = interiorAt(p.x, p.z);
  if (interior) return ['home', 'clinic', 'inn'].includes(interior.theme);
  const district = districtAt(p.x, p.z);
  if (district) {
    const rest = restPoint(district);
    return !district.patrol || Boolean(district.rest && gap(p, rest) < 3.5);
  }
  return (p.x >= 0 && p.x < 9.5 && (p.z > 13.55 || p.z < 8.45)) || p.x >= 64;
}
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const threat = (e: Enemy) => e.mode === "pursuit" || e.mode === "search";
export const region = (p: Point) => (p.x < 20 ? 0 : 1);
export function roomStatus(id: string, s: State, c: Chase) {
  if (id === "electrical" && s.stage >= 2) return "restored";
  if (id === "hall" && c.doors["hall-front"] && c.doors["hall-side"])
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
function patrol(e: Enemy, dt: number, obstacles: readonly Rect[], day: number) {
  const route = patrolRoute(e, day);
  const [x, z] = route[e.routeIndex % route.length];
  if (gap(e, { x, z }) < 0.24) {
    e.routeIndex++;
    e.mode = "wander";
    e.repath = 0;
    brake(e, dt);
  } else travel(e, { x, z }, e.spec.walk, dt, obstacles);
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
    brake(e, dt);
    e.scanTime += dt;
    aim(
      e,
      e.scanBase + Math.sin(e.scanTime * CHASE.searchTempo * (e.spec.id === "punk" ? 1.25 : 1)) * CHASE.searchSweep,
      dt,
    );
  }
  if (
    e.scanTime >= difficulty[s.difficulty].search ||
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

export function tickChase(
  c: Chase,
  s: State,
  dt: number,
  sprint: boolean,
  cue: (kind: Cue) => void = () => {},
) {
  const cfg = difficulty[s.difficulty];
  c.shield = Math.max(0, c.shield - dt);
  c.cooldown = Math.max(0, c.cooldown - dt);
  c.escaped = Math.max(0, c.escaped - dt);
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
  const safe = refuge(s) || s.stage === 0 || c.shield > 0;
  c.exposed = false;
  const district = districtAt(s.x, s.z);
  for (const e of c.enemies) {
    e.speed = 0;
    if (district ? e.spec.id !== district.patrol || isFriendly(s, e.spec.id) ||
        (e.spec.id === "punk" && s.campaign.flags.includes("passenger-list")) : isFriendly(s, e.spec.id)) {
      e.active = false;
      e.mode = "wander";
      continue;
    }
    if (!e.active && c.heat[region(e)] >= cfg.heat) e.active = true;
    if (!e.active) continue;
    e.repath -= dt;
    e.surprised = Math.max(0, e.surprised - dt);
    e.reaction = Math.max(0, e.reaction - dt);
    if (e.distracted > 0) {
      e.distracted -= dt;
      continue;
    }

    const dog = e.spec.id === "dog";
    const sees =
      !safe &&
      elevation(e.x, e.z) === floor &&
      detects(e, s, c.obstacles, sprint);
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
        e.reaction = cfg.reaction;
        e.pace = 0;
        c.heat[region(e)] = Math.min(1, c.heat[region(e)] + 0.58);
        cue(dog ? "bark" : "discover");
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
        e.repath = 0;
        e.path = [];
      }
      if ((e.mode === "suspicious" || e.mode === "alert") && e.attention <= 0)
        e.mode = "wander";
    }

    switch (e.mode) {
      case "pursuit":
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
      case "search":
        search(e, c, s, dt, safe);
        break;
      case "return":
      case "wander":
        patrol(e, dt, c.obstacles, s.campaign.day);
        break;
      default:
        brake(e, dt);
    }
  }
  const pursuing = c.enemies.some((e) => e.active && e.mode === "pursuit");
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
