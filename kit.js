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
  <label class="st-c"><input type="checkbox" id="stShort"> 저장할 때 숏.한국에 이 주소를 만들기</label>
  <div class="st-2"><div class="st-q" data-w="att" tabindex="0"><b>출석 QR</b><img alt="출석 QR 미리보기"><span>눌러서 고르거나, 이 칸을 누르고 Ctrl+V</span><input type="file" accept="image/*" hidden></div>
  <div class="st-q" data-w="sur" tabindex="0"><b>만족도 QR</b><img alt="만족도 QR 미리보기"><span>매번 같으면 그대로 두세요</span><input type="file" accept="image/*" hidden></div></div>
  <div class="st-f"><label>강사 비밀번호<input id="stPw" type="password" autocomplete="off" placeholder="모든 컴퓨터에 저장할 때 필요"></label><button type="submit" class="on">저장</button></div>
  <div class="st-f"><label>숏.한국 API 키 (처음 한 번만)<input id="stKey" type="password" autocomplete="off" placeholder="sk_short_ 로 시작하는 키"></label><button type="button" id="stKeyB">키 저장</button></div>
  <p class="st-m" id="stM" role="status"></p>
  <button type="button" class="on" id="stFirst" hidden>이 비밀번호로 정하기</button>
  <div class="st-p"><b>실습 답변</b><span id="stR"></span><button type="button" id="stPrep">Haiku로 다시 저장</button><button type="button" id="stBase">기본 답변으로</button></div>
  <div class="st-p"><b>화면 스타일</b><span class="vote-own"><button type="button" data-th="auto">투표 결과대로</button><button type="button" data-th="gpt">ChatGPT</button><button type="button" data-th="claude">Claude</button><button type="button" data-th="gemini">Gemini</button></span></div>
