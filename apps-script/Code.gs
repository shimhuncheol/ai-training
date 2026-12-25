// 2026 안성 학교관리자 직무연수 - 참여 결과 저장용 Apps Script
// '2026 안성 학교관리자 직무연수 · 참여 결과' 구글 시트에서
// 확장 프로그램 > Apps Script 를 열고 이 코드를 통째로 붙여넣은 뒤 웹 앱으로 배포하세요.
//
// 시트 구성
//   실시간 점수판 : 참여 인원·평균·만점, 이름별 ○/× 와 순위 (수식으로 자동)
//   문항별 정답률 : 문항마다 응답 수·정답률과 막대 그래프 (수식으로 자동)
//   퀴즈기록      : 연수 페이지에서 답을 누를 때마다 한 줄씩 쌓임
//   해볼업무      : 마무리 장에서 '제출'을 누르면 쌓임
//   집계          : 점수판 계산용 (손대지 마세요)
//   연수설정      : 지금 연수할 학교, 단축 주소, QR, 저장된 답변 (연수 페이지의 [설정]에서 저장)

// 시트 주소의 /d/ 와 /edit 사이 값. 시트에서 직접 Apps Script를 열었다면 비워 두어도 됩니다.
const SHEET_ID = '1gl0ywtK0Cpare6lKb1jD4s0V5wCTBbziixicV8SJuek';
// 회차(session)별로 다른 시트에 모읍니다. 목록에 없는 회차는 위 SHEET_ID 로 갑니다.
const SESSION_SHEETS = {
  teacher: '1nfazKUIj9_vVrPrj1hnHxSA4cOr-6EoAFKRcPC5-KPM'  // 교사용 연수
};
const QUIZ_SHEET = '퀴즈기록';
const TASK_SHEET = '해볼업무';
const VOTE_SHEET = '투표';
// 교사용 퀴즈 문항을 바꾼 날. 이날 전의 답은 시트에 남기고 점수에서만 뺍니다.
// 문항을 다시 바꾸면 날짜와 문항을 고치고 '교사용_문항바꾸기'를 한 번 실행하세요.
const TEACHER_QUIZ_FROM = [2026, 12, 25];
const TEACHER_QUIZ = [
  ['생성형 AI는 글뿐만 아니라 이미지와 음악도 생성할 수 있다', 'O'],
  ['사실이 아닌 내용을 그럴듯하게 답변하는 현상은?', '할루시네이션'],
  ['ㅍㄹㅍㅌ : AI에게 입력하는 질문이나 명령', '프롬프트'],
  ['AI가 문장을 처리할 때 사용하는 작은 데이터 단위', '토큰'],
  ['AI 서비스와 개발 기업 연결하기', '5개 모두 연결']
];

