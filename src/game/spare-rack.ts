import { blocked, type Point, type Rect } from "../data/world";

export const rackBays = [
  {id:"A1", color:"#efbd70", home:{x:43,z:11}, socket:{x:46,z:11}, min:42, max:47, approach:{x:42,z:11}},
  {id:"A2", color:"#7dc9e7", home:{x:52.5,z:11}, socket:{x:50,z:11}, min:49, max:54, approach:{x:53.7,z:11}},
] as const;
type Bay = typeof rackBays[number];
export const rackHeight = 1.42;
const rackWidth = .74;
const rackDepth = .72;
export const rackPowerFlag = "spare-rack-powered";
export const rackRewardFlag = "spare-rack-cabinet";

export function rackPowerRestored(flags: readonly string[]) {
  return flags.includes(rackPowerFlag) || flags.includes(rackRewardFlag);
}

export function spareRackRect(rack: Point): Rect {
  return {x:rack.x-rackWidth/2,z:rack.z-rackDepth/2,w:rackWidth,d:rackDepth};
}

export function rackDocked(rack: Point, bay: Bay) {
  return Math.hypot(rack.x-bay.socket.x,rack.z-bay.socket.z)<.26;
}

export function resetSpareRacks(powered = false) {
  return rackBays.map(bay=>({...(powered ? bay.socket : bay.home)}));
}

export function pushSpareRack(rack: Point, bay: Bay, player: Point, delta: Point, obstacles: readonly Rect[]) {
  if (rackDocked(rack,bay)) return false;
  const acrossX = Math.abs(delta.x) >= Math.abs(delta.z);
  const x = rack.x+(acrossX?delta.x:0);
  const z = rack.z+(acrossX?0:delta.z);
  if ((x-rack.x)*(rack.x-player.x)+(z-rack.z)*(rack.z-player.z)<=0) return false;
  if (x<bay.min || x>bay.max || z<10.25 || z>12.3 || blocked(x,z,.48,obstacles)) return false;
  Object.assign(rack,rackDocked({x,z},bay)?bay.socket:{x,z});
  return true;
}
