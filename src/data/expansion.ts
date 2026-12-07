/**
 * Fictional campus annexes. Coordinates are gameplay metres, never real plans.
 * Each isolated 48 × 36 module is a walkable floor plate; passages transfer
 * between modules while preserving a coherent building and level identity.
 * Plans, room entries, collision, furnishing and maps derive from this data.
 */
import type { Point, Rect } from './world';

export type CampusRoomKind =
  | 'entrance' | 'office' | 'meeting' | 'training' | 'client' | 'security'
  | 'lounge' | 'duty' | 'cafeteria' | 'kitchen' | 'locker' | 'toilet' | 'clinic'
  | 'hall-ai' | 'hall-server' | 'network' | 'mmr' | 'staging' | 'repair' | 'storage'
  | 'unpacking' | 'electrical' | 'ups' | 'battery' | 'mechanical' | 'cdu' | 'pump'
  | 'water' | 'workshop' | 'roof' | 'isolation' | 'utility' | 'archive' | 'heat' | 'bath';
export type CampusFurnishing = Rect & { kind: string; color: string };
export type CampusDoor = Rect & { id: string; roomId: string; entry: Point; width: number };
export type CampusOpening = Rect & { id: string; between: readonly [string, string] };
export type CampusRoom = Rect & {
  id: string; name: string; nameJa: string; tag: string; kind: CampusRoomKind; color: string;
  entry: [number, number]; description: string; descriptionJa: string; safe: boolean; floorId: string;
};
export type CampusPortal = {
  id: string; name: string; nameJa: string; point: Point; destination: string | 'original'; arrival: Point;
  day: number; type: 'passage' | 'stairs' | 'lift' | 'campus';
};
type Bilingual = readonly [string, string];
export type CampusResident = {
  id: string; point: Point; name: Bilingual; dialogue: Bilingual; later: Bilingual;
};
export type CampusDiscovery = { id: string; point: Point; name: Bilingual; text: Bilingual };
export type CampusFloor = Rect & {
  id: string; name: string; nameJa: string; building: string; buildingName: string;
  buildingNameJa: string; level: string;
  elevation: number; height: number; day: number; palette: string; rooms: readonly CampusRoom[];
  walls: readonly Rect[]; props: readonly CampusFurnishing[]; solids: readonly Rect[];
  doors: readonly CampusDoor[];
  openings: readonly CampusOpening[];
  portals: readonly CampusPortal[]; safeRooms: readonly CampusRoom[];
  patrols: readonly (readonly [number, number])[]; lights: readonly Point[];
  structuralGrid: { x: readonly number[]; z: readonly number[] };
  resident: CampusResident; discovery: CampusDiscovery;
};
type RoomDraft = readonly [id: string, name: string, kind: CampusRoomKind, note: string];
type FloorDraft = {
  id: string; name: string; building: string; buildingName: string; level: string;
  elevation: number; height: number; day: number; palette: string;
  north: readonly RoomDraft[]; south: readonly RoomDraft[]; hallNorth?: boolean; hallSouth?: boolean;
};
const plans: readonly FloorDraft[] = [
  { id:'arrival',name:'Welcome & Welfare',building:'commons',buildingName:'Commons Building',level:'1F',elevation:0,height:4.5,day:1,palette:'#897681',
    north:[['vestibule','Garden Vestibule','entrance','A hand-drawn map keeps slipping from the notice board.'],['reception-east','Visitor Reception','entrance','A stack of visitor badges waits beside a half-finished crossword.'],['security-staff','Watch Room','security','Someone drew a moustache on the weather report.'],['first-aid','First Aid','clinic','A kettle and clean bandages wait on the counter.']],
    south:[['canteen','Staff Cafeteria','cafeteria','A handwritten sign offers the last warm rice to anyone who needs it.'],['kitchen-east','Community Kitchen','kitchen','The cook left a soup recipe with several forgiving substitutions.'],['lockers-east','Staff Lockers','locker','A family photograph is tucked behind a locker mirror.'],['washroom-east','Washrooms','toilet','A small emergency lamp makes the tiled passage easy to find.']] },
  { id:'operations',name:'People & Operations',building:'commons',buildingName:'Commons Building',level:'2F',elevation:4.5,height:4,day:2,palette:'#777b8c',
    north:[['noc-east','Network Operations','office','A quiet row of screens faces the valley-side windows.'],['foc-east','Facilities Operations','office','Paper shift notes share a desk with a small family photograph.'],['open-office','Open Office','office','Someone has labeled every office plant with an employee number.'],['private-office','Quiet Office','office','A child’s drawing is pinned beside tomorrow’s empty calendar.']],
    south:[['meeting-east','Meeting Room','meeting','A meeting agenda ends with a question mark and a coffee ring.'],['training-east','Training Room','training','The class left an encouraging note for the next shift.'],['client-east','Client Suite','client','A guest left a paper crane on the windowsill.'],['duty-east','Duty Room','duty','A folded blanket and a stubborn alarm clock mark a place to rest.']] },
  { id:'compute-one',name:'AI Hall Level',building:'compute',buildingName:'Compute Building',level:'1F',elevation:0,height:5.4,day:3,palette:'#596985',hallNorth:true,hallSouth:true,
    north:[['ai-hall-a','AI Hall A','hall-ai','Tall GPU cabinets stand in broad, quiet rows.'],['network-a','Network Room A','network','Dark link indicators punctuate the cabinets.'],['cdu-a','Cooling Interface A','cdu','A small display reads “waiting for water” in plain English.'],['prep-a','Equipment Preparation','staging','A marked floor area waits for the next trolley.']],
    south:[['ai-hall-b','AI Hall B','hall-ai','The broad hall has a clear route around the equipment rows.'],['repair-it','Hardware Repair','repair','Someone has sorted screws into a row of mismatched cups.'],['unpacking','Unpacking Room','unpacking','Empty crates carry handwritten messages from their senders.'],['it-store','IT Store','storage','Carefully labeled boxes occupy the low shelving.']] },
  { id:'compute-two',name:'Server Hall Level',building:'compute',buildingName:'Compute Building',level:'2F',elevation:5.4,height:5.4,day:3,palette:'#61718b',hallNorth:true,hallSouth:true,
    north:[['server-hall-c','Server Hall C','hall-server','Cool blue cabinets repeat beneath a broad ceiling.'],['mmr-east','Meet-Me Room East','mmr','A notebook lists the names of people to call when the signal returns.'],['network-b','Network Room B','network','One small indicator blinks on a silent panel.'],['staging-b','Rack Staging','staging','A trolley is parked beside an unfinished packing list.']],
    south:[['server-hall-d','Server Hall D','hall-server','The rows open onto a second circulation route.'],['server-spares','Server Spares','storage','A label reads “spare parts, not spare dreams.”'],['bench-room','Test Bench','repair','A patient technician left a cup beside the bench.'],['packing-room','Packing Room','unpacking','A folded cardboard fox watches over the pallets.']] },
  { id:'power',name:'Power Gallery',building:'plant',buildingName:'Plant Building',level:'1F',elevation:0,height:5,day:3,palette:'#6f797f',
    north:[['distribution-gallery','Equipment Gallery','electrical','A long gallery connects the fictional equipment bays.'],['ups-east','UPS Room','ups','A training display compares the size of short-lived reserves.'],['battery-east','Battery Room','battery','Quiet cabinets sit beneath carefully spaced emergency lights.'],['electrical-store','Electrical Store','storage','A shelf of gloves has a note reminding people to take breaks.']],
    south:[['maintenance-bench','Maintenance Bench','workshop','A half-finished cart repair waits for its owner.'],['plant-office','Plant Office','office','The desk holds a mug from a seaside school trip.'],['plant-briefing','Plant Briefing','meeting','A fictional status board has plenty of room for questions.'],['tool-room','Tool Room','storage','A marker pen has been given its own tiny labeled drawer.']] },
  { id:'cooling',name:'Cooling & Water',building:'plant',buildingName:'Plant Building',level:'2F',elevation:5,height:5,day:4,palette:'#697e80',
    north:[['mechanical-east','Mechanical Plant','mechanical','Pipes cross the ceiling in a simplified game-specific arrangement.'],['cooling-room','Cooling Equipment','cdu','Small fictional indicators distinguish the equipment from the walls.'],['pump-room','Pump Room','pump','Broad round housings give the equipment a recognizable silhouette.'],['water-room','Water Treatment','water','A cartoon fish has been taped to a clipboard.']],
    south:[['mechanical-shop','Mechanical Workshop','workshop','A toolbox doubles as an improvised tea table.'],['cooling-store','Cooling Spares','storage','A crate bears a note: “return the good wrench.”'],['plant-rest','Plant Break Room','lounge','Warm light falls across a chess game with no obvious winner.'],['changing-east','Changing Room','locker','A pair of rain boots rests below a row of hooks.']] },
  { id:'roof',name:'Sky & Cooling',building:'plant',buildingName:'Plant Building',level:'Roof',elevation:10,height:3.5,day:4,palette:'#76818a',
    north:[['chiller-north','North Chiller Deck','roof','Fan grilles make a regular pattern against the evening sky.'],['roof-mechanical','Roof Mechanical','roof','A short maintenance route crosses the equipment deck.'],['roof-stores','Roof Stores','storage','A covered box keeps a spare raincoat dry.'],['roof-work','Roof Workshop','workshop','A small work table overlooks the mountain weather.']],
    south:[['chiller-south','South Chiller Deck','roof','The second deck is separated by a broad pedestrian route.'],['sky-terrace','Sky Terrace','lounge','The farms look surprisingly close in the soft light.'],['roof-muster','Rooftop Meeting Area','roof','A painted game marker is visible from the stairs.'],['roof-shelter','Rain Shelter','duty','Two umbrellas lean against the shelter wall.']] },
  { id:'underfloor',name:'Below & Recovery',building:'commons',buildingName:'Commons Building',level:'B1',elevation:-4.5,height:4.5,day:5,palette:'#646177',
    north:[['isolation-east','Isolation Gallery East','isolation','Large fictional bearings support a quiet walkway.'],['utility-east','Utility Gallery','utility','The gallery gives the building a different sense of scale.'],['archive-east','Records Archive','archive','A photograph has been kept between two careful sheets of paper.'],['heat-room','Heat Recovery Room','heat','A simple game display tracks warmth shared with the baths.']],
    south:[['bath-men','Men’s Bath','bath','Steam softens the edges of the tiled room.'],['bath-women','Women’s Bath','bath','A small lantern warms the changing area.'],['recovery-common','Recovery Lounge','lounge','Clean towels and a quiet view make this a welcome pause.'],['quiet-room','Quiet Recovery Room','clinic','Someone left a note: “Rest is part of the work.”']] },
];

