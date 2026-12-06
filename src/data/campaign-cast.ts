import { actors } from "./world";
import type { Palette } from "../render/assets";

export const campaignCast: Record<string, Palette> = {
  ...Object.fromEntries(
    actors.map((actor) => [actor.name.split(" ")[0], actor]),
  ),
  Arai: { id: "arai", color: "#db9e7e", hair: "#653f58", shirt: "#d96a79" },
  Ethan: { id: "ethan", color: "#ecc09a", hair: "#725b51", shirt: "#a0a997" },
  Lina: { id: "lina", color: "#b98166", hair: "#372a4a", shirt: "#a66173" },
};
