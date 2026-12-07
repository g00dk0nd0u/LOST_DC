import { travelerLines } from "../data/travelers";
import { interiors } from "../data/interiors";
import { SIM } from "./tuning";
import type { State } from "./state";

export function travelerAt(state: State) {
  if (state.stage!==4 || state.campaign.day<4) return undefined;
  const minute = Math.floor(SIM.startMinute+state.elapsed)%1440;
  const atStation = minute>=6*60 && minute<16*60;
  const room = interiors.find(item=>item.id===(atStation?'station':'inn'))!;
  return { room, x:room.origin+16, z:6.4, name:['Riku · passenger','リク・乗客'] as const,
    text:travelerLines[atStation?0:1] };
}
