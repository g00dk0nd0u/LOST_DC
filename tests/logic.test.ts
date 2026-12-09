import { describe, it, expect } from "vitest";
import { areaAt, stairs } from "../src/data/campus";
import { conversation, opening, objectives } from "../src/data/dialogue";
import { translate } from "../src/i18n";
import {
  fresh,
  advance,
  move,
  restore,
  decide,
  recover,
  decode,
  clock,
  recharge,
  failure,
  retry,
} from "../src/game/state";
import { SIM, difficulty } from "../src/game/tuning";
import {
  createChase,
  dawnPatrols,
  tickChase,
  detects,
  beamPoint,
  pursuitSpeed,
  distractDog,
  toggleDoor,
  roomStatus,
} from "../src/game/chase";
import { pathfind } from "../src/game/navigation";
import {
  blocked,
  clearLine,
  direction,
  rooms,
  type Point,
} from "../src/data/world";

const elapsed = (
  chase: ReturnType<typeof createChase>,
  player: ReturnType<typeof fresh>,
  seconds: number,
  sprint = false,
) => {
  for (let i = 0; i < Math.round(seconds * 30); i++)
    tickChase(chase, player, SIM.step, sprint);
};

describe("opening chapter, resources and recovery", () => {
  it("uses one game clock for midnight, generator fuel and the 72-hour deadline", () => {
    const s = fresh();
    expect(clock(s)).toEqual({ day: 1, time: "19:14", fuel: "72:00" });
    advance(s, 286 / 3, false, false);
    expect(clock(s)).toEqual({ day: 2, time: "0:00", fuel: "67:14" });
    advance(s, (SIM.generatorMinutes - 286) / 3, false, false);
    expect(clock(s)).toEqual({ day: 4, time: "19:14", fuel: "0:00" });
    expect(failure(s)).toBe("power");
    retry(s, "power");
    expect(s.fuel).toBe(72);
    expect(s.hp).toBe(difficulty.story.hp);
    s.stage = 2;
    advance(s, SIM.generatorMinutes / 3, false, false);
    expect(failure(s)).toBeNull();
  });

  it("uses finite battery and only explicit recharge, regardless of tick partition", () => {
    const a = fresh(),
      b = fresh();
    a.night = b.night = true;
    advance(a, 10, false, false);
    for (let i = 0; i < 300; i++) advance(b, SIM.step, false, false);
    expect(a.battery).toBeCloseTo(100 - 10 * difficulty.story.drain);
    expect(b.battery).toBeCloseTo(a.battery);
    a.battery = 1;
    advance(a, 10, false, false);
    expect(a.night).toBe(false);
    advance(a, 10, false, false);
    recover(a);
    expect(a.battery).toBe(0);
    const t = a.elapsed;
    recharge(a);
    expect(a.battery).toBe(100);
    expect(a.elapsed).toBe(t + SIM.rechargeMinutes);
  });

  it("keeps the story choice, recovery and saved chapter checkpoint", () => {
    const s = fresh();
    expect(restore(s)).toBe(false);
    s.stage = 1;
    s.relay = true;
    expect(restore(s)).toBe(true);
    decide(s, "neighbors");
    recover(s);
    expect(s.stage).toBe(4);
    expect(s.hp).toBe(100);
    expect(s.trust).toBe(2);
    expect(decode(JSON.stringify(s))).toEqual(s);
  });

  it("migrates v1 progress while rejecting corrupt or future saves", () => {
    const old = {
      ...fresh(),
      version: 1,
      elapsed: 150,
      stage: 3,
      choice: "team",
      battery: 34,
    };
    const migrated = decode(JSON.stringify(old));
    expect(migrated).toMatchObject({
      version: 4,
      party: ["mara"],
      elapsed: 10,
      stage: 3,
      choice: "team",
      battery: 34,
    });
    expect(migrated!.fuel).toBeCloseTo(72 - 10 / 60);
    expect(decode("{")).toBeNull();
    for (const s of [
      { version: 99 },
      { x: -99 },
      { hp: 900 },
      { difficulty: "arcade" },
      { checkpointTime: -1 },
    ]) {
      expect(decode(JSON.stringify({ ...fresh(), ...s }))).toBeNull();
    }
  });

  it("uses distinct difficulty tuning", () => {
    const a = fresh(),
      b = fresh("survival");
    a.night = b.night = true;
    advance(a, 2, true, true);
    advance(b, 2, true, true);
    expect(b.stamina).toBeLessThan(a.stamina);
    expect(b.battery).toBeLessThan(a.battery);
    expect(b.hp).toBeLessThan(a.hp);
  });
});
describe("navigation, doors and occlusion", () => {
  it("seeds a walk from clear space even when rounding would start inside the reception desk", () => {
    const origin = { x: 1, z: 3.7 };
    expect(blocked(origin.x, origin.z)).toBe(false);
    expect(blocked(1, 3.5)).toBe(true);
    const route = pathfind([origin.x, origin.z], [5, 7]);
    expect(route.at(-1)).toEqual([5, 7]);
    let from = origin;
    for (const [x, z] of route) {
      expect(blocked(x, z)).toBe(false);
      expect(clearLine(from, { x, z }, [], 0.24)).toBe(true);
      from = { x, z };
    }
  });

  it("prevents fast movement through walls and connects every room", () => {
    const s = fresh();
    move(s, -14, 0);
    expect(s.x).toBeGreaterThanOrEqual(0.24);
    expect(blocked(s.x, s.z)).toBe(false);
    for (const r of rooms.filter((r) => r.id !== "reception")) {
      const area = areaAt(...r.entry);
      const origin: [number, number] =
        area === "second"
          ? [66.5, 9.5]
          : area === "third"
            ? [117, 9.5]
            : area === "lower"
              ? [155.5, 8.5]
              : area === "memory"
                ? [191.5, 7.5]
                : [5, 7];
      const path = pathfind(origin, r.entry);
      expect(path.length, r.name).toBeGreaterThan(0);
      expect(path.at(-1)).toEqual(r.entry.map((v) => Math.round(v * 2) / 2));
      let from: Point = { x: origin[0], z: origin[1] };
      for (const [x, z] of path) {
        expect(clearLine(from, { x, z }, [], 0.24)).toBe(true);
        from = { x, z };
      }
    }
  });

  it("connects the yard by a walkable gate and all floors by clear stair landings", () => {
    expect(pathfind([5, 7], [-20.5, 6.25]).at(-1)).toEqual([-20.5, 6.5]);
    expect(pathfind([5, 7], [66.5, 9])).toHaveLength(0);
    for (const landing of stairs) {
      expect(blocked(landing.x, landing.z)).toBe(false);
      expect(blocked(landing.to.x, landing.to.z)).toBe(false);
      expect(areaAt(landing.to.x, landing.to.z)).toBe(landing.area);
    }
  });
  it("applies doors to navigation, sight and availability until they reopen", () => {
    const c = createChase(),
      s = fresh();
    expect(toggleDoor(c, "hall-front", s)).toBe(true);
    expect(toggleDoor(c, "hall-side", s)).toBe(true);
    expect(pathfind([5, 7], [34, 10], c.obstacles).length).toBeGreaterThan(0);
    expect(toggleDoor(c, "hall-freight", s)).toBe(true);
    expect(toggleDoor(c, "hall-dock", s)).toBe(true);
    expect(roomStatus("hall", s, c)).toBe("unavailable");
    expect(pathfind([5, 7], [34, 10], c.obstacles)).toHaveLength(0);
    expect(clearLine({ x: 28, z: 11 }, { x: 33, z: 11 }, c.obstacles)).toBe(
      false,
    );
    elapsed(c, s, SIM.doorSeconds + 0.1);
    expect(roomStatus("hall", s, c)).toBe("available");
    expect(pathfind([5, 7], [34, 10], c.obstacles).length).toBeGreaterThan(0);
  });

  it("uses the same directions for detection and beam geometry across a full turn", () => {
    const e = createChase().enemies[0];
    e.x = 16;
    e.z = 11;
    for (let i = 0; i < 16; i++) {
      e.heading = (i * Math.PI) / 8;
      const visible = beamPoint(e, 0),
        backwards = direction(e.heading + Math.PI),
        edge = beamPoint(e, 1);
      expect(
        detects(e, { x: e.x + visible.x, z: e.z + visible.z }, [], false),
      ).toBe(true);
      expect(
        detects(e, { x: e.x + backwards.x, z: e.z + backwards.z }, [], false),
      ).toBe(false);
      const outside = direction(e.heading + e.spec.half + 0.09);
      expect(
        detects(e, { x: e.x + outside.x, z: e.z + outside.z }, [], false),
      ).toBe(false);
      expect(visible.x * edge.x + visible.z * edge.z).toBeCloseTo(
        Math.cos(e.spec.half),
      );
    }
    e.x = 13;
    e.z = 10;
    e.heading = Math.PI;
    expect(detects(e, { x: 13, z: 7 }, [], false)).toBe(false);
  });

  it("shields players from a flashlight behind equipment or a closed door", () => {
    const c = createChase();
    const e = c.enemies[0];
    Object.assign(e, { x: 34, z: 10, heading: Math.PI });
    expect(detects(e, { x: 34, z: 9.2 }, [], false)).toBe(true);
    expect(detects(e, { x: 34, z: 6.7 }, [], false)).toBe(false);
    Object.assign(e, { x: 32, z: 11, heading: -Math.PI / 2 });
    const player = { x: 28, z: 11 };
    expect(detects(e, player, [], false)).toBe(true);
    expect(toggleDoor(c, "hall-front", player)).toBe(true);
    expect(detects(e, player, c.obstacles, false)).toBe(false);
  });
});
describe("visitor chase", () => {
  it("keeps every human slower than walking and Mugi faster in both modes", () => {
    const foes = createChase().enemies;
    for (const mode of ["story", "survival"] as const) {
      for (const e of foes) {
        const speed = pursuitSpeed(e, mode);
        if (e.spec.id === "dog") expect(speed).toBeGreaterThan(SIM.walk);
        else expect(speed).toBeLessThan(SIM.walk);
        expect(speed).toBeLessThan(SIM.run);
      }
    }
  });

  it("takes time to notice, reacts before moving and searches the last seen spot", () => {
    const c = createChase(),
      s = { ...fresh(), x: 16.5, z: 11, stage: 1 },
      e = c.enemies[0];
    Object.assign(e, {
      x: 18,
      z: 11,
      facing: -Math.PI / 2,
      heading: -Math.PI / 2,
    });
    elapsed(c, s, 0.37);
    expect(e.mode).toBe("suspicious");
    for (let i = 0; i < 60 && !c.pursuing; i++)
      tickChase(c, s, SIM.step, false);
    expect(e.mode).toBe("pursuit");
    expect(e.reaction).toBe(difficulty.story.reaction);
    expect(e.speed).toBe(0);
    const memory = { x: s.x, z: s.z };
    s.x = 27;
    elapsed(c, s, 0.1);
    expect(e.memory).toEqual(memory);
    expect(e.mode).toBe("search");
    expect(c.pursuing).toBe(false);
    elapsed(c, s, 8);
    expect(["return", "wander"]).toContain(e.mode);
    expect(c.contact).toBe(false);
  });

  it("gives overlapping enemies one shared recovery window after a tag", () => {
    const c = createChase(),
      s = { ...fresh("survival"), x: 16, z: 11, stage: 1 };
    for (const e of c.enemies.slice(0, 3))
      Object.assign(e, {
        x: 16.55,
        z: 11,
        active: true,
        heading: -Math.PI / 2,
        mode: "pursuit",
      });
    const hp = s.hp;
    elapsed(c, s, 0.5);
    expect(s.hp).toBe(hp - difficulty.survival.damage);
    expect(s.stamina).toBe(100);
  });

  it.each([
    [0.37, "suspicious"],
    [0.85, "alert"],
  ] as const)("resumes patrol after a %ss sighting (%s)", (seen, mode) => {
    const c = createChase(),
      s = { ...fresh(), x: 11, z: 11, stage: 1 };
    const e = c.enemies[0];
    elapsed(c, s, seen);
    expect(e.mode).toBe(mode);
    s.x = 5;
    s.z = 7;
    elapsed(c, s, 5);
    expect(e.mode).toBe("wander");
    expect(e.attention).toBe(0);
    expect(e.speed).toBeGreaterThan(0);
  });

  it("escalates locally to multiple visitors, then searches, returns and emits relief", () => {
    const c = createChase(),
      s = { ...fresh(), x: 11, z: 11, stage: 1 },
      cues: string[] = [];
    for (let i = 0; i < 50; i++)
      tickChase(c, s, SIM.step, false, (cue) => cues.push(cue));
    expect(c.enemies[0].mode).toBe("pursuit");
    expect(c.enemies.find((e) => e.spec.id === "shopper")?.active).toBe(true);
    expect(c.enemies.find((e) => e.spec.id === "punk")?.active).toBe(false);
    expect(cues).toContain("discover");
    s.x = 5;
    s.z = 7;
    for (let i = 0; i < 75; i++)
      tickChase(c, s, SIM.step, false, (cue) => cues.push(cue));
    expect(c.contact).toBe(false);
    expect(cues).toContain("escape");
    elapsed(c, s, 8);
    expect(c.enemies[0].mode).toBe("wander");
  });

  it("lets Mugi hear nearby running and accept one friendly distraction", () => {
    const c = createChase(),
      s = { ...fresh(), x: 32, z: 9, stage: 1 };
    const dog = c.enemies[4];
    expect(detects(dog, s, [], false)).toBe(false);
    expect(detects(dog, s, [], true)).toBe(true);
    expect(distractDog(c, s)).toBe(true);
    elapsed(c, s, 2, true);
    expect(dog.mode).toBe("wander");
    expect(dog.distracted).toBeGreaterThan(0);
    expect(distractDog(c, s)).toBe(false);
    elapsed(c, s, SIM.distractionSeconds, true);
    expect(dog.distracted).toBeLessThanOrEqual(0);
  });

  it("never moves a pursuing enemy into static geometry or a shut door", () => {
    const c = createChase(),
      s = { ...fresh(), x: 30.7, z: 11, stage: 1 };
    const e = c.enemies[0];
    Object.assign(e, {
      x: 29.3,
      z: 11,
      heading: Math.PI / 2,
      mode: "pursuit",
      memory: { x: 32, z: 11 },
    });
    expect(toggleDoor(c, "hall-front", s)).toBe(true);
    for (let i = 0; i < 250; i++) {
      tickChase(c, s, SIM.step, false);
      for (const foe of c.enemies)
        expect(blocked(foe.x, foe.z, 0.24, c.obstacles), foe.spec.id).toBe(
          false,
        );
    }
  });

  it("can tag HP to zero and retry without losing restored story progress", () => {
    const c = createChase(),
      s = { ...fresh("survival"), x: 15, z: 11, hp: 1, stage: 2, relay: true };
    Object.assign(c.enemies[0], {
      x: 14.5,
      z: 11,
      heading: Math.PI / 2,
      mode: "pursuit",
    });
    tickChase(c, s, SIM.step, false);
    expect(s.hp).toBe(0);
    expect(failure(s)).toBe("captured");
    retry(s, "captured");
    expect(s).toMatchObject({
      stage: 2,
      relay: true,
      captures: 1,
      x: 5,
      z: 16,
      elapsed: SIM.retryMinutes,
    });
    expect(s.hp).toBeGreaterThan(0);
  });
});

