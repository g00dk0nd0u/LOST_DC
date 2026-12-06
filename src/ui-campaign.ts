import {
  chapters,
  endings,
  type Ending,
  type Line,
  type Task,
} from "./data/campaign";
import { chooseEnding, options, takeChoice } from "./game/campaign";
import type { State } from "./game/state";
import { campaignCast } from "./data/campaign-cast";
import { portrait } from "./render/assets";
import type { Language } from "./i18n";

type Present = {
  state: State;
  lang: Language;
  root: HTMLElement;
  panel: (title: string, kicker: string, body: string) => void;
  persist: () => void;
  close: () => void;
  cue: () => void;
};
export const words = (text: Line, lang: Language) =>
  text[lang === "ja" ? 1 : 0];

export function presentTask(ui: Present, task: Task) {
  const { state, lang, panel, persist, root, close, cue } = ui;
  const w = (text: Line) => words(text, lang);
  const chapter = w(chapters[state.campaign.day].title);
  const art = campaignCast[task.speaker];
  const picture = art ? `<img src="${portrait(art)}" alt="">` : "";
  const scene = (narration: Line) =>
    `<div class="campaign-scene">${picture}<p class="lead">${w(narration)}</p></div>`;
  const buttons = (items: readonly { text: Line }[]) =>
    items
      .map(({ text }, i) => `<button data-reply="${i}">${w(text)}</button>`)
      .join("");
  const picks = task.choices.length ? [] : options(state);
  panel(
    task.speaker,
    chapter,
    `${scene(task.scene)}<div class="menu-stack">${buttons(task.choices.length ? task.choices : picks.map((k) => ({ text: endings[k].choice })))}</div>`,
  );
  root.querySelectorAll<HTMLButtonElement>("[data-reply]").forEach((button) => {
    button.onclick = () => {
      const index = Number(button.dataset.reply);
      if (picks.length) {
        if (!chooseEnding(state, picks[index])) return;
        cue();
        persist();
        close();
        return;
      }
      const result = takeChoice(state, index);
      if (!result) return;
      cue();
      persist();
      panel(
        task.speaker,
        chapter,
        `${scene(result.reply)}<button id="campaign-continue" class="primary">${lang === "ja" ? "探索に戻る" : "Back to the facility"}</button>`,
      );
      root.querySelector<HTMLButtonElement>("#campaign-continue")!.onclick =
        close;
    };
  });
}

export function presentEnding(ui: Present, ending: Ending) {
  const { lang, panel, root, close } = ui;
  const w = (text: Line) => words(text, lang);
  const result = endings[ending];
  panel(
    w(result.title),
    lang === "ja" ? "終幕" : "EPILOGUE",
    `<p class="lead">${w(result.scene)}</p>
    <p class="muted">${lang === "ja" ? "企画・シナリオ・ビジュアル・音楽　LOST_DC" : "Story, artwork and music by the LOST_DC project"}</p>
    <button id="campaign-continue" class="primary">${lang === "ja" ? "もう少しここにいる" : "Stay a little longer"}</button>`,
  );
  root.querySelector<HTMLButtonElement>("#campaign-continue")!.onclick = close;
}