const floorJapanese: Record<string,string> = {
  arrival:'受付・福利厚生階', operations:'運用・事務階', 'compute-one':'AI計算棟１階',
  'compute-two':'サーバー棟２階', power:'電源設備ギャラリー', cooling:'冷却・水設備階',
  roof:'屋上・冷却設備', underfloor:'地下・休養階',
};
const buildingJapanese: Record<string,string> = {
  commons:'共用棟', compute:'計算棟', plant:'設備棟',
};
const roomJapanese: Record<string,string> = {
  vestibule:'庭の風除室', 'reception-east':'来訪者受付', 'security-staff':'守衛当直室', 'first-aid':'救護室',
  canteen:'職員食堂', 'kitchen-east':'共同厨房', 'lockers-east':'職員ロッカー室', 'washroom-east':'化粧室',
  'noc-east':'ネットワーク運用室', 'foc-east':'施設運用室', 'open-office':'執務室', 'private-office':'個人事務室',
  'meeting-east':'会議室', 'training-east':'研修室', 'client-east':'顧客執務室', 'duty-east':'当直室',
  'ai-hall-a':'AIデータホールA', 'network-a':'ネットワーク室A', 'cdu-a':'冷却インターフェースA', 'prep-a':'機材準備室',
  'ai-hall-b':'AIデータホールB', 'repair-it':'ハードウェア修理室', unpacking:'開梱室', 'it-store':'IT機材倉庫',
  'server-hall-c':'サーバーホールC', 'mmr-east':'東側相互接続室', 'network-b':'ネットワーク室B', 'staging-b':'ラック準備室',
  'server-hall-d':'サーバーホールD', 'server-spares':'サーバー予備品室', 'bench-room':'試験作業室', 'packing-room':'梱包室',
  'distribution-gallery':'設備ギャラリー', 'ups-east':'UPS室', 'battery-east':'蓄電池室', 'electrical-store':'電気備品室',
  'maintenance-bench':'保守作業台', 'plant-office':'設備事務室', 'plant-briefing':'設備打合室', 'tool-room':'工具室',
  'mechanical-east':'機械設備室', 'cooling-room':'冷却設備室', 'pump-room':'ポンプ室', 'water-room':'水処理室',
  'mechanical-shop':'機械整備室', 'cooling-store':'冷却予備品室', 'plant-rest':'設備休憩室', 'changing-east':'更衣室',
  'chiller-north':'北側冷却機デッキ', 'roof-mechanical':'屋上機械設備', 'roof-stores':'屋上備品室', 'roof-work':'屋上作業室',
  'chiller-south':'南側冷却機デッキ', 'sky-terrace':'空のテラス', 'roof-muster':'屋上集合場所', 'roof-shelter':'雨宿り所',
  'isolation-east':'東免震ギャラリー', 'utility-east':'地下設備通路', 'archive-east':'記録保管室', 'heat-room':'熱回収室',
  'bath-men':'男湯', 'bath-women':'女湯', 'recovery-common':'共用休憩室', 'quiet-room':'静養室',
};