it("translates every opening scene, chapter objective and dialogue branch without changing English source", () => {
  const strings = [
    ...opening.flatMap((beat) => [beat.place, beat.text]),
    ...objectives,
  ];
  for (const speaker of ["mara", "ren", "iman", "eli"])
    for (let stage = 0; stage <= 4; stage++) {
      const c = conversation(speaker, stage);
      strings.push(
        c.eyebrow,
        c.text,
        ...c.choices.flatMap((choice) => [choice.label, choice.reply]),
      );
    }
  for (const source of strings.filter(Boolean)) {
    expect(translate(source, "ja"), source).not.toBe(source);
    expect(translate(source, "en")).toBe(source);
  }
});

it("migrates the M1.2 checkpoint and preserves campaign choices and finale on reload", async () => {
  const { advanceChapter, goal, takeChoice, chooseEnding, options } =
    await import("../src/game/campaign");
  const legacy = { ...fresh(), version: 2, stage: 4, choice: "neighbors" };
  const s = decode(JSON.stringify(legacy))!;
  expect(s.campaign.day).toBe(1);
  expect(s.choice).toBe("neighbors");
  while (advanceChapter(s)) {
    while (goal(s)?.choices.length) expect(takeChoice(s, 0)).toBeTruthy();
  }
  expect(s.campaign.day).toBe(7);
  expect(options(s)).toEqual(["convoy", "listen", "partial"]);
  expect(chooseEnding(s, "air")).toBe(false);
  expect(chooseEnding(s, "listen")).toBe(true);
  expect(decode(JSON.stringify(s))!.campaign).toEqual(s.campaign);
});

