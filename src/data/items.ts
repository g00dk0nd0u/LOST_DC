type Line = readonly [string, string];
export type ItemKind = "meal" | "drink" | "health" | "cell" | "treat" | "keepsake";
type Item = { name: Line; detail: Line; kind: ItemKind; icon: readonly string[] };
export const items = {
  "Handheld radio": {
    name: ["Handheld radio", "業務用無線機"], detail: ["The crew's radio. Not a placeable decoy.", "クルーの無線機。床に置く誘導用ラジオとは別。"],
    kind: "keepsake", icon: [".....4..","....4...",".444444.",".423334.",".422224.",".411224.",".444444."],
  },
  "Night-vision monocular": {
    name: ["Night-vision monocular", "単眼暗視装置"], detail: ["Switch it with VISION or N.", "VISIONボタンかNキーで切り替え。"],
    kind: "keepsake", icon: ["........","..4444..",".432234.","44333344","44111144",".433334.","..4444.."],
  },
  "Half a rice cracker": {
    name: ["Half a rice cracker", "半分のせんべい"], detail: ["A little something for Mugi.", "ムギにあげられる小さなおやつ。"],
    kind: "keepsake", icon: ["........","..444...",".43234..",".321124.",".332224.","..4444..","........"],
  },
  "Relay tile": {
    name: ["Relay tile", "中継タイル"], detail: ["Bring this to Iman in Auxiliary Power.", "補助電源室のイマンに持っていこう。"],
    kind: "keepsake", icon: ["..4444..",".431134.","43133334","43123234","43333334",".433334.","..4444.."],
  },
  "Plum jelly": {
    name: ["Plum jelly", "梅ゼリー"], detail: ["Restores 24 food and 12 stamina.", "食料を24、スタミナを12回復。"],
    kind: "meal", icon: ["..444...", ".44444..", ".12224..", ".13324..", ".12224..", "..4444.."],
  },
  "Canned coffee": {
    name: ["Canned coffee", "缶コーヒー"], detail: ["Reduces fatigue by 16 and restores 36 stamina.", "疲労を16減らし、スタミナを36回復。"],
    kind: "drink", icon: ["..444...", ".44444..", ".12224..", ".13324..", ".13324..", ".12224..", "..444..."],
  },
  "Pocket first aid": {
    name: ["Pocket first aid", "携帯救急セット"], detail: ["Restores up to 28 HP.", "体力を最大28回復。"],
    kind: "health", icon: ["..444...", "..4.4...", ".44444..", "4411344.", "4311144.", "4411344.", ".44444.."],
  },
  "Spare monocular cell": {
    name: ["Spare monocular cell", "暗視用の予備電池"], detail: ["Adds up to 45 points of night-vision charge.", "暗視の充電を最大45補う。"],
    kind: "cell", icon: ["...44...", "..4444..", "..4114..", "..4234..", "..4234..", "..4114..", "..4444.."],
  },
  "Mugi's biscuit": {
    name: ["Mugi's biscuit", "ムギのビスケット"], detail: ["Offer it to Mugi when he is nearby. He remembers who shares.", "そばにいるムギに渡す。おやつを分けてくれた人は覚えている。"],
    kind: "treat", icon: ["44...44.","444.444.","4111114.",".42324..","4111114.","444.444.","44...44."],
  },
  "Paper crane": {
    name: ["Paper crane", "折り鶴"], detail: ["Mara folds one for every uneventful overnight shift.", "マラは平穏な夜勤のたびに一羽折る。"],
    kind: "keepsake", icon: ["...44...","..433...","...434..","4443334.",".43334..","..434...","...4...."],
  },
  "Night duty note": {
    name: ["Night duty note", "当直メモ"], detail: ["‘Do not let the last person turn off the kettle.’", "「最後の人、やかんの電源は切らないで」"],
    kind: "keepsake", icon: [".4444...",".433344.",".413334.",".433114.",".411334.",".433334.",".444444."],
  },
  "Ethan's tape": {
    name: ["Ethan's tape", "イーサンのテープ"], detail: ["A handwritten label reads ‘Before the first word.’", "手書きのラベルに「最初の言葉の前」とある。"],
    kind: "keepsake", icon: [".444444.","44333344","43233234","43233234","44333344",".441144.",".444444."],
  },
  "Passenger keepsake": {
    name: ["Passenger keepsake", "乗客の忘れ物"], detail: ["A shuttle ticket and a pressed plum blossom.", "シャトルの切符と、押し花にした梅の花。"],
    kind: "keepsake", icon: ["4444444.","4332134.","4322234.","4332134.","4333334.","4.333.4.","4444444."],
  },
} as const satisfies Record<string, Item>;
export type ItemName = keyof typeof items;
export const knownItem = (name: string): name is ItemName => Object.hasOwn(items, name);

