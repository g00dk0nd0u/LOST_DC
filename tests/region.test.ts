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
