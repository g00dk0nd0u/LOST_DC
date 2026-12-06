import * as T from "three";
import { districtDepth, districtWidth, exits, type District, type LandmarkKind } from "../data/region";
import { canvas, texture } from "./assets";
import type { SurfaceLighting } from "./flashlights";

type Box = [x: number, y: number, z: number, w: number, h: number, d: number, color: string];
const roofs: Partial<Record<LandmarkKind, string>> = {
  house:"#5d5369", shop:"#8d524f", clinic:"#749097", station:"#485f6f", inn:"#79524a", hall:"#63747f", shed:"#747a76",
};
const walls: Partial<Record<LandmarkKind, string>> = {
  house:"#b2a18c", shop:"#d5a47b", clinic:"#c3c6ac", station:"#b1a07d", inn:"#bc8966", hall:"#9193a1", shed:"#9a9b8c",
};
const names: Partial<Record<LandmarkKind, string>> = {
  shop:"MORI MART", clinic:"NODA CLINIC", station:"KAWAKIRI", inn:"HOT SPRING", hall:"LOADING", shed:"WORKSHOP",
};
const openFront: ReadonlySet<LandmarkKind> = new Set(["shop","clinic","inn"]);
export class DistrictView {
  private live?: T.Group;
  private current?: District;
  constructor(private scene: T.Scene, private cube: T.BoxGeometry, private lighting: SurfaceLighting) {}

  show(district?: District) {
    if (district === this.current) return;
    this.current = district;
    if (this.live) {
      this.scene.remove(this.live);
      this.live.traverse(object => {
        if (object instanceof T.InstancedMesh) object.dispose();
        if (object instanceof T.Mesh && object.geometry !== this.cube) object.geometry.dispose();
        if (object instanceof T.Mesh || object instanceof T.Sprite) {
          object.material.map?.dispose();
          object.material.dispose();
        }
      });
    }
    this.live = district ? this.build(district) : undefined;
    if (this.live) this.scene.add(this.live);
  }

