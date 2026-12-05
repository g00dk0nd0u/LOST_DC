import type { Cue } from "./chase";

export type Mood = "explore" | "suspicion" | "pursuit" | "rest";
const motifs: Record<Mood, number[]> = {
  explore: [57, 0, 64, 67, 62, 0, 64, 0, 55, 0, 62, 64, 60, 0, 57, 0],
  suspicion: [52, 0, 53, 0, 52, 0, 55, 0],
  pursuit: [52, 64, 52, 67, 53, 65, 53, 68, 55, 67, 55, 70, 53, 65, 50, 62],
  rest: [60, 64, 67, 72, 0, 69, 67, 0, 62, 65, 69, 74, 0, 72, 67, 0],
};
const effects: Record<
  Cue,
  { notes: number[]; length: number; wave: OscillatorType; level: number }
> = {
  walk: { notes: [42], length: 0.045, wave: "triangle", level: 0.17 },
  run: { notes: [36, 40], length: 0.045, wave: "triangle", level: 0.22 },
  door: { notes: [47, 40, 35], length: 0.07, wave: "triangle", level: 0.31 },
  link: {
    notes: [62, 65, 69, 74],
    length: 0.13,
    wave: "triangle",
    level: 0.34,
  },
  notice: { notes: [75, 72], length: 0.09, wave: "triangle", level: 0.28 },
  discover: {
    notes: [59, 65, 73, 82],
    length: 0.075,
    wave: "square",
    level: 0.19,
  },
  bark: {
    notes: [45, 56, 39, 0, 43, 54, 37],
    length: 0.043,
    wave: "sawtooth",
    level: 0.2,
  },
  escape: {
    notes: [67, 72, 76, 74, 79],
    length: 0.12,
    wave: "triangle",
    level: 0.32,
  },
  lost: { notes: [69, 64], length: 0.11, wave: "triangle", level: 0.18 },
  tag: { notes: [54, 47, 39], length: 0.09, wave: "triangle", level: 0.34 },
  item: { notes: [67, 72, 79], length: 0.085, wave: "triangle", level: 0.32 },
  dialogue: { notes: [72], length: 0.047, wave: "triangle", level: 0.2 },
  recover: {
    notes: [60, 64, 69, 72, 76],
    length: 0.17,
    wave: "sine",
    level: 0.45,
  },
};

export class Audio {
  private context?: AudioContext;
  private mix?: GainNode;
  private nextBeat = 0;
  private beat = 0;
  private mood: Mood = "explore";
  muted = true;
  volume = 0.48;

  get running() {
    return this.context?.state === "running";
  }

  async unlock() {
    if (this.muted || this.running) return;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.mix = this.context.createGain();
        this.mix.connect(this.context.destination);
      }
      this.setLevel(this.volume);
      await this.context.resume();
    } catch {
      /* The visual warning also works with audio disabled. */
    }
  }
  setLevel(value: number) {
    this.volume = value;
    if (this.context && this.mix)
      this.mix.gain.setTargetAtTime(
        this.muted ? 0 : value,
        this.context.currentTime,
        0.04,
      );
  }
  toggle() {
    this.muted = !this.muted;
    if (this.muted) this.setLevel(this.volume);
    else void this.unlock();
  }
  private tone(
    note: number,
    when: number,
    length: number,
    wave: OscillatorType,
    level: number,
  ) {
    if (!note || !this.context || !this.mix) return;
    const osc = this.context.createOscillator(),
      gain = this.context.createGain();
    osc.type = wave;
    osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    gain.gain.setValueAtTime(0.001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.013);
    gain.gain.exponentialRampToValueAtTime(0.001, when + length);
    osc.connect(gain).connect(this.mix);
    osc.start(when);
    osc.stop(when + length + 0.012);
  }
  effect(cue: Cue) {
    if (this.muted || this.context?.state !== "running") return;
    const audio = effects[cue],
      now = this.context.currentTime;
    audio.notes.forEach((n, i) =>
      this.tone(
        n,
        now + i * audio.length,
        audio.length,
        audio.wave,
        audio.level,
      ),
    );
  }
  update(mood: Mood, paused: boolean) {
    if (this.muted || this.context?.state !== "running") return;
    const now = this.context.currentTime;
    if (paused) {
      this.nextBeat = now + 0.08;
      return;
    }
    if (this.mood !== mood) {
      this.mood = mood;
      this.nextBeat = now;
      this.beat = 0;
    }
    if (now + 0.04 < this.nextBeat) return;
    const pattern = motifs[mood];
    const length = {
      explore: 0.36,
      suspicion: 0.26,
      pursuit: 0.15,
      rest: 0.46,
    }[mood];
    const next = Math.max(now, this.nextBeat),
      note = pattern[this.beat % pattern.length];
    this.tone(
      note,
      next,
      length * 0.87,
      mood === "pursuit" ? "square" : "triangle",
      mood === "pursuit" ? 0.065 : 0.1,
    );
    if (this.beat % 4 === 0)
      this.tone(note - 12, next, length * 1.5, "sine", 0.12);
    this.nextBeat = next + length;
    this.beat++;
  }
}
