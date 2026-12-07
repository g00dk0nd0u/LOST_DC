// Regenerate the fictional design evidence from the same data used by the game.
import { expansionFloors as floors } from '../src/data/expansion.ts';
import { writeFileSync } from 'node:fs';
const out='docs/m24/';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#f8f5ed"/><g font-family="sans-serif" fill="#202a38">${body}</g></svg>`;
let p='<text x="24" y="28" font-size="18">Fictional campus — implemented playable floor plates</text><text x="24" y="48" font-size="11">One game unit = one nominal metre. Rooms and structural grid derive from expansion.ts; not a real facility plan.</text>';
for(let i=0;i<floors.length;i++){
 const f=floors[i],ox=24+(i%2)*570,oy=75+Math.floor(i/2)*315,scale=10;
 p+=`<g transform="translate(${ox},${oy})"><text y="-12" font-size="15">${esc(f.buildingName)} / ${esc(f.level)} — ${esc(f.name)}</text><rect x="0" y="0" width="480" height="260" fill="#dedad3" stroke="#26344a"/>`;
 // Plan compresses depth for print; horizontal and vertical dimensions labeled explicitly.
 for(const r of f.rooms){const x=(r.x-f.x)*scale,y=(r.z-f.z)*260/f.d,w=r.w*scale,h=r.d*260/f.d;p+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${r.color}" stroke="#f8f5ed" stroke-width="2"/><text x="${x+4}" y="${y+16}" font-size="10">${esc(r.tag)}</text><text x="${x+4}" y="${y+29}" font-size="8">${esc(r.name)}</text>`;}
 for(const d of f.doors)p+=`<circle cx="${(d.entry.x-f.x)*scale}" cy="${(d.entry.z-f.z)*260/f.d}" r="3" fill="#fff6c0" stroke="#26344a"/>`;
 p+=`<text y="280" font-size="10">48 m × 36 m; elevation ${f.elevation} m; level height ${f.height} m. Dots: room entry points.</text></g>`;
}
writeFileSync(out+'floor-plans.svg',svg(1160,1350,p));
let s='# Fictional campus room and area schedule\n\nGenerated from `src/data/expansion.ts` with `node --experimental-strip-types scripts/m24-architecture.mjs`. Dimensions are nominal game metres. Floor-plate totals include circulation; room totals exclude circulation. Rooms are separate streamed levels, not a surveyed facility.\n\n| Building / floor | Plate m² | Room area m² | Rooms |\n|---|---:|---:|---:|\n';
for(const f of floors)s+=`| ${f.buildingName} ${f.level} | ${f.w*f.d} | ${f.rooms.reduce((a,r)=>a+r.w*r.d,0)} | ${f.rooms.length} |\n`;
s+='\n| Floor | ID | Room | Width m | Depth m | Area m² |\n|---|---|---|---:|---:|---:|\n';for(const f of floors)for(const r of f.rooms)s+=`| ${f.name} | ${r.tag} | ${r.name} | ${r.w} | ${r.d} | ${r.w*r.d} |\n`;
writeFileSync(out+'room-schedule.md',s);
let q='<text x="30" y="35" font-size="20">Fictional campus: building levels &amp; connections</text><text x="30" y="58" font-size="12">Schematic relationship only. Each panel is a separately streamed playable floor.</text>';
for(let i=0;i<floors.length;i++){const f=floors[i],x=40+(i%4)*270,y=90+Math.floor(i/4)*180;q+=`<rect x="${x}" y="${y}" width="225" height="110" fill="${f.palette}" stroke="#26344a"/><text x="${x+12}" y="${y+28}" font-size="14">${esc(f.buildingName)} ${esc(f.level)}</text><text x="${x+12}" y="${y+50}" font-size="12">${esc(f.name)}</text><text x="${x+12}" y="${y+72}" font-size="10">${f.w} × ${f.d} m / day ${f.day}</text><text x="${x+12}" y="${y+91}" font-size="9">${esc(f.portals.map(p=>p.name).join(' · '))}</text>`;}writeFileSync(out+'campus-plan.svg',svg(1140,470,q));
let sec='<text x="30" y="35" font-size="20">Conceptual building sections — floor data</text><text x="30" y="58" font-size="11">The elevation field is descriptive; levels load separately at local Y = 0 in gameplay.</text>';
const buildings=['commons','compute','plant'];for(let i=0;i<3;i++){const group=floors.filter(f=>f.building===buildings[i]),x=80+i*360;sec+=`<text x="${x}" y="360" font-size="14">${esc(group[0].buildingName)}</text>`;for(const f of group){const y=300-f.elevation*12-f.height*12;sec+=`<rect x="${x}" y="${y}" width="250" height="${f.height*12}" fill="${f.palette}" stroke="#26344a"/><text x="${x+8}" y="${y+20}" font-size="11">${esc(f.level)} ${esc(f.name)} +${f.elevation} m</text>`;}}writeFileSync(out+'sections.svg',svg(1100,395,sec));
let ax='<text x="24" y="32" font-size="18">Fictional floor plates — schematic axonometric</text><text x="24" y="52" font-size="11">Generated from each floor plate and its room rectangles; levels stream independently.</text>';
for(let i=0;i<floors.length;i++){
 const f=floors[i],ox=110+(i%4)*275,oy=130+Math.floor(i/4)*210;
 const pt=(x,z)=>[ox+(x-z)*3,oy+(x+z)*1.5];
 for(const r of f.rooms){let x=r.x-f.x,z=r.z-f.z;let points=[[x,z],[x+r.w,z],[x+r.w,z+r.d],[x,z+r.d]].map(([a,b])=>pt(a,b).join(',')).join(' ');ax+=`<polygon points="${points}" fill="${r.color}" stroke="#f8f5ed" stroke-width="1"/>`;}
 ax+=`<text x="${ox-100}" y="${oy+100}" font-size="11">${esc(f.buildingName)} / ${esc(f.level)}</text>`;
}writeFileSync(out+'axonometric.svg',svg(1150,480,ax));
