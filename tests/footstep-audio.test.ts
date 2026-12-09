import { expect, it, vi } from "vitest";
import { Audio } from "../src/game/audio";

it("lowers walk, sprint and wet footsteps without reducing arrival and warning cues", () => {
  const samples: number[] = [];
  const audio = new Audio();
  const voice = vi.fn((_buffer, _bus, gain: number) => {
    samples.push(gain);
    return { source: { playbackRate: { value: 0 }, start: vi.fn() } };
  });
  Object.assign(audio, {
    muted: false, context: {state: "running"}, effects: {}, effectsBuffer: {}, voice,
  });
  for (const cue of ["walk", "run", "wet-step", "notice", "discover", "bark"] as const)
    audio.effect(cue);
  expect(samples).toEqual([.22, .30, .20, .65, .65, .65]);
});
