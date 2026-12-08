import { describe, expect, it } from 'vitest';
import { expansionAt, expansionFloors, expansionRoomAt } from '../src/data/expansion';

function blockedAt(x:number,z:number, solids:readonly {x:number,z:number,w:number,d:number}[]) {
  const radius=.24;
  return solids.some(r=>x>r.x-radius && x<r.x+r.w+radius && z>r.z-radius && z<r.z+r.d+radius);
}

describe('fictional campus floor data', () => {
  it('provides distinct rooms, large halls, floors and coherent schedules', () => {
    const rooms=expansionFloors.flatMap(floor=>floor.rooms);
    expect(expansionFloors).toHaveLength(8);
    expect(rooms).toHaveLength(64);
    expect(new Set(rooms.map(room=>room.id)).size).toBe(rooms.length);
    expect(new Set(expansionFloors.map(floor=>floor.building)).size).toBeGreaterThanOrEqual(3);
    const halls=rooms.filter(room=>room.kind==='hall-ai'||room.kind==='hall-server');
    expect(halls).toHaveLength(4);
    expect(Math.min(...halls.map(h=>h.w*h.d))).toBeGreaterThan(2*8*12);
    for (const floor of expansionFloors) {
      expect(floor.rooms).toHaveLength(8);
      expect(floor.nameJa).toBeTruthy();
      expect(floor.buildingNameJa).toBeTruthy();
      expect(floor.rooms.every(room=>Boolean(room.nameJa) && Boolean(room.descriptionJa))).toBe(true);
      expect(floor.portals.every(portal=>Boolean(portal.nameJa))).toBe(true);
      expect(floor.openings).toHaveLength(3);
      expect(floor.solids).toHaveLength(floor.walls.length+floor.props.length);
      expect(floor.safeRooms.every(room=>room.safe)).toBe(true);
      expect(expansionAt(floor.x+24,18)).toBe(floor);
      for (const room of floor.rooms) {
        expect(expansionRoomAt(...room.entry)).toBe(room);
        expect(blockedAt(...room.entry,floor.solids),room.id).toBe(false);
      }
      for (const point of [floor.resident.point, floor.discovery.point, ...floor.portals.map(p=>p.point)])
        expect(blockedAt(point.x,point.z,floor.solids),floor.id).toBe(false);
    }
  });
  it('has two clear sides at every internal connection', () => {
    for (const floor of expansionFloors) for (const opening of floor.openings) {
      const z=opening.z+opening.d/2;
      expect(blockedAt(opening.x-.4,z,floor.solids),opening.id).toBe(false);
      expect(blockedAt(opening.x+.64,z,floor.solids),opening.id).toBe(false);
    }
  });
  it('makes every room reachable from the main corridor', () => {
    for (const floor of expansionFloors) {
      const pending: [number,number][] = [[48,36]];
      const seen = new Set<string>(['48,36']);
      for (let i=0;i<pending.length;i++) {
        const [x,z]=pending[i];
        for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx=x+dx,nz=z+dz,key=`${nx},${nz}`;
          if (nx<0 || nx>96 || nz<0 || nz>72 || seen.has(key)) continue;
          if (blockedAt(floor.x+nx/2,nz/2,floor.solids)) continue;
          seen.add(key);
          pending.push([nx,nz]);
        }
      }
      for (const room of floor.rooms) {
        const key=`${Math.round((room.entry[0]-floor.x)*2)},${Math.round(room.entry[1]*2)}`;
        expect(seen.has(key), `${floor.id}: ${room.id}`).toBe(true);
      }
    }
  });
  it('connects adjacent floors in both directions with safe arrival points', () => {
    for (const floor of expansionFloors) for (const portal of floor.portals) {
      if (portal.destination==='original') continue;
      const target=expansionFloors.find(item=>item.id===portal.destination)!;
      expect(target).toBeDefined();
      expect(target.portals.some(back=>back.destination===floor.id)).toBe(true);
      expect(expansionAt(portal.arrival.x,portal.arrival.z)).toBe(target);
      expect(blockedAt(portal.arrival.x,portal.arrival.z,target.solids)).toBe(false);
    }
  });
});
