import * as T from "three";
import { doors, solids, type Rect } from "../data/world";
import type { Flashlight } from "../game/chase";

export type SurfaceLight = Flashlight & { strength: number; warm: number };
const maxLights = 6;
// Store every possible obstacle rather than dropping nearby blockers at a fixed cap.
const maxBlockers = solids.length + doors.length;
const fragment = `
varying vec3 m12World;
uniform vec4 m12Lamps[${maxLights}];
uniform vec4 m12Aim[${maxLights}];
uniform int m12Count;
uniform float m12Floor;
uniform float m12Night;
uniform sampler2D m12Blockers;

bool lampBlocked(vec2 o, vec2 d, float farEdge, vec4 r) {
  float lo = 0.0;
  float hi = farEdge;
  if (abs(d.x) < 0.000001) {
    if (o.x < r.x || o.x > r.z) return false;
  } else {
    vec2 cuts = (r.xz - o.x) / d.x;
    lo = max(lo, min(cuts.x, cuts.y));
    hi = min(hi, max(cuts.x, cuts.y));
  }
  if (abs(d.y) < 0.000001) {
    if (o.y < r.y || o.y > r.w) return false;
  } else {
    vec2 cuts = (r.yw - o.y) / d.y;
    lo = max(lo, min(cuts.x, cuts.y));
    hi = min(hi, max(cuts.x, cuts.y));
  }
  return hi > 0.000001 && lo <= hi && lo < farEdge - 0.000001;
}

vec3 lampSurfaceLight() {
  float height = m12World.y - m12Floor;
  if (height < -0.15 || height > 3.5) return vec3(0.0);
  vec3 result = vec3(0.0);
  for (int row = 0; row < m12Count; row++) {
    vec4 light = m12Lamps[row];
    vec4 aim = m12Aim[row];
    vec2 delta = m12World.xz - light.xy;
    float d2 = dot(delta, delta);
    if (d2 > light.z * light.z) continue;
    float d = sqrt(d2);
    if (dot(delta, aim.xy) < d * aim.z) continue;
    vec2 ray = delta / max(d, 0.000001);

    // The near side of a wall is lit. Step just in front of raised material
    // faces to keep their own collision footprint from shadowing that face.
    // Floor samples use the exact collision endpoint.
    float surfaceBias = height > 0.12 ? 0.035 : 0.0;
    float end = max(0.0, d - surfaceBias);
    int blockers = int(aim.w);
    bool blocked = false;
    for (int j = 0; j < blockers; j++) {
      if (lampBlocked(light.xy, ray, end, texelFetch(m12Blockers, ivec2(j, row), 0))) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    float edge = dot(ray, aim.xy);
    float core = aim.z < -0.5 ? 1.0 : mix(0.55, 1.0, smoothstep(aim.z, 1.0, edge));
    float falloff = 1.0 - 0.77 * d / light.z;
    float vertical = max(0.22, 1.0 - abs(height - 0.45) * 0.29);
    float warm = sign(light.w) * 0.5 + 0.5;
    vec3 beam = mix(vec3(0.58, 0.76, 1.0), vec3(1.0, 0.64, 0.30), warm);
    result += beam * abs(light.w) * falloff * core * vertical;
  }
  return mix(result, result * vec3(0.61, 1.0, 0.70), m12Night);
}
`;

function inReach(r: Rect, x: number, z: number, radius: number) {
  const nearestX = Math.max(r.x, Math.min(r.x + r.w, x));
  const nearestZ = Math.max(r.z, Math.min(r.z + r.d, z));
  return (nearestX - x) ** 2 + (nearestZ - z) ** 2 <= radius * radius;
}

function furthestInHalfPlane(
  rect: Rect,
  x: number,
  z: number,
  nx: number,
  nz: number,
) {
  return (
    nx * (rect.x - x + (nx > 0 ? rect.w : 0)) +
    nz * (rect.z - z + (nz > 0 ? rect.d : 0))
  );
}

/** Surface lighting uses the same X/Z cone and rectangular blockers as detection. */
export class SurfaceLighting {
  private readonly pixels = new Float32Array(maxBlockers * maxLights * 4);
  private readonly rectTexture = new T.DataTexture(
    this.pixels,
    maxBlockers,
    maxLights,
    T.RGBAFormat,
    T.FloatType,
  );
  private readonly params = {
    m12Lamps: {
      value: Array.from({ length: maxLights }, () => new T.Vector4()),
    },
    m12Aim: { value: Array.from({ length: maxLights }, () => new T.Vector4()) },
    m12Count: { value: 0 },
    m12Floor: { value: 0 },
    m12Night: { value: 0 },
    m12Blockers: { value: this.rectTexture },
  };

  attach<M extends T.MeshLambertMaterial | T.MeshBasicMaterial>(
    material: M,
    decal = false,
  ): M {
    material.customProgramCacheKey = () =>
      decal ? "m12-lit-decals" : "m12-lit-lambert";
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.params);
      shader.vertexShader =
        "varying vec3 m12World;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `vec4 m12Position = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          m12Position = instanceMatrix * m12Position;
        #endif
        m12World = (modelMatrix * m12Position).xyz;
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
  ) {
    this.params.m12Count.value = lamps.length;
    this.params.m12Floor.value = floor;
    this.params.m12Night.value = night ? 1 : 0;
    let dirty = this.rectTexture.version === 0;
    for (let i = 0; i < lamps.length; i++) {
      const lamp = lamps[i],
        { x, z } = lamp.origin;
      const { x: fx, z: fz } = lamp.forward;
      const cos = lamp.cutoff;
      const sin = Math.sqrt(1 - cos * cos);
      this.params.m12Lamps.value[i].set(
        x,
        z,
        lamp.range,
        lamp.warm ? lamp.strength : -lamp.strength,
      );
      let count = 0;
      for (const group of [solids, extra])
        for (const r of group) {
          if (!inReach(r, x, z, lamp.range)) continue;
          // A rectangle wholly outside either cone boundary cannot cast a shadow inside it.
          if (
            cos > 0 &&
            (furthestInHalfPlane(
              r,
              x,
              z,
              fx * sin - fz * cos,
              fz * sin + fx * cos,
            ) < -1e-6 ||
              furthestInHalfPlane(
                r,
                x,
                z,
                fx * sin + fz * cos,
                fz * sin - fx * cos,
              ) < -1e-6)
          )
            continue;
          const index = (i * maxBlockers + count) * 4;
          const bounds = [r.x, r.z, r.x + r.w, r.z + r.d];
          for (let k = 0; k < bounds.length; k++) {
            const value = Math.fround(bounds[k]);
            if (this.pixels[index + k] === value) continue;
            this.pixels[index + k] = value;
            dirty = true;
          }
          count++;
        }
      this.params.m12Aim.value[i].set(
        lamp.forward.x,
        lamp.forward.z,
        lamp.cutoff,
        count,
      );
    }
    if (dirty) this.rectTexture.needsUpdate = true;
  }
}
