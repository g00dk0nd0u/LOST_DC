import { describe, expect, it } from "vitest";
import { openingCover } from "../src/data/main-building";
import { areaAt } from "../src/data/campus";
import { blocked, center, clearLine, rayDistance, roomAt, solids, type Point } from "../src/data/world";
import { createChase, detects, refuge, tickChase } from "../src/game/chase";
import { pathfind } from "../src/game/navigation";
import { decode, fresh } from "../src/game/state";

const pockets = [
  { from: { x: -8.65, z: 10.25 }, behind: { x: -4.5, z: 9.25 }, open: { x: -4.5, z: 11 } },
  { from: { x: 5.7, z: 10.58 }, behind: { x: 9.5, z: 9.75 }, open: { x: 9.5, z: 11.25 } },
  { from: { x: 14.9, z: 11.5 }, behind: { x: 10.5, z: 12.5 }, open: { x: 10.5, z: 11.34 } },
  { from: { x: 19.05, z: 10.55 }, behind: { x: 23.5, z: 9.68 }, open: { x: 23.5, z: 11.3 } },
  { from: { x: 43.75, z: -27.6 }, behind: { x: 49, z: -26 }, open: { x: 49, z: -28 } },
] as const;

function face(a: Point, b: Point) {
  return Math.atan2(b.x - a.x, b.z - a.z);
}

describe("opening Survival cover", () => {
  for (const [i, { from, behind, open }] of pockets.entries())
    it(`blocks the enemy's real detection ray at hiding pocket ${i + 1}`, () => {
      const cover = openingCover[i];
      const { x, z } = center(cover);
      expect(blocked(x, z)).toBe(true);
      expect(blocked(behind.x, behind.z)).toBe(false);
      expect(refuge(behind)).toBe(false); // cover only, not a global safety zone
      const enemy = { ...createChase().enemies[3], ...from, heading: face(from, behind) };
      const distance = Math.hypot(behind.x - from.x, behind.z - from.z);
      expect(rayDistance(from, (behind.x - from.x) / distance, (behind.z - from.z) / distance,
        distance, [], 0, solids.filter(other => other !== cover))).toBeCloseTo(distance);
      expect(detects(enemy, behind, [], false)).toBe(false);
      expect(detects(enemy, open, [], false)).toBe(true);
      expect(pathfind([open.x,open.z], [behind.x,behind.z]).length).toBeGreaterThan(0);
    });

  it("breaks pursuit into a search at the last visible point, not a magical escape", () => {
    const { from, behind, open } = pockets[1];
    const chase = createChase();
    chase.enemies = [{ ...chase.enemies[3], ...from, heading: face(from, behind),
      mode: "pursuit", active: true, memory: { ...open } }];
    chase.pursuing = true;
    const state = { ...fresh(), ...behind, difficulty: "survival" as const };
    tickChase(chase, state, 1 / 60, false);
    expect(chase.enemies[0].mode).toBe("search");
    expect(chase.enemies[0].memory).toEqual(open);
    expect(chase.exposed).toBe(false);
  });

  it("leaves the central passage, freight gate and opening objectives accessible", () => {
    for (const z of [10.4, 11, 11.6]) {
      expect(clearLine({ x: -14, z }, { x: 29, z }, [], .24)).toBe(true);
    }
    expect(clearLine({ x: 43, z: -31 }, { x: 43, z: -19 }, [], .24)).toBe(true);
    for (const goal of [[15,7], [25,16], [34,10]] as [number,number][]) {
      expect(pathfind([5,7], goal).at(-1)).toEqual(goal);
    }
  });
});

describe("saved positions predating the cover cases", () => {
  for (const [i, cover] of openingCover.entries())
    it(`resumes an existing v4 save inside case ${i + 1} on nearby clear floor`, () => {
      const state = { ...fresh("survival"), ...center(cover), hp: 71, stage: 1,
        inventory: ["Handheld radio", "Half a rice cracker"], history: ["Read the notice."],
        trust: 2, found: ["reception", "noc"] };
      const result = decode(JSON.stringify(state));
      if (!result) throw new Error("A valid old save was discarded");
      const { x, z } = result;
      expect(blocked(x, z)).toBe(false);
      expect(areaAt(x, z)).toBe(areaAt(state.x, state.z));
      expect(roomAt(x, z)?.id).toBe(roomAt(state.x, state.z)?.id);
      expect(Math.hypot(x - state.x, z - state.z)).toBeLessThan(1.1);
      expect({ ...result, x: state.x, z: state.z }).toEqual(state);
    });

  it("nudges a position clipped by the player radius, but keeps clear saves exact", () => {
    const cover = openingCover[1];
    const state = { ...fresh(), x: 8, z: cover.z + cover.d + .08 };
    const result = decode(JSON.stringify(state));
    expect(result?.x).toBe(state.x);
    expect(result?.z).toBeCloseTo(cover.z + cover.d + .25);
    expect(decode(JSON.stringify({ ...state, z: 11 }))).toEqual({ ...state, z: 11 });
  });

  it("does not rescue a position blocked both by old wall and new case padding", () => {
    expect(decode(JSON.stringify({ ...fresh(), x: 8, z: 9.12 }))).toBeNull();
    expect(decode(JSON.stringify({ ...fresh(), x: 8, z: 8.9 }))).toBeNull();
  });
});
