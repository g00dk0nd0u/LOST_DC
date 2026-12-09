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
// One transverse vestibule per hall: west exterior door, three independent
// plant-room doors, and one east door directly into the assigned hall.
export const plantGroups = hallModules.map((hall,index) => {
  const letter = hall.tag;
  const z = [-13,22,39,65][index];
  const end = [0,39,65,91][index];
  const vestibule = room("service-"+letter, "Service "+letter, "S"+letter,
    0,z,30,4,[26,z+2],"#477661","West walk ← service vestibule → Hall "+letter);
  const systems = [
    {tag:"E", name:"Electrical", kind:"power", color:"#966a56"},
    {tag:"U", name:"UPS", kind:"ups", color:"#826783"},
    {tag:"M", name:"Cooling", kind:"cooling", color:"#487e87"},
  ].map((spec,i) => ({
    ...spec, room: room(spec.tag+"-"+letter,spec.name+" · "+letter,spec.tag+letter,
      i*10,z+4,10,end-z-4,[i*10+5,z+7],spec.color,
      spec.name+" equipment serving Hall "+letter+". Return to vestibule "+letter+"."),
  }));
  return {hall,z,end,vestibule,systems};
});
export const westWalk = {x:-5,z:22,w:5,d:69};
export const technicalRooms = [
  ...hallModules,
  room("receiving","Receiving Dock","LD",30,-23,26,10,[42,-18],"#ae8565","The dock shelter frames two painted unloading bays."),
  room("unpack","Unpacking Bay","UP",56,-23,6,10,[59,-18],"#a28260","Packing foam and empty return crates wait beside the bench."),
  room("staging","Equipment Staging","ST",56,-13,6,13,[59,-6],"#977a66","Tagged carts queue for the freight gallery."),
  room("freight","Freight Gallery","FG",56,0,6,91,[59,8],"#88715f","Twin amber wheel tracks link the four delivery bays."),
  ...plantGroups.flatMap(g=>[g.vestibule,...g.systems.map(s=>s.room)]),
];
const prop = (kind:string,x:number,z:number,w:number,d:number):Prop=>({kind,x,z,w,d});

// Locked transit stacks in recessed strips along the fictional opening routes.
// Their footprints are also the actual movement and sight blockers. Keep the
// centre lanes and the approaches to staff doors and the dock shutter clear.
export const openingCover: Prop[] = [
  { ...prop("transit-cover", -7.4, 8.35, 2.05, 1.35), color: "#83655b" }, // west yard
  { ...prop("transit-cover", 7.25, 9.24, 1.55, .82), color: "#647a73" }, // after Reception
  { ...prop("transit-cover", 11, 12.02, 1.65, .84), color: "#83655b" }, // before Crew Dispatch
  { ...prop("transit-cover", 21.4, 9.24, 1.55, .82), color: "#627381" }, // toward Hall A
  { ...prop("transit-cover", 45.9, -27, 2.5, 1.5), color: "#83655b" }, // delivery apron
];

export const technicalProps: Prop[] = [
  ...openingCover,
  ...hallModules.flatMap(h=>[4,9,15,21].flatMap(offset=>
    [37,46].map(x=>prop("rack-row",x,h.z+offset,7.2,1.6)))),
  ...plantGroups.flatMap(group=>group.systems.flatMap(({room:r,kind})=>
    [1,7].flatMap(dx=>Array.from({length:Math.floor(r.d/4)},(_,i)=>
      prop(kind,r.x+dx,r.z+1+i*4,2,2.4))))),
  prop("crate",32,-21,3,2), prop("crate",36,-21,2,2), prop("cart",46,-16,2,1),
  prop("table",60,-21,1.3,4),prop("crate",56.8,-21,1,1),
  prop("cart",60,-11,1,2),prop("cart",60,-7,1,2),
];

// Cut each partition once. The clear intervals are shared by walking and sight.
export const technicalWalls: Rect[]=[];
export const technicalOpenings: Rect[] = [];
function partition(vertical:boolean, fixed:number,start:number,end:number,gaps:number[][]=[]) {
  if (fixed !== dockFaceZ) {
    for (const [from, to] of gaps) {
      technicalOpenings.push(vertical
        ? {x:fixed,z:from,w:.22,d:to-from}
        : {x:from,z:fixed,w:to-from,d:.22});
    }
  }
  let cursor=start;
  for(const [a,b] of [...gaps,[end,end]]) {
    if(a>cursor) technicalWalls.push(vertical?{x:fixed,z:cursor,w:.22,d:a-cursor}:{x:cursor,z:fixed,w:a-cursor,d:.22});
    cursor=b;
  }
}
// Curbs follow the concave yard edge so a smoothed walking route cannot
// cut across the unpaved gap between the yard and the delivery court.
partition(true,0,-15,-13);
partition(false,-15,0,30);
partition(true,24,dockFaceZ,-21);
partition(false,-21,0,24);

partition(false,dockFaceZ,30,62,dockBays.filter(b=>b.open).map(b=>[b.x-b.width/2,b.x+b.width/2]));
partition(true,30,dockFaceZ,-13);
partition(true,62,-23,91);
partition(false,91,0,62);
partition(false,-13,30,62,[[57,61]]);
partition(true,56,-23,91,[[-20,-16],[9,12],[23,27],[49,53],[75,79]]);
for(const z of [13,39,65]) partition(false,z,30,56);
for (const group of plantGroups) {
  const {z,end} = group;
  partition(true,0,z,end,[[z+1,z+3]]);
  partition(true,30,z,end,[[z+1,z+3]]);
  if(z!==22) partition(false,z,0,30);
  partition(false,z+4,0,30,[[3.5,6.5],[13.5,16.5],[23.5,26.5]]);
  for(const x of [10,20]) partition(true,x,z+4,end);
}