it("shed loads at 72 hours, exhaust finite reserves, and restore supply only on the restart ending", async () => {
  const { facility } = await import("../src/game/facility");
  const { finishEnding } = await import("../src/game/campaign");
  const { spendTime } = await import("../src/game/state");
  const s = fresh();
  s.stage = 4;
  s.campaign.day = 3;
  s.campaign.flags.push("reserve-cool");
  spendTime(s, 72 * 60);
  expect(facility(s)).toMatchObject({
    fuelHours: 0,
    backupHours: 22,
    source: "reserve",
    essentials: true,
    communications: false,
    cooling: true,
    it: false,
  });
  spendTime(s, 22 * 60);
  expect(facility(s)).toMatchObject({
    source: "offline",
    backupHours: 0,
    essentials: false,
    it: false,
    recovery: false,
  });
  expect(failure(s)).toBeNull();
  s.campaign.day = 7;
  s.campaign.beat = 2;
  expect(decode(JSON.stringify(s))).toBeNull();
  s.campaign.ending = "restart";
  expect(facility(s).source).toBe("offline");
  expect(finishEnding(s)).toBe(true);
  expect(finishEnding(s)).toBe(false);
  expect(facility(s)).toMatchObject({
    source: "external",
    it: true,
    communications: true,
    cooling: true,
  });
  expect(decode(JSON.stringify(s))).toEqual(s);
  s.stage = 2;
  expect(decode(JSON.stringify(s))).toBeNull();
});

