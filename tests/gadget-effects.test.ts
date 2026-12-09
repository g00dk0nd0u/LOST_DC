import { expect, it } from "vitest";
import { clearLine } from "../src/data/world";
import { createChase, tickChase } from "../src/game/chase";
import { deployGadget, GADGETS, tickGadgets, type GadgetCue, type PlacedGadget } from "../src/game/gadget-effects";
import { fresh } from "../src/game/state";
import { SIM } from "../src/game/tuning";

function setup() {
  const state = { ...fresh("survival"), x: 5, z: 7, stage: 1 };
  const chase = createChase();
  for (const enemy of chase.enemies) enemy.active = false;
  const active: PlacedGadget[] = [];
  const cues: GadgetCue[] = [];
  return {
    state, chase, active, cues,
    tick: (dt: number) => tickGadgets(active, chase, state, dt, cue => cues.push(cue)),
  };
}

it("rejects placement in sanctuary, scenery, another floor, a stack, or over the cap", () => {
  const { active } = setup();
  const place = (x: number, z: number) => deployGadget(active, "banana", { x, z });
  expect(place(5, 7)).toBe(false); // reception
  expect(place(8, 9.75)).toBe(false); // transit-cover case
  expect(place(68, 11)).toBe(false); // second floor
  expect(place(Infinity, 11)).toBe(false);
  expect(place(9.5, 11)).toBe(true);
  expect(place(9.9, 11)).toBe(false);
  expect(place(11, 11)).toBe(true);
  expect(place(13, 11)).toBe(true);
  expect(place(15, 11)).toBe(false);
  expect(active).toHaveLength(GADGETS.maxActive);
  const old = active.pop()!.id;
  expect(place(15, 11)).toBe(true);
  expect(active.at(-1)!.id).toBeGreaterThan(old);
});

it("uses a banana only once, when the nearest eligible moving foe steps on it", () => {
  const { active, chase, state, cues, tick } = setup();
  const [near, second, far] = chase.enemies;
  expect(deployGadget(active, "banana", { x: 11, z: 11 })).toBe(true);
  Object.assign(near, { active: true, x: 11.2, z: 11, speed: 0, facing: Math.PI / 2 });
  Object.assign(second, { active: true, x: 11.4, z: 11, speed: 0 });
  Object.assign(far, { active: true, x: 11.61, z: 11, speed: .55 });
  tick(.1);
  expect(cues).toEqual([]);
  expect(active).toHaveLength(1);

  near.speed = second.speed = .45;
  tick(SIM.step);
  expect(active).toHaveLength(0);
  expect(near).toMatchObject({ distracted: GADGETS.bananaStun, speed: 0, mode: "return" });
  expect(second.distracted).toBe(0);
  expect(far.distracted).toBe(0);
  tick(SIM.step);
  expect(cues).toEqual(["slip"]);
  const stoppedX = near.x;
  for (let i = 0; i < 30; i++) tickChase(chase, state, SIM.step, false);
  expect(near.x).toBe(stoppedX);
  for (let i = 0; i < 40; i++) tickChase(chase, state, SIM.step, false);
  expect(near.distracted).toBeLessThanOrEqual(0);
  expect(near.x).toBeGreaterThan(stoppedX);
});

it("fires the flash at five unpaused seconds and affects only visible nearby hostiles", () => {
  const { active, chase, state, cues, tick } = setup();
  const [seen, walled, far, ally, sleeping] = chase.enemies;
  const p = { x: 11, z: 11 };
  expect(deployGadget(active, "flash", p)).toBe(true);
  Object.assign(seen, { active: true, x: 12.8, z: 11, mode: "pursuit" });
  Object.assign(walled, { active: true, x: 11, z: 7.2 });
  Object.assign(far, { active: true, x: 17, z: 11 });
  // A campaign ally is unaffected even if active before the next chase tick.
  state.campaign.flags.push("borrowed-cart");
  Object.assign(ally, { active: true, x: 11.7, z: 11 });
  Object.assign(sleeping, { active: false, x: 10.2, z: 11 });
  expect(clearLine(p, seen)).toBe(true);
  expect(clearLine(p, walled)).toBe(false);
  const hp = state.hp;

  for (let i = 0; i < 149; i++) tick(SIM.step);
  expect(active).toHaveLength(1);
  expect(cues).toEqual([]);
  expect(seen.distracted).toBe(0);
  tick(SIM.step);
  expect(active).toHaveLength(0);
  expect(seen).toMatchObject({ distracted: GADGETS.flashStun, mode: "return" });
  expect([walled, far, ally, sleeping].map(e => e.distracted)).toEqual([0, 0, 0, 0]);
  expect(state.hp).toBe(hp);
  tick(9);
  expect(cues).toEqual(["flash"]);
});

it("draws each listener to the radio once, not to the hidden player or away from an active pursuit", () => {
  const { active, state, chase, cues, tick } = setup();
  const [first, late, far, pursuing] = chase.enemies;
  const source = { x: 13, z: 11 };
  expect(deployGadget(active, "radio", source)).toBe(true);
  Object.assign(first, { active: true, x: 15.7, z: 11, heading: Math.PI / 2 });
  Object.assign(late, { active: true, x: 22.4, z: 11, heading: Math.PI / 2 });
  Object.assign(far, { active: true, x: 26, z: 11 });
  Object.assign(pursuing, { active: true, x: 14, z: 11, mode: "pursuit", memory: { x: 19, z: 11 } });
  // The player is around a solid wall (not merely protected by a refuge).
  Object.assign(state, { x: 11, z: 7.2 });
  expect(clearLine(first, state)).toBe(false);

  tick(.2);
  expect(first.mode).toBe("wander");
  expect(cues).toEqual([]);
  tick(.06);
  expect(first).toMatchObject({ mode: "rally", memory: source });
  expect(first.memory).not.toEqual({ x: state.x, z: state.z });
  expect(late).toMatchObject({ mode: "wander" });
  expect(far).toMatchObject({ mode: "wander" });
  expect(pursuing).toMatchObject({ mode: "pursuit", memory: { x: 19, z: 11 } });
  expect(cues).toEqual(["radio"]);

  // Advance the actual chase controller: a response leads to physical movement.
  for (let i = 0; i < 15; i++) tickChase(chase, state, SIM.step, false);
  expect(first.x).toBeLessThan(15.7);
  Object.assign(first, { mode: "return", memory: { x: 16, z: 11 } });
  Object.assign(late, { x: 19.5, z: 11 });
  tick(.2);
  expect(first.memory).toEqual({ x: 16, z: 11 });
  expect(late).toMatchObject({ mode: "rally", memory: source });
  tick(GADGETS.radioLifetime);
  expect(active).toHaveLength(0);
  expect(cues).toEqual(["radio"]);
});

it("does not advance or affect gadgets when off the main floor, and expires idle traps", () => {
  const { active, state, chase, cues, tick } = setup();
  expect(deployGadget(active, "banana", { x: 10, z: 11 })).toBe(true);
  Object.assign(chase.enemies[0], { active: true, x: 10, z: 11, speed: 1 });
  Object.assign(state, { x: 68, z: 11 });
  tick(GADGETS.bananaLifetime);
  expect(active[0].age).toBe(0);
  expect(chase.enemies[0].distracted).toBe(0);
  expect(cues).toEqual([]);

  Object.assign(state, { x: 5, z: 7 });
  chase.enemies[0].active = false;
  tick(GADGETS.bananaLifetime);
  expect(active).toHaveLength(0);
  expect(cues).toEqual([]);
});
