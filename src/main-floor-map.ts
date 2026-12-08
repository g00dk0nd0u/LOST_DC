import { campusAreas } from "./data/campus";
import { props, rooms, walls } from "./data/world";
import { apron, apronApproach, dockBays, dockFaceZ, plantGroups, westWalk, technicalRooms } from "./data/main-building";

const footprint = campusAreas.filter(a=>a.id==="ground");
const groundRooms = rooms.filter(r=>footprint.some(a=>r.x>=a.x && r.z>=a.z && r.x<a.x+a.w && r.z<a.z+a.d));
const rect = (r:{x:number;z:number;w:number;d:number}, color:string) =>
  `<rect x="${r.z}" y="${r.x}" width="${r.d}" height="${r.w}" fill="${color}"/>`;

// Rotate the long axis across the sheet. The same game rectangles drive tiles,
// collision, the review sheet and the live location/route overlay.
export function mainFloorMap(position?: [number,number], destination?: [number,number], trail: [number,number][] = []) {
  const inside = (x:number,z:number)=>footprint.some(a=>x>=a.x-.25 && z>=a.z-.25 && x<=a.x+a.w+.25 && z<=a.z+a.d+.25);
  const labels = groundRooms.map(r=> {
    const label=technicalRooms.includes(r) ? r.tag : r.name==="Crew Dispatch"?"Crew":r.tag;
    return `<text x="${r.z+r.d/2}" y="${r.x+r.w/2}" text-anchor="middle" dominant-baseline="central" fill="white" stroke="#253044" stroke-width=".6" paint-order="stroke" font-size="3.1">${label}</text>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="main-floor-plan" role="img" aria-label="Main building floor plan" viewBox="-37 -7 130 71">
    ${rect(westWalk,"#385a47")}${rect({x:-5,z:-13,w:5,d:35},"#385a47")}${rect(apron,apron.color)}${rect(apronApproach,apron.color)}
    <text x="-31" y="40" fill="white" font-size="3">AP</text>
    ${footprint.map(a=>rect(a,"#58606e")).join("")}
    ${groundRooms.map(r=>rect(r,r.color)).join("")}
    ${props.filter(p=>inside(p.x+p.w/2,p.z+p.d/2)).map(p=>rect(p,"#293445")).join("")}
    ${walls.filter(w=>inside(w.x+w.w/2,w.z+w.d/2)).map(w=>rect(w,"#e2d8be")).join("")}
    ${dockBays.map(b=>rect({x:b.x-b.width/2,z:dockFaceZ-.35,w:b.width,d:.7},b.open?"#95e4b7":"#d38776")).join("")}
    ${plantGroups.map(g=>`<path d="M ${g.z+2} 3 v -6 m -1.1 1.4 1.1 -1.4 1.1 1.4" fill="none" stroke="#b7ffc3" stroke-width=".6"/>`).join("")}
    ${labels}
    ${position && trail.length ? `<polyline points="${[position,...trail].map(([x,z])=>z+","+x).join(" ")}" fill="none" stroke="#ffe3a2" stroke-width=".8" stroke-dasharray="1.5 .7"/>`:""}
    ${destination?`<path d="M ${destination[1]} ${destination[0]-1.5} l 1.5 1.5 -1.5 1.5 -1.5 -1.5 Z" fill="#ffd065" stroke="#402b24" stroke-width=".4"/>`:""}
    ${position?`<circle cx="${position[1]}" cy="${position[0]}" r="1.35" fill="#84fff0" stroke="#243547" stroke-width=".45"/>`:""}
  </svg>`;
}
