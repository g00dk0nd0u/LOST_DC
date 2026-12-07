import { adventureScenes, type AdventureScene } from '../data/adventures';
import { mark } from './campaign';
import type { State } from './state';

export function adventureFor(state: State, room: string): AdventureScene | undefined {
  if (state.campaign.finished) return;
  const {day,flags}=state.campaign;
  return adventureScenes.find(scene => scene.room===room && day>=scene.day &&
    !flags.includes('adventure-'+scene.id) && (!scene.requiresParty || state.party.includes(scene.requiresParty)) && (!scene.requires || flags.includes('adventure-'+scene.requires)));
}
export function resolveAdventure(state: State, scene: AdventureScene, choiceIndex: number, cards?: readonly number[]) {
  if (adventureFor(state,scene.room)!==scene) return false;
  if (scene.puzzle && (!cards || !scene.puzzle.solution.every((value,index)=>value===cards[index]))) return false;
  const choice=scene.choices[choiceIndex];
  if (!choice) return false;
  mark(state.campaign,'adventure-'+scene.id);
  mark(state.campaign,choice.flag);
  if (choice.reward) state.inventory.push(choice.reward);
  state.history.push(choice.text[0],choice.response[0]);
  return true;
}
