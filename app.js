import { LOOPS, dur, frame, still, clamp } from './motions.js';
const $ = s => document.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
const ICON = { play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>', stop: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>' };
const paint = (box, html) => { const s = box.querySelector('svg'); s.innerHTML = html(s.dataset.id); };
const ticks = new Set();

/* 一覧：止まっている図は残像。パソコンは乗せた 1 つ、スマホは画面のまん中に来た段だけを動かす */
const wall = { on: !calm, live: new Map() };
const start = e => { if (!wall.live.has(e)) { wall.live.set(e, 0); e.classList.add('on'); } };
const stop = e => { if (wall.live.delete(e)) { e.classList.remove('on'); paint(e, id => still(e.dataset.k, id)); } };
const mid = new IntersectionObserver(es => es.forEach(({ target: e, isIntersecting }) => isIntersecting && wall.on ? start(e) : stop(e)), { rootMargin: '-34% 0px -34% 0px', threshold: .55 });
for (const e of $$('.tile')) {
  if (touch) { if (!calm) mid.observe(e); continue; }
  e.onpointerenter = () => start(e); e.onpointerleave = () => stop(e); e.onfocus = () => e.matches(':focus-visible') && start(e); e.onblur = () => stop(e);
}
ticks.add(dt => { for (const [e, t0] of wall.live) { const k = e.dataset.k, d = dur(k), t = t0 + dt; wall.live.set(e, t > d + (LOOPS.has(k) ? 0 : .7) ? 0 : t); paint(e, id => frame(k, t / d, false, id)); } });
const hold = $('#hold');
if (hold && touch && !calm) { const draw = () => { hold.innerHTML = wall.on ? ICON.stop : ICON.play; hold.setAttribute('aria-label', wall.on ? '一覧の動きを止める' : '一覧を動かす'); }; hold.hidden = false; draw(); hold.onclick = () => { wall.on = !wall.on; draw(); $$('.tile').forEach(e => { mid.unobserve(e); stop(e); if (wall.on) mid.observe(e); }); }; }

/* 入口：名前・別名・見た目の言葉で探す。言い回しが少し違っても、2 文字ずつの重なりで近い動きを出す */
if ($('#words')) {
  const norm = s => s.toLowerCase().normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[\s、。・／｜「」（）]+/g, ' ').trim();
  const data = JSON.parse($('#words').textContent).map(([k, a, b, c]) => ({ e: $(`.tile[data-k="${k}"]`), all: a.split(/[｜、／]/).map(norm), name: norm(a), look: norm(b), mean: norm(c) })), home = new Map(data.map(d => [d.e, d.e.parentNode]));
  const pairs = s => { const t = s.replace(/ /g, ''); return t.length < 2 ? [t] : Array.from({ length: t.length - 1 }, (_, i) => t.slice(i, i + 2)); }, near = (q, t) => q.filter(x => t.includes(x)).length / q.length;
  const q = $('#q'), st = { q: '', p: '' };
  const score = (d, s, ps) => { const flat = d.name.replace(/ /g, ''); if (d.all.includes(s)) return 30; if (flat.startsWith(s.replace(/ /g, ''))) return 22; if (d.name.includes(s) || flat.includes(s.replace(/ /g, ''))) return 18;
    const w = s.split(' '), hit = w.filter(x => d.look.includes(x) || d.name.includes(x)).length / w.length, l0 = near(ps, d.look), l = l0 >= (ps.length > 3 ? .5 : .6) ? l0 : 0, m = near(ps, d.mean); return hit * 9 + l * 8 + (d.mean.includes(s) ? 3 : m >= .75 ? m * 2 : 0); };
  const draw = push => {
    const s = norm(st.q), ps = pairs(s), fit = d => !st.p || d.e.dataset.p === '両' || d.e.dataset.p === st.p;
    data.forEach(d => { d.e.hidden = !fit(d); if (d.e.parentNode !== home.get(d.e)) stop(d.e); }); data.forEach(d => home.get(d.e).append(d.e));
    let list = data.filter(fit); if (s) { list = list.map(d => [score(d, s, ps), d]).filter(v => v[0] > 0).sort((a, b) => b[0] - a[0]); const top = list[0]?.[0] || 0; list = list.filter(v => v[0] >= top * .4).map(v => v[1]); $('#hits').append(...list.map(d => d.e)); }
    $('#hits').hidden = !s; $('#all').hidden = !!s; $('#none').hidden = !s || list.length > 0; $$('.grp').forEach(g => { g.hidden = !g.querySelector('.tile:not([hidden])'); });
    $('#count').innerHTML = `${s ? '<span class="near">近い動き </span>' : ''}${list.length} 語`; $$('#place .b').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === st.p));
    if (push) history.replaceState(null, '', st.q || st.p ? '?' + new URLSearchParams(Object.entries(st).filter(v => v[1])) : location.pathname);
  };
  q.oninput = () => { st.q = q.value; draw(true); };
  $('.ex').onclick = e => { const b = e.target.closest('button'); if (b) { q.value = st.q = b.textContent; draw(true); } };
  $('#place').onclick = e => { const b = e.target.closest('.b'); if (b) { st.p = b.dataset.p; draw(true); } };
  const from = new URLSearchParams(location.search); st.q = q.value = from.get('q') || ''; if (['動', '画'].includes(from.get('p'))) st.p = from.get('p'); if (st.q || st.p) draw(); if (location.hash === '#q') q.focus();
}
// ほかのページの窓：名前がぴったりなら、その語へ直接
const find = $('.find'); if (find) find.onsubmit = e => { const v = find.q.value.trim(), o = $$('#names option').find(o => o.value === v); if (o) { e.preventDefault(); location.href = $('.brand').getAttribute('href') + o.dataset.k + '/'; } };

