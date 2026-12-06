import * as T from "three";

/** A second rhythm only begins after the player crosses the first rhythm. */
export class ArrayField extends T.InstancedMesh<
  T.BoxGeometry,
  T.MeshBasicMaterial
> {
  private readonly lit = new T.Color("#c0ffd0");
  private readonly echo = new T.Color("#b394d9");
  private readonly shade = new T.Color("#30465e");
  private readonly transform = new T.Matrix4();
  private lastTick = -1;
  private lastResponse = -1;

  constructor() {
    super(new T.BoxGeometry(0.17, 0.86, 0.17), new T.MeshBasicMaterial(), 24);
    this.visible = false;
  }

  update(
    enabled: boolean,
    x: number,
    z: number,
    time: number,
    reduced: boolean,
  ) {
    this.visible = enabled;
    if (!enabled) return;
    const tick = reduced ? 0 : Math.floor(time * 4);
    const response = x <= 158.8 ? 0 : z >= 4 ? 1 : 2;
    if (tick === this.lastTick && response === this.lastResponse) return;
    this.lastTick = tick;
    this.lastResponse = response;
    for (let i = 0; i < this.count; i++) {
      const row = Math.floor(i / 6);
      const active =
        (i + tick * (row < 2 ? 1 : -1)) % 6 === 0 ||
        (response > 0 &&
          row >= 2 &&
          (i + tick * response) % (response === 1 ? 3 : 4) === 0);
      this.setColorAt(
        i,
        active ? (row < 2 ? this.lit : this.echo) : this.shade,
      );
      this.setMatrixAt(
        i,
        this.transform
          .makeScale(1, active ? 1 : 0.32, 1)
          .setPosition(157.7 + (i % 6) * 0.58, -3.15, 2 + row * 0.55),
      );
    }
    this.instanceMatrix.needsUpdate = true;
    this.instanceColor!.needsUpdate = true;
  }
}