function doPost(e) {
  const req = JSON.parse(e.postData.contents);
  if (req.type === 'setup' || req.type === 'prep' || req.type === 'key' || req.type === 'firstpw') return out_(admin_(req));
  if (req.type === 'ai') return out_(ai_(req));   // AI 바로 실행은 잠금 없이 (여러 명 동시 사용)
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = req;
    if (d.type === 'vote') {
      const ok = ['gpt', 'claude', 'gemini'].indexOf(d.choice) > -1;
      if (ok) sheet_(VOTE_SHEET, d.session).appendRow([new Date(), String(d.voter || '').slice(0, 40), d.choice, d.session || '', String(d.name || '').slice(0, 40)]);
      return out_({ ok: ok });
    }
    const isTask = d.type === 'task';
    const sh = sheet_(isTask ? TASK_SHEET : QUIZ_SHEET, d.session);
    const who = text_(d.name || '이름 없음', 40);
    if (isTask) {
      sh.appendRow([new Date(), who, text_(d.text, 1000), d.session || '']);
    } else {
      sh.appendRow([new Date(), who, Number(d.q) || 0, text_(d.a, 120), d.ok === true, d.session || '']);
    }
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// 참여자가 적은 글이 시트 수식으로 실행되지 않게 합니다.
function text_(v, n) {
  const s = String(v || '').slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// 발표자 화면(결과 버튼)이 읽어 가는 부분
function doGet(e) {
  const session = (e && e.parameter && e.parameter.session) || '';
  if (e && e.parameter && e.parameter.only === 'votes') return out_({ votes: votes_(session) });
  if (e && e.parameter && e.parameter.only === 'setup') return out_(setupRead_(session));
  const read = n => {
    const sh = book_(session).getSheetByName(n);
    if (!sh || sh.getLastRow() < 2) return [];
    return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().filter(r => r[1] !== '');
  };
  const f = TEACHER_QUIZ_FROM;
  const from = String(session).split(':')[0] === 'teacher' ? Date.parse(f[0] + '-' + f[1] + '-' + f[2] + ' 00:00 GMT+0900') : 0;
  const quiz = read(QUIZ_SHEET)
    .filter(r => (!session || r[5] === session) && new Date(r[0]).getTime() >= from)
    .map(r => ({ t: new Date(r[0]).getTime(), name: r[1], q: r[2], a: r[3], ok: r[4] === true || r[4] === 'TRUE' }));
  const tasks = read(TASK_SHEET)
    .filter(r => !session || r[3] === session)
    .map(r => ({ t: new Date(r[0]).getTime(), name: r[1], text: r[2] }));
  return out_({ quiz: quiz, tasks: tasks, votes: votes_(session) });
}

// ▶ 리허설용: 가상 참여자 8명의 답을 넣어 점수판이 채워지는 모습을 미리 봅니다.
function 시연데이터넣기(session) {
  const sh = sheet_(QUIZ_SHEET, session);
  const answer = session === 'teacher' ? TEACHER_QUIZ.map(x => x[1]) : ['O', 'X', 'X', 'O', 'O'];
  const names = ['가온초', '나래초', '다솜초', '라온초', '마루초', '바다초', '사랑초', '아름초'];
  names.forEach((n, i) => {
    for (let q = 1; q <= 5; q++) {
      const ok = Math.random() < 0.55 + i * 0.05;
      const a = ok ? answer[q - 1] : (answer[q - 1] === 'O' ? 'X' : answer[q - 1] === 'X' ? 'O' : '오답');
      sh.appendRow([new Date(), n, q, a, ok, 'rehearsal']);
    }
  });
}

// ▶ 연수 시작 전: 퀴즈기록과 해볼업무를 모두 지웁니다. (점수판은 자동으로 비워져요)
function 기록지우기(session) {
  [QUIZ_SHEET, TASK_SHEET, VOTE_SHEET].forEach(n => {
    const sh = sheet_(n, session);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
  });
}

// ▶ 교사용 연수 시트에서 리허설·초기화
function 교사용_시연데이터넣기() { 시연데이터넣기('teacher'); }
function 교사용_기록지우기() { 기록지우기('teacher'); }

// ▶ 문항을 바꾼 뒤 한 번: 교사용 시트의 문항 이름과 점수 계산을 새 문항에 맞춥니다. (기록은 지우지 않음)
function 교사용_문항바꾸기() {
  const ss = book_('teacher');
  setupSheet_('teacher');
  ss.getSheetByName('문항별 정답률').getRange(2, 2, TEACHER_QUIZ.length, 2).setValues(TEACHER_QUIZ);
  scoreFormulas_(ss);
}

function sheet_(name, session) {
  const ss = book_(session);
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(name === QUIZ_SHEET
      ? ['시각', '이름', '문항', '답', '정답여부', '회차']
      : name === VOTE_SHEET ? ['시각', '참여자', '선택', '회차', '이름']
      : ['시각', '이름', '내용', '회차']);
  }
  return sh;
}

function book_(session) {
  const id = SESSION_SHEETS[String(session || '').split(':')[0]] || SHEET_ID;   // 'teacher:수원동신초' 도 교사용 시트로
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ───────── AI 바로 실행 (교사용 1-1 장) ─────────
// API 키는 이 코드에 쓰지 않습니다. 프로젝트 설정(톱니바퀴) > 스크립트 속성에
//   속성: ANTHROPIC_API_KEY   값: sk-ant-로 시작하는 키
// 를 추가하세요. 키는 웹페이지로 나가지 않습니다.
const AI_MODEL = 'claude-haiku-5-5';
const AI_DAILY_LIMIT = 600;    // 하루 최대 호출 수 (넘으면 멈춤)
const AI_MAX_CHARS = 12000;    // 한 번에 보낼 수 있는 글자 수
const AI_SYSTEM = '당신은 한국 초등학교 교사의 학교 업무를 돕는 조수입니다. 한국어로, 읽기 쉽게 간결하게 답합니다. 표가 필요하면 마크다운 표 대신 줄과 기호로 정리합니다.';

function ai_(d, maxTokens) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('ANTHROPIC_API_KEY');
  if (!key) return { ok: false, error: 'AI 연결이 아직 설정되지 않았어요. Claude·ChatGPT·Gemini에 붙여넣어 해 보세요.' };
  const text = String(d.prompt || '').slice(0, AI_MAX_CHARS);
  if (!text.trim()) return { ok: false, error: '보낼 내용이 없어요.' };

  const day = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  let n;
  try {
    n = Number(props.getProperty('AI_COUNT_' + day) || 0) + 1;
    if (n > AI_DAILY_LIMIT) return { ok: false, error: '오늘 쓸 수 있는 AI 횟수를 모두 썼어요. Claude·ChatGPT·Gemini에서 직접 해 보세요.' };
    props.setProperty('AI_COUNT_' + day, String(n));
  } finally {
    lock.releaseLock();
  }

  const res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    payload: JSON.stringify({
      model: AI_MODEL,
      max_tokens: maxTokens || 1200,
      system: AI_SYSTEM,
      messages: [{ role: 'user', content: text }]
    })
  });
  const code = res.getResponseCode();
  let j = {};
  try { j = JSON.parse(res.getContentText() || '{}'); } catch (err) {}
  if (code !== 200) {
    console.warn('AI 오류', code, res.getContentText().slice(0, 500));
    return { ok: false, error: '지금은 AI가 답하지 못했어요 (' + code + '). 잠시 뒤 다시 누르거나 직접 붙여넣어 해 보세요.' };
  }
  const out = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
  return { ok: true, text: out, model: AI_MODEL, count: n };
}

