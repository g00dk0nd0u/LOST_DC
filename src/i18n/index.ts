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