it("catalogues the mastered and room cues without breaking the beat-matched pursuit suite", async () => {
  const { soundtrack, roomMusic, sharesTempo } = await import("../src/data/score");
  expect(Object.keys(soundtrack)).toHaveLength(29);
  expect(new Set(Object.values(soundtrack)).size).toBe(29);
  const rooms = ["reception", "lounge", "crew", "noc", "mmr", "electrical", "hall", "hall-b", "hall-c", "freight"];
  const cues = rooms.map((id) => roomMusic(id));
  expect(cues.every((cue) => cue !== undefined && cue in soundtrack)).toBe(true);
  expect(new Set(cues).size).toBe(rooms.length);
  expect(roomMusic("hall-d")).toBe(roomMusic("hall"));
  expect(roomMusic("U-C")).toBe(roomMusic("electrical"));
  expect(roomMusic(undefined)).toBeUndefined();
  expect(sharesTempo("corridors", "watching")).toBe(true);
  expect(sharesTempo("watching", "run")).toBe(true);
  expect(sharesTempo("run", "light")).toBe(false);
  expect(sharesTempo("run", "room-lounge")).toBe(false);
});

it("keeps a delayed chapter at the next actual dawn and spends fuel only on the campus clock", async () => {
  const { advanceChapter } = await import("../src/game/campaign");
  const { facility, circuitLevel } = await import("../src/game/facility");
  const { spendTime } = await import("../src/game/state");
  const s = fresh("survival");
  s.stage = 4;
  s.campaign.day = 2;
  s.campaign.beat = 2;
  spendTime(s, 72 * 60);
  expect(clock(s)).toMatchObject({ day: 4, time: "19:14" });
  expect(facility(s).source).toBe("offline");
  expect(advanceChapter(s)).toBe(true);
  expect(s.campaign.day).toBe(3);
  expect(clock(s)).toMatchObject({ day: 5, time: "7:00" });
  const before = s.elapsed;
  s.x = 194.5;
  s.z = 5.5;
  s.night = true;
  const battery = s.battery;
  const food = s.campaign.food;
  advance(s, 360, true, true);
  expect(s.elapsed).toBe(before);
  expect(s.battery).toBe(battery);
  expect(s.campaign.food).toBe(food);
  s.x = 5;
  s.z = 16;
  advance(s, 240, false, false);
  const power = facility(s);
  expect(power).toMatchObject({
    fuelHours: 0,
    backupHours: 0,
    it: false,
    communications: false,
  });
  expect(circuitLevel(power, "essential")).toBe(0);
  expect(circuitLevel(power, "independent")).toBe(1);
});

