/* 연수 도우미: 실습 답변 재생, 연수 설정, 장별 모션그래픽, 설명 강조, AI별 디자인 */
(() => {
const K = window.KITX, R = window.KIT_REPLAYS; if (!K) return;
const { $, $$, store, esc, toast, DT, dAt, TODAY, WD, API, pname } = K;
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const n = t.content.firstElementChild; n.classList.add('kx'); return n };

/* ===== 날짜를 '발표 날 기준'으로 바꿔 두기 ===== */
const SPECS = ['+0','+1','+2','+3','+4','+5','+6','+7','+8','+9','+10','+14~6','+30','+36','+37','+39~6','+52'];
const DATE = /(?:(20\d\d)\s*([.년])\s*)?(\d{1,2})\s*([.월\/])\s*(\d{1,2})(\s*[.일])?(\s*\(([일월화수목금토])(?:요일)?\))?/g;
function freeze(t) { // 실제 날짜 → ⟦간격|연도|모양|요일⟧
  const map = {}; SPECS.forEach(s => { const d = dAt(s); map[d.getMonth() + 1 + '-' + d.getDate()] = map[d.getMonth() + 1 + '-' + d.getDate()] || s });
  return t.replace(DATE, (m, y, _s, mo, sep, da, _e, w, wd) => { const s = map[+mo + '-' + +da]; if (!s || (sep !== '월' && !w && (sep === '/' || !_e))) return m; if (wd && WD[dAt(s).getDay()] !== wd) return m; return '⟦' + [s, y ? 1 : 0, sep, wd ? 1 : 0].join('|') + '⟧' });
}
function thaw(t) {
  return DT(t).replace(/⟦([^|⟧]+)\|(\d)\|(.)\|(\d)⟧/g, (_, s, y, sep, w) => { const d = dAt(s), Y = d.getFullYear(), M = d.getMonth() + 1, D = d.getDate(), yr = +y || (Y !== TODAY.getFullYear() && sep !== '/'), W = +w ? '(' + WD[d.getDay()] + ')' : '';
    return sep === '월' ? (yr ? Y + '년 ' : '') + M + '월 ' + D + '일' + W : sep === '/' ? M + '/' + D + W : (yr ? Y + '. ' : '') + M + '. ' + D + '.' + W });
}

/* ===== 답변 글을 화면으로 ===== */
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '').replace(/`([^`]+)`/g, '<code>$1</code>');
function md(src) {
  const L = src.split('\n'); let h = '', i = 0;
  while (i < L.length) {
    const l = L[i], t = l.trim();
    if (!t || /^([-*_]{3,}|[-*#>]+|\d+\.)$/.test(t)) { i++; continue }
    if (t[0] === '|') { const rows = []; while (i < L.length && L[i].trim()[0] === '|') rows.push(L[i++].trim());
      const c = r => r.replace(/^\||\|$/g, '').split('|').map(x => inl(x.trim())); const b = rows.slice(1).filter(r => !/^\|?[\s:|-]+\|?$/.test(r));
      h += '<table><thead><tr>' + c(rows[0]).map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + b.map(r => '<tr>' + c(r).map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>'; continue }
    let m;
    if ((m = t.match(/^#{1,6}\s+(.*)/))) h += '<h4>' + inl(m[1]) + '</h4>';
    else if ((m = t.match(/^[-*•]\s+(.*)/))) h += '<p class="li"><i>•</i><span>' + inl(m[1]) + '</span></p>';
    else if ((m = t.match(/^(\d+)\.\s+(.*)/))) h += '<p class="li"><i>' + m[1] + '.</i><span>' + inl(m[2]) + '</span></p>';
    else if ((m = t.match(/^>\s?(.*)/))) h += '<blockquote>' + inl(m[1]) + '</blockquote>';
    else h += '<p>' + inl(t) + '</p>';
    i++;
  }
  return h;
}

/* ===== 연수 설정 불러오기 ===== */
let setup = store.get('setup', null), saved = store.get('replays', {});
const kDate = s => { const m = /^(\d+)-(\d+)-(\d+)/.exec(s || ''); return m ? +m[2] + '월 ' + +m[3] + '일' : '' };
const baseQR = JSON.parse(JSON.stringify(K.QRS)); baseQR.att.at = '2026-12-23';
function applySetup() {
  const s = setup || {};
  $('#kxSchool').textContent = (s.school ? s.school + ' · ' : '') + '교원 연수 · 실습';
  if (s.url) $$('.kx-url').forEach(e => e.textContent = s.url);
  K.QRS.att = { k: '출석 체크', img: s.attImg || baseQR.att.img, url: s.attImg ? s.attUrl || '' : baseQR.att.url, at: s.attImg ? s.attAt : baseQR.att.at };
  K.QRS.sur = { k: '만족도 조사', img: s.surImg || baseQR.sur.img, url: s.surImg ? s.surUrl || '' : baseQR.sur.url };
}
applySetup();
(async () => {
  try { const u = API(); if (u) { const c = new AbortController(); setTimeout(() => c.abort(), 4500);
    const j = await (await fetch(u + '?only=setup&session=' + encodeURIComponent(K.BASE), { signal: c.signal })).json();
    if (j.setup) { if (!setup || (j.setup.at || 0) >= (setup.at || 0) || !setup.local) { setup = j.setup; store.set('setup', setup) } if (j.setup.school) K.session = K.BASE + ':' + j.setup.school; applySetup() }
    if (j.replays) { saved = j.replays; store.set('replays', saved) } } } catch (e) {}
  K.kitGo(); K.refresh();
})();
/* 출석 QR이 언제 것인지 보이기 */
new MutationObserver(() => { const on = $('#qrov').classList.contains('on'); if (!on) return; const att = $('#tAtt').classList.contains('on'); let n = $('#kxQrAt'); if (!n) { n = el('<p id="kxQrAt" class="qrov-u"></p>'); $('.qrov-u').after(n) } const d = kDate(K.QRS.att.at); n.textContent = att && d ? d + '에 등록한 QR입니다' : '' }).observe($('#qrov'), { subtree: true, attributes: true, attributeFilter: ['class', 'src'] });

/* ===== 답변 고르기 ===== */
function pick(id) {
  if (R.html[id]) return { ...R.html[id], kind: 'html' };
  if (R.media[id]) return { kind: 'media', src: R.media[id], by: '직접 만든 결과물', cues: [] };
  const d = R.text[id]; if (!d) return null;
  const s = saved[id];
  return s && s.text ? { kind: 'text', by: s.by, at: s.at, text: s.text, cues: d.cues } : { ...d, kind: 'text' };
}
const promptOf = id => { const e = document.getElementById(id); return (e.value !== undefined ? e.value : e.innerText).trim() };
const docOf = id => { const b = document.querySelector('[data-t="' + id + '"][data-doc]'); if (b) return b.dataset.doc === '1' ? 'doc' : b.dataset.doc; if (R.html[id] || R.noDoc.includes(id)) return ''; return 'doc' };
const DOCN = { doc: '영재교육원 선발 공문 (본문복사)', msg: '연구회 일정 쪽지 (메신저)' };
const attach = d => d ? '<div class="att"><i>T</i><div><b>' + DOCN[d] + '</b><small>붙여넣은 텍스트</small></div></div>' : '';
const think = '<p class="ai-wait"><span class="kx-think"><i></i><i></i><i></i></span><span class="kx-th-t">자료를 읽는 중</span></p>';
async function liveAsk(id, prompt) {
  const d = docOf(id), t = (d ? document.getElementById(d).textContent.trim() + '\n\n' : '') + prompt;
  const r = await fetch(API(), { method: 'POST', body: JSON.stringify({ type: 'ai', session: K.session, name: pname(), prompt: t }) }); const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'AI가 답하지 못했어요.'); return j.text || '';
}

/* ===== 재생 화면 ===== */
const P = el(`<div class="pl" id="pl" role="dialog" aria-label="실습 답변 재생">
  <header><b id="plT"></b><span class="pl-by" id="plBy"></span>
    <div class="pl-ctl"><button id="plStop" title="설명 포인트마다 멈춤">설명마다 멈춤</button><span class="pl-sp"><button data-s="1">1배</button><button data-s="2.5">2배</button><button data-s="0">바로</button></span><button id="plAgain">처음부터</button><button id="plLive">실시간으로</button><button id="plX" aria-label="닫기">닫기</button></div></header>
  <div class="pl-b"><div class="pl-l"><div class="pl-th" id="plTh"></div><div class="cv-box pl-box"><div class="pl-in" id="plIn"></div><div class="cv-row"><span class="cv-plus">+</span><span class="cv-model kx-model"></span><span class="cv-send pl-send"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></span></div></div></div>
  <aside class="pl-r" id="plR"></aside></div></div>`);
$('#stage').append(P);
let run = 0, paused = false, id = '', stopOn = store.get('plStop', true), speed = store.get('plSpeed', 1), waiting = null;
const hold = async me => { while (paused && me === run) await wait(60); return me === run };
const nap = async (ms, me) => { if (speed) await wait(ms / speed); return hold(me) };
function ctl() { $('#plStop').classList.toggle('on', stopOn); $$('.pl-sp button').forEach(b => b.classList.toggle('on', +b.dataset.s === speed)) }
function next() { if (waiting) { const w = waiting; waiting = null; w() } else { paused = !paused; P.classList.toggle('paused', paused) } }
async function cue(n, me) {
  const c = $('#plR').querySelectorAll('.pl-c'); c.forEach((x, i) => { x.classList.toggle('now', i === n); if (i < n) x.classList.add('was') });
  if (stopOn && c[n]) { const g = $('#plGo'); g.hidden = false; c[n].after(g); await new Promise(r => waiting = r); g.hidden = true }
  return me === run;
}
function side(a) {
  $('#plR').innerHTML = (a.kind === 'html' ? '<div class="pl-pv" id="plPv"><p>결과 화면이 여기에 나옵니다</p></div>' : '') + '<p class="pl-h">설명 포인트</p>' + a.cues.map((c, i) => '<div class="pl-c"><em>' + (i + 1) + '</em><span>' + esc(c.t) + '</span></div>').join('') + '<button id="plGo" hidden>이어서 보기 <kbd>Space</kbd></button>';
  $('#plR').hidden = !a.cues.length && a.kind !== 'html'; $('#plGo').onclick = next; P.classList.toggle('wide', a.kind === 'html');
}
async function open(i, live) {
  id = i; const a = pick(i); if (!a) return; const me = ++run; if (waiting) { waiting(); waiting = null } paused = false; P.classList.remove('paused'); P.classList.add('on'); document.activeElement && document.activeElement.blur(); ctl();
  const th = $('#plTh'), q = promptOf(i), d = docOf(i), chain = a.chain && R.html[a.chain];
  $('#plT').textContent = K.slides[K.cur].dataset.t; $('#plLive').hidden = a.kind !== 'text' || !API();
  $('#plBy').textContent = live ? '지금 실행 중' : a.kind === 'media' ? a.by : a.by + '의 답변 · ' + (kDate(a.at) || '') + ' 저장';
  side(live ? { ...a, cues: [] } : a); if (live) $('#plR').hidden = true;
  th.innerHTML = chain ? '<p class="pl-prev">앞에서 만든 결과에 이어서</p>' : '';
  /* 입력 → 보내기 */
  const box = $('#plIn'); box.innerHTML = attach(d) + '<p></p>'; const p = box.querySelector('p');
  if (speed) for (let n = 0; n <= q.length; n += Math.max(1, Math.ceil(q.length / 28))) { p.textContent = q.slice(0, n); if (!await nap(26, me)) return }
  p.textContent = q; if (!await nap(260, me)) return;
  $('.pl-send').classList.add('hit'); await nap(180, me); $('.pl-send').classList.remove('hit'); if (me !== run) return; box.innerHTML = '<p class="pl-ph">이어서 부탁하기</p>';
  th.insertAdjacentHTML('beforeend', '<div class="cv-u">' + attach(d) + '<div class="u">' + esc(q) + '</div></div>');
  const o = document.createElement('div'); o.className = 'cv-a'; o.innerHTML = think; th.append(o);
  const say = s => { const e = o.querySelector('.kx-th-t'); if (e) e.textContent = s };
  let text, cues = a.cues;
  if (live) { try { text = await liveAsk(i, q) } catch (e) { if (me === run) o.innerHTML = '<p class="ai-err">' + esc(e.message || '연결이 안 됐어요.') + '</p>'; return } if (me !== run) return; cues = []; $('#plBy').textContent = 'Claude Haiku 5.5가 방금 낸 답변' }
  else { if (!await nap(520, me)) return; say('부탁한 조건을 살피는 중'); if (!await nap(520, me)) return; say(a.kind === 'html' ? '화면을 만드는 중' : '답을 쓰는 중'); if (!await nap(420, me)) return }
  if (a.kind === 'media') { o.innerHTML = /\.(mp4|webm)$/.test(a.src) ? '<video src="' + a.src + '" autoplay loop controls playsinline></video>' : '<img src="' + a.src + '" alt="실습 결과 이미지">'; return }
  if (a.kind === 'html') return code(a, o, me);
  text = live ? text : thaw(a.text);
  /* 설명 포인트 위치: 해당 줄이 끝나는 곳 */
  const at = cues.map((c, n) => { const m = new RegExp(c.re, 'm').exec(text); let x = m ? m.index : Math.round(text.length * (n + 1) / cues.length) - 1; x = text.indexOf('\n', x); return x < 0 ? text.length : x });
  for (let n = 1; n < at.length; n++) at[n] = Math.max(at[n], at[n - 1]);
  let n = 0, c = 0; const step = Math.max(3, Math.round(text.length / 150));
  while (n < text.length) {
    n = Math.min(text.length, speed ? n + step : text.length); const stop = c < at.length && n >= at[c]; if (stop) n = at[c];
    o.innerHTML = md(text.slice(0, n)) + (n < text.length ? '<span class="cv-caret"></span>' : ''); th.scrollTop = th.scrollHeight;
    if (stop) { mark(o); if (!await cue(c, me)) return; c++; if (n >= text.length) while (c < at.length) { if (!await cue(c, me)) return; c++ } }
    if (speed && !await nap(20, me)) return; if (me !== run) return;
  }
}
function mark(o) { o.querySelectorAll('.pl-mark').forEach(x => x.classList.remove('pl-mark')); const L = o.querySelectorAll('h4,p,td,blockquote'); const x = L[L.length - 1]; if (x) (x.closest('tr') || x).classList.add('pl-mark') }
async function code(a, o, me) {
  const msg = document.getElementById('msg').textContent.trim(), src = thaw(a.html).replace('__MSG__', () => JSON.stringify(msg).replace(/</g, '\\u003c')); const shown = src.replace(/(getElementById\('src'\)\.value = ).{80,}/, '$1"안녕하세요~ 회장님 간사님 …(쪽지 내용)";');
  o.innerHTML = '<p>' + esc(a.intro) + '</p><pre class="pl-code"><code></code></pre>'; const c = o.querySelector('code'), pre = o.querySelector('pre'), th = $('#plTh'); th.scrollTop = th.scrollHeight;
  let n = 0, k = 0; const step = Math.ceil(shown.length / 170);
  while (n < shown.length) {
    n = Math.min(shown.length, speed ? n + step : shown.length); c.textContent = shown.slice(0, n); pre.scrollTop = pre.scrollHeight;
    while (k < a.cues.length && a.cues[k].fr < 1 && n >= shown.length * a.cues[k].fr) { if (!await cue(k, me)) return; k++ }
    if (speed && !await nap(20, me)) return; if (me !== run) return;
  }
  const pv = $('#plPv'), f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.title = '만들어진 결과 화면'; f.srcdoc = src; pv.replaceChildren(f); pv.classList.add('ok');
  if (/pages = \[/.test(src)) { const b = el('<div class="pl-nav"><button>← 이전</button><button>다음 →</button></div>'); const [x, y] = b.querySelectorAll('button'); x.onclick = () => f.contentWindow.postMessage('prev', '*'); y.onclick = () => f.contentWindow.postMessage('next', '*'); pv.after(b) }
  await wait(500); while (k < a.cues.length) { if (!await cue(k, me)) return; k++ }
}
function shut() { run++; if (waiting) { waiting(); waiting = null } P.classList.remove('on') }
$('#plX').onclick = shut; $('#plAgain').onclick = () => open(id); $('#plLive').onclick = () => open(id, true);
$('#plStop').onclick = () => { stopOn = !stopOn; store.set('plStop', stopOn); ctl(); if (!stopOn && waiting) next() };
$$('.pl-sp button').forEach(b => b.onclick = () => { speed = +b.dataset.s; store.set('plSpeed', speed); ctl() });
$('#plTh').addEventListener('click', () => { if (!String(getSelection())) next() });
addEventListener('keydown', e => { if (!P.classList.contains('on') || e.ctrlKey || e.metaKey) return; if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'Escape') { shut(); e.stopImmediatePropagation() } else if ([' ', 'Enter', 'ArrowRight', 'PageDown'].includes(e.key)) { if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return; e.preventDefault(); e.stopImmediatePropagation(); next() } else if (['ArrowLeft', 'PageUp', 'Home', 'End'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
addEventListener('hashchange', shut);

/* 실습 버튼 넣기 */
[...Object.keys(R.text), ...Object.keys(R.html), ...Object.keys(R.media).filter(k => R.media[k])].forEach(k => {
  const c = document.querySelector('.cp[data-t="' + k + '"]'); if (!c) return;
  c.after(el('<button class="pill rp" data-r="' + k + '"><svg viewBox="0 0 12 12" width="13" height="13"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg>' + (R.html[k] ? '만드는 과정 보기' : '답변 보기') + '</button>')) });
document.addEventListener('click', e => { const b = e.target.closest('.rp'); if (b) open(b.dataset.r) });

/* 1-1 채팅 칸: 처음 문장 그대로면 저장된 답변, 고쳐 쓰면 실시간 */
let inBusy = false;
async function inline(b) {
  if (inBusy) return; const e = $('#u11'), th = $('#cvTh'), def = e.defaultValue.trim(); const q = e.value.trim() || def; inBusy = true; b.disabled = true;
  const hi = th.querySelector('.cv-hi'); if (hi) hi.remove();
  th.insertAdjacentHTML('beforeend', '<div class="cv-u">' + attach('doc') + '<div class="u">' + esc(q) + '</div></div>'); const o = document.createElement('div'); o.className = 'cv-a'; o.innerHTML = think; th.append(o); th.scrollTop = th.scrollHeight; e.value = '';
  try { let t, by; if (q === def) { await wait(900); const a = pick('u11'); t = thaw(a.text); by = a.by + '의 답변 · ' + kDate(a.at) + ' 저장' } else { if (!API()) throw new Error('AI 연결 주소가 없어요. 직접 붙여넣어 해 보세요.'); t = await liveAsk('u11', q); by = 'Claude Haiku 5.5가 방금 낸 답변' }
    const step = Math.max(3, Math.round(t.length / 160)); for (let n = step; ; n += step) { const end = n >= t.length; o.innerHTML = md(t.slice(0, n)) + (end ? '<p class="ai-by">' + esc(by) + '</p>' : '<span class="cv-caret"></span>'); th.scrollTop = th.scrollHeight; if (end) break; await wait(20) } }
  catch (x) { o.innerHTML = '<p class="ai-err">' + esc(/fetch/i.test(x.message) ? '연결이 안 됐어요. 잠시 뒤 다시 누르거나 직접 붙여넣어 해 보세요.' : x.message) + '</p>' }
  inBusy = false; b.disabled = false; if (!e.value) e.value = e.defaultValue;
}
document.addEventListener('click', e => { const b = e.target.closest('.ai-run'); if (b) inline(b) });
$('#u11').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); inline($('.ai-run')) } });

/* ===== 연수 설정 창 ===== */
const S = el(`<div class="st-ov" id="stOv" role="dialog" aria-modal="true" aria-label="연수 설정"><form class="st" autocomplete="off">
  <header><h3>연수 설정</h3><button type="button" id="stX">닫기</button></header>
  <p class="st-n">학교가 바뀔 때 여기만 고치면 됩니다.</p>
  <div class="st-2"><label>학교 이름<input id="stSchool" maxlength="40" placeholder="예: 수원동신초등학교"></label><label>단축 주소<input id="stUrl" maxlength="100"></label></div>
  <div class="st-2"><div class="st-q" data-w="att" tabindex="0"><b>출석 QR</b><img alt="출석 QR 미리보기"><span>눌러서 고르거나, 이 칸을 누르고 Ctrl+V</span><input type="file" accept="image/*" hidden></div>
  <div class="st-q" data-w="sur" tabindex="0"><b>만족도 QR</b><img alt="만족도 QR 미리보기"><span>매번 같으면 그대로 두세요</span><input type="file" accept="image/*" hidden></div></div>
  <div class="st-f"><label>강사 비밀번호<input id="stPw" type="password" autocomplete="off" placeholder="모든 컴퓨터에 저장할 때 필요"></label><button type="submit" class="on">저장</button></div>
  <p class="st-m" id="stM" role="status"></p>
  <div class="st-p"><b>실습 답변</b><span id="stR"></span><button type="button" id="stPrep">Haiku로 다시 저장</button><button type="button" id="stBase">기본 답변으로</button></div>
  <div class="st-p"><b>화면 스타일</b><span class="vote-own"><button type="button" data-th="auto">투표 결과대로</button><button type="button" data-th="gpt">ChatGPT</button><button type="button" data-th="claude">Claude</button><button type="button" data-th="gemini">Gemini</button></span></div>
