/** Offline stereo masters from scripts/music/compositions.py. */
export const soundtrack = {
  title: "Seven Days in Kyushu",
  rain: "Rain Over the Valley",
  shift: "Another Ordinary Shift",
  blackout: "The Blackout",
  corridors: "Empty Corridors",
  watching: "Someone Is Watching",
  run: "RUN!",
  light: "A Little Light",
  people: "The People Outside",
  arcade: "Lanterns Before Dawn",
  waiting: "The Last Seat Is Yours",
  workroom: "A Mark in the Margin",
  beneath: "Beneath the Building",
  ethan: "Ethan",
  word: "The First Word",
  array: "The Array",
  morning: "Until Morning",
  intelligence: "What Is Intelligence?",
  credits: "Credits",
} as const;

export type Track = keyof typeof soundtrack;
const pursuitSuite = new Set<Track>(["corridors", "watching", "run"]);

export function sharesTempo(from: Track, to: Track) {
  return pursuitSuite.has(from) && pursuitSuite.has(to);
}

export const mediaUrl = (path: string) =>
  new URL(import.meta.env.BASE_URL + path, document.baseURI).href;
