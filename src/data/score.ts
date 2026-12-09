/** Offline stereo masters from scripts/music/compositions.py and room_score.py. */
export const soundtrack = {
  title: "Seven Days in Kyushu (Night Shift)",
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
  "room-reception": "Paper Crane on Duty",
  "room-lounge": "Kettle, Eventually",
  "room-crew": "Yesterday’s Coffee",
  "room-noc": "One Green Light",
  "room-mmr": "Without an Answer",
  "room-power": "Current Beneath the Floor",
  "room-hall": "The Quiet Rack",
  "room-hall-b": "The Quiet Rack (Service Rounds)",
  "room-hall-c": "The Quiet Rack (Cooling Air)",
  "room-freight": "Yesterday’s Coffee (Delivery Shift)",
} as const;

export type Track = keyof typeof soundtrack;
// Distinguish the opening rooms individually, then share arrangements among
// adjacent rooms with the same purpose. Undefined allows exterior/region cues.
const roomTracks: Readonly<Record<string, Track>> = {
  reception: "room-reception",
  lounge: "room-lounge",
  crew: "room-crew",
  noc: "room-noc",
  mmr: "room-mmr",
  electrical: "room-power",
  generator: "room-power",
  battery: "room-power",
  gis: "room-power",
  mechanical: "room-power",
  fiber: "room-noc",
  receiving: "workroom",
  unpack: "room-crew",
  staging: "workroom",
  freight: "room-freight",
  workshop: "workroom",
  client: "room-reception",
  training: "room-lounge",
};

export function roomMusic(roomId: string | undefined): Track | undefined {
  if (!roomId) return undefined;
  if (roomId === "hall-b" || roomId === "hall-c") return `room-${roomId}`;
  if (/^hall(?:-[b-d])?$/.test(roomId)) return "room-hall";
  if (/^[EUM]-[A-D]$/.test(roomId)) return "room-power";
  return roomTracks[roomId];
}

const pursuitSuite = new Set<Track>(["corridors", "watching", "run"]);

export function sharesTempo(from: Track, to: Track) {
  return pursuitSuite.has(from) && pursuitSuite.has(to);
}

export const mediaUrl = (path: string) =>
  new URL(import.meta.env.BASE_URL + path, document.baseURI).href;
