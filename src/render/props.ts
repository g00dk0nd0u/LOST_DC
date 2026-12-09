import * as T from "three";
import { canvas, equipmentFace, texture } from "./assets";
import type { Prop } from "../data/world";

export type Box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
) => void;
export type Decal = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  art: T.Texture,
  turn?: number,
  flat?: boolean,
) => void;

export function sign(text: string, border = "#ddb584", bg = "#30324d") {
  const c = canvas(96, 24),
    p = c.getContext("2d")!;
  p.fillStyle = border;
  p.fillRect(0, 0, 96, 24);
  p.fillStyle = bg;
  p.fillRect(2, 2, 92, 20);
  p.fillStyle = "#ffe8bc";
  p.font = "bold 10px monospace";
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.fillText(text, 48, 12, 86);
  return texture(c);
}

export function furniture(box: Box, decal: Decal, props: Prop[]) {
  const faces = new Map<string, T.Texture>();
  for (const p of props) {
    const { w, d, kind } = p,
      x = p.x + w / 2,
      z = p.z + d / 2;
    const b = (
      dx: number,
      y: number,
      dz: number,
      a: number,
      h: number,
      l: number,
      c: string,
    ) => box(x + dx, y, z + dz, a, h, l, c);
    b(0, 0.026, 0.12, w + 0.15, 0.02, d + 0.19, "#2b2c48");
    if (kind === "transit-cover") {
      // Tall opaque cases rather than low boxes: the silhouette matches the
      // solid footprint used by movement and the enemy light.
      const tone = p.color ?? "#647a73";
      b(0, .065, 0, w, .13, d, "#333349");
      b(0, .92, 0, w, 1.58, d, tone);
      for (const y of [.22, .95, 1.72])
        b(0, y, 0, w + .035, .075, d + .035, "#3c3a4d");
      for (const edge of [-1, 1]) {
        b(edge * (w / 2 - .09), .92, d / 2 + .024, .105, 1.43, .035, "#cfa473");
        for (const y of [.81, 1.52])
          b(edge * w * .24, y, d / 2 + .026, .14, .11, .04, "#b9bbc0");
      }
      b(0, 1.26, d / 2 + .026, Math.min(w * .32, .43), .16, .035, "#dec394");
      continue;
    }
    if (kind === "rack-row") {
      const count = 9, pitch = w/count;
      const face = faces.get("server") ?? equipmentFace("server");
      faces.set("server",face);
      b(0,1.3,0,w,2.5,d,"#35475a");
      for(let i=0;i<count;i++) {
        const offset=(i+.5)*pitch-w/2;
        b(offset,2.61,0,pitch-.035,.1,d,"#687988");
        b(offset,2.28,d/2+.025,.27,.09,.03,i%3===0?"#d4b16d":"#a0bbb9");
        decal(x+offset,1.34,z+d/2+.012,pitch-.05,2.25,face);
      }
      continue;
    }
    if (kind === "cart") {
      // Tagged antistatic transit cases sit on the deck, within the cart footprint.
      b(-w*.14,1.10,0,w*.44,.20,d*.73,"#535d77");
      b(-w*.14,1.21,0,w*.45,.04,d*.73,"#83939e");
      b(-w*.14,1.12,d*.375,w*.22,.06,.03,"#d2af73");
    }
    if (kind === "bearing") {
      b(0, 0.13, 0, w, 0.21, d, "#575e78");
      for (let i = 0; i < 5; i++)
        b(
          0,
          0.28 + i * 0.13,
          0,
          w * 0.8,
          0.095,
          d * 0.8,
          i % 2 ? "#766a88" : "#34364c",
        );
      b(0, 0.95, 0, w * 0.95, 0.22, d * 0.94, "#8791a3");
      for (const dx of [-0.51, 0.51])
        for (const dz of [-0.51, 0.51])
          b(dx, 1.09, dz, 0.13, 0.11, 0.13, "#bca5aa");
    } else if (kind === "bath") {
      b(0, 0.2, 0, w, 0.33, d, "#a595a0");
      b(0, 0.38, 0, w - 0.31, 0.024, d - 0.32, "#6d9b9e");
      b(0, 0.41, 0, w * 0.7, 0.03, d * 0.55, "#83a9a7");
      for (const edge of [-1, 1]) {
        b(edge * w * 0.47, 0.45, 0, 0.19, 0.17, d, "#b5a1a5");
        b(0, 0.45, edge * d * 0.45, w, 0.16, 0.18, "#b5a1a5");
      }
      for (const dx of [-0.9, 0.2, 0.9])
        b(dx, 0.44, dx * 0.23, 0.47, 0.011, 0.037, "#b1d4c0");
    } else if (kind === "car") {
      const paint = x < -20 ? "#7789a7" : "#b37475";
      b(0, 0.51, 0, w * 0.91, 0.65, d, paint);
      b(0, 0.94, -d * 0.12, w * 0.65, 0.55, d * 0.56, "#809bab");
      b(0, 1.23, -d * 0.09, w * 0.68, 0.13, d * 0.43, paint);
      for (const k of [-1, 1])
        for (const end of [-1, 1]) {
          b(k * w * 0.44, 0.25, end * d * 0.29, 0.28, 0.46, 0.49, "#343448");
          b(
            k * w * 0.34,
            0.53,
            end * d * 0.51,
            0.38,
            0.13,
            0.05,
            end > 0 ? "#da967e" : "#e6cdb5",
          );
        }
      continue;
    }
    if (kind === "tank") {
      b(0, 0.14, 0, w, 0.22, d, "#838080");
      for (const x of [-0.29, 0.29])
        b(x * w, 0.57, 0, 0.28, 0.99, d * 0.63, "#77717a");
      b(0, 1.05, 0, w * 0.88, 1.15, d * 0.71, "#888595");
      b(0, 1.26, 0, w * 0.93, 0.72, d * 0.87, "#aaa29d");
      b(0, 1.57, 0, w * 0.82, 0.29, d * 0.62, "#b5aaa0");
      for (const k of [-1, 1])
        b(k * w * 0.35, 1.3, 0, 0.16, 0.69, d * 0.89, "#615f74");
      b(-0.24, 1.78, -0.17, 0.61, 0.35, 0.51, "#6f7884");
      decal(x, 1.22, z + d * 0.444, 1.1, 0.31, sign("FUEL", "#e9b679"));
      continue;
    }
    if (kind === "generator" || kind === "gis") {
      const gis = kind === "gis",
        body = gis ? "#768b92" : "#788870";
      b(0, 0.24, 0, w, 0.32, d, "#535575");
      b(0, 0.91, 0, w * 0.89, 1.2, d * 0.9, body);
      b(0, 1.54, 0, w * 0.94, 0.15, d * 0.94, gis ? "#acb6ae" : "#bcc097");
      if (gis) {
        for (const u of [-0.28, 0, 0.28]) {
          b(w * u, 1.84, -d * 0.03, 0.18, 0.53, 0.26, "#adb9b3");
          for (let i = 0; i < 3; i++)
            b(w * u, 1.66 + i * 0.12, -d * 0.03, 0.27, 0.053, 0.35, "#53687d");
          b(w * u, 2.17, -d * 0.03, 0.25, 0.17, 0.27, "#c4bd9f");
        }
      } else {
        for (let i = 0; i < 5; i++)
          b(0, 0.64 + i * 0.13, d * 0.46, w * 0.65, 0.052, 0.05, "#3f525d");
        b(w * 0.32, 1.73, -d * 0.26, 0.2, 0.33, 0.21, "#736e6b");
        b(w * 0.32, 1.91, -d * 0.37, 0.23, 0.12, 0.45, "#72666f");
        b(-w * 0.37, 1.37, d * 0.46, 0.12, 0.14, 0.07, "#f7c582");
      }
      decal(
        x,
        1.35,
        z + d * 0.464,
        Math.min(w * 0.6, 1.02),
        0.25,
        sign(gis ? "GIS" : "GEN"),
      );
      continue;
    }
    if (
      [
        "rack",
        "network",
        "server",
        "gpu",
        "vending",
        "power",
        "ups",
        "cooling",
        "charger",
      ].includes(kind)
    ) {
      const h =
        kind === "charger"
          ? 0.84
          : kind === "cooling"
            ? 1.66
            : kind === "network"
              ? 2.12
              : 2.36;
      const color: Record<string, string> = {
        network: "#536983",
        gpu: "#606079",
        server: "#555e78",
        vending: "#a96362",
        power: "#8d9b90",
        ups: "#74647b",
        cooling: "#5d8588",
        charger: "#678275",
      };
      const tone = color[kind] || "#626e81";
      b(0, 0.1, 0, w * 0.89, 0.19, d * 0.89, "#292a43");
      b(0, h / 2 + 0.13, 0, w, h, d, tone);
      b(0, h + 0.18, 0, w + 0.055, 0.1, d + 0.055, "#9ba1a7");
      for (const side of [-1, 1])
        b(side * w * 0.44, h / 2 + 0.13, d * 0.51, 0.075, h, 0.07, "#34354b");
      if (!faces.has(kind))
        faces.set(kind, equipmentFace(kind === "charger" ? "ups" : kind));
      decal(
        x,
        h * 0.5 + 0.12,
        z + d * 0.505,
        w * 0.9,
        h * 0.89,
        faces.get(kind)!,
      );
      if (["server", "gpu", "rack", "network"].includes(kind)) {
        for (let i = 0; i < 4; i++)
          b(
            w * 0.505,
            h * 0.67 - i * 0.21,
            0,
            0.025,
            0.036,
            d * 0.76,
            "#31394f",
          );
        b(0, h + 0.24, 0, w * 0.6, 0.035, d * 0.73, "#343952");
        if (kind === "gpu")
          for (const k of [-0.26, 0.26])
            b(k * w, h + 0.3, 0, w * 0.14, 0.12, d * 0.78, "#c38069");
      }
      if (kind === "cooling")
        for (const k of [-1, 1]) {
          b(
            w * 0.26 * k,
            h + 0.32,
            0,
            0.16,
            0.36,
            0.16,
            k < 0 ? "#d38d6f" : "#8ababb",
          );
          b(
            w * 0.26 * k,
            h + 0.52,
            -d * 0.3,
            0.16,
            0.16,
            d * 0.7,
            k < 0 ? "#d38d6f" : "#8ababb",
          );
          b(w * 0.26 * k, h + 0.47, -0.12, 0.28, 0.13, 0.26, "#b9a785");
        }
      if (kind === "charger")
        decal(x, 0.68, z + d * 0.51, w * 0.75, 0.24, sign("CHARGE", "#a4bd96"));
      continue;
    }
    if (kind === "plant") {
      b(0, 0.24, 0, w * 0.68, 0.48, d * 0.68, "#b97863");
      b(0, 0.49, 0, w * 0.79, 0.1, d * 0.79, "#e9a780");
      b(0, 0.59, 0, w * 0.59, 0.11, d * 0.59, "#51405a");
      b(0, 0.89, 0, 0.11, 0.62, 0.12, "#5e775f");
      for (const [u, v, t] of [
        [-0.26, 0.86, 0],
        [0.22, 1.08, 0.14],
        [0.03, 1.3, -0.15],
        [-0.17, 1.18, -0.22],
        [0.3, 0.84, -0.25],
      ]) {
        b(u, v, t, 0.45, 0.26, 0.43, "#478579");
        b(u - 0.07, v + 0.14, t, 0.24, 0.08, 0.29, "#8abb88");
      }
      continue;
    }
    if (kind === "crate" || kind === "cart") {
      const cart = kind === "cart",
        h = cart ? 0.64 : 1.12;
      for (const side of [-1, 1])
        for (const t of [-1, 1])
          b(
            side * w * 0.38,
            0.13,
            t * d * 0.38,
            0.17,
            0.26,
            0.19,
            cart ? "#424b67" : "#85705f",
          );
      b(0, 0.27, 0, w, 0.16, d, cart ? "#8fb7ac" : "#b48763");
      b(
        0,
        h / 2 + 0.32,
        0,
        w * 0.92,
        h,
        d * 0.89,
        cart ? "#697c8f" : "#a97c61",
      );
      b(0, h + 0.32, 0, w, 0.08, d, cart ? "#b1cab9" : "#d7a67a");
      for (const off of [-0.34, 0.34])
        b(
          off * w,
          h / 2 + 0.32,
          d * 0.45,
          0.14,
          h,
          0.045,
          cart ? "#98c4b4" : "#d8ab7b",
        );
      b(0.13, h * 0.63 + 0.33, d * 0.46, w * 0.3, 0.18, 0.05, "#ead4a1");
      if (cart) {
        b(0, 1.39, -d * 0.46, w, 0.09, 0.08, "#a7c0b8");
        for (const k of [-1, 1])
          b(w * 0.45 * k, 1, -d * 0.46, 0.09, 0.76, 0.09, "#90acaa");
      }
      continue;
    }
    if (kind === "seat") {
      b(0, 0.38, 0, 0.12, 0.74, 0.12, "#555473");
      b(0, 0.12, 0, w * 0.83, 0.12, 0.15, "#31374e");
      b(0, 0.63, 0, w * 0.78, 0.22, d * 0.72, "#6d8b91");
      b(0, 1, -d * 0.3, w * 0.78, 0.6, 0.2, "#80aaa1");
      b(0, 1.26, -d * 0.3, w * 0.72, 0.08, 0.22, "#b4c7b6");
      continue;
    }
    if (kind === "sofa") {
      b(0, 0.39, 0, w, 0.64, d, "#a76577");
      b(0, 0.95, -d * 0.33, w, 1.12, 0.33, "#ab6570");
      b(0, 1.49, -d * 0.34, w, 0.12, 0.36, "#dfa38d");
      for (const k of [-1, 0, 1])
        b(w * 0.28 * k, 0.68, d * 0.12, w * 0.27, 0.18, d * 0.54, "#d78d85");
      for (const k of [-1, 1])
        b(w * 0.46 * k, 0.78, 0, w * 0.12, 0.59, d, "#c68181");
      b(-w * 0.22, 0.92, -0.26, w * 0.25, 0.36, 0.25, "#f4c386");
      continue;
    }
    if (kind === "screens") {
      b(0, 1.75, 0, w, 1.6, d, "#394967");
      for (let i = 0; i < 5; i++) {
        const dx = w * (i / 5 - 0.4);
        b(dx, 1.76, d * 0.51, w * 0.175, 1.18, 0.12, "#25354f");
        b(dx, 1.76, d * 0.6, w * 0.147, 0.92, 0.03, "#638384");
        for (let j = 0; j < 3; j++)
          b(
            dx - w * 0.026,
            1.52 + j * 0.24,
            d * 0.64,
            w * (0.05 + ((i + j) % 3) * 0.017),
            0.05,
            0.015,
            "#b0c9a7",
          );
        b(dx + w * 0.06, 1.28, d * 0.64, 0.045, 0.05, 0.026, "#f1c480");
      }
      continue;
    }
    const table = kind === "table",
      kitchen = kind === "kitchen",
      h = table ? 0.54 : kitchen ? 0.92 : 0.89;
    const top = table ? "#d5ad82" : kitchen ? "#b9bfb4" : "#aa968c";
    for (const off of [-0.38, 0.38])
      b(w * off, h / 2, 0, w * 0.1, h, d * 0.8, "#686079");
    b(0, h, 0, w, 0.18, d, top);
    b(0, h - 0.09, d * 0.44, w, 0.12, 0.13, "#796778");
    if (!table && !kitchen) {
      b(-w * 0.12, h + 0.36, -d * 0.13, w * 0.38, 0.47, 0.17, "#363952");
      b(-w * 0.12, h + 0.39, -d * 0.045, w * 0.31, 0.33, 0.024, "#6a918a");
      b(-w * 0.16, h + 0.39, -d * 0.035, w * 0.17, 0.037, 0.02, "#a1bd9e");
      b(-w * 0.15, h + 0.11, d * 0.2, w * 0.31, 0.055, d * 0.24, "#cbc7af");
    }
    if (kitchen) {
      b(0, 0.45, 0, w * 0.9, 0.88, d * 0.93, "#6c8d8d");
      b(0.13, 1.16, -0.37, 0.47, 0.4, 0.5, "#d8bf98");
      b(0.13, 1.37, -0.37, 0.2, 0.1, 0.2, "#a68970");
      b(0.37, 1.19, -0.37, 0.12, 0.28, 0.17, "#654e61");
    }
    // Forgotten cups, a folded dispatch sheet, and a mess of somebody's lunch.
    b(
      w * 0.27,
      h + 0.19,
      d * 0.21,
      0.19,
      0.24,
      0.19,
      table ? "#86a9a5" : "#eee3bd",
    );
    b(w * 0.27 + 0.115, h + 0.2, d * 0.21, 0.11, 0.09, 0.07, "#d2b895");
    b(w * 0.1, h + 0.104, d * 0.21, 0.24, 0.03, 0.22, "#ede4bb");
    if (table) {
      b(-w * 0.23, h + 0.11, 0, 0.7, 0.055, 0.48, "#976d74");
      b(-w * 0.27, h + 0.18, 0, 0.24, 0.14, 0.25, "#e8bf7b");
    }
  }
}
