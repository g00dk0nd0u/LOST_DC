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
import { difficulty, SIM } from "./tuning";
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
    run: 3.05,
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
    run: 3.65,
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
    run: 3.15,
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
    run: 3.45,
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
    run: 4.05,
    notice: 1.35,
  },
] as const;
export type EnemyId = (typeof cast)[number]["id"];
type Phase =
  "wander" | "suspicious" | "alert" | "pursuit" | "search" | "return";
export type Enemy = Point & {
  spec: (typeof cast)[number];
  heading: number;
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
  escaped: number;
  shield: number;
  cooldown: number;
};
export type Cue =
  | "notice"
  | "discover"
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
    escaped: 0,
    shield,
    cooldown: 0,
  };
}

export const refuge = (p: Point) =>
  (p.x >= 0 && p.x < 9.5 && (p.z > 13.55 || p.z < 8.45)) || p.x >= 64;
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
    if ([player, ...c.enemies].some((p) => contains(door, p.x, p.z, 0.33)))
      return false;
    c.doors[id] = SIM.doorSeconds;
  }
  c.obstacles = doors.filter((d) => c.doors[d.id]);
  for (const e of c.enemies) e.repath = 0;
  return true;
}

export function detects(
  e: Enemy,
  p: Point,
  obstacles: readonly Rect[],
  sprint: boolean,
) {
  const dx = p.x - e.x,
    dz = p.z - e.z,
    d = Math.hypot(dx, dz);
  const forward = direction(e.heading);
  const dog = e.spec.id === "dog";
  const range = dog && !sprint ? 2.25 : e.spec.range;
  return (
    d <= range &&
    (dog ||
      d < 0.08 ||
      (dx * forward.x + dz * forward.z) / d >= Math.cos(e.spec.half)) &&
    clearLine(e, p, obstacles)
  );
}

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
      e.repath = 0.38;
    }
    while (e.path.length && gap(e, { x: e.path[0][0], z: e.path[0][1] }) < 0.17)
      e.path.shift();
    if (!e.path.length) return;
    target = { x: e.path[0][0], z: e.path[0][1] };
  }
  const dx = target.x - e.x,
    dz = target.z - e.z,
    d = Math.hypot(dx, dz);
  if (d < 0.04) return;
  e.heading = Math.atan2(dx, dz);
  const before = { x: e.x, z: e.z };
  const distance = Math.min(d, speed * dt);
  move(e, (dx / d) * distance, (dz / d) * distance, obstacles);
  e.speed = gap(e, before) / dt;
}

export function distractDog(c: Chase, s: State) {
  const dog = c.enemies.find((e) => e.spec.id === "dog")!;
  const item = s.inventory.indexOf("Half a rice cracker");
  if (item < 0 || gap(s, dog) > 5.8 || !clearLine(s, dog, c.obstacles))
    return false;
  s.inventory.splice(item, 1);
  dog.distracted = SIM.distractionSeconds;
  dog.mode = "wander";
  dog.attention = 0;
  dog.timer = 0;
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
  const safe = refuge(s) || s.stage === 0 || c.shield > 0;
  for (const e of c.enemies) {
    e.speed = 0;
    if (!e.active && c.heat[region(e)] >= cfg.heat) e.active = true;
    if (!e.active) continue;
    e.repath -= dt;
    e.surprised = Math.max(0, e.surprised - dt);
    if (e.distracted > 0) {
      e.distracted -= dt;
      continue;
    }
    const sees = !safe && detects(e, s, c.obstacles, sprint);
    const was = e.mode;
    if (sees) {
      e.timer = 0;
      e.memory = { x: s.x, z: s.z };
      e.attention = Math.min(1, e.attention + dt * e.spec.notice * cfg.notice);
      e.mode =
        e.mode === "pursuit" || e.mode === "search" || e.attention >= 1
          ? "pursuit"
          : e.attention >= 0.52
            ? "alert"
            : "suspicious";
      if (e.mode === "suspicious" && was !== "suspicious")
        cue(e.spec.id === "dog" ? "bark" : "notice");
      if (e.mode === "pursuit" && was !== "pursuit" && was !== "search") {
        e.surprised = 0.85;
        c.heat[region(e)] = Math.min(1, c.heat[region(e)] + 0.58);
        cue(e.spec.id === "dog" ? "bark" : "discover");
      }
      if (e.mode !== "pursuit") e.heading = Math.atan2(s.x - e.x, s.z - e.z);
    } else {
      e.timer += dt;
      e.attention = Math.max(0, e.attention - dt * 0.85);
      if (e.mode === "pursuit" && e.timer > 0.3) {
        e.mode = "search";
        e.timer = 0;
        e.repath = 0;
      }
      if (
        e.mode === "search" &&
        (e.timer > cfg.search || (safe && e.timer > 1.1))
      )
        e.mode = "return";
      if ((e.mode === "suspicious" || e.mode === "alert") && e.attention === 0)
        e.mode = "wander";
    }
    if (e.mode === "pursuit" || e.mode === "search") {
      const d = gap(e, s);
      if (sees && d < 0.77 && c.cooldown === 0) {
        s.hp = Math.max(0, s.hp - cfg.damage);
        c.cooldown = 1.6;
        s.stamina = Math.max(20, s.stamina - 12);
        cue("tag");
      }
      if (gap(e, e.memory) > 0.36)
        travel(
          e,
          e.memory,
          e.spec.run * cfg.pursuit * (e.mode === "search" ? 0.64 : 1),
          dt,
          c.obstacles,
        );
      else if (e.mode === "search") e.heading += dt * 1.75;
      if (e.mode === "pursuit")
        c.heat[region(e)] = Math.min(1, c.heat[region(e)] + dt * 0.071);
    }
    if (e.mode === "wander" || e.mode === "return") {
      const route = e.spec.route;
      const [x, z] = route[e.routeIndex % route.length];
      if (gap(e, { x, z }) < 0.24) {
        e.routeIndex++;
        e.mode = "wander";
        e.repath = 0;
      } else travel(e, { x, z }, e.spec.walk, dt, c.obstacles);
    }
  }
  const contact = c.enemies.some(threat);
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
