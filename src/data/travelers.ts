import type { Copy } from './region';
import { interiors } from './interiors';
import { SIM } from '../game/tuning';
import type { State } from '../game/state';

export const travelerArt = { id:'riku',color:'#d6a989',hair:'#66504d',shirt:'#8ca7a0' };
const words: readonly Copy[] = [
  ['Riku checks the paper board. “Koji found my suitcase. He also found two umbrellas that belong to neither of us.”', 'リクが紙の掲示板を確かめる。「コウジさんが僕のスーツケースを見つけた。どちらのものでもない傘も二本見つけた」'],
  ['Riku hangs his coat by the inn door. “Fumi says the kettle will outlive the station timetable.”', 'リクが宿の入り口に上着を掛ける。「フミさんは、やかんの方が駅の時刻表より長生きするって」'],
];
export function travelerAt(state: State) {
  if (state.stage!==4 || state.campaign.day<4) return undefined;
  const minute = Math.floor(SIM.startMinute+state.elapsed)%1440;
  const atStation = minute>=6*60 && minute<16*60;
  const room = interiors.find(item=>item.id===(atStation?'station':'inn'))!;
  return { room, x:room.origin+16, z:6.4, name:['Riku · passenger','リク・乗客'] as const,
    text:words[atStation?0:1] };
}
