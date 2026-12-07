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
