import { describe, expect, it } from "vitest";
import { GamepadInput } from "../src/game/gamepad";

const makePad = (index = 0, id = "Test pad", mapping: GamepadMappingType = "standard") => ({
  axes: [0, 0],
  buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
  connected: true,
  id,
  index,
  mapping,
});
const allClear = {
  interact: false, back: false, gadget: false, vision: false, pack: false, pause: false,
};
const idle = { axis: { x: 0, y: 0 }, run: false, pressed: allClear };

describe("standard gamepad input", () => {
  it("reports face and menu actions only on press edges, with independent hold-to-run", () => {
    const pad = makePad();
    const input = new GamepadInput(() => [null, pad]);
    expect(input.poll()).toEqual({ connected: true, ...idle });

    for (const index of [0, 1, 2, 3, 4, 5, 9]) pad.buttons[index].pressed = true;
    expect(input.poll()).toEqual({
      connected: true, axis: { x: 0, y: 0 }, run: true,
      pressed: { interact: true, back: true, gadget: true, vision: true, pack: true, pause: true },
    });
    expect(input.poll()).toEqual({ ...idle, connected: true, run: true });
    pad.buttons[0].pressed = pad.buttons[5].pressed = false;
    expect(input.poll().run).toBe(false);
    pad.buttons[0].pressed = true;
    expect(input.poll().pressed).toEqual({ ...allClear, interact: true });
  });

  it("filters analog drift, rescales usable stick travel, and caps diagonal speed", () => {
    const pad = makePad();
    const input = new GamepadInput(() => [pad]);
    pad.axes = [0.12, -0.08];
    expect(input.poll().axis).toEqual({ x: 0, y: 0 });
    pad.axes = [0.6, 0];
    expect(input.poll().axis.x).toBeCloseTo(0.5);
    pad.axes = [1, -1];
    const { x, y } = input.poll().axis;
    expect(x).toBeCloseTo(Math.SQRT1_2);
    expect(y).toBeCloseTo(-Math.SQRT1_2);
    expect(Math.hypot(x, y)).toBeCloseTo(1);
    pad.axes = [NaN, Infinity];
    expect(input.poll().axis).toEqual({ x: 0, y: 0 });
  });

  it("gives the D-pad priority and normalizes diagonal input", () => {
    const pad = makePad();
    const input = new GamepadInput(() => [pad]);
    pad.axes = [-1, 1];
    pad.buttons[12].pressed = true;
    pad.buttons[15].value = 1; // Some remapped devices expose an analog button value.
    const { x, y } = input.poll().axis;
    expect(x).toBeCloseTo(Math.SQRT1_2);
    expect(y).toBeCloseTo(-Math.SQRT1_2);
    pad.buttons[14].pressed = pad.buttons[13].pressed = true;
    expect(input.poll().axis).toEqual({ x: 0, y: 0 });
  });

  it("requires neutral after blur to avoid stale motion and repeated actions", () => {
    const pad = makePad();
    const input = new GamepadInput(() => [pad]);
    pad.axes[0] = 1;
    pad.buttons[5].pressed = pad.buttons[0].pressed = true;
    expect(input.poll()).toMatchObject({ axis: { x: 1 }, run: true, pressed: { interact: true } });
    input.reset();
    expect(input.poll()).toEqual({ connected: true, ...idle });
    pad.buttons[5].pressed = pad.buttons[0].pressed = false;
    expect(input.poll()).toEqual({ connected: true, ...idle });
    pad.axes[0] = 0;
    expect(input.poll()).toEqual({ connected: true, ...idle });
    pad.axes[1] = -1;
    pad.buttons[5].pressed = pad.buttons[0].pressed = true;
    expect(input.poll()).toMatchObject({ axis: { y: -1 }, run: true, pressed: { interact: true } });
  });

  it("stays on the selected controller and does not transfer a held input on swap or disconnect", () => {
    const first = makePad(1), replacement = makePad(0, "Other");
    let pads: Array<ReturnType<typeof makePad> | null> = [null, first];
    const input = new GamepadInput(() => pads);
    first.axes[1] = 1;
    expect(input.poll().axis.y).toBe(1);
    replacement.axes[0] = 1;
    pads = [replacement, first];
    expect(input.poll().axis.y).toBe(1);

    first.connected = false;
    expect(input.poll()).toEqual({ connected: true, ...idle });
    pads = [];
    expect(input.poll()).toEqual({ connected: false, ...idle });
    pads = [replacement];
    expect(input.poll()).toEqual({ connected: true, ...idle });
    replacement.axes[0] = 0;
    expect(input.poll()).toEqual({ connected: true, ...idle });
    replacement.axes[0] = -1;
    expect(input.poll().axis.x).toBe(-1);
  });

  it("degrades to keyboard/touch when unsupported, blocked, or unmapped", () => {
    const raw = makePad(0, "Unknown device", "");
    raw.buttons[0].pressed = true;
    expect(new GamepadInput(() => [raw]).poll()).toEqual({ connected: false, ...idle });
    expect(new GamepadInput(() => { throw new Error("Permissions policy blocked gamepad"); }).poll())
      .toEqual({ connected: false, ...idle });
  });
});
