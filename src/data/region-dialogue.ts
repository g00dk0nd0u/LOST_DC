import type { Copy } from './region';

export const visitorDialogue: Record<'grandpa' | 'thief', { name: Copy; text: Copy }> = {
  grandpa: {
    name: ['Mr. Koga', '古賀さん'],
    text: ['The flashlight stays pointed at the pavement. ‘My hearing’s fine. I just wanted someone to answer.’', '懐中電灯は地面を向いたままだ。「耳は悪くない。返事が聞きたかっただけだ」'],
  },
  thief: {
    name: ['Cart Collector', '台車の男'],
    text: ['‘I wanted one trolley. Funny how quickly that sounded like a crime.’ He leaves the handle facing you.', '「台車が一台ほしかっただけだ。あっという間に犯罪みたいになったな」取っ手をこちらへ向けてくれた。'],
  },
};

export const rescueDialogue = {
  title: ['Valley relay', '谷の救助リレー'],
  lines: [
    ['Two households are still at the station. We can take them to the inn. Who do we call first?', '駅に二世帯残っている。宿へ案内できるよ。誰に先に声をかける？'],
    ['Koji hands you a lamp. Two tired neighbors stand up when they see your party. The road is passable on foot.', 'コウジがランプを手渡す。疲れた住民二人が、あなたたちを見て立ち上がる。道は徒歩なら通れる。'],
    ['Fumi has blankets and hot water. The strangers insist they can make their own tea, and then fall asleep before it’s brewed.', 'フミが毛布とお湯を用意した。二人は自分でお茶をいれると言い張り、いれる前に寝てしまった。'],
    ['Yui adds their names in pencil. ‘You don’t have to put it in the system. They’re here, and they’re warm.’', 'ユイは鉛筆で名前を書き足す。「システムに入れなくていい。ここにいて、暖かい。それで十分」'],
  ],
  choices: [
    { id: 'hill', text: ['Call the hill households', '山側の世帯に連絡する'], reward: 'Canned coffee' },
    { id: 'clinic', text: ['Call the clinic runners', '診療所の配達係に連絡する'], reward: 'Pocket first aid' },
  ],
  next: ['Keep the relay moving', '救助を引き継ぐ'],
  complete: ['Valley relay completed. The stranded neighbors found a warm room.', '谷の救助リレー完了。立ち往生した住民は暖かい部屋にたどり着いた。'],
} as const;

export const valleyEpilogue = {
  'valley-clinic-route': ['Yui’s handwritten route brings medicine to the hill households.', 'ユイの手書きの道案内で、山の家々に薬が届く。'],
  'valley-convoy-route': ['Riku’s passengers find seats beside the people they waited for.', 'リクの乗客たちは、一緒に待った人の隣に座る。'],
  'valley-record': ['Aki keeps both accounts beside the unexplained mark.', 'アキは分からない印の隣に、二人の証言を残す。'],
  'valley-ren-postcard': ['Ren’s sister finds the little kettle on his postcard.', 'レンの妹は絵はがきの小さなやかんを見つける。'],
} as const;

/** Optional regional experiences add context to existing campaign conversations. */
export const valleyReactions = [
  { day: 3, room: 'generator', flag: 'valley-clinic-route', text: ['Yui’s runner left a paper map here for the next medicine delivery. Iman folds it into the team’s notes.', 'ユイの配達係が、次の薬の配達用に紙の地図を置いていった。イマンはそれをチームの記録に挟む。'] },
  { day: 3, room: 'generator', flag: 'valley-convoy-route', text: ['Riku’s passengers have shared their walking route. Mara adds the slower crossings to the team’s notes.', 'リクの乗客たちが歩いた道を教えてくれた。マラは時間のかかる渡り道をチームの記録に書き加える。'] },
  { day: 4, room: 'client', flag: 'valley-board', text: ['Hana’s paper notice board is already carrying messages between households who disagree about the assistant.', 'ハナの紙の掲示板は、アシスタントについて意見の違う家々の間でも、すでに伝言を運んでいる。'] },
  { day: 4, room: 'client', flag: 'valley-consent', text: ['Mio’s list gives each household a choice about how its messages are delivered.', 'ミオの一覧には、各家庭が伝言の届け方を選べるように書かれている。'] },
  { day: 5, room: 'isolation', flag: 'valley-record', text: ['Iman checks Aki’s envelope once more. The unexplained mark is still there, beside two different accounts of the same event.', 'イマンはアキの封筒をもう一度確かめる。分からない印は、同じ出来事についての二つの異なる証言と並んで残っている。'] },
  { day: 6, room: 'archive', flag: 'valley-ren-postcard', text: ['Ren checks that the corner of his postcard is still tucked inside the guest book. Fumi has drawn a tiny kettle beside it.', 'レンは自分の絵はがきの端がまだ宿帳に挟まっているか確かめる。フミがその横に小さなやかんを描いている。'] },
] as const;