type Discovery = {
  id: string;
  room: string;
  point: readonly [number, number];
  label: Line;
  scene: Line;
  item: ItemName;
};
export const discoveries: readonly Discovery[] = [
  { id: "hall-c-cell", room: "hall-c", point: [36,42], label: ["Night crew supply", "夜勤の備品"], scene: ["A cell marked for the long walk home.", "帰り道に、と書かれた予備電池。"], item: "Spare monocular cell" },
  { id: "hall-d-log", room: "hall-d", point: [36,68], label: ["Last shift log", "最後の当直記録"], scene: ["Four hall checks, four signatures. Someone added a small muddy paw print.", "四つのホールに四人の署名。端に泥の肉球が一つ。"], item: "Night duty note" },
  { id: "crane", room: "reception", point: [2.8, 4.6], label: ["Reception desk", "受付の机"], scene: ["A paper crane is propping up an invoice. Mara wrote ‘unofficial structural reinforcement’ on its wing.", "請求書の下に折り鶴が挟まっている。羽にマラの字で「非公式の補強材」とある。"], item: "Paper crane" },
  { id: "vending", room: "lounge", point: [2.65, 14.2], label: ["Vending machine", "自動販売機"], scene: ["The motor is off. The return slot has one can and a note from Eli: ‘It finally paid rent.’", "モーターは止まっている。取り出し口に缶が一本とエリのメモ。「やっと家賃を払ったな」"], item: "Canned coffee" },
  { id: "sofa", room: "lounge", point: [4.5, 18], label: ["Lounge cushion", "休憩室のクッション"], scene: ["A plum jelly was hiding behind the cushion. It has a date on it. Mercifully, a future date.", "クッションの裏に梅ゼリーが隠れていた。日付が書いてある。ありがたいことに、まだ先の日付だ。"], item: "Plum jelly" },
  { id: "duty", room: "gatehouse", point: [-20.5, 6.25], label: ["Night duty desk", "当直室の机"], scene: ["Two shifts argued about the last kettle of hot water. The minutes attribute all three objections to Mugi.", "最後の湯をめぐって二つの当直がもめていた。議事録では、異議三件のすべてがムギの発言になっている。"], item: "Night duty note" },
  { id: "aid", room: "workshop", point: [71, 13], label: ["First-aid cabinet", "救急棚"], scene: ["Iman replaced the missing bandages. She put the scissors back upside down so the next person would notice.", "イマンが包帯を補充した。次の人が気づくように、はさみを逆向きに戻してある。"], item: "Pocket first aid" },
  { id: "cell", room: "battery", point: [68.8, 4.7], label: ["Portable test kit", "携帯試験器"], scene: ["A spare cell fits the monocular. Someone has marked it ‘FINALLY, THE RIGHT SIZE.’", "暗視装置に合う予備電池だ。「やっとサイズが合った」と書いてある。"], item: "Spare monocular cell" },
  { id: "shuttle", room: "roadside", point: [-34.9, 10.8], label: ["Stranded shuttle", "止まったシャトル"], scene: ["On the empty seat lies a ticket folded around a plum blossom. Someone saved the date of an ordinary ride home.", "空いた座席に、梅の花を折り込んだ切符があった。いつもの帰り道の日付を、誰かが取っておいた。"], item: "Passenger keepsake" },
  { id: "biscuit", room: "carport", point: [-19, 15.55], label: ["Mugi’s tin", "ムギのおやつ缶"], scene: ["The instructions on the lid say ‘One biscuit per emergency.’ Mugi has a generous definition of emergency.", "ふたに「緊急時は一枚」とある。ムギの緊急事態の定義はかなり広い。"], item: "Mugi's biscuit" },
  { id: "bath", room: "bath-common", point: [165.1, 13.3], label: ["Bathhouse basket", "湯上がりのかご"], scene: ["There are clean towels and a jelly marked ‘for anyone who had to explain the outage twice.’", "きれいなタオルと、「停電を二回説明した人へ」と書かれたゼリーがある。"], item: "Plum jelly" },
  { id: "tape", room: "bench", point: [193.5, 5.6], label: ["Handwritten tape", "手書きラベルのテープ"], scene: ["The tape plays two breaths, a chair scraping and then a long silence. Ethan recorded the waiting, too.", "息を二度つく音、椅子を引く音、それから長い沈黙。イーサンは待っている時間まで録音していた。"], item: "Ethan's tape" },
];
