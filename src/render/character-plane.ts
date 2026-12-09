import { Mesh, MeshBasicMaterial, PlaneGeometry, type Texture } from "three";

export const cameraOffset = { x: 24, y: 28, z: 24 };
const horizontal = Math.hypot(cameraOffset.x, cameraOffset.z);
const verticalScale = Math.hypot(horizontal, cameraOffset.y) / horizontal;
const yaw = Math.atan2(cameraOffset.x, cameraOffset.z);
// Use the camera-side edge of the body for depth. This is within the player
// collision radius in X/Z, so a genuinely foreground rack still covers it.
const bodyDepth = 0.21 / cameraOffset.x;

// Keep the old sprite's art, foot alignment and projected height, but stand
// the quad vertically. A camera-facing sprite leaned into the rear rack/wall
// and let it cut the body even while the character stood in front of it.
const geometry = new PlaneGeometry(1, 1).translate(0, 0.5 - 0.06, 0);
export function characterPlane(map: Texture) {
  const body = new Mesh(
    geometry,
    new MeshBasicMaterial({ map, color: "#f1e1d5", alphaTest: 0.25 }),
  );
  body.rotation.y = yaw;
  return body;
}

export function sizeCharacterPlane(body: ReturnType<typeof characterPlane>, size: number) {
  body.scale.set(size, size * verticalScale, 1);
}

export function placeCharacterPlane(body: ReturnType<typeof characterPlane>, x: number, y: number, z: number) {
  // Along the orthographic view ray: this changes depth, not the screen anchor.
  body.position.set(x + cameraOffset.x * bodyDepth, y + cameraOffset.y * bodyDepth, z + cameraOffset.z * bodyDepth);
}
