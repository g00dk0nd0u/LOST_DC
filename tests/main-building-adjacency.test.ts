import { expect, it } from "vitest";
import { plantGroups, apron, technicalOpenings } from "../src/data/main-building";
import { roomAt, rooms, center, clearLine, blocked } from "../src/data/world";
import { pathfind } from "../src/game/navigation";
import { decode, fresh, move } from "../src/game/state";

type Position = [number,number];
// Check the actual swept walk. An unrestricted path that shortcuts through an
// unrelated room fails, even if both endpoints have the expected room IDs.
function trace(from: Position, to: Position, allowed: string[]) {
  const walker = {x:from[0], z:from[1]};
  const route = pathfind(from,to);
  expect(route.length).toBeGreaterThan(0);
  for(const [x,z] of route) {
    const steps=Math.max(1,Math.ceil(Math.hypot(x-walker.x,z-walker.z)/.12));
    for(let remaining=steps;remaining>0;remaining--) {
      move(walker,(x-walker.x)/remaining,(z-walker.z)/remaining);
      expect(allowed).toContain(roomAt(walker.x,walker.z)?.id ?? "outside");
    }
  }
  expect(walker.x).toBeCloseTo(to[0]);
  expect(walker.z).toBeCloseTo(to[1]);
}
it("keeps the receiving chain out of offices and technical rooms",()=>{
  let from=apron.entry;
  let previous=apron.id;
  for(const id of ["receiving","unpack","staging","freight"]) {
    const target=rooms.find(r=>r.id===id)!;
    trace(from,target.entry,[previous,id]);
    from=target.entry;
    previous=id;
  }
});
for(const [i,g] of plantGroups.entries()) {
  it("serves "+g.hall.name+" independently from the freight and maintenance sides",()=>{
    const freightZ=[10.5,25,51,77][i];
    trace([59,8],[59,freightZ],["freight"]);
    trace([59,freightZ],[55,freightZ],["freight",g.hall.id]);
    trace([55,freightZ],g.hall.entry,[g.hall.id]);
    const lobby=g.vestibule;
    const west:Position=[-2,g.z+2];
    trace(g.hall.entry,lobby.entry,[g.hall.id,lobby.id]);
    trace(lobby.entry,west,[lobby.id,"outside"]);
    for(const system of g.systems) {
      trace(west,system.room.entry,["outside",lobby.id,system.room.id]);
    }
  });
}

it("keeps every framed technical opening clear across its wall", () => {
  for (const opening of technicalOpenings) {
    const {x,z} = center(opening);
    const acrossX = opening.w < opening.d ? .7 : 0;
    const acrossZ = opening.w > opening.d ? .7 : 0;
    expect(clearLine({x:x-acrossX,z:z-acrossZ},{x:x+acrossX,z:z+acrossZ}),
      `opening at ${x}, ${z}`).toBe(true);
  }
});

it("separates Auxiliary Power from Service B and keeps staff access to Hall A", () => {
  expect(blocked(26,22)).toBe(true);
  trace([5,7],[15,7],["reception","noc","outside"]);
  trace([5,7],[25,16],["reception","noc","mmr","crew","electrical","outside"]);
  trace([5,7],[34,10],["reception","noc","mmr","hall","outside"]);
});

it("resumes a save from the closed Auxiliary Power opening", () => {
  const roomSave = {...fresh(), x:26, z:22.11};
  const resumed = decode(JSON.stringify(roomSave));
  expect(resumed?.stage).toBe(roomSave.stage);
  expect([resumed?.x,resumed?.z]).toEqual([26,21.5]);
  expect(blocked(26,21.5)).toBe(false);
});
