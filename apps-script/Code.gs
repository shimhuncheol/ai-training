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

// 시트 주소의 /d/ 와 /edit 사이 값. 시트에서 직접 Apps Script를 열었다면 비워 두어도 됩니다.
const SHEET_ID = '1gl0ywtK0Cpare6lKb1jD4s0V5wCTBbziixicV8SJuek';
// 회차(session)별로 다른 시트에 모읍니다. 목록에 없는 회차는 위 SHEET_ID 로 갑니다.
const SESSION_SHEETS = {
  teacher: '1nfazKUIj9_vVrPrj1hnHxSA4cOr-6EoAFKRcPC5-KPM'  // 교사용 연수
};
const QUIZ_SHEET = '퀴즈기록';
const TASK_SHEET = '해볼업무';
const VOTE_SHEET = '투표';

function doPost(e) {
  const req = JSON.parse(e.postData.contents);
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
    const who = String(d.name || '이름 없음').slice(0, 40);
    if (isTask) {
      sh.appendRow([new Date(), who, String(d.text || '').slice(0, 1000), d.session || '']);
    } else {
      sh.appendRow([new Date(), who, Number(d.q) || 0, d.a === 'O' ? 'O' : 'X', d.ok === true, d.session || '']);
    }
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// 발표자 화면(결과 버튼)이 읽어 가는 부분
function doGet(e) {
  const session = (e && e.parameter && e.parameter.session) || '';
  if (e && e.parameter && e.parameter.only === 'votes') return out_({ votes: votes_(session) });
  const read = n => {
    const sh = book_(session).getSheetByName(n);
    if (!sh || sh.getLastRow() < 2) return [];
    return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().filter(r => r[1] !== '');
  };
  const quiz = read(QUIZ_SHEET)
    .filter(r => !session || r[5] === session)
    .map(r => ({ t: new Date(r[0]).getTime(), name: r[1], q: r[2], a: r[3], ok: r[4] === true || r[4] === 'TRUE' }));
  const tasks = read(TASK_SHEET)
    .filter(r => !session || r[3] === session)
    .map(r => ({ t: new Date(r[0]).getTime(), name: r[1], text: r[2] }));
  return out_({ quiz: quiz, tasks: tasks, votes: votes_(session) });
}

// ▶ 리허설용: 가상 참여자 8명의 답을 넣어 점수판이 채워지는 모습을 미리 봅니다.
function 시연데이터넣기(session) {
  const sh = sheet_(QUIZ_SHEET, session);
  const answer = ['O', 'X', 'X', 'O', 'O'];
  const names = ['가온초', '나래초', '다솜초', '라온초', '마루초', '바다초', '사랑초', '아름초'];
  names.forEach((n, i) => {
    for (let q = 1; q <= 5; q++) {
      const ok = Math.random() < 0.55 + i * 0.05;
      const a = ok ? answer[q - 1] : (answer[q - 1] === 'O' ? 'X' : 'O');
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
  const id = SESSION_SHEETS[session] || SHEET_ID;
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

function ai_(d) {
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
      max_tokens: 1200,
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
