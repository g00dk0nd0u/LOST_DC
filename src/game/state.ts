import { expansionAt } from "../data/expansion";
import { interiorAt } from "../data/interiors";
import { byDistrict } from "../data/region";
import { districtAt } from "../data/region";
import { areaAt, withinCampus } from "../data/campus";
import { openingCover } from "../data/main-building";
import { facility } from "./facility";
import { newCampaign, validCampaign, type Campaign } from "./campaign";
import { blocked, contains, radius, roomAt, solids, type Point, type Rect } from "../data/world";
import { difficulty, SIM, type Difficulty } from "./tuning";
import { validCompanion, type CompanionId } from "../data/companions";
import { storyParty } from "./party";
export type State = {
  version: 4;
  mainFloorRevision?: 2 | 3;
  party: CompanionId[];
  campaign: Campaign;
  difficulty: Difficulty;
  checkpointTime: number;
  relay: boolean;
  captures: number;
  x: number;
  z: number;
  hp: number;
  stamina: number;
  battery: number;
  night: boolean;
  elapsed: number;
  stage: number;
  trust: number;
  choice: string;
  recovered: boolean;
  nvUsed: boolean;
  found: string[];
  inventory: string[];
  history: string[];
  fuel: number;
};
export const fresh = (mode: Difficulty = "story"): State => ({
  version: 4,
  mainFloorRevision: 3,
  party: [],
  campaign: newCampaign(),
  difficulty: mode,
  checkpointTime: 0,
  relay: false,
  captures: 0,
  x: 5,
  z: 7,
  hp: difficulty[mode].hp,
  stamina: 100,
  battery: difficulty[mode].battery,
  night: false,
  elapsed: 0,
  stage: 0,
  trust: 0,
  choice: "",
  recovered: false,
  nvUsed: false,
  found: ["reception"],
  inventory: [
    "Handheld radio",
    "Night-vision monocular",
    "Half a rice cracker",
  ],
  history: [],
  fuel: 72,
});
export function advance(
  s: State,
  dt: number,
  moving: boolean,
  sprint: boolean,
) {
  const settings = difficulty[s.difficulty];
  if (s.campaign.finished) return;
  if (areaAt(s.x, s.z) === "memory") return;
  spendTime(s, dt * SIM.gameMinutesPerSecond);
  if (s.campaign.day > 1 && moving) {
    s.campaign.food = Math.max(
      0,
      s.campaign.food - dt * (sprint ? 0.22 : 0.065),
    );
    s.campaign.fatigue = Math.min(
      100,
      s.campaign.fatigue + dt * (sprint ? 0.31 : 0.09),
    );
  }
  const wear = s.campaign.food < 15 || s.campaign.fatigue > 80;
  if (s.night) {
    s.nvUsed = true;
    s.battery = Math.max(0, s.battery - settings.drain * dt);
    if (!s.battery) s.night = false;
  }
  s.stamina = Math.max(
    0,
    Math.min(
      100,
      s.stamina +
        (moving && sprint
          ? -settings.runDrain
          : settings.recover * (wear ? 0.6 : 1)) *
          dt,
    ),
  );
}
export function spendTime(s: State, minutes: number) {
  if (s.campaign.finished) return;
  s.elapsed += minutes;
  s.fuel = facility(s).fuelHours;
}
export function clock(s: State) {
  const minute = Math.floor(SIM.startMinute + s.elapsed);
  const hm = (n: number) =>
    `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
  return {
    day: 1 + Math.floor(minute / 1440),
    time: hm(minute % 1440),
    fuel: hm(Math.ceil(Math.max(0, SIM.generatorMinutes - s.elapsed) - 1e-8)),
  };
}
export function move(
  s: Point,
  dx: number,
  dz: number,
  extra: readonly Rect[] = [],
) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.14));
  for (let i = 0; i < count; i++) {
    if (!blocked(s.x + dx / count, s.z, radius, extra)) s.x += dx / count;
    if (!blocked(s.x, s.z + dz / count, radius, extra)) s.z += dz / count;
  }
}
export function recharge(s: State) {
  s.battery = 100;
  s.night = false;
  spendTime(s, SIM.rechargeMinutes);
}
export function failure(s: State) {
  if (s.campaign.finished) return null;
  return s.hp <= 0
    ? "captured"
    : !facility(s).essentials && s.stage < 2
      ? "power"
      : null;
}
export function retry(
  s: State,
  reason: NonNullable<ReturnType<typeof failure>>,
) {
  if (reason === "power" || (s.fuel <= SIM.retryMinutes / 60 && s.stage < 2))
    s.elapsed = s.checkpointTime;
  spendTime(s, reason === "power" ? 0 : SIM.retryMinutes);
  s.hp = difficulty[s.difficulty].hp;
  s.stamina = 100;
  s.night = false;
  s.battery = Math.max(s.battery, 22);
  [s.x, s.z] = s.stage < 2 ? [5, 7] : [5, 16];
  if (reason === "captured") s.captures++;
}
export function restore(s: State) {
  if (s.stage === 1 && s.relay && s.fuel > 0) {
    s.stage = 2;
    s.checkpointTime = s.elapsed;
    s.found.push("ups", "generator", "mmr");
    return true;
  }
  return false;
}
export function decide(s: State, choice: string) {
  s.choice = choice;
  s.trust += choice === "neighbors" ? 2 : choice === "team" ? 1 : 0;
  s.stage = 3;
}
export function recover(s: State) {
  s.hp = 100;
  s.recovered = true;
  if (s.stage === 3) s.stage = 4;
}
const SAVE = "last-shift.save.v4";
const CAMPAIGN_SAVE = "last-shift.save.v3";
const PREVIOUS_SAVE = "last-shift.save.v2";
const LEGACY_SAVE = "last-shift.save.v1";
const openingCoverSet = new Set<Rect>(openingCover);

function openingCoverEscape({ x, z }: Point): Point | undefined {
  const cover = openingCover.find(p => contains(p, x, z, radius));
  if (!cover || !withinCampus(x - radius, z - radius) ||
      !withinCampus(x - radius, z + radius) ||
      !withinCampus(x + radius, z - radius) ||
      !withinCampus(x + radius, z + radius) ||
      solids.some(p => !openingCoverSet.has(p) && contains(p, x, z, radius))) return;
  // Project the old position onto each padded face. The near-wall face of a
  // case may be inside the wall; in that case choose the next closest exit.
  const clearance = radius + .01;
  const area = areaAt(x, z);
  const room = roomAt(x, z)?.id;
  return [
    { x: cover.x - clearance, z },
    { x: cover.x + cover.w + clearance, z },
    { x, z: cover.z - clearance },
    { x, z: cover.z + cover.d + clearance },
  ]
    .filter(p => !blocked(p.x, p.z) && areaAt(p.x, p.z) === area &&
      roomAt(p.x, p.z)?.id === room)
    .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
}

export function save(s: State) {
  try {
    localStorage.setItem(SAVE, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export function decode(raw: string): State | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || ![1, 2, 3, 4].includes(parsed.version)) return null;
    const s =
      parsed.version === 1
        ? {
            ...fresh(),
            ...parsed,
            version: 4,
            elapsed: parsed.elapsed / 15,
          }
        : parsed.version === 2
          ? { ...parsed, version: 4, campaign: newCampaign() }
          : { ...parsed, version: 4 };
    // Existing saves can have a valid position where a transit case was added.
    // Nudge only that position to clear floor and retain the rest of the save.
    const clear = openingCoverEscape(s);
    if (clear) [s.x, s.z] = [clear.x, clear.z];
    // An earlier draft had a side doorway at the receiving dock. Restore any
    // save caught inside the replacement wall to the adjacent receiving bay.
    if (parsed.mainFloorRevision === 2 && Math.abs(s.x-30) < .5 &&
        s.z >= -20 && s.z <= -16 && blocked(s.x,s.z)) {
      [s.x,s.z] = [43,-18];
    }
    if (parsed.mainFloorRevision === 2 && s.x >= 0 && s.x <= 62 &&
        s.z >= -23 && s.z <= 91 && blocked(s.x,s.z)) {
      [s.x,s.z] = [5,7];
    }
    // Saves made while crossing the former Auxiliary Power shortcut
    // resume just inside the room instead of inside the new partition.
    if (parsed.mainFloorRevision === 3 && s.x >= 24 && s.x <= 28 &&
        Math.abs(s.z - 22.11) < .36 && blocked(s.x,s.z)) {
      [s.x,s.z] = [26,21.5];
    }
    // Both previous ground plans fit this footprint. Retain a legal position,
    // or return to Reception when a previous aisle is now solid or outdoors.
    if (!parsed.mainFloorRevision && s.x >= 0 && s.x <= 42 && s.z >= 0 && s.z <= 29 &&
        (s.x >= 10 || s.z <= 22) && blocked(s.x,s.z)) {
      [s.x,s.z] = [5,7];
    }
    if (
      s.version !== 4 ||
      !validCampaign(s.campaign, s.stage) ||
      !(s.difficulty === "story" || s.difficulty === "survival") ||
      !Number.isFinite(s.checkpointTime) ||
      s.checkpointTime < 0 ||
      s.checkpointTime > s.elapsed ||
      s.checkpointTime >= SIM.generatorMinutes ||
      !Number.isInteger(s.captures) ||
      s.captures < 0 ||
      typeof s.relay !== "boolean" ||
      !Number.isFinite(s.x) ||
      !Number.isFinite(s.z) ||
      (parsed.version !== 1 && blocked(s.x, s.z)) ||
      !Number.isInteger(s.stage) ||
      s.stage < 0 ||
      s.stage > 4
    )
      return null;
    if (
      !["found", "inventory", "history"].every(
        (k) =>
          Array.isArray(s[k]) &&
          s[k].every((v: unknown) => typeof v === "string" && !/[<>]/.test(v)),
      )
    )
      return null;
    if (
      !["", "neighbors", "team", "ask"].includes(s.choice) ||
      !Number.isFinite(s.elapsed) ||
      s.elapsed < 0 ||
      !Number.isFinite(s.fuel) ||
      s.fuel < 0 ||
      s.fuel > 72 ||
      typeof s.night !== "boolean"
    )
      return null;
    const party = parsed.version === 4 ? s.party : storyParty(s);
    if (!Array.isArray(party) || party.length > 3 ||
        new Set(party).size !== party.length || !party.every(validCompanion)) return null;
    const v: State = { ...fresh(), ...s, party, mainFloorRevision: 3 };
    const expansion = expansionAt(v.x,v.z);
    if (expansion && (v.stage<1 || v.campaign.day<expansion.day)) return null;
    const district = districtAt(v.x,v.z);
    if (district && (v.stage!==4 || v.campaign.day<district.day)) return null;
    const interior = interiorAt(v.x, v.z);
    if (interior && (v.stage !== 4 || v.campaign.day < byDistrict[interior.district].day)) return null;
    if (blocked(v.x, v.z)) [v.x, v.z] = [5, 7];
    v.fuel = facility(v).fuelHours;
    for (const k of ["hp", "stamina", "battery"] as const)
      if (!Number.isFinite(v[k]) || v[k] < 0 || v[k] > 100) return null;
    return v;
  } catch {
    return null;
  }
}
export function load() {
  try {
    const raw =
      localStorage.getItem(SAVE) ??
      localStorage.getItem(CAMPAIGN_SAVE) ??
      localStorage.getItem(PREVIOUS_SAVE) ??
      localStorage.getItem(LEGACY_SAVE);
    return raw ? decode(raw) : null;
  } catch {
    return null;
  }
}