const descriptionJapanese: Record<string,string> = {
  vestibule:'手描きの地図が掲示板からずり落ちそうになっている。',
  'reception-east':'来訪者用の名札の横に、解きかけのクロスワードがある。',
  'security-staff':'誰かが天気予報にひげを描き足した。',
  'first-aid':'カウンターにやかんと清潔な包帯が用意されている。',
  canteen:'手書きの貼り紙に「最後の温かいご飯は必要な人へ」とある。',
  'kitchen-east':'料理人が、材料をいろいろ代えても作れるスープのレシピを残した。',
  'lockers-east':'ロッカーの鏡の裏に家族写真が挟まっている。',
  'washroom-east':'小さな非常灯がタイル張りの通路を照らしている。',
  'noc-east':'谷側の窓に向かって、静かな画面が並んでいる。',
  'foc-east':'紙の引き継ぎメモと小さな家族写真が机に並んでいる。',
  'open-office':'誰かが観葉植物のすべてに社員番号を付けた。',
  'private-office':'子どもの絵が、予定の消えた明日のカレンダーの横に留めてある。',
  'meeting-east':'会議の議題には疑問符とコーヒーの輪染みが残っている。',
  'training-east':'受講者たちが次の当直を励ますメモを残した。',
  'client-east':'来客が窓辺に折り鶴を置いていった。',
  'duty-east':'畳んだ毛布と頑固そうな目覚まし時計がある。',
  'ai-hall-a':'背の高いGPUラックが広い空間に静かに並んでいる。',
  'network-a':'暗いラックの中に接続表示灯が点々と並ぶ。',
  'cdu-a':'小さな画面に「水を待っています」と表示されている。',
  'prep-a':'床に印を付けた場所で、次の台車を待っている。',
  'ai-hall-b':'広いホールには、設備列を回り込む通路がある。',
  'repair-it':'誰かがねじを大きさごとに、揃いでないカップに分けている。',
  unpacking:'空箱に送り主たちの手書きのメッセージが残っている。',
  'it-store':'低い棚に、丁寧に名前を付けられた箱が並ぶ。',
  'server-hall-c':'青みがかったラックが広い天井の下に繰り返し並ぶ。',
  'mmr-east':'通信が戻ったら電話する人たちの名前がノートに書かれている。',
  'network-b':'静かなパネルで小さな表示灯が一つ点滅している。',
  'staging-b':'書きかけの梱包リストの横に台車が置かれている。',
  'server-hall-d':'ラックの列の先には、もう一つの通り道がある。',
  'server-spares':'ラベルに「予備部品。夢の予備ではない」とある。',
  'bench-room':'根気強い技術者が作業台の横にカップを残した。',
  'packing-room':'折り畳まれた段ボールのキツネが荷台を見守っている。',
  'distribution-gallery':'長い通路が架空の設備区画をつないでいる。',
  'ups-east':'訓練用の画面で短時間の予備電力の大きさを比べられる。',
  'battery-east':'等間隔の非常灯の下で、静かなキャビネットが並ぶ。',
  'electrical-store':'手袋の棚に、休憩を忘れないようにというメモがある。',
  'maintenance-bench':'持ち主を待つ、修理途中の台車がある。',
  'plant-office':'机に海辺への修学旅行のマグカップがある。',
  'plant-briefing':'架空の状態表示板には、質問を書ける余白がたっぷりある。',
  'tool-room':'マーカー専用の小さな引き出しに名札が付いている。',
  'mechanical-east':'ゲーム用に簡略化された配管が天井を横切っている。',
  'cooling-room':'小さな架空の表示灯で設備と壁を見分けられる。',
  'pump-room':'丸みのある大きなケーシングで設備の形が分かる。',
  'water-room':'クリップボードに漫画の魚が貼り付けられている。',
  'mechanical-shop':'工具箱がお茶を置く仮のテーブルになっている。',
  'cooling-store':'箱に「使いやすいレンチを戻すこと」とメモがある。',
  'plant-rest':'温かい灯りの下で、どちらが勝っているか分からないチェスが続いている。',
  'changing-east':'フックの列の下に長靴が一足置いてある。',
  'chiller-north':'ファンの格子が夕空の下で規則的な模様を作っている。',
  'roof-mechanical':'短い保守通路が設備デッキを横切っている。',
  'roof-stores':'屋根付きの箱に予備の雨合羽が濡れずに入っている。',
  'roof-work':'小さな作業台から山の天気が見える。',
  'chiller-south':'二つ目のデッキは広い歩行通路で区切られている。',
  'sky-terrace':'柔らかな光の中、畑が思ったより近くに見える。',
  'roof-muster':'階段から見える床にゲーム用の集合印が描かれている。',
  'roof-shelter':'雨宿り所の壁に傘が二本立てかけてある。',
  'isolation-east':'大きな架空の免震支承が静かな通路を支えている。',
  'utility-east':'通路を歩くと、建物の別の大きさを感じられる。',
  'archive-east':'二枚の丁寧な紙の間に写真が挟まっている。',
  'heat-room':'簡単なゲーム画面に浴場へ分ける熱が示されている。',
  'bath-men':'湯気でタイル張りの部屋の輪郭が柔らかく見える。',
  'bath-women':'小さな灯りが脱衣所を温かく照らしている。',
  'recovery-common':'清潔なタオルと静かな景色が、ひと休みを迎えてくれる。',
  'quiet-room':'「休むのも仕事のうち」とメモが残されている。',
};

