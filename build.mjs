// サイトを組み立てる：node build.mjs → dist/
// 広告を出すとき（AdSense の審査に通ってから。どれも語のページだけ）
//   --auto         自動広告のスクリプトを入れる
//   --slot <番号>   使いどころの下に 1 枠。--slot sample は手元で置き場所を見るための見本
import fs from 'node:fs';
import { TERMS, GROUPS, PLACE, SRC } from './terms.js';
import { still, frame } from './motions.js';
import { SHORT, PLACES } from './shorts.js';

const REAL = JSON.parse(fs.readFileSync(new URL('real.json', import.meta.url)));  // 実例の動画：[どんな場面か, 見どころ]。動画は別に作り、出来上がりだけを real/ に置く
const CLIP = JSON.parse(fs.readFileSync(new URL('short.json', import.meta.url)));  // 縦のショート：[長さ, 動きの始まり, 終わり, どんな場面か]。short- で始まる 3 本は完成したショート
const cfg = JSON.parse(fs.readFileSync(new URL('site.config.json', import.meta.url)));
const at = process.argv.indexOf('--slot'), slot = at > 0 ? process.argv[at + 1] : '', auto = process.argv.includes('--auto');
const OUT = new URL('dist/', import.meta.url), by = Object.fromEntries(TERMS.map(t => [t.slug, t]));
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
fs.rmSync(OUT, { recursive: true, force: true });
// 独自ドメインなら空、リポジトリ名の住所なら /name-that-motion-web。workflow が渡す
const BASE = process.env.BASE || ''; if (BASE) cfg.origin = process.env.BASE_URL.replace(/\/$/, '');
const based = s => BASE ? s.replace(/ (href|src|poster|action)="\//g, ` $1="${BASE}/`) : s;
const put = (p, s) => { if (p.endsWith('.html')) s = based(s); const u = new URL(p, OUT); fs.mkdirSync(new URL('.', u), { recursive: true }); fs.writeFileSync(u, s); };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const code = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
let uid = 0;
const svg = (k, f = still) => { const id = 'i' + (++uid); return `<svg viewBox="0 0 320 200" data-id="${id}" aria-hidden="true">${f(k, id).replace(/\n/g, '')}</svg>`; };
const ver = [...['motions.js', 'app.js', 'style.css'].map(f => fs.readFileSync(new URL(f, import.meta.url), 'utf8')).join('') + Object.keys(REAL).map(k => fs.statSync(new URL(`real/${k}.mp4`, import.meta.url)).size) + Object.keys(CLIP).map(k => fs.statSync(new URL(`short/${k}.mp4`, import.meta.url)).size)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);

// 種類ごとのページ。「トランジション 種類」「カメラワーク 種類」のように探す人の入口
const KINDS = {
  '出す・消す': ['appear', '文字や絵の出し方・消し方', '文字・ロゴ・部品を、画面に出したり消したりする動きです。'],
  '場面をつなぐ': ['transition', '場面の切り替え（トランジション）', '前の場面から次の場面へ移る動きです。'],
  '姿が変わる': ['transform', '形や大きさの変化', '1つの物が、形・大きさ・中身を変える動きです。'],
  '奥行きとカメラ': ['camera', 'カメラワークと奥行き', 'カメラの動かし方と、奥行きの見せ方です。'],
  '速さのくせ': ['easing', 'イージングと速さの変化', '同じ距離を動くときの、速さの変わり方です。'],
  '順番とくり返し': ['sequence', '順番とくり返し', 'いくつかの動きの始め方と、くり返し方です。'],
  '生き物らしさ・誇張': ['character', '生き物らしさと誇張', '重さや勢いを伝えるための、アニメーションの工夫です。'],
  'さわると応える': ['touch', '操作に応える動き', '押す・乗せる・払うといった操作に、画面が応える動きです。'],
  '仕組みの言葉': ['basic', '仕組みの言葉', '動きを作るソフトやコードで出てくる、土台の言葉です。'],
};
const KANA = { '暗転': 'アンテン', '共有要素の移動': 'キョウユウヨウソノイドウ', '予備動作': 'ヨビドウサ', '長押しで決定': 'ナガオシデケッテイ', '3D ティルト': 'スリーディーティルト' };
// 探す窓でだけ使う、見た目の別の言い方
const SAY = {'fade-in': '浮かび上がる すーっと', 'fade-to-black': '暗くなる 黒くなる', 'fade-to-white': '白くなる 明るくなる 光る', 'blur-in': 'ぼける ぼやける ぼかし', 'rack-focus': 'ぼける ぼかし ピント', 'spring': 'びよーん ぼよーん びよんびよん ぷるん', 'bounce': 'ぽよん ぼよん 弾む はずむ ボール', 'glitch': 'ノイズ バグ ざざっ 乱れる', 'speed-ramp': 'スロー スローモーション', 'freeze-frame': '一時停止 静止 ストップ', 'bullet-time': '回り込む 空中で止まる', 'typewriter': 'カタカタ タイピング 入力', 'number-ticker': 'カウントアップ 数が増える', 'shimmer': 'ローディング 読み込み キラッ', 'marquee': '電光掲示板 流れる文字 ニュース', 'pulse': '点滅 鼓動 ドクドク', 'float': 'ぷかぷか ゆらゆら 揺れる', 'shake': 'ガタガタ 振動 エラー 揺れる', 'jitter': '手描き がたがた ちらつき 揺れる', 'parallax': '奥行き 視差 スクロール 立体', 'accordion': '開閉 折りたたみ よくある質問', 'flip': '裏返す めくる 回転', 'orbit': '回る 回転', 'loop': '繰り返し', 'pop-in': 'ぽん ぷるん', 'scale-in': '拡大', 'zoom': '拡大 近づく アップ', 'ken-burns': '写真 スライドショー', 'container-transform': '拡大', 'morph': '変形 変身', 'wipe': 'めくる', 'iris': '丸く', 'stepped': 'パラパラ 時計', 'linear': '一定 等速', 'easing': '緩急 なめらか', 'tracking': '横移動 ついていく', 'dolly': '歩いて近づく', 'hyperlapse': 'タイムラプス', 'hover': 'マウス カーソル', 'press': 'クリック タップ', 'follow-through': '余韻', 'anticipation': 'ため 助走', 'squash-and-stretch': 'ぷにぷに 伸び縮み', 'smear': '残像 伸びる', 'motion-blur': '残像 ブレる', 'stagger': '順番 時間差 次々', 'scroll-reveal': 'スクロール ふわっと 下から', 'slide-in': '横から スッと', 'mask-reveal': '下から 文字 にゅっと', 'trim-path': '手書き 一筆書き', 'text-morph': '文字が変わる', 'kinetic-typography': '歌詞 リリックビデオ', 'rubber-band': '引っ張る', 'swipe-to-dismiss': 'スワイプ 払う', 'drag-to-reorder': '並べ替え 入れ替え', 'view-transition': '画面遷移 ページ遷移', 'shared-axis': '画面遷移 ページ', 'push': '画面遷移 横から', 'cube-spin': '立体 回転 3D', 'tilt-3d': '立体 傾く', 'frame-rate': 'カクカク なめらか'};
const LOGO = '<svg viewBox="0 0 34 16" aria-hidden="true"><circle cx="8" cy="8" r="7" opacity=".22"/><circle cx="15" cy="8" r="7" opacity=".45"/><circle cx="25" cy="8" r="8"/></svg>', LENS = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M8 2.500a5.500 5.500 0 1 0 0 11a5.500 5.500 0 0 0 0-11zM12.200 12.200L16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'.replace(/(\.\d)00/g, '$1');

const sample = slot === 'sample';
const ad = !slot ? '' : `<aside class="ad" aria-label="広告"><p>広告</p><style>.ad-size{display:inline-block;width:320px;height:100px}@media(min-width:800px){.ad-size{width:728px;height:90px}}@media(max-width:351px){.ad{display:none}}</style>${sample ? '<div class="ad-size ad-sample">広告の見本</div>' : `<ins class="adsbygoogle ad-size" data-ad-client="${cfg.adClient}" data-ad-slot="${slot}"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script>`}</aside>`;

function page(path, { title, desc, body, cls = '', head = '', ads = false }) {
  const url = cfg.origin + path;
  put(path.endsWith('.html') ? path.slice(1) : path.slice(1) + 'index.html', `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#FFFFFF">
${path === '/404.html' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${cfg.origin}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="google-adsense-account" content="${cfg.adClient}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&amp;display=swap">
<link rel="stylesheet" href="/style.css?${ver}">
${ads && (auto || slot && !sample) ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.adClient}" crossorigin="anonymous"></script>\n` : ''}${path === '/' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.name, alternateName: new URL(url).host, url })}</script>\n` : ''}${head}</head>
<body${cls ? ` class="${cls}"` : ''}>
<a class="skip" href="#main">本文へ</a>
<header class="top"><div class="wrap"><a class="brand" href="/">${LOGO}${cfg.name}</a>${cls === 'home' ? '' : `<form class="find" action="/" role="search">${LENS}<input name="q" type="search" list="names" placeholder="名前や見た目で探す" aria-label="名前や見た目で探す" autocomplete="off"></form><a class="go" href="/#q">${LENS}探す</a>`}<a class="nav" href="/index/">五十音さくいん</a></div></header>
<main id="main" class="wrap">
${body}
</main>
<footer><div class="wrap"><nav aria-label="サイトについて"><a href="/">すべての動き</a><a href="/index/">五十音さくいん</a><a href="/about/">このサイトについて</a><a href="/privacy/">プライバシーポリシー</a><a href="https://riumu.net/">riumu.net</a></nav><p>© ${today.slice(0, 4)} torifo</p></div></footer>
${cls === 'home' ? '' : `<datalist id="names">${TERMS.map(t => `<option value="${esc(t.ja)}" data-k="${t.slug}">`).join('')}</datalist>\n`}<script type="module" src="/app.js?${ver}"></script>
</body>
</html>
`);
}

// 一覧の 1 つは、動画の 1 コマ。流す動画は app.js が重ねる。サイトやアプリだけで見る動きは縦の動画が無く、横長を後ろに並べる
const tall = t => t.slug in SHORT, first = list => [...list.filter(tall), ...list.filter(t => !tall(t))];
const tile = t => { const [dir, w, h] = tall(t) ? ['short', 540, 960] : ['real', 960, 600]; return `<a class="tile${tall(t) ? '' : ' w'}" href="/${t.slug}/" data-k="${t.slug}" data-p="${t.place}"><div class="st"><img src="/${dir}/${t.slug}.webp?${ver}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"></div><strong>${esc(t.ja)}</strong><span>${esc(t.look)}</span></a>`; };
const tiles = list => first(list).map(tile).join('');
const tabs = now => `<nav class="tabs" aria-label="動きの種類"><a href="/"${now ? '' : ' aria-current="page"'}>すべて</a><a href="/shorts/"${now === 'shorts' ? ' aria-current="page"' : ''}>使う場面から探す</a>${GROUPS.map(([g]) => `<a href="/kind/${KINDS[g][0]}/"${now === g ? ' aria-current="page"' : ''}>${g}</a>`).join('')}</nav>`;
const pause = '<button class="b hold" type="button" id="hold" hidden></button>';

/* 入口：探す窓と一覧。大きな見出しや映像は置かず、最初の画面に一覧の頭を入れる */
page('/', {
  cls: 'home',
  title: `動画・アニメーションの動きの名前図鑑 ${TERMS.length} 語｜${cfg.name}`,
  desc: `トランジションやカメラワークなど、動画やアニメーションの動きの種類と名前を、動く見本で調べられる図鑑です。「ぶるぶる」「ふわっと出る」のような見た目の言葉からも探せます。似た動きとの違いや作り方も分かります。`,
  body: `<section class="ask"><h1>この動きの名前は？</h1><p>動画やアプリで見た「あの動き」の名前を、動画の見本から探せます。</p>
<div class="q">${LENS}<input id="q" type="search" placeholder="名前や見た目で探す" aria-label="名前や見た目で探す" autocomplete="off"></div>
<div class="ex" role="group" aria-label="探し方の例">${['ふわっと出る', '線が描かれる', '画面が切り替わる', '奥行き', 'ぶるぶる'].map(s => `<button type="button">${s}</button>`).join('')}</div></section>
${tabs()}
<div class="bar"><b id="count" aria-live="polite">${TERMS.length} 語</b><span class="tip">動画に矢印を乗せると流れます</span><div class="seg" id="place" role="group" aria-label="どこで見る動きか"><button class="b" type="button" data-p="" aria-pressed="true">すべて</button><button class="b" type="button" data-p="動" aria-pressed="false">動画</button><button class="b" type="button" data-p="画" aria-pressed="false">サイト・アプリ</button></div>${pause}</div>
<p id="none" hidden>近い動きが見つかりません。「文字」「カメラ」「揺れる」のように、短い言葉で試してください。</p>
<div class="wall" id="hits" hidden></div>
<div id="all">${GROUPS.map(([g]) => `<section class="grp"><h2><a href="/kind/${KINDS[g][0]}/">${g}</a></h2><div class="wall">${tiles(TERMS.filter(t => t.group === g))}</div></section>`).join('\n')}</div>
<script type="application/json" id="words">${JSON.stringify(GROUPS.flatMap(([g]) => first(TERMS.filter(t => t.group === g))).map(t => [t.slug, [t.ja, t.en, t.aka].join('｜'), [t.look, SAY[t.slug] || '', t.group, KINDS[t.group][1], PLACE[t.place]].join(' '), t.mean])).replace(/</g, '\\u003c')}</script>`,
});

/* 種類ごとのページ */
for (const [g] of GROUPS) { const [id, name, lead] = KINDS[g], list = TERMS.filter(t => t.group === g);
  page(`/kind/${id}/`, { title: `${name}の種類 ${list.length} 個の名前一覧｜${cfg.name}`, desc: `${lead}${list.slice(0, 6).map(t => t.ja).join('、')}など ${list.length} 個を、動画の見本で見比べられます。`, cls: 'kind',
    body: `<section class="ask"><h1>${name}</h1><p>${lead}</p></section>\n${tabs(g)}\n<div class="bar"><b>${list.length} 語</b><span class="tip">動画に矢印を乗せると流れます</span>${pause}</div>\n<div class="wall">${tiles(list)}</div>` }); }

/* 五十音さくいん。別の呼び名からも引ける */
const kata = s => (KANA[s] || s).replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
const ROWS = [['ア', 'アイウエオヴ'], ['カ', 'カキクケコガギグゲゴ'], ['サ', 'サシスセソザジズゼゾ'], ['タ', 'タチツテトダヂヅデド'], ['ナ', 'ナニヌネノ'], ['ハ', 'ハヒフヘホバビブベボパピプペポ'], ['マ', 'マミムメモ'], ['ヤ', 'ヤユヨ'], ['ラ', 'ラリルレロ'], ['ワ', 'ワヲン']];
const words = [...TERMS.map(t => [kata(t.ja), t, '']), ...TERMS.flatMap(t => t.aka.split('、').filter(a => /^[ァ-ヶーぁ-ん]/.test(a)).map(a => [kata(a), t, a]))].sort((a, b) => a[0].localeCompare(b[0], 'ja'));
const row = c => ROWS.filter(([, s]) => words.some(w => s.includes(w[0][0]))).map(c).join('');
page('/index/', { title: `動きの名前の五十音さくいん｜${cfg.name}`, desc: `動画・アニメーション・サイトの動きの名前 ${TERMS.length} 語を、日本語・英語・見た目の言葉で五十音順に並べた一覧です。別の呼び名からも引けます。`, cls: 'index',
  body: `<section class="ask"><h1>五十音さくいん</h1><p>別の呼び名からも引けます。</p></section><nav class="tabs" aria-label="行">${row(([r]) => `<a href="#${r}">${r}</a>`)}</nav>
${row(([r, s]) => `<section class="ix" id="${r}"><h2>${r}</h2><ul>${words.filter(w => s.includes(w[0][0])).map(([, t, a]) => a ? `<li class="alias"><a href="/${t.slug}/"><b>${esc(a)}</b><i>${esc(t.ja)}</i></a></li>` : `<li><a href="/${t.slug}/"><b>${esc(t.ja)}</b><i>${esc(t.en)}</i><span>${esc(t.look)}</span></a></li>`).join('')}</ul></section>`)}` });

/* 動画の見本。mark は、動きが起きる所（%） */
const speeds = '<div class="seg speed" role="group" aria-label="動画の速さ"><button class="b" type="button" data-s="1">等速</button><button class="b" type="button" data-s=".5">1/2</button><button class="b" type="button" data-s=".25">1/4</button></div>';
const video = (src, w, h, label, mark = '') => `<video src="/${src}.mp4?${ver}" poster="/${src}.webp?${ver}" width="${w}" height="${h}" muted loop playsinline controls preload="none" aria-label="${esc(label)}"></video><div class="ctl" hidden><button class="b play" type="button"></button><div class="sb">${mark}<input class="scrub" type="range" min="0" max="1000" value="0" aria-label="動画の進み具合"></div>${speeds}</div>`;
const pct = x => Math.round(x * 1000) / 10;
const markOf = ([d, a, b]) => b - a > d * .85 ? '' : `<i class="mk" data-a="${a}" data-b="${b}" style="left:${pct(a / d)}%;width:${pct((b - a) / d)}%">ここ</i>`;

/* 使う場面から探す：動画のどこで使うかで分けた一覧と、完成した 3 本の種明かし */
const DONE = ['short-trip', 'short-rank', 'short-talk'];
page('/shorts/', { title: `使う場面から探せる動画の動きと名前 ${Object.keys(SHORT).length} 語｜${cfg.name}`, desc: `リールやショートでよく見る動きの名前を、出だし・場面のつなぎ・見せ場・終わり方など、動画のどこで使うかで探せます。長さの目安、合わせる音、スマホの編集アプリでの作り方と、完成した動画の種明かしつきです。`, cls: 'shorts',
  body: `<section class="ask"><h1>使う場面から探す</h1><p>出だし、場面のつなぎ、見せ場、終わり方。動画のどこに使うかで選べます。</p></section>
${tabs('shorts')}
<nav class="jump ex" aria-label="使う場面">${PLACES.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}<a href="#${DONE[0]}">完成した動画で見る</a></nav>
${PLACES.map(([id, n, lead]) => `<section class="sec wide" id="${id}"><h2>${n}</h2><p>${lead}</p><div class="wall">${tiles(TERMS.filter(t => SHORT[t.slug]?.[0] === id))}</div></section>`).join('\n')}
${DONE.map((k, i) => { const c = CLIP[k]; return `<section class="sec long" id="${k}"><h2>完成した動画 ${i + 1}<br>${esc(c.t)}</h2><p>${esc(c.lead)}</p><div class="vs clip"><div class="player v9">${video('short/' + k, 540, 960, c.t)}</div><ol class="tl">${c.m.map(([a, b, s, why]) => `<li data-a="${a}" data-b="${b}"><button type="button"><time>${Math.floor(a)}秒</time><b>${esc(by[s].look)}</b></button><p>${esc(why)}。</p><a href="/${s}/">${esc(by[s].ja)}</a></li>`).join('')}</ol></div></section>`; }).join('\n')}
<p class="src">長さと音は目安です。編集アプリのボタンの名前は、アプリや版によって違います。</p>` });

/* 1 語のページ：動画の見本と一言が主役。動きだけを抜き出した図と、似た動きとの見比べは、その下 */
const ctl = more => `<div class="ctl" hidden><button class="b main play" type="button"></button><input class="scrub" type="range" min="0" max="1000" value="0" aria-label="進み具合">${more ? '<div class="seg speed" role="group" aria-label="速さ"><button class="b" type="button" data-s="1">等速</button><button class="b" type="button" data-s=".5">1/2</button><button class="b" type="button" data-s=".25">1/4</button></div>' : ''}<button class="b aid" type="button" aria-pressed="false">仕掛けを見る</button></div>`;
const place = Object.fromEntries(PLACES.map(p => [p[0], p]));
const lead = t => { if (!tall(t)) return `<div class="show clip">${video('real/' + t.slug, 960, 600, REAL[t.slug][0])}<p class="see"><b>${esc(REAL[t.slug][0])}</b><br>${esc(REAL[t.slug][1])}。</p></div>`; const c = CLIP[t.slug]; return `<div class="show clip v9">${video('short/' + t.slug, 540, 960, c[3], markOf(c))}</div>`; };
const facts = t => { if (!tall(t)) return ''; const [w, len, se, app] = SHORT[t.slug]; return `<dl class="facts"><dt>この動画の場面</dt><dd>${esc(CLIP[t.slug][3])}</dd><dt>どこで使う</dt><dd><a href="/shorts/#${w}">${place[w][1]}</a></dd><dt>長さの目安</dt><dd>${esc(len)}</dd><dt>合わせる音</dt><dd>${esc(se)}</dd><dt id="app">スマホの編集アプリで作る</dt><dd>${esc(app)}<small>ボタンの名前は、アプリや版によって違います。</small></dd></dl>`; };
for (const t of TERMS) {
  const m = by[t.pair];
  const near = [...new Set([...TERMS.filter(o => o.pair === t.slug), ...TERMS.filter(o => o.group === t.group)])].filter(o => o !== t && o !== m).slice(0, 5);
  page(`/${t.slug}/`, {
    title: `${t.ja}とは？動画でわかる意味と使い方｜${cfg.name}`,
    desc: `${t.ja}（${t.en}）は「${t.look}」動きです。動画の見本、${tall(t) ? '長さの目安、合わせる音、' : ''}${m.ja}との違い、使いどころ、頼み方と作り方を載せています。`,
    ads: true, cls: 'term',
    head: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'DefinedTerm', name: t.ja, alternateName: [t.en, ...t.aka.split('、').filter(Boolean)], description: t.mean, url: `${cfg.origin}/${t.slug}/`, inDefinedTermSet: `${cfg.origin}/` }).replace(/</g, '\\u003c')}</script>\n`,
    body: `<article class="hero${tall(t) ? ' tall' : ''}">
<div class="hd"><p class="crumb"><a href="/">すべての動き</a><i aria-hidden="true">›</i><a href="/kind/${KINDS[t.group][0]}/">${t.group}</a></p>
<h1>${esc(t.ja)}</h1><p class="en">${esc(t.en)}${t.aka ? `<span>別名：${esc(t.aka)}</span>` : ''}<span>よく見る場所：${PLACE[t.place]}</span></p>
<p class="look">${esc(t.look)}</p></div>
${lead(t)}
<div class="bd"><p>${esc(t.mean)}</p><nav class="jump" aria-label="このページの中">${tall(t) ? '<a href="#app">スマホで作る</a>' : ''}<a href="#fig">動きだけを見る</a><a href="#diff">似た動きとの違い</a><a href="#ask">頼み方</a><a href="#make">${tall(t) ? 'パソコンで作る' : '作り方'}</a></nav></div>
${facts(t)}</article>
<section class="sec" id="fig"><h2>動きだけを<wbr>見ると</h2><p>動く物だけを赤くした図です。</p>
<div class="player" id="solo"><div class="st" data-k="${t.slug}">${svg(t.slug)}</div>${ctl(true)}</div></section>
${tall(t) && REAL[t.slug] ? `<section class="sec" id="real"><h2>ほかの場面で<wbr>見ると</h2><p class="cap"><b>${esc(REAL[t.slug][0])}</b></p>
<div class="player clip" id="clip">${video('real/' + t.slug, 960, 600, REAL[t.slug][0])}</div>
<p class="see">${esc(REAL[t.slug][1])}。</p></section>
` : ''}<section class="sec" id="diff"><h2>${esc(m.ja)}との違い</h2><p>${esc(t.diff)}</p>
<div class="player" id="pair"><div class="two">${[t, m].map(o => `<figure><div class="st" data-k="${o.slug}">${svg(o.slug)}</div><figcaption>${o === t ? `<b>${esc(o.ja)}</b>` : `<a href="/${o.slug}/">${esc(o.ja)}</a>`}<span>${esc(o.look)}</span></figcaption></figure>`).join('')}</div>${ctl(false)}</div></section>
<section class="sec"><h2>使いどころ</h2><p>${esc(t.use)}</p></section>
${ad}
<section class="sec" id="ask"><h2>頼み方</h2><p>動画を作る人やエンジニア、AI に頼むときの例文です。</p><blockquote>${esc(t.ask)}</blockquote><button class="b" type="button" id="copy">例文をコピー</button></section>
<section class="sec" id="make"><h2>${tall(t) ? 'パソコンで<wbr>作る' : '作り方'}</h2><dl>${t.ae ? `<dt>After Effects</dt><dd>${code(t.ae)}</dd>` : ''}<dt>Web（CSS など）</dt><dd>${code(t.web)}</dd></dl></section>
<section class="sec wide"><h2>近い動き</h2><div class="wall">${tiles(near)}</div></section>
<p class="src">名前を確かめたページ：${[...t.src].map(c => `<a href="${SRC[c][1]}" rel="noopener">${esc(SRC[c][0])}</a>`).join('、')}</p>`,
  });
}

