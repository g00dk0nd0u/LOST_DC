type Axis = Readonly<{ x: number; y: number }>;
type Buttons = Readonly<{
  interact: boolean;
  back: boolean;
  gadget: boolean;
  vision: boolean;
  pack: boolean;
  pause: boolean;
}>;

export type GamepadFrame = Readonly<{
  connected: boolean;
  axis: Axis;
  run: boolean;
  pressed: Buttons;
}>;

type Pad = Pick<Gamepad, "axes" | "buttons" | "connected" | "id" | "index" | "mapping">;
type ReadPads = () => ArrayLike<Pad | null>;

// https://www.w3.org/TR/gamepad/#remapping
const buttonIndex = {
  interact: 0, // A / Cross, bottom face button
  back: 1,     // B / Circle, right face button
  gadget: 2,   // X / Square, left face button
  vision: 3,   // Y / Triangle, top face button
  pack: 4,     // LB / L1
  run: 5,      // RB / R1
  pause: 9,    // Menu / Options
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;
const mappedButtons = Object.values(buttonIndex);
const deadzone = 0.2;
const zero: Axis = { x: 0, y: 0 };
const none: Buttons = { interact: false, back: false, gadget: false, vision: false, pack: false, pause: false };
const idle: GamepadFrame = { connected: true, axis: zero, run: false, pressed: none };
const disconnected: GamepadFrame = { ...idle, connected: false };

const readBrowserPads: ReadPads = () =>
  typeof navigator !== "undefined" && typeof navigator.getGamepads === "function"
    ? navigator.getGamepads()
    : [];

const axisValue = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;

function movement(x: number, y: number, threshold: number): Axis {
  const length = Math.hypot(x, y);
  if (length <= threshold) return zero;
  const strength = (Math.min(1, length) - threshold) / (1 - threshold);
  return { x: x * strength / length, y: y * strength / length };
}

const bit = (index: number) => 1 << index;

/** One standard-layout controller. Poll exactly once per animation frame. */
export class GamepadInput {
  private savedPad: Pick<Pad, "id" | "index"> | null = null;
  private previous = 0;
  private waitingForNeutral = false;

  constructor(private readonly readPads: ReadPads = readBrowserPads) {}

  /** After blur/visibility loss, require release before accepting input again. */
  reset(): void {
    this.previous = 0;
    this.waitingForNeutral = true;
  }

  private read(): Pad | null {
    try {
      const pads = this.readPads();
      let first: Pad | null = null;
      for (let i = 0; i < pads.length; i++) {
        const pad = pads[i];
        // Unmapped pads can swap physical controls; guessing is worse than
        // keeping keyboard/touch active.
        if (!pad?.connected || pad.mapping !== "standard") continue;
        if (pad.index === this.savedPad?.index && pad.id === this.savedPad.id) return pad;
        first ??= pad;
      }
      return first;
    } catch {
      // Unsupported or permission-blocked browser contexts should be inert.
      return null;
    }
  }

  poll(): GamepadFrame {
    const pad = this.read();
    if (!pad) {
      if (this.savedPad) this.reset();
      this.savedPad = null;
      return disconnected;
    }
    if (pad.index !== this.savedPad?.index || pad.id !== this.savedPad.id) {
      if (this.savedPad) this.reset();
      this.savedPad = { id: pad.id, index: pad.index };
    }

    let held = 0;
    for (const i of mappedButtons) {
      const button = pad.buttons[i];
      if (button?.pressed || (button?.value ?? 0) > 0.55) held |= bit(i);
    }
    const isHeld = (i: number) => Boolean(held & bit(i));
    const up = isHeld(buttonIndex.up);
    const down = isHeld(buttonIndex.down);
    const left = isHeld(buttonIndex.left);
    const right = isHeld(buttonIndex.right);
    const stick = movement(axisValue(pad.axes[0]), axisValue(pad.axes[1]), deadzone);
    const axis = up || down || left || right
      ? movement(Number(right) - Number(left), Number(down) - Number(up), 0)
      : stick;

    if (this.waitingForNeutral) {
      if (!held && stick.x === 0 && stick.y === 0) this.waitingForNeutral = false;
      return idle;
    }

    const newlyPressed = held & ~this.previous;
    this.previous = held;
    const justPressed = (i: number) => Boolean(newlyPressed & bit(i));
    return {
      connected: true,
      axis,
      run: isHeld(buttonIndex.run),
      pressed: {
        interact: justPressed(buttonIndex.interact),
        back: justPressed(buttonIndex.back),
        gadget: justPressed(buttonIndex.gadget),
        vision: justPressed(buttonIndex.vision),
        pack: justPressed(buttonIndex.pack),
        pause: justPressed(buttonIndex.pause),
      },
    };
  }
}
