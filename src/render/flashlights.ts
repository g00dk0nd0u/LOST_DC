import * as T from "three";
import { localSolids, rayDistance, type Point, type Rect } from "../data/world";
import type { Flashlight } from "../game/chase";

export type SurfaceLight = Flashlight & { strength: number; warm: number };
const span = 42;
const size = 384;
const tau = Math.PI * 2;
const fragment = `
varying vec3 m12World;
varying vec2 surfaceFacing;
uniform float m12Floor;
uniform float m12Night;
uniform vec2 m12Origin;
uniform sampler2D m12Lightmap;

vec3 lampSurfaceLight() {
  float height = m12World.y - m12Floor;
  vec2 uv = (m12World.xz - m12Origin + surfaceFacing * 0.085) / ${span}.0;
  if (height < -0.15 || height > 3.5 || any(lessThan(uv,vec2(0.0))) || any(greaterThan(uv,vec2(1.0))))
    return vec3(0.0);
  uv.y = 1.0 - uv.y;
  vec3 light = texture2D(m12Lightmap, uv).rgb;
  float vertical = max(0.22, 1.0 - abs(height - 0.45) * 0.29);
  return mix(light, light * vec3(0.61, 1.0, 0.70), m12Night) * vertical * 1.7;
}
`;

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

function nearby(origin: Point, range: number, r: Rect) {
  const dx = Math.max(r.x - origin.x, 0, origin.x - r.x - r.w);
  const dz = Math.max(r.z - origin.z, 0, origin.z - r.z - r.d);
  return dx * dx + dz * dz <= range * range;
}

/** Bake the collision-clipped visibility polygons once, then share a pixel lightmap across all geometry. */
export class SurfaceLighting {
  private readonly canvas = document.createElement("canvas");
  private readonly ctx: CanvasRenderingContext2D;
  private readonly lightmap: T.CanvasTexture;
  private readonly params;
  private lastKey = "";

  constructor() {
    this.canvas.width = this.canvas.height = size;
    this.ctx = this.canvas.getContext("2d", { alpha: false })!;
    this.lightmap = new T.CanvasTexture(this.canvas);
    this.lightmap.generateMipmaps = false;
    this.lightmap.minFilter = this.lightmap.magFilter = T.NearestFilter;
    this.params = {
      m12Origin: { value: new T.Vector2() },
      m12Lightmap: { value: this.lightmap },
      m12Floor: { value: 0 },
      m12Night: { value: 0 },
    };
  }

  attach<M extends T.MeshLambertMaterial | T.MeshBasicMaterial>(
    material: M,
    decal = false,
  ): M {
    material.customProgramCacheKey = () =>
      decal ? "m12-lit-decals" : "m12-lit-lambert";
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.params);
      shader.vertexShader =
        "varying vec3 m12World; varying vec2 surfaceFacing;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `vec4 m12Position = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          m12Position = instanceMatrix * m12Position;
        #endif
        m12World = (modelMatrix * m12Position).xyz;
        vec3 localFacing = normal;
        #ifdef USE_INSTANCING
          localFacing = mat3(instanceMatrix) * localFacing;
        #endif
        surfaceFacing = normalize(mat3(modelMatrix) * localFacing).xz;
        #include <project_vertex>`,
        );
      shader.fragmentShader =
        fragment +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `${decal ? "outgoingLight *= mix(vec3(0.38, 0.37, 0.51), vec3(0.64, 0.81, 0.66), m12Night);" : ""}
         outgoingLight += diffuseColor.rgb * lampSurfaceLight();
         #include <opaque_fragment>`,
        );
    };
    return material;
  }

  update(
    lamps: SurfaceLight[],
    extra: readonly Rect[],
    floor: number,
    night: boolean,
    anchor: Point,
  ) {
    this.params.m12Floor.value = floor;
    this.params.m12Night.value = night ? 1 : 0;
    // Snap only the texture window; source positions, headings and blockers remain exact.
    const x = Math.round(anchor.x * 2) / 2 - span / 2;
    const z = Math.round(anchor.z * 2) / 2 - span / 2;
    const key = JSON.stringify([
      x,
      z,
      extra,
      lamps.map(({ origin, forward, range, cutoff, strength, warm }) => [
        origin.x,
        origin.z,
        forward.x,
        forward.z,
        range,
        cutoff,
        strength,
        warm,
      ]),
    ]);
    if (this.lastKey === key) return;
    this.lastKey = key;
    this.params.m12Origin.value.set(x, z);
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, size, size);
    ctx.setTransform(
      size / span,
      0,
      0,
      size / span,
      (-x * size) / span,
      (-z * size) / span,
    );
    ctx.globalCompositeOperation = "lighter";
    for (const lamp of lamps) this.paint(lamp, extra);
    this.lightmap.needsUpdate = true;
  }

  private paint(lamp: SurfaceLight, extra: readonly Rect[]) {
    const { origin, forward, cutoff, range, warm, strength } = lamp;
    const heading = Math.atan2(forward.z, forward.x);
    const half = Math.acos(cutoff);
    const blockers = [...localSolids(origin.x, origin.z), ...extra].filter((r) =>
      nearby(origin, range, r),
    );
    // Rays on both sides of each corner retain the hard, directional shadow.
    const count = Math.ceil(half * 32);
    const angles = Array.from(
      { length: count + 1 },
      (_, i) => half * ((2 * i) / count - 1),
    );
    for (const r of blockers)
      for (const x of [r.x, r.x + r.w])
        for (const z of [r.z, r.z + r.d]) {
          const angle = wrap(Math.atan2(z - origin.z, x - origin.x) - heading);
          for (const offset of [-0.00006, 0.00006])
            if (Math.abs(angle + offset) < half) angles.push(angle + offset);
        }
    angles.sort((a, b) => a - b);
    const ctx = this.ctx;
    ctx.beginPath();
    if (half < tau / 2) ctx.moveTo(origin.x, origin.z);
    angles.forEach((offset, i) => {
      const dx = Math.cos(heading + offset);
      const dz = Math.sin(heading + offset);
      const distance = rayDistance(origin, dx, dz, range, [], 0, blockers);
      if (!i && half >= tau / 2)
        ctx.moveTo(origin.x + dx * distance, origin.z + dz * distance);
      else ctx.lineTo(origin.x + dx * distance, origin.z + dz * distance);
    });
    ctx.closePath();
    const color = warm ? "255 163 77" : "148 194 255";
    const gradient = ctx.createRadialGradient(
      origin.x,
      origin.z,
      0,
      origin.x,
      origin.z,
      range,
    );
    gradient.addColorStop(0, `rgb(${color} / ${Math.min(1, strength * 0.68)})`);
    gradient.addColorStop(1, `rgb(${color} / ${strength * 0.13})`);
    ctx.fillStyle = gradient;
    ctx.fill();
  }
}