page('/about/', { title: `このサイトについて｜${cfg.name}`, desc: `${cfg.name}の見方、名前の確かめ方、運営者とお問い合わせ先です。`, cls: 'doc', body: `<h1>このサイトについて</h1>
<p>「この動きの名前は？」と思ったときに、動画の見本で引ける図鑑です。動画・アニメーション・サイトでよく見る動きを ${TERMS.length} 語集めました。</p>
<p>サイトの名前は、「なんていう」と「うごき」を重ねました。</p>
<h2>動画の見本</h2>
<p>一覧と、それぞれの動きのページに、その動きを使った短い動画を載せています。動画の編集で使う動きは縦長、サイトやアプリだけで見る動きは横長です。写真は、運営者が旅先で撮りました。電車と海辺の町は、3D で作った架空の場所です。宿・アプリ・サイト・投稿者の名前も架空です。</p>
<h2>図の見方</h2>
<p>「動きだけを見ると」の図では、赤い物が、動く物です。場面の切り替えの図では、A が前の場面、B が次の場面です。カメラの図は、同じ街と同じ人を、カメラの位置・向き・レンズの使い方だけを変えて写しています。</p>
<p>つまみで好きな所に止めたり、ゆっくり送ったりできます。「仕掛けを見る」を押すと、ふだんは見えない枠や道筋が青い線で出ます。</p>
<h2>名前の確かめ方</h2>
<p>名前は、アニメーションや動画編集の用語集と、ソフトの公式の説明で確かめました。元にしたページは、語ごとに下に載せています。英語の呼び名をカタカナにした語は、人や現場によって呼び方が違うことがあります。</p>
<p>元にしたページ：${Object.values(SRC).map(([n, u]) => `<a href="${u}" rel="noopener">${esc(n)}</a>`).join('、')}</p>
<h2>運営者とお問い合わせ</h2>
<p>個人開発者の torifo が作っています。まちがいや、載せてほしい動きは、<a href="https://riumu.net/contact/">riumu.net のお問い合わせ</a>から教えてください。</p>` });

