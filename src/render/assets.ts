import * as T from "three";
export type Palette = { color: string; hair: string; shirt: string };
export function portrait(p: Palette, large = false) {
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = 32;
  const ctx = c.getContext("2d")!;
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  // Original 24 × 32 sprite; clean silhouette, offset fringe, two-tone workwear.
  rect(7, 27, 4, 4, "#262d46");
  rect(14, 27, 4, 4, "#262d46");
  rect(6, 30, 5, 2, "#c4b3a1");
  rect(14, 30, 6, 2, "#c4b3a1");
  rect(6, 17, 13, 11, p.shirt);
  rect(4, 18, 3, 8, p.shirt);
  rect(18, 18, 3, 8, p.shirt);
  rect(4, 25, 3, 3, p.color);
  rect(18, 25, 3, 3, p.color);
  rect(7, 6, 12, 11, p.color);
  rect(6, 7, 2, 6, p.color);
  rect(18, 8, 2, 5, p.color);
  rect(7, 3, 11, 6, p.hair);
  rect(5, 6, 4, 5, p.hair);
  rect(16, 6, 3, 3, p.hair);
  rect(9, 2, 7, 2, p.hair);
  rect(9, 10, 2, 2, "#25263a");
  rect(16, 10, 2, 2, "#25263a");
  rect(13, 14, 3, 1, "#855d63");
  rect(12, 17, 3, 2, p.color);
  rect(10, 19, 1, 8, "#ffffff40");
  rect(16, 20, 2, 3, "#eadab8");
  rect(7, 26, 12, 2, "#393b5366");
  if (p.shirt === "#80a6a2") {
    rect(8, 9, 4, 4, "#535368");
    rect(15, 9, 4, 4, "#535368");
    rect(9, 10, 2, 2, "#b2d3d2");
    rect(16, 10, 2, 2, "#b2d3d2");
    rect(12, 10, 3, 1, "#535368");
  }
  if (p.shirt === "#d79769") {
    rect(4, 4, 4, 4, p.hair);
    rect(5, 17, 2, 2, "#d8c588");
  }
  if (p.shirt === "#e4bd75") {
    rect(6, 3, 13, 3, p.hair);
    rect(5, 5, 3, 4, p.hair);
    rect(11, 19, 6, 2, "#8d6e52");
  }
  if (p.shirt === "#a5a5bd") {
    rect(7, 3, 12, 3, "#83949e");
    rect(6, 6, 15, 2, "#a9b6b9");
    rect(8, 13, 2, 1, "#b48170");
  }
  if (large) {
    const l = document.createElement("canvas");
    l.width = 96;
    l.height = 96;
    const q = l.getContext("2d")!;
    q.imageSmoothingEnabled = false;
    q.fillStyle = "#30374c";
    q.fillRect(0, 0, 96, 96);
    q.drawImage(c, 0, 1, 24, 25, 0, 0, 96, 100);
    return l.toDataURL();
  }
  return c;
}
export function spriteTexture(p: Palette) {
  const tex = new T.CanvasTexture(portrait(p) as HTMLCanvasElement);
  tex.magFilter = T.NearestFilter;
  tex.minFilter = T.NearestFilter;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function floorTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const q = c.getContext("2d")!;
  q.fillStyle = "#858296";
  q.fillRect(0, 0, 32, 32);
  q.fillStyle = "#6a697f";
  q.fillRect(0, 0, 32, 1);
  q.fillRect(0, 0, 1, 32);
  q.fillStyle = "#9391a0";
  for (let i = 0; i < 16; i++) q.fillRect((i * 17) % 31, (i * 13) % 31, 1, 1);
  const t = new T.CanvasTexture(c);
  t.magFilter = t.minFilter = T.NearestFilter;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