// ▶ 연결 확인: 이 함수를 실행하면 실행 로그에 AI 답이 나옵니다. (처음 한 번 권한 허용)
function AI연결테스트() {
  const r = ai_({ prompt: '안녕하세요. 연결 확인입니다. 한 문장으로 답해 주세요.' });
  console.log(JSON.stringify(r));
}

// ▶ 오늘 AI 사용 횟수 보기
function AI사용횟수() {
  const day = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
  console.log(day + ' : ' + (PropertiesService.getScriptProperties().getProperty('AI_COUNT_' + day) || 0) + '회');
}

// ───────── 많이 쓰는 AI 투표 (교사용 준비 장) ─────────
// 한 사람(브라우저)이 여러 번 누르면 마지막 선택만 셉니다.
function votes_(session) {
  const sh = book_(session).getSheetByName(VOTE_SHEET);
  const c = { gpt: 0, claude: 0, gemini: 0 };
  if (!sh || sh.getLastRow() < 2) return c;
  const last = {};
  sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(r => {
    if (session && r[3] !== session) return;
    if (r[1]) last[r[1]] = r[2];
  });
  Object.keys(last).forEach(k => { if (c[last[k]] !== undefined) c[last[k]]++; });
  return c;
}

// ───────── 연수 설정 · 저장된 답변 (교사용) ─────────
// 학교 이름, 단축 주소, 출석·만족도 QR, 미리 저장한 답변을 '연수설정' 탭에 둡니다.
// 저장하려면 강사 비밀번호가 필요합니다. 프로젝트 설정 > 스크립트 속성에
//   속성: KIT_PASSWORD   값: 정한 비밀번호
// 를 추가하세요. 비밀번호는 시트나 웹페이지에 나오지 않습니다.
const SETUP_SHEET = '연수설정';

function setupSheet_(session) {
  const ss = book_(session);
  let sh = ss.getSheetByName(SETUP_SHEET);
  if (!sh) {
    sh = ss.insertSheet(SETUP_SHEET);
    sh.getRange('A1:B1').setValues([['지금 회차', String(session).split(':')[0]]]);
  }
  return sh;
}

function setupRead_(session) {
  const sh = book_(session).getSheetByName(SETUP_SHEET);
  const o = { setup: null, replays: {} };
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(r => {
    if (!r[1]) return;
    try {
      const v = JSON.parse(r[1]);
      if (r[0] === '설정') o.setup = v;
      else if (String(r[0]).indexOf('답변:') === 0) o.replays[String(r[0]).slice(3)] = v;
    } catch (err) {}
  });
  return o;
}

