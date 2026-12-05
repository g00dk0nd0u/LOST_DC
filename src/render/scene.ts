import * as T from "three";
import { rooms, props, walls, actors, roomAt } from "../data/world";
import { floorTexture, spriteTexture } from "./assets";
import type { State, Guard } from "../game/state";
const palette = {
  floor: "#66617c",
  wall: "#77748c",
  edge: "#35394e",
  amber: "#e9b77c",
};
export class View {
  renderer: T.WebGLRenderer;
  scene = new T.Scene();
  camera = new T.OrthographicCamera();
  player: T.Sprite;
  guard: T.Sprite;
  guardCone: T.Mesh;
  flash: T.Mesh;
  night = false;
  zoom = 1;
  w = 0;
  h = 0;
  target = new T.Vector3(5, 0, 7);
  labels: { el: HTMLDivElement; pos: T.Vector3 }[] = [];
  wallMeshes: T.Mesh[] = [];
  private light: T.AmbientLight;
  private materialCache = new Map<string, T.MeshLambertMaterial>();
  private box = new T.BoxGeometry(1, 1, 1);
  private frame = 0;
  private contextListener: () => void;
  constructor(
    public canvas: HTMLCanvasElement,
    public labelRoot: HTMLElement,
  ) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor("#141a2c");
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.scene.fog = new T.Fog("#141a2c", 60, 100);
    this.light = new T.AmbientLight("#b5b2e4", 1.6);
    this.scene.add(this.light);
    const sun = new T.DirectionalLight("#e6c2ac", 2);
    sun.position.set(-10, 30, 12);
    this.scene.add(sun);
    this.cube(15, -0.8, 11, 37, 1, 29, "#252b42");
    const tex = floorTexture(),
      tileGeometry = new T.BoxGeometry(0.985, 0.12, 0.985),
      tiles = new T.InstancedMesh(
        tileGeometry,
        new T.MeshLambertMaterial({ map: tex }),
        660,
      ),
      matrix = new T.Matrix4();
    let tileIndex = 0;
    for (let x = 0; x < 30; x++)
      for (let z = 0; z < 22; z++) {
        const r = roomAt(x + 0.5, z + 0.5);
        matrix.makeTranslation(x + 0.5, -0.03, z + 0.5);
        tiles.setMatrixAt(tileIndex, matrix);
        tiles.setColorAt(tileIndex++, new T.Color(r?.color || "#565e75"));
      }
    tiles.instanceMatrix.needsUpdate = true;
    this.scene.add(tiles);
    for (const [i, w] of walls.entries()) {
      const h = w.z < 0.1 || w.x < 0.1 ? 2.8 : 1.1;
      const mesh = this.cube(
        w.x + w.w / 2,
        h / 2,
        w.z + w.d / 2,
        w.w,
        h,
        w.d,
        palette.wall,
      );
      mesh.userData.index = i;
      this.wallMeshes.push(mesh);
      mesh.userData.height = h;
      mesh.userData.cap = this.cube(
        w.x + w.w / 2,
        h + 0.05,
        w.z + w.d / 2,
        w.w + 0.03,
        0.08,
        w.d + 0.03,
        "#9992a2",
      );
    }
    for (const r of rooms) {
      this.cube(
        r.x + 5,
        0.03,
        r.z + (r.z === 0 ? 8 : 1),
        2.3,
        0.08,
        0.28,
        "#c3a77c",
      );
      for (const x of [r.x + 0.35, r.x + 9.65]) {
        this.cube(x, 1.4, r.z + 0.35, 0.4, 2.8, 0.4, "#8c8498");
        this.cube(x, 1.45, r.z + 0.35, 0.43, 0.12, 0.43, "#d1b593");
      }
      const label = document.createElement("div");
      label.className = "room-label";
      label.innerHTML = `<span>${r.tag}</span> ${r.name}`;
      labelRoot.append(label);
      this.labels.push({
        el: label,
        pos: new T.Vector3(r.x + 5, 0.1, r.z + (r.z === 0 ? 0.8 : 8.6)),
      });
      this.pool(r.x + 5, r.z + (r.z === 0 ? 7.8 : 2.4), 3.2, "#e8a35d", 0.16);
      this.cube(r.x + 3, 1.7, r.z + 0.15, 0.5, 0.2, 0.18, "#f2ba75");
    }
    for (const p of props) {
      const x = p.x + p.w / 2,
        z = p.z + p.d / 2;
      if (p.kind === "plant") {
        this.cube(x, 0.25, z, p.w * 0.7, 0.5, p.d * 0.7, "#ae7f6d");
        this.cube(x, 0.85, z, 0.6, 0.9, 0.6, "#607e75");
        this.cube(x - 0.25, 1, z, 0.4, 0.6, 0.4, "#7f9b7d");
        this.cube(x + 0.25, 1.1, z, 0.4, 0.7, 0.4, "#4c6d68");
        continue;
      }
      if (p.kind === "desk" || p.kind === "table" || p.kind === "console") {
        this.cube(
          x,
          0.85,
          z,
          p.w,
          0.18,
          p.d,
          p.kind === "table" ? "#bb987d" : "#7b8197",
        );
        for (const dx of [-0.35, 0.35])
          this.cube(x + dx * p.w, 0.4, z, 0.12, 0.8, p.d * 0.7, "#353c50");
        if (p.kind !== "table") {
          this.cube(x, 1.25, z - 0.2, 0.8, 0.65, 0.15, "#272e46");
          this.cube(
            x,
            1.27,
            z - 0.3,
            0.65,
            0.43,
            0.02,
            p.kind === "console" ? "#6c8d98" : "#6b7395",
          );
          this.cube(x + 0.5, 1, z + 0.2, 0.18, 0.25, 0.18, "#d5be9f");
        } else this.cube(x, 1.05, z, 0.3, 0.3, 0.3, "#d5be9f");
        continue;
      }
      if (p.kind === "rack" || p.kind === "power") {
        this.cube(x, 1.25, z, p.w, 2.5, p.d, "#343d56");
        this.cube(x, 1.25, p.z + p.d + 0.02, p.w - 0.16, 2.25, 0.06, "#242b42");
        for (let i = 0; i < 7; i++) {
          this.cube(
            x,
            0.3 + i * 0.29,
            p.z + p.d + 0.07,
            p.w - 0.25,
            0.06,
            0.04,
            "#60677d",
          );
          this.cube(
            p.x + 0.25,
            0.35 + i * 0.29,
            p.z + p.d + 0.1,
            0.08,
            0.07,
            0.04,
            i % 3 === 0 ? "#cdb47c" : "#708b90",
          );
        }
        this.cube(x, 2.55, z, p.w + 0.1, 0.1, p.d + 0.1, "#72798a");
        continue;
      }
      if (p.kind === "screens") {
        this.cube(x, 1.8, z, p.w, 1.6, p.d, "#303951");
        for (let i = 0; i < 5; i++) {
          this.cube(
            p.x + 0.8 + i * 1.5,
            1.85,
            p.z + p.d + 0.03,
            1.25,
            1.2,
            0.06,
            "#4d6176",
          );
          for (let j = 0; j < 3; j++)
            this.cube(
              p.x + 0.7 + i * 1.5,
              1.55 + j * 0.26,
              p.z + p.d + 0.08,
              0.7,
              0.04,
              0.02,
              "#829697",
            );
        }
        continue;
      }
      if (p.kind === "sofa") {
        this.cube(x, 0.4, z, p.w, 0.7, p.d, "#a27777");
        this.cube(x, 0.9, p.z + 0.1, p.w, 1, 0.24, "#b28a83");
        for (const d of [-1, 1])
          this.cube(x + d * p.w * 0.46, 0.7, z, 0.3, 0.9, p.d, "#b58b83");
        continue;
      }
      if (p.kind === "crate") {
        this.cube(x, 0.6, z, p.w, 1.2, p.d, "#a38670");
        this.cube(x, 1.23, z, p.w + 0.05, 0.1, p.d + 0.05, "#ba9a7a");
        this.cube(x, 0.65, p.z + p.d + 0.02, 0.2, 1.1, 0.03, "#d2b797");
        this.cube(x + 0.3, 0.7, p.z + p.d + 0.03, 0.4, 0.3, 0.04, "#d6ccad");
        continue;
      }
      if (p.kind === "vending") {
        this.cube(x, 1.1, z, p.w, 2.2, p.d, "#bc7e66");
        this.cube(x, 1.4, p.z + p.d + 0.02, 0.75, 1.1, 0.05, "#40485f");
        for (let i = 0; i < 6; i++)
          this.cube(
            x - 0.2 + (i % 3) * 0.2,
            1.2 + Math.floor(i / 3) * 0.4,
            p.z + p.d + 0.08,
            0.12,
            0.22,
            0.03,
            "#e8c182",
          );
        continue;
      }
      if (p.kind === "kitchen") {
        this.cube(x, 0.5, z, p.w, 1, p.d, "#8f989b");
        this.cube(x, 1.03, z, p.w + 0.1, 0.1, p.d + 0.1, "#c1bda9");
        this.cube(x, 1.25, z, 0.4, 0.4, 0.4, "#d6b991");
        continue;
      }
      this.cube(x, 0.4, z, p.w, 0.8, p.d, "#677b88");
      this.cube(x, 0.9, p.z + 0.1, p.w, 1, 0.2, "#7f939b");
    }
    // Fictional campus edge: low-poly cedars, fields, service road and mountain silhouettes.
    this.cube(15, -0.18, 25, 36, 0.12, 2, "#404654");
    for (let i = 0; i < 12; i++) {
      this.cube(i * 3, -0.09, 25, 0.9, 0.03, 0.1, "#958b85");
    }
    for (let i = 0; i < 15; i++) {
      const x = -4 + ((i * 7) % 39),
        z = i % 2 === 0 ? -3 : 28;
      this.cube(x, 0.5, z, 0.28, 1, 0.28, "#695c62");
      for (let j = 0; j < 3; j++) {
        const tree = new T.Mesh(
          new T.ConeGeometry(1.1 - j * 0.18, 1.8, 4),
          this.mat(j % 2 ? "#3f5b60" : "#4c6867"),
        );
        tree.position.set(x, 1.5 + j * 0.7, z);
        tree.rotation.y = Math.PI / 4;
        this.scene.add(tree);
      }
    }
    for (let i = 0; i < 9; i++) {
      const m = new T.Mesh(
        new T.ConeGeometry(7, 7 + (i % 3) * 2, 4),
        this.mat(i % 2 ? "#323f56" : "#3b485c"),
      );
      m.position.set(i * 9 - 15, 1, -15 - (i % 2) * 6);
      m.rotation.y = 0.7;
      this.scene.add(m);
    }
    for (const a of actors) this.makePerson(a.x, a.z, a);
    this.player = this.makePerson(5, 7, {
      color: "#deb69a",
      hair: "#353249",
      shirt: "#85a7b0",
    });
    this.guard = this.makePerson(17, 11, {
      color: "#ddb090",
      hair: "#868c95",
      shirt: "#a68d69",
    });
    this.guardCone = this.cone("#f3cb83", 0.15);
    this.flash = this.cone("#e6d9ab", 0.08);
    this.scene.add(this.guardCone, this.flash);
    const shadow = this.pool(5, 7, 0.55, "#111a2e", 0.32);
    this.player.userData.shadow = shadow;
    this.contextListener = () =>
      document.dispatchEvent(new CustomEvent("render-lost"));
    canvas.addEventListener("webglcontextlost", this.contextListener);
    this.resize();
  }
  mat(color: string) {
    let m = this.materialCache.get(color);
    if (!m) {
      m = new T.MeshLambertMaterial({ color });
      this.materialCache.set(color, m);
    }
    return m;
  }
  cube(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
  ) {
    const m = new T.Mesh(this.box, this.mat(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    this.scene.add(m);
    return m;
  }
  pool(x: number, z: number, r: number, c: string, opacity: number) {
    const m = new T.Mesh(
      new T.CircleGeometry(r, 24),
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.055, z);
    this.scene.add(m);
    return m;
  }
  makePerson(
    x: number,
    z: number,
    p: { color: string; hair: string; shirt: string },
  ) {
    this.pool(x, z, 0.4, "#111b31", 0.35);
    const s = new T.Sprite(
      new T.SpriteMaterial({ map: spriteTexture(p), depthTest: true }),
    );
    s.scale.set(1.15, 1.55, 1);
    s.position.set(x, 0.9, z);
    this.scene.add(s);
    return s;
  }
  cone(color: string, opacity: number) {
    const shape = new T.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(-2.1, -4.5);
    shape.lineTo(2.1, -4.5);
    shape.closePath();
    const m = new T.Mesh(
      new T.ShapeGeometry(shape),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  resize() {
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    const ratio = this.w / this.h,
      span = (this.h < 450 && ratio > 1 ? 17 : ratio < 1 ? 22 : 29) / this.zoom;
    this.camera.left = (-span * ratio) / 2;
    this.camera.right = (span * ratio) / 2;
    this.camera.top = span / 2;
    this.camera.bottom = -span / 2;
    this.camera.near = 0.1;
    this.camera.far = 160;
    this.camera.updateProjectionMatrix();
    const scale = this.w < 600 ? 2 : 2.5;
    this.renderer.setSize(
      Math.round(this.w / scale),
      Math.round(this.h / scale),
      false,
    );
  }
  draw(s: State, g: Guard, dt: number) {
    this.target.lerp(new T.Vector3(s.x, 0, s.z), Math.min(1, dt * 4));
    this.camera.position.copy(this.target).add(new T.Vector3(24, 29, 24));
    this.camera.lookAt(this.target);
    this.player.position.set(s.x, 0.92 + Math.sin(s.elapsed * 7) * 0.025, s.z);
    this.player.userData.shadow.position.set(s.x, 0.06, s.z);
    this.guard.position.set(g.x, 0.9, g.z);
    this.guardCone.position.set(g.x, 0.09, g.z);
    this.guardCone.rotation.z = -g.heading;
    this.guardCone.material = this.guardCone.material as T.MeshBasicMaterial;
    (this.guardCone.material as T.MeshBasicMaterial).color.set(
      g.mode === "pursuit" ? "#ed897b" : "#f3cb83",
    );
    this.flash.position.set(s.x, 0.1, s.z);
    this.flash.rotation.z = -0.8;
    this.flash.visible = !s.night;
    if (this.night !== s.night) {
      this.night = s.night;
      this.light.color.set(s.night ? "#9bffac" : "#b5b2e4");
      this.light.intensity = s.night ? 3 : 1.6;
      this.renderer.setClearColor(s.night ? "#163c30" : "#141a2c");
      document.body.classList.toggle("night", s.night);
    }
    for (const m of this.wallMeshes) {
      const h = m.userData.height,
        near = Math.hypot(m.position.x - s.x, m.position.z - s.z) < 4;
      const target = near ? 0.6 : h;
      m.scale.y += (target - m.scale.y) * Math.min(1, dt * 6);
      m.position.y = m.scale.y / 2;
      m.userData.cap.position.y = m.scale.y + 0.05;
    }
    this.renderer.render(this.scene, this.camera);
    if (this.frame++ % 3 === 0)
      for (const l of this.labels) {
        const p = l.pos.clone().project(this.camera);
        l.el.style.transform = `translate(-50%,-50%) translate(${(p.x * 0.5 + 0.5) * this.w}px,${(-p.y * 0.5 + 0.5) * this.h}px)`;
        l.el.style.display =
          Math.abs(p.x) < 1.1 && Math.abs(p.y) < 0.9 ? "" : "none";
      }
  }
  ground(clientX: number, clientY: number): [number, number] | null {
    const r = this.canvas.getBoundingClientRect(),
      mouse = new T.Vector2(
        ((clientX - r.left) / r.width) * 2 - 1,
        (-(clientY - r.top) / r.height) * 2 + 1,
      ),
      ray = new T.Raycaster();
    ray.setFromCamera(mouse, this.camera);
    const hit = new T.Vector3();
    return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), hit)
      ? [hit.x, hit.z]
      : null;
  }
  dispose() {
    this.canvas.removeEventListener("webglcontextlost", this.contextListener);
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (m.map) m.map.dispose();
          m.dispose();
        }
      }
    });
    this.renderer.dispose();
  }
}
