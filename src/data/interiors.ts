import { byDistrict, type Copy, type DistrictId } from './region';
import type { Point, Rect } from './world';

type Furnishing = Rect & { kind: 'shelf' | 'counter' | 'table' | 'sofa' | 'bed' | 'machine' | 'plant' | 'rack' | 'bath'; color: string };
type InteriorDraft = {
  id: string; district: DistrictId; name: Copy; door: readonly [number, number];
  theme: 'shop' | 'clinic' | 'home' | 'station' | 'inn' | 'factory' | 'campus' | 'restaurant';
  resident: Copy; conversation: readonly Copy[]; discovery: Copy; detail: Copy;
};
export const interiorDrafts: readonly InteriorDraft[] = [
  { id:'store',district:'market',name:['Mori Mart','森マート'],door:[3.1,8.9],theme:'shop',resident:['Kei · store clerk','ケイ・店員'],conversation:[['The register says the beans cost zero. I’m keeping a paper tally until it remembers that people exist.','レジは豆が無料だと言っている。人間を思い出すまで、紙で数えておくよ。'],['The shelves are nearly empty. If someone needs the cold cabinet, the clinic comes first. The pudding has accepted its fate.','棚はもうほとんど空。冷蔵庫が必要なら診療所が先。プリンも運命を受け入れたよ。']],discovery:['Delivery notebook','配達ノート'],detail:['The last delivery was marked for a house with no address, only a drawing of a plum tree.','最後の配達先は住所ではなく、梅の木の絵で記されている。']},
  { id:'clinic',district:'market',name:['Noda Clinic','野田診療所'],door:[25.1,8.9],theme:'clinic',resident:['Suzu · pharmacist','スズ・薬剤師'],conversation:[['The app counted prescriptions. Yui counted the people who couldn’t get here. We need both lists.','アプリは処方箋を数えた。ユイは来られない人を数えた。両方の名簿が必要よ。'],['The school nurse sent thermometers and a card that says “return the children eventually.”','養護の先生が体温計と「子どもはそのうち返してね」というカードを送ってくれた。']],discovery:['Medicine ledger','薬の台帳'],detail:['Someone added the names of three housebound patients in the margin.','余白に、外出できない患者三人の名前が書き足されている。']},
  { id:'house',district:'homes',name:['Hana’s House','ハナの家'],door:[3.1,10.6],theme:'home',resident:['Hana · neighbor','ハナ・近所の人'],conversation:[['My mother thinks the smart kettle misses her. I think it misses electricity. We agreed to give it a blanket.','母はスマートやかんが寂しがっていると言う。私は電気が恋しいと思う。話し合って毛布をかけたわ。'],['The next house has a candle in the window. That’s our old sign for “come in for tea.”','隣の窓にろうそくが見える。昔からの「お茶を飲みにおいで」の合図よ。']],discovery:['Family photograph','家族写真'],detail:['Three generations crowd around the same stubborn orange cat.','三世代が同じ気難しい茶トラ猫を囲んでいる。']},
  { id:'neighbor',district:'homes',name:['Koga’s Neighbor','古賀さんの隣家'],door:[25.1,12.6],theme:'home',resident:['Sachiko · neighbor','サチコ・隣人'],conversation:[['I like the assistant that reminds me to take my medicine. Hana worries where its notes go. Both things can be true.','薬の時間を教えてくれるアシスタントが好き。ハナはメモがどこへ行くか心配している。どちらも本当よ。'],['Hana left soup at the door. She wrote the ingredients in letters big enough for me to see.','ハナが玄関に汁物を置いてくれた。私にも見える大きな字で材料を書いてある。']],discovery:['Recipe cards','料理のカード'],detail:['The cards have notes from three neighbors and a correction from someone who dislikes carrots.','カードには三人の隣人のメモと、にんじんが嫌いな人の訂正がある。']},
  { id:'station',district:'station',name:['Kawakiri Waiting Room','川霧駅の待合室'],door:[4.1,12.6],theme:'station',resident:['Riku · passenger','リク・乗客'],conversation:[['The train isn’t coming. Koji still turned the timetable over so we could write where everyone went.','電車は来ない。コウジさんは時刻表を裏返して、みんなの行き先を書けるようにしてくれた。'],['A stranger saved my seat for me. We have been strangers for forty minutes and friends for five.','知らない人が席を取ってくれた。四十分間は他人で、五分前から友達だ。']],discovery:['Passenger board','乗客の伝言板'],detail:['“Gone to the clinic with Dad. Back for the blue suitcase.” A second note says the suitcase is safe.','「父と診療所へ。青いスーツケースを取りに戻ります」。別のメモに、荷物は無事とある。']},
  { id:'inn',district:'inn',name:['Firefly Inn · Common Room','蛍の湯宿・広間'],door:[4.1,8.9],theme:'inn',resident:['Fumi · innkeeper','フミ・宿の女将'],conversation:[['The booking model called these rooms full. The tatami had a different opinion.','予約システムは満室だと言った。畳に聞くと違う答えだったよ。'],['The night nurse snores like a tiny tractor. We’re all very grateful to hear it.','夜勤の看護師さんは小さなトラクターみたいないびきをかく。聞こえるとみんな安心するんだ。']],discovery:['Guest book','宿帳'],detail:['A visitor left a recipe for soup beside a careful drawing of the valley.','宿泊客が谷の丁寧な絵の隣に、スープの作り方を残している。']},
  { id:'factory',district:'factory',name:['Glasswing Workshop','玻璃羽工房・作業室'],door:[3.1,13.6],theme:'factory',resident:['Aki · mask artist','アキ・マスク工房の職人'],conversation:[['My apprentice draws crooked leaves. The machine makes perfect ones. Both are on the wall.','見習いは曲がった葉を描く。機械は完璧な葉を描く。どちらも壁に飾ってある。'],['The lunch room is a warming shelter now. Nobody needs a badge to sit down.','食堂は今、避難所になっている。座るのに社員証はいらない。']],discovery:['Pattern studies','模様の習作'],detail:['Hand-drawn leaves and generated patterns overlap. A note asks which one should be kept.','手描きの葉と生成された模様が重なっている。「どちらを残す？」とメモにある。']},
  { id:'east',district:'annex',name:['East Campus · Staging','東キャンパス・準備室'],door:[3.1,12.6],theme:'campus',resident:['Natsuko · loading foreman','ナツコ・搬入主任'],conversation:[['There’s a delivery route for every rack. I’m making one for the people who need water.','ラックには全部配送ルートがある。今は水が必要な人たちのためのルートを作ってる。'],['I put a picture of my dog on every cart. It’s an excellent inventory system.','台車の全部にうちの犬の写真を貼った。優秀な在庫管理システムよ。']],discovery:['Loading cards','搬入カード'],detail:['Someone has turned the backs of delivery cards into a neighborhood water list.','配達カードの裏が、近所の給水名簿として使われている。']},
  { id:'workshop',district:'annex',name:['East Campus · Repair Room','東キャンパス・整備室'],door:[24.1,11.6],theme:'factory',resident:['Tomo · technician','トモ・技術者'],conversation:[['The cart has a squeak in B-flat. I’ve decided it’s a warning system.','この台車は変ロ音で鳴る。警報装置ということにした。'],['Ren lent us the only pen that still works. It has a name and a little paper crown.','レンがまだ書ける唯一のペンを貸してくれた。名前がついてて、小さな紙の王冠をかぶってる。']],discovery:['Repair notes','整備メモ'],detail:['A list of broken things ends with “tea kettle: emotionally unavailable.”','壊れたものの一覧の最後に「やかん：心を閉ざしている」とある。']},
  { id:'restaurant',district:'market',name:['Little Lantern Diner','小提灯食堂'],door:[3.1,30.6],theme:'restaurant',resident:['Mio · cook','ミオ・料理人'],conversation:[['Today’s menu is rice, soup and whatever our neighbors can spare. The soup has the most votes.','今日の献立はご飯と汁物と、ご近所が分けてくれたもの。汁物が一番人気。'],['The recommendation screen suggested eight hundred meals. My grandmother chose the one we could actually cook.','おすすめ画面は八百種類の料理を出した。祖母は作れるものを一つ選んだ。']],discovery:['Handwritten menu','手書きの献立'],detail:['Someone drew a smiling radish beside “pay when you can.”','「払えるときにどうぞ」の横に、笑う大根が描いてある。']},
];
export type Interior = InteriorDraft & { origin: number; furniture: readonly Furnishing[]; entrance: Point; exit: Point; solids: readonly Rect[] };
const furnishing = (x:number,z:number,w:number,d:number,kind:Furnishing['kind'],color:string): Furnishing => ({x,z,w,d,kind,color});
const floorPlans: Record<InteriorDraft['theme'], readonly Furnishing[]> = {
  shop:[furnishing(2,2,2,3,'shelf','#9c7969'),furnishing(6,2,2,3,'shelf','#9c7969'),furnishing(13,2,3,2,'counter','#a47961'),furnishing(2,9,2,2,'machine','#bb715c')],
  clinic:[furnishing(2,2,4,2,'bed','#d0c6b2'),furnishing(8,2,4,2,'bed','#d0c6b2'),furnishing(14,2,3,3,'shelf','#8baba4'),furnishing(2,10,3,2,'table','#aa8876')],
  home:[furnishing(2,2,5,2,'sofa','#b77c72'),furnishing(10,2,5,2,'shelf','#8e7368'),furnishing(3,9,3,2,'table','#af8a68'),furnishing(15,9,2,2,'plant','#719376')],
  station:[furnishing(2,2,5,2,'sofa','#8b8f83'),furnishing(10,2,5,2,'sofa','#8b8f83'),furnishing(2,9,3,2,'machine','#a17869'),furnishing(14,9,3,2,'counter','#ad987d')],
  inn:[furnishing(2,2,4,2,'table','#ae8868'),furnishing(10,2,4,2,'table','#ae8868'),furnishing(2,9,4,2,'sofa','#ab8172'),furnishing(14,9,3,2,'bath','#739b9b')],
  factory:[furnishing(2,2,5,2,'machine','#84909b'),furnishing(10,2,5,2,'machine','#8e9da0'),furnishing(2,9,4,2,'table','#a78972'),furnishing(14,9,3,2,'shelf','#797d8a')],
  campus:[furnishing(2,2,4,3,'rack','#67798b'),furnishing(8,2,4,3,'rack','#67798b'),furnishing(14,2,3,3,'rack','#67798b'),furnishing(2,10,4,2,'table','#a78972')],
  restaurant:[furnishing(2,2,6,2,'counter','#a66f5c'),furnishing(12,2,5,2,'shelf','#a58b70'),furnishing(3,9,3,2,'table','#c39370'),furnishing(13,9,3,2,'table','#c39370')],
};
export const interiors: readonly Interior[] = interiorDrafts.map((draft, index) => {
  const origin = 1024 + index * 32;
  const parent = byDistrict[draft.district];
  const furniture = floorPlans[draft.theme].map(f => ({ ...f, x:f.x+origin }));
  return { ...draft, origin, furniture, solids: furniture, entrance:{x:origin+10,z:13},
    exit:{x:parent.origin+draft.door[0],z:draft.door[1]+1.4} };
});
export function interiorAt(x:number,z:number) {
  if (x < 1024 || z < 0 || z > 16) return undefined;
  const interior = interiors[Math.floor((x-1024)/32)];
  return interior && x <= interior.origin + 20 ? interior : undefined;
}
export const outsideDoor = (interior: Interior): Point => ({x:byDistrict[interior.district].origin+interior.door[0],z:interior.door[1]});
/** Residents move between the service counter and common area with the daily shift. */
export function interiorResident(interior: Interior, day: number): Point {
  return day % 2 === 0 ? { x: interior.origin + 7, z: 6.4 } : { x: interior.origin + 10, z: 5.7 };
}

/** The store and diner shorten their public hours as supplies run low. */
export function shopHours(interior: Interior, day: number, minute: number) {
  if (interior.theme !== 'shop' && interior.theme !== 'restaurant') return null;
  const open = (day >= 5 ? 9 : 7) * 60;
  const close = (day >= 5 ? 16 : 20) * 60;
  return { open, close, available: minute >= open && minute < close,
    wait: minute < open ? open-minute : 1440-minute+open };
}
