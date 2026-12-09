import { crossoverPanel, maraCrossoverFlag, maraSignalFlag } from "../game/mara-signal";
import { rackBays, rackDocked, rackHeight, rackPowerRestored } from "../game/spare-rack";
import { apron, dockBays, dockFaceZ, plantGroups, technicalOpenings } from "../data/main-building";
import { expansionAt, expansionFloors } from "../data/expansion";
import { ExpansionView } from "./expansion";
import { travelerArt } from "../data/travelers";
import { travelerAt } from "../game/travelers";
import { interiorResident } from "../game/interiors";
import { interiorCast } from "./interior-cast";
import { interiors } from "../data/interiors";
import { adventureFor } from "../game/adventures";
import { interiorAt } from "../data/interiors";
import { InteriorView } from "./interior";
import { districtAt, districts, local, stationPoint, weatherFor } from "../data/region";
import { DistrictView } from "./district";
import {
  circuitLevel,
  facility,
  type Circuit,
  type Facility,
} from "../game/facility";
import { ArrayField } from "./array-field";
import { finish, decorateLandmarks } from "./finishes";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  actors,
  center,
  direction,
  doors,
  props,
  rayDistance,
  roomAt,
  rooms,
  walls,
  type Point,
  type Rect,
} from "../data/world";
import {
  beamPoint,
  cast,
  arrivalWaves,
  flashlight,
  type Chase,
  type Enemy,
} from "../game/chase";
import { SIM } from "../game/tuning";
import { areaAt, campusAreas, elevation, stairs } from "../data/campus";
import { Rain } from "./weather";
import { goal } from "../game/campaign";
import { endings } from "../data/campaign";
import { campaignCast } from "../data/campaign-cast";
import type { State } from "../game/state";
import {
  canvas as artCanvas,
  enemyArt,
  floorTexture,
  playerArt,
  spriteAtlas,
  texture,
} from "./assets";
import { furniture, sign } from "./props";
import { SurfaceLighting, type SurfaceLight } from "./flashlights";
import { enemyCompanion, isFriendly, type PartyPose } from "../game/party";
import { characterFrames } from "./character-designs";
import { cameraOffset, characterPlane, placeCharacterPlane, sizeCharacterPlane } from "./character-plane";

export type Motion = { heading: number; speed: number; running: boolean };
/** Framing for the offline opening render. Live gameplay follows the player. */
export type CinematicShot = {
  focus: Point;
  staff: Partial<Record<(typeof actors)[number]["id"], Point & Motion>>;
  flashlight?: boolean;
};
type Figure = {
  sprite: ReturnType<typeof characterPlane>;
  shadow: T.Mesh;
  set: (dir: number, frame: number) => void;
  mark?: T.Sprite;
};
type Beam = T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
const themes: Record<string, string> = {
  reception: "#846484",
  noc: "#607a91",
  mmr: "#586a89",
  hall: "#4d5c80",
  staging: "#886a70",
  electrical: "#747f80",
  lounge: "#b68979",
  corridor: "#665776",
};
const tileColors: Record<string, string> = {
  reception: "#9791a1",
  noc: "#738fa4",
  mmr: "#78849f",
  hall: "#435475",
  staging: "#a28b88",
  electrical: "#8e9690",
  lounge: "#c08e70",
  corridor: "#9b91a6",
};
const marks = ["?", "!", "…", "♪", "✦"];
const toneForGuest = (area: string) =>
  area === "memory" ? "#f9deb8" : "#e2ccd0";
const roomLight = {
  blackout: {
    ambient: 0.7,
    fill: 0.8,
    ambientColor: "#9ca6e7",
    fillColor: "#b9a8db",
    background: "#0c1025",
  },
  visor: {
    ambient: 1.85,
    fill: 1.58,
    ambientColor: "#9feabf",
    fillColor: "#a3ccac",
    background: "#131f2c",
  },
} as const;
function flag(text: string) {
  const c = artCanvas(20, 20),
    p = c.getContext("2d")!;
  p.fillStyle = "#2c2340";
  p.fillRect(3, 1, 14, 15);
  p.fillRect(8, 16, 4, 3);
  p.fillStyle = text === "!" ? "#f0b56f" : "#e6d7ae";
  p.fillRect(4, 2, 12, 13);
  p.fillStyle = "#412b48";
  p.font = "bold 13px monospace";
  p.textAlign = "center";
  p.fillText(text, 10, 13);
  return new T.SpriteMaterial({
    map: texture(c),
    depthTest: false,
    depthWrite: false,
  });
}

export class View {
  renderer: T.WebGLRenderer;
  scene = new T.Scene();
  camera = new T.OrthographicCamera();
  target = new T.Vector3(5, 0, 7);
  zoom = 1;
  needsFrame = true;
  private aspect = 1;
  private baseSpan = 17;
  private followZoom = 1;
  private readonly surfaces = new SurfaceLighting();
  private campus = new T.Group();
  private regional: DistrictView;
  private indoors: InteriorView;
  private expanded: ExpansionView;
  private resident: Figure;
  private traveler: Figure;
  private lead = new T.Sprite(flag("◆"));
  private residentFrames: ReturnType<ReturnType<typeof spriteAtlas>>[];
  private residentIndex = "region-0";
  private interiorResidentFrames: ReturnType<ReturnType<typeof spriteAtlas>>[];
  private light = new T.AmbientLight(
    roomLight.blackout.ambientColor,
    roomLight.blackout.ambient,
  );
  private sun = new T.DirectionalLight(
    roomLight.blackout.fillColor,
    roomLight.blackout.fill,
  );
  private emergency = Array.from(
    { length: 2 },
    () => new T.PointLight("#ffc587", 0, 4.2, 2),
  );
  private fixtures: {
    point: T.Vector3;
    tint: string;
    radius: number;
    intensity: number;
    circuit: Circuit;
  }[] = [];
  private readonly playerTint = new T.Color();
  private cubeGeometry = new T.BoxGeometry();
  private planeGeometry = new T.PlaneGeometry();
  private decals: { matrix: T.Matrix4; art: T.Texture }[] = [];
  private pools = new Map<number, T.BufferGeometry[]>();
  private poolMeshes = new Map<
    number,
    T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  >();
  private readonly circuitLevels = { value: new T.Vector4(1, 1, 1, 1) };
  private powerTone = "";
  private readonly rackIndicators = new T.InstancedMesh(
    new T.BoxGeometry(0.15, 0.042, 0.05),
    new T.MeshBasicMaterial({ color: "#b0e7ba" }),
    8,
  );
  private materials = new Map<string, T.MeshLambertMaterial>();
  private boxes: { matrix: T.Matrix4; color: string; floor: number }[] = [];
  private floorBatches: { mesh: T.Mesh; floor: number }[] = [];
  private activeFloor = -1;
  private renderScale = 1;
  private renderBudget = 1 / 30;
  private scaleCooldown = 0;
  private wallMaterial = this.surfaces.attach(
    new T.MeshLambertMaterial({ vertexColors: true }),
  );
  private panels = new Map<string, T.Mesh>();
  private people: Figure[] = [];
  private enemies: Figure[] = [];
  private dogCue: Beam;
  private player: Figure;
  private eventUntil = 0;
  private eventGlyph = 4;

  reaction(glyph: "item" | "pleased") {
    this.eventUntil = this.age + 1.15;
    this.eventGlyph = glyph === "item" ? 4 : 3;
    this.needsFrame = true;
  }
  private relay: T.Sprite;
  private markMaterials = marks.map(flag);
  private tone = "";
  private readonly rain: Rain;
  private readonly guests = new Map<string, Figure>();
  private readonly field = new ArrayField();
  private readonly beacon = new T.Sprite(flag("◆"));
  private first = true;
  private age = 0;
  private beamAge = 0;

