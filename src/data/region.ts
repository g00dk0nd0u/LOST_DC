import type { Point, Rect } from "./world";

export type Copy = readonly [en: string, ja: string];
export type LandmarkKind =
  "hall" | "shed" | "chiller" | "tank" | "bench" | "van" | "pine" |
  "house" | "shop" | "clinic" | "station" | "rail" | "inn" | "field" | "water" | "bridge" | "rock" | "lamp";
type Place = readonly [kind: LandmarkKind, x: number, z: number, w: number, d: number];
type Task = readonly [name: Copy, scene: Copy, x: number, z: number];
type DistrictDefinition = {
  name: Copy; day: number; map: readonly [number, number]; ground: string; path: string;
  setting: "open" | "sheltered" | "below"; places: readonly Place[];
  resident: Task; objective: Task; report: Copy; reward: string;
  rest?: true; patrol?: "grandpa" | "thief" | "punk" | "shopper"; road?: "rail" | "foot";
};
export const districtWidth = 36;
export const districtDepth = 34;
export const regionalDistricts = {
  annex: {
    name: ["East Campus", "東キャンパス"], day: 2, map: [2, 1], ground: "#666d74", path: "#93918a", setting: "open",
    places: [["hall",2,3,11,9],["shed",23,4,10,7],["tank",27,25,6,5],["van",3,20,4,3],["van",9,20,4,3],["lamp",14,14,1,1],["lamp",23,19,1,1],["chiller",5,27,7,4]],
    resident: [["Natsuko · loading foreman","ナツコ・搬入主任"],["The vans can find thirteen loading bays. Ask them to carry water to a person and they get shy. Check the orange van for its paper delivery cards.","バンは搬入口を十三も知ってる。でも人に水を届けてと言うと黙っちゃう。オレンジのバンに紙の配達票があるよ。"],8,15],
    objective: [["Delivery cards","配達票"],["One driver penciled in ‘same uphill porch as always.’ They never needed an address.","運転手が「いつもの坂の上の縁側」と書いている。住所なんて必要なかった。"],5,24],
    report: ["Natsuko gives the water runners the cards. She saves one for the driver who wrote it.","ナツコは給水係に配達票を渡した。書いた運転手の分を一枚だけ取っておいた。"], reward: "Canned coffee", patrol: "thief",
  },
  roof: {
    name: ["Chiller Roof", "冷却設備の屋上"], day: 2, map: [1, 0], ground: "#727989", path: "#aa9a8f", setting: "open",
    places: [["chiller",4,5,9,5],["chiller",23,5,9,5],["chiller",4,24,9,5],["shed",24,23,8,7],["lamp",13,21,1,1],["lamp",23,13,1,1]],
    resident: [["Tomo · roof hand","トモ・屋上作業員"],["The wind stole the hand-painted beacon card. Ren says it’s fine. Ren also says a cracker is lunch.","風で手描きの目印が飛んだ。レンは平気だって。レンはクラッカーも昼ごはんだって言うからな。"],11,16],
    objective: [["Folded beacon card","折れた目印"],["The silver face is still bright. On the back, someone drew arrows to every warm room.","銀色の面はまだ明るい。裏には、暖かい部屋へ向かう矢印が描いてある。"],29,20],
    report: ["Tomo clips the card to the terrace marker. Down in the valley, the station answers with a light.","トモが目印を固定すると、谷の駅から灯りが返った。"], reward: "Spare monocular cell",
  },
  culvert: {
    name: ["Old Pump Gallery", "旧ポンプ回廊"], day: 5, map: [1, 2], ground: "#4d4b68", path: "#747086", setting: "below", road: "foot",
    places: [["water",1,3,11,27],["chiller",23,3,8,4],["tank",25,24,6,6],["shed",22,14,8,4],["bridge",11,15,5,4],["lamp",16,6,1,1],["lamp",16,27,1,1]],
    resident: [["Mina · water steward","ミナ・水路の世話役"],["I can hear when this old gallery is filling. The forecast never learned that sound. Read my flood board before you head upstream.","ここは水が入ると音が変わる。予報はその音を知らない。上流に行くなら私の水位板を見て。"],19,12],
    objective: [["Flood board","水位板"],["Each high-water line is named for whoever stayed awake to paint it.","高水位の線には、それぞれ夜通し起きて線を引いた人の名がある。"],25,10],
    report: ["Mina marks the raised path in chalk. The valley can reach the fields without the low bridge.","ミナは高い道をチョークで示した。低い橋を通らずに田まで行ける。"], reward: "Spare monocular cell",
  },
  ridge: {
    name: ["Cedar Pass", "杉峠"], day: 2, map: [0, 1], ground: "#666650", path: "#88838b", setting: "open",
    places: [["pine",3,3,6,7],["pine",25,2,7,8],["rock",3,25,7,6],["van",24,14,4,2],["van",8,21,4,2],["pine",27,24,7,8],["lamp",14,12,1,1]],
    resident: [["Seki · shuttle driver","セキ・シャトル運転手"],["The shuttle says ‘arrived.’ I say ‘nice try.’ Would you find the red blanket? I left it with the uphill van.","シャトルは「到着」と言う。私は「惜しいね」と言う。坂の上のバンに赤い毛布がある。取ってきてくれる？"],12,17],
    objective: [["Red blanket","赤い毛布"],["A child has written their initials on the label, then added ‘also for cats.’","子どものイニシャルの下に「猫も使っていい」と書いてある。"],25,12],
    report: ["Seki splits the blanket between two shivering passengers. The cats keep the middle.","セキは震える乗客二人に毛布を掛けた。猫は真ん中を確保した。"], reward: "Plum jelly",
  },
  homes: {
    name: ["Plum Lane", "梅の小路"], day: 2, map: [1, 1], ground: "#777153", path: "#aa8d79", setting: "open",
    places: [["house",2,3,10,7],["house",24,4,9,8],["house",3,24,9,7],["house",26,25,7,6],["bench",13,13,2,1],["pine",23,21,3,3],["lamp",13,11,1,1]],
    resident: [["Hana · neighbor","ハナ・近所の人"],["Our doorbell translates twenty languages. The old lady next door still prefers three knocks. Check whether she left her curtain pin out.","うちの呼び鈴は二十か国語を訳す。お隣のおばあちゃんは今でもノック三回がいいって。カーテンの留め具が外に出てるか見て。"],10,16],
    objective: [["Plum curtain pin","梅の留め具"],["A pink pin on the sill means ‘awake, and I have enough tea for two.’","窓辺の桃色の留め具は「起きてます。お茶は二人分」の印だ。"],25,13],
    report: ["Hana sets out two cups. Nobody checks the doorbell.","ハナは湯飲みを二つ出した。呼び鈴を確認する人はいなかった。"], reward: "Paper crane", rest: true,
  },
  market: {
    name: ["Lantern Arcade", "提灯商店街"], day: 3, map: [2, 2], ground: "#7f6467", path: "#ad8974", setting: "sheltered",
    places: [["shop",2,4,10,8],["clinic",24,4,9,8],["shop",2,24,9,6],["bench",23,23,3,1],["lamp",12,14,1,1],["lamp",24,20,1,1],["van",28,26,4,3]],
    resident: [["Yui · clinic nurse","ユイ・診療所の看護師"],["The convenience store has cold packs and a handwritten count. The allocation app has no field for ‘Mrs. Noda can’t walk here.’ Will you check the counter?","コンビニに保冷剤と手書きの在庫表がある。配分アプリには「野田さんはここまで歩けない」って欄がないの。レジを見てきて。"],27,10],
    objective: [["Convenience store counter","コンビニのレジ"],["The clerk left twelve cold packs, one lost umbrella, and instructions to take the umbrella too.","店員が保冷剤を十二個と忘れ物の傘を残した。「傘も使って」と書いてある。"],10,10],
    report: ["Yui starts a delivery list with the people who could never join the digital queue.","ユイはデジタルの順番待ちに並べなかった人から配達名簿に書いた。"], reward: "Pocket first aid", rest: true,
  },
  station: {
    name: ["Kawakiri Station", "川霧駅"], day: 3, map: [3, 2], ground: "#686d7b", path: "#a3988e", setting: "open", road: "rail",
    places: [["station",3,3,11,9],["rail",1,25,14,6],["rail",21,25,14,6],["bench",25,12,4,1],["van",25,5,5,3],["lamp",13,19,1,1],["lamp",28,23,1,1]],
    resident: [["Koji · station attendant","コウジ・駅員"],["No trains. I can still run something that leaves on time. Find the paper platform board and I’ll mark the foot routes.","列車はない。でも時刻どおりに出せるものはある。紙の発車案内を見つけたら、歩ける道を書こう。"],11,13],
    objective: [["Paper platform board","紙の発車案内"],["‘Two minutes late’ is crossed out. In its place: ‘We waited for Mr. Seto.’","「二分遅れ」に線が引かれ、「瀬戸さんを待った」と書いてある。"],26,16],
    report: ["Koji posts walking departures for the clinic and the factory yard. People start waiting for one another again.","コウジが診療所と工場前への徒歩便を書いた。みんな、またお互いを待つようになった。"], reward: "Canned coffee", rest: true, patrol: "shopper",
  },
  factory: {
    name: ["Glasswing Works", "玻璃羽工房"], day: 4, map: [4, 2], ground: "#686a80", path: "#948993", setting: "sheltered",
    places: [["hall",2,3,12,10],["shed",23,4,10,8],["chiller",4,24,7,6],["tank",25,24,7,6],["van",27,14,4,2],["lamp",14,13,1,1],["lamp",23,23,1,1]],
    resident: [["Aki · mask artist","アキ・マスク工房の職人"],["The pattern tool got very good at drawing leaves. Never once asked why I draw them. Check the lunch shelf for my apprentice’s sample.","模様の装置は葉っぱを描くのが上手になった。私がなぜ描くのかは一度も聞かない。昼食棚に見習いの見本がある。"],12,16],
    objective: [["Apprentice’s sample","見習いの見本"],["A crooked little leaf is etched next to a perfect one. Both have been carefully signed.","少し曲がった小さな葉が、完璧な葉の隣に刻まれている。どちらにも丁寧な署名がある。"],27,18],
    report: ["Aki pockets the crooked leaf. Tomorrow, the lunchroom will open as a warming shelter.","アキは曲がった葉をポケットにしまった。明日は食堂を避難所に開ける。"], reward: "Spare monocular cell", patrol: "thief",
  },
  inn: {
    name: ["Firefly Inn", "蛍の湯宿"], day: 4, map: [3, 3], ground: "#806e5b", path: "#b78d6e", setting: "sheltered", road: "foot",
    places: [["inn",3,3,11,10],["water",25,4,7,8],["house",4,25,9,6],["pine",25,25,7,6],["bench",22,12,3,1],["lamp",14,14,1,1],["lamp",22,22,1,1]],
    resident: [["Fumi · innkeeper","フミ・宿の女将"],["The booking model thinks we’re full. The tatami disagrees. Look by the footbath for the loose room tags.","予約システムは満室だと言う。畳に聞くと違う答えが返るよ。足湯のそばの部屋札を探して。"],10,11],
    objective: [["Room tags","部屋札"],["One wooden tag reads ‘people who snore.’ There are five equally well-used copies.","一枚には「いびきをかく人」とある。同じようによく使われた札が五枚ある。"],26,13],
    report: ["Fumi hangs a tag for the clinic’s night staff. You hear her put an extra kettle on.","フミは診療所の夜勤の札を掛けた。やかんをもう一つ火にかける音がする。"], reward: "Plum jelly", rest: true,
  },
  fields: {
    name: ["Sparrow Fields", "雀田の里"], day: 4, map: [2, 3], ground: "#627452", path: "#a48a66", setting: "open", road: "foot",
    places: [["field",2,3,11,11],["field",22,3,11,10],["field",3,23,10,8],["house",24,25,8,6],["pine",27,20,4,3],["lamp",13,23,1,1]],
    resident: [["Daichi · grower","ダイチ・農家"],["The sensor filmed seven thousand hours of rice. I still had to ask my sister when to plant it. Check the old seed box.","センサーは稲を七千時間撮った。植える日は結局、姉さんに聞いたよ。古い種箱を見てきて。"],24,20],
    objective: [["Seed box","種箱"],["There are two envelopes. ‘Eat this year’ and ‘keep for anybody’s next year.’","封筒が二枚ある。「今年食べる」と「誰かの来年のために残す」。"],10,15],
    report: ["Daichi sends rice to the clinic. The seed envelopes stay under the kitchen clock.","ダイチは診療所へ米を届ける。種の封筒は台所の時計の下に残った。"], reward: "Plum jelly",
  },
  river: {
    name: ["Kingfisher River", "翡翠川"], day: 3, map: [1, 3], ground: "#586f68", path: "#a18c75", setting: "open", road: "foot",
    places: [["water",2,2,9,13],["water",2,19,9,13],["bridge",2,15,13,4],["pine",23,4,9,7],["rock",26,25,7,6],["bench",13,21,2,1],["lamp",22,19,1,1]],
    resident: [["Michie · river warden","ミチエ・川の見守り役"],["The forecast called the river ‘low confidence.’ The river called the bridge ‘lunch.’ Check the high-water ribbon.","予報は川を「信頼度が低い」と呼んだ。川は橋を「昼ごはん」と呼んだ。水位のリボンを確認して。"],14,22],
    objective: [["High-water ribbon","水位のリボン"],["A blue ribbon on the high post. The footpath is clear above here, even when the low crossing closes.","高い杭に青いリボン。この先の歩道は、低い渡り道が閉じても通れそうだ。"],12,11],
    report: ["Michie ties a second ribbon for anyone following after dark. A clinic runner waves from the raised path.","ミチエは日暮れ後に来る人のためにもう一本結んだ。高い道から診療所の配達係が手を振る。"], reward: "Pocket first aid",
  },
  forest: {
    name: ["Mizunara Forest", "ミズナラの森"], day: 5, map: [0, 3], ground: "#4f6351", path: "#857958", setting: "open", road: "foot",
    places: [["pine",2,2,11,11],["pine",23,3,11,11],["pine",3,23,10,8],["pine",24,24,9,7],["rock",9,18,4,3],["shed",24,17,6,4],["lamp",15,21,1,1]],
    resident: [["Nami · trail volunteer","ナミ・登山道の世話役"],["The trail bot gives this route a four. It doesn’t know Mrs. Eda brings soup to the shelter. Look for her wind chime at the trail marker.","登山道ボットはこの道に四点をつける。江田さんが小屋に汁物を運ぶことは知らない。道標の風鈴を見てきて。"],20,21],
    objective: [["Bicycle-bell chime","自転車ベルの風鈴"],["It’s three old bicycle bells and a spoon. The sounds carry below the fog.","古い自転車ベルが三つ、スプーンが一つ。音は霧の下まで届く。"],27,22],
    report: ["Nami hangs the bells at the fork. A few people from the lower road follow the sound back toward the inn.","ナミが分かれ道にベルを掛ける。低い道にいた人たちが音をたどって宿へ戻っていく。"], reward: "Canned coffee", rest: true, patrol: "punk",
  },
} as const satisfies Record<string, DistrictDefinition>;
export type DistrictId = keyof typeof regionalDistricts;
export type District = DistrictDefinition & { id: DistrictId; origin: number; solids: Rect[] };
const passable = new Set<LandmarkKind>(["bench", "bridge", "lamp"]);
export const districts: District[] = (Object.keys(regionalDistricts) as DistrictId[]).map((id,i) => {
  const definition: DistrictDefinition = regionalDistricts[id];
  const origin = 256 + i * 48;
  return { ...definition, id, origin, solids: definition.places.filter(([kind]) => !passable.has(kind))
    .map(([kind,x,z,w,d]) => ({ x: origin + x, z, w, d: ["shop","clinic","inn"].includes(kind) ? d * .56 : d })) };
});
export const byDistrict = Object.fromEntries(districts.map(d => [d.id,d])) as Record<DistrictId,District>;
export function districtAt(x: number, z: number) {
  if (x < 256 || z < 0 || z > districtDepth) return;
  const district = districts[Math.floor((x - 256) / 48)];
  if (district && x <= district.origin + districtWidth) return district;
}
export const local = (d: District, x: number, z: number): Point => ({ x: d.origin + x, z });
export const stationPoint = (d: District, task: Task) => local(d, task[2], task[3]);
export const restPoint = (d: District) => local(d, 19.5, 20);
export const weatherFor = (d: District, day: number) =>
  d.setting === "below" ? "still" : d.setting === "sheltered" ? "roof" :
  day === 2 || day === 5 ? "rain" : day === 4 || day === 6 ? "mist" : "clear";

