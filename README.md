# LOST_DC
### Seven Days in Kyushu

**[GitHub Pagesでプレイする](https://g00dk0nd0u.github.io/LOST_DC/)** — 初回公開は下記の設定とPRのマージ後に有効になります。

停電で外界から孤立した九州の架空のデータセンターを探索する、スマートフォン向けの短編RPGです。現在遊べるのは第1章の体験版（目安5〜12分）です。ゲーム内のUIと会話は英語です。

## 日本語の遊び方

1. 公開URLを開き、**Begin the last shift** を押して開始します。iPhoneは横向きがおすすめですが、縦向きでも遊べます。
2. 左のスティックをドラッグ、または床をタップして移動します。**Map**で部屋を選ぶと、通れる経路を自動で歩きます。
3. 人の近くで右下の **TALK** を押すと会話できます。まずReception（受付）のMaraに話しかけてください。
4. **NIGHT VISION** は暗視です。使用中はバッテリーが減ります。**HOLD TO RUN** を押しながら移動すると走れます。
5. Mara → Auxiliary PowerのIman → Mara → Staff LoungeのEli、と進むと章の区切りまで遊べます。NOCのRenとの会話は任意です。
6. 自動セーブに対応しています。手動保存は右上の一時停止メニューから行えます。セーブは同じブラウザー内に保存されます。プレビューとGitHub Pagesは別サイトなので、セーブデータは自動では移りません。

初回公開の手順は [GitHub Pages公開ガイド](docs/GITHUB_PAGES.md) にまとめています。

![縦画面のゲームプレイ](docs/gameplay-390x844.png)

## GitHub Pagesで公開する

1. **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に変更します。下のBranch欄ではなく、上のSource欄を操作してください。
2. [初期実装PR #1](https://github.com/g00dk0nd0u/LOST_DC/pull/1) のチェック成功を確認し、**Merge pull request → Confirm merge** でmainに反映します。READMEもこの時点でトップページに表示されます。
3. **Actions → Deploy to GitHub Pages** の成功を待ちます。成功すると `https://g00dk0nd0u.github.io/LOST_DC/` から遊べます。
4. 以後はmainへの更新時に、テストと公開が自動で実行されます。

公開前のURLは404になることがあります。エラー時の確認箇所と手動再実行の手順は公開ガイドを参照してください。

An original, mobile-first blackout RPG. A fictional AI data center in rural Kyushu loses its connection to the world. Four colleagues, a stranger in the corridor, and one very determined kettle stand between you and a long night.

## Play the opening chapter

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. All game assets are generated locally; play requires no account, backend, telemetry, or external asset service. A WebGL-capable browser is required. Landscape is recommended; portrait works too.

Drag the left stick or tap the floor to walk. The Map also provides collision-aware “walk here” routes. Use the large star button to talk, hold Run to sprint, and toggle night vision when you need it. Pinch/scroll to zoom. Keyboard: WASD/arrows, E, N, Shift, Escape.

### Chapter route

1. Read the opening and talk to **Mara in Reception**.
2. Cross the corridor carefully. The visitor can spot and pursue you. Night vision improves visibility but drains battery.
3. Find **Iman in Auxiliary Power**. Match the three fictional signals (II, I, III) to restore the emergency communications link.
4. Return to Mara. Choose how the dispatcher should account for the family at the gate.
5. Find **Eli in the Staff Lounge** and share soup. Recover HP and battery; reach the chapter checkpoint.
6. Reload to resume. Progress saves after story events, every ten active seconds, and when leaving the application. Save manually in Pause as well.

Ren in Network Operations has optional conversations, including a clue that should not be mistaken for proof of sabotage. Talk to every colleague; all four have portraits, three choices, and personal concerns.

## Implemented

- Six continuously connected original 3D axonometric rooms, retro pixel rendering, generated 24×32 character art, architectural props, collision, responsive camera and proximity wall cutaways.
- Analog touch stick, floor navigation, map routing, sprint, zoom, context interaction, night vision, compact journal/pack/field notes and pause controls.
- Opening scene, four named adult colleagues, branching external dialogue data, typewriter/skip/text speed, replayable conversation history, a consequence reflected in the ending.
- One hostile visitor: suspicion, alert, pursuit, search and patrol return, readable flashlight zone, abstract nonlethal HP loss.
- HP, stamina, night-vision battery, active time, initial 72-hour generator budget; one abstract restoration puzzle; soup recovery; saved chapter ending.
- Versioned, validated local storage, inactivity pause, reduced visual motion option, opt-in generated ambient hum.

This is an M0/M1 vertical slice, not the complete seven-day game. It takes roughly 5–12 minutes including optional dialogue; the eventual 2–4 hour target requires later chapters and playtesting. See [roadmap](docs/ROADMAP.md).

## Verify

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:pages # run after npm run build
```

Browser tests use `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` to another installed compatible Chromium executable. CI installs Playwright Chromium and passes its executable path. Tests capture all five requested viewports in `docs/gameplay-*.png`; Chromium screenshots are not iPhone hardware verification.

## Engineering notes

Game rules live in `src/game`; room/collision/prop data in `src/data/world.ts`; structured dialogue in `src/data/dialogue.ts`; original procedural art and Three.js rendering in `src/render`. DOM interface orchestration is in `src/main.ts`. [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md) explains the current tradeoffs and extension points.

All layouts and interactions are fictional gameplay abstractions. The game teaches general concepts, never real infrastructure operations. Contemporary GPU manufacturer specifications are intentionally absent until verified sources are available.

## Repository provenance

The publication target is `g00dk0nd0u/LOST_DC`. It was verified empty (no remote refs or HEAD) before publication. The initial local foundation is commit `3b0d134`; implementation is submitted from `dev/opening-chapter` against `main`.
