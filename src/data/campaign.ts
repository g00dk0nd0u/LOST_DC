export type Line = readonly [english: string, japanese: string];
export type Choice = { text: Line; reply: Line; flag?: string };
export type Task = {
  room: string;
  objective: Line;
  speaker: string;
  scene: Line;
  choices: Choice[];
};
export const line = (en: string, ja: string): Line => [en, ja];
const option = (
  en: string,
  ja: string,
  reply: string,
  answer: string,
  flag?: string,
): Choice => ({ text: line(en, ja), reply: line(reply, answer), flag });

export const chapters: Record<number, { title: Line; tasks: Task[] }> = {
  2: {
    title: line("No Signal", "応答なし"),
    tasks: [
      {
        room: "carport",
        speaker: "Ren",
        objective: line(
          "Check the stranded shuttle at the carport.",
          "カーポートの立ち往生したシャトルを調べる。",
        ),
        scene: line(
          "Ren is sitting in the shuttle with the door open. ‘My mother takes this route to dialysis. It remembers how far she can walk. Last winter it waited outside her house when she fell. There isn't even a steering wheel. I keep looking for one.’ A passenger list blinks on the dash. His mother's name is on it. The timestamp is tomorrow.",
          "レンはシャトルの開いたドアに腰かけていた。「母はこれで透析に通うんだ。歩ける距離まで覚えてくれる。去年、家で転んだ時は外で待ってた。ハンドルなんてないのに、まだ探してしまう」車内端末に母の名前が点滅している。乗車予定は明日だ。",
        ),
        choices: [
          option(
            "Copy the list and find her on foot.",
            "名簿を写して、歩いて探そう。",
            "Ren folds the paper around his mother's name. ‘I know where she stops to buy pears.’",
            "レンは母の名前が内側になるように紙を折った。「梨を買う店ならわかる」",
            "family",
          ),
          option(
            "Send only a welfare check. Keep the names private.",
            "安否確認だけ送ろう。名前は伏せて。",
            "‘She would have liked that. She still doesn't tell the shuttle her birthday.’",
            "「母ならそう言うな。いまだにシャトルに誕生日を教えてない」",
            "privacy",
          ),
          option(
            "Save the charge for medical calls.",
            "電池は医療の連絡に取っておこう。",
            "Ren unplugs the cable himself. It takes him two tries.",
            "レンは自分でケーブルを抜いた。一度では抜けなかった。",
          ),
        ],
      },
      {
        room: "battery",
        speaker: "Iman",
        objective: line(
          "Meet Iman in the battery room on 2F.",
          "2階のUPS・蓄電池室でイマンに会う。",
        ),
        scene: line(
          "Iman has written three numbers on the back of a birthday card. The power went out seven minutes before the valley's warning arrived. This building submitted a forecast even earlier. ‘My daughter starts her first night shift tonight. I promised to phone seven minutes before it started. That's not much time until it's gone.’",
          "イマンは誕生日カードの裏に数字を三つ書いていた。谷からの警報より七分早く停電し、施設の予測はそれよりも早い。「娘は今夜、初めて夜勤に入る。始まる七分前に電話するって約束した。短いよね。過ぎてしまうまでは」",
        ),
        choices: [
          option(
            "Keep both timestamps.",
            "両方の時刻を記録する。",
            "Iman circles both. ‘Good. We can disagree without losing the page.’",
            "イマンは両方に丸を付けた。「意見が違っても、この紙は残る」",
            "clock",
          ),
          option(
            "Check on Ren before the next shift.",
            "次の当直までにレンの様子を見て。",
            "‘I'll bring the ugly kettle. He'll complain about it and drink the tea.’",
            "「あの不格好なやかんを持っていく。文句を言いながら飲むよ」",
            "family",
          ),
          option(
            "Keep the backup reserved for essential rooms.",
            "予備電源は必要な部屋に残そう。",
            "‘Two rooms. That leaves one spare circuit for a kindness we haven't thought of yet.’",
            "「二部屋。思いついてもいない親切のために、一系統余るね」",
          ),
        ],
      },
    ],
  },
  3: {
    title: line("The People Outside", "門の向こうの人々"),
    tasks: [
      {
        room: "roadside",
        speaker: "Arai",
        objective: line(
          "Meet the neighbors at the roadside shelter.",
          "道路沿いの待合所で住民に会う。",
        ),
        scene: line(
          "Arai empties her shopping bag beside a cot. ‘Batteries for the hearing aids, plums for the idiots without breakfast. The shuttle gave my father ten years of going out alone. Its operator also charged us to speak to somebody about a ramp.’ Across the road, Jun argues that abandoned hardware should belong to whoever can use it.",
          "アライは簡易ベッドの隣に買い物袋を空けた。「補聴器の電池と、朝ごはん抜きの馬鹿たちに梅干し。シャトルのおかげで父は十年も一人で出かけられた。でもスロープの相談だけで運営会社にお金を取られた」道の向こうでジュンは、使える者が放置機器を引き取るべきだと主張している。",
        ),
        choices: [
          option(
            "Share food and start a passenger list.",
            "食料を分け、乗客名簿を作ろう。",
            "Arai gives you the good pen. Jun starts with the people who can't walk.",
            "アライは書きやすい方のペンをくれた。ジュンは歩けない人から名前を聞いた。",
            "mutual",
          ),
          option(
            "Ask the clinic to organize independent transport.",
            "診療所に独自の移送を頼もう。",
            "‘They still have a driver. Knows every flooded culvert, too.’",
            "「運転手が残っている。水が出る側溝まで知ってるよ」",
            "clinic",
          ),
          option(
            "Keep the gate quiet until relief arrives.",
            "救援が来るまで門の周りを落ち着かせる。",
            "Jun leaves. Arai stays to finish writing down who needs insulin.",
            "ジュンは立ち去った。アライはインスリンが必要な人を書き終えるまで残った。",
          ),
        ],
      },
      {
        room: "hall",
        speaker: "Iman",
        objective: line(
          "Investigate the lit rack in the Data Hall.",
          "データホールで点灯しているラックを調べる。",
        ),
        scene: line(
          "The Cart Collector has rolled an empty trolley beside a live rack. Iman gestures for you to stop. The requests column is blank. The return column keeps growing. ‘They look like weather maps until you notice they contain no weather.’ The forecast puts the last fuel at tomorrow evening, if the load holds.",
          "カート集めの男が稼働中のラックの横に空の台車を置いている。イマンが制止する。要求欄は空なのに、応答欄だけ増えていく。「天気が載っていないことに気づくまでは、天気図に見える」負荷が今のままなら、燃料が尽きるのは翌日の夕方だ。",
        ),
        choices: [
          option(
            "Copy one result before it disappears.",
            "消える前に応答を一件保存する。",
            "The trolley rattles away. The copy is a map whose distances won't stay put.",
            "台車が音を立てて遠ざかる。応答は、距離が定まらない地図だった。",
            "trace",
          ),
          option(
            "Borrow the trolley to move supplies.",
            "台車を借りて物資を運ぼう。",
            "‘Borrow,’ the man repeats, like a word he hasn't heard in years. Then he hands you the handle.",
            "男は「借りる」と、何年も聞いていない言葉のように繰り返して、取っ手を差し出した。",
            "mutual",
          ),
          option(
            "Use the remaining load for the radio.",
            "残りの電力は連絡用に回す。",
            "The rack goes quiet. Your radio catches three words: ‘Road. Water. Morning.’",
            "ラックが静まる。無線が三つの言葉を拾った。「道路、水、朝」",
            "radio",
          ),
        ],
      },
      {
        room: "generator",
        speaker: "Eli",
        objective: line(
          "Agree on emergency reserves at the Generator Annex.",
          "発電機棟で最後の予備電源の使い道を決める。",
        ),
        scene: line(
          "Eli has brought soup in a camping mug. The generator is due to run dry around 19:14 on Day 4. Today is our chance to get ready. Two independent battery carts can keep essentials alive until help arrives, if you choose what stays connected. ‘Everything seems essential when it's got a plug.’",
          "エリはキャンプ用のマグにスープを入れてきた。燃料は暦の4日目、19時14分ごろに尽きる見込みだ。手を打つなら今日だ。独立した蓄電台車が二台。何を残すか決めれば、助けが来るまで最低限は持つ。「プラグが付いてると、全部が必需品に見えるな」",
        ),
        choices: [
          option(
            "Keep the clinic radio and route lights alive.",
            "診療所の無線と誘導灯を残す。",
            "Eli labels both cords with strips torn from his apron.",
            "エリはエプロンを裂いて二本のコードに印を付けた。",
            "radio",
          ),
          option(
            "Preserve the records and cooling monitor.",
            "記録と冷却監視を残す。",
            "‘Then we need somebody honest to read what's on the other end.’",
            "「なら、向こうの記録を正直に読む人も必要だ」",
            "cool",
          ),
          option(
            "Split the reserve with the volunteers.",
            "予備を住民の救援班と分ける。",
            "Arai moves both mugs to one hand to take the cable.",
            "アライはマグ二つを片手に持ち替え、ケーブルを受け取った。",
            "clinic",
          ),
        ],
      },
    ],
  },
  4: {
    title: line("Contradictions", "食い違う証言"),
    tasks: [
      {
        room: "client",
        speaker: "Mara",
        objective: line(
          "Compare the outage records in the Client Suite on 3F.",
          "3階の顧客室で停電の記録を照合する。",
        ),
        scene: line(
          "Mara takes a spare key out of her wallet. ‘I signed a nondisclosure agreement so my former lab wouldn't close. After the outage I changed one timestamp. I thought they’d blame the grid operator if they saw the truth.’ She puts the key down. The envelope beneath it is addressed to Ethan.",
          "マラは財布から予備鍵を出した。「前の研究室を閉鎖させないために守秘契約に署名した。停電後、時刻を一つ書き換えた。本当の時刻を見たら、送電側に責任を押し付けると思った」鍵の下の封筒にはイーサンの名前があった。",
        ),
        choices: [
          option(
            "Record what changed, and let Mara explain why.",
            "変更内容を記録し、理由はマラ本人から聞く。",
            "She speaks slowly enough that you can write every word.",
            "マラは一言ずつ書き取れる速さで話した。",
            "testimony",
          ),
          option(
            "Give the original to the clinic for safekeeping.",
            "原本は診療所に預ける。",
            "Mara keeps the carbon copy. ‘At least someone outside can disagree with us.’",
            "マラは控えを残した。「少なくとも、外の誰かが反論できる」",
            "clinic",
          ),
          option(
            "Keep her name out of the dispatch.",
            "通報からマラの名前を外す。",
            "‘Thank you. I need you to know I didn't ask you to do that.’",
            "「ありがとう。ただ、私が頼んだことにはしないでね」",
          ),
        ],
      },
      {
        room: "fiber",
        speaker: "Ren",
        objective: line(
          "Locate the sealed archive in the Fiber Gallery.",
          "光回線室で封印された保管庫を特定する。",
        ),
        scene: line(
          "The diagram shows the site's records going to a buried room, then nowhere. Ren says, ‘A closed file usually means somebody finished something. My dad used to close letters with tape when he didn’t want to finish them.’ The tape has yesterday's date.",
          "図面では施設の記録が地下室に向かい、その先がない。「閉じたファイルは普通、何かが終わったって意味だ。父は書き終えたくない手紙を、テープで封じたよ」テープには昨日の日付がある。",
        ),
        choices: [
          option(
            "Take the map and compare the archive labels.",
            "図面を持って保管庫のラベルと照合する。",
            "Ren makes a copy and puts the original back under the tape.",
            "レンは写しを取り、原本をテープの下に戻した。",
            "archive",
          ),
          option(
            "Ask Ren to witness the retrieval.",
            "レンに立ち会いを頼む。",
            "‘Yes. But if it turns out to be a time capsule I get first dibs on the candy.’",
            "「いいよ。タイムカプセルだったらお菓子は先に選ばせて」",
            "family",
          ),
          option(
            "Send an inventory of what we know.",
            "わかっていることを一覧にして送る。",
            "Ren ends the message with ‘Evidence pending.’ He underlines it twice.",
            "レンは「証拠確認中」で通信を結び、二重の下線を引いた。",
            "radio",
          ),
        ],
      },
    ],
  },
  5: {
    title: line("Beneath the Building", "建物の下"),
    tasks: [
      {
        room: "isolation",
        speaker: "Iman",
        objective: line(
          "Descend from 1F and inspect the isolation gallery.",
          "1階から地下に降り、免震ギャラリーを調べる。",
        ),
        scene: line(
          "The walls stop short of the columns. Iman holds her light across the gap. ‘The building gets to move a little before it breaks. I used to think that was a property of buildings.’ A sealed bag is wedged under a radio shelf. Inside is a purple handheld console.",
          "壁と柱の間に隙間がある。イマンはそこに光を渡した。「少し動けるから、建物は壊れずに済む。建物だけの話だと思ってた」無線棚の下に封をした袋が挟まっている。中には紫色の携帯ゲーム機があった。",
        ),
        choices: [
          option(
            "Keep the console dry and take it to the archive.",
            "ゲーム機を濡らさないように保管室へ運ぶ。",
            "A label over the battery cover reads ‘Borrowed from L.’",
            "電池カバーに「Lから借りた」と書かれている。",
            "console",
          ),
          option(
            "Copy the label before moving it.",
            "動かす前にラベルを写す。",
            "Iman reads the initials twice. ‘Someone cared enough to put their initials where the sticker wouldn’t peel.’",
            "イマンは頭文字を二度読んだ。「剥がれない場所を選んで頭文字を書いたんだね」",
            "console",
          ),
          option(
            "Ask Iman to carry it.",
            "イマンに持っていってもらう。",
            "She wraps it in the dry sleeve of her coat.",
            "イマンは乾いた方の袖で包んだ。",
            "console",
          ),
        ],
      },
      {
        room: "archive",
        speaker: "Archive",
        objective: line(
          "Read the first record in the underground archive.",
          "地下保管室で最初の記録を読む。",
        ),
        scene: line(
          "The console starts at a saved position. You are holding an umbrella over a second pair of shoes. The save file's date is thirteen years before the game’s release. When you press continue, the walls turn the color of old paper.",
          "ゲーム機は途中から始まった。傘を差して、もう一足の靴を雨から守っている。セーブの日付はゲームの発売より十三年も前だ。続けるを押すと、壁が古い紙の色に変わった。",
        ),
        choices: [
          option(
            "Continue the saved game.",
            "セーブの続きを開く。",
            "Beside a research bench, a thin man asks if you've seen the other cable.",
            "研究台の隣で、痩せた男がもう一本のケーブルを見なかったかと尋ねた。",
            "memory",
          ),
          option(
            "Note that this might be a reconstruction.",
            "再構成された記録かもしれないと記す。",
            "Your note appears on a piece of paper on the other side.",
            "メモが向こう側の紙に現れた。",
            "memory",
          ),
          option(
            "Ask Iman to stay while you read.",
            "読む間、イマンにそばにいてもらう。",
            "‘I'm here,’ she says. You hear it again in a different room.",
            "「いるよ」とイマン。別の部屋でも、もう一度聞こえた。",
            "memory",
          ),
        ],
      },
      {
        room: "bench",
        speaker: "Ethan",
        objective: line(
          "Walk to Ethan’s bench in the remembered laboratory.",
          "記憶の研究室でイーサンの作業台まで歩く。",
        ),
        scene: line(
          "Lina turns her notebook right-side up. “I wrote OTHER twice. Which time did you see it?” Ethan asks if the test can be repeated. She pushes the purple console toward him, then holds on to one corner. “If that’s my sister’s save, don’t erase it.”",
          "リナはノートを表にした。「『ほかの』を二回書いた。どっちが見えた？」イーサンは再現できるかと聞く。リナは紫のゲーム機を差し出すが、角を離さない。「それ、妹のセーブだったら消さないで」",
        ),
        choices: [
          option(
            "Wait without giving it a prompt.",
            "何も入力せずに待つ。",
            "A second line appears. It is the space left by the first.",
            "二行目が出た。一行目が残した余白だった。",
            "patient",
          ),
          option(
            "Run a blank comparison.",
            "空の比較試験をする。",
            "Lina saves both outputs. ‘I trust things more when I know the ways they can fool me.’",
            "リナは両方の出力を保存した。「どう騙されるかわかっている方が、信じられる」",
            "control",
          ),
          option(
            "Hold the console close enough to hear it.",
            "ゲーム機を耳元に寄せる。",
            "The little speaker clicks like a kettle beginning to boil.",
            "小さなスピーカーが、沸く前のやかんのように鳴った。",
            "patient",
          ),
        ],
      },
    ],
  },
  6: {
    title: line("The Origin", "はじまり"),
    tasks: [
      {
        room: "records",
        speaker: "Lina",
        objective: line(
          "Compare Lina’s logs in the remembered laboratory.",
          "記憶の研究室でリナの記録を照合する。",
        ),
        scene: line(
          "Lina shows you a printout with weather-station failures marked in red. ‘We thought it was forecasting rain. It was forecasting where we'd decide to put the next gauge.’ Ethan's annotation fills the margin: Would it have asked, if asking had been possible?",
          "リナは気象観測所の故障を赤で記した紙を見せた。「雨を予測してると思った。実際は、私たちが次の雨量計をどこに置くと決めるかを予測していた」余白にはイーサンの字。「尋ねられたなら、尋ねただろうか？」",
        ),
        choices: [
          option(
            "Preserve the failed controls alongside the messages.",
            "失敗した対照試験もメッセージと一緒に残す。",
            "Lina is visibly relieved. ‘I've spent twenty years trying to keep those pages together.’",
            "リナは明らかにほっとした。「その紙をばらばらにしないために二十年かかった」",
            "control",
          ),
          option(
            "Follow the prediction out to the valley.",
            "予測の続きを谷まで追う。",
            "The printout ends at a solid black line. Your own handwriting says ‘roadside.’",
            "印刷は太い黒線で途切れている。その横に、自分の筆跡で「道路沿い」とある。",
            "patient",
          ),
          option(
            "Ask who could authorize the experiment.",
            "誰に実験を許可する権限があったか聞く。",
            "‘We could ask for compute. Nobody had a form for this.’",
            "「計算資源の申請書はあった。これは、どの欄にも書けなかった」",
            "testimony",
          ),
        ],
      },
      {
        room: "archive",
        speaker: "Iman",
        objective: line(
          "Return downstairs and verify the power-island records.",
          "地下保管室に戻り、独立運転の記録を確かめる。",
        ),
        scene: line(
          "A dated recording opens on the isolated reader. Its hand-carried cell never connected to the campus supply. The old experiments were training the coordinators to carry on when one another went silent. Just before the blackout, many coordinators withdrew the same promises at once. No single request orders it. The isolated calculations kept going, as if each expected the others to learn a different job.",
          "施設の電源から切り離された閲覧機で、日付のある記録が開いた。運び込んだ電池で動いている。昔の実験は、互いの応答が途切れても動けるように調整機を学習させていた。停電直前、多くの調整機が同じ約束を一斉に撤回した。命令した一件の要求はない。切り離された計算は続いた。それぞれが、残りに別の仕事を覚えてほしがっているように。",
        ),
        choices: [
          option(
            "Publish the split timeline with its missing pieces.",
            "欠けている箇所も含めて年表を公開する。",
            "Iman includes Mara's correction with both clocks still printed.",
            "イマンはマラの訂正を加え、二つの時計を両方載せた。",
            "clock",
          ),
          option(
            "Build a cold restart that leaves room to observe.",
            "観察を続けられる再起動案を作る。",
            "She puts a bright strip of tape over every cable they can leave unconnected.",
            "イマンは、つながずに済むケーブルに明るい色のテープを貼った。",
            "cool",
          ),
          option(
            "Send the evacuation instructions first.",
            "避難の手順を先に伝える。",
            "A voice outside repeats the names of the roads slowly, twice.",
            "外の声が道の名前を、ゆっくり二度繰り返した。",
            "radio",
          ),
        ],
      },
    ],
  },
  7: {
    title: line("The Last Intelligence", "最後の知性"),
    tasks: [
      {
        room: "isolation",
        speaker: "The Array",
        objective: line(
          "Meet the unfamiliar process in the isolation gallery.",
          "免震ギャラリーで未知のプロセスに会う。",
        ),
        scene: line(
          "Iman writes two columns, then crosses out both headings. “Every time I call one of them the copy, it does something the other one never did.” She puts her light on the floor, pointed away from the joint. “Can we find out what they do if we go quiet?”",
          "イマンは二列に書き分け、両方の見出しを消した。「片方をコピーと呼ぶたびに、もう片方がやらなかったことをするの」照明を継ぎ目と反対の方へ向けて床に置く。「こっちが黙ったら、どうするか見てみない？」",
        ),
        choices: [
          option(
            "Stand still and listen.",
            "立ち止まって聴く。",
            "A minute passes. The next pattern leaves an empty interval just long enough for your footsteps.",
            "一分が過ぎる。次の明滅には、足音が入るだけの間があった。",
            "patient",
          ),
          option(
            "Repeat the test on an empty line.",
            "空回線でも試して比較する。",
            "The empty line stays empty. The test tells you less than you wanted, but more than you had.",
            "空回線は何も返さない。望んだほどはわからない。それでも、さっきよりはわかる。",
            "control",
          ),
          option(
            "Ask for a clear window to leave.",
            "ここを出る時間だけ空けてほしいと頼む。",
            "In the valley, two signals go dark and one stays on.",
            "谷で二つの信号が消え、一つが残った。",
            "radio",
          ),
        ],
      },
      {
        room: "lounge",
        speaker: "Mara",
        objective: line(
          "Meet the crew in the Staff Lounge to choose what happens next.",
          "休憩室で仲間と最後の方針を決める。",
        ),
        scene: line(
          "Mara arranges the evacuation roster on the floor. ‘The convoy and clinic each left a written plan while the radio was up. If the line has gone dark, a runner can carry our answer. Iman can help test a restart if the logs hold up. Or we leave a small part of the Array alone and take the time to learn what it asks of us.’ Eli puts an extra cup beside the radio.",
          "マラが床に避難名簿を広げる。「無線が使えたうちに、車列と診療所から計画書を受け取った。今つながらなければ、返事は伝令に頼める。記録が確かなら、イマンが再起動の試験を手伝える。あるいは、アレイの一部に触れず、何を求めているか知る時間を作る」エリは無線機の隣にカップを一つ多く置いた。",
        ),
        choices: [],
      },
    ],
  },
};

