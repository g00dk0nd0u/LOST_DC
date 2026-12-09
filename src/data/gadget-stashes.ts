import type { State } from "../game/state";

export type GadgetKind = "banana" | "flash" | "radio";
type Localized = Readonly<{ en: string; ja: string }>;
type Gadget = Readonly<{
  name: string;
  label: Localized;
  description: Localized;
  icon: string;
}>;

export const gadgetItems = {
  banana: {
    name: "Banana peel",
    label: { en: "Banana peel", ja: "バナナの皮" },
    description: {
      en: "Leave it on the floor. The first enemy to step on it slips and stops briefly.",
      ja: "床に置く。最初に踏んだ敵が滑り、少しの間足止めできる。",
    },
    icon: "🍌",
  },
  flash: {
    name: "Flash beacon",
    label: { en: "Flash beacon", ja: "フラッシュビーコン" },
    description: {
      en: "Place it on the floor. After five seconds it flashes, briefly stunning nearby enemies that can see it.",
      ja: "床に置くと5秒後に光る。光が届く近くの敵を少しの間ひるませる。",
    },
    icon: "⚡",
  },
  radio: {
    name: "Pocket radio",
    label: { en: "Pocket radio", ja: "携帯ラジオ" },
    description: {
      en: "Set it down. Its sound draws nearby enemies toward the radio for a moment.",
      ja: "床に置くと音を出し、近くの敵をしばらくラジオの方へ引きつける。",
    },
    icon: "📻",
  },
} as const satisfies Record<GadgetKind, Gadget>;

const kindByName = new Map<string, GadgetKind>(
  (Object.keys(gadgetItems) as GadgetKind[]).map(kind => [gadgetItems[kind].name, kind]),
);
export function gadgetKindForItem(name: string): GadgetKind | undefined {
  return kindByName.get(name);
}

type GadgetStash = Readonly<{
  id: string;
  room: string;
  x: number;
  z: number;
  kind: GadgetKind;
  furnitureKind: string;
  label: Localized;
}>;

// Points are walkable spots in front of the existing drawers, crates, and
// shelves in the fictional map. Never use a collision footprint as a target.
export const gadgetStashes: readonly GadgetStash[] = [
  { id: "reception-console", room: "reception", x: 4.5, z: 4, kind: "banana",
    furnitureKind: "console", label: { en: "Reception drawer", ja: "受付の引き出し" } },
  { id: "lounge-kitchen", room: "lounge", x: 7, z: 19, kind: "banana",
    furnitureKind: "kitchen", label: { en: "Kitchen drawer", ja: "給湯室の引き出し" } },
  { id: "noc-console", room: "noc", x: 17.5, z: 5, kind: "flash",
    furnitureKind: "console", label: { en: "Spare-kit drawer", ja: "予備機材の引き出し" } },
  { id: "crew-west-crate", room: "crew", x: 12, z: 16, kind: "radio",
    furnitureKind: "crate", label: { en: "Dispatch supply crate", ja: "配車室の備品箱" } },
  { id: "crew-east-crate", room: "crew", x: 18, z: 18.5, kind: "flash",
    furnitureKind: "crate", label: { en: "Spare-light crate", ja: "予備照明の箱" } },
  { id: "mmr-console", room: "mmr", x: 27.5, z: 7.5, kind: "radio",
    furnitureKind: "console", label: { en: "Comms drawer", ja: "通信室の引き出し" } },
  { id: "receiving-crate", room: "receiving", x: 37, z: -18.5, kind: "flash",
    furnitureKind: "crate", label: { en: "Receiving supply crate", ja: "荷受け室の備品箱" } },
  { id: "unpack-bench", room: "unpack", x: 59.5, z: -19.5, kind: "banana",
    furnitureKind: "table", label: { en: "Workbench drawer", ja: "作業台の引き出し" } },
];

type StashState = Pick<State, "found" | "inventory">;
const stashKey = (id: string) => `gadget-stash:${id}`;
const stashById = new Map(gadgetStashes.map(stash => [stash.id, stash]));
export function gadgetStashFound(state: Pick<State, "found">, id: string) {
  return state.found.includes(stashKey(id));
}

/** Claim an authored stash once. The caller first checks the player's proximity. */
export function searchGadgetStash(state: StashState, id: string): GadgetKind | undefined {
  const stash = stashById.get(id);
  if (!stash || gadgetStashFound(state, id)) return;
  state.found.push(stashKey(id));
  state.inventory.push(gadgetItems[stash.kind].name);
  return stash.kind;
}
