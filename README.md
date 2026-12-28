# 模擬国連COP総括Webサイト

高校生向け模擬国連（議題：1.5℃目標とオーバーシュートへの対応）の総括サイトです。
13か国の立場・基本データ・解説動画・議題の基礎・対立軸と派閥をまとめています。

- 中身の元：ガイド「模擬国連COP 担当国選びガイド：1.5℃目標とオーバーシュート」（2026年11月9日時点）。数値と文章はガイドのまま写しています。
- ガイドの後に調べたこと（COP31の結果、最新の科学の数字など）には **「追加情報」** の印を付け、文ごとに年と出典を添えています。

## 手元で見る（ダブルクリック）

`index.html` をダブルクリックすれば、そのままブラウザで開けます（Chrome / Edge）。動画もその場で再生できます。
動画は最初のコマと再生マークが表示されるので、画像を押すと再生が始まります。

## フォルダ構成

```
mun_site/
├─ index.html        トップ（結論・全体の動画・13か国の早見表・4分類で見る13か国）
├─ basics.html       議題の基礎（配布資料の解説〜気象・気候科学を武器にする、COP31で起きたこと、最新の科学の数字）
├─ data.html         データ比較（排出量ランキング・削減と除去の方法一覧。並べ替えできる表あり）
├─ conflicts.html    対立軸と派閥
├─ country.html      13か国（country.html#usa のように開く）
├─ australia.html    オーストラリア深掘り（本冊50項目・COP28での動き20項目・会議カード）
├─ partners.html     組む国ガイド（partners.html#japan＝国、#japan-3＝項目のように開く）
├─ videos.html       動画
├─ glossary.html     キーワード（20語）
├─ sources.html      出典
├─ css/              見た目（style.css）と印刷用（print.css）
├─ js/               common.js（共通部品）と pages/（ページごとの動き）
├─ images/diagrams/  図（d1〜d4.svg）
├─ images/flags/     13か国の国旗（flag-icons、MITライセンス）
├─ images/partners/  組む国ガイドの図（国ごと。m/ はスマホ用）
├─ pdf/partners/     組む国ガイドのA4のPDF（国ごと）
├─ videos/           動画（overview.mp4 と 国のid.mp4）、posters/（再生前に見せる最初のコマ）
├─ make_data_js.bat  JSONを書き換えたらダブルクリック（data/*.js を作り直す）
├─ tools/            drive_links.html（動画のリンクを入れる画面）・make_data_js.ps1（上のbatが使う）・make_data_js.py（Python用）
└─ data/             ★ここを書き換えると全ページに反映されます
    ├─ site.json        サイト名・情報の時点・トップの結論・4分類・議題の基礎・対立軸と派閥・COP31・最新の科学
    ├─ countries.json   13か国（早見表・交渉での立場・科学の武器・基本情報・追加情報・出典。ドイツは「深掘り」も）
    ├─ prep.json        事前準備シート（13か国の記入例。国のページの「準備シート」タブ）
    ├─ videos.json      動画（全体の動画＋13か国）
    ├─ rankings.json    排出量ランキングと、削減・除去の方法一覧
    ├─ glossary.json    キーワード
    ├─ sources.json     出典一覧
    ├─ partner_index.json   組む国ガイドの一覧（12か国。items のない国は「準備中」と出る）
    ├─ partner_<国のid>.json 組む国ガイドの本文（国を開いたときだけ読む）
    ├─ search_yomi.json  サイト内検索で使う読みと別名（国・ページ・用語。用語を足したらここにも読みを足す）
    └─ *.js             上のJSONと同じ中身（ダブルクリックで開く用。自動で作るので書き換えない）
```

## JSONを書き換えたら

ダブルクリックで開くときは `data/*.json` を直接読めないため、同じ中身の `data/*.js` を読んでいます。

1. `data/` の JSON を書き換えて保存する
2. **`make_data_js.bat`** をダブルクリックする（Windows）。`OK  data/countries.js` のように7行出れば完了
   - `NG` と出たら、そのJSONの書き方（カンマ・引用符・かっこ）に間違いがあります
3. 開いているページを再読み込み（F5）する