type Side = "north" | "south" | "west" | "east";
type Entrance = readonly [DistrictId, Side] | readonly ["campus", Copy, Point];
type Link = { a: Entrance; b: Entrance; day: number; closed?: number; unlock?: string; name: Copy };
const gate: Record<Side, readonly [number,number]> = {
  north: [18,3], south: [18,31], west: [3,17], east: [33,17],
};
const roadside = ["campus", ["Roadside Shelter", "道路沿いの待合所"], {x:-37,z:11}] as const;
const service = ["campus", ["Carport", "カーポート"], {x:-17.5,z:18.5}] as const;
const terrace = ["campus", ["Third-floor Terrace", "3階テラス"], {x:135.5,z:14}] as const;
const isolation = ["campus", ["Isolation Gallery", "免震回廊"], {x:161,z:4.5}] as const;
export const links: readonly Link[] = [
  {a:roadside,b:["ridge","east"],day:2,name:["Mountain Road","山道"]},
  {a:service,b:["annex","west"],day:2,name:["Service Road","構内道路"]},
  {a:terrace,b:["roof","south"],day:2,name:["Roof Stairs","屋上階段"]},
  {a:isolation,b:["culvert","east"],day:5,name:["Gallery Steps","回廊の階段"]},
  {a:["ridge","north"],b:["homes","west"],day:2,closed:5,name:["Uphill Road","坂道"]},
  {a:["ridge","south"],b:["river","north"],day:3,name:["River Access","川への小道"]},
  {a:["homes","east"],b:["annex","south"],day:2,name:["Delivery Lane","配達道"]},
  {a:["homes","south"],b:["market","west"],day:3,name:["Paper Lantern Lane","提灯の小路"]},
  {a:["annex","east"],b:["station","north"],day:3,closed:5,name:["Station Road","駅通り"]},
  {a:["market","east"],b:["station","west"],day:3,name:["Arcade Walk","商店街の通り"]},
  {a:["market","south"],b:["fields","north"],day:4,name:["Farm Steps","田への石段"]},
  {a:["station","east"],b:["factory","west"],day:4,name:["Workers’ Walk","通勤路"]},
  {a:["station","south"],b:["inn","north"],day:4,unlock:"station",name:["Signed Foot Route","駅員の徒歩案内"]},
  {a:["factory","south"],b:["inn","east"],day:4,name:["Quarry Road","石切場の道"]},
  {a:["inn","west"],b:["fields","east"],day:4,name:["Hot Spring Lane","湯の小路"]},
  {a:["fields","west"],b:["river","east"],day:4,closed:5,name:["Low Crossing","低い渡り道"]},
  {a:["culvert","south"],b:["fields","south"],day:5,unlock:"culvert",name:["Raised Towpath","高い土手道"]},
  {a:["river","west"],b:["forest","east"],day:5,name:["Cedar Trail","杉の歩道"]},
  {a:["forest","south"],b:["inn","south"],day:5,name:["Bell Trail","風鈴の山道"]},
];
export const flagFor = (id: DistrictId) => "region-done-" + id;
export function routeStatus(link: Link, day: number, flags: readonly string[]) {
  if (day < link.day) return "later";
  if (link.closed === day) return "closed";
  if (link.unlock && !flags.includes("region-done-" + link.unlock)) return "unmarked";
  return "open";
}
function entrance(side: Entrance) {
  return side[0] === "campus" ? side[2] : local(byDistrict[side[0]], ...gate[side[1]]);
}
export function exits(id: DistrictId | "campus") {
  return links.flatMap(link => {
    const side = link.a[0] === id ? link.a : link.b[0] === id ? link.b : undefined;
    if (!side) return [];
    const other = side === link.a ? link.b : link.a;
    return [{ link, point: entrance(side), arrival: entrance(other), destination: other[0],
      name: other[0] === "campus" ? other[1] : byDistrict[other[0]].name }];
  });
}