page('/privacy/', { title: `プライバシーポリシー｜${cfg.name}`, desc: `${cfg.name}での、アクセスの記録・Cookie・広告の扱いです。`, cls: 'doc', body: `<h1>プライバシーポリシー</h1><p>最終更新：${today}</p>
<h2>アクセスの記録</h2><p>このサイトは GitHub Pages に置いています。GitHub は、安全を守るために、訪れた人の IP アドレスを記録します。詳しくは<a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub のプライバシーの説明</a>に書かれています。当サイト自身は、アクセスを記録しません。</p>
<h2>Cookie</h2><p>当サイト自身は Cookie を使いません。広告を出すページでは、下の「広告」に書いた事業者が Cookie を使います。</p>
<h2>広告</h2><p>動きの解説のページには、Google AdSense の広告を出すことがあります。Google を含む第三者配信事業者は、Cookie を使って、当サイトやほかのサイトを過去に見た記録に基づく広告を表示します。</p>
<p>一人ひとりに合わせた広告は、<a href="https://www.google.com/settings/ads">Google の広告設定</a>で止められます。ほかの事業者の Cookie は、<a href="https://www.aboutads.info/">aboutads.info</a> で止められます。Google が受け取る情報と使いみちは、<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Google の説明</a>に書かれています。</p>
<h2>文字の表示</h2><p>文字の形（フォント）を Google Fonts から読み込みます。そのとき、IP アドレスなどが Google に送られます。</p>
<h2>連絡先</h2><p><a href="https://riumu.net/contact/">riumu.net のお問い合わせ</a>からご連絡ください。</p>` });
page('/404.html', { title: `ページが見つかりません｜${cfg.name}`, desc: 'お探しのページは見つかりませんでした。', cls: 'doc', body: `<h1>ページが見つかりません</h1><p>住所が変わったか、消えたようです。</p><p><a class="b main" href="/">すべての動きを見る</a></p>` });

