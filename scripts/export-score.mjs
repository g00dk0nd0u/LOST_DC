// Export the exact game score and note envelopes without browser capture.
import { writeFile } from "node:fs/promises";
import { arrange, score, sections } from "../src/data/score.ts";

const names = process.argv.slice(2);
if (!names.length)
  throw new Error("Supply score cue names, such as title ethan array");
const rate = 22050;
for (const name of names) {
  if (!Object.hasOwn(score, name)) throw new Error(`Unknown cue ${name}`);
  const cue = score[name];
  const count = sections(name).length * cue.melody.length;
  const signal = new Float32Array(Math.ceil(rate * (count + 0.9) * cue.beat));
  for (let beat = 0; beat < count; beat++) {
    for (const tone of arrange(name, beat)) {
      const start = Math.round((beat + tone.delay) * cue.beat * rate);
      const length = Math.floor(tone.length * cue.beat * rate);
      const hz = 440 * 2 ** ((tone.note - 69) / 12);
      for (let i = 0; i < length && start + i < signal.length; i++) {
        const t = i / rate,
          phase = (t * hz) % 1;
        const wave =
          tone.wave === "sine"
            ? Math.sin(phase * 2 * Math.PI)
            : tone.wave === "triangle"
              ? 1 - 4 * Math.abs(phase - 0.5)
              : phase < 0.5
                ? 1
                : -1;
        const attack = Math.min(1, t / 0.013);
        const fade = 0.001 ** Math.max(0, (i / length - 0.05) / 0.95);
        signal[start + i] += attack * fade * wave * tone.gain;
      }
    }
  }
  const out = Buffer.alloc(44 + signal.length * 2);
  out.write("RIFF");
  out.writeUInt32LE(out.length - 8, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(signal.length * 2, 40);
  signal.forEach((value, i) =>
    out.writeInt16LE(
      Math.round(Math.min(1, Math.max(-1, value)) * 32767),
      44 + i * 2,
    ),
  );
  await writeFile(`${name}.wav`, out);
}
