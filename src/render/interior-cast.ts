import { interiors, type Interior } from '../data/interiors';
import type { Palette } from './assets';

export const interiorCast: readonly Palette[] = interiors.map((room,index) => ({
  id: room.id,
  color: ['#e0af8f','#b9816f','#cf9a7a','#d8b39b'][index%4],
  hair: ['#4a3949','#735044','#79727b','#302b3a','#a46651'][index%5],
  shirt: ['#cf826b','#9db8ad','#cda77a','#7e97ad','#b77b86'][index%5],
}));
export const interiorPortrait = (room: Interior) => interiorCast[interiors.indexOf(room)];