it("keeps story records available without restarting IT or implying a live radio", async () => {
  const { chapters, taskWithPower } = await import("../src/data/campaign");
  const { facility } = await import("../src/game/facility");
  const s = fresh();
  s.stage = 4;
  s.elapsed = 7000;
  s.campaign.day = 3;
  const power = facility(s);
  expect(taskWithPower(chapters[3].tasks[1], 3, power).scene[0]).toContain(
    "recording",
  );
  expect(
    taskWithPower(chapters[6].tasks[1], 6, power).choices[2].text[0],
  ).toContain("runner");
  const copy = taskWithPower(chapters[3].tasks[1], 3, power, true);
  expect(copy.scene[0]).toContain("lounge table");
  expect(copy.choices.map(({ flag }) => flag)).toEqual(
    chapters[3].tasks[1].choices.map(({ flag }) => flag),
  );
});

it("changes campus patrols after the third chapter and keeps unrelated floors out of pursuit", async () => {
  const { patrolRoute } = await import("../src/game/chase");
  const c = createChase();
  const koga = c.enemies[0];
  expect(patrolRoute(koga, 4)).not.toEqual(patrolRoute(koga, 3));
  const s = fresh();
  s.stage = 4;
  s.campaign.day = 5;
  s.choice = "neighbors";
  s.x = 194.5;
  s.z = 5.5;
  const hp = s.hp;
  elapsed(c, s, 12);
  expect(koga.active).toBe(false);
  expect(c.contact).toBe(false);
  expect(s.hp).toBe(hp);
});