Pythonが使える場合は `python3 tools/make_data_js.py` でも同じです。ネット上（GitHub Pages など）では JSON を直接読みます。

### 組む国ガイドの直し方

`partner_*.json`、`images/partners/`、`pdf/partners/` は、Markdownの原稿から変換スクリプトで作っています（原稿とスクリプトはこのリポジトリの外）。
JSONを直接直すと、次に変換したときに消えます。原稿を直して変換し、そのあと `make_data_js` を実行してください。

## 文章の書き方（data/*.json）

文章は「ブロック」を並べた配列で書きます。

| 書き方 | 表示 |
| --- | --- |
| `"ふつうの文"` | 段落 |
| `{"見出し": "…"}` / `{"小見出し": "…"}` | 見出し |
| `{"箇条書き": ["…", "…"]}` / `{"番号": ["…", "…"]}` | 箇条書き・番号付き |
| `{"表": {"列": ["…"], "行": [["…"]]}, "並べ替え": true}` | 表（並べ替えありは見出しを押して並べ替え） |
| `{"図": "images/diagrams/d1.svg", "説明": "…"}` | 図 |
| `{"追加情報": [ … ], "題": "…"}` | 追加情報の枠 |

文の中では `**太字**`、`[文字](https://…)`（リンク）が使えます。表で国名を `**日本**` のように太字にすると、その行が13か国として色付きになり、国のページへのリンクになります。

### 追加情報の足し方

ガイドの後に調べたことは、次の形で `countries.json` の各国の `"追加情報"`、または `site.json` の `"COP31"` / `"最新の科学"` の `"追加情報"` に足します。

```json
{ "文": "何が起きたか（その国の主張として書く）", "年": "2026年12月", "出典名": "出典の名前", "URL": "https://…", "確かさ": "原典で確認" }
```

`"確かさ"` を `"報道で確認"` にすると「（報道）」と表示されます。年と出典は必ず書いてください。推測で書かないこと、各国の立場は「その国の主張」として書くことがきまりです。

### 基本データ

`countries.json` の `"基本データ"` は1行ずつ `項目・値・年・出典・概算・要確認` を持ちます。ガイドに年や出典が書かれていない行は「記載なし」と表示されます（推測では埋めていません）。`"概算": true` で「概算」、`"要確認": true` で「要確認」の印が付きます。

## 動画

`videos.json` の各動画には次の欄があります。

- `"動画ファイル"`：サイトの中のmp4（例：`videos/usa.mp4`）
- `"サムネイル"`：再生前に見せる画像（例：`videos/posters/usa.jpg`）
- `"外部URL"`：YouTube や Googleドライブ の動画のリンク。**ここに書くと、mp4より優先してそちらを再生します。**
  - YouTube：`https://youtu.be/…` や `https://www.youtube.com/watch?v=…` をそのまま貼る
  - Googleドライブ：共有リンク `https://drive.google.com/file/d/…/view?usp=sharing` をそのまま貼る（共有設定を「リンクを知っている全員」にしておく）

## スマホやLINEで見られるようにする

今のサイトはパソコンの中のファイルなので、このままではLINEで送れません。
ネット上に置くと、ページのURLをLINEで送ってスマホで見られるようになります。
**ネット上に置くと、URLを知っている人は誰でも見られます。** 置くかどうか、どこまで載せるかは自分で決めてください。

### 方法A：GitHub Pages に動画ごと置く（おすすめ）

動画は14本とも20MB以下にしてあるので、ブラウザからそのままアップロードできます（ドイツ・全体・日本・サウジアラビア・ツバル・アメリカの6本は、画質をほぼ保ったまま軽くした版です）。

1. GitHub にログインし、右上の「＋」→「New repository」
2. Repository name に `mun-cop` などと入れ、**Public** を選んで「Create repository」
3. 次の画面の「uploading an existing file」を押す
4. `mun_site` フォルダを開き、**中身をすべて選んで**（Ctrl+A）ブラウザにドラッグする（`index.html` がいちばん上に来るように。`mun_site` フォルダごと入れない）
5. 全部読み込まれたら、下の「Commit changes」を押す（動画が多いので数分かかります）
6. リポジトリの「Settings」→ 左の「Pages」→ Branch を「main」「/ (root)」にして「Save」
7. 数分後、同じ画面の上に出る `https://（ユーザー名）.github.io/mun-cop/` を開いて確かめ、LINEで送る

