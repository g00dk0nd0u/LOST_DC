import { describe, expect, it } from "vitest";
import { gadgetItems, gadgetKindForItem, gadgetStashFound, gadgetStashes, searchGadgetStash } from "../src/data/gadget-stashes";
import { blocked, props, roomAt } from "../src/data/world";
import { pathfind } from "../src/game/navigation";
import { decode, fresh } from "../src/game/state";

describe("searchable gadget stashes", () => {
  it("keeps stable names, unique stash IDs and distinct icons", () => {
    expect(Object.keys(gadgetItems).map(kind => gadgetItems[kind as keyof typeof gadgetItems].name))
      .toEqual(["Banana peel", "Flash beacon", "Pocket radio"]);
    expect(new Set(Object.values(gadgetItems).map(item => item.icon)).size).toBe(3);
    expect(new Set(gadgetStashes.map(stash => stash.id)).size).toBe(gadgetStashes.length);
    expect(new Set(gadgetStashes.map(stash => stash.kind)).size).toBe(3);
    expect(gadgetKindForItem("Handheld radio")).toBeUndefined();
    expect(gadgetKindForItem("Pocket radio")).toBe("radio");
  });

  for (const stash of gadgetStashes)
    it(`places ${stash.id} at a walkable point next to matching furniture`, () => {
      expect(roomAt(stash.x, stash.z)?.id).toBe(stash.room);
      expect(blocked(stash.x, stash.z)).toBe(false);
      expect(pathfind([5, 7], [stash.x, stash.z]).at(-1)).toEqual([stash.x, stash.z]);
      expect(props.some(p => p.kind === stash.furnitureKind &&
        Math.hypot(
          Math.max(p.x - stash.x, 0, stash.x - p.x - p.w),
          Math.max(p.z - stash.z, 0, stash.z - p.z - p.d),
        ) <= 1)).toBe(true);
    });

  it("persists each stash through reload, even after its item is used", () => {
    const state = fresh("survival");
    for (const stash of gadgetStashes) {
      expect(gadgetStashFound(state, stash.id)).toBe(false);
      expect(searchGadgetStash(state, stash.id)).toBe(stash.kind);
      expect(searchGadgetStash(state, stash.id)).toBeUndefined();
      expect(state.found).toContain(`gadget-stash:${stash.id}`);
    }
    expect(searchGadgetStash(state, "imaginary-stash")).toBeUndefined();
    expect(state.inventory.filter(gadgetKindForItem)).toHaveLength(gadgetStashes.length);
    const restored = decode(JSON.stringify(state))!;
    expect(restored.inventory).toEqual(state.inventory);
    restored.inventory = restored.inventory.filter(item => !gadgetKindForItem(item));
    for (const stash of gadgetStashes) {
      expect(gadgetStashFound(restored, stash.id)).toBe(true);
      expect(searchGadgetStash(restored, stash.id)).toBeUndefined();
    }
    expect(restored.inventory).toEqual(fresh().inventory);
  });
});
