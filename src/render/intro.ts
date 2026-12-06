import { film } from "../data/opening";
import { mediaUrl } from "../data/score";
import type { Language } from "../i18n";
import type { Audio } from "../game/audio";

export const introPoster = () => mediaUrl("cinema/poster.png");

type Options = {
  language: () => Language;
  switchLanguage: () => void;
  updateLanguageButtons: () => void;
  audio: Audio;
  saveAudio: () => void;
  finish: () => void;
};
type Label = readonly [string, string];

export class Opening {
  readonly video: HTMLVideoElement;
  private caption: HTMLParagraphElement;
  private play: HTMLButtonElement;
  private skip: HTMLButtonElement;
  private sound: HTMLButtonElement;
  private progress: HTMLProgressElement;
  private frame = 0;
  private shot = -1;
  private closed = false;

  constructor(private root: HTMLElement, private options: Options) {
    root.innerHTML = `<div class="cinema-shell"><section class="cinema" role="dialog" aria-modal="true">
      <div class="film-frame"><video id="opening-film" muted playsinline preload="auto" poster="${introPoster()}"></video>
      <p class="film-caption" id="film-caption"></p></div>
      <progress max="74" value="0" class="film-progress"></progress>
      <div class="film-controls">
        <button id="film-play" class="primary"></button><button id="film-skip"></button>
        <button id="film-sound"></button><button id="film-language" class="language" aria-label="Language">EN / JP</button>
      </div></section></div>`;
    const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    this.video = find("video");
    this.caption = find("#film-caption");
    this.play = find("#film-play");
    this.skip = find("#film-skip");
    this.sound = find("#film-sound");
    this.progress = find("progress");
    this.video.preload = "auto";
    this.video.src = mediaUrl("cinema/opening.mp4");
    this.video.muted = true;
    this.video.onplay = this.video.onpause = () => {
      this.labels();
      this.render();
    };
    this.video.onseeked = this.render;
    this.video.onwaiting = () => options.audio.syncOpening(this.video.currentTime, false);
    this.video.onended = options.finish;
    this.video.onerror = () => {
      this.play.disabled = true;
      this.drawCaption(this.words(["Opening unavailable. Continue to the title.", "オープニングを再生できません。タイトルへ進んでください。"]));
    };
    this.play.onclick = () => {
      if (this.video.paused) this.start();
      else this.pause();
    };
    this.skip.onclick = options.finish;
    this.sound.onclick = () => {
      options.audio.toggle();
      options.saveAudio();
      this.labels();
      if (!options.audio.muted) void options.audio.unlock().then(() => options.audio.prepareOpening());
    };
    find("#film-language").onclick = () => {
      options.switchLanguage();
      this.shot = -1;
      this.labels();
      this.render();
    };
    this.labels();
    this.render();
    this.play.focus();
  }
  private words(pair: Label) {
    return pair[this.options.language() === "ja" ? 1 : 0];
  }
  private drawCaption(text: string) {
    this.caption.textContent = text;
    this.caption.hidden = text === "";
  }
  private labels() {
    const playing = !this.video.paused;
    this.play.textContent = this.words(playing ? ["Pause", "一時停止"] : ["Play", "再生"]);
    this.skip.textContent = this.words(["Skip to title", "タイトルへ"]);
    this.sound.textContent = this.words(this.options.audio.muted ? ["Sound off", "音声オフ"] : ["Sound on", "音声オン"]);
    this.root.querySelector(".cinema")?.setAttribute("aria-label", this.words(["Opening cinematic", "オープニング映像"]));
    this.progress.setAttribute("aria-label", this.words(["Opening playback", "再生位置"]));
    this.options.updateLanguageButtons();
  }
  private render = () => {
    if (this.closed) return;
    cancelAnimationFrame(this.frame);
    const time = this.video.currentTime;
    this.progress.value = time;
    let shot = film[0] as (typeof film)[number];
    for (const cue of film) {
      if (cue[1] > time) break;
      shot = cue;
    }
    if (shot[0] !== this.shot && !this.video.error) {
      this.shot = shot[0];
      this.drawCaption(this.words([shot[2], shot[3]]));
    }
    this.options.audio.syncOpening(time, !this.video.paused && this.video.readyState >= 3);
    if (!this.video.paused) this.frame = requestAnimationFrame(this.render);
  };
  start() {
    void this.options.audio.unlock().then(() => this.options.audio.prepareOpening());
    void this.video.play().catch(() => this.render());
  }
  pause() {
    this.video.pause();
    this.options.audio.syncOpening(this.video.currentTime, false);
  }
  dispose() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.pause();
    this.video.removeAttribute("src");
    this.video.load();
  }
}
