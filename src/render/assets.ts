import * as T from "three";
import { characterDesigns, frames, type Expression } from "./character-designs";

export type Palette = {
  id: string;
  color: string;
  hair: string;
  shirt: string;
};
type Paint = CanvasRenderingContext2D;
const ink = "#211e36";
export const playerArt: Palette = {
  id: "player",
  color: "#e5af8b",
  hair: "#362a49",
  shirt: "#47aaa0",
};
export const enemyArt: Record<string, Palette> = {
  grandpa: {
    id: "grandpa",
    color: "#e9b88c",
    hair: "#d5c2ac",
    shirt: "#94703e",
  },
  punk: { id: "punk", color: "#cb886d", hair: "#e46075", shirt: "#7446a0" },
  shopper: {
    id: "shopper",
    color: "#eab996",
    hair: "#503642",
    shirt: "#d6636c",
  },
  thief: { id: "thief", color: "#bdad9d", hair: "#303044", shirt: "#536e7c" },
  dog: { id: "dog", color: "#e5a956", hair: "#8c562d", shirt: "#ede2ba" },
};
export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
export function texture(c: HTMLCanvasElement) {
  const t = new T.CanvasTexture(c);
  t.magFilter = T.NearestFilter;
  t.minFilter = T.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function rect(p: Paint, c: string, x: number, y: number, w: number, h: number) {
  p.fillStyle = c;
  p.fillRect(x, y, w, h);
}
function poly(p: Paint, c: string, pts: number[]) {
  p.fillStyle = c;
  p.beginPath();
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
  p.closePath();
  p.fill();
}

function hair(p: Paint, a: Palette, back: boolean) {
  const c = a.hair;
  switch (a.id) {
    case "mara":
      rect(p, ink, 2, 6, 8, 12);
      rect(p, c, 3, 7, 6, 10);
      poly(
        p,
        c,
        [
          5, 9, 6, 4, 12, 2, 20, 3, 24, 6, 25, 9, 19, 8, 14, 6, 10, 9, 10, 15,
          6, 16,
        ],
      );
      break;
    case "iman":
      poly(
        p,
        ink,
        [
          4, 14, 4, 7, 7, 3, 14, 1, 22, 2, 27, 6, 27, 15, 22, 15, 21, 8, 10, 8,
          9, 15,
        ],
      );
      poly(
        p,
        c,
        [5, 8, 8, 4, 14, 2, 21, 3, 26, 7, 25, 11, 21, 8, 14, 7, 8, 11],
      );
      for (const [x, y] of [
        [6, 5],
        [10, 3],
        [15, 2],
        [22, 4],
        [24, 7],
      ])
        rect(p, "#63516a", x, y, 3, 2);
      break;
    case "ethan":
      poly(
        p,
        ink,
        [
          3, 14, 4, 7, 9, 3, 15, 4, 19, 1, 26, 5, 28, 12, 22, 14, 20, 8, 14, 9,
          9, 15,
        ],
      );
      poly(
        p,
        c,
        [
          4, 12, 6, 7, 10, 5, 15, 6, 20, 3, 25, 6, 26, 9, 21, 9, 19, 7, 13, 9,
          9, 12,
        ],
      );
      rect(p, "#c39977", 19, 4, 5, 2);
      break;
    case "lina":
      poly(
        p,
        ink,
        [
          3, 18, 4, 8, 10, 3, 23, 3, 28, 8, 29, 22, 24, 24, 21, 18, 23, 10, 13,
          8, 9, 12, 8, 23, 4, 23,
        ],
      );
      poly(
        p,
        c,
        [
          4, 17, 6, 8, 12, 4, 22, 5, 27, 10, 27, 22, 24, 22, 23, 12, 19, 8, 12,
          9, 8, 16, 7, 22, 5, 22,
        ],
      );
      rect(p, "#bf866a", 22, 10, 4, 2);
      break;
    case "eli":
      poly(p, ink, [4, 10, 6, 5, 11, 2, 22, 2, 27, 7, 28, 11, 17, 12, 5, 11]);
      poly(p, "#8c8bac", [6, 8, 10, 3, 21, 3, 25, 7, 25, 9, 9, 9]);
      rect(p, "#d5b688", 13, 4, 5, 2);
      rect(p, "#4e506e", 9, 9, 19, 2);
      break;
    case "grandpa":
      rect(p, c, 5, 10, 4, 6);
      rect(p, c, 23, 10, 4, 6);
      poly(
        p,
        "#aa8256",
        [4, 10, 5, 7, 8, 6, 9, 3, 21, 3, 24, 7, 28, 8, 28, 10],
      );
      rect(p, "#e2ba78", 11, 4, 10, 2);
      rect(p, "#65492f", 7, 8, 18, 2);
      break;
    case "punk":
      poly(
        p,
        c,
        [
          5, 14, 5, 7, 8, 7, 8, 4, 12, 5, 15, 1, 19, 4, 22, 2, 27, 5, 26, 10,
          21, 8, 19, 11, 11, 9, 9, 15,
        ],
      );
      rect(p, "#ffadb0", 15, 4, 5, 2);
      break;
    case "shopper":
      poly(
        p,
        c,
        [
          3, 8, 7, 4, 11, 2, 21, 2, 27, 7, 28, 19, 24, 21, 21, 17, 21, 8, 12, 8,
          9, 15, 9, 21, 4, 20,
        ],
      );
      rect(p, "#fdba73", 24, 7, 3, 3);
      break;
    case "thief":
      poly(
        p,
        "#566783",
        [
          4, 12, 4, 8, 8, 3, 14, 1, 21, 2, 26, 5, 28, 12, 26, 18, 23, 17, 23,
          10, 8, 10, 8, 17, 5, 17,
        ],
      );
      rect(p, "#91a0a7", 10, 4, 10, 2);
      break;
    default:
      poly(
        p,
        c,
        [
          5, 14, 4, 9, 7, 5, 10, 5, 10, 3, 22, 3, 27, 8, 25, 14, 21, 10, 17, 8,
          14, 10, 10, 9, 8, 15,
        ],
      );
      rect(p, a.id === "ren" ? "#666285" : "#795574", 11, 4, 9, 2);
  }
  if (back) {
    poly(p, c, [5, 10, 9, 6, 22, 6, 26, 10, 25, 17, 21, 20, 10, 20, 6, 17]);
    rect(p, "#ffffff18", 9, 9, 13, 3);
  }
  switch (a.id) {
    case "grandpa":
      // Oversize grey temples under a soft cap, with a short neck below.
      poly(p, ink, [1,14,3,8,6,7,8,5,22,4,27,7,30,11,30,17,24,16,24,11,8,11,7,17,2,17]);
      poly(p, "#c9bea8", [3,14,5,10,8,9,8,15,6,17,3,16]);
      poly(p, "#c9bea8", [23,9,28,11,28,16,25,15,24,13]);
      poly(p, "#b18a58", [6,9,8,6,14,5,21,5,25,7,27,10,20,10,15,9,10,10]);
      rect(p, "#dccc9b", 11, 6, 8, 2);
      break;
    case "punk":
      poly(p, ink, [4,14,5,7,9,6,10,2,14,4,17,0,22,2,26,1,29,5,27,9,25,11,20,9,15,12,11,9,7,15]);
      poly(p, "#f06977", [7,10,9,6,12,6,13,4,16,5,18,2,21,4,26,3,27,5,25,8,22,7,19,9,15,10,11,8,8,12]);
      rect(p, "#ffc3a1", 17, 4, 6, 2);
      rect(p, "#f4bc7d", 5, 14, 3, 2);
      break;
    case "shopper":
      poly(p, ink, [19,5,21,3,24,3,25,0,28,1,30,4,31,8,29,12,26,12,23,10]);
      poly(p, "#71434d", [22,5,26,4,27,1,29,4,29,8,27,10,25,10,24,8,22,8]);
      rect(p, "#f2b874", 24, 6, 4, 2);
      break;
    case "thief":
      poly(p, ink, [3,12,3,6,8,3,17,2,25,4,28,7,29,13,25,13,22,10,10,9,4,13]);
      poly(p, "#667583", [5,9,6,6,12,4,18,3,25,6,26,9,22,10,15,8,8,8]);
      rect(p, "#958a95", 7, 7, 8, 2);
      break;
    case "mara":
      poly(p, ink, [20,7,25,5,28,7,29,10,31,12,30,16,27,18,23,16,23,12]);
      poly(p, "#65526b", [24,8,26,7,28,9,28,12,30,13,29,16,26,16,25,13]);
      rect(p, "#e6bc77", 24, 12, 2, 4);
      break;
    case "iman":
      poly(p, ink, [10,6,11,2,15,0,19,0,23,2,25,7,22,11,16,10]);
      poly(p, "#614962", [12,5,14,2,18,1,21,2,23,6,21,8,16,8]);
      rect(p, "#e3b56c", 14, 6, 7, 2);
      break;
    case "player":
      rect(p, "#26314b", 4, 8, 20, 3);
      rect(p, "#84aaa6", 7, 8, 14, 2);
      break;
  }
}
function head(p: Paint, a: Palette, facing: number, expression: Expression) {
  const shock = expression === "startled";
  const angry = expression === "angry" || (a.id === "grandpa" && expression === "neutral");
  const back = facing === 2;
  poly(
    p,
    ink,
    [
      5, 8, 8, 5, 22, 5, 27, 8, 28, 15, 25, 19, 21, 22, 10, 22, 5, 19, 3, 15, 3,
      11,
    ],
  );
  poly(
    p,
    a.color,
    [
      6, 9, 9, 6, 22, 6, 25, 9, 26, 15, 24, 18, 21, 20, 11, 20, 7, 18, 5, 15, 5,
      11,
    ],
  );
  poly(
    p,
    "#7c475f55",
    [6, 15, 9, 16, 12, 18, 22, 18, 24, 16, 24, 18, 21, 20, 11, 20, 7, 18],
  );
  hair(p, a, back);
  if (back) return;
  const profile = facing === 1;
  if (a.id === "ren") {
    rect(p, ink, 8, 10, 8, 5);
    rect(p, ink, 18, 10, 8, 5);
    rect(p, ink, 16, 11, 3, 1);
    rect(p, "#d5e7dc", 9, 11, 6, 3);
    rect(p, "#d5e7dc", 19, 11, 6, 3);
  }
  rect(p, ink, profile ? 15 : 11, 11, 2, shock ? 5 : 3);
  if (!profile || a.id === "ren") rect(p, ink, 21, 11, 2, shock ? 5 : 3);
  rect(p, "#e9827868", 9, 15, 3, 2);
  rect(p, "#e9827868", 22, 15, 3, 2);
  rect(
    p,
    a.id === "grandpa" ? "#f5dfc3" : "#71354a",
    profile ? 20 : 15,
    16,
    shock ? 3 : 5,
    shock ? 3 : 1,
  );
  if (a.id === "grandpa") {
    rect(p, "#ebe0c1", 8, 9, 6, 2);
    rect(p, "#ebe0c1", 20, 9, 5, 2);
    rect(p, "#d3b699", 12, 16, 7, 2);
    rect(p, "#6a524d", 9, 15, 2, 1);
  }
  if (a.id === "thief") {
    rect(p, "#846d7f", 8, 13, 8, 2);
    rect(p, "#846d7f", 19, 13, 7, 2);
    rect(p, "#79717b", 13, 18, 8, 2);
  }
  if (a.id === "shopper") {
    rect(p, "#e58d65", 7, 13, 4, 3);
    rect(p, "#af536a", 23, 14, 3, 3);
    rect(p, "#fbe1a1", 6, 16, 2, 2);
  }
  if (angry) {
    const x = profile ? 14 : 9;
    rect(p, ink, x, 8, 4, 2);
    rect(p, ink, x + 3, 10, 3, 1);
    rect(p, ink, 21, 9, 5, 2);
    rect(p, "#633544", profile ? 21 : 15, 16, 5, 3);
    rect(p, "#f6d8ba", profile ? 22 : 16, 16, 3, 1);
  } else if (expression === "pleased") {
    rect(p, a.color, 9, 11, 17, 4);
    rect(p, ink, profile ? 15 : 10, 12, 4, 1);
    rect(p, ink, 21, 12, 4, 1);
    rect(p, "#8a525c", profile ? 20 : 15, 16, 6, 2);
    rect(p, "#eb9e87", profile ? 21 : 16, 17, 4, 1);
  } else if (expression === "search" || expression === "tired") {
    rect(p, "#6f5968", 10, 14, 4, 1);
    rect(p, "#6f5968", 19, 14, 5, 1);
    if (expression === "tired") rect(p, a.color, 10, 13, 15, 1);
  }
}
function dog(p: Paint, frame: number, facing: number, expression: Expression) {
  if (facing === 0 || facing === 2) {
    const back = facing === 2;
    const angry = expression === "angry";
    const joy = expression === "pleased";
    const wag = (frame % 2 ? 1 : -1) * (joy ? 4 : 1);
    rect(p, ink, 13 + wag, 13, 6, 6);
    rect(p, "#e8ae60", 15 + wag, 13, 4, 5);
    poly(p, ink, [5,25,6,17,8,12,11,13,14,15,18,15,21,12,24,15,27,22,26,29,6,29]);
    poly(p, "#bf7c42", [7,24,8,18,9,14,13,16,19,16,22,14,24,19,25,23,24,28,8,28]);
    poly(p, "#eeb970", [8,19,12,17,21,17,24,20,23,24,9,24]);
    rect(p, "#f6d89c", 10, 23, 13, 4);
    rect(p, ink, frame % 2 ? 8 : 10, 28, 4, 3);
    rect(p, ink, frame % 2 ? 20 : 22, 28, 4, 3);
    if (!back) {
      rect(p, ink, 10, 20, 3, angry ? 1 : 2);
      rect(p, ink, 20, 20, 3, angry ? 1 : 2);
      rect(p, ink, 15, 22, 3, 2);
      rect(p, angry ? "#fff1cc" : "#a55362", 14, 25, 5, joy ? 3 : 2);
    } else rect(p, "#578a79", 12, 23, 9, 2);
    return;
  }
  const hop = [2, 4, 8].includes(frame) ? 1 : frame === 9 ? 2 : 0;
  p.save();
  p.translate(0, -hop);
  poly(
    p,
    ink,
    [
      2, 17, 5, 16, 7, 19, 16, 19, 19, 13, 22, 12, 24, 15, 27, 14, 30, 19, 30,
      24, 26, 26, 24, 29, 20, 29, 20, 26, 13, 26, 11, 29, 7, 29, 7, 24, 4, 23,
    ],
  );
  poly(
    p,
    "#bd783a",
    [
      4, 17, 7, 21, 16, 20, 20, 14, 23, 14, 26, 17, 28, 19, 28, 24, 23, 26, 10,
      26, 7, 23,
    ],
  );
  poly(
    p,
    "#eab65f",
    [8, 21, 17, 21, 20, 16, 23, 16, 26, 19, 26, 23, 22, 25, 10, 24],
  );
  rect(p, "#f7d69c", 23, 21, 5, 3);
  rect(p, ink, 24, 18, 2, 2);
  rect(p, ink, 28, 21, 2, 2);
  rect(p, "#588a82", 20, 23, 3, 3);
  rect(p, "#eac481", 20, 25, 2, 2);
  rect(p, "#9d5c36", frame % 2 ? 10 : 7, 25, 4, 4);
  rect(p, "#ba783a", frame % 2 ? 24 : 20, 25, 4, 4);
  if (facing === 2) rect(p, "#a86736", 20, 17, 7, 6);
  if (expression === "angry" || frame === 5) {
    rect(p, "#833847", 25, 23, 6, 3);
    rect(p, "#fff0bb", 26, 23, 3, 1);
    rect(p, ink, 22, 17, 5, 1);
  } else if (expression === "pleased") {
    rect(p, "#e9968b", 25, 24, 4, 3);
    rect(p, "#eacc80", frame % 2 ? 2 : 4, 17, 4, 2);
  }
  p.restore();
}
function sprite(p: Paint, a: Palette, facing: number, frame: number) {
  p.save();
  if (facing === 3) {
    p.translate(32, 0);
    p.scale(-1, 1);
    facing = 1;
  }
  const emotion: Expression = frame === 5 ? "startled" : frame >= 10 && frame <= 13 ? "angry" :
    frame === 14 ? "search" : frame === 16 ? "tired" : frame === 15 || frame === 17 ? "pleased" : "neutral";
  if (a.id === "dog") {
    dog(p, frame, facing, emotion);
    p.restore();
    return;
  }
  const stride = [0, 2, -2, 4, -4, 0, 1, -1, 2, -2, 4, 2, -4, -2, 0, 0, 0, 0][frame] ?? 0;
  const spring = frame === 8 || frame === 9 || (emotion === "angry" && frame % 2 > 0);
  p.translate(spring && facing === 1 ? 1 : 0, emotion === "pleased" ? -2 : emotion === "tired" ? 1 : spring ? -2 : frame % 2 ? -1 : 0);
  rect(p, ink, 7, 26, 7, 5);
  rect(p, ink, 18, 26, 7, 5);
  rect(p, "#444260", 8, 26, 6, 4);
  rect(p, "#444260", 18, 26, 6, 4);
  rect(p, ink, 7 + stride, 29, 8, 3);
  rect(p, ink, 17 - stride, 29, 8, 3);
  rect(p, a.id === "iman" ? "#ded4aa" : "#a29b93", 8 + stride, 29, 6, 1);
  rect(p, a.id === "iman" ? "#ded4aa" : "#a29b93", 18 - stride, 29, 6, 1);
  const design = characterDesigns[a.id] ?? characterDesigns.player;
  poly(p, ink, design.outline);
  poly(p, a.shirt, design.cloth);
  rect(p, "#191c3b42", 7, 25, 17, 2);
  rect(p, a.color, 4 + (stride > 0 ? 1 : 0), 24 - (Math.abs(stride) % 2), 3, 3);
  rect(p, a.color, 25, 24, 3, 3);
  if (facing !== 2) {
    rect(p, "#fff2c47a", 10, 21, 2, 5);
    rect(p, "#dfe5c8", 20, 22, 3, 2);
    if (a.id === "player") rect(p, "#f9c37a", 13, 24, 6, 3);
    if (a.id === "iman") rect(p, "#ffe7a0", 7, 25, 18, 1);
    if (a.id === "grandpa") rect(p, "#d4b983", 11, 22, 11, 2);
  }
  if (a.id === "thief" || facing === 2) {
    rect(p, ink, 11, 21, 11, 7);
    rect(p, "#657285", 12, 21, 9, 5);
  }
  if (a.id === "shopper") {
    const tilt = stride > 0 ? 1 : 0;
    rect(p, ink, 0, 22 - tilt, 9, 9);
    rect(p, "#f6cb8e", 1, 23 - tilt, 7, 7);
    rect(p, "#b5785f", 3, 25 - tilt, 4, 4);
    rect(p, "#a4b07e", 2, 20 - tilt, 2, 5);
    rect(p, "#e3a968", 5, 20 - tilt, 2, 3);
  }
  if (a.id === "punk") {
    rect(p, "#edbc54", 24, 17, 2, 3);
    rect(p, "#ef78a0", 6, 22, 2, 4);
  }
  if (a.id === "player" && facing !== 2) {
    rect(p, "#25334b", 9, 21, 13, 1);
    rect(p, "#96ceb4", 10, 22, 3, 3);
    rect(p, "#294856", 19, 20, 3, 7);
    rect(p, "#ffd484", 20, 25, 2, 2);
  }
  if (a.id === "ethan") {
    rect(p, "#d3c49b", 9, 20, 4, 6);
    rect(p, "#5b584f", 18, 21, 2, 6);
  }
  if (a.id === "grandpa") {
    rect(p, "#715146", 26, 22, 2, 10);
    rect(p, "#e6b479", 24, 22, 4, 2);
  }
  if (a.id === "eli") {
    rect(p, "#e6cbb1", 9, 22, 14, 6);
    rect(p, "#877895", 11, 25, 10, 2);
  }
  if (a.id === "mara") rect(p, "#eae0c1", 19, 22, 4, 5);
  if (a.id === "ren") rect(p, "#e6a07e", 12, 21, 7, 2);
  if (a.id === "thief") rect(p, "#d2b875", 22, 23, 3, 2);
  p.save();
  const [hx,hy,scale] = design.head;
  p.translate(hx, hy + (emotion === "tired" ? 1 : 0));
  p.scale(scale, scale);
  head(p, a, facing, emotion);
  p.restore();
  if (frame === 5) {
    rect(p, "#fff0c4", 29, 0, 2, 5);
    rect(p, "#f6b56c", 29, 6, 2, 2);
  }
  p.restore();
}

const portraits = new Map<string, string>();
export function portrait(a: Palette, mood: boolean | Expression = false) {
  const emotion = typeof mood === "boolean" ? mood ? "startled" : "neutral" : mood;
  const key = a.id + "-" + emotion;
  if (portraits.has(key)) return portraits.get(key)!;
  const c = canvas(56, 56),
    p = c.getContext("2d")!;
  rect(p, "#312843", 0, 0, 56, 56);
  rect(p, "#52405b", 3, 3, 50, 50);
  for (let i = 0; i < 7; i++) rect(p, "#625069", 5, 6 + i * 7, 46, 1);
  rect(p, "#c99c72", 4, 4, 3, 3);
  rect(p, "#c99c72", 49, 4, 3, 3);
  // Pixel portrait composition, with additional individual face and clothing details.
  poly(p, ink, [3, 55, 5, 45, 13, 39, 20, 36, 36, 36, 43, 39, 50, 45, 53, 55]);
  poly(
    p,
    a.shirt,
    [5, 55, 7, 46, 15, 41, 23, 38, 34, 38, 43, 42, 49, 47, 51, 55],
  );
  poly(
    p,
    "#20162a44",
    [6, 54, 7, 48, 17, 44, 20, 47, 22, 55, 34, 55, 40, 44, 48, 48, 51, 55],
  );
  poly(p, "#fff4c05c", [11, 45, 21, 40, 26, 47, 19, 50, 15, 47]);
  rect(p, "#342841", 26, 45, 3, 10);
  poly(p, a.color, [21, 35, 24, 33, 33, 33, 35, 43, 29, 46, 23, 43]);
  rect(p, "#f5d9a8", 40, 46, 5, 5);
  rect(p, "#846d82", 41, 47, 3, 1);
  p.save();
  if (a.id === "dog") {
    p.translate(4, -5);
    p.scale(1.55, 1.65);
    dog(p, 15, 0, "pleased");
  } else {
    const [x, y, scale] = (characterDesigns[a.id] ?? characterDesigns.player).head;
    p.translate(4 + x, 1 + y);
    p.scale(1.57 * scale, 1.7 * scale);
    head(p, a, 0, emotion);
  }
  p.restore();
  if (a.id === "mara") {
    rect(p, "#e8c384", 14, 29, 3, 4);
    rect(p, "#ffe4ac", 14, 28, 2, 2);
    rect(p, "#a35f66", 28, 31, 7, 2);
    rect(p, "#f4c697", 30, 32, 4, 1);
  }
  if (a.id === "ren") {
    rect(p, "#b1c5b2", 24, 22, 3, 1);
    rect(p, "#b1c5b2", 37, 22, 4, 1);
    rect(p, "#d37873", 24, 42, 4, 8);
  }
  if (a.id === "iman") {
    rect(p, "#dca266", 16, 32, 3, 2);
    rect(p, "#f5d089", 17, 32, 2, 4);
    rect(p, "#fff0a0", 7, 49, 10, 2);
    rect(p, "#fff0a0", 41, 49, 8, 2);
  }
  if (a.id === "eli") {
    rect(p, "#aa805d", 19, 32, 3, 2);
    rect(p, "#aa805d", 37, 32, 3, 2);
    rect(p, "#e2bd99", 31, 30, 5, 1);
  }
  rect(p, "#e8ba90", 3, 53, 50, 2);
  const url = c.toDataURL();
  portraits.set(key, url);
  return url;
}

export function characterSheet(people: Palette[]) {
  const c = canvas(32 * frames, 32 * 4 * people.length),
    p = c.getContext("2d")!;
  people.forEach((a, i) => {
    for (let direction = 0; direction < 4; direction++)
      for (let f = 0; f < frames; f++) {
        p.save();
        p.translate(f * 32, (i * 4 + direction) * 32);
        sprite(p, a, direction, f);
        p.restore();
      }
  });
  return c;
}

export function spriteAtlas(people: Palette[]) {
  const shared = texture(characterSheet(people));
  return (index: number) => {
    const t = shared.clone();
    t.needsUpdate = true;
    t.repeat.set(1 / frames, 1 / (4 * people.length));
    const set = (direction: number, frame: number) =>
      t.offset.set(
        frame / frames,
        1 - (index * 4 + direction + 1) / (people.length * 4),
      );
    set(0, 0);
    return { map: t, set };
  };
}

export function floorTexture(kind: string) {
  const c = canvas(32, 32),
    p = c.getContext("2d")!;
  rect(p, "#aaaaad", 0, 0, 32, 32);
  if (kind === "lounge") {
    rect(p, "#d7c9bb", 0, 0, 32, 32);
    for (let y = 0; y < 32; y += 8) {
      rect(p, "#a69796", 0, y, 32, 1);
      rect(p, "#a69796", y % 16 ? 20 : 5, y, 1, 8);
      rect(p, "#e4d7ca", 0, y + 1, 32, 1);
    }
  } else {
    rect(p, "#8e8a96", 0, 0, 32, 2);
    rect(p, "#8e8a96", 0, 0, 2, 32);
    rect(p, "#bab9be", 2, 2, 30, 2);
    rect(p, "#bab9be", 2, 2, 2, 30);
    if (kind === "hall") {
      rect(p, "#a2a7b9", 4, 4, 28, 28);
      rect(p, "#acb4c7", 6, 6, 2, 2);
    }
    if (kind === "corridor") {
      rect(p, "#bdbbb7", 3, 3, 27, 27);
      rect(p, "#aaa9af", 4, 4, 28, 2);
    }
  }
  return texture(c);
}

export function equipmentFace(kind: string) {
  const c = canvas(32, 48),
    p = c.getContext("2d")!;
  const shell =
    kind === "power"
      ? "#929e91"
      : kind === "ups"
        ? "#7a607a"
        : kind === "cooling"
          ? "#64888a"
          : "#657592";
  const metal = kind === "vending" ? "#d47b66" : shell;
  rect(p, "#22263f", 0, 0, 32, 48);
  rect(p, metal, 2, 2, 28, 43);
  rect(p, "#d1c3b2", 3, 2, 26, 2);
  rect(p, "#292b47", 26, 5, 2, 37);
  rect(p, "#2d344f", 4, 42, 23, 3);
  rect(p, "#35374c", 5, 7, 21, 29);
  if (["server", "gpu", "network", "rack"].includes(kind)) {
    rect(p, kind === "gpu" ? "#edb377" : "#9cbfb1", 4, 5, 22, 2);
    for (let y = 10; y < 42; y += 5) {
      for (let x = 12; x < 24; x += 2)
        if ((x + y) % 3) rect(p, "#46566f", x, y + 3, 1, 1);
      rect(p, "#222941", 5, y, 20, 4);
      rect(p, "#637589", 6, y, 16, 1);
      rect(p, kind === "gpu" ? "#d4a66b" : "#70b6a6", 7, y + 2, 2, 1);
      rect(p, "#ad85a8", 10, y + 2, 1, 1);
      if (kind === "gpu")
        for (let x = 14; x < 24; x += 4) rect(p, "#657c91", x, y + 1, 2, 2);
      if (kind === "network")
        for (let x = 13; x < 23; x += 2) rect(p, "#82a597", x, y + 2, 1, 2);
    }
  } else if (kind === "vending") {
    rect(p, "#454c68", 4, 7, 19, 23);
    rect(p, "#f2d09b", 5, 8, 17, 20);
    const cans = ["#a15c64", "#659283", "#ab7b50", "#736e9b"];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        rect(p, cans[(i + j) % 4], 6 + i * 4, 10 + j * 6, 3, 4);
        rect(p, "#f6ecc8", 6 + i * 4, 10 + j * 6, 3, 1);
      }
    rect(p, "#22304a", 7, 35, 16, 5);
    rect(p, "#fae6af", 24, 17, 3, 6);
  } else {
    rect(p, shell, 5, 7, 21, 30);
    if (kind === "cooling") {
      rect(p, "#244e59", 6, 12, 19, 19);
      for (let i = 0; i < 7; i++) rect(p, "#96b4ac", 7, 13 + i * 2, 17, 1);
      rect(p, "#f9bc78", 10, 34, 12, 2);
    } else {
      rect(p, "#303751", 7, 11, 14, 8);
      rect(p, kind === "power" ? "#f7bb76" : "#8ac1a4", 9, 13, 9, 3);
      rect(p, "#dbd3ba", 8, 26, 12, 6);
      rect(p, "#7c686d", 9, 28, 10, 1);
      rect(p, "#dfc08a", 22, 22, 2, 10);
      if (kind === "ups")
        for (let y = 35; y < 43; y += 2) rect(p, "#c1a3ac", 7, y, 17, 1);
    }
  }
  return texture(c);
}
