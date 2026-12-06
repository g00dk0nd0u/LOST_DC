import { story } from "./story.ja";
import { chapters, endings } from "../data/campaign";
import { ui } from "./ui.ja";

export type Language = "en" | "ja";
const campaign = Object.values(chapters).flatMap((chapter) => [
  chapter.title,
  ...chapter.tasks.flatMap((task) => [
    task.objective,
    task.scene,
    ...task.choices.flatMap((c) => [c.text, c.reply]),
  ]),
]);
const end = Object.values(endings).flatMap((e) => [e.title, e.choice, e.scene]);
const strings = {
  ...story,
  ...ui,
  ...Object.fromEntries([...campaign, ...end]),
  Underground: "地下",
  "Remembered Lab": "記憶の研究室",
  "Roadside Shelter": "道路沿いの待合所",
  "Isolation Gallery": "免震ギャラリー",
  "Underground Archive": "地下保管室",
  "Men’s Bath": "男湯",
  "Women’s Bath": "女湯",
  "Waste-Heat Rest Room": "廃熱浴場の休憩所",
  "Ethan’s Bench": "イーサンの作業台",
  "Lina’s Records": "リナの記録棚",
  "The shuttle stopped here. Neighbors left blankets on an old bench.":
    "シャトルはここで止まった。近所の人が古いベンチに毛布を置いていった。",
  "Cold air slips around the columns and rings in the gap under your shoes.":
    "冷たい空気が柱の間を抜け、足元の隙間で音を立てる。",
  "A dry table holds borrowed things that nobody signed back in.":
    "乾いた机に、返却の記録がない借り物が並んでいる。",
  "Faded tiles tell you where the old waterline used to be.":
    "色あせたタイルに、かつての湯の高さが残っている。",
  "There are fresh towels next to the kettle underneath a seriously crooked clock.":
    "ひどく傾いた時計の下、やかんの隣に新しいタオルがある。",
  "Rain sounds far away in here.":
    "ここでは雨音が遠く聞こえる。",
  "The second monitor is missing its cable. The work lamp smells of hot dust.":
    "二台目のモニターにはケーブルがない。作業灯から温まったほこりの匂いがする。",
  "Lina has written a question on every folder tab.":
    "リナはすべてのフォルダーの見出しに、疑問を書き込んだ。",
  "STAIRS · B1": "階段・地下",
  "ENTER RECORD": "記録に入る",
  "LEAVE RECORD": "記録から出る",
  "Your progress is saved. Stay in the lounge or start Day 2.":
    "進行を保存しました。休憩室に残るか、2日目を始められます。",
};
const folded = new Map(
  Object.entries(strings).map(([english, japanese]) => [
    english.toLowerCase(),
    japanese,
  ]),
);
const originalText = new WeakMap<Text, string>();
const originalLabels = new WeakMap<Element, string>();

export function translate(value: string, language: Language): string {
  if (language === "en") return value;
  const original = value.trim();
  const translation = folded.get(original.toLowerCase());
  return translation ? value.replace(original, translation) : value;
}

export function translateInterface(root: HTMLElement, language: Language) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (
    let node = nodes.nextNode() as Text | null;
    node;
    node = nodes.nextNode() as Text | null
  ) {
    const english = originalText.get(node) ?? node.data;
    if (translate(english, "ja") === english) continue;
    originalText.set(node, english);
    node.data = translate(english, language);
  }
  root.querySelectorAll("[aria-label]").forEach((el) => {
    const english = originalLabels.get(el) ?? el.getAttribute("aria-label")!;
    originalLabels.set(el, english);
    el.setAttribute("aria-label", translate(english, language));
  });
}