「Commit failed」と出たときは、一度に入れる量を減らします。まず `videos` フォルダの mp4 以外（`videos/posters` は入れる）を入れて Commit し、次に `videos` フォルダを開いて「Add file → Upload files」で mp4 を3〜4本ずつ入れて、そのつど Commit してください。
リポジトリを Public にすると、中のファイル（動画を含む）も誰でも見られます。

### 方法B（使わなくてよい）：動画は Googleドライブ、サイトは GitHub Pages

動画はリンクを知っている人だけが見られ、サイトは軽くなります。

**1. 動画をドライブに置く**
1. Googleドライブで「新規」→「新しいフォルダ」を作る（例：模擬国連COP 動画）
2. `videos/` の mp4 を14本まとめてそのフォルダにドラッグする（アップロード後、ドライブ側の処理に数分かかることがあります）
3. 動画を1本ずつ右クリック →「共有」→「共有」→ 一般的なアクセスを「**リンクを知っている全員**」（閲覧者）にする
   - フォルダごと「リンクを知っている全員」にすると、中の動画にもまとめて同じ設定が付きます
4. 動画を1本ずつ右クリック →「共有」→「リンクをコピー」

**2. サイトにリンクを入れる**
1. `tools/drive_links.html` をダブルクリックで開く
2. 14本それぞれの欄にコピーしたリンクを貼る（右に「OK」と出ればよい）
3. 「保存用のファイルを作る」→ `videos.json` と `videos.js` を保存し、`data/` の同じ名前のファイルと入れ替える
4. `index.html` を開いて、動画が再生されるか確かめる（ドライブの動画は、画像を押したあと、ドライブの再生ボタンをもう一度押します）

**3. サイトを GitHub Pages に置く**
1. GitHub で新しいリポジトリを作る（Public）
2. 「Add file → Upload files」で、`mun_site` フォルダの **中身** をドラッグする。`videos/` の mp4 は入れなくてよい（`videos/posters/` の画像は入れる）
3. 「Commit changes」を押す
4. Settings → Pages で、Branch を「main」「/ (root)」にして Save
5. 数分後に出る `https://（ユーザー名）.github.io/（リポジトリ名）/` を開いて確かめ、LINEで送る

サイト（文章・図・画像）は誰でも見られる状態になります。動画は、ドライブのリンクを知っている人なら誰でも見られます（サイトを見た人はリンクを知ることになります）。

## 国のid

usa（アメリカ）、japan（日本）、germany（ドイツ）、australia（オーストラリア）、china（中国）、india（インド）、brazil（ブラジル）、indonesia（インドネシア）、saudi（サウジアラビア）、nigeria（ナイジェリア）、tuvalu（ツバル）、pakistan（パキスタン）、kenya（ケニア）

国のページは `country.html#usa`、タブを指定するときは `country.html#usa-info`（基本情報）・`#usa-prep`（準備シート）・`#usa-video`（動画）・`#usa-sources`（出典）です。ドイツだけ `country.html#germany-deep`（深掘り：車の排出と工業化からの歴史）もあります。

## 2026年12月18日の更新（準備シートとドイツの深掘り）

GitHub のリポジトリには、次のファイルだけを上げ直せば反映されます（動画は変わっていないので上げ直さなくてよい）。

- `country.html`
- `js/pages/country.js`
- `data/` の `countries.json`・`countries.js`・`sources.json`・`sources.js`・`prep.json`・`prep.js`
- `tools/make_data_js.py`・`tools/make_data_js.ps1`
- `README.md`

上げ直し方：リポジトリの画面で、まず一番上の階層で「Add file → Upload files」から `country.html` と `README.md` を入れて Commit。次に `data` フォルダを開いて同じように6つ、`js/pages` フォルダで `country.js`、`tools` フォルダで2つを入れて Commit。同じ名前のファイルは上書きされます。