const residents: readonly { id: string; name: Bilingual; dialogue: Bilingual; later: Bilingual;
  discovery: Bilingual; note: Bilingual }[] = [
  {id:'mika',name:['Mika · reception host','ミカ・受付担当'],
    dialogue:['My son drew the evacuation arrows. He insists the dinosaur means “this way.”','息子が避難の矢印を描いたの。恐竜は「こっち」という意味だって。'],
    later:['The kitchen is sharing soup with the neighbors. The dinosaur approves.','台所では近所の人に汁物を分けている。恐竜も賛成みたい。'],
    discovery:['Visitor notebook','来訪者ノート'],note:['A guest signed in as “one tired parent and a very energetic umbrella.”','「疲れた親一人と、とても元気な傘」と来訪者欄に書いてある。']},
  {id:'alina',name:['Alina · operations lead','アリーナ・運用担当'],
    dialogue:['Every screen used to tell me the time. Now I ask the person sitting next to me.','前はどの画面も時刻を教えてくれた。今は隣の人に聞いている。'],
    later:['The shift notes have room for feelings now. We ran out of room for all the jokes.','引き継ぎノートに気持ちを書く欄ができた。冗談を書く場所は足りなくなった。'],
    discovery:['Shift handover','当直の引き継ぎ'],note:['Someone wrote “check on people first” above the unfinished checklist.','未完了のチェックリストの上に「まず人の様子を見よう」とある。']},
  {id:'haru',name:['Haru · rack technician','ハル・ラック技術者'],
    dialogue:['The hall is large enough for an echo. Apparently the echo also wants a coffee.','ホールはこだまが返るほど広い。どうやらこだまもコーヒーがほしいらしい。'],
    later:['We saved the delivery cards. One driver marked a whole village with a drawing of a plum tree.','配達カードを残しておいた。運転手は梅の木の絵で村を示していたよ。'],
    discovery:['Packing slip','梱包票'],note:['A careful hand added “ask before moving the cart” below the inventory.','在庫欄の下に丁寧な字で「台車を動かす前に声をかけて」とある。']},
  {id:'nadia',name:['Nadia · network operator','ナディア・ネットワーク担当'],
    dialogue:['A cable carries a message. It cannot tell you whether anyone wants the message sent.','ケーブルは伝言を運ぶ。でも、その人が送りたいかどうかまでは教えてくれない。'],
    later:['The paper phone list has one correction: ask people how they prefer to be reached.','紙の連絡先には一つ訂正がある。連絡方法は本人に聞くこと。'],
    discovery:['Contact card','連絡カード'],note:['The back says “call after dinner, unless it is about the dog.”','裏には「夕食後に電話。犬のことなら別」と書いてある。']},
  {id:'daisuke',name:['Daisuke · plant technician','ダイスケ・設備技術者'],
    dialogue:['Someone labeled the good pen “essential equipment.” I am inclined to agree.','書きやすいペンに「重要設備」と書いてある。異論はないよ。'],
    later:['We keep the status board simple so everyone in the room can ask questions.','誰でも質問できるよう、状態表示は簡単にしている。'],
    discovery:['Toolbox note','工具箱のメモ'],note:['“Borrow the wrench, return the joke.” The wrench is here.','「レンチを借りたら冗談を返すこと」。レンチは戻っている。']},
  {id:'samira',name:['Samira · mechanical engineer','サミラ・機械技術者'],
    dialogue:['Water remembers the shape of a cup. My grandmother said that while washing dishes.','水は器の形を覚える。祖母は皿を洗いながらそう言っていた。'],
    later:['The break room chess match has paused. Both players claim they are winning.','休憩室のチェスは中断中。二人とも自分が勝っていると言っている。'],
    discovery:['Workshop sketch','作業室のスケッチ'],note:['A quick drawing shows a cup of tea beside a very determined wrench.','湯飲みと、やる気に満ちたレンチの簡単な絵がある。']},
  {id:'tetsu',name:['Tetsu · roof caretaker','テツ・屋上担当'],
    dialogue:['On a clear morning I can see my mother’s fields. She still says I work inside a refrigerator.','晴れた朝は母の畑が見える。母はいまだに、私が冷蔵庫の中で働いていると言う。'],
    later:['I left a dry umbrella by the shelter. Please bring it back before the next rain.','避難所に乾いた傘を置いておいた。次の雨までに戻してね。'],
    discovery:['Weather note','天気メモ'],note:['“Clouds over the ridge; call home when the line comes back.”','「尾根に雲。回線が戻ったら家に電話する」']},
  {id:'aiko',name:['Aiko · recovery host','アイコ・休憩室担当'],
    dialogue:['The towels are for everyone. The kettle takes a little longer than the sign promises.','タオルはみんなのもの。やかんは表示より少し時間がかかるけどね。'],
    later:['A guest left a folded paper boat. We decided the bath needed a captain.','お客さんが紙の舟を残した。お風呂には船長が必要だものね。'],
    discovery:['Paper boat','紙の舟'],note:['Someone wrote “captain” on the side in tiny letters.','側面に小さな字で「船長」と書いてある。']},
];

