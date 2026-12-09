import { areaAt, withinCampus } from "../data/campus";
import { expansionAt } from "../data/expansion";
import { interiorAt } from "../data/interiors";
import { districtAt } from "../data/region";
import { blocked, clearLine, type Point } from "../data/world";
import type { GadgetKind } from "../data/gadget-stashes";
import { detects, refuge, type Chase, type Enemy } from "./chase";
import { isFriendly } from "./party";
import type { State } from "./state";

export type { GadgetKind };
export type PlacedGadget = Point & { id: number; kind: GadgetKind; age: number };
export type GadgetCue = "slip" | "flash" | "radio";

export const GADGETS = {
  maxActive: 3,
  separation: .75,
  bananaRadius: .55,
  bananaStun: 2.2,
  bananaLifetime: 45,
  flashDelay: 5,
  flashRadius: 4.5,
  flashStun: 2.8,
  radioStart: .25,
  radioRadius: 8,
  radioMuffledRadius: 3,
  radioLifetime: 8,
} as const;
const ids = new WeakMap<PlacedGadget[], number>();
const radioListeners = new WeakMap<PlacedGadget, WeakSet<Enemy>>();
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const reached = (time: number, threshold: number) => time >= threshold - 1e-8;

function mainFloor(p: Point) {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z) ||
      !withinCampus(p.x, p.z) || interiorAt(p.x, p.z) ||
      districtAt(p.x, p.z) || expansionAt(p.x, p.z)) return false;
  const area = areaAt(p.x, p.z);
  return area === "ground" || area === "yard";
}

/** Returns true only when a physical, non-stacking gadget actually enters the scene. */
export function deployGadget(active: PlacedGadget[], kind: GadgetKind, p: Point): boolean {
  if (active.length >= GADGETS.maxActive || !mainFloor(p) || refuge(p) ||
      blocked(p.x, p.z, .24) || active.some(g => gap(g, p) < GADGETS.separation)) return false;
  const id = (ids.get(active) ?? 0) + 1;
  ids.set(active, id);
  active.push({ id, kind, x: p.x, z: p.z, age: 0 });
  return true;
}

function hostile(e: Enemy, state: State) {
  return e.active && e.mode !== "friendly" && e.mode !== "neutral" &&
    !(e.wave === undefined && isFriendly(state, e.spec.id)) &&
    mainFloor(e) && !refuge(e);
}

function interrupt(e: Enemy, seconds: number) {
  // Pause the NPC only; the player, party, room safety and campaign are unchanged.
  e.distracted = Math.max(e.distracted, seconds);
  e.surprised = Math.max(e.surprised, .65);
  e.pace = e.speed = e.attention = e.timer = e.reaction = e.repath = 0;
  e.path = [];
  e.mode = "return";
}

function attract(e: Enemy, location: Point) {
  // Match an ordinary alarm response: travel to the heard point, then check it.
  // The source is the placed radio, never the current player's coordinates.
  e.mode = "rally";
  e.memory = { x: location.x, z: location.z };
  e.timer = e.pauseRemaining = e.repath = 0;
  e.attention = .25;
  e.path = [];
}

export function tickGadgets(
  active: PlacedGadget[],
  chase: Chase,
  state: State,
  dt: number,
  cue: (event: GadgetCue) => void = () => {},
): void {
  if (active.length === 0 || !Number.isFinite(dt) || dt <= 0 || !mainFloor(state)) return;
  for (let i = 0; i < active.length;) {
    const g = active[i];
    const before = g.age;
    g.age += dt;
    let consumed = false;
    if (g.kind === "banana") {
      consumed = reached(g.age, GADGETS.bananaLifetime);
      if (!consumed) {
        let closest: Enemy | undefined;
        let distance: number = GADGETS.bananaRadius;
        for (const enemy of chase.enemies) {
          const candidate = gap(enemy, g);
          if (enemy.speed > .03 && candidate <= distance && hostile(enemy, state) &&
              clearLine(enemy, g, chase.obstacles)) {
            closest = enemy;
            distance = candidate;
          }
        }
        if (closest) {
          interrupt(closest, GADGETS.bananaStun);
          consumed = true;
          cue("slip");
        }
      }
    } else if (g.kind === "flash") {
      consumed = reached(g.age, GADGETS.flashDelay);
      if (consumed) {
        for (const enemy of chase.enemies) {
          if (gap(enemy, g) <= GADGETS.flashRadius && hostile(enemy, state) &&
              clearLine(g, enemy, chase.obstacles))
            interrupt(enemy, GADGETS.flashStun);
        }
        cue("flash");
      }
    } else {
      if (!reached(before, GADGETS.radioStart) && reached(g.age, GADGETS.radioStart))
        cue("radio");
      consumed = reached(g.age, GADGETS.radioLifetime);
      if (!consumed && reached(g.age, GADGETS.radioStart)) {
        let listeners = radioListeners.get(g);
        if (!listeners) radioListeners.set(g, listeners = new WeakSet());
        for (const enemy of chase.enemies) {
          const distance = gap(enemy, g);
          if (distance > GADGETS.radioRadius || listeners.has(enemy) ||
              !hostile(enemy, state) || enemy.distracted > 0 ||
              enemy.mode === "pursuit" || enemy.mode === "exhausted") continue;
          // Nearby muffled sound can be heard without revealing anything behind
          // a wall, but farther away it travels only down a clear corridor.
          if (distance > GADGETS.radioMuffledRadius && !clearLine(g, enemy, chase.obstacles)) continue;
          if (!refuge(state) && detects(enemy, state, chase.obstacles, false)) continue;
          listeners.add(enemy);
          attract(enemy, g);
        }
      }
    }
    if (consumed) active.splice(i, 1);
    else i++;
  }
}
