import * as T from 'three';
import { canvas, floorTexture, texture } from './assets';
import { furniture, sign, type Box, type Decal } from './props';
import type { CampusFloor } from '../data/expansion';
import type { Point, Rect } from '../data/world';
import type { SurfaceLighting } from './flashlights';

type BoxItem = { matrix:T.Matrix4; color:string };
type DecalItem = { matrix:T.Matrix4; art:T.Texture };

/** One independently disposed floor, generated from the same data as collision and maps. */
export class ExpansionView {
  private floor?: CampusFloor;
  private group?: T.Group;
  private walls: { mesh:T.Mesh; rect:Rect; height:number }[] = [];
  constructor(private scene:T.Scene, private cube:T.BoxGeometry, private lighting:SurfaceLighting) {}
  show(floor: CampusFloor | undefined, player: Point, dt: number) {
    if (this.floor !== floor) {
      this.clear();
      this.floor = floor;
      if (floor) { this.group=this.build(floor); this.scene.add(this.group); }
    }
    if (!floor) return;
    for (const wall of this.walls) {
      let hides = false;
      for (let distance=.2;distance<4;distance+=.2) {
        const x=player.x+distance,z=player.z+distance,r=wall.rect;
        if (x>r.x-.14 && x<r.x+r.w+.14 && z>r.z-.14 && z<r.z+r.d+.14) { hides=true; break; }
      }
      const target=hides ? .34 : wall.height;
      wall.mesh.scale.y += (target-wall.mesh.scale.y)*(1-Math.exp(-dt*15));
      wall.mesh.position.y=wall.mesh.scale.y/2;
    }
  }
  private clear() {
    if (!this.group) return;
    this.scene.remove(this.group);
    const materials=new Set<T.Material>(), textures=new Set<T.Texture>();
    this.group.traverse(object=>{
      if (object instanceof T.InstancedMesh) object.dispose();
      if (object instanceof T.Mesh) {
        if (object.geometry!==this.cube) object.geometry.dispose();
        const material=object.material as T.MeshBasicMaterial;
        if (material.map) textures.add(material.map);
        materials.add(material);
      }
    });
    for (const art of textures) art.dispose();
    for (const material of materials) material.dispose();
    this.group=undefined;
    this.walls=[];
  }
  private build(floor: CampusFloor) {
    const group=new T.Group();
    group.position.x=floor.x;
    const boxes:BoxItem[]=[];
    const decals:DecalItem[]=[];
    const box:Box=(x,y,z,w,h,d,color)=>boxes.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x-floor.x,y,z),color});
    const decal:Decal=(x,y,z,w,h,art,turn=0,flat=false)=>decals.push({art,matrix:new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(flat?-Math.PI/2:0,turn,0)).scale(new T.Vector3(w,h,1)).setPosition(x-floor.x,y,z)});
    const art=floorTexture('corridor');
    art.wrapS=art.wrapT=T.RepeatWrapping;
    art.repeat.set(16,12);
    const ground=new T.Mesh(new T.PlaneGeometry(floor.w,floor.d),this.lighting.attach(new T.MeshLambertMaterial({color:floor.palette,map:art})));
    ground.rotation.x=-Math.PI/2;
    ground.position.set(floor.w/2,0,floor.d/2);
    group.add(ground);
    for (const room of floor.rooms) {
      box(room.x+room.w/2,.015,room.z+room.d/2,room.w-.14,.025,room.d-.14,room.color);
      const label=sign(room.name.toUpperCase());
      const door=floor.doors.find(item=>item.roomId===room.id)!;
      decal(door.x+door.w/2,2.35,door.z+(room.z<18?-.17:.47),Math.min(room.w-1,3.5),.72,label,room.z<18?0:Math.PI);
      // Door frames and accent strips give room entries a human-scale rhythm.
      for (const x of [door.x-.07,door.x+door.w+.07]) box(x,1.16,door.z+.15,.14,2.3,.23,'#8f8590');
      box(door.x+door.w/2,2.3,door.z+.15,door.w+.3,.15,.23,'#b6a0a0');
    }
    furniture(box,decal,[...floor.props]);
    for (const light of floor.lights) {
      box(light.x,.04,light.z,2.2,.018,2.2,'#8f7e79');
      box(light.x,2.8,light.z,.48,.14,.48,'#e7be86');
    }
    const material=this.lighting.attach(new T.MeshLambertMaterial());
    const batch=new T.InstancedMesh(this.cube,material,boxes.length), color=new T.Color();
    boxes.forEach((item,index)=>{ batch.setMatrixAt(index,item.matrix);batch.setColorAt(index,color.set(item.color)); });
    batch.computeBoundingSphere();group.add(batch);
    const wallMaterial=this.lighting.attach(new T.MeshLambertMaterial({color:'#827986'}));
    for (const rect of floor.walls) {
      const height=2.55;
      const mesh=new T.Mesh(this.cube,wallMaterial);
      mesh.position.set(rect.x-floor.x+rect.w/2,height/2,rect.z+rect.d/2);
      mesh.scale.set(rect.w,height,rect.d);
      // Cutaway scales from the floor instead of collapsing around its center.
      mesh.geometry=this.cube;
      group.add(mesh);
      this.walls.push({mesh,rect,height});
    }
    const groups=new Map<T.Texture,DecalItem[]>();
    for (const item of decals) {
      const list=groups.get(item.art)??[];list.push(item);groups.set(item.art,list);
    }
    for (const [texture,items] of groups) {
      const material=this.lighting.attach(new T.MeshBasicMaterial({map:texture,alphaTest:.2,side:T.DoubleSide}),true);
      const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,items.length);
      items.forEach((item,i)=>mesh.setMatrixAt(i,item.matrix));
      mesh.computeBoundingSphere();group.add(mesh);
    }
    return group;
  }
}