const colors: Record<CampusRoomKind, string> = {
  entrance:'#a18891',office:'#71879a',meeting:'#9c8b86',training:'#9b8f83',client:'#a39493',security:'#748087',
  lounge:'#bb9681',duty:'#b49b8a',cafeteria:'#bc9982',kitchen:'#a4a699',locker:'#8d9995',toilet:'#a1aaa5',clinic:'#a4b8a9',
  'hall-ai':'#516889','hall-server':'#586b86',network:'#5d7583',mmr:'#697a8b',staging:'#988880',repair:'#9a8b81',storage:'#8c8380',unpacking:'#a58d7b',
  electrical:'#808983',ups:'#858d82',battery:'#8a8d84',mechanical:'#748c8c',cdu:'#728f91',pump:'#718c8d',water:'#80a09a',workshop:'#998d7d',roof:'#859599',isolation:'#77798b',utility:'#747d86',archive:'#867d83',heat:'#a88c83',bath:'#9db6a9',
};
const safeKinds = new Set<CampusRoomKind>(['lounge','duty','clinic','bath','cafeteria']);
function roomFurniture(kind: CampusRoomKind, x: number, z: number, w: number, north: boolean): CampusFurnishing[] {
  const base = north ? z + 1.5 : z + 8.3;
  const prop = (px:number,pz:number,pw:number,pd:number,k:string,color:string) => ({x:px,z:pz,w:pw,d:pd,kind:k,color});
  if (kind === 'hall-ai' || kind === 'hall-server') {
    const rack = kind === 'hall-ai' ? 'gpu' : 'server';
    return [3,7,11,15,19].flatMap(dx => [0,3.3].map(dz => prop(x+dx,base+dz,1.05,1.55,rack,colors[kind])));
  }
  if (['network','mmr'].includes(kind)) return [prop(x+1.4,base,1.4,3,'network',colors[kind]),prop(x+4.2,base,1.4,3,'rack',colors[kind])];
  if (['electrical','ups','battery','mechanical','cdu','pump','water','roof','heat'].includes(kind))
    return [prop(x+1.2,base,1.7,2,kind==='ups'?'ups':kind==='electrical'?'power':'cooling',colors[kind]),prop(x+w-3.0,base,1.7,2,'cooling',colors[kind])];
  if (kind==='isolation') return [prop(x+2,base,1.2,1.2,'column',colors[kind]),prop(x+w-3,base,1.2,1.2,'column',colors[kind])];
  if (kind==='bath') return [prop(x+1,base,Math.min(w-2,5),2,'bath',colors[kind])];
  if (['storage','staging','unpacking','repair','workshop','utility','archive'].includes(kind))
    return [prop(x+1,base,2,1.5,kind==='repair'?'desk':'crate',colors[kind]),prop(x+w-3,base,1.5,1.5,'cart',colors[kind])];
  if (kind==='locker' || kind==='toilet') return [prop(x+1,base,Math.min(w-2,5),1.1,'cabinet',colors[kind])];
  if (kind==='lounge' || kind==='duty') return [prop(x+1,base,3,1.3,'sofa',colors[kind]),prop(x+w-3,base,1,1,'plant',colors[kind])];
  if (kind==='cafeteria' || kind==='kitchen') return [prop(x+1,base,3,1.4,'table',colors[kind]),prop(x+w-3,base,1.6,1.2,kind==='kitchen'?'kitchen':'vending',colors[kind])];
  return [prop(x+1,base,Math.min(3,w-2),1.4,'desk',colors[kind]),prop(x+w-2,base,0.8,0.8,'plant',colors[kind])];
}

