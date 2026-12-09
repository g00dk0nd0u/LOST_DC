import { expect, it } from "vitest";
import { areaAt } from "../src/data/campus";
import { blocked, direction, roomAt } from "../src/data/world";
import { arrivalWaves, cast, createChase, detects, flashlight, tickChase } from "../src/game/chase";
import { fresh } from "../src/game/state";
import { SIM } from "../src/game/tuning";

it("keeps Day 1 reinforcements coming from both outdoor areas without overrunning reception", () => {
  const state = fresh("survival");
  const chase = createChase();
  const launches: number[] = [];
  const entries = { yard: 0, apron: 0 };
  const entered = new Set<number>();
  const longLights = new Set<number>();
  const feints = new Set<number>();
  for (let step = 1; step <= 112 / SIM.step; step++) {
    tickChase(chase, state, SIM.step, false, cue => {
      if (cue !== "arrival") return;
      const enemy = chase.enemies.at(-1)!;
      expect(areaAt(enemy.x, enemy.z)).toBe("yard");
      entries[enemy.x < 0 ? "yard" : "apron"]++;
      launches.push(step * SIM.step);
      if (enemy.patrolStyle === "long-light") {
        const normal = cast[arrivalWaves[enemy.wave!].actor];
        const beam = flashlight(enemy);
        expect(beam.range).toBeCloseTo(normal.range * 1.6);
        expect(beam.cutoff).toBeGreaterThan(Math.cos(normal.half));
        const forward = direction(enemy.heading);
        const end = { x: enemy.x + forward.x * normal.range * 1.3,
          z: enemy.z + forward.z * normal.range * 1.3 };
        expect(detects(enemy, end, [], false)).toBe(true);
        expect(detects({ ...enemy, spec: { ...enemy.spec, range: normal.range } }, end, [], false)).toBe(false);
        longLights.add(enemy.wave!);
      }
    });
    for (const enemy of chase.enemies.slice(cast.length)) {
      expect(blocked(enemy.x, enemy.z)).toBe(false);
      if (areaAt(enemy.x, enemy.z) === "ground") entered.add(enemy.wave!);
      else expect(entered.has(enemy.wave!)).toBe(false);
      expect(roomAt(enemy.x, enemy.z)?.id).not.toBe("reception");
      if (enemy.patrolStyle === "feint" && enemy.mode === "pause" && enemy.patrolStops >= 3) {
        const swing = Math.atan2(Math.sin(enemy.heading - enemy.facing), Math.cos(enemy.heading - enemy.facing));
        if (Math.abs(swing) > .8) {
          expect(enemy.speed).toBe(0);
          feints.add(enemy.wave!);
        }
      }
    }
  }
  expect(launches).toHaveLength(12);
  expect(entries).toEqual({ yard: 6, apron: 6 });
  expect(launches.filter(at => at < 11)).toHaveLength(3);
  expect(launches.at(-1)).toBeGreaterThan(70);
  launches.forEach((at, i) => {
    expect(Math.abs(at - arrivalWaves[i].at)).toBeLessThan(SIM.step + 0.001);
    if (i > 0) expect(at - launches[i - 1]).toBeLessThanOrEqual(8 + SIM.step + 0.001);
  });
  expect(entered.size).toBe(12);
  expect(longLights.size).toBe(2);
  expect(feints.size).toBe(2);
  expect(chase.enemies).toHaveLength(cast.length + 12);
  expect(state.stage).toBe(0);
  expect(state.hp).toBe(fresh("survival").hp);
});

it("does not add the opening waves in Story or on later days", () => {
  for (const state of [fresh("story"), fresh("survival")]) {
    if (state.difficulty === "survival") state.campaign.day = 2;
    const chase = createChase();
    for (let i = 0; i < 60; i++) tickChase(chase, state, 1, false);
    expect(chase.enemies).toHaveLength(cast.length);
  }
});

it("lets a Survival sighting spread to nearby and relayed patrols without revealing the hidden player", () => {
  const state = { ...fresh("survival"), x: 7, z: 11 };
  const chase = createChase();
  const [caller, nearby, relayed, far, otherFloor] = chase.enemies;
  Object.assign(caller, { x: 10, z: 11, heading: -Math.PI / 2, facing: -Math.PI / 2, attention: .98 });
  Object.assign(nearby, { x: 17.5, z: 11, heading: Math.PI / 2 });
  Object.assign(relayed, { x: 23.5, z: 11, heading: Math.PI / 2 });
  Object.assign(far, { x: 41.8, z: 11.1, heading: Math.PI / 2, active: false });
  Object.assign(otherFloor, { x: 69, z: 11, active: false });
  const cues: string[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) tickChase(chase, state, SIM.step, false, cue => cues.push(cue));
  };
  step(1);
  expect(caller.mode).toBe("pursuit");
  expect(chase.rally?.target).toEqual({ x: 10, z: 11 });
  expect(nearby.active).toBe(false);
  expect(relayed.active).toBe(false);
  expect(cues).not.toContain("rally");

  // Duck behind the wall into Crew Dispatch, outside direct flashlight sight.
  Object.assign(state, { x: 16.5, z: 15.8 });
  step(16);
  expect(nearby.mode).toBe("rally");
  expect(nearby.active).toBe(true);
  expect(nearby.memory).toEqual({ x: 10, z: 11 });
  expect(relayed.active).toBe(false);
  step(37);
  expect(nearby.x).toBeLessThan(17);
  expect(relayed.active).toBe(true);
  expect(relayed.mode).toBe("rally");
  expect(relayed.x).toBeLessThan(23.5);
  expect(relayed.memory).toEqual({ x: 10, z: 11 });
  expect(far.active).toBe(false);
  expect(otherFloor.active).toBe(false);
  expect(cues.filter(cue => cue === "rally")).toHaveLength(1);

  const hp = state.hp;
  Object.assign(state, { x: 5, z: 7 });
  step(18 / SIM.step);
  expect(chase.rally).toBeNull();
  expect(chase.contact).toBe(false);
  expect(cues.filter(cue => cue === "rally")).toHaveLength(1);
  expect(state.hp).toBe(hp);
});

it("caps the number of responders and never starts the Survival rally in Story", () => {
  const state = { ...fresh("survival"), x: 7, z: 11 };
  const chase = createChase();
  const caller = chase.enemies[0];
  Object.assign(caller, { x: 10, z: 11, heading: -Math.PI / 2, facing: -Math.PI / 2, attention: .98 });
  chase.enemies = [
    caller,
    ...Array.from({ length: 12 }, (_, wave) => ({
      ...chase.enemies[1], wave, x: 11 + wave * .4, z: 11,
      heading: Math.PI / 2, path: [], active: true,
    })),
  ];
  const cues: string[] = [];
  tickChase(chase, state, SIM.step, false, cue => cues.push(cue));
  Object.assign(state, { x: 16.5, z: 15.8 });
  for (let i = 0; i < 24; i++) tickChase(chase, state, SIM.step, false, cue => cues.push(cue));
  expect(chase.rally?.heard.size).toBe(7); // caller + six responders
  expect(cues.filter(cue => cue === "rally")).toHaveLength(1);

  const story = { ...fresh(), x: 7, z: 11, stage: 1 };
  const storyChase = createChase();
  Object.assign(storyChase.enemies[0], { x: 10, z: 11, heading: -Math.PI / 2, facing: -Math.PI / 2, attention: .99 });
  tickChase(storyChase, story, SIM.step, false);
  expect(storyChase.rally).toBeNull();
  expect(storyChase.alarm?.origin).toEqual({ x: 10, z: 11 });
});