  private build(district: District) {
    const group = new T.Group();
    group.position.x = district.origin;
    const boxes: Box[] = [];
    const b = (...box: Box) => boxes.push(box);
    const groundCanvas = canvas(32, 32);
    const pixels = groundCanvas.getContext("2d")!;
    const rural = district.road === "foot" || district.id === "ridge" || district.id === "homes";
    pixels.fillStyle = "#e1e0d8";
    pixels.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 30; i++) {
      const x = (i * 19 + i * i * 3) % 32;
      const z = (i * 11 + i * i * 7) % 32;
      pixels.fillStyle = i % 3 === 0 ? "#bfc5b8" : "#cdd0c4";
      if (rural) {
        pixels.fillRect(x, z, 2, 1);
        pixels.fillRect((x + 1) % 32, (z + 30) % 32, 1, 2);
      } else pixels.fillRect(x, z, 2 + i % 3, 1);
    }
    if (!rural) {
      pixels.fillStyle = "#c5c5be";
      pixels.fillRect(0, 15, 32, 1);
      pixels.fillRect(16, 0, 1, 15);
      pixels.fillRect(4, 16, 1, 16);
    }
    const art = texture(groundCanvas);
    art.wrapS = art.wrapT = T.RepeatWrapping;
    art.repeat.set(14, 13);
    const ground = new T.Mesh(new T.PlaneGeometry(districtWidth, districtDepth),
      this.lighting.attach(new T.MeshLambertMaterial({ map: art, color: district.ground })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(districtWidth / 2, 0, districtDepth / 2);
    group.add(ground);
    const sign = (name: string, x: number, z: number, y = 2.1) => {
      const c = canvas(108, 20);
      const p = c.getContext("2d")!;
      p.fillStyle = "#221e35";
      p.fillRect(0,0,108,20);
      p.fillStyle = "#ba9972";
      p.fillRect(1,1,106,1);
      p.fillRect(1,18,106,1);
      p.font = "bold 10px monospace";
      p.fillStyle = "#f5dfb1";
      p.textAlign = "center";
      p.fillText(name,54,14,104);
      const decal = new T.Mesh(new T.PlaneGeometry(Math.min(4.4, 1.2 + name.length * .22), .58),
        new T.MeshBasicMaterial({map:texture(c),transparent:true}));
      decal.position.set(x,y,z);
      group.add(decal);
    };
    const road = district.road === "foot" ? 3 : 5;
    b(18,.01,17,road,.03,districtDepth,district.path);
    b(18,.011,17,districtWidth,.03,road,district.path);
    for (let i = 1; i < 35; i += 2.4) {
      if (district.road !== "foot") {
        b(i,.034,17,.78,.015,.105,"#e0c693");
        b(18,.034,Math.min(33,i),.105,.015,.78,"#e0c693");
      }
      b(i,.12,.22,1.7,.23,.3,district.path);
      b(i,.12,33.78,1.7,.23,.3,district.path);
    }
    for (const [kind,x,z,w,d] of district.places) {
      const mx=x+w/2, mz=z+d/2;
      const roof=roofs[kind], wall=walls[kind];
      if (roof && wall) {
        const front = openFront.has(kind);
        const depth = front ? d * .56 : d;
        const height = kind === "hall" ? 3.7 : kind === "shed" ? 2.5 : 2.8;
        b(mx,.04,mz,w+.5,.08,d+.5,"#7f6b68");
        b(mx,height/2,z+depth/2,w,height,depth,wall);
        for(let level=0;level<4;level++) {
          const slope = kind === "hall" ? level * .08 : level * .3;
          b(mx,height+.15+level*.17,z+depth/2,w+.5-slope,.23,depth+.65-slope*1.9,roof);
        }
        for(let i=1.25;i<w-.6;i+=1.85) {
          b(x+i,1.82,z+depth+.03,1.1,.93,.1,"#40384b");
          b(x+i,1.83,z+depth+.09,.81,.65,.04,kind==="hall" ? "#728d93" : "#e5b77b");
          b(x+i,1.83,z+depth+.13,.07,.69,.02,"#746666");
          b(x+i,.26,z+depth+.04,1.45,.17,.09,"#635264");
        }
        b(mx,height*.83,z+depth+.1,w+.2,.20,.24,roof);
        if (front) {
          b(mx,.08,z+d*.8,w,.10,d*.46,kind==="clinic"?"#bac2a1":"#c9976e");
          b(x+.15,1.16,z+d-.25,.2,2.28,.18,roof);
          b(x+w-.15,1.16,z+d-.25,.2,2.28,.18,roof);
          b(mx,2.26,z+d-.12,w,.16,.28,roof);
          for (let i=0;i<Math.floor(w/.5);i++)
            b(x+.25+i*.5,2.20,z+d-.28,.5,.15,.72,i%2===0?roof:"#c89a72");
          b(x+2,.48,z+d*.72,2.1,.95,.6,kind==="clinic"?"#8d9890":"#996c52");
          b(x+2,.996,z+d*.72,2.26,.13,.76,"#e2b588");
        }
        const label = kind==="hall" && district.id==="factory" ? "GLASSWING WORKS" : names[kind];
        if (label) sign(label,mx,z+depth+.18,height-.41);
        if (kind==="clinic") {
          b(mx,2.45,z+depth+.15,.8,.18,.09,"#bc6767");
          b(mx,2.45,z+depth+.19,.19,.64,.09,"#bc6767");
        }
      } else if (kind==="pine") {
        for(let i=0;i<w;i+=2.4) for(let j=0;j<d;j+=2.7) {
          const tx=x+.7+i, tz=z+.77+j, h=1.8+((i+j)*.33)%1.25;
          b(tx,.62,tz,.31,1.24,.33,"#735a52");
          b(tx,h*.63,tz,1.9,1.06,1.74,"#445a52");
          b(tx,h*.92,tz,1.34,.87,1.29,"#5e795e");
          b(tx,h*1.08,tz,.72,.61,.63,"#78906b");
        }
      } else if (kind==="field") {
        b(mx,.045,mz,w,.08,d,"#78664e");
        for(let i=.52;i<w;i+=1.25) {
          b(x+i,.12,mz,.77,.16,d-.2,"#899471");
          for(let j=.6;j<d;j+=1.13)
            b(x+i,.24,z+j,.42,.26,.66,(Math.floor(j)%2)?"#a1a679":"#a9a175");
        }
      } else if (kind==="water") {
        b(mx,.046,mz,w,.047,d,district.id==="inn"?"#679799":"#4b7684");
        for(let j=.4;j<d;j+=.72) {
          b(mx+Math.cos(j*2)*w*.26,.083,z+j,w*.23,.013,.11,"#7ea2a5");
          b(x+.15,.067,z+j,.28,.086,.60,"#9e9885");
        }
      } else if (kind==="bridge" || kind==="rail") {
        const rail=kind==="rail";
        b(mx,.13,mz,w,.25,d,rail?"#63575c":"#8d6653");
        for(let i=.15;i<w;i+=.43) b(x+i,.31,mz,.33,.19,d*.83,rail?"#8f7973":"#bc8d63");
        for(const side of [-1,1]) b(mx,.42,mz+side*d*.35,w,.12,.13,rail?"#bdb4b4":"#836457");
      } else if (kind==="van") {
        b(mx,.19,mz,w*.91,.37,d*.86,"#3f3949");
        b(mx,.61,mz,w, .72,d,"#b68058");
        b(mx+.4,1.12,mz,w*.58,.49,d*.88,"#e2c19c");
        b(mx+.32,1.12,z+d-.08,w*.52,.36,.085,"#48596d");
        b(x+.13,.62,z+d+.01,.28,.30,.1,"#d08b77");
        b(x+w-.17,.58,z+d+.01,.26,.22,.1,"#f0d698");
        for (const i of [.57,w-.62]) b(x+i,.29,z+d-.02,.63,.55,.2,"#3a3444");
      } else if (kind==="chiller" || kind==="tank") {
        b(mx,.09,mz,w,.18,d,"#6f6571");
        const modules=kind==="tank"?3:4;
        for(let i=0;i<modules;i++) {
          const cx=x+(i+.5)*w/modules;
          b(cx,.8,mz,w/modules-.15,1.40,d*.9,"#8d919d");
          b(cx,1.56,mz,w/modules-.24,.19,d*.57,"#55576e");
          b(cx,.94,z+d*.95,w/modules-.35,.53,.12,"#545d74");
          for(let j=0;j<4;j++) b(cx,.72+j*.115,z+d*.95+.07,w/modules-.43,.034,.09,"#a8a8b4");
          b(cx+.24,1.26,z+d*.95+.08,.11,.11,.14,"#d8ad72");
        }
        b(mx,.33,z+d*.9,w+.33,.10,.19,"#9c7666");
      } else if (kind==="lamp") {
        b(mx,1,mz,.12,2.05,.12,"#685367");
        b(mx,2.01,mz,.48,.22,.48,"#9c7167");
        b(mx,1.87,mz,.37,.18,.37,"#e5b979");
      } else {
        b(mx,.24,mz,w*.94,.47,d*.89,kind==="bench"?"#9b765f":"#807782");
        b(mx,.55,mz,w*.71,.20,d*.74,kind==="bench"?"#bd936c":"#9b8a88");
      }
    }
    for (const exit of exits(district.id)) {
      const x=exit.point.x-district.origin;
      b(x-.72,.55,exit.point.z,.09,1.1,.09,"#826a5e");
      b(x-.72,1.17,exit.point.z,.61,.28,.13,"#e8bf88");
    }
    const material = this.lighting.attach(new T.MeshLambertMaterial());
    const mesh = new T.InstancedMesh(this.cube, material, boxes.length);
    const color = new T.Color(), matrix = new T.Matrix4();
    boxes.forEach(([x,y,z,w,h,d,tint],i) => {
      mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
      mesh.setColorAt(i,color.set(tint));
    });
    mesh.computeBoundingSphere();
    group.add(mesh);
    return group;
  }
}
