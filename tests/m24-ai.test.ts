import { describe, expect, it } from 'vitest';
import { expansionFloors } from '../src/data/expansion';
import { createChase, expansionPatrol, pursuitSpeed, refuge, tickChase } from '../src/game/chase';
import { fresh } from '../src/game/state';
import { SIM } from '../src/game/tuning';

describe('campus chase tuning', () => {
  it('keeps walking and sprinting responsive while humans remain slower', () => {
    expect(SIM.walk).toBe(4.8);
    expect(SIM.run).toBe(7);
    expect(SIM.partyWalkCatch).toBeGreaterThan(SIM.walk);
    expect(SIM.partyRunCatch).toBeGreaterThan(SIM.run);
    for (const mode of ['story','survival'] as const) {
      for (const foe of createChase().enemies) {
        if (foe.spec.id === 'dog') {
          expect(pursuitSpeed(foe,mode)).toBeGreaterThan(SIM.walk);
          expect(pursuitSpeed(foe,mode)).toBeLessThan(SIM.run);
        } else expect(pursuitSpeed(foe,mode)).toBeLessThan(SIM.walk);
      }
    }
  });

  it('uses authored safe rooms instead of treating an entire upper floor as safe', () => {
    expect(refuge({x:5,z:7})).toBe(true);
    expect(refuge({x:5,z:16})).toBe(true);
    expect(refuge({x:68,z:8})).toBe(false);
    expect(refuge(SIM.relayAlcove)).toBe(true);
    expect(refuge({x:32.5,z:5})).toBe(false);
    expect(refuge({x:194,z:6})).toBe(true);
    const floor=expansionFloors.find(f=>f.id==='operations')!;
    const safe=floor.safeRooms[0];
    expect(refuge({x:safe.entry[0],z:safe.entry[1]})).toBe(true);
    expect(refuge({x:floor.x+24,z:18})).toBe(false);
  });

  it('lets a player lose an active pursuit at the relay alcove', () => {
    const state = fresh();
    Object.assign(state, { stage: 1, x: SIM.relayAlcove.x, z: SIM.relayAlcove.z });
    const chase = createChase();
    for (const enemy of chase.enemies) enemy.active = false;
    const dog = chase.enemies.find(enemy => enemy.spec.id === 'dog')!;
    Object.assign(dog, { active: true, x: 32.5, z: 4.5, mode: 'pursuit',
      facing: Math.PI, heading: Math.PI, attention: 1, memory: {x: 32.5, z: 3.5} });
    chase.contact = true;
    chase.pursuing = true;
    const hp = state.hp;
    for (let i = 0; i < 80; i++) tickChase(chase, state, SIM.step, false);
    expect(state.hp).toBe(hp);
    expect(chase.pursuing).toBe(false);
    expect(chase.contact).toBe(false);
  });

  it('creates only floor-local patrol routes and preserves peaceful entry', () => {
    for (const floor of expansionFloors) {
      const chase=expansionPatrol(floor);
      for (const enemy of chase.enemies) {
        expect(enemy.spec.route).toHaveLength(3);
        for (const [x,z] of enemy.spec.route) {
          expect(x).toBeGreaterThan(floor.x);
          expect(x).toBeLessThan(floor.x+floor.w);
          expect(z).toBeGreaterThan(floor.z);
          expect(z).toBeLessThan(floor.z+floor.d);
        }
      }
      const active=chase.enemies.filter(e=>e.active);
      expect(active.length).toBe(floor.id==='arrival'?0:
        floor.id==='compute-one'||floor.id==='compute-two'?2:1);
      if (active.length === 2)
        expect(Math.hypot(active[0].x-active[1].x,active[0].z-active[1].z)).toBeGreaterThan(5);
    }
  });

  it('alerts only characters near the caller without disclosing the player location', () => {
    const chase=createChase();
    const state=fresh();
    Object.assign(state,{stage:1,x:36,z:11});
    const [caller, nearby, far] = chase.enemies;
    Object.assign(caller,{x:13,z:11,active:false});
    Object.assign(nearby,{x:17,z:11,active:false,heading:0,memory:{x:1,z:1}});
    Object.assign(far,{x:26,z:11,active:false,memory:{x:2,z:2}});
    chase.heat=[1,1];
    chase.alarm={origin:{x:13,z:11},floor:0,ttl:1,caller:'grandpa',heard:['grandpa']};
    tickChase(chase,state,SIM.step,false);
    expect(nearby.active).toBe(true);
    expect(nearby.memory).toEqual({x:13,z:11});
    expect(nearby.memory).not.toEqual({x:state.x,z:state.z});
    expect(far.active).toBe(false);
    expect(far.memory).toEqual({x:2,z:2});
  });

  it('varies observation pauses and searches around the last sighting', () => {
    const state=fresh();
    Object.assign(state,{stage:1,x:5,z:7});
    const chase=createChase();
    const koga=chase.enemies[0], collector=chase.enemies[3];
    Object.assign(koga,{x:20,z:11,routeIndex:1,patrolStops:1});
    Object.assign(collector,{x:35,z:10,routeIndex:1,patrolStops:1});
    tickChase(chase,state,SIM.step,false);
    expect(koga.mode).toBe('pause');
    expect(collector.mode).toBe('pause');
    expect(collector.pauseRemaining).toBeGreaterThan(koga.pauseRemaining);
    Object.assign(state,{x:28,z:11});
    Object.assign(koga,{x:16,z:11,mode:'search',scanBase:0,scanTime:0,timer:0,searchMoves:0,
      memory:{x:16,z:11},heading:0,attention:0});
    for(let i=0;i<40;i++) tickChase(chase,state,SIM.step,false);
    expect(koga.memory).toEqual({x:16,z:11});
    expect(koga.searchMoves).toBe(1);
  });
  it('lets an exhausted pursuer recover without tracking through darkness', () => {
    const chase=createChase();
    const state=fresh();
    Object.assign(state,{stage:1,x:16,z:11});
    for (const enemy of chase.enemies) enemy.active=false;
    const collector=chase.enemies.find(e=>e.spec.id==='thief')!;
    Object.assign(collector,{active:true,x:16.6,z:11,heading:-Math.PI/2,facing:-Math.PI/2,
      mode:'pursuit',attention:1,pursuitTime:5.49,reaction:0});
    tickChase(chase,state,SIM.step,false);
    expect(collector.mode).toBe('exhausted');
    expect(chase.contact).toBe(true);
    const last={...collector.memory};
    state.x=27;
    for(let i=0;i<48;i++) tickChase(chase,state,SIM.step,false);
    expect(collector.memory).toEqual(last);
    expect(collector.mode).toBe('search');
  });

});
