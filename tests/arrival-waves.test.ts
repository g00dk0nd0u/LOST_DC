import { expect, it } from "vitest";
import { areaAt } from "../src/data/campus";
import { blocked, roomAt } from "../src/data/world";
import { arrivalWaves, cast, createChase, tickChase } from "../src/game/chase";
import { fresh } from "../src/game/state";

it("sends four staggered reserves from outside to indoor patrols before the opening briefing", () => {
  const state = fresh("survival");
  const chase = createChase();
  const launches: number[] = [];
  const entered = new Set<number>();
  for (let step = 1; step <= 60 * 60; step++) {
    tickChase(chase, state, 1 / 60, false, cue => {
      if (cue !== "arrival") return;
      const enemy = chase.enemies.at(-1)!;
      expect(areaAt(enemy.x, enemy.z)).toBe("yard");
      launches.push(step / 60);
    });
    for (const enemy of chase.enemies.slice(cast.length)) {
      expect(blocked(enemy.x, enemy.z)).toBe(false);
      if (areaAt(enemy.x, enemy.z) === "ground") entered.add(enemy.wave!);
      expect(roomAt(enemy.x, enemy.z)?.id).not.toBe("reception");
    }
  }
  expect(launches).toHaveLength(4);
  launches.forEach((at, i) => expect(Math.abs(at - arrivalWaves[i].at)).toBeLessThan(.02));
  expect(entered.size).toBe(4);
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