function setupPut_(sh, key, value) {
  const n = Math.max(sh.getLastRow(), 1);
  const keys = sh.getRange(1, 1, n, 1).getValues().map(r => r[0]);
  const i = keys.indexOf(key);
  const row = i < 0 ? n + 1 : i + 1;
  const text = value === null ? '' : JSON.stringify(value);
  if (text.length > 49000) throw new Error('내용이 너무 깁니다');
  sh.getRange(row, 1, 1, 2).setNumberFormat('@').setValues([[key, text]]);
}

// 숏.한국에 본인 주소를 새로 만듭니다. 키는 스크립트 속성 SHORT_KEY (숏.한국 프로필에서 발급)
const KIT_PAGE = 'https://shimhuncheol.github.io/ai-training/';
function short_(url) {
  const m = String(url || '').trim().match(/^(?:https?:\/\/)?숏\.한국\/([^\/\s]+)\/([0-9A-Za-z가-힣_-]{1,40})\/?$/);
  if (!m) return { ok: false, error: '주소를 숏.한국/심훈철/학교이름 모양으로 적어 주세요.' };
  const key = PropertiesService.getScriptProperties().getProperty('SHORT_KEY');
  if (!key) return { ok: false, code: 'nokey', error: '아래 숏.한국 키를 먼저 저장해 주세요.' };
  try {
    const res = UrlFetchApp.fetch('https://xn--0p4b.xn--3e0b707e/api/v1/shorten', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + key.trim() },
      payload: JSON.stringify({ original_url: KIT_PAGE, custom_code: m[2] })
    });
    const code = res.getResponseCode();
    let j = {};
    try { j = JSON.parse(res.getContentText()); } catch (err) {}
    if (code === 201 && j.data && !j.data.is_temp) return { ok: true, made: true, url: '숏.한국/' + (j.data.username || m[1]) + '/' + (j.data.code || m[2]) };
    if (/이미 사용/.test(j.message || '')) return { ok: true, made: false, url: '숏.한국/' + m[1] + '/' + m[2] };
    if (code === 401) return { ok: false, error: '숏.한국 API 키가 맞지 않아요. 새로 발급해 SHORT_KEY를 바꿔 주세요.' };
    return { ok: false, error: '숏.한국 답: ' + String(j.message || code).slice(0, 120) };
  } catch (err) {
    return { ok: false, error: '숏.한국에 연결하지 못했어요.' };
  }
}

// 비밀번호가 없을 때 한 번만, 아래 시각까지만 연수 페이지의 [설정]에서 정할 수 있습니다.
const FIRST_PW_UNTIL = Date.parse('Dec 26 2026 23:59:00 GMT+0900');
function firstPw_(v) {
  v = String(v || '');
  if (v.length < 8 || v.length > 60) return { ok: false, error: '비밀번호는 8자 이상으로 정해 주세요.' };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('KIT_PASSWORD')) return { ok: false, error: '비밀번호가 이미 정해져 있어요.' };
    props.setProperty('KIT_PASSWORD', v);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

// 숏.한국 키를 확인한 뒤 스크립트 속성에 보관합니다. 키는 페이지로 돌려보내지 않습니다.
function key_(k) {
  const props = PropertiesService.getScriptProperties();
  k = String(k || '').trim();
  if (!k) return { ok: true, hasKey: !!props.getProperty('SHORT_KEY') };
  if (!/^sk_short_[\w-]{8,200}$/.test(k)) return { ok: false, error: '숏.한국 키는 sk_short_ 로 시작해요. 다시 복사해 주세요.' };
  try {
    const res = UrlFetchApp.fetch('https://xn--0p4b.xn--3e0b707e/api/v1/shorten', { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + k } });
    if (res.getResponseCode() !== 200) return { ok: false, error: '숏.한국에서 이 키를 확인하지 못했어요. 새로 발급해 주세요.' };
    const m = res.getContentText().match(/"username"\s*:\s*"([^"]+)"/);
    props.setProperty('SHORT_KEY', k);
    return { ok: true, hasKey: true, name: m ? JSON.parse('"' + m[1] + '"') : '' };
  } catch (err) {
    return { ok: false, error: '숏.한국에 연결하지 못했어요.' };
  }
}

