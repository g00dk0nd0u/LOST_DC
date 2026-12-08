import type { Prop, Rect, Room } from "./world";

const room = (id: string, name: string, tag: string, x: number, z: number,
  w: number, d: number, entry: [number,number], color: string, description: string): Room =>
  ({id, name, tag, x, z, w, d, entry, color, description});

export const dockFaceZ = -23;
export const dockBays = [
  {x:35, width:5.6, open:false},
  {x:43, width:5.6, open:true},
  {x:51, width:5.6, open:false},
];
export const apron = room("apron","Delivery Apron","AP",24,dockFaceZ-12,34,12,
  [43,dockFaceZ-3],"#697b80","Amber wheel guides lead through the raised middle shutter.");
export const apronApproach: Rect = {x:24,z:dockFaceZ,w:6,d:2};

export const hallModules = [
  room("hall", "Data Hall A", "A", 30,-13,26,26,[34,10],"#506b86","The green relay cabinet lights the west end of A."),
  room("hall-b","Data Hall B","B",30,13,26,26,[36,16],"#67658c","Violet rack doors mark the second bank."),
  room("hall-c","Data Hall C","C",30,39,26,26,[36,42],"#466e70","The night crew left a spare cell at the head of C."),
  room("hall-d","Data Hall D","D",30,65,26,26,[36,68],"#80635e","A handwritten shift note waits at the last bank."),
];
export const technicalRooms = [
  ...hallModules,
  room("receiving","Receiving Dock","LD",30,-23,26,10,[42,-18],"#ae8565","The dock shelter frames two painted unloading bays."),
  room("unpack","Unpacking Bay","UP",56,-23,6,10,[59,-18],"#a28260","Packing foam and empty return crates wait beside the bench."),
  room("staging","Equipment Staging","ST",56,-13,6,13,[59,-6],"#977a66","Tagged carts queue for the freight gallery."),
  room("freight","Freight Gallery","FG",56,0,6,91,[59,8],"#88715f","Twin amber wheel tracks link the four delivery bays."),
  room("ups-bank","UPS Gallery","U",10,22,15,17,[19,30],"#7d7465","Parallel battery cabinets flank the inspection aisle."),
  room("plant","Cooling Gallery","M",10,39,15,26,[19,49],"#4b797d","Fan banks stand beneath paired supply and return headers."),
  room("plant-power","Electrical Gallery","E",10,65,15,26,[19,74],"#8a7660","Switchboard bays repeat to the last structural frame."),
  room("service","Plant Service Aisle","S",25,22,5,69,[27,30],"#596777","The service aisle links the three plant galleries."),
];
const prop = (kind:string,x:number,z:number,w:number,d:number):Prop=>({kind,x,z,w,d});
export const technicalProps: Prop[] = [
  ...hallModules.flatMap(h=>[4,9,15,21].flatMap(offset=>
    [37,46].map(x=>prop("rack-row",x,h.z+offset,7.2,1.6)))),
  ...technicalRooms.filter(r=>["ups-bank","plant","plant-power"].includes(r.id)).flatMap(r=>
    [12,21].flatMap(x=>Array.from({length:Math.floor(r.d/5)},(_,i)=>
      prop(r.id==="plant"?"cooling":r.id==="ups-bank"?"ups":"power",x,r.z+2+i*5,2.5,3)))),
  prop("crate",32,-21,3,2), prop("crate",36,-21,2,2), prop("cart",46,-16,2,1),
  prop("table",60,-21,1.3,4),prop("crate",56.8,-21,1,1),
  prop("cart",60,-11,1,2),prop("cart",60,-7,1,2),
];

// Cut each partition once. The clear intervals are shared by walking and sight.
export const technicalWalls: Rect[]=[];
function partition(vertical:boolean, fixed:number,start:number,end:number,gaps:number[][]=[]) {
  let cursor=start;
  for(const [a,b] of [...gaps,[end,end]]) {
    if(a>cursor) technicalWalls.push(vertical?{x:fixed,z:cursor,w:.22,d:a-cursor}:{x:cursor,z:fixed,w:a-cursor,d:.22});
    cursor=b;
  }
}
// Curbs follow the concave yard edge so a smoothed walking route cannot
// cut across the unpaved gap between the yard and the delivery court.
partition(true,0,-15,0);
partition(false,-15,0,30);
partition(true,24,dockFaceZ,-21);
partition(false,-21,0,24);

partition(false,dockFaceZ,30,62,dockBays.filter(b=>b.open).map(b=>[b.x-b.width/2,b.x+b.width/2]));
partition(true,30,dockFaceZ,0);
partition(true,62,-23,91);
partition(false,91,10,62);
partition(false,-13,30,62,[[57,61]]);
partition(true,56,-23,91,[[-20,-16],[9,12],[23,27],[49,53],[75,79]]);
for(const z of [13,39,65]) partition(false,z,30,56,[[35,37]]);
partition(true,30,22,91,[[28,32],[54,58],[80,84]]);
partition(true,10,22,91);
partition(true,25,22,91,[[28,32],[48,52],[74,78]]);
for(const z of [39,65]) partition(false,z,10,25);
