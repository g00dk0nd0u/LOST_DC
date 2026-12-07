import { interiors, outsideDoor } from "./data/interiors";
import { districts, districtAt, exits, flagFor, links, regionalDistricts, routeStatus, type Copy, type District, type DistrictId } from "./data/region";
import { nextRegionalExit, regionalPhase, rescueStep, visitAllowed } from "./game/region";
import type { State } from "./game/state";
import type { Language } from "./i18n";

type UI = {
  s: State;
  lang: Language;
  root: HTMLElement;
  panel: (title: string, kicker: string, html: string) => void;
  go: (x: number, z: number) => boolean;
  campus: () => void;
};

const w = (copy: Copy, lang: Language) => copy[lang === "ja" ? 1 : 0];
const pos = (id: DistrictId | "campus") => id === "campus" ? [0, 2] : regionalDistricts[id].map;
export function drawRegionalMap(canvas: HTMLCanvasElement, s: State) {
  const ctx = canvas.getContext("2d")!;
  const posOnMap = (id: DistrictId | "campus") => {
    const [x,y] = pos(id);
    return [(x + .5) * canvas.width / 5, (y + .5) * canvas.height / 4] as const;
  };
  ctx.fillStyle="#231f35";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.lineWidth=5;
  for(const link of links) {
    ctx.strokeStyle = routeStatus(link,s.campaign.day,s.campaign.flags)==="open" ? "#ac9272" : "#635572";
    ctx.setLineDash(routeStatus(link,s.campaign.day,s.campaign.flags)==="open" ? [] : [7,7]);
    ctx.beginPath();
    ctx.moveTo(...posOnMap(link.a[0]));
    ctx.lineTo(...posOnMap(link.b[0]));
    ctx.stroke();
  }
}
export function regionalMap(ui: UI, localView = false) {
  const {s,lang,root} = ui;
  const pick = (en: string, ja: string) => lang==="ja" ? ja : en;
  const district = districtAt(s.x,s.z);
  const current = district?.id ?? "campus";
  const areaExits = exits(current);
  const nextRescue = rescueStep(s);
  const rescueLabels = [
    ["Ask Yui about regional rescue at the clinic.","診療所のユイに地域の救助について聞く。"],
    ["Check in at Kawakiri Station.","川霧駅で合流する。"],
    ["Get the stranded group to Firefly Inn.","身動きが取れなくなった人を蛍の湯宿へ。"],
    ["Report back to Yui at the clinic.","診療所のユイに報告する。"],
  ] as const;
  const routeLabel = { open:pick("Open","通行可"), closed:pick("Flooded today","増水で本日は閉鎖"),
    unmarked:pick("Needs a guide","案内が必要"), later:pick("Closed for now","現在は閉鎖") };
  const mapButton = (id: DistrictId | "campus", copy: Copy) => {
    const [x,y] = pos(id);
    const available = id==="campus" || visitAllowed(s,districts.find(d=>d.id===id)!);
    return `<button type="button" data-destination="${id}" style="--mx:${(x+.5)*20}%;--my:${(y+.5)*25}%"
      class="region-node ${id===current?"here":""}" ${available?"":"disabled"}>${w(copy,lang)}${id!=="campus"&&!available?`<small>D${regionalDistricts[id].day}</small>`:""}</button>`;
  };
  ui.panel(district && localView ? w(district.name,lang) : pick("Kawakiri Valley","川霧の谷"),
    pick("Regional map","広域地図"), `
    <div class="floor-tabs"><button id="map-region" aria-pressed="${!localView}">${pick("Valley map","広域図")}</button>
    <button id="map-local" aria-pressed="${localView}">${pick("Local map","周辺地図")}</button></div>
    ${nextRescue>=0?`<p class="region-rescue">${w(rescueLabels[nextRescue],lang)}</p>`:""}
    ${localView && district ? localMap(district,lang,s) : `<div class="region-diagram">
      <canvas id="region-canvas" width="600" height="370" aria-hidden="true"></canvas>
      ${mapButton("campus",["West Campus","西キャンパス"])}${districts.map(d=>mapButton(d.id,d.name)).join("")}
    </div><p class="muted">${pick("Amber routes are open. Select a destination to walk to the first junction.","琥珀色の道は通行可。行き先を選ぶと最初の分岐まで歩きます。")}</p>`}
    <div class="region-routes">${areaExits.map((exit,i)=>{
      const status=routeStatus(exit.link,s.campaign.day,s.campaign.flags);
      return `<button data-regional-exit="${i}" ${status==="open"?"":"disabled"}>${w(exit.link.name,lang)} <span>${w(exit.name,lang)} · ${routeLabel[status]}</span></button>`;
    }).join("")}</div><p id="region-map-status" role="status"></p>`);
  const map = root.querySelector<HTMLCanvasElement>("#region-canvas");
  if(map) drawRegionalMap(map,s);
  root.querySelector<HTMLButtonElement>("#map-region")!.onclick=()=>regionalMap(ui);
  root.querySelector<HTMLButtonElement>("#map-local")!.onclick=()=>district ? regionalMap(ui,true) : ui.campus();
  const status = (msg: string) => root.querySelector<HTMLElement>("#region-map-status")!.textContent=msg;
  const go = (exit: ReturnType<typeof exits>[number]) => {
    if(!ui.go(exit.point.x,exit.point.z)) status(pick("Use the campus stairs for this junction, or choose a road on your floor.","この分岐へは構内の階段を使うか、今いる階の道を選んでください。"));
  };
  root.querySelectorAll<HTMLButtonElement>("[data-regional-exit]").forEach(b=>b.onclick=()=>go(areaExits[Number(b.dataset.regionalExit)]));
  root.querySelectorAll<HTMLButtonElement>("[data-destination]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.destination as DistrictId | "campus";
    if(id===current) { if(district) regionalMap(ui,true); else ui.campus(); return; }
    const exit=nextRegionalExit(s,id);
    if(exit) go(exit);
    else status(pick("No marked route yet. Follow another open road first.","まだ案内のある道がありません。先にほかの通れる道を進んでください。"));
  });
  root.querySelectorAll<HTMLButtonElement>("[data-local-x]").forEach(b=>b.onclick=()=>{
    if(!ui.go(Number(b.dataset.localX),Number(b.dataset.localZ))) status(pick("Try walking around the obstacle.","障害物を回り込んでみてください。"));
  });
}

