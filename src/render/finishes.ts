import { canvas, texture } from "./assets";
import type { Decal, Box } from "./props";

const swatches: Record<
  string,
  { base: string; ink: string; pale: string; accent: string; rows: string[] }
> = {
  hall: {
    base: "#9ba8bc",
    ink: "#626d86",
    pale: "#ccd5e2",
    accent: "#8599af",
    rows: [
      "iiiiiiii",
      "ip......",
      "ip.aa.a.",
      "ip..a...",
      "ip...a..",
      "ip.a..a.",
      "ip......",
      "i.......",
    ],
  },
  lounge: {
    base: "#dbbb9a",
    ink: "#8a626e",
    pale: "#f0d6b1",
    accent: "#b27f75",
    rows: [
      "iiiiiiii",
      "pppppppp",
      "....a...",
      "a......a",
      "iiiiiiii",
      "pppppppp",
      "..a.....",
      ".....a..",
    ],
  },
  records: {
    base: "#d4b384",
    ink: "#9a766d",
    pale: "#e6ce9b",
    accent: "#af8c75",
    rows: [
      "iiiiiiii",
      "ip.pppp.",
      ".p......",
      "ip..a..a",
      "i.......",
      "...a...a",
      "i.......",
      "i....a..",
    ],
  },
  isolation: {
    base: "#a3a4bc",
    ink: "#5b5575",
    pale: "#c0b5cf",
    accent: "#8585a7",
    rows: [
      "iiiiiiii",
      "i.pppp.i",
      "i.p..p.i",
      "i.p.a..i",
      "i..a.p.i",
      "i.p..p.i",
      "i.pppp.i",
      "iiiiiiii",
    ],
  },
  yard: {
    base: "#969cae",
    ink: "#5e6579",
    pale: "#a7b6c5",
    accent: "#75839b",
    rows: [
      ".....a..",
      ".......p",
      "a.......",
      "..i.a...",
      "......a.",
      ".a......",
      "..p.....",
      ".....i..",
    ],
  },
};
export function finish(kind: string) {
  const key =
    kind === "bench" ? "records" : kind === "roadside" ? "yard" : kind;
  const art = swatches[key];
  if (!art) return;
  const tile = canvas(32, 32),
    p = tile.getContext("2d")!;
  const colors: Record<string, string> = {
    i: art.ink,
    p: art.pale,
    a: art.accent,
    ".": art.base,
  };
  art.rows.forEach((row, z) =>
    [...row].forEach((pixel, x) => {
      p.fillStyle = colors[pixel];
      p.fillRect(x * 4, z * 4, 4, 4);
    }),
  );
  return texture(tile);
}

function textile() {
  const design = [
    "bbbbbbbbbbbbbbbb",
    "brrrrrrrrrrrrrrb",
    "brpppppppppppprb",
    "brpgrgppgrgrprb",
    "brprggrrgggrprb",
    "brpggrggrggrprb",
    "brpgrgssgrgrprb",
    "brpprgsgrgppprb",
    "brpprgrsrgppprb",
    "brpgrgssgrgrprb",
    "brpggrggrggrprb",
    "brprggrrgggrprb",
    "brpgrgppgrgrprb",
    "brpppppppppppprb",
    "brrrrrrrrrrrrrrb",
    "bbbbbbbbbbbbbbbb",
  ];
  const c = canvas(48, 48),
    p = c.getContext("2d")!;
  const colors: Record<string, string> = {
    b: "#311f3f",
    r: "#a95065",
    p: "#e5ad82",
    g: "#477e76",
    s: "#f0ce9b",
  };
  design.forEach((row, y) =>
    [...row].forEach((v, x) => {
      p.fillStyle = colors[v];
      p.fillRect(x * 3, y * 3, 3, 3);
    }),
  );
  return texture(c);
}