  private readonly crossoverMarker = new T.Mesh(
    new T.RingGeometry(.36,.49,12).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:"#e6c590"}),
  );
  private readonly spareRacks = rackBays.map(()=>new T.Group());
  private readonly rackLamps = rackBays.map(()=>new T.Mesh(
    new T.BoxGeometry(.56,.14,.48),new T.MeshBasicMaterial()));
  private readonly serviceLight = new T.PointLight("#90efbe",0,9,1.3);
  private tagTarget = new T.Mesh(
    new T.RingGeometry(.49,.62,16).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:"#ffd279",transparent:true,opacity:.72,depthWrite:false}),
  );

  constructor(public canvas: HTMLCanvasElement) {
    const rainCanvas = document.createElement("canvas");
    rainCanvas.className = "rain-sheet";
    rainCanvas.setAttribute("aria-hidden", "true");
    canvas.after(rainCanvas);
    this.rain = new Rain(rainCanvas);
    this.beacon.scale.set(0.9, 0.9, 1);
    this.scene.add(this.beacon, this.field);
    const indicator = new T.Matrix4();
    for (let i = 0; i < this.rackIndicators.count; ++i)
      this.rackIndicators.setMatrixAt(
        i,
        indicator.makeTranslation(
          34 + (i % 4) * 2,
          2.05,
          i < 4 ? 4.725 : 8.725,
        ),
      );
    this.scene.add(this.rackIndicators);

    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(roomLight.blackout.background);
    this.scene.fog = new T.Fog(roomLight.blackout.background, 47, 80);
    this.sun.position.set(-16, 24, 14);
    this.scene.add(this.sun, this.light, ...this.emergency);
    this.camera.near = 0.1;
    this.camera.far = 115;
    const permanent = new Set(this.scene.children);
    this.buildGround();
    for (const r of walls) this.buildWall(r);
    this.buildDoors();
    this.buildFixedPortals();
    this.buildRoomDetails();
    furniture(this.box.bind(this), this.decal.bind(this), props);
    this.buildOutside();
    this.buildCampusDetails();
    this.buildHallArchitecture();
    this.crossoverMarker.position.set(crossoverPanel.x,.057,crossoverPanel.z);
    this.crossoverMarker.visible = false;
    this.campus.add(this.crossoverMarker);
    this.buildStaffArchitecture();
    decorateLandmarks(this.box.bind(this), this.decal.bind(this));
    this.flushBoxes();
    this.flushDecorations();
    for (const part of [...this.scene.children]) if (!permanent.has(part)) this.campus.add(part);
    rackBays.forEach((bay,index)=>{
      const rack = this.spareRacks[index], lamp = this.rackLamps[index];
      this.solid(rack,0,rackHeight/2,0,.74,rackHeight,.72,"#687d8d");
      for (const x of [-.28,.28]) {
        this.solid(rack,x,.12,0,.13,.19,.61,"#3f465b");
        this.solid(rack,x,1.04,.37,.13,.16,.035,bay.color);
      }
      const badge = new T.Mesh(new T.PlaneGeometry(.55,.22),
        new T.MeshBasicMaterial({map:sign(bay.id,bay.color)}));
      badge.position.set(0,.98,.367);
      rack.add(badge,lamp);
      lamp.position.y = rackHeight+.07;
      rack.visible = false;
      this.scene.add(rack);
      const socket = new T.Mesh(new T.PlaneGeometry(1.16,1.16).rotateX(-Math.PI/2),
        new T.MeshBasicMaterial({color:bay.color}));
      socket.position.set(bay.socket.x,.046,bay.socket.z);
      this.campus.add(socket);
      const label = new T.Mesh(new T.PlaneGeometry(.81,.29).rotateX(-Math.PI/2),
        new T.MeshBasicMaterial({map:sign(bay.id,bay.color)}));
      label.position.set(bay.socket.x,.05,bay.socket.z+.6);
      this.campus.add(label);
    });
    this.tagTarget.visible = false;
    this.serviceLight.position.set(48,2.3,11);
    this.campus.add(this.serviceLight);
    this.scene.add(this.tagTarget);
    this.scene.add(this.campus, this.lead);
    this.lead.scale.set(.65,.65,1);
    this.regional = new DistrictView(this.scene, this.cubeGeometry, this.surfaces);
    this.indoors = new InteriorView(this.scene, this.cubeGeometry, this.surfaces);
    this.expanded = new ExpansionView(this.scene, this.cubeGeometry, this.surfaces);
    const residentAtlas = spriteAtlas(districts.map((d,i) => ({
      id: d.id, color: ["#d1a284","#b18272","#cc967d"][i%3],
      hair: ["#554253","#754d46","#777080","#373149"][i%4],
      shirt: ["#cc826b","#bfaa7b","#8da891","#7f95b0"][i%4],
    })));
    this.residentFrames = districts.map((_, index) => residentAtlas(index));
    const insideAtlas = spriteAtlas([...interiorCast]);
    this.interiorResidentFrames = interiors.map((_, index) => insideAtlas(index));
    this.resident = this.figure(this.residentFrames[0]);
    this.traveler = this.figure(spriteAtlas([travelerArt])(0));
    const art = [playerArt, ...actors, ...cast.map((e) => enemyArt[e.id])];
    const atlas = spriteAtlas(art);
    this.player = this.withMark(this.figure(atlas(0)));
    for (let i = 0; i < actors.length; i++)
      this.people.push(this.withMark(this.figure(atlas(i + 1))));
    for (let i = 0; i < cast.length; i++)
      this.enemies.push(this.withMark(this.figure(atlas(i + actors.length + 1))));
    for (const wave of arrivalWaves)
      this.enemies.push(this.withMark(this.figure(atlas(wave.actor + actors.length + 1))));
    this.dogCue = this.beam("#e8c9a7");
    const guestNames = Object.keys(campaignCast);
    const guestAtlas = spriteAtlas(Object.values(campaignCast));
    guestNames.forEach((name, i) =>
      this.guests.set(name, this.figure(guestAtlas(i))),
    );
    const tile = artCanvas(20, 20),
      p = tile.getContext("2d")!;
    p.fillStyle = "#473052";
    p.fillRect(2, 4, 16, 12);
    p.fillRect(4, 2, 12, 16);
    p.fillStyle = "#edc880";
    p.fillRect(4, 5, 12, 10);
    p.fillStyle = "#9a694c";
    p.fillRect(6, 7, 8, 6);
    p.fillStyle = "#fff0b6";
    p.fillRect(7, 6, 5, 4);
    p.fillStyle = "#d3e5a0";
    p.fillRect(8, 9, 4, 3);
    this.relay = new T.Sprite(
      new T.SpriteMaterial({ map: texture(tile), alphaTest: 0.2 }),
    );
    this.relay.scale.set(0.72, 0.72, 1);
    this.scene.add(this.relay);
    canvas.addEventListener("webglcontextlost", () =>
      document.dispatchEvent(new CustomEvent("render-lost")),
    );
    this.resize();
  }
  private material(color: string) {
    let m = this.materials.get(color);
    if (!m) {
      m = this.surfaces.attach(new T.MeshLambertMaterial({ color }));
      this.materials.set(color, m);
    }
    return m;
  }
  private box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    this.boxes.push({
      matrix: new T.Matrix4()
        .makeScale(w, h, d)
        .setPosition(x, y + elevation(x, z), z),
      color,
      floor: elevation(x, z),
    });
  }
  private flushBoxes() {
    const floors = new Map<string, typeof this.boxes>();
    for (const box of this.boxes) {
      const cell = [box.floor, Math.floor(box.matrix.elements[12]/20), Math.floor(box.matrix.elements[14]/20)].join(",");
      if (!floors.has(cell)) floors.set(cell, []);
      floors.get(cell)!.push(box);
    }
    const mat = this.surfaces.attach(new T.MeshLambertMaterial()),
      color = new T.Color();
    for (const boxes of floors.values()) {
      const floor = boxes[0].floor;
      const mesh = new T.InstancedMesh(this.cubeGeometry, mat, boxes.length);
      boxes.forEach((box, i) => {
        mesh.setMatrixAt(i, box.matrix);
        mesh.setColorAt(i, color.set(box.color));
      });
      mesh.computeBoundingSphere();
      this.scene.add(mesh);
      this.floorBatches.push({ mesh, floor });
    }
    this.boxes = [];
  }
  private solid(
    group: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    const mesh = new T.Mesh(this.cubeGeometry, this.material(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    group.add(mesh);
    return mesh;
  }
  private decal(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    art: T.Texture,
    turn = 0,
    flat = false,
  ) {
    const matrix = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(flat ? -Math.PI / 2 : 0, turn, 0))
      .scale(new T.Vector3(w, h, 1))
      .setPosition(x, y + elevation(x, z), z);
    this.decals.push({ matrix, art });
  }
  private flushDecorations() {
    const sources = [...new Set(this.decals.map((d) => d.art))];
    const cellW = 96,
      cellH = 48,
      cols = 8;
    const atlas = artCanvas(
      cellW * cols,
      cellH * Math.ceil(sources.length / cols),
    );
    const painter = atlas.getContext("2d")!;
    sources.forEach((source, i) =>
      painter.drawImage(
        source.image,
        (i % cols) * cellW,
        Math.floor(i / cols) * cellH,
      ),
    );
    const groups = new Map<string, T.BufferGeometry[]>();
    for (const { art, matrix } of this.decals) {
      const index = sources.indexOf(art);
      const piece = this.planeGeometry.clone().applyMatrix4(matrix);
      const uv = piece.getAttribute("uv");
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          ((index % cols) * cellW + 0.5 + uv.getX(i) * (art.image.width - 1)) /
            atlas.width,
          1 -
            (Math.floor(index / cols) * cellH +
              0.5 +
              (1 - uv.getY(i)) * (art.image.height - 1)) /
              atlas.height,
        );
      const floor = elevation(matrix.elements[12], matrix.elements[14]);
      const cell = [floor,Math.floor(matrix.elements[12]/20),Math.floor(matrix.elements[14]/20)].join(",");
      const group = groups.get(cell);
      if (group) group.push(piece);
      else groups.set(cell, [piece]);
    }
    const decals = this.surfaces.attach(
      new T.MeshBasicMaterial({ map: texture(atlas), color: "#d9d1d9" }),
      true,
    );
    for (const [cell, parts] of groups) {
      const floor = Number(cell.split(",")[0]);
      const mesh = new T.Mesh(mergeGeometries(parts), decals);
      this.floorBatches.push({ mesh, floor });
      this.scene.add(mesh);
      parts.forEach((part) => part.dispose());
    }
    for (const [floor, patches] of this.pools) {
      const mesh = new T.Mesh(
        mergeGeometries(patches),
        new T.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          depthWrite: false,
        }),
      );
      mesh.material.onBeforeCompile = (shader) => {
        shader.uniforms.circuitLevels = this.circuitLevels;
        shader.vertexShader =
          "attribute float fixtureCircuit; uniform vec4 circuitLevels;\n" +
          shader.vertexShader.replace(
            "#include <color_vertex>",
            `#include <color_vertex>
          vColor.a *= circuitLevels[int(fixtureCircuit)];`,
          );
      };
      this.poolMeshes.set(floor, mesh);
      this.scene.add(mesh);
      patches.forEach((p) => p.dispose());
    }
    sources.forEach((s) => s.dispose());
    this.decals = [];
    this.pools.clear();
  }
  private buildGround() {
    this.box(17, -0.47, 11, 64, 0.56, 48, "#333d53");
    for (const a of campusAreas) {
      this.box(
        a.x + a.w / 2,
        -0.21,
        a.z + a.d / 2,
        a.w,
        0.36,
        a.d,
        a.id === "yard" ? "#4e554e" : "#55536c",
      );
    }
    const tiles = new Map<string, [number, number][]>();
    for (const a of campusAreas)
      for (let x = a.x; x < a.x + a.w; x++)
        for (let z = a.z; z < a.z + a.d; z++) {
          const id =
            roomAt(x + 0.5, z + 0.5)?.id ||
            (a.id === "yard" ? "yard" : `corridor-${a.id}`);
          if (!tiles.has(id)) tiles.set(id, []);
          tiles.get(id)!.push([x, z]);
        }
    const geometry = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    for (const [id, cells] of tiles) {
      const mesh = new T.InstancedMesh(
        geometry,
        this.surfaces.attach(
          new T.MeshLambertMaterial({
            map:
              finish(id) ??
              floorTexture(
                id.startsWith("corridor") || id === "yard"
                  ? "corridor"
                  : id === "terrace"
                    ? "lounge"
                    : id,
              ),
            color:
              tileColors[id] ||
              rooms.find((r) => r.id === id)?.color ||
              (id === "yard" ? "#777f85" : "#9b91a6"),
          }),
        ),
        cells.length,
      );
      const matrix = new T.Matrix4();
      cells.forEach(([x, z], i) =>
        mesh.setMatrixAt(
          i,
          matrix.makeTranslation(
            x + 0.5,
            0.01 + elevation(x + 0.5, z + 0.5),
            z + 0.5,
          ),
        ),
      );
      mesh.computeBoundingSphere();
      this.scene.add(mesh);
      const [x, z] = cells[0];
      this.floorBatches.push({ mesh, floor: elevation(x + 0.5, z + 0.5) });
    }
    for (let x = 1; x < 30; x += 2)
      this.box(x, 0.019, 11.94, 1.05, 0.014, 0.07, "#c6ab91");
    for (const x of [58.4,59.6]) this.box(x,.028,33,.11,.015,110,"#ddad70");
    for (const z of [-19.5,-18]) this.box(45,.028,z,28,.015,.11,"#ddad70");
    for (const z of [0,26,52,78]) {
      this.decal(56.25,.045,z+1,3.5,1.2,sign("HALL " + "ABCD"[z/26]),0,true);
    }
    // The staff route starts at the security desk and turns toward the relay aisle.
    this.box(5, 0.026, 8.2, 0.12, 0.015, 5.6, "#89bcbd");
    this.box(17.8, 0.026, 11, 25.7, 0.015, 0.12, "#89bcbd");
    for (const z of [2.9, 6.2, 10.3]) {
      this.box(36, 0.02, z, 9.1, 0.017, 0.05, "#b49985");
      this.box(36, 0.02, z + 0.16, 9.1, 0.017, 0.04, "#7a8296");
    }
    for (let i = 0; i < 7; i++)
      this.box(
        31.4 + i * 0.36,
        0.023,
        10.8,
        0.18,
        0.015,
        1.25,
        i % 2 ? "#bf9c77" : "#565672",
      );
    this.box(4, 0.022, 18.2, 5.6, 0.035, 3.1, "#b77372");
    this.box(4, 0.045, 18.2, 5.28, 0.029, 2.84, "#d59c82");
    this.box(4, 0.064, 18.2, 5.02, 0.021, 2.6, "#80617d");
    for (let i = 0; i < 5; i++)
      this.box(2 + i, 0.08, 19.12, 0.34, 0.011, 0.15, "#c89585");
  }
  private buildWall(r: Rect) {
    const group = new T.Group(),
      { x, z } = center(r);
    const long = r.w > r.d;
    const id =
      roomAt(x + (long ? 0 : 0.22), z + (long ? 0.22 : 0))?.id ?? "corridor";
    const color =
      themes[id] || rooms.find((room) => room.id === id)?.color || "#776881";
    // Fixed cutaway keeps the floor plan legible without animating walls as the player moves.
    const h =
      r.z <= 0 || r.x <= 0 ? 2.7 : r.z >= 21.9 || r.x >= 41.9 ? 1.02 : 1.25;
    group.position.set(x, elevation(x, z), z);
    this.scene.add(group);
    this.solid(group, 0, h / 2, 0, r.w, h, r.d, color);
    this.solid(
      group,
      0,
      h * 0.26,
      0,
      r.w + 0.018,
      h * 0.51,
      r.d + 0.022,
      "#49415f",
    );
    this.solid(group, 0, 0.1, 0, r.w + 0.038, 0.13, r.d + 0.043, "#a599a4");
    this.solid(
      group,
      0,
      h * 0.51,
      0,
      r.w + 0.025,
      0.06,
      r.d + 0.027,
      "#a089a0",
    );
    this.solid(group, 0, h, 0, r.w + 0.055, 0.115, r.d + 0.055, "#b0a0ac");
    const n = Math.floor((long ? r.w : r.d) / 1.8);
    for (let i = 1; i < n; i++) {
      const v = (i / n - 0.5) * (long ? r.w : r.d);
      this.solid(
        group,
        long ? v : 0,
        h * 0.75,
        long ? 0 : v,
        long ? 0.045 : r.w + 0.025,
        h * 0.43,
        long ? r.d + 0.027 : 0.045,
        "#6e627b",
      );
    }
    const parts = group.children.map((child) => {
      const m = child as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>;
      m.updateMatrix();
      const part = m.geometry.clone().applyMatrix4(m.matrix);
      const { r, g, b } = m.material.color;
      const colors = new Float32Array(part.getAttribute("position").count * 3);
      for (let i = 0; i < colors.length; i += 3) {
        colors[i] = r;
        colors[i + 1] = g;
        colors[i + 2] = b;
      }
      part.setAttribute("color", new T.BufferAttribute(colors, 3));
      return part;
    });
    const wall = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    group.clear();
    group.add(new T.Mesh(wall, this.wallMaterial));
  }
  private buildFixedPortals() {
    const portals = [
      ...technicalOpenings,
      {x:-.25,z:9.9,w:.25,d:2.2}, // Arrival from the campus yard
      ...[10,20].map(x => ({x:x-.12,z:4,w:.24,d:2})), // Staff cross-connections
    ];
    for (const portal of portals) {
      const {x,z} = center(portal);
      if (doors.some(door => Math.hypot(x-center(door).x,z-center(door).z)<.3)) continue;
      const horizontal = portal.w > portal.d;
      const width = horizontal ? portal.w : portal.d;
      for (const side of [-1,1]) {
        const offset = side * (width/2+.04);
        this.box(x+(horizontal?offset:0),1.03,z+(horizontal?0:offset),.15,2.06,.15,"#a4aabe");
      }
      this.box(x,2.12,z,horizontal?width+.23:.26,.18,horizontal?.26:width+.23,"#778397");
      this.box(x,.024,z,horizontal?width:.6,.016,horizontal?.6:width,"#6d8a8c");
    }
  }
  private buildDoors() {
    for (const door of doors) {
      const { x, z } = center(door),
        alongX = door.w > door.d;
      const width = alongX ? door.w : door.d;
      for (const side of [-1, 1]) {
        const d = side * width * 0.5;
        this.box(
          x + (alongX ? d : 0),
          1.04,
          z + (alongX ? 0 : d),
          0.19,
          2.06,
          0.19,
          "#c6a8ad",
        );
        this.box(
          x + (alongX ? d : 0),
          1.95,
          z + (alongX ? 0 : d),
          0.24,
          0.24,
          0.24,
          "#8d7895",
        );
      }
      // Narrow lintels are mounted behind the cutaway, away from the player's head.
      const leaf = this.solid(
        this.scene,
        x,
        0.91 + elevation(x, z),
        z,
        alongX ? door.w : 0.17,
        1.82,
        alongX ? 0.17 : door.d,
        "#d09c78",
      );
      this.panels.set(door.id, leaf);
      this.box(
        x,
        0.027,
        z,
        alongX ? door.w : 0.65,
        0.02,
        alongX ? 0.65 : door.d,
        "#6e6880",
      );
    }
  }
  private buildRoomDetails() {
    for (const r of rooms) {
      const isVestibule = plantGroups.some(group => group.vestibule === r);
      if (isVestibule || r === apron) continue;
      const isPlant = plantGroups.some(group => group.systems.some(system => system.room === r));
      const x = r.x + r.w * 0.5 + (isPlant ? 2.9 : 0),
        z = r.z;
      if (r.id === "fuel" || r.id === "gis" || r.id === "carport") {
        this.box(x, 0.85, z, 0.11, 1.62, 0.11, "#7f7d89");
        this.decal(x, 1.39, z + 0.13, 1.71, 0.38, sign(r.name.toUpperCase()));
        continue;
      }
      if (z === 0) {
        const paneZ = 0.034,
          paneW = r.id === "hall" ? 2.2 : 2.75;
        for (const off of [-2.7, 2.7]) {
          this.box(x + off, 1.68, paneZ, paneW, 0.96, 0.13, "#92879b");
          this.box(
            x + off,
            1.7,
            paneZ + 0.08,
            paneW - 0.18,
            0.77,
            0.047,
            "#445f74",
          );
          this.box(
            x + off,
            1.49,
            paneZ + 0.11,
            paneW - 0.23,
            0.27,
            0.036,
            "#5c7383",
          );
          this.box(x + off, 1.7, paneZ + 0.135, 0.07, 0.76, 0.04, "#9d8fa0");
          this.box(
            x + off,
            1.2,
            paneZ + 0.17,
            paneW + 0.17,
            0.11,
            0.26,
            "#c0a6a7",
          );
        }
      }
      this.box(x, 1.88, z + 0.095, 1.72, 0.46, 0.22, "#8b738a");
      const captions: Record<string, string> = {
        reception: "SECURITY DESK",
        noc: "WATCH ROOM",
        mmr: "CROSS CONNECT",
        lounge: "THE BREAK ROOM",
        crew: "DISPATCH", staging: "RACK STAGING",
        electrical: "AUX / UPS",
        hall: "HALL A / RELAY",
        "hall-b": "HALL B / FREIGHT", "hall-c":"HALL C", "hall-d":"HALL D",
      };
      this.decal(
        x,
        1.88,
        z + 0.221,
        1.59,
        0.4,
        sign(captions[r.id] || r.name.toUpperCase()),
      );
      this.box(x, 0.04, z + 0.83, 1.8, 0.042, 0.64, "#766381");
      this.box(x + 1.5, 1.79, z + 0.08, 0.51, 0.24, 0.18, "#f7ca85");
      this.box(x + 1.5, 1.98, z + 0.084, 0.62, 0.12, 0.24, "#5d4f69");
      if (r.id === "hall") {
        this.pool(31.8, 10.7, 2.25, "#ffc57e", 0.13);
        this.pool(40.5, 2.7, 1.6, "#bbafdc", 0.12);
      } else {
        this.pool(
          x,
          z + (z === 0 ? 6.25 : 2.6),
          r.id === "lounge" ? 4.2 : 2.55,
          "#ffc780",
          r.id === "lounge" ? 0.27 : 0.15,
        );
      }
    }
    // Paired headers run above the fan banks. Gantries stop short of the
    // inspection aisle so that the player's silhouette remains readable.
    for (const group of plantGroups) {
      const cooling=group.systems[2].room;
      for(const x of [22,28]) for(const dx of [-.2,.2])
        this.box(x+dx,2.95,cooling.z+cooling.d/2,.23,.24,cooling.d-1,dx<0?"#78abb2":"#ac8373");
      this.decal(2,.07,group.z+2,3,1.1,sign("EXIT / WEST"),0,true);
      this.decal(28,.07,group.z+2,3,1.1,sign("HALL "+group.hall.tag),0,true);
    }
    for (const [index,bay] of dockBays.entries()) {
      const {x,width,open} = bay;
      const z = dockFaceZ;
      this.box(x,3.85,z,width+.45,.25,.72,"#c59c75");
      for (const side of [-1,1]) {
        this.box(x+side*width/2,1.8,z,.22,3.6,.4,"#bc9672");
        this.box(x+side*width*.4,.038,z-5,.13,.03,9,"#e8c483");
      }
      const slats = open ? 2 : 10;
      for(let i=0;i<slats;i++) this.box(x,3.48-i*.35,z,width,.34,.23,"#82909a");
      const notice = sign(open ? "BAY 2 / OPEN" : "OFFLINE / NO POWER",open?"#9bd9a4":"#e7a185");
      for (const side of [-1,1]) this.decal(x,open?3.22:2.1,z+side*.19,3.1,.52,notice,side<0?Math.PI:0);
      this.decal(x,.065,z-6,2.2,1.2,sign("0"+(index+1)),0,true);
    }
    this.box(apron.x+apron.w/2,.03,apron.z+1,apron.w-1,.025,.18,"#a9bcb1");
    for (let bay=0;bay<4;bay++) {
      const z=bay*26-11;
      for (const x of [36.5,45.5,54]) {
        this.box(x,2.1,z,.22,4.2,.26,"#82909f");
        this.box(x,3.85,z+10,.28,.22,20,"#697b8a");
      }
      this.box(45,4.15,z,18,.3,.3,"#97a6ac");
      this.decal(45,3.71,z+.22,2.5,.6,sign("HALL " + "ABCD"[bay]));
    }
    for (const z of [4.3, 8.5]) {
      this.box(36.65, 2.77, z, 9.2, 0.125, 0.36, "#737181");
      for (let x = 32.4; x < 41; x += 0.65)
        this.box(x, 2.85, z, 0.07, 0.06, 0.4, "#a19a9a");
      for (const x of [33.2, 40.4])
        this.box(x, 2.49, z, 0.075, 0.55, 0.075, "#83869b");
    }
    this.box(40.55, 2.2, 10.26, 0.24, 0.24, 0.33, "#b18c83");
    this.box(40.7, 2.2, 8.2, 0.14, 0.14, 4, "#c68173");
    this.box(40.92, 2.44, 8.2, 0.12, 0.12, 4, "#82b0b4");
    this.box(4.7, 0.89, 13.22, 1.05, 0.61, 0.1, "#e4bb8e");
    this.decal(
      4.7,
      0.89,
      13.291,
      1.02,
      0.59,
      sign("SOUP  TODAY", "#facb90", "#915f6f"),
    );
    this.decal(3.1, 1.75, 0.15, 0.84, 0.7, sign("HOME", "#bd9b90", "#776681"));
    for (const x of [4.8, 14.8, 24.8, 29])
      this.pool(x, 10.65, 1.85, "#faca86", 0.13);
  }
  private buildStaffArchitecture() {
    const finishes = [
      ["reception", "#9ebec2"], ["noc", "#677fae"], ["mmr", "#8eaaa8"],
      ["lounge", "#cf9b82"], ["crew", "#c4a688"], ["electrical", "#bbaa79"],
      ["workshop", "#cda86c"], ["client", "#a88fae"], ["training", "#82b4c5"],
      ["fiber", "#80afc6"], ["archive", "#c2a388"], ["bath-common", "#7bafae"],
    ] as const;
    for (const [id, finish] of finishes) {
      const room = rooms.find(candidate => candidate.id === id);
      if (!room) continue;
      const {x,z,w,d} = room;
      // Inlaid thresholds and low perimeter trim remain visible in cutaway.
      this.box(x+w/2,.021,z+d/2,w-.52,.014,.06,finish);
      this.box(x+.27,.026,z+d/2,.072,.013,d-.52,finish);
      this.box(x+w-.27,.026,z+d/2,.072,.013,d-.52,finish);
      for (const fraction of [.26,.74]) {
        this.box(x+w*fraction,2.64,z+d*.55,1.15,.12,.36,"#666778");
        this.box(x+w*fraction,2.56,z+d*.55,.96,.04,.29,finish);
      }
    }
    const terrace = rooms.find(room => room.id === "terrace")!;
    for (let x = terrace.x+.4; x < terrace.x+terrace.w; x += 2)
      this.box(x,.58,terrace.z+terrace.d-.15,.13,1.16,.17,"#9fa6ae");
    this.box(terrace.x+terrace.w/2,1.17,terrace.z+terrace.d-.15,terrace.w,.11,.16,"#9fa6ae");
    for (const z of [2.0,5.5,8.8]) {
      this.box(-.25,2.48,z,.68,.21,2.55,"#718191");
      this.box(-.48,2.36,z,.23,.06,2.25,"#b5ac92");
    }
  }

  private buildHallArchitecture() {
    for (const [index, group] of plantGroups.entries()) {
      const hall = group.hall;
      const tint = ["#a8d9e1", "#bdb5e7", "#9bd5c1", "#e0bba8"][index];
      // Floor-level guides and ceiling-height luminaires span rack rows
      // without adding objects to the cross aisles.
      for (const offset of [4.8,9.8,15.8,21.8]) {
        const z = hall.z + offset;
        this.box(44,2.94,z,15,.12,.31,"#626d80");
        this.box(44,2.86,z,14.6,.06,.15,tint);
        this.box(54.8,.024,z,.09,.019,3.1,tint);
      }
      for (const [number, offset] of [5,10,16,22].entries())
        this.decal(54.1,.038,hall.z+offset,1.1,.43,sign(hall.tag + "0" + (number+1)),0,true);

      for (const {room,kind} of group.systems) {
        const edge = room.x + .42;
        for (let z = room.z + 4; z < room.z + room.d - 1; z += 4) {
          this.box(edge,.44,z,.055,.8,.12,"#8996a6");
          this.box(edge,1.87,z,.055,.14,1.9,kind === "cooling" ? "#83a3ad" : "#c9a879");
        }
      }
    }
  }

  private buildCampusDetails() {
    for (const [x, z, w, d] of [
      [-34, 11.9, 2.2, 0.94],
      [-28, 10.1, 1.7, 0.61],
      [-19, 9.8, 1.4, 0.72],
      [-6, 11.4, 2.1, 0.81],
    ]) {
      this.box(x, 0.027, z, w, 0.012, d, "#3e5266");
      this.box(x + 0.14, 0.042, z, w * 0.8, 0.012, d * 0.82, "#526781");
      this.box(x - 0.1, 0.055, z + 0.1, w * 0.58, 0.01, 0.048, "#998a9e");
    }
    this.box(-33.2, 2.8, 7.6, 7.7, 0.28, 2.2, "#737f97");
    for (const x of [-37, -29.5])
      this.box(x, 1.35, 8.32, 0.21, 2.7, 0.27, "#8895a7");
    this.pool(-33, 9.1, 3.6, "#ffcf87", 0.31);
    this.pool(194.5, 4.7, 4.9, "#ffe1a2", 0.36);
    this.pool(203.5, 5, 4.7, "#ffce87", 0.31);
    this.pool(159, 4.5, 2.8, "#9ea3ef", 0.2);
    this.pool(169, 4.5, 3.8, "#e0b085", 0.28);
    this.pool(164, 12.7, 4.3, "#ffba86", 0.34);
    this.pool(157, 13, 3.1, "#c2af9b", 0.24);
    this.pool(171, 13, 3.1, "#d4aea9", 0.25);

    for (const x of [-23, -13.1])
      for (const z of [16, 20.6]) {
        this.box(x, 1.29, z, 0.17, 2.58, 0.17, "#999aab");
        this.box(x, 2.57, z, 0.26, 0.12, 0.25, "#d1afa6");
      }
    this.box(-18.1, 2.65, 20.1, 10.3, 0.17, 1.2, "#777d91");
    this.box(-18.1, 2.52, 16.02, 10.3, 0.16, 0.25, "#9d95a0");
    for (let i = 0; i < 11; i++) {
      this.box(-24 + i * 2.1, 0.034, 10.8, 0.95, 0.024, 0.08, "#d2c29a");
      this.box(-24 + i * 1.15, 0.027, 13.55, 0.55, 0.025, 0.07, "#b38e86");
    }
    for (const x of [-24, -15, -1.5]) {
      this.box(x, 1.73, 8.8, 0.12, 3.46, 0.12, "#81899c");
      this.box(x + 0.28, 3.42, 8.8, 0.68, 0.13, 0.34, "#b1aab3");
      this.box(x + 0.28, 3.34, 8.8, 0.42, 0.07, 0.24, "#fed394");
      this.pool(x, 8.9, 2.75, "#ffc77d", 0.19);
    }
    for (const z of [0.3, 3.1, 6, 14.6, 18]) {
      this.box(-0.1, 2.85, z, 0.25, 0.33, 2.2, "#776881");
      this.box(-0.22, 2.62, z, 0.13, 0.16, 2.25, "#a591a4");
    }
    // The high cutaway opens onto the valley instead of a second indoor ceiling.
    for (let i = 0; i < 5; i++) {
      const hill = new T.Mesh(
        new T.ConeGeometry(6.8, 4 + (i % 3), 4),
        this.material(i % 2 ? "#485265" : "#3d4e63"),
      );
      hill.position.set(111 + i * 8, 0.4, -8 - (i % 2) * 2);
      hill.rotation.y = Math.PI * 0.25;
      this.scene.add(hill);
      this.box(122 + i * 3.7, 0.2, 22 + (i % 2), 0.9, 0.45, 0.7, "#675f6c");
      this.box(
        122 + i * 3.7,
        0.32,
        22 + (i % 2) + 0.36,
        0.26,
        0.16,
        0.06,
        i % 2 ? "#e0ae78" : "#4b5265",
      );
    }
    for (const s of stairs) {
      for (let i = 0; i < 5; i++) {
        this.box(
          s.x,
          0.1 * (i + 1),
          s.z - 0.55 - i * 0.2,
          1.45,
          0.2 * (i + 1),
          0.21,
          "#93849b",
        );
        this.box(
          s.x,
          0.21 * (i + 1),
          s.z - 0.44 - i * 0.2,
          1.46,
          0.045,
          0.08,
          "#d5b8a5",
        );
      }
      for (const offset of [-0.79, 0.79])
        this.box(s.x + offset, 0.68, s.z - 0.89, 0.095, 1.36, 1.08, "#665a76");
      this.decal(s.x, 1.6, s.z - 0.63, 1.52, 0.35, sign(s.label));
    }
  }
  private buildOutside() {
    // Extend the visible site beyond the navigable apron and walks. All
    // above-grade scenery sits outside the collision footprint.
    this.box(13, -.65, 29, 129, .55, 152, "#374c54");
    this.box(13, -.28, -42, 121, .1, 11, "#50566a");
    this.box(44, -.27, -38, 12, .1, 11, "#50566a");
    for (let x = -44; x < 68; x += 5)
      this.box(x, -.216, -42, 2.6, .012, .09, "#b6a387");

    this.box(-20, -.27, -7, 25, .16, 14, "#555869");
    for (let x = -30; x <= -10; x += 3.1) {
      this.box(x, -.18, -8, .095, .016, 6, "#b3a6a0");
    }
    this.box(-31, -.17, -11, 23, .018, .13, "#b3a6a0");
    for (const [x,color] of [[-27.5,"#897783"],[-18.2,"#627683"]] as const) {
      this.box(x,.39,-8,1.8,.77,4.4,color);
      this.box(x,.92,-8.15,1.65,.5,2.15,"#384e62");
      this.box(x,.47,-5.78,1.45,.13,.07,"#c38780");
    }

    for (let z = -19; z < 94; z += 4) {
      this.box(62.25,.54,z,.46,1.08,.3,"#8d9ca3");
      this.box(63.16,-.13,z,1.2,.12,3.8,"#707c82");
    }
    this.box(62.37,.99,34,.31,.24,109,"#8d9ca3");
    this.box(31,.58,91.25,62,.94,.36,"#748695");
    this.box(31,1.08,91.3,62,.17,.47,"#a3b0ae");

    for (let cluster = 0; cluster < 12; cluster++) {
      const x = -43 + cluster * 10;
      const tree = new T.Mesh(
        new T.ConeGeometry(2.4 + cluster % 3, 5 + cluster % 4, 4),
        this.material(cluster % 2 ? "#536e71" : "#405e65"),
      );
      tree.position.set(x, 2.2, -53 - (cluster % 3) * 4);
      tree.rotation.y = Math.PI * .25;
      this.scene.add(tree);
    }
    // The arrival walk passes the illuminated name board at the yard edge.
    this.box(-10,1.6,-.2,5.6,1.6,.35,"#505a71");
    for (const x of [-12.4,-7.6])
      this.box(x,.7,-.2,.2,1.4,.35,"#7d8997");
    this.decal(-10,1.7,.01,5.25,1.05,sign("KYUSHU DATA CENTER"));
    this.pool(-10,1.15,2.4,"#f8cb93",.16);
  }

  private pool(
    x: number,
    z: number,
    r: number,
    color: string,
    opacity: number,
  ) {
    const y = elevation(x, z);
    const room = roomAt(x, z)?.id;
    const independent = [
      "lounge",
      "roadside",
      "isolation",
      "archive",
      "bench",
      "records",
    ].includes(room ?? "");
    const circuit: Circuit = independent
      ? "independent"
      : room === "hall"
        ? "it"
        : room === "bath-common" || room === "mechanical"
          ? "cooling"
          : "essential";
    this.fixtures.push({
      circuit,
      point: new T.Vector3(x, y + 1.55, z),
      tint: color,
      radius: r * 1.23,
      intensity: opacity * 15,
    });
    const tint = new T.Color(color);
    for (let i = 0; i < 3; i++) {
      const patch = new T.CircleGeometry(r * (1 - i * 0.24), 20)
        .rotateX(-Math.PI / 2)
        .translate(x, 0.09 + i * 0.002 + elevation(x, z), z);
      const colors = new Float32Array(patch.getAttribute("position").count * 4);
      for (let j = 0; j < colors.length; j += 4) {
        colors[j] = tint.r;
        colors[j + 1] = tint.g;
        colors[j + 2] = tint.b;
        colors[j + 3] = opacity / 3;
      }
      patch.setAttribute("color", new T.BufferAttribute(colors, 4));
      const circuits = ["independent", "essential", "cooling", "it"];
      const ids = new Float32Array(patch.getAttribute("position").count).fill(
        circuits.indexOf(circuit),
      );
      patch.setAttribute("fixtureCircuit", new T.BufferAttribute(ids, 1));
      const patches = this.pools.get(y);
      if (patches) patches.push(patch);
      else this.pools.set(y, [patch]);
    }
  }
  private figure(art: ReturnType<ReturnType<typeof spriteAtlas>>): Figure {
    const sprite = characterPlane(art.map);
    const shadow = new T.Mesh(
      new T.CircleGeometry(0.52, 12).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: "#252036",
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    shadow.scale.z = 0.68;
    this.scene.add(sprite, shadow);
    return { sprite, shadow, set: art.set };
  }
  private withMark(f: Figure) {
    f.mark = new T.Sprite(this.markMaterials[0]);
    f.mark.scale.set(0.69, 0.69, 1);
    f.mark.renderOrder = 11;
    f.mark.visible = false;
    this.scene.add(f.mark);
    return f;
  }
  private markAt(f: Figure, p: Point, symbol: number, small = false) {
    f.mark!.visible = true;
    f.mark!.position.set(p.x, elevation(p.x, p.z) + (small ? 1.2 : 2.05), p.z);
    f.mark!.material = this.markMaterials[symbol];
  }
  private paint(
    f: Figure,
    p: Point,
    heading: number,
    speed: number,
    running: boolean,
    surprise = false,
    dog = false,
    reaction?: "angry" | "search" | "tired" | "pleased",
    tempo = 1,
  ) {
    const angle = Math.atan2(
      Math.sin(heading) - Math.cos(heading),
      Math.sin(heading) + Math.cos(heading),
    );
    const index =
      Math.abs(angle) < 0.78
        ? 0
        : angle >= 0.78 && angle < 2.36
          ? 1
          : angle <= -0.78 && angle > -2.36
            ? 3
            : 2;
    const frame = surprise ? 5 :
      reaction === "pleased" && speed <= .12 ? characterFrames.relieved[Math.floor(this.age * 5) % 2] :
      reaction === "angry" ? characterFrames.angry[Math.floor(this.age * 14 * tempo) % 4] :
      reaction === "search" && speed <= .12 ? characterFrames.search[Math.floor(this.age * 3 * tempo) % 2] :
      reaction === "tired" && speed <= .12 ? 16 :
      speed > .12 ? (running ? characterFrames.run : characterFrames.walk)[
        Math.floor(this.age * (running ? 19 : 13) * tempo) % 4
      ] : Math.floor(this.age * 1.6) % 5 === 4 ? 2 : 0;
    f.set(index, frame);
    const size = dog ? 1.48 : 2.05;
    placeCharacterPlane(f.sprite, p.x, 0.06 + elevation(p.x, p.z), p.z);
    sizeCharacterPlane(f.sprite, size);
    f.shadow.position.set(p.x, 0.091 + elevation(p.x, p.z), p.z);
  }
  private beam(color: string): Beam {
    const geometry = new T.BufferGeometry();
    const p = new T.BufferAttribute(new Float32Array(36 * 9), 3);
    p.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute("position", p);
    const m = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({
        color,
        opacity: 0.22,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 2;
    this.scene.add(m);
    return m;
  }
  private lightFan(
    mesh: Beam,
    origin: Point,
    range: number,
    sample: (edge: number) => Point,
    extra: readonly Rect[],
    segments: number,
  ) {
    const p = mesh.geometry.getAttribute("position");
    let previous: Point | undefined;
    const y = 0.118 + elevation(origin.x, origin.z);
    for (let i = 0; i <= segments; i++) {
      const vector = sample((i * 2) / segments - 1);
      const d = rayDistance(origin, vector.x, vector.z, range, extra);
      const point = { x: origin.x + vector.x * d, z: origin.z + vector.z * d };
      if (previous) {
        const j = (i - 1) * 3;
        p.setXYZ(j, origin.x, y, origin.z);
        p.setXYZ(j + 1, previous.x, y, previous.z);
        p.setXYZ(j + 2, point.x, y, point.z);
      }
      previous = point;
    }
    p.needsUpdate = true;
    mesh.geometry.setDrawRange(0, segments * 3);
  }
  resize() {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.aspect = w / h;
    this.baseSpan = this.aspect < 1 ? Math.max(17, 9.9 / this.aspect) : 14.2;
    // Render at CSS density on phones. Cap larger desktops independently of devicePixelRatio.
    // Pixel edges come from the hand-built atlases and nearest sampling, not a coarse screen.
    const scale = this.renderScale * Math.min(1, 1120 / w, 960 / h);
    this.needsFrame = true;
    this.renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    this.project();
  }
  private project() {
    const span = (this.baseSpan / this.zoom) * this.followZoom;
    this.camera.left = (-span * this.aspect) / 2;
    this.camera.right = -this.camera.left;
    this.camera.top = span / 2;
    this.camera.bottom = -this.camera.top;
    this.camera.updateProjectionMatrix();
  }
  balanceResolution(dt: number) {
    if (dt <= 0 || dt > 0.5) return;
    this.renderBudget += (dt - this.renderBudget) * 0.12;
    this.scaleCooldown -= dt;
    if (this.scaleCooldown > 0) return;
    const next =
      this.renderBudget > 0.045
        ? Math.max(0.52, this.renderScale * 0.78)
        : this.renderBudget < 0.025
          ? Math.min(1, this.renderScale + 0.08)
          : this.renderScale;
    if (next === this.renderScale) return;
    this.renderScale = next;
    this.scaleCooldown = 1.3;
    this.resize();
  }
  draw(s: State, c: Chase, m: Motion, dt: number, shot?: CinematicShot, party: readonly PartyPose[] = []) {
    this.crossoverMarker.visible = !shot && s.stage === 1 && s.campaign.flags.includes(maraSignalFlag) &&
      !s.campaign.flags.includes(maraCrossoverFlag);
    this.crossoverMarker.material.color.set(c.maraCrossover ? "#9de7cb" : "#e6c590");
    const aim = c.enemies.find(e=>e.lightTag)?.lightTag?.aim;
    this.tagTarget.visible = Boolean(aim && !shot && elevation(s.x,s.z)===0);
    if (aim) this.tagTarget.position.set(aim.x,.065,aim.z);
    this.spareRacks.forEach((model,index)=>{
      const rack = c.spareRacks?.[index];
      model.visible = Boolean(rack && !shot && elevation(s.x,s.z)===0 &&
        Math.hypot(s.x-rack.x,s.z-rack.z)<28);
      if (rack && model.visible) {
        model.position.set(rack.x,0,rack.z);
        this.rackLamps[index].material.color.set(rackDocked(rack,rackBays[index])?"#abffbe":rackBays[index].color);
      }
    });
    this.serviceLight.intensity = !shot && rackPowerRestored(s.campaign.flags) ? 4 : 0;
    this.needsFrame = false;
    const floor = elevation(s.x, s.z);
    const district = districtAt(s.x, s.z);
    const interior = interiorAt(s.x, s.z);
    const expansion = expansionAt(s.x,s.z);
    this.campus.visible = !district && !interior && !expansion;
    this.regional.show(district);
    this.indoors.show(interior);
    this.expanded.show(expansion);
    if (floor !== this.activeFloor) {
      this.activeFloor = floor;
      for (const batch of this.floorBatches)
        batch.mesh.visible = batch.floor === floor;
    }
    this.age += dt;
    this.beamAge += dt;
    const reduced = document.body.classList.contains("reduce-motion");
    if (
      this.first ||
      Math.hypot(this.target.x - s.x, this.target.z - s.z) > 8
    ) {
      this.target.set(s.x, elevation(s.x, s.z), s.z);
      this.first = false;
    }
    if (shot) this.target.set(shot.focus.x, floor, shot.focus.z);
    else {
      const follow = 1 - Math.exp(-dt * 8);
      this.target.x += (s.x - this.target.x) * follow;
      this.target.z += (s.z - this.target.z) * follow;
    }
    const zoom = 1 + (c.contact && !reduced ? 0.23 : 0);
    if (Math.abs(this.followZoom - zoom) > 0.001) {
      this.followZoom += (zoom - this.followZoom) * (1 - Math.exp(-dt * 4));
      this.project();
    }
    this.camera.position.set(
      this.target.x + cameraOffset.x,
      this.target.y + cameraOffset.y,
      this.target.z + cameraOffset.z,
    );
    this.camera.lookAt(this.target);
    const area = areaAt(s.x, s.z);
    this.field.update(
      !expansion && area === "lower" && s.campaign.day === 7,
      s.x,
      s.z,
      this.age,
      reduced,
    );
    const weather = district && weatherFor(district, s.campaign.day);
    this.rain.draw(
      this.age,
      expansion ? expansion.level === "Roof" : interior ? false : district ? weather === "rain" || weather === "mist" : area === "yard" || roomAt(s.x, s.z)?.id === "terrace",
      reduced,
    );
    const task = goal(s);
    const objective =
      task?.room ??
      (s.campaign.ending && !s.campaign.finished
        ? endings[s.campaign.ending].room
        : null);
    const destination = objective && rooms.find((r) => r.id === objective);
    this.beacon.visible = !district && !interior && !expansion && !!destination && !c.contact;
    this.resident.sprite.visible = this.resident.shadow.visible = !!district || !!interior || !!expansion;
    this.lead.visible = false;
    if (expansion) {
      const person=expansion.resident.point;
      this.selectResident(expansionFloors.indexOf(expansion)%districts.length);
      this.paint(this.resident,person,Math.atan2(s.x-person.x,s.z-person.z),0,false);
      this.lead.visible = !s.found.includes(expansion.discovery.id) && !c.contact;
      this.lead.position.set(expansion.discovery.point.x,1.8+(reduced?0:.1*Math.sin(this.age*4)),expansion.discovery.point.z);
    }
    if (interior) {
      const person = interiorResident(interior,s.campaign.day);
      this.selectResident(interiors.indexOf(interior), true);
      this.paint(this.resident, person, Math.atan2(s.x-person.x,s.z-person.z), 0, false);
      this.lead.visible = Boolean(adventureFor(s,interior.id)) && !c.contact;
      this.lead.position.set(person.x,1.82+(reduced ? 0 : .11*Math.sin(this.age*4)),person.z);
    }
    const visitor = travelerAt(s);
    this.traveler.sprite.visible = this.traveler.shadow.visible = Boolean(interior && visitor?.room === interior);
    if (interior && visitor?.room === interior)
      this.paint(this.traveler,visitor,Math.atan2(s.x-visitor.x,s.z-visitor.z),0,false);
    if (district) {
      const person = stationPoint(district, district.resident);
      this.selectResident(districts.indexOf(district));
      this.paint(this.resident, person, Math.atan2(s.x-person.x,s.z-person.z), 0, false);
      const flags = s.campaign.flags;
      const next = !flags.includes("region-help-"+district.id) || flags.includes("region-found-"+district.id)
        ? person : stationPoint(district,district.objective);
      this.lead.visible = !flags.includes("region-done-"+district.id) && !c.contact;
      this.lead.position.set(next.x, 1.82 + (reduced ? 0 : .11*Math.sin(this.age*4)), next.z);
    }
    if (destination) {
      const [x, z] = destination.entry;
      this.beacon.position.set(
        x,
        elevation(x, z) + 1.35 + (reduced ? 0 : 0.14 * Math.sin(this.age * 3)),
        z,
      );
    }
    for (const [name, guest] of this.guests) {
      guest.sprite.visible = guest.shadow.visible = false;
      if (district || interior || expansion || task?.speaker !== name || !destination || destination.id === "lounge")
        continue;
      const [x, z] = destination.entry;
      if (elevation(x, z) !== floor) continue;
      guest.sprite.visible = guest.shadow.visible = true;
      this.paint(
        guest,
        { x: x + 0.8, z: z - 0.9 },
        Math.atan2(s.x - x, s.z - z),
        0,
        false,
      );
      guest.sprite.material.color.set(toneForGuest(area));
    }
    this.relay.visible = s.stage === 1 && !s.relay;
    this.relay.position.set(
      SIM.relay.x,
      0.5 + Math.sin(this.age * 4) * 0.11,
      SIM.relay.z,
    );
    this.paint(
      this.player,
      s,
      m.heading,
      m.speed,
      m.running,
      c.contact && c.cooldown > 1.44,
      false,
      c.escaped > 0 || this.eventUntil > this.age ? "pleased" : undefined,
    );
    this.player.mark!.visible = false;
    if (this.eventUntil > this.age) this.markAt(this.player, s, this.eventGlyph);
    else if (c.escaped > 1.9) this.markAt(this.player, s, 3);
    this.player.sprite.material.color.copy(
      this.playerTint.set(
        s.night ? "#cadeb8" : c.exposed ? "#ffd4a1" : "#eacdde",
      ),
    );
    actors.forEach((a, i) => {
      const follower = party.find((p) => p.id === a.id);
      const pose = follower ?? shot?.staff[a.id] ?? (a.id === "mara" ? c.maraCrossover ?? c.maraSignal : undefined);
      const f = this.people[i];
      f.mark!.visible = false;
      f.sprite.visible = f.shadow.visible = (!district && !interior && !expansion) || !!follower;
      if (!f.sprite.visible) return;
      f.sprite.material.opacity = follower?.leaving ? Math.min(1, follower.leaving / .4) : 1;
      if (follower && (follower.joined > 0 || c.escaped > 1.9)) this.markAt(f, follower, 3);
      this.paint(
        f,
        pose || a,
        pose?.heading ?? Math.atan2(s.x - a.x, s.z - a.z),
        pose?.speed ?? 0,
        pose?.running ?? false,
        !follower && c.contact && Math.hypot(a.x - s.x, a.z - s.z) < 3,
        false,
        follower && (c.escaped > 0 || follower.joined > 0) ? "pleased" : undefined,
      );
    });
    const recompute = this.beamAge > 1 / 24;
    if (recompute) this.beamAge = 0;
    const lamps: SurfaceLight[] = [];
    for (const f of this.enemies.slice(c.enemies.length)) f.sprite.visible = f.shadow.visible = f.mark!.visible = false;
    c.enemies.forEach((e, i) => {
      const companion = e.wave === undefined ? enemyCompanion[e.spec.id] : undefined;
      const follower = companion && party.find((p) => p.id === companion);
      this.updateEnemy(e, this.enemies[i], e.wave === undefined && !district && !shot && isFriendly(s, e.spec.id), follower || undefined);
      if (e.spec.id === "dog") {
        this.dogCue.visible =
          floor === 0 &&
          e.active &&
          e.distracted <= 0 &&
          (e.mode === "suspicious" ||
            e.mode === "alert" ||
            e.mode === "pursuit");
        if (recompute && this.dogCue.visible) {
          this.dogCue.material.opacity = 0.12;
          this.lightFan(
            this.dogCue,
            e,
            m.running ? e.spec.range : 2.25,
            (edge) => beamPoint(e, edge),
            c.obstacles,
            30,
          );
        }
      } else if (
        floor === 0 &&
        e.active &&
        Math.hypot(e.x - s.x, e.z - s.z) < 34
      ) {
        lamps.push({
          ...flashlight(e),
          strength:
            e.mode === "pursuit" ? 1.57 : e.mode === "alert" ? 1.38 : 1.17,
          warm: 1,
        });
      }
    });
    if (!s.night && (!shot || shot.flashlight)) {
      lamps.push({
        origin: s,
        forward: direction(m.heading),
        range: 3.35,
        cutoff: Math.cos(0.45),
        strength: 0.66,
        warm: 0,
      });
      lamps.push({
        origin: s,
        forward: direction(m.heading),
        range: 1.75,
        cutoff: -1,
        strength: 0.34,
        warm: 0,
      });
    }
    this.surfaces.update(lamps, c.obstacles, floor, s.night, s);
    const hour = (Math.floor(SIM.startMinute + s.elapsed) % 1440) / 60;
    const daylight = hour >= 6 && hour < 18.5;
    const tone = s.night ? "visor" : expansion ? `expansion-${expansion.level}` : interior ? "interior-"+interior.theme : district ? district.setting + (daylight ? "-day" : "-night") : area;
    const power = facility(s);
    const powerChanged = this.powerTone !== power.source;
    this.powerTone = power.source;
    if (this.tone !== tone || powerChanged) {
      this.tone = tone;
      document.body.classList.toggle("night", s.night);
      const light = s.night
        ? roomLight.visor
        : expansion
          ? {...roomLight.blackout, ambientColor: "#a9a4c6", fillColor: "#dcc3bb", background: "#171b30"}
        : interior
          ? { ambientColor:"#f4d2b8", fillColor:"#f2c58f", ambient:1.15, fill:1.0, background:"#302538" }
        : district
          ? district.setting === "below"
            ? {...roomLight.blackout, ambientColor:"#a3a0d0", background:"#20213a", ambient:.74, fill:.61}
            : daylight
              ? { ambientColor:"#d9d3ed",fillColor:"#fff0cd",ambient:1.16,fill:1.05,background: weather==="mist" ? "#6b6880" : "#49566a" }
              : { ambientColor:"#9e9bcf",fillColor:"#dcaea5",ambient:.72,fill:.67,background:"#1d2138" }
        : area === "memory"
          ? {
              ambientColor: "#ffdfad",
              fillColor: "#f1bd86",
              ambient: 1.25,
              fill: 1.4,
              background: "#332535",
            }
          : area === "lower"
            ? {
                ...roomLight.blackout,
                ambientColor: "#918dc8",
                background: "#0b0c19",
              }
            : roomLight.blackout;
      this.light.color.set(light.ambientColor);
      const present = !district && !interior && !expansion && !s.night && area !== "memory";
      const ambient = !present
        ? 1
        : power.source === "external"
          ? 2.45
          : power.source === "offline"
            ? 0.69
            : power.source === "reserve"
              ? 0.84
              : 1;
      this.light.intensity = light.ambient * ambient;
      this.sun.color.set(light.fillColor);
      this.sun.intensity = light.fill * ambient;
      this.renderer.setClearColor(light.background);
      if (this.scene.fog instanceof T.Fog)
        this.scene.fog.color.set(light.background);
    }
    if (recompute || dt === 0 || powerChanged) {
      if (expansion) {
        const nearby=[...expansion.lights].sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z));
        this.emergency.forEach((lamp,i)=>{
          const light=nearby[i]; lamp.intensity=light ? .8 : 0;
          if (light) { lamp.position.set(light.x,2.7,light.z); lamp.color.set("#ffc587"); lamp.distance=6; }
        });
      } else if (interior) {
        this.emergency.forEach((lamp,i) => {
          lamp.intensity = i===0 ? 1.1 : 0;
          if (i===0) { lamp.position.set(interior.origin+10,2,7); lamp.color.set("#ffca91"); lamp.distance=12; }
        });
      } else if (district) {
        const closest = district.places.filter(p=> p[0]==="lamp")
          .map(([,x,z])=>local(district,x+.5,z+.5))
          .sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z));
        this.emergency.forEach((lamp,i)=>{
          const point = closest[i];
          lamp.intensity = point ? .85 : 0;
          if (!point) return;
          lamp.position.set(point.x, 1.85, point.z);
          lamp.color.set("#f7bd82");
          lamp.distance = 6.5;
        });
      } else this.emergencyAt(s, floor, power);
    }
    for (const [meshFloor, mesh] of this.poolMeshes)
      mesh.visible = !district && !interior && !expansion && floor === meshFloor;
    this.circuitLevels.value.set(
      1,
      circuitLevel(power, "essential"),
      circuitLevel(power, "cooling"),
      circuitLevel(power, "it"),
    );
    this.rackIndicators.visible = !district && !interior && !expansion && floor === 0 && power.it;
    for (const [id, panel] of this.panels) panel.visible = !!c.doors[id];
    this.renderer.render(this.scene, this.camera);
  }
  private emergencyAt(p: Point, floor: number, power: Facility) {
    const nearby = this.fixtures
      .filter(
        (f) => f.point.y === floor + 1.55 && circuitLevel(power, f.circuit) > 0,
      )
      .map((f) => ({ f, d: Math.hypot(p.x - f.point.x, p.z - f.point.z) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    this.emergency.forEach((lamp, i) => {
      const source = nearby[i]?.f;
      if (!source) {
        lamp.intensity = 0;
        return;
      }
      lamp.position.copy(source.point);
      lamp.color.set(source.tint);
      lamp.distance = source.radius;
      lamp.intensity = source.intensity * circuitLevel(power, source.circuit);
    });
  }

  private selectResident(index: number, indoors = false) {
    const key = `${indoors ? "inside" : "region"}-${index}`;
    if (this.residentIndex === key) return;
    this.residentIndex = key;
    const frames = indoors ? this.interiorResidentFrames[index] : this.residentFrames[index];
    this.resident.sprite.material.map = frames.map;
    this.resident.set = frames.set;
    this.resident.sprite.material.needsUpdate = true;
  }
  private updateEnemy(e: Enemy, f: Figure, friendly: boolean, follower?: PartyPose) {
    const dog = e.spec.id === "dog";
    const warning = e.mode === "suspicious" || e.mode === "alert";
    const danger = !friendly && e.mode === "pursuit";
    const search = !friendly && (e.mode === "search" || e.mode === "investigate");
    // Allied figures reuse the enemy slot and no longer emit a detection beam.
    f.sprite.visible = f.shadow.visible = e.active || friendly || Boolean(follower);
    f.mark!.visible = false;
    f.sprite.material.opacity = follower?.leaving ? Math.min(1, follower.leaving / .4) : 1;
    if (!f.sprite.visible) return;
    const pose = follower || e;
    const tempo = e.spec.id === "thief" ? .75 : e.spec.id === "punk" ? 1.18 : 1;
    this.paint(
      f, pose, follower ? follower.heading : e.speed > .08 ? e.facing : e.heading,
      follower?.speed ?? (friendly ? 0 : e.speed),
      follower?.running ?? danger, !friendly && e.surprised > 0, dog,
      friendly ? "pleased" : danger ? "angry" : search ? "search" :
        e.mode === "return" || e.mode === "exhausted" || e.spec.id === "thief" ? "tired" : undefined,
      tempo,
    );
    f.sprite.material.color.set(this.tone === "visor" ? "#b4ccbb" :
      friendly ? "#f3d7b7" : danger ? "#f2c3b8" : "#b1a4ba");
    if (e.lightTag && !friendly) {
      f.sprite.material.color.set("#ffe0a5");
      this.markAt(f,e,0);
    } else if (follower?.joined) this.markAt(f, pose, 3, dog);
    else if (!friendly && (warning || danger || search || e.distracted > 0))
      this.markAt(f, e, danger || e.mode === "alert" ? 1 : search || e.distracted > 0 ? 2 : 0, dog);
  }
  ground(clientX: number, clientY: number): [number, number] | null {
    const r = this.canvas.getBoundingClientRect(),
      mouse = new T.Vector2(
        ((clientX - r.left) / r.width) * 2 - 1,
        1 - ((clientY - r.top) / r.height) * 2,
      );
    const ray = new T.Raycaster();
    ray.setFromCamera(mouse, this.camera);
    const hit = new T.Vector3();
    return ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -this.target.y),
      hit,
    )
      ? [hit.x, hit.z]
      : null;
  }
  screen(p: Point, height = 0.02) {
    const r = this.canvas.getBoundingClientRect(),
      v = new T.Vector3(p.x, height + elevation(p.x, p.z), p.z).project(
        this.camera,
      );
    return [
      ((v.x + 1) * r.width) / 2 + r.left,
      ((1 - v.y) * r.height) / 2 + r.top,
    ];
  }
}