/* 1 語のページ：見本を、つまみ 1 本で送る */
function player(root, auto) {
  const box = $$('.st', root), K = box.map(b => b.dataset.k), D = Math.max(...K.map(dur)), loop = K.every(k => LOOPS.has(k)), v = { p: 0, on: auto && !calm, x: false, s: 1, wait: 0, seen: false, used: auto };
  const r = $$('.scrub', root)[0], play = $$('.play', root)[0], aid = $$('.aid', root)[0], speed = $$('.speed .b', root);
  const draw = () => { box.forEach((b, i) => paint(b, id => frame(K[i], v.p, v.x, id))); r.value = Math.round(v.p * 1000); r.style.setProperty('--v', v.p * 100 + '%'); };
  const btn = () => { play.innerHTML = v.on ? ICON.stop + '止める' : ICON.play + '動かす'; aid.setAttribute('aria-pressed', v.x); speed.forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === v.s)); };
  $$('.ctl', root)[0].hidden = false; btn();
  play.onclick = () => { v.on = !v.on; if (v.on && v.p >= 1) v.p = 0; btn(); };
  r.oninput = () => { v.on = false; v.p = r.value / 1000; draw(); btn(); };
  speed.forEach(b => { b.onclick = () => { v.s = +b.dataset.s; btn(); }; });
  aid.onclick = () => { v.x = !v.x; draw(); btn(); };
  new IntersectionObserver(([e]) => { v.seen = e.isIntersecting; if (v.seen && !v.used) { v.used = true; v.on = !calm; btn(); } }, { threshold: .5 }).observe(box[0]);
  ticks.add(dt => { if (!v.on || !v.seen) return; if (v.p >= 1) { if (loop || (v.wait += dt) > .9) { v.wait = 0; v.p = 0; } else return; } v.p = clamp(v.p + dt * v.s / D); draw(); });
}
if ($('#hero')) player($('#hero'), true); if ($('#pair')) player($('#pair'), false);
/* 見本の動画：見えたら流す。押すと止まる。動きが起きる所と、種明かしの行は、流れに合わせて光らせる */
for (const clip of $$('.clip')) {
  const v = clip.querySelector('video'), r = $$('.scrub', clip)[0], play = $$('.play', clip)[0], sp = $$('.speed .b', clip), marks = $$('[data-a]', clip); let want = !calm, seen = false;
  const btn = () => { play.innerHTML = want ? ICON.stop + '止める' : ICON.play + '動かす'; sp.forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === v.defaultPlaybackRate)); };
  const go = () => { btn(); want && seen ? v.play().catch(() => { want = false; btn(); }) : v.pause(); };
  const show = t => { const p = t / (v.duration || 1); r.value = Math.round(p * 1000); r.style.setProperty('--v', p * 100 + '%'); marks.forEach(m => m.classList.toggle('on', t >= m.dataset.a && t < m.dataset.b)); };
  const seek = f => { const set = () => { v.currentTime = f(v.duration); show(v.currentTime); }; if (v.readyState) set(); else { v.preload = 'auto'; v.addEventListener('loadeddata', set, { once: true }); v.load(); } };
  v.controls = false; $$('.ctl', clip)[0].hidden = false; btn();
  play.onclick = v.onclick = () => { want = !want; go(); };
  sp.forEach(b => { b.onclick = () => { v.defaultPlaybackRate = v.playbackRate = +b.dataset.s; btn(); }; });
  r.oninput = () => { want = false; go(); seek(d => r.value / 1000 * d); };
  $$('.tl button', clip).forEach(b => { b.onclick = () => { seek(() => Math.max(0, b.parentNode.dataset.a - .3)); want = seen = true; go(); if (v.getBoundingClientRect().bottom < 80) v.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .4 }).observe(v);
  ticks.add(() => { if (!v.paused && v.duration) show(v.currentTime); });
}
/* 使う所ごとの一覧：パソコンは乗せた 1 つ、スマホは画面のまん中に来た段だけを流す */
const vt = e => e.querySelector('video'), vplay = e => { vt(e).play().catch(() => {}); }, vstop = e => { const v = vt(e); if (!v.paused || v.currentTime) { v.pause(); v.currentTime = 0; } };
const vmid = new IntersectionObserver(es => es.forEach(({ target: e, isIntersecting: i }) => i ? vplay(e) : vstop(e)), { rootMargin: '-34% 0px -34% 0px', threshold: .3 });
for (const e of $$('.vt')) { if (touch) { if (!calm) vmid.observe(e); continue; } e.onpointerenter = e.onfocus = () => vplay(e); e.onpointerleave = e.onblur = () => vstop(e); }
const copy = $('#copy'); if (copy) copy.onclick = async () => { let m = 'コピーしました'; try { await navigator.clipboard.writeText($('#ask blockquote').textContent); } catch { m = 'コピーできませんでした'; } copy.textContent = m; setTimeout(() => { copy.textContent = '例文をコピー'; }, 1600); };

let last = performance.now();
requestAnimationFrame(function f(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; ticks.forEach(g => g(dt)); requestAnimationFrame(f); });
