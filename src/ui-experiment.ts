import type { Line } from "./data/campaign";
import { words } from "./ui-campaign";
import type { Language } from "./i18n";

type Experiment = "handheld" | "array";
type Turn = { title: Line; text: Line; control: Line };
const scenes: Record<Experiment, Turn[]> = {
  handheld: [
    {
      title: ["The spare cable", "余ったケーブル"],
      text: [
        "Lina: The display is dead. Ethan, could you hold the wire steady? The little purple one was my sister’s. Be kind to it.",
        "リナ「表示器が死んでる。イーサン、ケーブルを押さえてくれる？ 紫の小さいのは妹のもの。大事に扱ってね」",
      ],
      control: ["Connect the handheld", "ゲーム機をつなぐ"],
    },
    {
      title: ["The spare cable", "余ったケーブル"],
      text: [
        "The console shows the same white square it always does when you turn it on. There should be music by now. Ethan reaches for Reset, then moves his thumb away.",
        "ゲーム機に見慣れた白い四角が出る。もう音楽が鳴ってもいい頃だ。イーサンはリセットに親指を置き、すぐ離した。",
      ],
      control: ["Wait for the next frame", "次の画面を待つ"],
    },
    {
      title: ["The spare cable", "余ったケーブル"],
      text: [
        "WAIT / OTHER / RAIN. Lina turns her notebook over so you can’t see what she already wrote.",
        "まて／ほかの／あめ。リナは先に書いたものが見えないよう、ノートを裏返した。",
      ],
      control: ["Compare what you saw", "見えたものを照合する"],
    },
  ],
  array: [
    {
      title: ["The expansion joint", "建物の継ぎ目"],
      text: [
        "Each step lights a point on the opposite lip of the joint. When you stop, the points go on without you. Iman takes a step. The points no longer answer in the same order.",
        "一歩ごとに継ぎ目の反対側が一つ光る。止まっても光は続く。イマンが一歩踏み出すと、応答の順番が変わった。",
      ],
      control: ["Answer with a beat", "一拍で応える"],
    },
    {
      title: ["The expansion joint", "建物の継ぎ目"],
      text: [
        "The points break into two groups. One keeps your beat. The other begins to answer the pauses in the first. Nobody touched the second side of the joint.",
        "光が二つの群れに分かれる。一方はあなたの拍を刻み、もう一方は最初の群れの休符に応じる。継ぎ目の向こうには誰も触れていない。",
      ],
      control: ["Leave the next beat empty", "次の拍を空ける"],
    },
    {
      title: ["The expansion joint", "建物の継ぎ目"],
      text: [
        "Neither group fills the gap. Through her radio Iman starts to say your name, then waits with you.",
        "どちらの群れも間を埋めない。無線の向こうでイマンがあなたの名前を言いかけ、一緒に待った。",
      ],
      control: ["Step back together", "一緒に一歩下がる"],
    },
  ],
};

export function experiment(
  kind: Experiment,
  lang: Language,
  panel: (title: string, kicker: string, body: string) => void,
  root: HTMLElement,
  signal: (step: number) => void,
  complete: () => void,
) {
  const turns = scenes[kind];
  const show = (step: number) => {
    const beat = turns[step];
    const dots = Array.from(
      { length: 14 },
      (_, i) =>
        `<i class="${(i * (step + 3) + Math.floor(i / 7)) % 7 < 2 + step ? "pulse" : ""}"></i>`,
    ).join("");
    panel(
      words(beat.title, lang),
      "",
      `<div class="signals ${kind}" data-step="${step}" aria-hidden="true">${dots}</div>
      <p class="lead">${words(beat.text, lang)}</p>
      <button class="primary" id="advance-experiment">${words(beat.control, lang)}</button>`,
    );
    root.querySelector<HTMLButtonElement>("#advance-experiment")!.onclick =
      () => {
        signal(step);
        if (step + 1 < turns.length) show(step + 1);
        else complete();
      };
  };
  show(0);
}
