import { effects } from "../data/effects";
import { mediaUrl, sharesTempo, type Track } from "../data/score";

type Voice = { source: AudioBufferSourceNode; gain: GainNode };
type Music = Voice & { track: Track; started: number; offset: number };

export class Audio {
  private context?: AudioContext;
  private master?: GainNode;
  private music?: GainNode;
  private effects?: GainNode;
  private current?: Music;
  private requested?: Track;
  private loadingTrack?: Track;
  private revision = 0;
  private positions = new Map<Track, number>();
  private cached = new Map<string, AudioBuffer>();
  private pending = new Map<string, Promise<AudioBuffer | undefined>>();
  private layers = new Map<string, Voice>();
  private levels = new Map<string, number>();
  private opening?: { anchor: number; voices: Voice[] };
  private primed = false;
  private failedAt = new Map<string, number>();
  private effectsBuffer?: AudioBuffer;
  muted = true;
  volume = 0.48;
  bgm = 0.8;
  sfx = 0.8;

  get outputGain() {
    return this.master?.gain.value;
  }
  get running() {
    return this.context?.state === "running";
  }
  get openingPlaying() {
    return Boolean(this.opening);
  }
  get playing() {
    return this.current?.track;
  }

  async unlock() {
    if (this.muted) return;
    try {
      if (!this.context) {
        try {
          this.context = new AudioContext({ sampleRate: 32000 });
        } catch {
          this.context = new AudioContext();
        }
        this.master = this.context.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.context.destination);
        this.music = this.context.createGain();
        this.effects = this.context.createGain();
        this.music.connect(this.master);
        this.effects.connect(this.master);
        this.setChannels(this.bgm, this.sfx);
      }
      this.setLevel(this.volume);
      if (!this.running) await this.context.resume();
      if (!this.effectsBuffer)
        void this.buffer("effects").then((sample) => {
          this.effectsBuffer = sample;
        });
    } catch {
      // The cinematic and gameplay remain available silently.
    }
  }

  setLevel(value: number) {
    this.volume = value;
    this.level(this.master, this.muted ? 0 : value, 0.04);
  }
  setChannels(bgm: number, sfx: number) {
    this.bgm = bgm;
    this.sfx = sfx;
    this.level(this.music, bgm, 0.035);
    this.level(this.effects, sfx, 0.035);
  }
  toggle() {
    this.muted = !this.muted;
    if (this.muted) {
      this.setLevel(this.volume);
      this.pauseNow();
    } else {
      void this.unlock();
    }
  }
  private level(node: GainNode | undefined, target: number, seconds: number) {
    if (this.context && node)
      node.gain.setTargetAtTime(target, this.context.currentTime, seconds);
  }

  private buffer(id: string): Promise<AudioBuffer | undefined> {
    const cached = this.cached.get(id);
    if (cached) {
      this.cached.delete(id);
      this.cached.set(id, cached);
      return Promise.resolve(cached);
    }
    const existing = this.pending.get(id);
    if (existing) return existing;
    const context = this.context;
    const failed = this.failedAt.get(id);
    if (!context || (failed !== undefined && performance.now() - failed < 5000))
      return Promise.resolve(undefined);
    const loading = fetch(mediaUrl("audio/" + id + ".m4a"))
      .then((result) => {
        if (!result.ok) throw new Error("Audio file unavailable");
        return result.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes))
      .then((buffer) => {
        this.cached.set(id, buffer);
        if (id.startsWith("music/")) {
          const older = [...this.cached.keys()].filter((key) => key.startsWith("music/"));
          while (older.length > 3) this.cached.delete(older.shift()!);
        }
        return buffer;
      })
      .catch(() => {
        this.failedAt.set(id, performance.now());
        return undefined;
      })
      .finally(() => this.pending.delete(id));
    this.pending.set(id, loading);
    return loading;
  }

  private voice(sample: AudioBuffer, bus: GainNode, amount: number, loop: boolean, offset = 0) {
    const context = this.context!;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = amount;
    source.buffer = sample;
    source.loop = loop;
    source.connect(gain).connect(bus);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    return { source, gain, offset: Math.max(0, offset % sample.duration) };
  }
  private fade(voice: Voice, time: number) {
    this.level(voice.gain, 0, time);
    voice.source.stop(this.context!.currentTime + time * 5);
  }

  effect(name: keyof typeof effects, pitch = 1, level = 1) {
    if (this.muted || !this.running || !this.effects || !this.effectsBuffer) return;
    const [offset, duration] = effects[name];
    // Keep frequent player footsteps behind alerts and the soundscape.
    const gain = name === "walk" ? .22 : name === "run" ? .30 :
      name === "wet-step" ? .20 : .65;
    const voice = this.voice(this.effectsBuffer, this.effects, gain * level, false);
    voice.source.playbackRate.value = pitch;
    voice.source.start(0, offset, duration);
  }
  openingCue(kind: "wind-up" | "tag-pulse" | "rack-powered") {
    if (!this.context || !this.effects || this.muted || !this.running) return;
    const notes = kind === "wind-up" ? [155,118] :
      kind === "tag-pulse" ? [540,270] : [294,392,587];
    for (const [index, pitch] of notes.entries()) {
      const start = this.context.currentTime + index * .095;
      const oscillator = this.context.createOscillator();
      const envelope = this.context.createGain();
      oscillator.type = kind === "wind-up" ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(pitch,start);
      oscillator.frequency.exponentialRampToValueAtTime(pitch*(kind === "rack-powered" ? 1.01 : .82),start+.13);
      envelope.gain.setValueAtTime(.001,start);
      envelope.gain.exponentialRampToValueAtTime(.046,start+.018);
      envelope.gain.exponentialRampToValueAtTime(.001,start+.15);
      oscillator.connect(envelope).connect(this.effects);
      oscillator.start(start);
      oscillator.stop(start+.16);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    }
  }

  signal(step: number, array: boolean) {
    this.effect(array ? "pulse" : "handheld", 1 + (step - 1) * .085);
  }

  private position(track: Music) {
    return track.offset + this.context!.currentTime - track.started;
  }
  private park(fade: number) {
    const previous = this.current;
    if (!previous) return;
    this.positions.set(previous.track, this.position(previous));
    this.current = undefined;
    this.fade(previous, fade);
  }

  private choose(track: Track) {
    this.requested = track;
    if (this.current?.track === track) {
      if (this.loadingTrack) {
        this.revision++;
        this.loadingTrack = undefined;
      }
      return;
    }
    if (this.loadingTrack === track) return;
    const revision = ++this.revision;
    this.loadingTrack = track;
    void this.buffer("music/" + track).then((sample) => {
      if (this.revision !== revision) return;
      this.loadingTrack = undefined;
      if (!sample || !this.context || !this.music || this.muted || this.requested !== track) return;
      const previous = this.current;
      const compatible = previous && sharesTempo(previous.track, track);
      const offset = compatible ? this.position(previous) : (this.positions.get(track) ?? 0);
      const voice = this.voice(sample, this.music, 0, true, offset);
      const start = this.context.currentTime;
      this.park(compatible ? .07 : .18);
      voice.source.start(start, voice.offset);
      this.level(voice.gain, .92, compatible ? .075 : .23);
      this.current = { ...voice, track, started: start };
    });
  }

  private ambient(name: string, volume: number) {
    const current = this.layers.get(name);
    if (this.levels.get(name) === volume && (current || !volume)) return;
    this.levels.set(name, volume);
    if (current) {
      if (volume) this.level(current.gain, volume, .3);
      else {
        this.layers.delete(name);
        this.fade(current, .13);
      }
      return;
    }
    const failed = this.failedAt.get(name);
    if (!volume || this.pending.has(name) ||
        (failed !== undefined && performance.now() - failed < 5000)) return;
    void this.buffer(name).then((sample) => {
      const desired = this.levels.get(name);
      if (!sample || !desired || !this.effects || this.layers.has(name)) return;
      const next = this.voice(sample, this.effects, 0, true);
      next.source.start();
      this.layers.set(name, next);
      this.level(next.gain, desired, .3);
    });
  }

  update(track: Track, paused: boolean, weather: "field" | "roof" | false, plant: number) {
    if (paused || this.muted || !this.running) {
      if (this.requested) this.pauseNow();
      return;
    }
    this.choose(track);
    if (!this.primed && (track === "corridors" || track === "watching" || track === "run")) {
      this.primed = true;
      if (track !== "corridors") void this.buffer("music/corridors");
      if (track !== "watching") void this.buffer("music/watching");
      if (track !== "run") void this.buffer("music/run");
    }
    this.ambient("rain-field", weather === "field" ? .54 : 0);
    this.ambient("rain-roof", weather === "roof" ? .21 : 0);
    this.ambient("machine", plant * 2.4);
  }

  pauseNow() {
    if (!this.context) return;
    this.requested = this.loadingTrack = undefined;
    this.revision++;
    this.park(.065);
    for (const [name, layer] of this.layers) {
      this.levels.set(name, 0);
      this.fade(layer, .07);
    }
    this.layers.clear();
    this.levels.clear();
    this.stopOpening();
  }

  cueMenuAt(offset: number) {
    this.positions.set("title", offset);
  }

  async prepareOpening() {
    if (!this.muted && this.running)
      await Promise.all([this.buffer("opening-music"), this.buffer("opening-effects")]);
  }

  syncOpening(time: number, playing: boolean) {
    if (!playing || this.muted || !this.running || !this.context || !this.effects || !this.music) {
      this.stopOpening();
      return;
    }
    const anchor = this.context.currentTime - time;
    if (this.opening && Math.abs(anchor - this.opening.anchor) < .27) return;
    const score = this.cached.get("opening-music");
    const sound = this.cached.get("opening-effects");
    if (!score || !sound || time >= score.duration - .01) return;
    this.stopOpening();
    const music = this.voice(score, this.music, .96, false, time);
    const effects = this.voice(sound, this.effects, .88, false, time);
    music.source.start(0, music.offset);
    effects.source.start(0, effects.offset);
    this.opening = { anchor, voices: [music, effects] };
  }

  stopOpening() {
    if (!this.opening) return;
    for (const stem of this.opening.voices) this.fade(stem, .025);
    this.opening = undefined;
  }
}
