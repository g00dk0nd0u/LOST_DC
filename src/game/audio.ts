import type { Cue } from "./chase";

import { arrange, score, type Mood } from "../data/score";

const effects: Record<
  Cue,
  { notes: number[]; length: number; wave: OscillatorType; level: number }
> = {
  "wet-step": { notes: [54, 47], length: 0.039, wave: "sine", level: 0.14 },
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
  private music?: GainNode;
  private effects?: GainNode;
  private ambience?: GainNode;
  private plant?: GainNode;
  private plantLevel = 0;
  private readonly voices = new Map<OscillatorNode, GainNode>();
  private ambientKind = "";
  bgm = 0.8;
  sfx = 0.8;
  private nextBeat = 0;
  private paused = true;
  private requestedMood: Mood = "explore";
  private beat = 0;
  private mood: Mood = "explore";
  muted = true;
  volume = 0.48;

  get outputGain() {
    return this.mix?.gain.value;
  }

  get running() {
    return this.context?.state === "running";
  }

  async unlock() {
    if (this.muted) return;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.mix = this.context.createGain();
        this.mix.connect(this.context.destination);
        this.music = this.context.createGain();
        this.effects = this.context.createGain();
        this.music.connect(this.mix);
        this.effects.connect(this.mix);
        this.setChannels(this.bgm, this.sfx);
        this.ambience = this.context.createGain();
        this.ambience.gain.value = 0;
        this.ambience.connect(this.effects);
        const noise = this.context.createBuffer(
          1,
          this.context.sampleRate * 2,
          this.context.sampleRate,
        );
        const samples = noise.getChannelData(0);
        let random = 41;
        for (let i = 0; i < samples.length; i++) {
          random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
          samples[i] = random / 2147483648 - 1;
        }
        const rain = this.context.createBufferSource();
        rain.buffer = noise;
        rain.loop = true;
        const filter = this.context.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 610;
        filter.Q.value = 0.5;
        rain.connect(filter).connect(this.ambience);
        rain.start();
        this.plant = this.context.createGain();
        this.plant.gain.value = 0;
        this.plant.connect(this.effects);
        for (const hz of [47, 71]) {
          const fan = this.context.createOscillator();
          fan.type = "sine";
          fan.frequency.value = hz;
          fan.connect(this.plant);
          fan.start();
        }
        window.setInterval(() => this.schedule(), 35);
      }
      this.setLevel(this.volume);
      if (!this.running) await this.context.resume();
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
  setChannels(bgm: number, sfx: number) {
    this.bgm = bgm;
    this.sfx = sfx;
    if (this.context && this.music && this.effects) {
      this.music.gain.setTargetAtTime(bgm, this.context.currentTime, 0.035);
      this.effects.gain.setTargetAtTime(sfx, this.context.currentTime, 0.035);
    }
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
    music = false,
  ) {
    const channel = music ? this.music : this.effects;
    if (!note || !this.context || !channel) return;
    const osc = this.context.createOscillator(),
      gain = this.context.createGain();
    osc.type = wave;
    osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    gain.gain.setValueAtTime(0.001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.013);
    gain.gain.exponentialRampToValueAtTime(0.001, when + length);
    osc.connect(gain).connect(channel);
    osc.start(when);
    osc.stop(when + length + 0.012);
    if (music) {
      this.voices.set(osc, gain);
      osc.onended = () => this.voices.delete(osc);
    }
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
  signal(step: number, array: boolean) {
    if (this.muted || this.context?.state !== "running") return;
    const now = this.context.currentTime;
    const notes = array ? [43 + step * 2, 60 - step * 3] : [76, 79 + step * 2];
    notes.forEach((note, i) =>
      this.tone(
        note,
        now + i * 0.14,
        array ? 0.33 : 0.16,
        array ? "sine" : "triangle",
        0.15,
      ),
    );
  }
  pauseNow() {
    const now = this.context?.currentTime;
    if (now === undefined) return;
    this.paused = true;
    this.ambientKind = "";
    this.plantLevel = 0;
    this.ambience?.gain.setTargetAtTime(0, now, 0.055);
    this.plant?.gain.setTargetAtTime(0, now, 0.055);
    this.releasePhrase(now);
  }
  private releasePhrase(now: number) {
    for (const [voice, volume] of this.voices) {
      volume.gain.cancelScheduledValues(now);
      volume.gain.setTargetAtTime(0, now, 0.025);
      voice.stop(now + 0.12);
    }
    this.voices.clear();
  }
  update(mood: Mood, paused: boolean, rain: boolean, plant: number) {
    if (this.muted || this.context?.state !== "running") return;
    const now = this.context.currentTime;
    const weather = rain && !paused ? "rain" : "";
    if (this.ambientKind !== weather && this.ambience) {
      this.ambientKind = weather;
      this.ambience.gain.setTargetAtTime(weather ? 0.15 : 0, now, 0.3);
    }
    const nextPlant = paused ? 0 : plant;
    if (this.plant && this.plantLevel !== nextPlant) {
      this.plantLevel = nextPlant;
      this.plant.gain.setTargetAtTime(nextPlant, now, 0.28);
    }
    if (paused && !this.paused) this.releasePhrase(now);
    this.paused = paused;
    this.requestedMood = mood;
  }
  private schedule() {
    if (this.muted || this.context?.state !== "running") return;
    const now = this.context.currentTime;
    if (this.paused || document.hidden) {
      this.nextBeat = now + 0.08;
      return;
    }
    if (this.mood !== this.requestedMood) {
      this.releasePhrase(now);
      this.mood = this.requestedMood;
      this.nextBeat = Math.max(now, Math.min(this.nextBeat, now + 0.065));
      this.beat = 0;
    }
    const interval = score[this.mood].beat;
    if (this.nextBeat < now - interval * 2) this.nextBeat = now;
    while (this.nextBeat < now + 0.12) {
      const time = Math.max(now, this.nextBeat);
      for (const note of arrange(this.mood, this.beat))
        this.tone(
          note.note,
          time + note.delay * interval,
          note.length * interval,
          note.wave,
          note.gain,
          true,
        );
      this.nextBeat = time + interval;
      this.beat++;
    }
  }
}