const width = 48, depth = 36, corridorNorth = 14, corridorSouth = 22;
export const expansionFloors: readonly CampusFloor[] = plans.map((draft,index) => {
  const origin = 2048 + index * 64;
  const walls: Rect[] = [
    {x:origin,z:0,w:width,d:.24}, {x:origin,z:depth-.24,w:width,d:.24},
    {x:origin,z:0,w:.24,d:depth}, {x:origin+width-.24,z:0,w:.24,d:depth},
  ];
  const rooms: CampusRoom[] = [], props: CampusFurnishing[] = [], doors: CampusDoor[] = [];
  const openings: CampusOpening[] = [];
  const buildRow = (drafts: readonly RoomDraft[], north: boolean, hall: boolean) => {
    const widths = hall ? [24,8,8,8] : [10,12,14,12];
    let offset = 0;
    drafts.forEach(([id,name,kind,description],roomIndex) => {
      const w = widths[roomIndex], x = origin+offset, z = north ? 0 : corridorSouth;
      const roomDepth = north ? corridorNorth : depth-corridorSouth;
      const doorX = x + w/2, doorway = 2.8, face = north ? corridorNorth : corridorSouth;
      const entryZ = north ? corridorNorth-1.5 : corridorSouth+1.5;
      rooms.push({id,name,nameJa:roomJapanese[id],kind,description,descriptionJa:descriptionJapanese[id],x,z,w,d:roomDepth,tag:`${index+1}${north?'N':'S'}${roomIndex+1}`,
        color:colors[kind],entry:[doorX,entryZ],safe:safeKinds.has(kind),floorId:draft.id});
      if (roomIndex>0) {
        // Three cross-connections create alternate routes through rooms on every floor.
        const connect = north ? roomIndex % 2 === 1 : roomIndex === 2;
        if (connect) {
          const start = north ? 8.2 : corridorSouth + 3.2;
          const gap = 2.8;
          walls.push({x:x-.12,z,w:.24,d:start-z},
            {x:x-.12,z:start+gap,w:.24,d:z+roomDepth-start-gap});
          openings.push({id:`${draft.id}-${drafts[roomIndex-1][0]}-${id}`,
            between:[drafts[roomIndex-1][0],id],x:x-.12,z:start,w:.24,d:gap});
        } else walls.push({x:x-.12,z,w:.24,d:roomDepth});
      }
      walls.push({x,z:face-.12,w:(w-doorway)/2,d:.24},
        {x:doorX+doorway/2,z:face-.12,w:(w-doorway)/2,d:.24});
      doors.push({id:`${draft.id}-${id}`,roomId:id,x:doorX-doorway/2,z:face-.15,w:doorway,d:.3,
        entry:{x:doorX,z:entryZ},width:doorway});
      props.push(...roomFurniture(kind,x,z,w,north));
      offset+=w;
    });
  };
  buildRow(draft.north,true,Boolean(draft.hallNorth));
  buildRow(draft.south,false,Boolean(draft.hallSouth));
  const portals: CampusPortal[]=[];
  const transfer = (target: number, side: 'west'|'east', type: CampusPortal['type']) => {
    const other = plans[target];
    if (!other) return;
    const targetOrigin = 2048+target*64;
    portals.push({id:`${draft.id}-to-${other.id}`,name:`${type==='stairs'?'Stairs':'Passage'} · ${other.name}`,
      nameJa:`${type==='stairs'?'階段':'連絡通路'} · ${floorJapanese[other.id]}`,
      point:{x:origin+(side==='west'?2:46),z:18},destination:other.id,
      arrival:{x:targetOrigin+(side==='west'?45:3),z:18},day:Math.max(draft.day,other.day),type});
  };
  if (index>0) transfer(index-1,'west',draft.building===plans[index-1].building?'stairs':'passage');
  if (index<plans.length-1) transfer(index+1,'east',draft.building===plans[index+1].building?'stairs':'passage');
  if (index===0) portals.unshift({id:'arrival-to-original',name:'Passage · Reception',nameJa:'連絡通路 · 受付',
    point:{x:origin+24,z:18},destination:'original',arrival:{x:27.5,z:11},day:1,type:'campus'});
  const corridor = [8,16,24,32,40];
  const residentData = residents[index];
  const resident: CampusResident = { id: residentData.id, point:{x:origin+16,z:18},
    name:residentData.name, dialogue:residentData.dialogue, later:residentData.later };
  const discovery: CampusDiscovery = { id:`${draft.id}-discovery`,point:{x:origin+32,z:18},
    name:residentData.discovery,text:residentData.note };
  return {...draft,nameJa:floorJapanese[draft.id],buildingNameJa:buildingJapanese[draft.building],
    x:origin,z:0,w:width,d:depth,rooms,walls,props,solids:[...walls,...props],doors,openings,portals,
    resident,discovery,safeRooms:rooms.filter(room=>room.safe),patrols:[[origin+8,18],[origin+24,18],[origin+40,18]] as const,
    lights:corridor.map(x=>({x:origin+x,z:18})),
    structuralGrid:{x:[0,8,16,24,32,40,48].map(x=>origin+x),z:[0,7,14,22,29,36]}};
});
export function expansionAt(x: number, z: number): CampusFloor | undefined {
  if (x<2048 || z<0 || z>depth) return;
  const floor=expansionFloors[Math.floor((x-2048)/64)];
  return floor && x<=floor.x+floor.w ? floor : undefined;
}
export function expansionRoomAt(x: number,z: number): CampusRoom | undefined {
  return expansionAt(x,z)?.rooms.find(room=>x>=room.x && x<=room.x+room.w && z>=room.z && z<=room.z+room.d);
}
