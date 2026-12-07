import { valleyEpilogue, valleyReactions } from "./data/region-dialogue";
import { facility } from "./game/facility";
import {
  chapters,
  endings,
  taskWithPower,
  type Ending,
  type Line,
  type Task,
} from "./data/campaign";
import { chooseEnding, options, takeChoice } from "./game/campaign";
import type { State } from "./game/state";
import { campaignCast } from "./data/campaign-cast";
import { canvas, portrait } from "./render/assets";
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

export function presentTask(ui: Present, current: Task, loungeCopy = false) {
  const { state, lang, panel, persist, root, close, cue } = ui;
  const w = (text: Line) => words(text, lang);
  const chapter = w(chapters[state.campaign.day].title);
  const task = taskWithPower(
    current,
    state.campaign.day,
    facility(state),
    loungeCopy,
  );
  const art = campaignCast[task.speaker];
  const picture = art ? `<img src="${portrait(art)}" alt="">` : "";
  const extra = valleyReactions.filter(reaction => reaction.day === state.campaign.day &&
    reaction.room === task.room && state.campaign.flags.includes(reaction.flag))
    .map(reaction => `<p>${w(reaction.text)}</p>`).join("");
  const scene = (narration: Line, includeRegional = false) =>
    `<div class="campaign-scene">${picture}<p class="lead">${w(narration)}</p></div>${includeRegional ? extra : ""}`;
  const buttons = (items: readonly { text: Line }[]) =>
    items
      .map(({ text }, i) => `<button data-reply="${i}">${w(text)}</button>`)
      .join("");
  const picks = task.choices.length ? [] : options(state);
  panel(
    task.speaker,
    chapter,
    `${scene(task.scene,true)}<div class="menu-stack">${buttons(task.choices.length ? task.choices : picks.map((k) => ({ text: endings[k].choice })))}</div>`,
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
      const result = takeChoice(state, index, loungeCopy);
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

function epilogueArt(ending: Ending, frame: number) {
  const colors: Record<Ending, [string, string, string]> = {
    convoy: ["#343651", "#d08d6b", "#eac9a1"],
    air: ["#344863", "#829faf", "#f0c8a3"],
    restart: ["#3f4356", "#839689", "#ebe5ac"],
    listen: ["#2c284b", "#8470a4", "#afdac2"],
    partial: ["#34364d", "#776b83", "#bd8c90"],
  };
  const [dark, mid, light] = colors[ending];
  const c = canvas(176, 36),
    p = c.getContext("2d")!;
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    p.fillStyle = color;
    p.fillRect(x, y, w, h);
  };
  box(0, 0, 176, 36, dark);
  box(0, 24, 176, 12, mid);
  for (let i = 0; i < 11; i++) {
    const x = i * 16,
      top = 12 + Math.round(Math.sin(i * 0.76) * 7);
    box(x, top, 16, 24 - top, mid);
    box(x, top - 1, 16, 1, light);
  }
  const centers: Record<Ending, number[]> = {
    convoy: [18, 55, 91],
    air: [92],
    restart: [45, 75, 105, 135],
    listen: [74, 101],
    partial: [17, 60],
  };
  for (const [i, center] of centers[ending].entries()) {
    const motion = Math.max(0, frame - i);
    const x =
      center +
      (ending === "convoy"
        ? motion * 9
        : ending === "air"
          ? motion * 5
          : ending === "partial"
            ? motion * 3
            : 0);
    const y = ending === "air" ? 25 - motion * 3 : 25;
    box(x, y, 13, 5, dark);
    if (ending === "restart") {
      for (let row = 0; row < 3; row++)
        box(x + row * 3, y - 4, 2, 3, frame >= i ? light : dark);
    } else if (ending !== "listen" || (frame + i) % 3 !== 2)
      box(x + (ending === "air" ? 5 : 10), y, 4, 2, light);
    if (ending === "air")
      box(x - (frame % 2 ? 4 : 8), y - 3, frame % 2 ? 17 : 25, 1, light);
    if (ending === "listen")
      box(x + 3, y - 6 - (frame % 3), 4 + (frame % 2), 2, light);
  }
  return c.toDataURL();
}

export function presentEnding(ui: Present, ending: Ending) {
  const { lang, panel, root, close } = ui;
  const w = (text: Line) => words(text, lang);
  const result = endings[ending];
  const regional = Object.entries(valleyEpilogue)
    .filter(([flag]) => ui.state.campaign.flags.includes(flag))
    .map(([,line]) => `<p>${words(line,lang)}</p>`).join("");
  panel(
    w(result.title),
    lang === "ja" ? "終幕" : "EPILOGUE",
    `<img class="epilogue-art" src="${epilogueArt(ending, 0)}" alt=""><p class="lead">${w(result.scene)}</p>${regional}
    <p class="muted">${lang === "ja" ? "企画・シナリオ・ビジュアル・音楽　LOST_DC" : "Story, artwork and music by the LOST_DC project"}</p>
    <button id="campaign-continue" class="primary">${lang === "ja" ? "もう少しここにいる" : "Stay a little longer"}</button>`,
  );
  const art = root.querySelector<HTMLImageElement>(".epilogue-art")!;
  if (
    !document.body.classList.contains("reduce-motion") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    for (let frame = 1; frame <= 6; frame++)
      window.setTimeout(() => {
        if (art.isConnected && !document.hidden)
          art.src = epilogueArt(ending, frame);
      }, frame * 235);
  }
  root.querySelector<HTMLButtonElement>("#campaign-continue")!.onclick = close;
}
