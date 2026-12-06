export const companions = {
  iman: { name: ["Iman", "イマン"], remark: ["This is the short route, if you don’t count the cables.", "ケーブルを数えなければ、こっちが近道ね。"] },
  ren: { name: ["Ren", "レン"], remark: ["If I go quiet, I’m counting doors. Keep walking.", "静かになったら、ドアを数えてるだけ。先に行って。"] },
  eli: { name: ["Eli", "エリ"], remark: ["We’ll count the biscuits when we get back. Strictly scientific.", "戻ったらビスケットを数えよう。純粋に科学のためだ。"] },
  mara: { name: ["Mara", "マラ"], remark: ["I’m right behind you. My feet are the loud ones.", "すぐ後ろにいるよ。足音が大きいのが私。"] },
  jun: { name: ["Jun", "ジュン"], remark: ["I put the people who couldn’t walk at the top of the list. Is that okay?", "歩けない人を名簿の一番上にした。これでいい？"] },
  arai: { name: ["Arai", "アライ"], remark: ["The shopping bag stays. It has more pockets than your uniform.", "買い物袋は持っていくよ。あんたの制服よりポケットが多い。"] },
  mugi: { name: ["Mugi", "ムギ"], remark: ["Mugi sneezes, then looks embarrassed about it.", "ムギがくしゃみをして、気まずそうな顔をした。"] },
} as const;
export type CompanionId = keyof typeof companions;

export const validCompanion = (id: unknown): id is CompanionId =>
  typeof id === "string" && Object.hasOwn(companions, id);
