import { blocked } from "../data/world";
export function pathfind(
  from: [number, number],
  to: [number, number],
): [number, number][] {
  const size = 0.5,
    key = (x: number, z: number) => `${x},${z}`,
    sx = Math.round(from[0] / size),
    sz = Math.round(from[1] / size),
    tx = Math.round(to[0] / size),
    tz = Math.round(to[1] / size);
  if (blocked(tx * size, tz * size)) return [];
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
      if (!seen.has(k) && !blocked(nx * size, nz * size)) {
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
  return out.reverse();
}
