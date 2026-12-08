import { SIM } from "./tuning";
import { elevation } from "../data/campus";
import { blocked, clearLine, type Point, type Rect } from "../data/world";
import type { CompanionId } from "../data/companions";
import type { State } from "./state";

type Story = Pick<State, "stage" | "choice" | "campaign">;
export function storyParty(s: Story): CompanionId[] {
  const { day, beat, ending, finished, flags } = s.campaign;
  const has = (flag: string) => flags.includes(flag);
  if (finished) return [];
  switch (day) {
    case 1: return s.stage === 1 ? ["ren"] : s.stage === 2 ? ["iman", "ren"] : s.stage === 3 ? ["mara"] : [];
    case 2: return beat === 0 ? ["eli", "ren", "mara"] : beat === 1 ? ["eli", "iman", "ren"] : ["eli"];
    case 3: return has("passenger-list") ? (beat < 3 ? ["jun", "arai", "eli"] : ["arai", "eli"]) : ["eli"];
    case 4: return beat < 1 ? ["mara", "iman"] : ["iman", "ren"];
    case 5: return beat < 2
      ? ["iman", ...(has("mugi-friend") || has("mutual") ? ["mugi" as const] : [])]
      : ["iman"];
    case 6: return beat === 0 ? (has("valley-ren-postcard") ? ["iman", "ren"] : ["iman"]) : has("testimony") ? ["mara", "ren"] : ["ren"];
    case 7: return ending === "listen" ? ["iman"] : ending === "air" ? ["mara", "ren"] :
      ["mara", "eli", ...(has("mugi-friend") || has("mutual") ? ["mugi" as const] : [])];
    default: return [];
  }
}
export function isFriendly(s: Story, id: "grandpa" | "punk" | "shopper" | "dog" | "thief") {
  const { day, flags } = s.campaign;
  return (id === "grandpa" && day >= 4 && s.choice === "neighbors") ||
    (id === "dog" && day >= 5 && (flags.includes("mutual") || flags.includes("mugi-friend"))) ||
    (id === "punk" && day === 3 && flags.includes("passenger-list")) ||
    (id === "shopper" && flags.includes("mutual")) ||
    (id === "thief" && flags.includes("borrowed-cart"));
}
export const enemyCompanion = { grandpa: undefined, punk: "jun", shopper: "arai", dog: "mugi", thief: undefined } as const;

type Mark = Point & { along: number; heading: number; running: boolean };
export type PartyPose = Point & {
  id: CompanionId;
  heading: number;
  speed: number;
  running: boolean;
  joined: number;
  leaving: number;
};
type Follower = PartyPose & { along: number; stuck: number };
const spacing = 1.04;
const retention = 12;
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

/** Each follower stays one slot behind the previous follower on the same collision-checked track. */
export class Party {
  private marks: Mark[] = [];
  private followers: Follower[] = [];
  private departed: Follower[] = [];
  private district?: number;
  private distance = 0;
  get poses(): readonly PartyPose[] { return this.departed.length ? [...this.followers, ...this.departed] : this.followers; }
  get travelled() { return this.distance; }

  reset(player: Point, ids: readonly CompanionId[], heading = 0, obstacles: readonly Rect[] = []) {
    this.district = elevation(player.x, player.z);
    this.distance = 0;
    this.marks = [];
    // Start the line in the direction the leader came from when there is space.
    const trail: Mark[] = [];
    let prior = player;
    for (let i = 1; i <= 30; i++) {
      const d = i * .12;
      const p = { x: player.x - Math.sin(heading) * d, z: player.z - Math.cos(heading) * d };
      if (elevation(p.x, p.z) !== this.district || blocked(p.x, p.z, .18, obstacles) ||
          !clearLine(prior, p, obstacles, .14)) break;
      trail.push({ ...p, along: -d, heading, running: false });
      prior = p;
    }
    this.marks = [...trail.reverse(), { x: player.x, z: player.z, along: 0, heading, running: false }];
    this.followers = [];
    this.departed = [];
    this.setMembers(ids, false);
  }

  setMembers(ids: readonly CompanionId[], animate = true) {
    if (!this.marks.length) return;
    this.departed = this.departed.filter((f) => !ids.includes(f.id));
    if (animate) {
      this.departed.push(...this.followers.filter((f) => !ids.includes(f.id))
        .map((f) => ({ ...f, speed: 0, joined: 0, leaving: .56 })));
    }
    this.followers = ids.map((id, index) => {
      const old = this.followers.find((member) => member.id === id);
      if (old) return old;
      const at = this.sample(this.distance - spacing * (index + 1));
      return { ...at, id, stuck: 0, speed: 0, joined: animate ? .85 : 0, leaving: 0 };
    });
  }

  private sample(along: number): Mark {
    const first = this.marks[0];
    if (along <= first.along) return first;
    for (let i = this.marks.length - 1; i > 0; i--) {
      const before = this.marks[i - 1];
      if (along < before.along) continue;
      const after = this.marks[i];
      const progress = Math.min(1, (along - before.along) / (after.along - before.along));
      return { x: before.x + (after.x - before.x) * progress,
        z: before.z + (after.z - before.z) * progress,
        along: Math.min(along, after.along), heading: after.heading, running: after.running };
    }
    return first;
  }

  step(player: Point, ids: readonly CompanionId[], heading: number, running: boolean,
       crouched: boolean, obstacles: readonly Rect[], dt: number) {
    const previous = this.marks.at(-1);
    if (!previous || this.district !== elevation(player.x, player.z) || gap(player, previous) > 4) {
      this.reset(player, ids, heading, obstacles);
      return;
    }
    const walked = gap(player, previous);
    if (walked >= .073) {
      this.distance += walked;
      this.marks.push({ x: player.x, z: player.z, along: this.distance, heading, running });
      while (this.marks[1].along < this.distance - retention) this.marks.shift();
    }
    for (const f of this.departed) f.leaving -= dt;
    if (this.departed.some((f) => f.leaving <= 0))
      this.departed = this.departed.filter((f) => f.leaving > 0);
    let preceding = this.distance;
    for (const f of this.followers) {
      f.joined = Math.max(0, f.joined - dt);
      const target = Math.max(this.marks[0].along, preceding - (crouched ? .72 : spacing));
      const delta = target - f.along;
      const advance = Math.min(Math.abs(delta), dt * (running ? SIM.partyRunCatch : SIM.partyWalkCatch));
      const p = this.sample(f.along + Math.sign(delta) * advance);
      const moved = gap(f, p);
      f.speed = 0;
      if (!blocked(p.x, p.z, .18, obstacles) && clearLine(f, p, obstacles, .14)) {
        if (moved > .008) f.heading = Math.atan2(p.x - f.x, p.z - f.z);
        f.x = p.x;
        f.z = p.z;
        f.along = p.along;
        f.speed = moved / dt;
        f.running = p.running && f.speed > SIM.walk;
        f.stuck = 0;
      } else if ((f.stuck += dt) > 1.1) {
        for (const offset of [0, .45, .95, 1.5, 2.1]) {
          const recovery = this.sample(Math.min(this.distance, target + offset));
          if (blocked(recovery.x, recovery.z, .18, obstacles) ||
              !clearLine(player, recovery, obstacles, .14)) continue;
          Object.assign(f, recovery);
          f.stuck = 0;
          f.joined = .36;
          break;
        }
      }
      preceding = f.along;
    }
  }
}
