import * as T from "three";

/** A second rhythm only begins after the player crosses the first rhythm. */
export class ArrayField extends T.Group {
  private readonly lights: T.Mesh<T.BoxGeometry, T.MeshBasicMaterial>[];
  private readonly lit = new T.Color("#c0ffd0");
  private readonly echo = new T.Color("#b394d9");
  private readonly shade = new T.Color("#30465e");
  constructor() {
    super();
    const prism = new T.BoxGeometry(.17, .86, .17);
    this.lights = Array.from({length:24},(_,i)=>{
      const dot = new T.Mesh(prism,new T.MeshBasicMaterial({color:this.shade}));
      dot.position.set(157.7+(i%6)*.58,-3.15,2.0+Math.floor(i/6)*.55);
      this.add(dot);
      return dot;
    });
    this.visible = false;
  }
  update(enabled: boolean, x: number, time: number, reduced: boolean) {
    this.visible = enabled;
    if (!enabled) return;
    const tick = reduced ? 0 : Math.floor(time*4);
    const responsive = x > 158.8;
    this.lights.forEach((dot,i)=>{
      const row = Math.floor(i/6);
      const active = (i+tick*(row < 2 ? 1 : -1))%6 === 0 || (responsive && row >= 2 && (i+tick)%3 === 0);
      dot.material.color.copy(active ? row < 2 ? this.lit : this.echo : this.shade);
      dot.scale.y = active ? 1 : .32;
    });
  }
}
