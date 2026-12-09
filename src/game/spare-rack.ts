import { blocked, type Point, type Rect } from "../data/world";

export const rackHome: Point = {x:43,z:11};
export const rackSocket: Point = {x:46,z:11};
export const rackHeight = 1.42;
export const rackWidth = .74;
export const rackDepth = .72;

export function spareRackRect(rack: Point): Rect {
  return {x:rack.x-rackWidth/2,z:rack.z-rackDepth/2,w:rackWidth,d:rackDepth};
}

export function rackDocked(rack: Point) {
  return Math.hypot(rack.x-rackSocket.x,rack.z-rackSocket.z) < .26;
}

export function pushSpareRack(rack: Point, player: Point, delta: Point, obstacles: readonly Rect[]) {
  if (rackDocked(rack)) return false;
  const acrossX = Math.abs(delta.x) >= Math.abs(delta.z);
  const x = rack.x + (acrossX ? delta.x : 0);
  const z = rack.z + (acrossX ? 0 : delta.z);
  if ((x-rack.x)*(rack.x-player.x)+(z-rack.z)*(rack.z-player.z)<=0) return false;
  if (x < 42 || x > 47 || z < 10.25 || z > 12.3 ||
      blocked(x,z,.48,obstacles)) return false;
  Object.assign(rack,rackDocked({x,z}) ? rackSocket : {x,z});
  return true;
}