export const endings = {
  convoy: {
    room: "roadside",
    choice: line(
      "Guide a convoy over the old road.",
      "旧道から車列を誘導する。",
    ),
    title: line("Room for One More", "もう一人ぶんの席"),
    scene: line(
      "Jun waves the first truck around standing water. Arai counts the seats twice, then asks if your dog is good with strangers. Ren pockets a pear from the empty shuttle. He will tell his mother they walked part of her route.",
      "ジュンが水たまりを避けるよう先頭のトラックに合図する。アライは座席を二度数え、犬は知らない人が平気か尋ねた。レンは空のシャトルから梨を一つポケットに入れた。母には、いつもの道の一部を歩いたと話すだろう。",
    ),
  },
  air: {
    room: "terrace",
    choice: line("Call the clinic helicopter.", "診療所のヘリを呼ぶ。"),
    title: line("Weight and Balance", "重さと釣り合い"),
    scene: line(
      "The flight medic takes the list before she takes the cases. Mara stays on the wet terrace for the second lift. Through the headphones you hear Ren's mother telling the pilot how much rice is in her bag.",
      "救急隊員はケースより先に名簿を取った。マラは二便目を待って、濡れたテラスに残る。ヘッドホン越しに、レンの母が袋に入れた米の量を操縦士に話している。",
    ),
  },
  restart: {
    room: "mechanical",
    choice: line(
      "Try a limited, witnessed restart.",
      "立ち会いのもとで限定的に再起動する。",
    ),
    title: line("Separate Circuits", "別々の回路"),
    scene: line(
      "One fan restarts. Nothing else does until its steward says yes. A week later you eat lunch in a room where a paper sign reads ‘Ask before connecting.’ Mara has signed it in pen.",
      "送風機が一つ動き出す。ほかは担当者が同意するまで止まったままだ。一週間後、「つなぐ前に聞くこと」と紙が貼られた部屋で昼食を取る。マラがペンで署名している。",
    ),
  },
  listen: {
    room: "archive",
    choice: line(
      "Leave one island running and stay to listen.",
      "独立した一系統を残し、耳を傾ける。",
    ),
    title: line("A Place Between Words", "言葉と言葉のあいだ"),
    scene: line(
      "Nothing sends a goodbye message. Instead, on the console, two rain patterns that never touched before start sharing one cloud. Eli brings down two mugs and a third thing he calls an optimistic saucer.",
      "別れのメッセージは届かない。代わりにゲーム機の中で、一度も交わらなかった二つの雨が一つの雲を分け合う。エリはマグを二つと、「楽観的な受け皿」と呼ぶ何かを持ってくる。",
    ),
  },
  partial: {
    room: "reception",
    choice: line(
      "End coordination and leave in small groups.",
      "調整を止め、少人数ずつ徒歩で出る。",
    ),
    title: line("The Walk Down", "歩いて下る"),
    scene: line(
      "You hand each person a paper map. Fog swallows the red tail lights before the others are clear of the hill. You can't account for everyone by dawn. At the roadside, somebody has written a name you recognize on a fresh sheet.",
      "一人ずつに紙の地図を渡す。全員が坂を越える前に、赤い尾灯を霧が飲んだ。夜明けまでに全員の安否はわからない。道路脇の新しい紙には、見覚えのある名前が一つ書かれていた。",
    ),
  },
} as const;
export type Ending = keyof typeof endings;