function panel(kind: "bus" | "terminal" | "array") {
  const c = canvas(64, 40),
    p = c.getContext("2d")!;
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    p.fillStyle = color;
    p.fillRect(x, y, w, h);
  };
  fill("#211d31", 0, 0, 64, 40);
  fill(
    kind === "bus" ? "#bc8373" : kind === "terminal" ? "#b89a7c" : "#4b4b66",
    2,
    2,
    60,
    36,
  );
  if (kind === "bus") {
    fill("#e4d3af", 4, 5, 56, 20);
    fill("#76506a", 4, 26, 56, 9);
    p.fillStyle = "#553c55";
    p.font = "bold 10px sans-serif";
    p.textAlign = "center";
    p.fillText("谷のりば", 32, 18, 50);
    for (let x = 7; x < 60; x += 8) fill("#d7aa93", x, 29, 4, 2);
  } else if (kind === "terminal") {
    fill("#312b3d", 6, 5, 52, 28);
    fill("#566b61", 9, 8, 46, 22);
    for (let y = 11; y < 28; y += 4)
      fill("#9ec79d", 14, y, 34 - (y % 5) * 3, 1);
    fill("#d9946e", 53, 35, 4, 1);
  } else {
    fill("#262f46", 5, 6, 54, 26);
    for (let y = 9; y < 31; y += 4)
      for (let x = 9; x < 57; x += 4)
        if ((x + y) % 7 < 3)
          fill((x + y) % 3 ? "#7b9b99" : "#918ca5", x, y, 2, 2);
    fill("#b8a58e", 8, 34, 7, 1);
  }
  return texture(c);
}

export function decorateLandmarks(box: Box, decal: Decal) {
  // A picnic blanket passed down to the night shift. Low profile keeps both lounge routes open.
  const weave = textile();
  decal(7.7, 1.25, 13.16, 2.2, 1.48, weave);
  decal(4.15, 0.091, 18.36, 3.9, 2.45, weave, 0, true);
  // Sign sits under the shelter roof, with ribs at the eave.
  decal(-33.2, 2.27, 8.72, 2.4, 0.74, panel("bus"));
  for (let x = -36.65; x < -29.5; x += 0.46)
    box(x, 2.97, 7.61, 0.075, 0.044, 2.28, "#9aa7bb");
  // Raised rack bundles. All geometry stays above the walkable aisle.
  for (const z of [4.05, 8.05]) {
    box(37, 2.91, z, 7.25, 0.13, 0.44, "#6c7493");
    box(37, 3.02, z - 0.12, 7.23, 0.08, 0.067, "#a57e87");
    box(37, 3.03, z + 0.09, 7.23, 0.072, 0.072, "#788db4");
    for (const x of [34, 36, 38, 40]) {
      box(x, 2.72, z, 0.19, 0.38, 0.22, "#ac9caf");
      box(x, 2.98, z, 0.31, 0.075, 0.57, "#b4a6a0");
    }
  }
  const crt = panel("terminal");
  for (const x of [193, 195.85, 201.5]) {
    box(x, 1.43, 2.01, 1.12, 0.71, 0.8, "#a28882");
    box(x, 1.82, 1.96, 0.97, 0.12, 0.67, "#c2a287");
    decal(x, 1.46, 2.42, 0.97, 0.61, crt);
  }
  decal(159.1, 1.45, 0.025, 4.45, 1.08, panel("array"));

  // Wet road markings and amber reflectors, painted flush with the road.
  for (const x of [-37.7, -29.8, -28.5, -27.2]) {
    box(x, 0.063, 10.86, 0.58, 0.009, 0.11, "#e4bf8d");
    box(x + 0.14, 0.048, 10.98, 0.36, 0.006, 0.046, "#739bb1");
  }
  // Working notes, the console shell and the lab's external power indicator.
  box(193.18, 0.101, 5.0, 0.52, 0.035, 0.36, "#ad97a9");
  box(193.18, 0.13, 4.97, 0.28, 0.018, 0.17, "#94c4ae");
  box(193.03, 0.132, 5.09, 0.09, 0.02, 0.04, "#3b3156");
  box(192.64, 0.109, 5.31, 0.38, 0.012, 0.27, "#d0a778");
  box(192.64, 0.118, 5.3, 0.29, 0.006, 0.025, "#676576");
  // Isolation joint markings form a visible boundary for the late encounter.
  for (let z = 2.1; z < 6; z += 0.48) {
    box(160.55, 0.034, z, 0.13, 0.008, 0.28, "#7375a9");
    box(161.0, 0.037, z, 0.11, 0.008, 0.26, "#ae977e");
  }
}
