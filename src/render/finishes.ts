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

export function decorateLandmarks(box: Box, decal: Decal) {
  // A picnic blanket passed down to the night shift. Low profile keeps both lounge routes open.
  decal(7.7, 1.25, 13.16, 2.2, 1.48, textile());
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
