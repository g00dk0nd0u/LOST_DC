import { expect, it } from "vitest";
import { createChase, tickChase, type Cue } from "../src/game/chase";
import { beginMaraSignal, tickMaraSignal } from "../src/game/mara-signal";
import { rackHome, rackSocket, rackDocked, pushSpareRack } from "../src/game/spare-rack";
import { fresh } from "../src/game/state";

it("pushes the spare rack only from behind, then locks it on its socket", () => {
  const rack = {...rackHome};
  expect(pushSpareRack(rack,{x:44,z:11},{x:.1,z:0},[])).toBe(false);
  for (let i=0; i<30 && !rackDocked(rack); i++)
    expect(pushSpareRack(rack,{x:rack.x-.6,z:11},{x:.1,z:0},[])).toBe(true);
  expect(rack).toEqual(rackSocket);
  expect(pushSpareRack(rack,{x:45,z:11},{x:.1,z:0},[])).toBe(false);
});

it("blocks a rack push through another solid", () => {
  const rack = {...rackHome};
  expect(pushSpareRack(rack,{x:42.4,z:11},{x:.1,z:0},
    [{x:43.5,z:10.5,w:.2,d:1}])).toBe(false);
  expect(rack).toEqual(rackHome);
});

it("Mara walks to the reception threshold, redirects a nearby patrol and returns", () => {
  const chase = createChase(0);
  const patrol = chase.enemies[0];
  Object.assign(patrol,{active:true,x:9,z:11,mode:"wander"});
  const mara = beginMaraSignal();
  const outcomes = Array.from({length:550},()=>tickMaraSignal(mara,chase,1/60));
  expect(outcomes).toContain("signal");
  expect(outcomes).toContain("finished");
  expect(patrol.mode).toBe("investigate");
  expect(patrol.memory).toEqual({x:5,z:10.7});
  expect(mara.x).toBeCloseTo(6.5,1);
  expect(mara.z).toBeCloseTo(5.5,1);
});

it.each([false,true])("light tag commits to a point and allows movement to dodge (%s)", dodge => {
  const chase = createChase(0);
  const state = {...fresh("survival"),stage:1,x:46,z:11};
  const collector = chase.enemies.find(e=>e.spec.id==="thief")!;
  for (const enemy of chase.enemies) enemy.active = enemy === collector;
  Object.assign(collector,{x:42,z:11,mode:"pursuit",reaction:0});
  const cues: Cue[] = [];
  const hp = state.hp;
  tickChase(chase,state,.02,false,cue=>cues.push(cue));
  expect(cues).toContain("light-tag-ready");
  if (dodge) state.x += .9;
  tickChase(chase,state,1.21,false,cue=>cues.push(cue));
  expect(cues).toContain("light-tag-release");
  expect(state.hp).toBe(hp-(dodge?0:8));
  expect(chase.lightTagCooldown).toBe(12);
});

it("cover blocks a committed light tag", () => {
  const chase = createChase(0);
  const state = {...fresh("survival"),stage:1,x:46,z:11};
  const collector = chase.enemies.find(e=>e.spec.id==="thief")!;
  for (const enemy of chase.enemies) enemy.active = enemy === collector;
  Object.assign(collector,{x:42,z:11,mode:"pursuit",reaction:0});
  tickChase(chase,state,.02,false);
  expect(collector.lightTag).toBeDefined();
  // This represents an intervening solid at the point of release.
  chase.obstacles = [{x:44,z:10,w:.25,d:2}];
  const hp = state.hp;
  tickChase(chase,state,1.21,false);
  expect(state.hp).toBe(hp);
});
