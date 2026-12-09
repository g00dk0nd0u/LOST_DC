import { actors, clearLine, type Point } from "../data/world";
import type { Chase } from "./chase";
import { move } from "./state";

export const patchTrainerPoint: Point = {x:26.45,z:6.6};
export const signalSwitch: Point = {x:5,z:8.2};
const station: Point = {x:5,z:10.7};

export type MaraSignal = Point & {
  leg: number;
  hold: number;
  heading: number;
  speed: number;
  running: false;
  timeout: number;
};

export function beginMaraSignal(): MaraSignal {
  return {x:actors[0].x,z:actors[0].z,leg:0,hold:1.3,heading:0,speed:0,running:false,timeout:14};
}

export function tickMaraSignal(signal: MaraSignal, chase: Chase, dt: number) {
  if ((signal.timeout -= dt) <= 0) return "finished";
  if (signal.leg === 2) {
    signal.hold -= dt;
    signal.speed = 0;
    if (signal.hold <= 0) signal.leg++;
    return "waiting";
  }
  const route = [signalSwitch,station,station,signalSwitch,actors[0]];
  const target = route[signal.leg];
  if (!target) return "finished";
  const x = target.x-signal.x, z = target.z-signal.z;
  const distance = Math.hypot(x,z);
  if (distance < .03) {
    signal.leg++;
    if (signal.leg === 2) {
      for (const enemy of chase.enemies) {
        if (enemy.active && (enemy.mode === "wander" || enemy.mode === "pause" || enemy.mode === "return") &&
            Math.hypot(enemy.x-station.x,enemy.z-station.z)<8 &&
            clearLine(enemy,station,chase.obstacles)) {
          enemy.memory = {...station};
          enemy.mode = "investigate";
          enemy.timer = 0;
          enemy.path = [];
          enemy.repath = 0;
        }
      }
      return "signal";
    }
    return "walking";
  }
  signal.heading = Math.atan2(x,z);
  const amount = Math.min(distance,2.5*dt)/distance;
  move(signal,x*amount,z*amount,chase.obstacles);
  signal.speed = 2.5;
  return "walking";
}

export const crossoverPanel: Point = {x:12.4,z:7};
export const maraCrossoverFlag = "mara-service-crossing";
export const maraSignalFlag = "mara-reception-signal";
const crossoverDoor: Point = {x:10,z:5};
const crossoverArrival: Point = {x:11.2,z:5};
const crossoverRoute = [
  {x:8.7,z:5}, crossoverDoor, crossoverArrival, crossoverDoor,
  {x:8.7,z:5}, actors[0],
];

export function beginMaraCrossover(): MaraSignal {
  return {...beginMaraSignal(),timeout:20};
}

export function tickMaraCrossover(pose: MaraSignal, chase: Chase, dt: number) {
  if ((pose.timeout -= dt) <= 0) return "finished";
  const target = crossoverRoute[pose.leg];
  if (!target) return "finished";
  const x = target.x-pose.x, z = target.z-pose.z;
  const distance = Math.hypot(x,z);
  if (distance < .03) {
    if (pose.leg === 2 && (pose.hold -= dt) > 0) {
      pose.speed = 0;
      return "waiting";
    }
    pose.leg++;
    return pose.leg === 3 ? "crossed" : "walking";
  }
  pose.heading = Math.atan2(x,z);
  const amount = Math.min(distance,2.5*dt)/distance;
  const before = {x:pose.x,z:pose.z};
  move(pose,x*amount,z*amount,chase.obstacles);
  pose.speed = Math.hypot(pose.x-before.x,pose.z-before.z)/dt;
  return "walking";
}
