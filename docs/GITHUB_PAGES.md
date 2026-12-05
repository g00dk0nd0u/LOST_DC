# GitHub Pages公開ガイド

## 初回だけ行う設定

1. [Settings → Pages](https://github.com/g00dk0nd0u/LOST_DC/settings/pages) を開きます。
2. **Build and deployment** の **Source** を押し、`Deploy from a branch` から **GitHub Actions** に変更します。Branchの`None`を選ぶ必要はありません。
3. 画面に表示されるJekyllやStatic HTMLのテンプレートは選ばず、そのままで構いません。このプロジェクト専用のワークフローを用意しています。
4. [PR #1](https://github.com/g00dk0nd0u/LOST_DC/pull/1) を開き、チェックが成功したら **Merge pull request → Confirm merge** を押します。これでゲーム本体・README・公開ワークフローがmainに入ります。
5. [Actions](https://github.com/g00dk0nd0u/LOST_DC/actions) を開き、**Deploy to GitHub Pages** の実行が緑色になるまで待ちます。テストを含むため数分かかります。
6. 公開先は **https://g00dk0nd0u.github.io/LOST_DC/** です。成功した実行の`deploy`欄やSettings → Pagesにもリンクが表示されます。

これ以降はmainに更新を反映するたびにテスト・ビルド・公開が自動実行されます。ソースファイルをPagesで直接公開せず、Viteが生成した`dist`だけをアップロードします。

## READMEがトップページに出ない場合

PRが未マージの間はREADMEも開発ブランチにあります。Code画面のブランチ選択を`main`から`dev/opening-chapter`に切り替えると読めます。初回PRのマージ後はmainのトップページに表示されます。

## 公開されない・404になる場合

- Settings → PagesのSourceが **GitHub Actions** になっているか確認します。
- PRがmainにマージされているか確認します。開発ブランチへのpushだけでは本番公開しません。
- Actionsの **Deploy to GitHub Pages** を開き、赤いステップのログを確認します。
- `Get Pages site failed`などPagesサイトの取得エラーなら、Source設定を確認してから再実行します。
- 設定前にワークフローが失敗した場合は、失敗した実行の **Re-run all jobs** を選びます。または **Deploy to GitHub Pages → Run workflow → Branch: main → Run workflow** で実行します。
- 環境の承認を求められた場合は、その実行の **Review deployments** から`github-pages`を承認します。通常は初期設定のままで動きます。
- URLの`LOST_DC`の大文字小文字と末尾の`/`を確認します。デプロイ直後は反映に少し時間がかかる場合があります。
- 画面が真っ白ならブラウザーを再読み込みします。Viteの相対アセットパスは`/LOST_DC/`配下でも動作するよう設定済みです。

## 遊ぶ人向け

インストールやGitHubアカウントは不要です。WebGL対応のSafari/Chromeなどで公開URLを開いてください。iPhoneは横向きを推奨します。ゲーム内の表示と会話は **EN / JP** で切り替えられます。セーブは使用中のブラウザー・サイトごとに保存され、別端末やプレビューサイトからは自動同期しません。PWAのインストール・初回読み込み前のオフラインプレイは未対応です。

## 開発者向けの確認

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:pages
```

`test:pages`は本番ビルドを`/LOST_DC/`配下だけで配信し、縦横画面でオープニング・Maraとの会話・アセットの読み込み・コンソールエラーの有無を検証します。Chromiumのパスは`CHROMIUM_PATH`で指定できます。
