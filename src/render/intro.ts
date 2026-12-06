import { canvas } from "./assets";

const peaks = [
  [0, 64],
  [17, 59],
  [33, 49],
  [45, 48],
  [62, 34],
  [70, 36],
  [88, 48],
  [100, 50],
  [111, 56],
  [130, 55],
  [145, 46],
  [158, 48],
  [178, 32],
  [190, 39],
  [198, 37],
  [212, 46],
  [230, 49],
  [242, 44],
  [268, 53],
  [296, 46],
  [320, 54],
];
const lit = ["#f1c985", "#e5a36d", "#efbd89", "#efceac"];
export function introArt(shot: number) {
  const c = canvas(320, 128),
    p = c.getContext("2d")!;
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    p.fillStyle = color;
    p.fillRect(x, y, w, h);
  };
  const sky =
    shot === 0
      ? ["#38354f", "#54415d", "#795065", "#a26977", "#c38486"]
      : ["#161d37", "#222742", "#302d4c", "#41405d", "#5b4e67"];
  sky.forEach((color, i) => box(0, i * 14, 320, 15, color));
  for (const [x, y] of [
    [24, 13],
    [42, 22],
    [90, 12],
    [142, 19],
    [199, 7],
    [246, 23],
    [303, 12],
  ])
    box(x, y, 1, 1, "#edcdb2");
  box(254, 12, 12, 12, "#f0bd90");
  box(252, 15, 16, 6, "#edb887");
  box(257, 10, 6, 16, "#edb887");
  box(264, 9, 6, 10, sky[0]);
  box(261, 10, 6, 5, sky[0]);
  // Column drawing keeps the mountain ridge crisp in the same pixel grid as the windows.
  for (let i = 0; i < peaks.length - 1; i++) {
    const [x1, y1] = peaks[i],
      [x2, y2] = peaks[i + 1];
    for (let x = x1; x < x2; x++) {
      const y = Math.round(y1 + ((y2 - y1) * (x - x1)) / (x2 - x1));
      box(x, y, 1, 128 - y, shot === 0 ? "#4b4561" : "#353650");
      if (x % 5 < 3) box(x, y, 1, 1, shot === 0 ? "#796078" : "#4a4761");
    }
  }
  for (let x = 0; x < 320; x++) {
    const y = Math.floor(66 + Math.sin(x / 21) * 4 + Math.cos(x / 53) * 6);
    box(x, y, 1, 128 - y, "#2e3953");
    const lower = Math.round(88 + Math.sin(0.029 * x + 2) * 10);
    box(x, lower, 1, 128 - lower, "#253344");
    if (x % 6 === 0) box(x, lower - 3, 3, 8, "#253344");
  }
  for (let i = 0; i < 9; i++) {
    const x = 15 + i * 13,
      y = 74 + ((i * 7) % 16),
      w = i % 2 ? 10 : 7;
    box(x - 1, y, w + 2, 2, "#25283b");
    box(x + 1, y - 2, w - 2, 2, "#31334d");
    box(x, y + 2, w, 5, "#544b5b");
    box(x + 2, y + 3, 2, 2, shot === 0 ? lit[i % 4] : "#343247");
    if (i % 2)
      box(x + 6, y + 3, 2, 2, shot === 0 ? lit[(i + 1) % 4] : "#343247");
  }
  // Wet farm plots and a concrete data-center silhouette with a single amber circuit.
  for (let i = 0; i < 6; i++) {
    const y = 94 + i * 6;
    box(2, y, 119 - i * 4, 3, i % 2 ? "#586267" : "#485861");
    box(8 + i * 3, y, 95 - i * 7, 1, shot === 0 ? "#877081" : "#555772");
  }
  box(135, 91, 183, 20, "#212739");
  box(143, 73, 164, 21, "#333c55");
  box(153, 67, 150, 8, "#585d72");
  box(154, 67, 148, 2, "#807280");
  box(160, 75, 141, 31, "#62657a");
  box(160, 97, 141, 8, "#4f5369");
  for (let i = 0; i < 11; i++) {
    const x = 168 + i * 11;
    box(x, 79, 8, 13, "#353c55");
    box(x + 1, 80, 6, 8, shot === 0 ? lit[i % 4] : "#333c54");
    box(x + 1, 89, 6, 2, "#3c4158");
  }
  box(220, 88, 17, 17, "#2d314c");
  box(226, 88, 3, 18, "#8f7c84");
  box(224, 85, 8, 2, shot === 2 ? "#ffd18a" : "#78677d");
  if (shot === 2) {
    for (let i = 0; i < 8; i++)
      box(223 - i, 91 + i, 11 + i * 2, 1, i < 3 ? "#dd9b68" : "#af7d69");
    box(151, 81, 2, 8, "#f0c386");
    box(300, 81, 2, 8, "#f0c386");
    box(140, 98, 10, 9, "#6f7b80");
    box(138, 96, 14, 2, "#93948a");
    box(142, 100, 3, 2, "#efae73");
    box(148, 101, 1, 2, "#98b8a3");
  }
  box(0, 113, 320, 15, "#1b2839");
  for (let i = 0; i < 16; i++) {
    const x = (i * 43) % 320,
      y = 114 + ((i * 3) % 12);
    box(x, y, 3 + (i % 3) * 4, 1, "#384758");
  }
  for (let i = 0; i < 113; i++) {
    const x = (i * 91) % 320;
    const y = (i * 37) % 128;
    box(x, y, 1, 3 + (i % 5), i % 6 ? "#8294af66" : "#b9b0ac88");
    box(x - 1, y + 3, 1, 2, "#8b9ab44a");
  }
  return c.toDataURL();
}
