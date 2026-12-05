import { blocked } from "../data/world";
export type State = {
  version: 1;
  x: number;
  z: number;
  hp: number;
  stamina: number;
  battery: number;
  night: boolean;
  elapsed: number;
  stage: number;
  trust: number;
  choice: string;
  recovered: boolean;
  nvUsed: boolean;
  found: string[];
  inventory: string[];
  history: string[];
  fuel: number;
};
export const fresh = (): State => ({
  version: 1,
  x: 5,
  z: 7,
  hp: 68,
  stamina: 100,
  battery: 100,
  night: false,
  elapsed: 0,
  stage: 0,
  trust: 0,
  choice: "",
  recovered: false,
  nvUsed: false,
  found: ["reception"],
  inventory: [
    "Handheld radio",
    "Night-vision monocular",
    "Half a rice cracker",
  ],
  history: [],
  fuel: 72,
});
export function advance(
  s: State,
  dt: number,
  moving: boolean,
  sprint: boolean,
) {
  s.elapsed += dt;
  s.fuel = Math.max(0, 72 - s.elapsed / 3600);
  s.battery = Math.max(
    0,
    Math.min(100, s.battery + (s.night ? -1.6 : 0.18) * dt),
  );
  if (s.battery === 0) s.night = false;
  if (s.night) s.nvUsed = true;
  s.stamina = Math.max(
    0,
    Math.min(100, s.stamina + (moving && sprint ? -14 : 8) * dt),
  );
}
export function move(s: State, dx: number, dz: number) {
  if (!blocked(s.x + dx, s.z)) s.x += dx;
  if (!blocked(s.x, s.z + dz)) s.z += dz;
}
export function restore(s: State) {
  if (s.stage === 1) {
    s.stage = 2;
    s.found.push("ups", "generator", "mmr");
    return true;
  }
  return false;
}
export function decide(s: State, choice: string) {
  s.choice = choice;
  s.trust += choice === "neighbors" ? 2 : choice === "team" ? 1 : 0;
  s.stage = 3;
}
export function recover(s: State) {
  s.hp = 100;
  s.battery = 100;
  s.recovered = true;
  if (s.stage === 3) s.stage = 4;
}
const SAVE = "last-shift.save.v1";
export function save(s: State) {
  try {
    localStorage.setItem(SAVE, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export function decode(raw: string): State | null {
  try {
    const s = JSON.parse(raw);
    if (
      s.version !== 1 ||
      !Number.isFinite(s.x) ||
      !Number.isFinite(s.z) ||
      blocked(s.x, s.z) ||
      !Number.isInteger(s.stage) ||
      s.stage < 0 ||
      s.stage > 4
    )
      return null;
    if (
      !["found", "inventory", "history"].every(
        (k) =>
          Array.isArray(s[k]) &&
          s[k].every((v: unknown) => typeof v === "string" && !/[<>]/.test(v)),
      )
    )
      return null;
    if (
      !["", "neighbors", "team", "ask"].includes(s.choice) ||
      !Number.isFinite(s.elapsed) ||
      s.elapsed < 0 ||
      !Number.isFinite(s.fuel) ||
      s.fuel < 0 ||
      s.fuel > 72 ||
      typeof s.night !== "boolean"
    )
      return null;
    const v = { ...fresh(), ...s };
    for (const k of ["hp", "stamina", "battery"] as const)
      if (!Number.isFinite(v[k]) || v[k] < 0 || v[k] > 100) return null;
    return v;
  } catch {
    return null;
  }
}
export function load() {
  try {
    const raw = localStorage.getItem(SAVE);
    return raw ? decode(raw) : null;
  } catch {
    return null;
  }
}
export type Guard = {
  x: number;
  z: number;
  mode:
    | "idle"
    | "wander"
    | "suspicious"
    | "alert"
    | "pursuit"
    | "search"
    | "return";
  timer: number;
  heading: number;
  alert: number;
};
export const guardStart = (): Guard => ({
  x: 17,
  z: 11,
  mode: "wander",
  timer: 0,
  heading: Math.PI / 2,
  alert: 0,
});
export function tickGuard(g: Guard, s: State, dt: number) {
  const dist = Math.hypot(s.x - g.x, s.z - g.z),
    dx = s.x - g.x,
    dz = s.z - g.z;
  const sees =
    dist < 4.8 &&
    Math.cos(Math.atan2(dx, dz) - g.heading) > 0.5 &&
    Array.from(
      { length: 12 },
      (_, i) =>
        !blocked(g.x + (dx * (i + 1)) / 13, g.z + (dz * (i + 1)) / 13, 0.05),
    ).every(Boolean);
  if (sees) {
    g.alert = Math.min(1, g.alert + dt * 0.9);
    g.heading = Math.atan2(dx, dz);
    g.timer = 0;
    g.mode =
      g.alert > 0.85 ? "pursuit" : g.alert > 0.4 ? "alert" : "suspicious";
  } else {
    g.alert = Math.max(0, g.alert - dt * 0.24);
    g.timer += dt;
    if (g.mode === "pursuit") g.mode = "search";
    if (g.mode === "search" && g.timer > 4) g.mode = "return";
  }
  if (g.mode === "pursuit") {
    const speed = 1.65 * dt;
    if (dist > 0.8) {
      if (!blocked(g.x + (dx / dist) * speed, g.z)) g.x += (dx / dist) * speed;
      if (!blocked(g.x, g.z + (dz / dist) * speed)) g.z += (dz / dist) * speed;
    } else {
      s.hp = Math.max(10, s.hp - dt * 5);
    }
  }
  if (["wander", "return", "idle"].includes(g.mode)) {
    const target = g.heading > 0 ? 19 : 12,
      d = target - g.x;
    if (Math.abs(d) < 0.15)
      g.heading = g.heading > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.x += Math.sign(d) * dt * 0.65;
    g.z += (11 - g.z) * Math.min(1, dt * 2);
    g.mode = "wander";
  }
}
