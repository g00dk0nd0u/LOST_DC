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

type Section = {
  offset: number;
  lead: number;
  bass: number;
  answer: number;
  air?: boolean;
};
const opening: Section = { offset: 0, lead: 0, bass: 0, answer: 0 };
const movement: Section[] = [
  opening,
  { offset: 4, lead: 0, bass: -5, answer: 2 },
  { offset: 8, lead: 5, bass: -2, answer: -1 },
  { offset: 4, lead: 2, bass: 2, answer: 3, air: true },
  { offset: 0, lead: 12, bass: 0, answer: 0 },
  { offset: 8, lead: -3, bass: -5, answer: -2 },
  { offset: 4, lead: 2, bass: -2, answer: 1 },
  { offset: 12, lead: 0, bass: 0, answer: -3, air: true },
];
const danger = [
  opening,
  { offset: 4, lead: 0, bass: 0, answer: 1 },
  { offset: 8, lead: 3, bass: 2, answer: 0 },
  { offset: 0, lead: 0, bass: -2, answer: 2 },
  { offset: 8, lead: -2, bass: -3, answer: -1 },
  { offset: 12, lead: 0, bass: 0, answer: 0, air: true },
  { offset: 4, lead: 5, bass: -5, answer: 0 },
  { offset: 0, lead: 0, bass: -2, answer: 4 },
  { offset: 8, lead: 3, bass: 2, answer: 0 },
  { offset: 0, lead: 0, bass: 0, answer: 2 },
  { offset: 4, lead: -2, bass: -3, answer: 1 },
  { offset: 12, lead: 0, bass: 0, answer: -3, air: true },
];
export function sections(mood: Mood): readonly Section[] {
  return mood === "pursuit" || mood === "heat" ? danger : movement;
}
export function arrange(mood: Mood, step: number) {
  const phrase = score[mood];
  const cells = phrase.melody.length;
  const sectionsForMood = sections(mood);
  const section =
    sectionsForMood[Math.floor(step / cells) % sectionsForMood.length];
  const beat = step % cells;
  const source = phrase.melody[(beat + section.offset) % cells];
  const bass =
    phrase.bass[Math.floor(beat / 4) % phrase.bass.length] + section.bass;
  const tones: {
    note: number;
    delay: number;
    length: number;
    wave: "triangle" | "sine" | "square";
    gain: number;
  }[] = [];
  if (source && !(section.air && beat >= 14))
    tones.push({
      note: source + section.lead,
      delay: 0,
      length: 0.87,
      wave: "triangle",
      gain: 0.1,
    });
  if (beat % 4 === 0) {
    tones.push(
      { note: bass, delay: 0, length: 2.2, wave: "sine", gain: 0.17 },
      {
        note: bass + 12 + phrase.chord + section.answer,
        delay: 0.08,
        length: 2.8,
        wave: "triangle",
        gain: 0.042,
      },
    );
  } else if (beat % 4 === 2)
    tones.push({
      note: bass + 12,
      delay: 0,
      length: 0.7,
      wave: "sine",
      gain: 0.085,
    });
  if (section.air && beat % 4 === 3 && beat < 14)
    tones.push({
      note: bass + phrase.chord + 24,
      delay: 0.15,
      length: 1.3,
      wave: "sine",
      gain: 0.047,
    });
  if ("pulse" in phrase && beat % 2 === 1)
    tones.push({
      note: beat % 4 === 3 ? 39 : 34,
      delay: 0,
      length: 0.24,
      wave: "square",
      gain: 0.033,
    });
  return tones;
}
