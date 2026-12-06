// Original score. Cues share a rising fourth followed by a falling step.
const home = [57, 62, 60, 0, 65, 64, 60, 57, 55, 60, 58, 0, 62, 65, 64, 60];
const rain = [69, 0, 74, 72, 67, 0, 65, 0, 64, 69, 67, 0, 62, 0, 65, 64];
const chase = [45, 52, 50, 48, 45, 53, 50, 55, 47, 55, 53, 50, 47, 57, 53, 52];
const archive = [62, 67, 65, 0, 69, 70, 0, 65, 61, 66, 64, 0, 67, 69, 65, 0];
const ending = [60, 65, 64, 0, 67, 0, 69, 64, 62, 67, 65, 0, 72, 0, 67, 60];
type Phrase = {
  beat: number;
  melody: number[];
  bass: number[];
  chord: number;
  pulse?: boolean;
};
export const score = {
  title: { beat: 0.32, melody: home, bass: [45, 41, 43, 40], chord: 7 },
  rain: { beat: 0.39, melody: rain, bass: [45, 50, 41, 43], chord: 7 },
  explore: { beat: 0.29, melody: home, bass: [45, 46, 43, 41], chord: 7 },
  industrial: {
    beat: 0.28,
    melody: [52, 0, 57, 55, 0, 55, 52, 0, 50, 0, 55, 53, 57, 0, 53, 52],
    bass: [40, 41, 38, 40],
    chord: 7,
    pulse: true,
  },
  suspicion: {
    beat: 0.22,
    melody: [52, 0, 57, 0, 55, 0, 54, 0, 53, 0, 58, 0, 55, 0, 59, 0],
    bass: [40, 40, 41, 40],
    chord: 6,
    pulse: true,
  },
  pursuit: {
    beat: 0.16,
    melody: chase,
    bass: [45, 43, 47, 48],
    chord: 7,
    pulse: true,
  },
  heat: {
    beat: 0.13,
    melody: chase.map((n) => n + 12),
    bass: [41, 43, 47, 42],
    chord: 6,
    pulse: true,
  },
  rest: { beat: 0.43, melody: ending, bass: [48, 53, 50, 55], chord: 7 },
  lower: { beat: 0.43, melody: archive, bass: [38, 46, 37, 45], chord: 7 },
  ethan: {
    beat: 0.34,
    melody: archive.map((n) => (n ? n + 12 : n)),
    bass: [50, 46, 45, 43],
    chord: 5,
    pulse: true,
  },
  array: {
    beat: 0.46,
    melody: archive.map((n, i) => (i % 2 ? n : n && n - 12)),
    bass: [38, 39, 37, 46],
    chord: 5,
  },
  choice: { beat: 0.35, melody: ending, bass: [45, 48, 43, 41], chord: 7 },
  dawn: { beat: 0.42, melody: ending, bass: [48, 43, 53, 48], chord: 7 },
  close: {
    beat: 0.48,
    melody: ending.map((n) => (n ? n - 3 : n)),
    bass: [45, 38, 43, 45],
    chord: 5,
  },
} satisfies Record<string, Phrase>;
export type Mood = keyof typeof score;
