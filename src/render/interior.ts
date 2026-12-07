import * as T from 'three';
import { floorTexture } from './assets';
import type { Interior } from '../data/interiors';
import type { SurfaceLighting } from './flashlights';

type Box = [x:number,y:number,z:number,w:number,h:number,d:number,color:string];
const palettes = {
  shop:['#c9997d','#8d6a64'], clinic:['#bdc4ad','#6e908f'], home:['#bd9a81','#8b6172'],
  station:['#aea493','#5f7680'], inn:['#c59e78','#8f655e'], factory:['#929aa4','#697482'],
  campus:['#8996a0','#50677d'], restaurant:['#c79a79','#a76355'],
} as const;
export class InteriorView {
  private group?: T.Group;
  private active?: Interior;
  constructor(private scene:T.Scene, private cube:T.BoxGeometry, private light:SurfaceLighting) {}
  show(interior?:Interior) {
    if (this.active === interior) return;
    this.active = interior;
    if (this.group) {
      this.scene.remove(this.group);
      this.group.traverse(child => {
        if (child instanceof T.InstancedMesh) child.dispose();
        if (child instanceof T.Mesh && child.geometry !== this.cube) child.geometry.dispose();
        if (child instanceof T.Mesh) {
          const material = child.material as T.MeshLambertMaterial;
          material.map?.dispose();
          material.dispose();
        }
      });
    }
    this.group = interior && this.build(interior);
    if (this.group) this.scene.add(this.group);
  }
  private build(interior:Interior) {
    const group = new T.Group();
    group.position.x = interior.origin;
    const [floor,wall] = palettes[interior.theme];
    const floorArt = floorTexture(interior.theme === 'home' || interior.theme === 'inn' ? 'lounge' : 'corridor');
    floorArt.wrapS = floorArt.wrapT = T.RepeatWrapping;
    floorArt.repeat.set(8,6);
    const ground = new T.Mesh(new T.PlaneGeometry(20,16),this.light.attach(new T.MeshLambertMaterial({color:floor,map:floorArt})));
    ground.rotation.x = -Math.PI/2;
    ground.position.set(10,0,8);
    group.add(ground);
    const boxes:Box[]=[];
    const box=(...b:Box)=>boxes.push(b);
    box(10,1.2,.2,20,2.4,.4,wall);
    box(.2,1.2,8,.4,2.4,16,wall);
    // Foreground cutaways keep the player visible and preserve the room outline.
    box(19.8,.25,8,.4,.5,16,wall);
    box(4.5,.25,15.8,9,.5,.4,wall);
    box(15.5,.25,15.8,9,.5,.4,wall);
    box(10,.045,15,2.3,.07,1.5,'#c8a181');
    // The colored floor runner and notice board make each room legible at phone scale.
    const runner = interior.theme === 'clinic' ? '#9cae9f' : interior.theme === 'factory' || interior.theme === 'campus' ? '#72818b' : '#b17c6e';
    box(10,.032,8,2.1,.035,8,runner);
    for (let z=4.7;z<12;z+=1.1) box(10,.055,z,1.5,.012,.08,'#d7b99b');
    box(17,1.45,.48,2.1,1.25,.08,'#54465a');
    box(17,1.45,.54,1.85,1,.05,'#d6b894');
    box(16.65,1.55,.59,.43,.38,.03,'#e9d6b0');
    box(17.35,1.37,.59,.48,.34,.03,'#93a99b');
    box(17,1.75,.59,.08,.08,.04,'#cf8b72');
    for (let x=2;x<19;x+=4) {
      box(x,1.6,.43,2.1,1.15,.08,'#443e58');
      box(x,1.6,.48,1.8,.9,.06,interior.theme==='campus'?'#8da4aa':'#e9c096');
      box(x,1.6,.53,.08,.9,.04,'#857374');
    }
    for (const f of interior.furniture) {
      const x=f.x-interior.origin+f.w/2,z=f.z+f.d/2;
      const h = ['shelf','machine','rack'].includes(f.kind) ? 1.65 : f.kind === 'plant' ? 1.2 : .7;
      box(x,h/2,z,f.w,h,f.d,f.color);
      box(x,h+.065,z,f.w+.08,.13,f.d+.08,'#d1b095');
      if (f.kind==='shelf' || f.kind==='rack') {
        for(let row=0;row<3;row++) {
          box(x,.4+row*.38,f.z+f.d+.025,f.w*.88,.07,.06,'#675a65');
          for(let col=.32;col<f.w-.2;col+=.55)
            box(f.x-interior.origin+col,.55+row*.38,f.z+f.d+.07,.29,.21,.08,['#e6be84','#95aaa3','#c98274'][Math.floor(col*7+row)%3]);
        }
      }
      if (f.kind==='machine') {
        box(x,1.08,f.z+f.d+.04,f.w*.54,.47,.09,'#4a5568');
        box(x,1.08,f.z+f.d+.1,f.w*.4,.28,.04,'#94b7ab');
      }
      if (f.kind==='table'||f.kind==='counter') {
        box(x-.5,h+.16,z,.45,.16,.45,'#eacba3');
        box(x+.4,h+.12,z,.32,.08,.3,'#729696');
      }
      if (f.kind==='bath') {
        box(x,h+.10,z,f.w*.84,.07,f.d*.73,'#83b5ae');
        box(x,h+.16,z-.2,f.w*.54,.02,.08,'#cbe0ce');
      }
      if (f.kind==='sofa'||f.kind==='bed') box(x,h+.12,z,f.w*.9,.22,f.d*.55,'#e2c7b0');
    }
    const mat=this.light.attach(new T.MeshLambertMaterial());
    const batch=new T.InstancedMesh(this.cube,mat,boxes.length);
    const matrix=new T.Matrix4(), tint=new T.Color();
    boxes.forEach(([x,y,z,w,h,d,color],i)=>{
      batch.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
      batch.setColorAt(i,tint.set(color));
    });
    batch.computeBoundingSphere();
    group.add(batch);
    return group;
  }
}