put('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="#E23D1A"><circle cx="17" cy="32" r="16" opacity=".25"/><circle cx="27" cy="32" r="17" opacity=".5"/><circle cx="43" cy="32" r="20"/></svg>');
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${cfg.origin}/sitemap.xml\n`);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/shorts/', '/index/', ...Object.values(KINDS).map(k => `/kind/${k[0]}/`), '/about/', '/privacy/', ...TERMS.map(t => `/${t.slug}/`)].map(u => `<url><loc>${cfg.origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
for (const f of ['motions.js', 'app.js', 'style.css', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) fs.copyFileSync(new URL(f, import.meta.url), new URL(f, OUT));
fs.writeFileSync(new URL('app.js', OUT), fs.readFileSync(new URL('app.js', OUT), 'utf8').replace("'./motions.js'", `'./motions.js?${ver}'`));
if (fs.existsSync(new URL('og.png', import.meta.url))) fs.copyFileSync(new URL('og.png', import.meta.url), new URL('og.png', OUT));

for (const d of ['real/', 'short/']) fs.cpSync(new URL(d, import.meta.url), new URL(d, OUT), { recursive: true });

/* 点検：語の抜け、題名の重なり、中のリンク切れ */
const files = fs.readdirSync(OUT, { recursive: true }).filter(f => f.endsWith('.html')), titles = new Set(), bad = [];
for (const f of files) { const s = fs.readFileSync(new URL(f, OUT), 'utf8').replaceAll(`="${BASE}/`, '="/'), ti = s.match(/<title>(.*?)<\/title>/)[1]; if (titles.has(ti)) bad.push(['題名の重なり', ti]); titles.add(ti);
  for (const [, u] of s.matchAll(/(?:href|src|poster)="(\/[^"#?]*)/g)) if (!fs.existsSync(new URL(u.slice(1) + (u.endsWith('/') ? 'index.html' : ''), OUT))) bad.push([f, u]);
  if (s.includes('adsbygoogle.js') !== Boolean((auto || slot && slot !== 'sample') && by[f.split('/')[0]])) bad.push([f, '広告のスクリプトの場所']);
  if (/undefined|NaN/.test(s)) bad.push([f, 'undefined']);
  if ((s.includes('class="ad"')) !== Boolean(slot && by[f.split('/')[0]])) bad.push([f, '広告の場所']); }
if (bad.length) { console.error(bad.slice(0, 10)); process.exit(1); }
console.log(`${files.length} ページ。リンク切れ 0、題名の重なり 0、広告 ${[slot && '語のページに 1 枠', auto && '語のページに自動広告'].filter(Boolean).join('と') || 'なし'}`);
