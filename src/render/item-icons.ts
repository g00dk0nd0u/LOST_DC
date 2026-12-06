import { items, type ItemName } from "../data/items";

const cache = new Map<ItemName, string>();
const palette = ["", "#c79866", "#e5aa79", "#ffe0a5", "#211927"];
export function itemIcon(name: ItemName) {
  const existing = cache.get(name);
  if (existing) return existing;
  const c = document.createElement("canvas");
  c.width = c.height = 8;
  const art = c.getContext("2d")!;
  items[name].icon.forEach((row, y) => Array.from(row).forEach((pixel, x) => {
    if (pixel === ".") return;
    art.fillStyle = palette[Number(pixel)];
    art.fillRect(x, y, 1, 1);
  }));
  const url = c.toDataURL("image/png");
  cache.set(name, url);
  return url;
}
