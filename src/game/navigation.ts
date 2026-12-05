import { blocked, clearLine, radius, type Rect } from "../data/world";
export function pathfind(
  from: [number, number],
  to: [number, number],
  extra: readonly Rect[] = [],
): [number, number][] {
  const size = 0.5,
    key = (x: number, z: number) => `${x},${z}`,
    sx = Math.round(from[0] / size),
    sz = Math.round(from[1] / size),
    tx = Math.round(to[0] / size),
    tz = Math.round(to[1] / size);
  if (blocked(tx * size, tz * size, radius, extra)) return [];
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
        radius + 0.015,
      )
    )
      j--;
    start = out[j];
    points.push(start);
    i = j + 1;
  }
  return points;
}