</form></div>`);
document.body.append(S); let draft = {};
/* 비밀번호가 아직 없으면 여기서 바로 정하고, 하던 일을 이어서 합니다 */
const askFirst = again => { msg('강사 비밀번호가 아직 없어요. 위에 적은 비밀번호를 앞으로 쓸 비밀번호로 정할까요?'); const b = $('#stFirst'); b.hidden = false;
  b.onclick = async () => { pw($('#stPw').value); b.disabled = true; try { const j = await post({ type: 'firstpw' }); if (j.ok) again(); else { msg(j.error, 1); b.hidden = false } } catch (e) { msg('연결이 안 됐어요. 인터넷을 확인해 주세요.', 1); b.hidden = false } b.disabled = false } };
const msg = (t, bad) => { $('#stFirst').hidden = true; $('#stM').textContent = t; $('#stM').classList.toggle('bad', !!bad) };
const pw = v => { try { if (v !== undefined) sessionStorage.setItem('kitpw', v); return sessionStorage.getItem('kitpw') || '' } catch (e) { return v || '' } };
function repInfo() { const s = Object.values(saved).find(x => x && x.text); $('#stR').textContent = s ? s.by + ' · ' + kDate(s.at) + ' 저장' : 'Claude Opus 5.6 · 12월 25일 저장' }
const curUrl = () => $('.kx-url').textContent.trim();
/* 학교 이름을 적으면 단축 주소도 같은 이름으로 (수원동신초등학교 → 수원동신초) */
const autoUrl = n => '숏.한국/심훈철/' + n.replace(/\s/g, '').replace(/등학교$|학교$/, '').replace(/[^0-9A-Za-z가-힣_-]/g, '');
const shortSync = () => { $('#stShort').checked = $('#stUrl').value.trim() !== curUrl() };
$('#stSchool').addEventListener('input', () => { const n = $('#stSchool').value.trim(); if (n) { $('#stUrl').value = autoUrl(n); shortSync() } });
$('#stUrl').addEventListener('input', shortSync);
function stOpen() { $('#stShort').checked = false; draft = {}; const s = setup || {}; $('#stSchool').value = s.school || ''; $('#stUrl').value = $('.kx-url').textContent; $('#stPw').value = pw(); $$('.st-q').forEach(q => q.querySelector('img').src = K.QRS[q.dataset.w].img); repInfo(); msg(''); K.applyAi(); S.classList.add('on') }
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
  e.preventDefault(); const old = (setup || {}).school || '', want = $('#stShort').checked, oldUrl = curUrl(); const n = { ...(setup || {}), ...draft, school: $('#stSchool').value.trim(), url: $('#stUrl').value.trim() || $('.kx-url').textContent, at: Date.now() };
  pw($('#stPw').value); const fresh = () => { if (old !== n.school) { store.set('done', {}); store.set('since', 0) } };
  if (!pw()) { if (want) n.url = oldUrl; setup = { ...n, local: 1 }; store.set('setup', setup); applySetup(); fresh(); return msg((want ? '단축 주소는 비밀번호를 넣어야 만들 수 있어요. ' : '') + '이 컴퓨터에 저장했어요. 다른 컴퓨터와 학교별 결과에도 쓰려면 비밀번호를 넣고 다시 저장하세요.', want) }
  msg('저장하는 중…');
  try { const j = await post({ type: 'setup', setup: n, short: want, oldUrl }); if (j.code === 'nopw' && j.first) return askFirst(() => S.querySelector('button[type=submit]').click());
    if (!j.ok) { if (want) n.url = oldUrl; setup = { ...n, local: 1 }; store.set('setup', setup); applySetup(); return msg(j.code === 'nopw' ? '이 컴퓨터에만 저장했어요. Apps Script의 스크립트 속성에 KIT_PASSWORD를 먼저 정해 주세요.' : (j.error || '저장하지 못했어요.') + ' 이 컴퓨터에는 저장했어요.', 1) }
    setup = j.setup; store.set('setup', setup); K.session = K.BASE + (setup.school ? ':' + setup.school : ''); applySetup(); fresh(); K.refresh(); draft = {}; const h = j.short; $('#stShort').checked = false; if (h && !h.ok) $('#stUrl').value = curUrl();
    msg(!h ? '저장했어요. 어느 컴퓨터에서 열어도 그대로 나옵니다.' : !h.ok ? '저장했지만 단축 주소는 못 만들었어요. ' + h.error : h.made ? '저장했어요. ' + h.url + ' 주소도 만들었어요.' : '저장했어요. ' + h.url + ' 는 이미 있는 주소라 그대로 씁니다. 한 번 열어 확인해 주세요.', h && !h.ok) }
  catch (x) { msg('연결이 안 됐어요. 인터넷을 확인하고 다시 눌러 주세요.', 1) }
});
$('#stPrep').onclick = async e => {
  pw($('#stPw').value); if (!pw()) return msg('강사 비밀번호를 먼저 넣어 주세요.', 1); const b = e.target; b.disabled = true; const ids = Object.keys(R.text), out = {}, t = new Date(), at = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate();
  try { for (const k of ids) { msg('실습 답변을 새로 받는 중… ' + (Object.keys(out).length + 1) + ' / ' + ids.length); const d = docOf(k), q = document.getElementById(k); const j = await post({ type: 'prep', prompt: (d ? document.getElementById(d).textContent.trim() + '\n\n' : '') + (q.defaultValue || q.innerText).trim() }); if (!j.ok) throw new Error(j.error); out[k] = { by: 'Claude Haiku 5.5', at, text: freeze(j.text) } }
    const j = await post({ type: 'setup', replays: out }); if (!j.ok) throw new Error(j.error); saved = j.replays; store.set('replays', saved); repInfo(); msg('새 답변 ' + ids.length + '개를 저장했어요. 연수 전에 한 번 읽어 보세요.') }
  catch (x) { msg((x.message || '새 답변을 받지 못했어요.') + ' 저장된 답변은 그대로예요.', 1) } b.disabled = false;
};
$('#stKeyB').onclick = async e => {
  pw($('#stPw').value); if (!pw()) return msg('강사 비밀번호를 먼저 넣어 주세요.', 1);
  const i = $('#stKey'), b = e.target; if (!i.value.trim()) return msg('숏.한국 프로필에서 만든 키를 붙여넣어 주세요.', 1);
  b.disabled = true; msg('숏.한국에 확인하는 중이에요.');
  try { const j = await post({ type: 'key', key: i.value.trim() }); if (j.code === 'nopw' && j.first) { b.disabled = false; return askFirst(() => b.click()) } if (!j.ok) msg(j.code === 'nopw' ? 'Apps Script의 스크립트 속성에 KIT_PASSWORD를 먼저 정해 주세요.' : j.error, 1); else { i.value = ''; i.placeholder = '저장됨'; msg('키를 저장했어요.' + (j.name ? ' 숏.한국/' + j.name + '/ 아래에 주소를 만듭니다.' : '')) } }
  catch (err) { msg('연결이 안 됐어요. 인터넷을 확인해 주세요.', 1) }
  b.disabled = false;
};
$('#stBase').onclick = async () => { pw($('#stPw').value); if (!pw()) return msg('강사 비밀번호를 먼저 넣어 주세요.', 1); const o = {}; Object.keys(R.text).forEach(k => o[k] = null); try { const j = await post({ type: 'setup', replays: o }); if (!j.ok) return msg(j.error, 1); saved = j.replays; store.set('replays', saved); repInfo(); msg('기본 답변으로 되돌렸어요.') } catch (e) { msg('연결이 안 됐어요.', 1) } };

/* ===== 설명 강조: 마우스를 올린 곳만 또렷하게 ===== */
const FX = '.d>li,p.d,.u,.a>p,.a tr,.card,.boxc,.note,.refbox,.lad-r,.mc-node,.mc-plug,.mc-apps>div,.mc-res tr,.mc-kb,.mc-in,.club,.go,.go-bar,.vote,.nz-nt h3,.nz-nt .d,.cmp tr,.lvb,.lvr>div,.shot,.qr,.mdeck,.mg,.cv-box,.composer,.kpi>div,h1,h2';
/* 이미지, 영상, 카드처럼 면이 있는 것은 흐리게 하지 않음 (하얗게 떠 보이는 문제) */
const FACE = '.shot,.vid,.qr,.mdeck,.mg,.card,.club,.go,.go-bar,.boxc,.vote,.refbox,.cv-box,.composer,.u,.lad-r,.mc-node,.mc-plug,.mc-apps>div,.mc-dlg,.mc-kt,.mc-res,.nz-news,.kpi>div';
const MK = '.ef-info tr,.ef-path tbody tr,.ef-files tr,.hpg p,.hpg .ht tr,.gm-b p>b,.gm-c,.gm-time';
let spot = store.get('spot', true), hot = null, tmr;
function spotOn(s, t) { clear(); if (!s || !t) return; hot = t; t.classList.add('fx-hot'); s.classList.add('fx-on'); s.querySelectorAll('.fx').forEach(x => { if (x !== t && !x.contains(t) && !t.contains(x) && !x.matches(FACE) && !x.closest(FACE)) x.classList.add('fx-dim') }) }
function clear() { hot = null; $$('.fx-on').forEach(x => x.classList.remove('fx-on')); $$('.fx-dim').forEach(x => x.classList.remove('fx-dim')); $$('.fx-hot').forEach(x => x.classList.remove('fx-hot')) }
K.slides.forEach(s => { s.querySelectorAll(FX).forEach(x => { if (!x.closest('.ef,.gm')) x.classList.add('fx') }); s.querySelectorAll(MK).forEach(x => x.classList.add('mk'));
  s.addEventListener('pointerover', e => { clearTimeout(tmr); if (!spot || document.body.classList.contains('editing') || $('#stage').matches('.pen')) return; const t = e.target.closest('.fx'); if (t === hot) return; tmr = setTimeout(() => t ? spotOn(s, t) : clear(), t ? 110 : 60) }); s.addEventListener('pointerleave', () => { clearTimeout(tmr); clear() }) });
function spotSet(v) { spot = v; store.set('spot', v); clear(); $('#tSpot').classList.toggle('on', v); document.body.classList.toggle('nospot', !v) } spotSet(spot);
$('#tSpot').onclick = () => { spotSet(!spot); toast(spot ? '마우스를 올린 설명이 또렷해집니다' : '설명 강조를 껐어요') };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey) return; if (e.key.toLowerCase() === 'g') $('#tSpot').click() });

let lastS = K.slides[K.cur]; new MutationObserver(() => { const s = K.slides[K.cur]; if (s !== lastS) { lastS = s; clear(); shut() } }).observe($('#slides'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: false });
/* 해를 넘겨 길어진 날짜도 한 줄로 */
$$('#mg .sc b').forEach(b => { b.style.fontSize = Math.min(108, Math.round(1420 / b.textContent.length)) + 'px'; b.style.whiteSpace = 'nowrap' });
$$('.card h4').forEach(h => h.innerHTML = h.innerHTML.replace(/(\d\.) (?=\d)/g, '$1\u00a0'));

/* 재생 화면 입력칸에 고른 AI 이름 */
window.kxTheme = t => {
  $$('.kx-model').forEach(m => m.textContent = { gpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini' }[t] + ' 스타일');
};
K.applyAi();
})();
