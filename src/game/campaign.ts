import { facility } from "./facility";
import { SIM } from "./tuning";
import {
  chapters,
  endings,
  taskWithPower,
  type Ending,
} from "../data/campaign";
import { spendTime, type State } from "./state";

export type Campaign = {
  day: number;
  beat: number;
  flags: string[];
  ending: Ending | null;
  finished: boolean;
  food: number;
  fatigue: number;
};
export const newCampaign = (): Campaign => ({
  day: 1,
  beat: 0,
  flags: [],
  ending: null,
  finished: false,
  food: 100,
  fatigue: 0,
});

export function validCampaign(
  value: unknown,
  stage: number,
): value is Campaign {
  if (!value || typeof value !== "object") return false;
  const c = value as Campaign;
  return (
    Number.isInteger(c.day) &&
    c.day >= 1 &&
    c.day <= 7 &&
    (c.day === 1 || stage === 4) &&
    Number.isInteger(c.beat) &&
    c.beat >= 0 &&
    c.beat <= (chapters[c.day]?.tasks.length ?? 0) &&
    Array.isArray(c.flags) &&
    c.flags.every((f) => typeof f === "string" && /^[a-z-]+$/.test(f)) &&
    (c.ending === null
      ? !(c.day === 7 && c.beat === chapters[7].tasks.length)
      : c.day === 7 &&
        Object.hasOwn(endings, c.ending) &&
        c.beat === chapters[7].tasks.length) &&
    typeof c.finished === "boolean" &&
    (!c.finished || c.ending !== null) &&
    [c.food, c.fatigue].every((v) => Number.isFinite(v) && v >= 0 && v <= 100)
  );
}
export const goal = (s: State) =>
  chapters[s.campaign.day]?.tasks[s.campaign.beat];
export function mark(c: Campaign, flag?: string) {
  if (flag && !c.flags.includes(flag)) c.flags.push(flag);
}
export function advanceChapter(s: State) {
  const c = s.campaign;
  if (s.stage !== 4 || c.day >= 7 || goal(s)) return false;
  c.day++;
  c.beat = 0;
  c.food = Math.max(0, c.food - 9);
  c.fatigue = Math.max(0, c.fatigue - 25);
  const start = SIM.startMinute;
  const now = start + s.elapsed;
  const nominalDawn = (c.day - 1) * 1440 + 7 * 60;
  const todayDawn = Math.floor(now / 1440) * 1440 + 7 * 60;
  const nextDawn = todayDawn > now ? todayDawn : todayDawn + 1440;
  spendTime(s, Math.max(nominalDawn, nextDawn) - now);
  return true;
}
export function takeChoice(s: State, index: number, loungeCopy = false) {
  const current = goal(s);
  const task =
    current && taskWithPower(current, s.campaign.day, facility(s), loungeCopy);
  const choice = task?.choices[index];
  if (!choice || !task) return;
  const c = s.campaign;
  mark(c, choice.flag);
  if (c.day === 3 && task.room === "roadside" && index === 0)
    mark(c, "passenger-list");
  if (c.day === 3 && task.room === "hall" && index === 1)
    mark(c, "borrowed-cart");
  if (c.day === 3 && task.room === "generator") {
    mark(c, ["reserve-radio", "reserve-cool", "reserve-clinic"][index]);
  }
  s.history.push(
    `${task.speaker}: ${task.scene[0]}`,
    `You: ${choice.text[0]}`,
    `${task.speaker}: ${choice.reply[0]}`,
  );
  c.beat++;
  return choice;
}
export function options(s: State): Ending[] {
  const flags = s.campaign.flags;
  const result: Ending[] = [];
  if (s.hp >= 35 && (flags.includes("mutual") || flags.includes("valley-convoy-route") || s.choice === "neighbors"))
    result.push("convoy");
  if (s.hp >= 25 && (flags.includes("clinic") || flags.includes("valley-clinic-route")) && flags.includes("radio"))
    result.push("air");
  if (
    flags.includes("clock") &&
    flags.includes("control") &&
    flags.includes("cool")
  )
    result.push("restart");
  if (
    flags.includes("patient") &&
    (flags.includes("archive") || flags.includes("trace"))
  )
    result.push("listen");
  return [...result, "partial"];
}
export function chooseEnding(s: State, ending: Ending) {
  if (
    s.campaign.day !== 7 ||
    goal(s) !== chapters[7].tasks.at(-1) ||
    !options(s).includes(ending)
  )
    return false;
  s.campaign.ending = ending;
  s.campaign.beat++;
  s.history.push(`You: ${endings[ending].choice[0]}`);
  return true;
}
export function finishEnding(s: State) {
  if (s.stage !== 4 || !s.campaign.ending || s.campaign.finished) return false;
  s.campaign.finished = true;
  return true;
}
export function provisions(s: State, kind: "meal" | "rest" | "bath") {
  const c = s.campaign;
  if (kind === "meal") c.food = Math.min(100, c.food + 38);
  if (kind !== "meal")
    c.fatigue = Math.max(0, c.fatigue - (kind === "bath" ? 78 : 52));
  s.hp = Math.min(100, s.hp + (kind === "meal" ? 12 : 38));
}