function localMap(d: District, lang: Language, s: State) {
  const button = (copy: Copy,x: number,z: number) =>
    `<button data-local-x="${d.origin+x}" data-local-z="${z}">${w(copy,lang)}</button>`;
  const phase=regionalPhase(s,d);
  const point = phase==="search" ? d.objective : d.resident;
  const marked = d.places.map(([kind,x,z,a,b]) => `<i class="plan-${kind}" style="left:${x/36*100}%;top:${z/34*100}%;width:${a/36*100}%;height:${b/34*100}%"></i>`).join("");
  return `<div class="district-plan" aria-hidden="true">${marked}
    <i class="plan-you" style="left:${(s.x-d.origin)/36*100}%;top:${s.z/34*100}%"></i><i class="plan-task" style="left:${point[2]/36*100}%;top:${point[3]/34*100}%"></i></div>
    <div class="region-routes">${interiors.filter(room=>room.district===d.id).map(room=>{
      const door=outsideDoor(room);
      return button(room.name,door.x-d.origin,door.z);
    }).join("")}${button(d.resident[0],d.resident[2],d.resident[3])}
    ${phase==="search"?button(d.objective[0],d.objective[2],d.objective[3]):""}
    ${d.rest?button(["Rest spot","休憩所"],19.5,20):""}</div>`;
}
