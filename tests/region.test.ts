import { describe, expect, test } from 'vitest';
import { districts, exits, local, stationPoint } from '../src/data/region';
import { blocked } from '../src/data/world';
import { pathfind } from '../src/game/navigation';

describe('regional routes', () => {
  test.each(districts)('$name landmarks and exits are reachable', (district) => {
    const center = local(district, 18, 17);
    expect(blocked(center.x, center.z)).toBe(false);
    for (const point of [stationPoint(district, district.resident), stationPoint(district, district.objective), ...exits(district.id).map(e => e.point)]) {
      expect(blocked(point.x, point.z), `${district.id} ${point.x},${point.z}`).toBe(false);
      expect(pathfind([center.x, center.z], [point.x, point.z]).length, `${district.id} ${point.x},${point.z}`).toBeGreaterThan(0);
    }
  });
});

import { byDistrict, districtAt, flagFor, routeStatus, links } from '../src/data/region';
import { acceptRescue, completeRescueStop, nextRegionalExit, rescueStep } from '../src/game/region';
import { decode, fresh } from '../src/game/state';
import { districtPatrol, detects, flashlight } from '../src/game/chase';

test('district save round trip and coordinated rescue state', () => {
  const state = fresh();
  Object.assign(state, local(byDistrict.market, 18, 17), { stage: 4, relay: true });
  state.campaign.day = 6;
  state.campaign.flags.push(flagFor('market'));
  state.party = ['iman', 'ren'];
  expect(districtAt(state.x, state.z)?.id).toBe('market');
  expect(decode(JSON.stringify(state))?.party).toEqual(['iman', 'ren']);
  expect(rescueStep(state)).toBe(0);
  expect(acceptRescue(state, 'clinic')).toBe(true);
  expect(completeRescueStop(state, 'inn')).toBe(false);
  expect(completeRescueStop(state, 'station')).toBe(true);
  expect(completeRescueStop(state, 'inn')).toBe(true);
  expect(completeRescueStop(state, 'market')).toBe(true);
  expect(rescueStep(state)).toBe(-1);
});

test('flooded shortcut has an alternative and local patrol has a forward beam', () => {
  const state = fresh();
  Object.assign(state, local(byDistrict.ridge, 18, 17), { stage: 4 });
  state.campaign.day = 5;
  expect(routeStatus(links.find(l => l.name[0] === 'Uphill Road')!, 5, [])).toBe('closed');
  expect(nextRegionalExit(state, 'homes')?.destination).toBe('campus');
  const thief = districtPatrol(byDistrict.annex).enemies.find(e => e.active)!;
  const beam = flashlight(thief);
  expect(detects(thief, { x: thief.x + beam.forward.x * 2, z: thief.z + beam.forward.z * 2 }, [], false)).toBe(true);
  expect(detects(thief, { x: thief.x - beam.forward.x * 2, z: thief.z - beam.forward.z * 2 }, [], false)).toBe(false);
});

import { interiors, interiorAt, outsideDoor } from '../src/data/interiors';

test.each(interiors)('$name has accessible doors and a navigable room', interior => {
  const door = outsideDoor(interior);
  expect(blocked(door.x,door.z),interior.id+' outside').toBe(false);
  expect(blocked(interior.entrance.x,interior.entrance.z),interior.id+' inside').toBe(false);
  expect(blocked(interior.exit.x,interior.exit.z),interior.id+' exit').toBe(false);
  expect(pathfind([interior.entrance.x,interior.entrance.z],[interior.origin+10,6.5]).length).toBeGreaterThan(0);
  expect(interiorAt(interior.entrance.x,interior.entrance.z)).toBe(interior);
});

import { interiorResident } from '../src/data/interiors';
import { adventureFor, resolveAdventure } from '../src/game/adventures';
import { options } from '../src/game/campaign';

test('passenger decisions survive saving and change available rescue', () => {
  const s = fresh();
  s.stage = 4;
  s.campaign.day = 3;
  const start = adventureFor(s,'store')!;
  expect(resolveAdventure(s,start,0)).toBe(true);
  expect(resolveAdventure(s,start,0)).toBe(false);
  expect(s.campaign.flags).toContain('passengers-private');
  const board = adventureFor(s,'station')!;
  expect(board.puzzle).toEqual([1,2,0]);
  expect(resolveAdventure(s,board,0,[0,0,0])).toBe(false);
  expect(resolveAdventure(s,board,0,[1,2,0])).toBe(true);
  const clinic = adventureFor(s,'clinic')!;
  expect(resolveAdventure(s,clinic,1)).toBe(true);
  expect(options(s)).toContain('convoy');
  expect(decode(JSON.stringify(s))?.campaign.flags).toContain('valley-convoy-route');
});

test('residents move to reachable positions and all indoor exits restore valid coordinates', () => {
  for (const room of interiors) {
    for (const day of [3,4,5]) {
      const p = interiorResident(room,day);
      const target: [number,number] = [p.x,p.z+1];
      expect(blocked(...target),room.id).toBe(false);
      expect(pathfind([room.entrance.x,room.entrance.z],target).length,room.id).toBeGreaterThan(0);
    }
  }
});

import { shopHours } from '../src/data/interiors';

test('shop hours shorten with shortages and waiting reaches the next opening', () => {
  const store=interiors.find(room=>room.id==='store')!;
  expect(shopHours(store,3,8*60)?.available).toBe(true);
  expect(shopHours(store,5,8*60)).toMatchObject({available:false,wait:60});
  expect(shopHours(store,5,18*60)).toMatchObject({available:false,wait:15*60});
  expect(shopHours(interiors.find(room=>room.id==='clinic')!,5,0)).toBeNull();
});

import { travelerAt } from '../src/data/travelers';

test('the passenger spends the day at the station and the evening at the inn', () => {
  const s=fresh();
  s.stage=4;
  s.campaign.day=4;
  s.elapsed=2460; // 12:14 on the game clock
  expect(travelerAt(s)?.room.id).toBe('station');
  s.elapsed=2880; // 19:14 on the game clock
  expect(travelerAt(s)?.room.id).toBe('inn');
});
