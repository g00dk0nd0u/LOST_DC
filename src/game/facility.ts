import { SIM } from "./tuning";
import type { State } from "./state";

const reserve = { radio: 31, cooling: 22, clinic: 16 } as const;

/** An abstract campus energy ledger measured in hours of essential operation. */
export function facility(s: State) {
  const c = s.campaign;
  const has = (flag: string) => c.flags.includes(flag);
  const allocation = has("reserve-cool")
    ? "cooling"
    : has("reserve-clinic")
      ? "clinic"
      : has("reserve-radio") || has("radio")
        ? "radio"
        : has("cool")
          ? "cooling"
          : "clinic";
  const fuelHours = Math.max(0, SIM.generatorMinutes - s.elapsed) / 60;
  const backupHours =
    c.day >= 3
      ? Math.max(
          0,
          reserve[allocation] -
            Math.max(0, s.elapsed - SIM.generatorMinutes) / 60,
        )
      : 0;
  const external = c.finished && c.ending === "restart";
  const source = external
    ? "external"
    : fuelHours > 0
      ? "generator"
      : backupHours > 0
        ? "reserve"
        : "offline";
  const essentials = source !== "offline";
  const cooling =
    source === "generator" ||
    external ||
    (source === "reserve" && allocation === "cooling");
  const communications =
    s.stage >= 2 &&
    (source === "generator" ||
      external ||
      (source === "reserve" && allocation !== "cooling"));
  const it = cooling && (source === "generator" || external);
  // The bath can use stored heat while the machinery is warm, never when completely isolated.
  const recovery = essentials && (cooling || has("cool"));
  return {
    fuelHours,
    backupHours,
    allocation,
    source,
    essentials,
    communications,
    cooling,
    it,
    recovery,
  };
}

export type Facility = ReturnType<typeof facility>;
export type Circuit = "independent" | "essential" | "cooling" | "it";
export function circuitLevel(power: Facility, circuit: Circuit) {
  if (circuit === "independent") return 1;
  if (!power.essentials) return 0;
  if (circuit === "cooling" && !power.cooling) return 0;
  if (circuit === "it" && !power.it) return 0;
  return power.source === "reserve"
    ? 0.48
    : power.source === "external"
      ? 1
      : 0.74;
}

export function machineryLevel(power: Facility, room?: string) {
  if (power.source === "offline") return 0;
  if (room === "generator") return power.source === "generator" ? 0.055 : 0;
  if (room === "mechanical")
    return power.source === "external" ? 0.077 : power.cooling ? 0.03 : 0;
  if (room === "hall-b" || room === "hall-c" || room === "hall-d")
    return power.it ? (room === "hall-c" ? .037 : .028) : 0;
  if (room && /^M-[A-D]$/.test(room)) return power.cooling ? .034 : 0;
  if (room && /^[EU]-[A-D]$/.test(room)) return power.source === "reserve" ? .012 : .022;
  if (room === "hall")
    return power.it ? (power.source === "external" ? 0.077 : 0.046) : 0;
  if (room === "electrical" || room === "battery")
    return power.source === "reserve" ? 0.012 : 0.025;
  return 0;
}
