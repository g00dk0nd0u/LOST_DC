import { describe, it, expect } from "vitest";
import {
  fresh,
  advance,
  move,
  restore,
  decide,
  recover,
  decode,
  guardStart,
  tickGuard,
} from "../src/game/state";
import { pathfind } from "../src/game/navigation";
import { blocked, rooms } from "../src/data/world";
describe("opening chapter simulation", () => {
  it("consumes battery with elapsed time, never frame count", () => {
    const a = fresh(),
      b = fresh();
    a.night = b.night = true;
    advance(a, 10, false, false);
    for (let i = 0; i < 300; i++) advance(b, 1 / 30, false, false);
    expect(a.battery).toBeCloseTo(84);
    expect(b.battery).toBeCloseTo(a.battery);
    a.battery = 1;
    advance(a, 10, false, false);
    expect(a.night).toBe(false);
  });
  it("prevents movement into walls and furniture", () => {
    const s = fresh();
    s.x = 0.3;
    s.z = 5;
    move(s, -0.2, 0);
    expect(s.x).toBe(0.3);
    s.x = 5;
    s.z = 4;
    move(s, -1, -1);
    expect(blocked(s.x, s.z)).toBe(false);
  });
  it("routes through doors to every room without crossing solids", () => {
    for (const r of rooms) {
      const path = pathfind([5, 7], r.entry);
      if (r.id === "reception") continue;
      expect(path.length).toBeGreaterThan(1);
      for (const [x, z] of path) expect(blocked(x, z)).toBe(false);
      expect(path.at(-1)).toEqual(r.entry);
    }
  });
  it("gates restoration and commits a meaningful choice and recovery", () => {
    const s = fresh();
    expect(restore(s)).toBe(false);
    s.stage = 1;
    expect(restore(s)).toBe(true);
    expect(s.stage).toBe(2);
    decide(s, "neighbors");
    expect(s.trust).toBe(2);
    expect(s.choice).toBe("neighbors");
    recover(s);
    expect(s.stage).toBe(4);
    expect(s.hp).toBe(100);
    expect(decode(JSON.stringify(s))).toEqual(s);
  });
  it("rejects corrupt and unsupported saves", () => {
    expect(decode("{")).toBeNull();
    expect(decode(JSON.stringify({ ...fresh(), version: 99 }))).toBeNull();
    expect(decode(JSON.stringify({ ...fresh(), x: -5 }))).toBeNull();
    expect(decode(JSON.stringify({ ...fresh(), hp: 900 }))).toBeNull();
  });
  it("detects, pursues, searches and returns without seeing through walls", () => {
    const s = fresh(),
      g = guardStart();
    s.x = 19;
    s.z = 11;
    for (let i = 0; i < 40; i++) tickGuard(g, s, 0.05);
    expect(g.mode).toBe("pursuit");
    expect(g.x).toBeGreaterThan(17);
    s.x = 5;
    s.z = 7;
    tickGuard(g, s, 0.1);
    expect(g.mode).toBe("search");
    for (let i = 0; i < 100; i++) tickGuard(g, s, 0.05);
    expect(["return", "wander"]).toContain(g.mode);
  });
});
