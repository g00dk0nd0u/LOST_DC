import { story } from "./story.ja";
import { ui } from "./ui.ja";

export type Language = "en" | "ja";
const strings = { ...story, ...ui };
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