it("starts the third morning with separate patrols and keeps Jun on passenger duty after the agreement", async () => {
  const { takeChoice } = await import("../src/game/campaign");
  const c = dawnPatrols(3);
  const collector = c.enemies.find(({ spec }) => spec.id === "thief")!;
  const mugi = c.enemies.find(({ spec }) => spec.id === "dog")!;
  expect(c.heat).toEqual([0, 0]);
  expect(c.shield).toBe(0);
  expect(collector).toMatchObject({ x: 40, z: 9.3, mode: "wander" });
  expect(mugi).toMatchObject({ x: 33, z: 6, active: true });
  expect(detects(collector, { x: 34, z: 10 }, c.obstacles, false)).toBe(false);
  const s = fresh();
  s.stage = 4;
  s.campaign.day = 3;
  takeChoice(s, 0);
  c.heat[1] = 1;
  tickChase(c, s, SIM.step, false);
  expect(c.enemies.find(({ spec }) => spec.id === "punk")?.active).toBe(false);
});

it("trails through doorways and corners in order before regrouping on a new floor", async () => {
  const { Party } = await import("../src/game/party");
  const p = new Party();
  const ids = ["eli", "ren", "mara"] as const;
  const player = { x: 5, z: 7 };
  p.reset(player, ids);
  const walk = (x: number, z: number) => {
    const dx = x - player.x, dz = z - player.z;
    const steps = Math.ceil(Math.hypot(dx, dz) / .1);
    const heading = Math.atan2(dx, dz);
    for (let i = 0; i < steps; i++) {
      player.x += dx / steps;
      player.z += dz / steps;
      p.step(player, ids, heading, false, false, [], 1/30);
      for (const follower of p.poses) expect(blocked(follower.x, follower.z, .18)).toBe(false);
    }
  };
  walk(5, 11);
  walk(15, 11);
  walk(15, 16);
  expect(p.poses.map((member) => member.id)).toEqual(ids);
  expect(p.poses[0].z).toBeGreaterThan(p.poses[1].z);
  expect(p.poses[1].z).toBeGreaterThan(p.poses[2].z);
  const upper = { x: 67.5, z: 10 };
  p.step(upper, ids, Math.PI / 2, false, false, [], 1/30);
  expect(p.poses.every((pose) => areaAt(pose.x, pose.z) === "second")).toBe(true);
});

