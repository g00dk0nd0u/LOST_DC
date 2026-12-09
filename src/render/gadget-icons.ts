import type { GadgetKind } from "../data/gadget-stashes";

// Original pixel icons, shared by the quick slot, pack and placed props.
const art: Record<GadgetKind, string[]> = {
  banana: [".......1", "......12", ".....123", "....1223", ".11.223.", "122223..", ".3323...", "..11...."],
  flash:  ["..1111..", ".122221.", ".123321.", ".122221.", "..1111..", "..1441..", ".144441.", ".111111."],
  radio:  ["......1.", ".....1..", ".111111.", "12442221", "12443221", "12332331", "12222221", ".111111."],
};
const colors: Record<GadgetKind, string[]> = {
  banana: ["", "#4e3334", "#ffe17d", "#bc743c"],
  flash: ["", "#26344a", "#81d4d4", "#f6f5ca", "#52718e"],
  radio: ["", "#272137", "#88a295", "#f7b978", "#435062"],
};
const icons = new Map<GadgetKind, string>();
export function gadgetIcon(kind: GadgetKind): string {
  const cached = icons.get(kind);
  if (cached) return cached;
  const pixels = art[kind].flatMap((row, y) => [...row].map((key, x) => key === "." ? "" :
    `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[kind][Number(key)]}"/>`)).join("");
  const icon = `<svg aria-hidden="true" viewBox="0 0 8 8" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${pixels}</svg>`;
  icons.set(kind, icon);
  return icon;
}
