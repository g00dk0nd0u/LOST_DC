import { items, knownItem } from "../data/items";
import type { State } from "./state";

export type ItemUse = "used" | "full" | "unusable";
export function useItem(state: State, name: string): ItemUse {
  const index = state.inventory.indexOf(name);
  if (index < 0 || !knownItem(name)) return "unusable";
  switch (items[name].kind) {
    case "meal":
      if (state.campaign.food >= 100 && state.stamina >= 100) return "full";
      state.campaign.food = Math.min(100, state.campaign.food + 24);
      state.stamina = Math.min(100, state.stamina + 12);
      break;
    case "drink":
      if (state.campaign.fatigue <= 0 && state.stamina >= 100) return "full";
      state.campaign.fatigue = Math.max(0, state.campaign.fatigue - 16);
      state.stamina = Math.min(100, state.stamina + 36);
      break;
    case "health":
      if (state.hp >= 100) return "full";
      state.hp = Math.min(100, state.hp + 28);
      break;
    case "cell":
      if (state.battery >= 100) return "full";
      state.battery = Math.min(100, state.battery + 45);
      break;
    default:
      return "unusable";
  }
  state.inventory.splice(index, 1);
  return "used";
}
export const isDogSnack = (name: string) => name === "Half a rice cracker" || name === "Mugi's biscuit";