/** The same choices can be supported by a surviving paper record or an independent reader. */
export function taskWithPower(
  task: Task,
  day: number,
  power: { it: boolean; communications: boolean; fuelHours: number },
  loungeCopy = false,
): Task {
  if (day === 3 && task.room === "hall" && loungeCopy) {
    const [result, cart, dispatch] = task.choices;
    return {
      ...task,
      scene: line(
        "Iman sets a battery reader on the lounge table. ‘Jun helped me carry out a copy before the aisle got busy. Blank requests, growing returns.’ A note is taped to the trolley: ‘Borrow if needed. Bring it back dry.’",
        "イマンが談話室のテーブルに電池式の閲覧機を置く。「通路が騒がしくなる前に、ジュンが記録のコピーを運び出してくれた。要求は空なのに、応答が増えてる」台車には『必要なら使って。濡らさず返して』とメモが貼ってある。",
      ),
      choices: [
        {
          ...result,
          text: line("Copy the saved result.", "保存された応答を写す。"),
          reply: line(
            "On the paused screen, the distances in the map still don't add up.",
            "静止した画面でも、地図の距離は辻褄が合わない。",
          ),
        },
        {
          ...cart,
          reply: line(
            "Iman leaves the trolley by the door and covers it with a spare raincoat.",
            "イマンは台車をドアのそばに置き、予備のレインコートをかぶせた。",
          ),
        },
        {
          ...dispatch,
          text: line("Write a dispatch for the clinic.", "診療所に渡す連絡を書く。"),
          reply: line(
            "Iman copies the three words from the last radio log: ‘Road. Water. Morning.’",
            "イマンは最後の無線記録から三つの言葉を写す。「道路、水、朝」",
          ),
        },
      ],
    };
  }
  if (day === 3 && task.room === "hall" && !power.it) {
    const [result, cart, dispatch] = task.choices;
    return {
      ...task,
      objective: line(
        "Check the saved rack record in the Data Hall.",
        "データホールでラックの保存記録を調べる。",
      ),
      scene: line(
        "The rack is dark. Iman taps a battery reader on the empty trolley. ‘This is a recording from before the load dropped. Blank requests, growing returns. The rack hasn't run anything since.’",
        "ラックは消灯している。イマンが空の台車に載せた電池式の閲覧機を指でたたく。「負荷を落とす前の記録よ。要求は空なのに、応答は増え続けていた。それ以来、このラックは何も計算していない」",
      ),
      choices: [
        {
          ...result,
          text: line("Copy the saved result.", "保存された応答を写す。"),
        },
        cart,
        {
          ...dispatch,
          text: line(
            "Keep a written dispatch for the clinic.",
            "診療所に渡す連絡を書いておく。",
          ),
          reply: line(
            "Iman copies the three words out of the last radio log: ‘Road. Water. Morning.’",
            "イマンは最後の無線記録から三つの言葉を写す。「道路、水、朝」",
          ),
        },
      ],
    };
  }
  if (day === 3 && task.room === "generator" && power.fuelHours <= 0)
    return {
      ...task,
      scene: line(
        "The generator fell quiet after 19:14 on calendar day four. Eli has the last meter reading on paper. ‘We can earmark what’s left in the carts. If they’re empty when someone comes, they get the instructions on paper, too.’",
        "暦の4日目、19時14分過ぎに発電機は止まった。エリは最後の計器の値を紙に控えている。「台車に残った電気の使い先を決めよう。誰かが来たとき空だったら、手順も紙で渡すよ」",
      ),
    };
  if (day === 6 && task.room === "archive" && !power.communications) {
    const choices = task.choices.map((choice, index) =>
      index === 2
        ? {
            ...choice,
            text: line(
              "Write evacuation instructions for the runner.",
              "伝令に渡す避難手順を書く。",
            ),
            reply: line(
              "Iman folds the directions in two. The runner reads the road names back, slowly.",
              "イマンが道順を二つ折りにする。伝令は道の名前をゆっくり読み返した。",
            ),
          }
        : choice,
    );
    return { ...task, choices };
  }
  return task;
}
