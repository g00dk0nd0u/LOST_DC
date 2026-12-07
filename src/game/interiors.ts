import type { Interior } from "../data/interiors";
import type { Point } from "../data/world";

/** Residents move between the service counter and common area with the daily shift. */
export function interiorResident(interior: Interior, day: number): Point {
  return day % 2 === 0 ? { x: interior.origin + 7, z: 6.4 } : { x: interior.origin + 10, z: 5.7 };
}

/** The store and diner shorten their public hours as supplies run low. */
export function shopHours(interior: Interior, day: number, minute: number) {
  if (interior.theme !== 'shop' && interior.theme !== 'restaurant') return null;
  const open = (day >= 5 ? 9 : 7) * 60;
  const close = (day >= 5 ? 16 : 20) * 60;
  return { open, close, available: minute >= open && minute < close,
    wait: minute < open ? open-minute : 1440-minute+open };
}
