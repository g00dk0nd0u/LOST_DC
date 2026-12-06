import { districtAt, exits, flagFor, routeStatus, type District, type DistrictId } from "../data/region";
import { mark } from "./campaign";
import { spendTime, type State } from "./state";

export const helpFlag = (d: District) => "region-help-" + d.id;
export const foundFlag = (d: District) => "region-found-" + d.id;
export const rescueFlags = ["region-rescue-offered", "region-rescue-walking", "region-rescue-warming", "region-rescue-complete"] as const;

export function regionalPhase(s: State, d: District) {
  const flags = s.campaign.flags;
  return flags.includes(flagFor(d.id)) ? "done" : flags.includes(foundFlag(d)) ? "report" :
    flags.includes(helpFlag(d)) ? "search" : "offer";
}
export function visitAllowed(s: State, d: District) {
  return s.stage === 4 && s.campaign.day >= d.day;
}
export function rescueStep(s: State) {
  const flags = s.campaign.flags;
  if (s.campaign.day < 6 || s.campaign.finished || !flags.includes(flagFor("market"))) return -1;
  return rescueFlags.findIndex((flag) => !flags.includes(flag));
}
export function acceptRescue(s: State, choice: "hill" | "clinic") {
  if (rescueStep(s) !== 0) return false;
  mark(s.campaign, rescueFlags[0]);
  mark(s.campaign, "region-priority-" + choice);
  return true;
}
export function completeRescueStop(s: State, id: DistrictId) {
  const next = rescueStep(s);
  const stop = [null,"station","inn","market"] as const;
  if (next < 1 || stop[next] !== id) return false;
  mark(s.campaign, rescueFlags[next]);
  return true;
}
type Node = DistrictId | "campus";
export function nextRegionalExit(s: State, goal: Node) {
  const start = districtAt(s.x,s.z)?.id ?? "campus";
  const pending: { id: Node; first?: ReturnType<typeof exits>[number] }[] = [{id:start}];
  const seen = new Set<Node>([start]);
  for (const {id,first} of pending) {
    if (id === goal) return first;
    for (const exit of exits(id)) {
      if (seen.has(exit.destination) || routeStatus(exit.link,s.campaign.day,s.campaign.flags) !== "open") continue;
      seen.add(exit.destination);
      pending.push({id:exit.destination,first:first ?? exit});
    }
  }
}
export function restInDistrict(s: State) {
  if (s.campaign.finished) return;
  const used = "region-rest-" + ["","one","two","three","four","five","six","seven"][s.campaign.day];
  if (!s.campaign.flags.includes(used)) {
    s.hp = Math.min(100, s.hp + 25);
    s.campaign.food = Math.min(100, s.campaign.food + 15);
    s.campaign.fatigue = Math.max(0, s.campaign.fatigue - 22);
    mark(s.campaign, used);
  }
  s.stamina = 100;
  spendTime(s, 18);
}
