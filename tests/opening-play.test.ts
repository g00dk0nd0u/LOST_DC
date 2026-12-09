import { roomAt } from "../src/data/world";
import { expect, it } from "vitest";
import { createChase, tickChase, type Cue } from "../src/game/chase";
import { beginMaraSignal, tickMaraSignal, beginMaraCrossover, tickMaraCrossover } from "../src/game/mara-signal";
import { rackBays, rackDocked, pushSpareRack, rackPowerRestored, resetSpareRacks, spareRackRect } from "../src/game/spare-rack";
import { pathfind } from "../src/game/navigation";
import { decode, fresh } from "../src/game/state";

it("pushes the spare rack only from behind, then locks it on its socket", () => {
  const bay = rackBays[0], rack = {...bay.home};
  expect(pushSpareRack(rack,bay,{x:44,z:11},{x:.1,z:0},[])).toBe(false);
  for (let i=0; i<30 && !rackDocked(rack,bay); i++)
    expect(pushSpareRack(rack,bay,{x:rack.x-.6,z:11},{x:.1,z:0},[])).toBe(true);
  expect(rack).toEqual(bay.socket);
  expect(pushSpareRack(rack,bay,{x:45,z:11},{x:.1,z:0},[])).toBe(false);
});

it("blocks a rack push through another solid", () => {
  const bay = rackBays[0], rack = {...bay.home};
  expect(pushSpareRack(rack,bay,{x:42.4,z:11},{x:.1,z:0},
    [{x:43.5,z:10.5,w:.2,d:1}])).toBe(false);
  expect(rack).toEqual(bay.home);
});

it("requires both matching sockets and treats the old claimed cabinet as already powered", () => {
  const racks = resetSpareRacks();
  const bay = rackBays[1];
  expect(rackDocked({...rackBays[0].socket},bay)).toBe(false);
  for (let i=0; i<28 && !rackDocked(racks[1],bay); i++)
    expect(pushSpareRack(racks[1],bay,{x:racks[1].x+.6,z:11},{x:-.1,z:0},[])).toBe(true);
  expect(racks[1]).toEqual(bay.socket);
  for (const flag of ["spare-rack-cabinet","spare-rack-powered"]) {
    const legacy = fresh("survival");
    legacy.stage = 1;
    legacy.campaign.flags.push(flag);
    const resumed = decode(JSON.stringify(legacy));
    expect(resumed).not.toBeNull();
    expect(rackPowerRestored(resumed!.campaign.flags)).toBe(true);
    expect(resumed!.difficulty).toBe("survival");
  }
  expect(resetSpareRacks(true)).toEqual(rackBays.map(bay=>bay.socket));
  expect(resetSpareRacks()).toEqual(rackBays.map(bay=>bay.home));
});

it("keeps a walking route around both racks to the east approach and the staff exit", () => {
  for (const racks of [resetSpareRacks(),resetSpareRacks(true),[
    {...rackBays[0].socket},{...rackBays[1].home},
  ]]) {
    const obstacles = racks.map(spareRackRect);
    expect(pathfind([45.25,11],[53.7,11],obstacles).length).toBeGreaterThan(0);
    expect(pathfind([53.7,11],[29,11],obstacles).length).toBeGreaterThan(0);
  }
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

it("Koga naturally enters Network Operations while Reception remains a refuge", () => {
  const chase = createChase(0);
  const state = {...fresh("survival"),stage:1};
  const guard = chase.enemies[0];
  const collector = chase.enemies.find(e=>e.spec.id==="thief")!;
  let eastInspection = false;
  const roomsVisited = new Set<string>();
  const hp = state.hp;
  for (let time=0;time<44*60;time++) {
    tickChase(chase,state,1/60,false);
    roomsVisited.add(roomAt(guard.x,guard.z)?.id ?? "corridor");
    eastInspection ||= collector.x>43 && roomAt(collector.x,collector.z)?.id==="hall";
  }
  expect(roomsVisited).toContain("noc");
  expect(eastInspection).toBe(true);
  expect(state.hp).toBe(hp);
  expect(chase.pursuing).toBe(false);
});

it("the Collector announces a tag from the full lamp range after acquiring the player", () => {
  const chase = createChase(0);
  const state = {...fresh("survival"),stage:1,x:48,z:11};
  const collector = chase.enemies.find(e=>e.spec.id==="thief")!;
  for (const enemy of chase.enemies) enemy.active = enemy === collector;
  Object.assign(collector,{x:42,z:11,mode:"pursuit",reaction:.3});
  tickChase(chase,state,.02,false);
  expect(collector.lightTag?.aim).toEqual({x:48,z:11});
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

it("Mara crosses from Reception into Operations on the shared walking geometry", () => {
  const chase = createChase(0);
  const pose = beginMaraCrossover();
  let crossed = 0;
  let finished = false;
  for (let tick=0;tick<12*60;tick++) {
    const result = tickMaraCrossover(pose,chase,1/60);
    if (result === "crossed") {
      crossed++;
      expect(roomAt(pose.x,pose.z)?.id).toBe("noc");
    }
    if (result === "finished") {
      finished = true;
      break;
    }
  }
  expect(crossed).toBe(1);
  expect(finished).toBe(true);
  expect(roomAt(pose.x,pose.z)?.id).toBe("reception");
});
