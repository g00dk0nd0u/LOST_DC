import { interiorAt } from "../data/interiors";
import { districtAt } from "../data/region";
import { blocked, clearLine, radius, type Rect } from "../data/world";
export function pathfind(
  from: [number, number],
  to: [number, number],
  extra: readonly Rect[] = [],
): [number, number][] {
  if (interiorAt(...from) !== interiorAt(...to)) return [];
  if (districtAt(...from) !== districtAt(...to)) return [];
  const size = 0.5;
  const key = (x: number, z: number) => `${x},${z}`;
  const origin = { x: from[0], z: from[1] };
  const rounded = [Math.round(origin.x / size), Math.round(origin.z / size)];
  const tx = Math.round(to[0] / size),
    tz = Math.round(to[1] / size);
  if (blocked(tx * size, tz * size, radius, extra)) return [];
  // A legal world position can round inside a cabinet or a closed doorway.
  // Connect the exact starting point to a clear grid node before traversing edges.
  let seed: { x: number; z: number; d: number } | undefined;
  for (let dz = -2; dz <= 2; dz++)
    for (let dx = -2; dx <= 2; dx++) {
      const x = rounded[0] + dx,
        z = rounded[1] + dz;
      const point = { x: x * size, z: z * size };
      const d = (point.x - origin.x) ** 2 + (point.z - origin.z) ** 2;
      if (
        (!seed || d < seed.d) &&
        !blocked(point.x, point.z, radius, extra) &&
        clearLine(origin, point, extra, radius)
      )
        seed = { x, z, d };
    }
  if (!seed) return [];
  const { x: sx, z: sz } = seed;
  const open = [[sx, sz]],
    seen = new Set([key(sx, sz)]),
    prev = new Map<string, [number, number]>();
  let found = false;
  for (let i = 0; i < open.length && i < 6000; i++) {
    const [x, z] = open[i];
    if (x === tx && z === tz) {
      found = true;
      break;
    }
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx,
        nz = z + dz,
        k = key(nx, nz);
      if (
        !seen.has(k) &&
        !blocked(nx * size, nz * size, radius, extra) &&
        clearLine(
          { x: x * size, z: z * size },
          { x: nx * size, z: nz * size },
          extra,
          radius,
        )
      ) {
        seen.add(k);
        prev.set(k, [x, z]);
        open.push([nx, nz]);
      }
    }
  }
  if (!found) return [];
  const out: [number, number][] = [];
  let x = tx,
    z = tz;
  while (x !== sx || z !== sz) {
    out.push([x * size, z * size]);
    [x, z] = prev.get(key(x, z))!;
  }
  if (seed.d > 1e-8) out.push([sx * size, sz * size]);
  out.reverse();
  const points: [number, number][] = [];
  let start = from;
  for (let i = 0; i < out.length;) {
    let j = Math.min(i + 12, out.length - 1);
    while (
      j > i &&
      !clearLine(
        { x: start[0], z: start[1] },
        { x: out[j][0], z: out[j][1] },
        extra,
        radius,
      )
    )
      j--;
    start = out[j];
    points.push(start);
    i = j + 1;
  }
  return points;
}
