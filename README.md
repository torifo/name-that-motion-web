# なんていうごき - 動きの名前がわかる図鑑

<p align="center">
  <img src="docs/logo.svg" alt="なんていうごきのマーク。赤い丸が左から右へ動き、通った所に薄い丸が残っている" width="96">
</p>

<!-- tech-stack:start -->
<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/SVG-FFB13B?style=for-the-badge&logo=svg&logoColor=black" alt="SVG">
  <img src="https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages">
</p>
<!-- tech-stack:end -->

「この動きの名前は？」と思ったときに引く図鑑。リールやショート、アニメ、サイトやアプリで見る動き 89 語を、動画の見本で調べられる。

**開く**: https://name-that-motion.riumu.net/

<p align="center">
  <img src="docs/images/top.webp" alt="入口の画面。「この動きの名前は？」の見出しと探す窓の下に、フェードインやスライドインなどを使った縦の動画が並ぶ" width="820">
</p>

| 1 つの動きを見る | 動きだけを見る | 完成した動画の種明かし |
|:---:|:---:|:---:|
| <img src="docs/images/term.webp" alt="ポップインの頁。電車の映像に文字が弾んで出る縦の動画が主役で、つまみの上に、動きが起きる所の印がある" width="250"> | <img src="docs/images/figure.webp" alt="トリムパスの頁の図。赤い線が描かれる図の下に、止める・速さ・仕掛けを見るのボタンがある" width="250"> | <img src="docs/images/breakdown.webp" alt="旅のショートの種明かし。線路を走る緑の電車の映像に「出発！」の文字が出ている" width="250"> |

## できること

- **名前が分からなくても探せる**: 「線が描かれる」「ぶるぶる」のような見た目の言葉、別の呼び名、英語のどれでも引ける
- **動画の見本**: 縦の動画 71 本と横長の動画 82 本。動画のどこで使うか・長さの目安・合わせる音・スマホの編集アプリでの作り方が、見本の横に並ぶ
- **使う場面から探せる**: 出だし・場面のつなぎ・見せ場・終わり方など、動画のどこに使うかで選べる
- **動きだけの図**: 動く物だけを赤くした図を、止める・つまみで送る・ゆっくりにする。「仕掛けを見る」で、ふだんは見えない枠や道筋が出る
- **完成した 3 本の種明かし**: 旅のまとめ・ベスト 3 の紹介・キャラのおしゃべりの 15 秒を流しながら、どこにどの動きを使ったかを示す
- **似た動きとの違い**: ズームとドリー、フェードインとブラーインのような紛らわしい 2 つを、同じつまみで並べて動かす
- **頼み方と作り方**: 動画を作る人・エンジニア・AI に頼むときの例文と、After Effects・CSS での作り方
- **一覧**: 種類ごとの頁 9 つと、別の呼び名からも引ける五十音さくいん

## 技術

| | |
|---|---|
| 画面 | HTML・CSS・JavaScript（部品のライブラリは使っていない） |
| 動く図 | 進み具合（0〜1）を渡すと、その瞬間の SVG を返す関数。カメラの動きは、街と人を立体で計算して描く |
| 動画の見本 | 人物の出る場面は背景と一緒に描いた絵から、ほかの場面はコード・写真・3D から、1 コマずつ組み立てて mp4 に書き出した（横 960×600、縦 540×960） |
| 組み立て | Node.js のスクリプト 1 本。リンク切れと題名の重なりも点検する |
| 公開 | GitHub Actions・GitHub Pages |

## 手元で動かす

Node.js v22 が要る。入れるパッケージは無い。

```bash
node build.mjs                 # → dist/
npx serve dist                 # 表示された住所を開く
```

## 構成

```
name-that-motion-web/
├── terms.js          # 89 語の解説（意味・違い・使いどころ・頼み方・作り方）
├── motions.js        # 89 語の、動きだけの図
├── shorts.js         # 動画で使うときの案内（どこで・長さ・音・作り方）
├── short/ short.json # 縦の動画 71 本と、完成した 3 本
├── real/  real.json  # 横長の動画と、場面・見どころの文
├── app.js  style.css # 画面の動きと見た目
├── build.mjs         # 頁の組み立てと点検
└── site.config.json  # サイトの名前と住所
```

## データの出典

- 動きの名前は、[animations.dev](https://animations.dev/vocabulary)・[Material Design](https://material.io/design/motion/the-motion-system.html)・[School of Motion](https://schoolofmotion.com/blog/motion-design-dictionary) などの用語集と、ソフトの公式の説明で確かめた。元にした頁は、サイトの各語の下に載せている
- 実例の写真は torifo の撮影。海辺の街は [three.js](https://threejs.org/)（MIT）と [Poly Haven](https://polyhaven.com/license) の素材（CC0）で作った架空の場所
- 文字は [Zen Kaku Gothic New](https://fonts.google.com/specimen/Zen+Kaku+Gothic+New) ほか（SIL Open Font License）

## ライセンス

© 2026 torifo. All rights reserved.

解説・図・写真・動画・コードの、無断での利用・改変・再配布はできません。
