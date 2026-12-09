import { describe, expect, it } from "vitest";
import { Box3, OrthographicCamera, Ray, Sprite, Texture, Vector2, Vector3 } from "three";
import { cameraOffset, characterPlane, placeCharacterPlane, sizeCharacterPlane } from "../src/render/character-plane";

describe("character depth beside walls and rack rows", () => {
  const camera = new OrthographicCamera(-4, 4, 4, -4, .1, 115);
  camera.position.set(cameraOffset.x, cameraOffset.y, cameraOffset.z);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const size = 2.05;
  const player = characterPlane(new Texture());
  const feet = new Vector3(0, .06, .26);
  placeCharacterPlane(player, feet.x, feet.y, feet.z);
  sizeCharacterPlane(player, size);
  player.updateMatrixWorld();
  const viewUp = new Vector3(0, 1, 0).transformDirection(camera.matrixWorld);
  const viewRight = new Vector3(1, 0, 0).transformDirection(camera.matrixWorld);
  const towardsCamera = new Vector3(0, 0, 1).transformDirection(camera.matrixWorld);

  it("preserves the previous sprite size and anchor at every point of the frame", () => {
    const old = new Sprite();
    old.center.set(.5, .06);
    for (const u of [0,.5,1]) for (const v of [0,.06,.55,1]) {
      const oldWorld = feet.clone()
        .addScaledVector(viewRight, (u - old.center.x) * size)
        .addScaledVector(viewUp, (v - old.center.y) * size);
      const oldScreen = oldWorld.project(camera);
      const newScreen = player.localToWorld(new Vector3(u - .5,v - .06,0)).project(camera);
      expect(new Vector2(newScreen.x,newScreen.y).distanceTo(new Vector2(oldScreen.x,oldScreen.y))).toBeLessThan(1e-10);
    }
  });

  it("keeps the head in front of a rear rack but behind a foreground rack", () => {
    const oldHead = feet.clone().addScaledVector(viewUp, (.83 - .06) * size);
    const head = player.localToWorld(new Vector3(0,.83 - .06,0));
    const rearRack = new Box3(new Vector3(-3,0,-1.6),new Vector3(3,2.6,0));
    const frontRack = new Box3(new Vector3(-3,0,.52),new Vector3(3,2.6,2.12));
    expect(oldHead.z).toBeLessThan(0);
    expect(new Ray(oldHead,towardsCamera).intersectsBox(rearRack)).toBe(true);
    expect(head.z).toBeGreaterThan(feet.z);
    expect(head.z - feet.z).toBeLessThan(.24);
    expect(new Ray(head,towardsCamera).intersectsBox(rearRack)).toBe(false);
    expect(new Ray(head,towardsCamera).intersectsBox(frontRack)).toBe(true);
    expect(player.material.depthTest).toBe(true);
    expect(player.material.depthWrite).toBe(true);
  });
});