it("migrates the seven-day save into a story roster and round-trips companion order", async () => {
  const { storyParty, isFriendly } = await import("../src/game/party");
  const s = fresh();
  s.stage = 4;
  s.campaign.day = 3;
  s.campaign.beat = 1;
  s.campaign.flags = ["passenger-list", "mutual"];
  const legacy = { ...s, version: 3, party: undefined };
  const migrated = decode(JSON.stringify(legacy))!;
  expect(migrated.version).toBe(4);
  expect(migrated.party).toEqual(["jun", "arai", "eli"]);
  expect(isFriendly(migrated, "punk")).toBe(true);
  expect(storyParty(migrated)).toEqual(migrated.party);
  expect(decode(JSON.stringify(migrated))?.party).toEqual(migrated.party);
  expect(decode(JSON.stringify({ ...migrated, party: ["jun", "jun"] }))).toBeNull();
});

it("uses a first-aid kit and cell once without consuming full resources", async () => {
  const { useItem } = await import("../src/game/items");
  const s = fresh();
  s.hp = 51;
  s.inventory.push("Pocket first aid", "Spare monocular cell");
  expect(useItem(s, "Pocket first aid")).toBe("used");
  expect(s.hp).toBe(79);
  expect(useItem(s, "Pocket first aid")).toBe("unusable");
  expect(useItem(s, "Spare monocular cell")).toBe("full");
  s.battery = 30;
  expect(useItem(s, "Spare monocular cell")).toBe("used");
  expect(s.battery).toBe(75);
});

it("recovers a previous main-floor aisle occupied by a new rack without losing the briefing", () => {
  const saved = {...fresh(), mainFloorRevision: undefined, x: 37.5, z: 17.5, stage: 1, relay: true};
  expect(blocked(saved.x, saved.z)).toBe(true);
  expect(decode(JSON.stringify(saved))).toMatchObject({
    x: 5, z: 7, stage: 1, relay: true, mainFloorRevision: 3,
  });
  expect(decode(JSON.stringify({...saved, x: 25, z: 16}))).toMatchObject({x: 25, z: 16});
});

it("carries freight across the open shutter, through unpacking and staging, to all four hall aisles", async () => {
  const {apron,dockFaceZ,dockBays,hallModules} = await import("../src/data/main-building");
  for (const bay of dockBays) {
    expect(clearLine({x:bay.x,z:dockFaceZ-1},{x:bay.x,z:dockFaceZ+1},[],.24)).toBe(bay.open);
  }
  const cart = fresh();
  [cart.x,cart.z] = [5,16];
  const walk = (to: [number,number]) => {
    const route = pathfind([cart.x,cart.z],to);
    expect(route.length).toBeGreaterThan(0);
    for(const [x,z] of route) move(cart,x-cart.x,z-cart.z);
    expect(cart.x).toBeCloseTo(to[0]);
    expect(cart.z).toBeCloseTo(to[1]);
  };
  walk(apron.entry);
  for(const id of ["receiving","unpack","staging","freight"]) walk(rooms.find(r=>r.id===id)!.entry);
  for(const [i,hall] of hallModules.entries()) {
    const z=[10.5,25,51,77][i];
    walk([59,z]);
    walk([55,z]);
    walk(hall.entry);
    walk([55,z]);
    walk([59,z]);
  }
});

it("resumes a save standing in the former dock side doorway", () => {
  const saved = {...fresh(), mainFloorRevision:2, x:30, z:-18, relay:true, stage:1};
  expect(decode(JSON.stringify(saved))).toMatchObject({x:43,z:-18,relay:true,stage:1});
});


it("preserves progress when the former inter-hall opening becomes a partition", () => {
  const saved = {...fresh(),mainFloorRevision:2,x:36,z:13,stage:1,relay:true};
  expect(blocked(saved.x,saved.z)).toBe(true);
  expect(decode(JSON.stringify(saved))).toMatchObject({mainFloorRevision:3,x:5,z:7,stage:1,relay:true});
});
