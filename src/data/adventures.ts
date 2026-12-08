import type { Copy } from './region';
import type { CompanionId } from './companions';

export type AdventureChoice = { text: Copy; response: Copy; flag?: string; reward?: string };
export type AdventureScene = {
  id: string; room: string; day: number; requires?: string; requiresParty?: CompanionId; scene: Copy; companion: Copy;
  choices: readonly AdventureChoice[];
  puzzle?: { symbols: readonly Copy[]; solution: readonly number[] };
};
export const adventureScenes: readonly AdventureScene[] = [
  { id:'passengers-start',room:'store',day:3,
    scene:['Kei unfolds a wet receipt. “A shuttle left before the warning. Its passengers may be waiting at the station, but the address list contains private medical notes.” Kei looks at you.','ケイが濡れたレシートを広げる。「警報の前にシャトルが出た。乗客は駅で待っているかも。でも名簿には医療情報が書いてある」ケイがこちらを見る。'],
    companion:['Ren: “A list can help. A list can also follow a person home.”','レン「名簿は役に立つ。でも、名簿は家までついてくることもある」'],
    choices:[
      {text:['Copy only names and destinations.','名前と行き先だけを写す。'],response:['Kei covers the notes with a receipt. “We can ask the rest in person.”','ケイはレシートで医療メモを隠した。「残りは本人に聞こう」'],flag:'passengers-private'},
      {text:['Take the full list to the clinic.','名簿を診療所に届ける。'],response:['Kei folds the list inward. “Yui will know why it matters.”','ケイは名簿を内側に折った。「ユイなら大切に扱ってくれる」'],flag:'passengers-medical'},
      {text:['Ask passengers to identify themselves.','乗客本人に名乗ってもらう。'],response:['“Slow, but theirs to decide.” Kei points you toward the station.','「時間はかかるけど、本人が決められるね」ケイが駅を指さす。'],flag:'passengers-consent'},
    ]},
  { id:'passengers-board',room:'station',day:3,requires:'passengers-start',puzzle:{symbols:[['Cup','湯飲み'],['Sun','太陽'],['Rain','雨']],solution:[1,2,0]},
    scene:['Koji’s paper board shows three meeting marks: sun, rain, cup. The shuffled cards must match the board so the passengers can find their groups.','コウジの紙の案内板には、太陽、雨、湯飲みの三つの目印がある。乗客が仲間を見つけられるよう、ばらばらのカードを合わせよう。'],
    companion:['Eli: “Finally, a timetable I can fix without apologizing to a machine.”','エリ「やっと機械に謝らずに直せる時刻表だ」'],
    choices:[{text:['Hang the sorted cards.','並べたカードを掛ける。'],response:['Riku recognizes the cup and waves to two people by the door. “We can walk together.”','リクは湯飲みの印に気づき、入り口の二人に手を振った。「一緒に歩けるね」']}]},
  { id:'passengers-clinic',room:'clinic',day:3,requires:'passengers-board',
    scene:['Yui needs to send one volunteer first. A hill household needs medicine; a tired passenger needs a warm place. Both groups are listening.','ユイは最初に一人だけ案内役を出せる。山の家には薬が必要で、疲れた乗客には暖かい場所が必要だ。両方の人たちが聞いている。'],
    companion:['Mara: “Tell them your reasons. We can make the second trip together.”','マラ「理由を伝えよう。二往復目はみんなで行ける」'],
    choices:[
      {text:['Send medicine up the hill first.','先に山へ薬を届ける。'],response:['Yui hands the runner a paper map. Riku offers to stay with the passengers.','ユイは配達係に紙の地図を渡す。リクは乗客のそばに残ると申し出た。'],flag:'valley-clinic-route'},
      {text:['Take the passengers to the inn first.','先に乗客を宿へ案内する。'],response:['Riku helps the slowest traveler stand. Yui promises the medicine will leave on the next trip.','リクが一番ゆっくり歩く人の手を取る。ユイは次の便で薬を届けると約束する。'],flag:'valley-convoy-route'},
    ]},
  { id:'ren-start',room:'station',day:4,requires:'passengers-board',requiresParty:'ren',
    scene:['Ren finds an unsent postcard addressed to his sister. “I drafted a hundred messages. None sounded like me. Koji says the inn can carry one.”','レンが妹に宛てた出していない絵はがきを見つけた。「百通も下書きした。どれも自分の言葉じゃなかった。コウジは宿から届けられるって」'],
    companion:['Ren: “If it reaches her late, she’ll pretend to be mad for exactly three minutes.”','レン「遅れて届いたら、三分だけ怒ったふりをするんだ」'],
    choices:[
      {text:['Offer to carry the postcard together.','一緒に絵はがきを届けよう。'],response:['Ren draws a tiny kettle in the corner and hands it to you.','レンは隅に小さなやかんを描いて、あなたに渡した。']},
      {text:['Give Ren time to write his own words.','レンが自分の言葉を書く時間を待つ。'],response:['He crosses out the perfect sentence and writes, “I miss your terrible coffee.”','レンは完璧な文章を消して、「まずいコーヒーが恋しい」と書いた。']},
    ]},
  { id:'ren-finish',room:'inn',day:4,requires:'ren-start',
    scene:['Fumi knows Ren’s sister from the clinic. She promises to pass on the postcard when the walking group leaves.','フミは診療所でレンの妹を知っている。徒歩の一行が出るとき、絵はがきを渡すと約束した。'],
    companion:['Ren: “She’ll know the kettle means I’m all right. It’s a very ugly kettle.”','レン「やかんを見たら僕が無事だって分かる。とても不格好なやかんだから」'],
    choices:[{text:['Leave the postcard with Fumi.','フミに絵はがきを預ける。'],response:['Fumi tucks it into her guest book. “We’ll keep a place for both of you.”','フミは絵はがきを宿帳に挟んだ。「二人の席を取っておくね」'],flag:'valley-ren-postcard'}]},
  { id:'machine-start',room:'factory',day:4,
    scene:['Aki’s pattern machine prints the same leaf whenever the lights flicker. An operator wants to scrap it; the apprentice asks for one more look.','アキの模様の機械は、灯りが揺れるたびに同じ葉を印刷する。作業員は廃棄したいと言い、見習いはもう一度見せてほしいと言う。'],
    companion:['Iman: “Let’s write down what we see before we decide what it means.”','イマン「何を意味するか決める前に、見えたことを書いておこう」'],
    choices:[{text:['Keep a sample and ask the east crew.','見本を残し、東の作業員に聞く。'],response:['The apprentice labels the sample with the time, not a diagnosis.','見習いは原因ではなく時刻を見本に書いた。']}]},
  { id:'machine-check',room:'workshop',day:4,requires:'machine-start',puzzle:{symbols:[['Square','四角'],['Circle','丸'],['Wave','波']],solution:[2,0,1]},
    scene:['Tomo has three fictional signal cards: wave, square, circle. The marks on Aki’s print line up in that order. Arrange the cards to compare the records.','トモは波、四角、丸の三枚の仮想信号カードを持っている。アキの印刷の印はその順に並んでいる。カードを合わせて記録を比べよう。'],
    companion:['Ren: “If the pattern is a message, it picked an inconvenient font.”','レン「これが伝言なら、ずいぶん読みにくいフォントだ」'],
    choices:[{text:['Compare the two records.','二つの記録を比べる。'],response:['The cards match a harmless test pattern from before the outage. A second mark remains unexplained.','カードは停電前の無害な試験模様と一致した。もう一つの印は、まだ分からない。']}]},
  { id:'machine-decide',room:'factory',day:4,requires:'machine-check',
    scene:['The operator wants the machine quiet. The apprentice wants the unexplained mark preserved. Aki puts both samples on the table.','作業員は機械を止めたい。見習いは分からない印を残したい。アキは二枚の見本を机に置いた。'],
    companion:['Iman: “A careful shutdown and a good record can be on the same side.”','イマン「慎重に止めることと、記録を残すことは両立できる」'],
    choices:[
      {text:['Keep the record with both accounts.','二人の証言と一緒に記録を残す。'],response:['Aki signs the envelope. The operator signs too, after adding “cause unknown.”','アキが封筒に署名する。作業員も「原因不明」と書き足して署名した。'],flag:'valley-record'},
      {text:['Give the sample to the apprentice.','見本を見習いに預ける。'],response:['The apprentice slips it into a lunch tin. “I’ll bring it back when we have more light.”','見習いは弁当箱に見本を入れる。「もっと明るくなったら持って戻る」'],flag:'valley-apprentice'},
    ]},
  { id:'neighbors-start',room:'house',day:3,
    scene:['Hana’s neighbor wants the neighborhood assistant back. Hana wants a paper notice board. They have stopped talking to each other across the fence.','ハナの隣人は地域の支援アシスタントを戻したい。ハナは紙の掲示板がいい。二人は垣根越しに話さなくなった。'],
    companion:['Eli: “My vote is for whatever reminds me whose turn it is to wash dishes.”','エリ「皿洗いが誰の番か思い出させてくれる方に一票」'],
    choices:[{text:['Ask both to meet at the diner.','二人に食堂で会おうと伝える。'],response:['Hana takes two cups. “We can disagree with something warm in our hands.”','ハナは湯飲みを二つ持つ。「温かいものを持ちながら意見が違ってもいいわ」']}]},
  { id:'neighbors-decision',room:'restaurant',day:3,requires:'neighbors-start',
    scene:['At the diner, the neighbor describes missed medicine reminders. Hana describes messages shared without permission. Mio brings soup before either can leave.','食堂で隣人は薬の通知がなくて困った話をし、ハナは許可なく伝言が共有された話をする。どちらかが帰る前に、ミオが汁物を持ってきた。'],
    companion:['Mara: “We can decide who sees a message, and still make sure it arrives.”','マラ「誰が伝言を見るかを決めながら、ちゃんと届けることもできる」'],
    choices:[
      {text:['Build a shared board with private envelopes.','個別の封筒を使う共同掲示板を作る。'],response:['They hang a board with two pockets. The first note says, “Dinner at six, if you like.”','二人はポケットが二つある掲示板を掛けた。最初のメモには「よければ六時に夕食」とある。'],flag:'valley-board'},
      {text:['Let each household choose how to receive notices.','各世帯に伝え方を選んでもらう。'],response:['Mio starts a list of preferences, leaving space to change one’s mind.','ミオは希望する伝え方の一覧を作る。気が変わったときのために余白を残して。'],flag:'valley-consent'},
    ]},
];