</form></div>`);
document.body.append(S); let draft = {};
const msg = (t, bad) => { $('#stM').textContent = t; $('#stM').classList.toggle('bad', !!bad) };
const pw = v => { try { if (v !== undefined) sessionStorage.setItem('kitpw', v); return sessionStorage.getItem('kitpw') || '' } catch (e) { return v || '' } };
function repInfo() { const s = Object.values(saved).find(x => x && x.text); $('#stR').textContent = s ? s.by + ' · ' + kDate(s.at) + ' 저장' : 'Claude Opus 5.6 · 12월 25일 저장 (기본)' }
function stOpen() { draft = {}; const s = setup || {}; $('#stSchool').value = s.school || ''; $('#stUrl').value = $('.kx-url').textContent; $('#stPw').value = pw(); $$('.st-q').forEach(q => q.querySelector('img').src = K.QRS[q.dataset.w].img); repInfo(); msg(''); K.applyAi(); S.classList.add('on') }
$('#tSet').onclick = stOpen; $('#stX').onclick = () => S.classList.remove('on'); S.addEventListener('mousedown', e => { if (e.target === S) S.classList.remove('on') });
addEventListener('keydown', e => { if (e.key === 'Escape' && S.classList.contains('on')) { S.classList.remove('on'); e.stopImmediatePropagation() } }, true);
async function qrFile(f, w) {
  if (!f || !/^image\//.test(f.type)) return msg('그림 파일을 넣어 주세요.', 1);
  const b = await createImageBitmap(f), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); let d = '';
  for (const size of [480, 400, 330, 270]) {   // 흑백으로 바꾸고, 저장할 수 있는 크기가 될 때까지 줄이기
    const m = Math.min(1, size / Math.max(b.width, b.height)); c.width = Math.round(b.width * m); c.height = Math.round(b.height * m); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    const g = x.getImageData(0, 0, c.width, c.height), v = g.data; for (let i = 0; i < v.length; i += 4) { v[i] = v[i + 1] = v[i + 2] = v[i] * .3 + v[i + 1] * .59 + v[i + 2] * .11 > 140 ? 255 : 0 } x.putImageData(g, 0, 0);
    d = c.toDataURL('image/png'); if (d.length <= 24000) break;
  }
  if (d.length > 24000) return msg('그림이 너무 복잡해요. QR 부분만 잘라서 넣어 주세요.', 1);
  draft[w + 'Img'] = d; draft[w + 'Url'] = ''; if (w === 'att') { const t = new Date(); draft.attAt = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate() }
  try { if (window.BarcodeDetector) { const r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(c); if (r[0] && /^https?:/.test(r[0].rawValue)) draft[w + 'Url'] = r[0].rawValue } } catch (e) {}
  S.querySelector('[data-w="' + w + '"] img').src = d; msg((w === 'att' ? '출석' : '만족도') + ' QR을 넣었어요. [저장]을 눌러 주세요.');
}
$$('.st-q').forEach(q => { const i = q.querySelector('input'); q.addEventListener('click', e => { if (e.target !== i) { if (document.activeElement === q && !e.detail) return; i.click() } }); q.addEventListener('keydown', e => { if (e.key === 'Enter') i.click() }); i.onchange = () => { qrFile(i.files[0], q.dataset.w); i.value = ''; q.focus() };
  q.addEventListener('dragover', e => e.preventDefault()); q.addEventListener('drop', e => { e.preventDefault(); qrFile(e.dataTransfer.files[0], q.dataset.w) }) });
let hotQ = 'att'; $$('.st-q').forEach(q => ['pointerenter', 'focus'].forEach(v => q.addEventListener(v, () => hotQ = q.dataset.w)));
document.addEventListener('paste', e => { if (!S.classList.contains('on')) return; const f = [...(e.clipboardData || {}).files || []][0]; if (f) { e.preventDefault(); qrFile(f, hotQ) } });
async function post(d) { const u = API(); if (!u) throw new Error('결과 저장소 주소가 없어요.'); const r = await fetch(u, { method: 'POST', body: JSON.stringify({ ...d, pw: pw(), session: K.BASE }) }); return r.json() }
S.querySelector('form').addEventListener('submit', async e => {
  e.preventDefault(); const old = (setup || {}).school || ''; const n = { ...(setup || {}), ...draft, school: $('#stSchool').value.trim(), url: $('#stUrl').value.trim() || $('.kx-url').textContent, at: Date.now() };
  pw($('#stPw').value); const fresh = () => { if (old !== n.school) { store.set('done', {}); store.set('since', 0) } };
  if (!pw()) { setup = { ...n, local: 1 }; store.set('setup', setup); applySetup(); fresh(); return msg('이 컴퓨터에 저장했어요. 다른 컴퓨터와 학교별 결과에도 쓰려면 비밀번호를 넣고 다시 저장하세요.') }
  msg('저장하는 중…');
  try { const j = await post({ type: 'setup', setup: n }); if (!j.ok) { setup = { ...n, local: 1 }; store.set('setup', setup); applySetup(); return msg(j.code === 'nopw' ? '이 컴퓨터에만 저장했어요. Apps Script의 스크립트 속성에 KIT_PASSWORD를 먼저 정해 주세요.' : (j.error || '저장하지 못했어요.') + ' 이 컴퓨터에는 저장했어요.', 1) }
    setup = j.setup; store.set('setup', setup); K.session = K.BASE + (setup.school ? ':' + setup.school : ''); applySetup(); fresh(); K.refresh(); draft = {}; msg('저장했어요. 어느 컴퓨터에서 열어도 그대로 나옵니다.') }
  catch (x) { msg('연결이 안 됐어요. 인터넷을 확인하고 다시 눌러 주세요.', 1) }
});
$('#stPrep').onclick = async e => {
  pw($('#stPw').value); if (!pw()) return msg('강사 비밀번호를 먼저 넣어 주세요.', 1); const b = e.target; b.disabled = true; const ids = Object.keys(R.text), out = {}, t = new Date(), at = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate();
  try { for (const k of ids) { msg('실습 답변을 새로 받는 중… ' + (Object.keys(out).length + 1) + ' / ' + ids.length); const d = docOf(k), q = document.getElementById(k); const j = await post({ type: 'prep', prompt: (d ? document.getElementById(d).textContent.trim() + '\n\n' : '') + (q.defaultValue || q.innerText).trim() }); if (!j.ok) throw new Error(j.error); out[k] = { by: 'Claude Haiku 5.5', at, text: freeze(j.text) } }
    const j = await post({ type: 'setup', replays: out }); if (!j.ok) throw new Error(j.error); saved = j.replays; store.set('replays', saved); repInfo(); msg('새 답변 ' + ids.length + '개를 저장했어요. 연수 전에 한 번 읽어 보세요.') }
  catch (x) { msg((x.message || '새 답변을 받지 못했어요.') + ' 저장된 답변은 그대로예요.', 1) } b.disabled = false;
};
$('#stBase').onclick = async () => { pw($('#stPw').value); if (!pw()) return msg('강사 비밀번호를 먼저 넣어 주세요.', 1); const o = {}; Object.keys(R.text).forEach(k => o[k] = null); try { const j = await post({ type: 'setup', replays: o }); if (!j.ok) return msg(j.error, 1); saved = j.replays; store.set('replays', saved); repInfo(); msg('기본 답변으로 되돌렸어요.') } catch (e) { msg('연결이 안 됐어요.', 1) } };

/* ===== 설명 강조: 마우스를 올린 곳만 또렷하게 ===== */
const FX = '.d>li,p.d,.u,.a>p,.a tr,.card,.boxc,.note,.refbox,.lad-r,.mc-node,.mc-plug,.mc-apps>div,.mc-res tr,.mc-kb,.mc-in,.club,.go,.go-bar,.vote,.nz-nt h3,.nz-nt .d,.cmp tr,.lvb,.lvr>div,.shot,.qr,.mdeck,.mg,.cv-box,.composer,.qz .q,.ox button,.kpi>div,h1,h2';
const MK = '.ef-info tr,.ef-path tbody tr,.ef-files tr,.hpg p,.hpg .ht tr,.gm-b p>b,.gm-c,.gm-time';
let spot = store.get('spot', true), hot = null, tmr;
function spotOn(s, t) { clear(); if (!s || !t) return; hot = t; t.classList.add('fx-hot'); s.classList.add('fx-on'); s.querySelectorAll('.fx').forEach(x => { if (x !== t && !x.contains(t) && !t.contains(x)) x.classList.add('fx-dim') }) }
function clear() { hot = null; $$('.fx-on').forEach(x => x.classList.remove('fx-on')); $$('.fx-dim').forEach(x => x.classList.remove('fx-dim')); $$('.fx-hot').forEach(x => x.classList.remove('fx-hot')) }
K.slides.forEach(s => { s.querySelectorAll(FX).forEach(x => { if (!x.closest('.ef,.gm')) x.classList.add('fx') }); s.querySelectorAll(MK).forEach(x => x.classList.add('mk'));
  s.addEventListener('pointerover', e => { clearTimeout(tmr); if (!spot || document.body.classList.contains('editing') || $('#stage').matches('.pen')) return; const t = e.target.closest('.fx'); if (t === hot) return; tmr = setTimeout(() => t ? spotOn(s, t) : clear(), t ? 110 : 60) }); s.addEventListener('pointerleave', () => { clearTimeout(tmr); clear() }) });
function spotSet(v) { spot = v; store.set('spot', v); clear(); $('#tSpot').classList.toggle('on', v); document.body.classList.toggle('nospot', !v) } spotSet(spot);
$('#tSpot').onclick = () => { spotSet(!spot); toast(spot ? '마우스를 올린 설명이 또렷해집니다' : '설명 강조를 껐어요') };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey) return; if (e.key.toLowerCase() === 'g') $('#tSpot').click() });

/* ===== 장마다 어울리는 움직임 ===== */
const doc = (x, y, c = '') => `<g class="${c}"><rect class="p" x="${x}" y="${y}" width="46" height="60" rx="6"/><path class="l" d="M${x + 10} ${y + 16}h26M${x + 10} ${y + 28}h26M${x + 10} ${y + 40}h16"/></g>`;
const cal = (x, y) => `<rect class="p" x="${x}" y="${y}" width="66" height="62" rx="8"/><path class="l" d="M${x} ${y + 18}h66M${x + 18} ${y - 6}v12M${x + 48} ${y - 6}v12"/>`;
const bub = (x, y, w, h, c) => `<path class="${c}" d="M${x + 10} ${y}h${w - 20}a10 10 0 0 1 10 10v${h - 20}a10 10 0 0 1-10 10h-${w - 36}l-12 12v-12h-4a10 10 0 0 1-10-10v-${h - 20}a10 10 0 0 1 10-10z"/>`;
const cur = (x, y, c) => `<path class="cur ${c}" d="M${x} ${y}l0 22 6-5 4 9 5-2-4-9 8-1z"/>`;
const chk = (x, y, d) => `<path class="g dr" style="--d:${d}s" pathLength="1" d="M${x} ${y}l6 7 12-14"/>`;
const X = [
/* 표지 */ null,
/* 강사 */ `<circle class="p" cx="60" cy="46" r="20"/><path class="p" d="M24 104c2-26 18-34 36-34s34 8 36 34z"/>${bub(112, 18, 104, 52, 'f flt')}<path class="lw dr" pathLength="1" d="M130 36h66M130 50h40"/>`,
/* 뉴스 */ `<rect class="p" x="20" y="16" width="120" height="88" rx="10"/><rect class="f swp" x="34" y="32" width="40" height="30" rx="4"/><path class="l" d="M86 34h40M86 48h40M34 76h92M34 90h60"/><g class="wv"><path class="g" d="M160 60a24 24 0 0 1 0 24"/><path class="g" d="M174 48a42 42 0 0 1 0 48"/><path class="g" d="M190 36a60 60 0 0 1 0 72"/></g>`,
/* 계단 */ null,
/* 준비 */ `<rect class="p" x="44" y="20" width="110" height="70" rx="8"/><path class="l" d="M26 102h146"/>${chk(64, 48, .3)}<path class="l" d="M92 48h44"/>${chk(64, 72, .8)}<path class="l" d="M92 72h30"/><circle class="f po" cx="190" cy="40" r="16"/><path class="lw" d="M183 40l5 6 9-11"/>`,
/* 에듀파인 */ `${doc(40, 30)}<g class="cpy">${doc(40, 30)}</g>${cur(150, 60, 'tap')}`,
/* 1-1 */ `<rect class="p" x="24" y="66" width="150" height="38" rx="19"/><path class="l" d="M44 85h60"/><circle class="f prs" cx="154" cy="85" r="13"/><path class="lw" d="M154 91v-12M149 84l5-5 5 5"/><g class="cpy2">${doc(76, 2)}</g>${cur(156, 88, 'tap')}`,
/* 1-2 */ `<path class="l" d="M20 24h70M20 40h70M20 56h70M20 72h70M20 88h50"/><path class="g fun" d="M104 28l30 26v14l-30 26"/><path class="gb dr" style="--d:.5s" pathLength="1" d="M150 42h70"/><path class="gb dr" style="--d:.8s" pathLength="1" d="M150 60h70"/><path class="gb dr" style="--d:1.1s" pathLength="1" d="M150 78h46"/>`,
/* 1-3 */ `<rect class="p" x="50" y="34" width="120" height="70" rx="8"/><g class="ltr"><rect class="f" x="62" y="14" width="96" height="60" rx="6"/><path class="lw" d="M76 32h68M76 46h48"/></g><path class="p" d="M50 48l60 34 60-34v48a8 8 0 0 1-8 8H58a8 8 0 0 1-8-8z"/>`,
/* 1-4a */ `${bub(44, 20, 110, 66, 'p')}<g class="flt"><path class="g" d="M86 42a13 13 0 1 1 18 12c-5 2-5 5-5 8"/><circle class="f" cx="99" cy="72" r="3"/></g><path class="l dash" d="M172 40h40M172 56h28"/>`,
/* 1-4b */ `${doc(26, 24)}${doc(38, 34)}<path class="g dr" style="--d:.4s" pathLength="1" d="M92 60h50"/><circle class="p" cx="176" cy="54" r="26"/><path class="l" d="M195 73l16 16"/><text class="t po" x="176" y="62">1</text>`,
/* 2-1 */ `<g class="fan f1"><rect class="p" x="84" y="24" width="60" height="76" rx="8"/></g><g class="fan f2"><rect class="p" x="84" y="24" width="60" height="76" rx="8"/></g><g class="fan f3"><rect class="p" x="84" y="24" width="60" height="76" rx="8"/></g><rect class="f" x="84" y="24" width="60" height="76" rx="8"/><path class="lw" d="M96 46h36M96 60h24"/>`,
/* 2-2 */ `<rect class="p" x="60" y="10" width="84" height="100" rx="8"/><path class="f gro" d="M64 106l24-34 18 20 14-16 20 30z"/><circle class="g po" cx="122" cy="36" r="9"/><path class="g tw" d="M176 26v16M168 34h16M192 66v12M186 72h12"/>`,
/* 2-3 */ `<rect class="p" x="30" y="16" width="150" height="86" rx="8"/><text class="t big jmp" x="80" y="76">1</text><text class="t big jmp" style="--d:.2s" x="106" y="76">2</text><text class="t big jmp" style="--d:.4s" x="132" y="76">3</text><path class="gb fil" d="M30 102h150"/>`,
/* 2-4 */ `<rect class="p" x="34" y="44" width="100" height="58" rx="8"/><path class="p" d="M134 62l34-16v54l-34-16z"/><g class="clp"><path class="f" d="M34 38l98-18 3 14-98 18z"/><path class="lw" d="M58 34l8 12M84 29l8 12M110 24l8 12"/></g><circle class="g bln" cx="60" cy="74" r="8"/>`,
/* 3-1 */ `<rect class="p" x="30" y="14" width="160" height="92" rx="8"/><path class="l" d="M30 32h160"/><path class="g" d="M58 54l-14 14 14 14M88 54l14 14-14 14"/><path class="g" d="M78 50l-10 36"/><path class="gb dr" style="--d:.5s" pathLength="1" d="M122 58h50"/><path class="l dr" style="--d:.9s" pathLength="1" d="M122 76h36"/>`,
/* 3-2 */ `${bub(20, 14, 92, 46, 'f flt')}<path class="lw" d="M36 32h60M36 44h34"/><rect class="p" x="130" y="34" width="84" height="66" rx="8"/><rect class="chg" x="142" y="48" width="60" height="20" rx="4"/><path class="l" d="M142 84h40"/>`,
/* 퀴즈 */ null,
/* 결과 */ `<path class="l" d="M30 104h170"/><rect class="p bx" style="--d:.1s" x="46" y="56" width="28" height="48" rx="4"/><rect class="f bx" style="--d:.3s" x="92" y="22" width="28" height="82" rx="4"/><rect class="p bx" style="--d:.5s" x="138" y="40" width="28" height="64" rx="4"/>`,
/* 4-1 */ `<circle class="g po" cx="70" cy="58" r="28" style="--d:.2s"/><path class="l dr" style="--d:.7s" pathLength="1" d="M134 34l48 48M182 34l-48 48"/>${cur(78, 66, 'tap')}`,
/* 차곡 */ `<rect class="p" x="50" y="78" width="120" height="26" rx="6"/><g class="drp" style="--d:.2s"><rect class="p" x="58" y="50" width="104" height="24" rx="6"/></g><g class="drp" style="--d:.6s"><rect class="f" x="66" y="22" width="88" height="24" rx="6"/><path class="lw" d="M80 34l5 5 9-10M104 34h36"/></g>`,
/* 5-1 */ `${bub(30, 16, 120, 70, 'p')}<path class="l" d="M48 38h84M48 52h84M48 66h40"/><rect class="hl" x="44" y="30" width="92" height="44" rx="4"/>${cur(140, 72, 'drg')}`,
/* 5-2 */ `<path class="l" d="M16 44h44M16 58h44M16 72h28"/><path class="g fly" d="M72 58h34M96 48l12 10-12 10"/>${cal(130, 30)}<rect class="f po" style="--d:.8s" x="140" y="56" width="14" height="12" rx="3"/><rect class="f po" style="--d:1.1s" x="164" y="72" width="14" height="12" rx="3"/>`,
/* 5-3 */ `<rect class="p" x="60" y="10" width="110" height="98" rx="10"/><rect class="p" x="72" y="22" width="86" height="20" rx="4"/><g class="drp" style="--d:.3s"><path class="gb" d="M92 58h60"/><circle class="f" cx="78" cy="58" r="5"/></g><g class="drp" style="--d:.6s"><path class="l" d="M92 74h60"/><circle class="p" cx="78" cy="74" r="5"/></g><g class="drp" style="--d:.9s"><path class="l" d="M92 90h40"/><circle class="p" cx="78" cy="90" r="5"/></g>`,
/* 5-4 */ `<g class="eq"><path class="gb" d="M28 60v0" /><path class="gb e1" d="M30 48v24"/><path class="gb e2" d="M44 34v52"/><path class="gb e3" d="M58 44v32"/><path class="gb e4" d="M72 28v64"/><path class="gb e5" d="M86 50v20"/></g><path class="l" d="M104 60h18"/><rect class="p" x="134" y="26" width="30" height="30" rx="6"/><rect class="p po" style="--d:.5s" x="170" y="26" width="30" height="30" rx="6"/><rect class="p" x="134" y="62" width="30" height="30" rx="6"/><rect class="f po" style="--d:1s" x="170" y="62" width="30" height="30" rx="6"/>`,
/* 6-0 */ `<path class="l" d="M10 60h44"/><g class="plg"><rect class="p" x="54" y="40" width="40" height="40" rx="8"/><path class="l" d="M94 50h14M94 70h14"/></g><rect class="f" x="138" y="36" width="44" height="48" rx="8"/><path class="lw" d="M146 50h12M146 70h12"/><path class="l" d="M182 60h44"/><path class="g spk" d="M122 34v10M122 78v10M112 44l5 5M112 76l5-5"/>`,
/* 6-1 */ `<rect class="p" x="60" y="34" width="110" height="52" rx="26"/><rect class="ton" x="60" y="34" width="110" height="52" rx="26"/><circle class="knb" cx="86" cy="60" r="20"/>`,
/* 6-2 */ `${bub(16, 28, 76, 46, 'f')}<path class="lw" d="M30 46h48M30 58h30"/><path class="g fly" d="M100 56h28M118 46l12 10-12 10"/>${cal(146, 28)}<g class="po" style="--d:.9s">${chk(170, 64, 1)}</g>`,
/* 6-3 */ `<rect class="p" x="80" y="6" width="62" height="108" rx="12"/><path class="l" d="M102 104h18"/><g class="ntf"><rect class="f" x="58" y="28" width="106" height="30" rx="8"/><path class="lw" d="M72 40h62M72 49h36"/></g><g class="wv"><path class="g" d="M178 34a14 14 0 0 1 0 18"/><path class="g" d="M190 26a26 26 0 0 1 0 34"/></g>`,
/* 사다리 */ null,
/* 해볼 업무 */ `<circle class="p" cx="110" cy="62" r="44"/><circle class="p" cx="110" cy="62" r="27"/><circle class="f" cx="110" cy="62" r="10"/><g class="arw"><path class="g" d="M206 6l-90 52"/><path class="g" d="M206 6l-4 16M206 6l-16-2"/></g>`,
/* 연구회 */ `<path class="l dr" pathLength="1" d="M56 60L110 26 164 60 110 96z"/><path class="l dr" style="--d:.4s" pathLength="1" d="M56 60h108M110 26v70"/><circle class="f po" cx="56" cy="60" r="13"/><circle class="p po" style="--d:.2s" cx="110" cy="26" r="13"/><circle class="f po" style="--d:.4s" cx="164" cy="60" r="13"/><circle class="p po" style="--d:.6s" cx="110" cy="96" r="13"/>`,
];
const svg = (i, c = '') => `<svg class="ex ${c}" viewBox="0 0 230 116" aria-hidden="true">${i}</svg>`;
K.slides.forEach((s, n) => {
  if (n === 0) { const f = s.querySelector('.full'); f.append(el(svg(`${doc(20, 26, 'flt')}<g class="flt2">${doc(74, 44)}</g><path class="g dash" d="M136 70c30-6 40-30 80-34"/>`, 'cvL')), el(svg(`<rect class="p flt" x="20" y="16" width="70" height="46" rx="8"/><path class="gb dr" pathLength="1" d="M34 32h40"/><path class="l dr" style="--d:.3s" pathLength="1" d="M34 46h26"/><g class="flt2">${cal(120, 34)}<rect class="f po" style="--d:.8s" x="132" y="62" width="14" height="12" rx="3"/></g>${chk(60, 90, 1)}`, 'cvR'))); return }
  if (!X[n]) return; const g = el(svg(X[n])); const two = s.querySelector('.two'), cap = s.querySelector('.cap4');
  if (cap) { g.classList.add('sm'); cap.firstElementChild.prepend(g); cap.firstElementChild.classList.add('ex-row'); return }
  if (two) { const L = two.firstElementChild; g.classList.add('lf'); L.prepend(g); return }
  if (s.querySelector('#lvKpi')) { g.classList.add('md'); const h = s.querySelector('h2'); h.parentElement.classList.add('ex-row'); h.parentElement.prepend(g); const w = document.createElement('div'); w.append(...[...h.parentElement.children].filter(c => c !== g)); g.after(w); return }
  g.classList.add('tr'); s.querySelector('.full').append(g);
});
/* 왼쪽 설명이 길면 그림을 줄여 넘치지 않게 */
function fitEx() { const s = K.slides[K.cur], g = s.querySelector('.ex.lf'); if (!g || g.dataset.ok) return; const L = g.parentElement, max = s.clientHeight - 134; g.style.height = ''; let h = 116; while (L.scrollHeight > max && h > 84) { h -= 8; g.style.height = h + 'px' } if (L.scrollHeight > max) { g.style.height = ''; g.classList.replace('lf', 'cor') } g.dataset.ok = 1 }
/* 제목은 한 줄씩 떠오르게 */
K.slides.forEach(s => { const L = [...s.querySelectorAll('.two>div:first-child>*, .full>*')]; L.forEach((x, i) => { if (!x.matches('.lad,.ex,.nz-news')) { x.classList.add('in'); x.style.setProperty('--n', Math.min(i, 7)) } }); s.querySelectorAll('.two>div:last-child').forEach(d => (d.matches('.chat') ? [...d.children] : [d]).forEach((x, i) => { x.classList.add('in'); x.style.setProperty('--n', Math.min(i + 2, 9)) })) });
let lastS = K.slides[K.cur]; new MutationObserver(() => { const s = K.slides[K.cur]; if (s !== lastS) { lastS = s; clear(); shut(); requestAnimationFrame(fitEx) } }).observe($('#slides'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: false });
document.fonts.ready.then(fitEx);
/* 해를 넘겨 길어진 날짜도 한 줄로 */
$$('#mg .sc b').forEach(b => { b.style.fontSize = Math.min(108, Math.round(1420 / b.textContent.length)) + 'px'; b.style.whiteSpace = 'nowrap' });
$$('.card h4').forEach(h => h.innerHTML = h.innerHTML.replace(/(\d\.) (?=\d)/g, '$1\u00a0'));

/* ===== AI별 디자인: 계단 색, 입력칸 이름 ===== */
const RAMP = { gpt: ['#f4f4f4', '#0d0d0d'], claude: ['#f0eee6', '#a34a2c'], gemini: ['#e9eef6', '#0b57d0'] };
const hx = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b };
window.kxTheme = t => {
  const [a, b] = RAMP[t].map(hx);
  $$('.lad').forEach(l => { const r = [...l.querySelectorAll('.lad-r')]; r.forEach((x, i) => { const k = i / (r.length - 1), c = a.map((v, j) => Math.round(v + (b[j] - v) * k)); x.style.background = 'rgb(' + c + ')'; x.style.color = lum(c) > .2 ? '#0d0d0d' : '#fff' }) });
  $$('.kx-model').forEach(m => m.textContent = { gpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini' }[t] + ' 스타일');
};
K.applyAi();
})();
