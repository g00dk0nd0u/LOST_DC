export const SIM = {
  step: 1 / 30,
  gameMinutesPerSecond: 3,
  startMinute: 19 * 60 + 14,
  generatorMinutes: 72 * 60,
  walk: 2.9,
  run: 4.8,
  doorSeconds: 7,
  rechargeMinutes: 12,
  retryMinutes: 25,
  attemptShield: 5,
  sprintRestart: 24,
  distractionSeconds: 12,
  relay: { x: 32.4, z: 2.9 },
  charger: { x: 3.55, z: 15.2 },
} as const;

export const difficulty = {
  story: {
    hp: 82,
    battery: 100,
    drain: 1.35,
    runDrain: 18,
    recover: 18,
    pursuit: 0.92,
    notice: 0.76,
    damage: 20,
    search: 3.2,
    heat: 0.29,
  },
  survival: {
    hp: 68,
    battery: 74,
    drain: 2.1,
    runDrain: 23,
    recover: 14,
    pursuit: 1.06,
    notice: 1.15,
    damage: 34,
    search: 4.6,
    heat: 0.43,
  },
} as const;
export type Difficulty = keyof typeof difficulty;