function admin_(d) {
  const pw = PropertiesService.getScriptProperties().getProperty('KIT_PASSWORD');
  const first = !pw && Date.now() < FIRST_PW_UNTIL;
  if (d.type === 'firstpw') return first ? firstPw_(d.pw) : { ok: false, error: pw ? '비밀번호가 이미 정해져 있어요.' : '첫 비밀번호를 정하는 기간이 지났어요. 스크립트 속성에 KIT_PASSWORD를 넣어 주세요.' };
  if (!pw) return { ok: false, code: 'nopw', first: first, error: '강사 비밀번호가 아직 정해지지 않았어요.' };
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('pwfail') || 0);
  if (fails >= 20) return { ok: false, error: '비밀번호를 여러 번 틀렸어요. 한 시간 뒤에 다시 해 주세요.' };
  if (String(d.pw || '') !== pw) {
    cache.put('pwfail', String(fails + 1), 3600);
    return { ok: false, code: 'badpw', error: '비밀번호가 맞지 않아요.' };
  }
  if (d.type === 'key') return key_(d.key);
  if (d.type === 'prep') return ai_({ prompt: d.prompt }, 2500);

  const base = String(d.session || 'teacher').split(':')[0];
  if (!SESSION_SHEETS[base]) return { ok: false, error: '교사용 연수에서만 쓸 수 있어요.' };
  // 주소를 못 만들면 전에 쓰던 주소를 그대로 둡니다. (안 열리는 주소가 화면에 나오지 않게)
  const short = d.short && d.setup ? short_(d.setup.url) : null;
  if (short) d.setup.url = short.ok ? short.url : String(d.oldUrl || '');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = setupSheet_(base);
    if (d.setup) {
      const s = d.setup, cut = (v, n) => String(v || '').slice(0, n);
      const img = v => /^data:image\/(png|jpeg|webp);base64,/.test(String(v || '')) ? String(v) : '';
      const link = v => /^https?:\/\//.test(String(v || '')) ? cut(v, 500) : '';
      const school = cut(s.school, 40).trim();
      const v = { school: school, url: cut(s.url, 100), attImg: img(s.attImg), attUrl: link(s.attUrl), attAt: cut(s.attAt, 20), surImg: img(s.surImg), surUrl: link(s.surUrl), at: Date.now() };
      setupPut_(sh, '설정', v);
      sh.getRange('B1').setNumberFormat('@').setValue(school ? base + ':' + school : base);
      scoreFormulas_(book_(base));
    }
    if (d.replays) Object.keys(d.replays).slice(0, 30).forEach(k => {
      if (/^u\d{2}$/.test(k)) setupPut_(sh, '답변:' + k, d.replays[k]);
    });
    return Object.assign({ ok: true, short: short }, setupRead_(base));
  } catch (err) {
    return { ok: false, error: '저장하지 못했어요: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}

// 점수판이 '연수설정' B1의 회차만 모으게 합니다. (다른 학교 기록은 지우지 않고 그대로 남음)
function scoreFormulas_(ss) {
  const sh = ss.getSheetByName('집계');
  if (!sh) return;
  const now = "'" + SETUP_SHEET + "'!$B$1", q = "'" + QUIZ_SHEET + "'!";
  const day = '>=DATE(' + TEACHER_QUIZ_FROM.join(',') + ')';
  const had = sh.getRange('A2').getFormula();
  if (had.indexOf(SETUP_SHEET) > -1 && had.replace(/\s/g, '').indexOf(day) > -1) return;
  sh.getRange('A2').setFormula('=IFERROR(SORT(UNIQUE(FILTER(' + q + 'B2:B,' + q + 'B2:B<>"",' + q + 'F2:F=' + now + ',' + q + 'A2:A' + day + '))),"")');
  const rows = [];
  for (let r = 2; r <= 101; r++) {
    rows.push(['B', 'C', 'D', 'E', 'F'].map(c =>
      '=IF($A' + r + '="","",IFERROR(LET(f,FILTER(' + q + '$E$2:$E,' + q + '$B$2:$B=$A' + r + ',' + q + '$C$2:$C=' + c + '$1,' + q + '$F$2:$F=' + now + ',' + q + '$A$2:$A' + day + '),IF(INDEX(f,ROWS(f)),"○","×")),""))'));
  }
  sh.getRange('B2:F101').setFormulas(rows);
}
