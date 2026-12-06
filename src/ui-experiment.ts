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
        "Lina: The display is dead. Ethan, could you hold the wire steady? My sister brought the purple one home from work. Be kind to it.",
        "リナ「表示器が死んでる。イーサン、ケーブルを押さえてくれる？ 紫のは妹が職場から持ち帰ったもの。大事に扱ってね」",
      ],
      control: ["Connect the handheld", "ゲーム機をつなぐ"],
    },
    {
      title: ["The spare cable", "余ったケーブル"],
      text: [
        "Ethan reaches for Reset, then moves his thumb away. The screen stays lit.",
        "イーサンはリセットに親指を置き、すぐ離した。画面は点いたままだ。",
      ],
      control: ["Wait for the next frame", "次の画面を待つ"],
    },
    {
      title: ["The spare cable", "余ったケーブル"],
      text: [
        "Lina turns her notebook over so you can’t see what she already wrote.",
        "リナは先に書いたものが見えないよう、ノートを裏返した。",
      ],
      control: ["Compare what you saw", "見えたものを照合する"],
    },
  ],
  array: [
    {
      title: ["The expansion joint", "建物の継ぎ目"],
      text: [
        "Iman unclips the reader’s spare cell and the test lights stay on their own supply. Each step lights a point across the joint. When you stop, the points go on without you. Iman takes a step. The points no longer answer in the same order.",
        "イマンが閲覧機の予備電池を外しても、試験灯は独立電源で動き続ける。一歩ごとに継ぎ目の反対側が一つ光る。止まっても光は続く。イマンが一歩踏み出すと、応答の順番が変わった。",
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
        "Neither group fills the gap. Beside you, Iman starts to say your name, then waits with you.",
        "どちらの群れも間を埋めない。隣でイマンがあなたの名前を言いかけ、一緒に待った。",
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
    const display =
      kind === "handheld"
        ? `<div class="handheld-body"><div class="handheld-screen"><div class="screen-caption">L–02</div>${
            step === 0
              ? '<span class="screen-idle">· · ·</span>'
              : step === 1
                ? '<span class="screen-cursor">■</span>'
                : (lang === "ja"
                    ? ["まて", "ほかの", "あめ"]
                    : ["WAIT", "OTHER", "RAIN"]
                  )
                    .map(
                      (word, i) =>
                        `<span class="screen-word" style="--letter-delay:${i * 0.26}s">${word}</span>`,
                    )
                    .join("")
          }</div><div class="handheld-face"><span class="handheld-cross" aria-hidden="true">✚</span>
        <button id="experiment-probe" aria-label="${lang === "ja" ? "画面を照合する" : "Probe the display"}">A</button></div></div>`
        : `<div class="signals array" data-step="${step}" data-response="lead" aria-hidden="true">${dots}</div>
         <button id="experiment-probe" aria-pressed="false">${lang === "ja" ? "もう一方の列に注目" : "Observe the other bank"}</button>`;
    panel(
      words(beat.title, lang),
      "",
      `${display}
      <p class="lead">${words(beat.text, lang)}</p>
      <button class="primary" id="advance-experiment">${words(beat.control, lang)}</button>`,
    );
    const probe = root.querySelector<HTMLButtonElement>("#experiment-probe")!;
    probe.onclick = () => {
      signal(step);
      if (kind === "handheld") {
        const screen = root.querySelector(".handheld-screen")!;
        screen.classList.remove("sample");
        void screen.getBoundingClientRect();
        screen.classList.add("sample");
      } else {
        const pressed = probe.getAttribute("aria-pressed") === "true";
        probe.setAttribute("aria-pressed", String(!pressed));
        root.querySelector<HTMLElement>(".signals")!.dataset.response = pressed
          ? "lead"
          : "echo";
      }
    };
    root.querySelector<HTMLButtonElement>("#advance-experiment")!.onclick =
      () => {
        signal(step);
        if (step + 1 < turns.length) show(step + 1);
        else complete();
      };
  };
  show(0);
}
