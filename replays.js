/* 실습 답변 저장본
   - text: 글 답변. 날짜는 {{+1:K}}처럼 적어 두면 연수하는 날 기준으로 바뀝니다. (형식: F S s R K k T)
   - html: 결과물이 화면인 실습. 오른쪽에 실제로 작동하는 미리보기가 뜹니다.
   - cues: 설명 포인트. re에 맞는 줄까지 답이 나오면 멈추고 t를 강조합니다.
   - media: 이미지·영상 결과물 파일 (예: 'img/replay/u22.jpg', 'img/replay/u25.mp4') */
window.KIT_REPLAYS = (() => {
const BY = { by: 'Claude Opus 5.6', at: '2026-12-25' };
const T = (text, cues) => ({ ...BY, text, cues });
const H = (html, intro, cues, chain) => ({ ...BY, html, intro, cues, chain });

const text = {
u11: T(`## 2027학년도 영재교육원 선발 안내 요약

구리남양주교육지원청부설영재교육원이 2027학년도 영재교육대상자를 선발하니, 희망 학생이 기한 안에 지원하도록 안내해 달라는 공문입니다.

**지원 자격**
- 2027년 3월 기준 관내 초3~6학년, 중1~2학년 재학 예정 학생
- 관내에 거주하는 2013~2018년 출생 학교 밖 청소년

**주요 일정**
- 온라인 지원: {{+1:F}} ~ {{+5:S}} 23:59
- 교사 추천: {{+6:S}} ~ {{+8:S}}
- 온라인 선교육: {{+10:S}} ~ {{+30:S}}, 15차시
- 선발평가: {{+39~6:F}} 10:00 예정
- 최종 발표: {{+52:F}} 17:00 이후 예정

**학교에서 챙길 일**
- 지원 학생 명단을 확인하고 누락이 없도록 추천
- 추천 대상자는 학교장 내부 결재
- 사회통합전형은 증빙 확인 후 학교장확인서 첨부

문의: 070-4742-1955`, [
 { re: '공문입니다', t: '세 쪽짜리 공문이 한 문장이 됐습니다. 무엇을 해 달라는 공문인지부터 나옵니다.' },
 { re: '최종 발표', t: '표 안에 흩어진 날짜를 알아서 골라 줄로 정리했습니다. 날짜는 원문과 꼭 맞춰 보세요.' },
 { re: '문의', t: '길고 고르게 정리됐지만, 누구에게 필요한 요약인지는 빠져 있습니다. 다음 장에서 한 줄을 더합니다.' }]),

u12: T(`1. 학생 지원은 **{{+1:S}}~{{+5:S}} 23:59**까지입니다. 희망 학생에게 GED 시스템 지원 방법과 마감을 먼저 알려 주세요.
2. **{{+6:S}}~{{+8:S}}**에는 우리 반 지원 학생을 확인하고, 추천 대상자를 내부 결재한 뒤 GED 시스템에서 추천합니다.
3. 사회통합전형 학생이 있으면 증빙 서류를 확인하고, 학교장확인서를 작성·스캔해 추천할 때 PDF로 첨부합니다.

| 날짜 | 할 일 | 누가 |
|---|---|---|
| {{+1:S}}~{{+5:S}} | 온라인 지원 | 학생 |
| {{+6:S}}~{{+8:S}} | 명단 확인, 내부 결재, 추천 | **담임** |
| {{+9:S}} 17:00 | 선교육 오리엔테이션 | 학생·학부모 |
| {{+10:S}}~{{+30:S}} | 온라인 선교육 15차시 | 학생 |
| {{+39~6:S}} 10:00 | 선발평가 | 학생 |`, [
 { re: '^3\\.', t: '"나는 담임교사야" 한마디로 학생이 할 일과 담임이 할 일이 갈렸습니다.' },
 { re: '명단 확인, 내부', t: '"일정은 표로"라고 했더니 표가 됐습니다. 모양을 말하면 그 모양으로 나옵니다.' },
 { re: '선발평가', t: '3줄이라고 정했더니 딱 3줄입니다. 대상, 분량, 모양 세 가지만 더했습니다.' }]),

u13: T(`학부모님, 안녕하세요.

2027학년도 구리남양주 영재교육원 학생 선발을 안내드립니다. 대상은 내년 3월 기준 관내 초3~6학년, 중1~2학년 재학 예정 학생입니다.

희망하는 학생은 **{{+1:K}}부터 {{+5:K}} 밤 11시 59분까지** GED 시스템에 학생 아이디로 로그인해 지원해 주세요. 마감 뒤에는 지원할 수 없고, 이중 지원도 되지 않습니다.

지원한 뒤 온라인 선교육 15차시를 이수해야 선발평가를 볼 수 있습니다.

궁금한 점은 담임에게 편하게 말씀해 주세요. 고맙습니다.`, [
 { re: '안녕하세요', t: '같은 공문인데 이번에는 인사로 시작합니다. 읽는 사람이 학부모로 바뀌었기 때문입니다.' },
 { re: '밤 11시', t: '"지원 기간은 굵게"가 그대로 들어갔습니다. 학부모가 놓치면 안 되는 정보입니다.' },
 { re: '고맙습니다', t: '보내기 전에 날짜와 시간만 원문과 맞춰 보세요. 이 확인은 사람이 합니다.' }]),

u14: T(`구리남양주 영재교육원의 2027학년도 선발 공문을 직접 확인할 수 없어서, 정확한 날짜는 말씀드리기 어렵습니다. 보통의 영재교육원 선발을 기준으로 하면 이런 흐름입니다.

1. **안내:** 선발 요강을 학생과 학부모에게 알리기
2. **지원 확인:** GED 시스템에서 지원 학생 확인하기
3. **추천:** 교사 추천서 작성, 학교 추천 절차 진행하기
4. **서류:** 필요한 증빙 서류 확인하고 제출하기

시기는 해마다 다르지만 대체로 가을에서 겨울 사이에 지원과 추천이 이루어집니다. 학교추천위원회를 여는지, 추천서가 필요한지도 기관마다 다릅니다.

정확한 일정은 올해 공문이나 선발 요강을 확인하시는 것이 안전합니다. 공문 내용을 붙여넣어 주시면 담임교사가 할 일만 날짜순으로 정리해 드리겠습니다.`, [
 { re: '어렵습니다', t: '모른다고 먼저 말한 것은 좋은 답입니다. 모델에 따라 없는 날짜를 자신 있게 지어내기도 합니다.' },
 { re: '추천서', t: '그럴듯하지만 올해 공문과 다릅니다. 올해는 학교추천위원회를 생략합니다.' },
 { re: '붙여넣어', t: 'AI도 자료를 달라고 합니다. 그래서 자료를 주고 묻는 NotebookLM으로 넘어갑니다.' }]),

u15: T(`담임교사가 챙길 일을 날짜순으로 정리했습니다.

- **{{+1:S}}~{{+5:S}}** 희망 학생에게 온라인 지원 안내. 마감은 {{+5:S}} 23:59이고, 이후에는 지원할 수 없습니다.
- **{{+6:S}}~{{+8:S}}** GED 시스템에서 지원 학생 명단 확인, 추천 대상자 학교장 내부 결재, 교사 추천
- **{{+9:S}}** 17:00~17:30 선교육 오리엔테이션 참석 권장 안내
- **{{+10:S}}~{{+30:S}}** 선교육 15차시를 마쳤는지 확인하도록 안내
- **{{+37:S}}** 09:00부터 수험표를 출력하도록 안내

이 가운데 담임이 **반드시 처리해야 하는 일**은 {{+6:S}}~{{+8:S}}의 추천입니다.

근거: 공문 2번 '나. 선발 절차 및 일정', '다. 교사 추천 유의사항'`, [
 { re: '교사 추천$', t: '앞 장에서는 "대체로 가을에서 겨울"이었는데, 이번에는 날짜가 정확히 나옵니다.' },
 { re: '반드시', t: '할 일이 여럿이어도 꼭 해야 하는 일을 따로 짚어 줍니다.' },
 { re: '근거', t: 'NotebookLM에서는 이 자리에 번호가 붙고, 누르면 공문의 그 문장으로 이동합니다.' }]),

u16: T(`**확인할 것**
학생이 제출한 사회통합전형 증빙 서류를 담임 또는 영재업무담당교사가 확인합니다.

**올리는 순서**
1. [붙임2] 학교장확인서를 작성합니다.
2. 작성한 확인서를 스캔해 PDF로 만듭니다.
3. GED 시스템에서 교사 추천을 할 때 이 PDF를 첨부합니다. (추천 기간 {{+6:S}}~{{+8:S}})

**주의:** 증빙 서류 원본은 올리지 않고 **학교에서 자체 보관**합니다.

근거: 공문 2번 '다. 교사 추천 유의사항' 3)`, [
 { re: '^3\\.', t: '공문의 긴 한 문장이 순서 있는 세 단계가 됐습니다.' },
 { re: '자체 보관', t: '올리는 것은 확인서, 보관하는 것은 증빙 서류입니다. 헷갈리기 쉬운 부분입니다.' }]),

u17: T(`**볼 수 없습니다.** 선교육을 이수한 학생만 선발평가 응시 대상이 됩니다.

근거 문장은 일정표의 '선발평가 응시대상자 안내' 칸에 있습니다.

> • 대상: 선교육 이수 학생

선교육은 {{+10:S}}~{{+30:S}}에 동영상 15차시로 진행됩니다. 다만 몇 차시를 들어야 이수로 인정하는지는 이 공문에 나오지 않습니다. {{+9:S}} 오리엔테이션에서 이수 조건을 안내한다고 되어 있습니다.`, [
 { re: '볼 수 없습니다', t: '예, 아니요가 먼저 나옵니다.' },
 { re: '이수 학생', t: '"근거 문장도 알려줘" 한마디로 원문이 따라왔습니다. 이제 눈으로 확인할 수 있습니다.' },
 { re: '나오지 않습니다', t: '자료에 없는 것은 없다고 답합니다. 자료를 주고 물을 때의 큰 장점입니다.' }]),

u21: T(`**1장**
제목: 2027 영재교육원, 도전할 친구를 찾아요
본문: 초3~6, 중1~2 재학 예정 학생이라면 지원할 수 있어요.
구리남양주에 사는 학교 밖 청소년도 가능해요.

**2장**
제목: 지원은 {{+5:k}} 밤까지
본문: {{+1:S}}~{{+5:S}} 23:59, GED 시스템에서 학생 아이디로!
마감 뒤 지원과 이중 지원은 할 수 없어요.

**3장**
제목: 선교육 15차시, 꼭 들어요
본문: {{+10:S}}~{{+30:S}} 온라인 동영상으로 배워요.
이수한 학생만 선발평가를 볼 수 있어요.

**4장**
제목: 선발평가는 {{+39~6:k}}
본문: 장소와 시간은 수험표에서 확인해요.
최종 발표는 {{+52:k}} 오후 5시 이후예요.`, [
 { re: '학교 밖', t: '공문 말투가 학부모에게 건네는 말로 바뀌었습니다.' },
 { re: '이중 지원은', t: '제목 1줄, 본문 2줄. 정해 준 분량이 그대로 지켜졌습니다. 캔바에 바로 옮길 수 있습니다.' },
 { re: '최종 발표', t: '4장 안에 자격, 지원, 선교육, 평가가 순서대로 들어갔습니다.' }]),

u23: T(`**1장**
제목: 학예발표회에 초대합니다
본문: {{+14~6:K}}, 아이들이 준비한 무대가 열려요.
함께 오셔서 큰 박수를 보내 주세요.

**2장**
제목: 시작 시간은 [시간]
본문: 공연 10분 전까지 자리에 앉아 주세요.
학년별 순서는 가정통신문을 확인해 주세요.

**3장**
제목: 장소는 [장소]
본문: 정문으로 들어와 안내 표지를 따라 주세요.
실내화를 챙겨 오시면 좋아요.

**4장**
제목: 주차 공간이 넉넉하지 않아요
본문: 되도록 걸어오시거나 대중교통을 이용해 주세요.
주차 장소: [주차 안내]

[ ] 표시한 시간, 장소, 주차 안내는 알려 주신 내용이 없어 비워 두었습니다. 실내화와 입장 방법도 학교에 맞게 고쳐 주세요.`, [
 { re: '큰 박수', t: '한 번 만든 형식은 주제만 바꿔 다시 쓸 수 있습니다.' },
 { re: '비워 두었습니다', t: '모르는 것은 지어내지 않고 빈칸으로 남겼습니다. 빈칸은 선생님이 채웁니다.' }]),

u24: T(`**영어 프롬프트 (Flow에 붙여넣기)**

> Photorealistic live-action footage, 8 seconds, shot on a 35mm lens. In a bright elementary school science room, three curious children gather around a wooden table with a microscope, a small wheeled robot and a jar of leaves. The camera starts wide and slowly pushes in as one child looks up from the microscope with a surprised smile. Soft morning light through tall windows, shallow depth of field, natural colors. Sound: quiet classroom ambience, a soft robot whir, light hopeful piano. No text, no captions, no logos.

**한국어 설명**

- **장면:** 밝은 과학실, 현미경과 작은 로봇 앞에 모인 아이 셋
- **카메라:** 넓게 시작해 천천히 다가가기
- **조명:** 큰 창으로 드는 부드러운 아침 빛
- **소리:** 조용한 교실 소리, 로봇 작동음, 밝은 피아노
- **글자:** 넣지 않음. 제목은 편집할 때 얹기`, [
 { re: 'Photorealistic', t: '우리는 한국어로 부탁했고, 영상 도구가 잘 알아듣는 영어로 바꿔 줬습니다.' },
 { re: '소리:', t: '장면, 카메라, 조명, 소리. 영상 프롬프트는 이 네 가지만 기억하면 됩니다.' },
 { re: '글자:', t: '영상 속 한글은 잘 깨지니 글자는 나중에 얹습니다.' }]),
};

/* ---------- 결과물 화면 ---------- */
const deck = o => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>2027 영재교육원 안내</title>
<style>
  :root { --bg: ${o.teal ? '#0f4c4f' : '#ffffff'}; --ink: ${o.teal ? '#ffffff' : '#141414'}; --sub: ${o.teal ? '#bfe3df' : '#5f6368'}; --point: ${o.teal ? '#ffd166' : '#1a73e8'}; }
  * { box-sizing: border-box; margin: 0 }
  body { height: 100vh; overflow: hidden; background: var(--bg); color: var(--ink); font-family: "Noto Sans KR", "Malgun Gothic", sans-serif }
  .page { position: absolute; inset: 0; display: none; flex-direction: column; justify-content: center; padding: 0 9vw; gap: 2.6vh }
  .page.on { display: flex; animation: up .5s both }
  @keyframes up { from { opacity: 0; transform: translateY(24px) } }
  small { font-size: ${o.teal ? 3 : 2.5}vw; color: var(--point); font-weight: 700 }
  h1 { font-size: ${o.teal ? 8 : 6.2}vw; line-height: 1.22; letter-spacing: -.03em; word-break: keep-all }
  p { font-size: ${o.teal ? 3.5 : 2.8}vw; color: var(--sub); line-height: 1.5; word-break: keep-all }
  .no { position: absolute; right: 3vw; bottom: 3vh; font-size: 2vw; color: var(--sub) }
  .ox { display: flex; gap: 2vw } .ox button { width: 16vw; height: 11vw; font: 700 6vw sans-serif; border: 0; border-radius: 2vw; background: var(--point); color: var(--bg); cursor: pointer }
  .teams { position: absolute; left: 0; right: 0; bottom: 9vh; display: flex; justify-content: center; gap: 1.6vw }
  .teams div { background: rgba(255,255,255,.14); border-radius: 1.2vw; padding: 1vw 1.4vw; font-size: 2vw; display: flex; align-items: center; gap: .8vw }
  .teams button { width: 3.2vw; height: 3.2vw; border: 0; border-radius: 50%; font-size: 2vw; cursor: pointer }
</style>
</head>
<body>
<script>
  // 장마다 핵심 한 문장
  const pages = [
    ['우리 반 안내', '2027 영재교육원 학생을 모집해요', '{{+0:K}}'],
    ['누가', '초3~6, 중1~2가 될 학생이면 지원할 수 있어요', '2027년 3월 기준, 구리남양주 관내'],
    ['언제', '{{+5:k}} 밤 11시 59분까지 지원해요', '{{+1:K}}부터, GED 시스템에서 학생 아이디로'],
    ['꼭!', '선교육 15차시를 다 들어야 해요', '{{+10:k}} ~ {{+30:k}} 온라인 동영상'],
    ['평가', '선발평가는 {{+39~6:K}}', '수험표는 {{+37:k}} 아침 9시부터 출력해요'],
    ['발표', '결과는 {{+52:k}}에 나와요', '${o.ask ? '문의: 담임 선생님' : 'GED 시스템에서 확인해요'}'],
  ];
${o.quiz ? `  // OX 퀴즈 5문항: 문제, 정답, 근거 문장
  const quiz = [
    ['마감 다음 날에도 지원할 수 있다.', 'X', '지원 마감 시간 이후 지원 불가'],
    ['두 곳에 이중으로 지원할 수 없다.', 'O', '이중 지원 불가'],
    ['지원은 부모님 아이디로 한다.', 'X', '학생 아이디로 로그인 후 지원'],
    ['선교육은 모두 15차시다.', 'O', '선교육(15차시) 개별 참여'],
    ['평가 장소는 수험표에서 확인한다.', 'O', '장소 및 일정은 수험표에서 확인'],
  ];
` : ''}
  const html = pages.map(p => '<small>' + p[0] + '</small><h1>' + p[1] + '</h1><p>' + p[2] + '</p>');
${o.quiz ? `  quiz.forEach((q, i) => html.push('<small>OX 퀴즈 ' + (i + 1) + '</small><h1>' + q[0] + '</h1><div class="ox"><button data-q="' + i + '">O</button><button data-q="' + i + '">X</button></div><p id="a' + i + '">&nbsp;</p>'));
  document.addEventListener('click', e => {
    const i = e.target.dataset.q; if (i === undefined) return;
    const ok = e.target.textContent === quiz[i][1];
    document.getElementById('a' + i).textContent = (ok ? '정답! ' : '아쉬워요. 정답은 ' + quiz[i][1] + '. ') + '근거: ' + quiz[i][2];
  });
` : ''}
  document.body.insertAdjacentHTML('beforeend', html.map((h, i) => '<section class="page">' + h + '<span class="no">' + (i + 1) + ' / ' + html.length + '</span></section>').join(''));
${o.team ? `  // 팀별 점수판
  const score = [0, 0, 0, 0];
  const board = document.createElement('div'); board.className = 'teams'; document.body.append(board);
  const draw = () => board.innerHTML = score.map((s, i) => '<div>' + (i + 1) + '팀 <button data-t="' + i + '" data-d="-1">-</button><b>' + s + '</b><button data-t="' + i + '" data-d="1">+</button></div>').join('');
  board.onclick = e => { const { t, d } = e.target.dataset; if (t) { score[t] = Math.max(0, score[t] + Number(d)); draw() } };
  draw();
` : ''}
  // 키보드 방향키로 넘기기
  const all = [...document.querySelectorAll('.page')]; let now = ${o.start || 0};
  const show = n => { now = Math.max(0, Math.min(all.length - 1, n)); all.forEach((p, i) => p.classList.toggle('on', i === now)) };
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(now + 1); if (e.key === 'ArrowLeft') show(now - 1) });
  addEventListener('message', e => { if (e.data === 'next') show(now + 1); if (e.data === 'prev') show(now - 1) });
  show(now);
<\/script>
</body>
</html>`;

const motion = o => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>영재교육원 일정 모션그래픽</title>
<style>
  * { box-sizing: border-box; margin: 0 }
  body { height: 100vh; overflow: hidden; background: #0b0b0b; color: #fff; font-family: "Noto Sans KR", "Malgun Gothic", sans-serif }
  .scene { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding: 0 8vw; visibility: hidden }
  .scene.on { visibility: visible }
  .line { width: 0; height: .9vw; background: #22c55e; margin-bottom: 3vh }
  .big { font-size: 11vw; font-weight: 800; letter-spacing: -.05em; line-height: 1.1; white-space: nowrap }
  .big span { display: inline-block }
  .sub { font-size: 3.4vw; color: #d4d4d4; margin-top: 2.4vh; word-break: keep-all }
  .on .line { animation: grow .5s .1s cubic-bezier(.2,.8,.2,1) forwards }
  .on .big span { animation: jump .6s calc(.2s + var(--i) * .045s) cubic-bezier(.2,1.5,.4,1) both }
  .on .sub { animation: rise .5s .9s both }
  @keyframes grow { to { width: 22vw } }
  @keyframes jump { from { transform: translateY(60%) scale(.3); opacity: 0 } }
  @keyframes rise { from { transform: translateY(20px); opacity: 0 } }
  .ring { position: absolute; right: -9vw; top: -9vw; width: 34vw; height: 34vw; border: 3vw solid #22c55e; border-radius: 50%; animation: spin 6s ease-in-out infinite alternate }
  @keyframes spin { from { transform: scale(.85) } to { transform: scale(1.12) } }
  #bar { position: absolute; left: 0; bottom: 0; height: 1vh; background: #22c55e }
</style>
</head>
<body>
<div class="ring"></div>
<script>
  // [큰 글자, 설명, 보여 주는 시간(초)]
  const scenes = [
    ['{{+1:s}}~{{+5:s}}', '학생 온라인 지원 · GED 시스템', 3.6],
    ['{{+6:s}}~{{+8:s}}', '담임·영재업무 교사 추천', ${o.slow ? 5.5 : 3.6}],
    ['15차시', '온라인 선교육 · {{+10:s}}~{{+30:s}}', 3.6],
    ['{{+39~6:s}}', '영재교육대상자 선발평가', 3.8],
${o.last ? "    ['마감 엄수', '지원 마감 뒤에는 지원 불가', 4],\n" : ''}  ];
  document.body.insertAdjacentHTML('beforeend', scenes.map(s =>
    '<div class="scene"><div class="line"></div><div class="big" style="font-size:' + Math.min(11, 128 / s[0].length) + 'vw">' + [...s[0]].map((c, i) => '<span style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join('') +
    '</div><div class="sub">' + s[1] + '</div></div>').join('') + '<div id="bar"></div>');
  const all = document.querySelectorAll('.scene'), bar = document.getElementById('bar');
  let i = -1;
  function next() {                       // 끝나면 처음부터 반복
    i = (i + 1) % scenes.length;
    all.forEach((x, k) => x.classList.toggle('on', k === i));
    bar.animate([{ width: 0 }, { width: '100%' }], scenes[i][2] * 1000);
    setTimeout(next, scenes[i][2] * 1000);
  }
  next();
<\/script>
</body>
</html>`;

const todo = o => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>쪽지 할 일 정리</title>
<style>
  * { box-sizing: border-box; margin: 0 }
  body { font: 18px/1.5 "Noto Sans KR", "Malgun Gothic", sans-serif; background: #f6f7f9; color: #1c1e21; padding: 22px }
  h1 { font-size: 26px; margin-bottom: 12px }
  textarea { width: 100%; height: 96px; font: 15px/1.5 inherit; padding: 12px; border: 1px solid #ccd1d8; border-radius: 10px }
  button { font: 700 17px inherit; padding: 9px 20px; border: 0; border-radius: 9px; background: #1f6feb; color: #fff; cursor: pointer; margin: 10px 8px 14px 0 }
  li { list-style: none; display: grid; grid-template-columns: 26px 128px 1fr 66px; gap: 12px; align-items: center; background: #fff; border-radius: 10px; padding: 9px 14px; margin-bottom: 7px }
  ul { padding: 0 } input { width: 20px; height: 20px } b { white-space: nowrap; font-size: 16px }
  .d { text-align: right; font-weight: 700; color: #1f6feb }
  .done { opacity: .4; text-decoration: line-through }
  .hot { box-shadow: inset 5px 0 #e5484d } .hot b, .hot .d { color: #e5484d }
</style>
</head>
<body>
<h1>쪽지 할 일 정리</h1>
<textarea id="src" placeholder="쪽지를 붙여넣으세요"></textarea>
<button id="go">정리하기</button>${o.copy ? '<button id="copy" style="background:#3f4a5a">복사</button>' : ''}
<ul id="list"></ul>
<script>
  document.getElementById('src').value = __MSG__;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const D = /(?:(\\d{4})년\\s*)?(\\d{1,2})월\\s*(\\d{1,2})일(?:\\([일월화수목금토]\\))?/g;
  const toDate = m => { const d = new Date(m[1] || today.getFullYear(), m[2] - 1, m[3]); if (!m[1] && today - d > 180 * 864e5) d.setFullYear(d.getFullYear() + 1); return d };
  const label = d => (d.getMonth() + 1) + '. ' + d.getDate() + '.(' + '일월화수목금토'[d.getDay()] + ')';
  const dday = d => { const n = Math.round((d - today) / 864e5); return n === 0 ? 'D-day' : n > 0 ? 'D-' + n : 'D+' + -n };

  function find(text) {                   // 날짜가 있는 줄에서 할 일을 찾기
    const out = [], rest = [];
    text.split('\\n').forEach(line => {
      const m = [...line.matchAll(D)]; if (!m.length) return;
      if (!/^\\s*\\d+\\./.test(line)) {      // 번호 없는 문장은 날짜와 인사말을 빼고 이름으로
        const name = line.replace(D, '').replace(/[을를]? ?제출해 주시기 바랍니다\\.?/, ' 제출').replace(/\\s+/g, ' ').trim();
        rest.push({ d: toDate(m[0]), name }); return;
      }
      const name = line.replace(/^\\s*\\d+\\.\\s*/, '').replace(/\\((?:[^()]|\\([^()]*\\))*\\)\\s*$/, '').trim();
${o.range ? `      // 기간이 있는 일은 시작일과 마감일을 한 줄로
      out.push({ d: toDate(m[0]), e: m[1] ? toDate(m[1]) : null, name });` : `      m.forEach(x => out.push({ d: toDate(x), name }));`}
    });
    rest.forEach(r => { if (!out.some(t => +t.d === +r.d)) out.push(r) });   // 같은 날 일정이 이미 있으면 빼기
    return out.sort((a, b) => a.d - b.d);
  }
  let items = [];
  const when = t => label(t.d) + (t.e ? '~' + (t.e.getMonth() + 1) + '. ' + t.e.getDate() + '.' : '');
  function draw() {
    list.innerHTML = items.map((t, i) => {
${o.hot ? `      const left = Math.round(((t.e || t.d) - today) / 864e5);   // 마감이 3일 이내면 빨간색
      const hot = left >= 0 && left <= 3 ? 'hot ' : '';` : `      const hot = '';`}
      return '<li class="' + hot + (t.done ? 'done' : '') + '"><input type="checkbox" data-i="' + i + '"' + (t.done ? ' checked' : '') + '><b>' + when(t) + '</b><span>' + t.name.replace(/</g, '&lt;') + '</span><span class="d">' + dday(t.e || t.d) + '</span></li>';
    }).join('');
  }
  const list = document.getElementById('list');
  list.onchange = e => { items[e.target.dataset.i].done = e.target.checked; draw() };
  document.getElementById('go').onclick = () => { items = find(document.getElementById('src').value); draw() };
${o.copy ? `  document.getElementById('copy').onclick = async e => {
    const t = items.map(x => (x.done ? '[완료] ' : '') + when(x) + ' ' + x.name).join('\\n');
    const ta = document.createElement('textarea'); ta.value = t; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    e.target.textContent = '복사했어요'; setTimeout(() => e.target.textContent = '복사', 1500);
  };
` : ''}  document.getElementById('go').click();
<\/script>
</body>
</html>`;

const html = {
u26: H(motion({}), '공문 핵심 일정 4가지로 15초 모션그래픽을 만들었습니다. 끝나면 처음부터 반복합니다.', [
 { fr: .3, t: '영상 파일이 아니라 코드를 쓰고 있습니다. 그래서 글자와 숫자가 깨지지 않습니다.' },
 { fr: .8, t: '날짜와 장면 시간이 이 자리에 모여 있습니다. 말로 부탁하면 여기만 바뀝니다.' },
 { fr: 1, t: '검정 바탕, 초록 포인트, 튀어나오는 숫자. 부탁한 조건이 화면에 다 있는지 하나씩 짚어 보세요.' }]),
u27: H(motion({ slow: 1, last: 1 }), '두 번째 장면을 5.5초로 늘리고, 마지막에 "지원 마감 뒤에는 지원 불가" 장면을 넣었습니다.', [
 { fr: .8, t: '두 번째 장면의 숫자만 3.6에서 5.5로 바뀌었습니다.' },
 { fr: 1, t: '영상 편집 프로그램을 열지 않고 말 한마디로 고쳤습니다.' }], 'u26'),
u31: H(deck({}), '방향키로 넘기는 6장짜리 안내 화면입니다. 장마다 핵심 한 문장만 넣었습니다.', [
 { fr: .25, t: '"HTML 발표 자료"라고 했더니 웹페이지를 만들기 시작합니다. 코드는 읽지 않아도 됩니다.' },
 { fr: .7, t: '여섯 장의 내용이 여기 있습니다. 날짜가 맞는지는 이 부분만 확인하면 됩니다.' },
 { fr: 1, t: '아래 [이전] [다음]으로 넘겨 보세요. 파일 하나라 메신저로 보내도 열립니다.' }]),
u32: H(deck({ teal: 1 }), '글자를 키우고 짙은 청록과 흰색으로 바꿨습니다.', [
 { fr: .3, t: '색과 크기는 맨 위에 모여 있어서 전체가 한 번에 바뀝니다.' },
 { fr: 1, t: '내용은 그대로, 모양만 달라졌습니다. 한 번에 하나씩 부탁하면 다른 곳이 망가지지 않습니다.' }], 'u31'),
u33: H(deck({ teal: 1, ask: 1, start: 5 }), "마지막 장에 '문의: 담임 선생님'을 넣었습니다.", [
 { fr: 1, t: '마지막 장 아래를 보세요. 한 줄만 바뀌었습니다.' }], 'u32'),
u41: H(deck({ teal: 1, ask: 1, quiz: 1, start: 6 }), 'OX 퀴즈 5문항을 뒤에 붙였습니다. 누르면 정답과 근거 문장이 나옵니다.', [
 { fr: .65, t: '문제, 정답, 근거가 한 줄씩 짝지어 있습니다. 공문과 맞는지 여기를 확인합니다.' },
 { fr: 1, t: 'O나 X를 직접 눌러 보세요. 보는 자료가 참여하는 자료가 됐습니다.' }], 'u33'),
u42: H(deck({ teal: 1, ask: 1, quiz: 1, team: 1, start: 6 }), '1팀부터 4팀까지 점수판을 화면 아래에 넣었습니다.', [
 { fr: 1, t: '플러스, 마이너스를 눌러 보세요. 교실에서 바로 쓸 수 있는 퀴즈 화면입니다.' }], 'u41'),
u51: H(todo({}), '쪽지를 붙여넣고 [정리하기]를 누르면 날짜순 할 일이 나오는 웹앱입니다.', [
 { fr: .4, t: '무엇을 넣으면 무엇이 나오는지만 말했는데 붙여넣는 칸과 버튼이 생겼습니다.' },
 { fr: 1, t: '완료를 체크해 보세요. 공적조서처럼 기간이 있는 일은 두 줄로 나뉘어 있습니다. 다음 장에서 고칩니다.' }]),
u52: H(todo({ range: 1 }), '기간이 있는 일은 시작일과 마감일을 한 줄로 묶었습니다.', [
 { fr: 1, t: '두 줄이던 공적조서가 한 줄이 됐습니다. 불편한 점을 말하면 그것이 기능이 됩니다.' }], 'u51'),
u53: H(todo({ range: 1, hot: 1 }), '마감이 3일 이내인 일을 빨간색으로 표시했습니다.', [
 { fr: 1, t: '급한 일이 바로 보입니다. "3일"은 우리 학교 사정에 맞게 바꿔 말하면 됩니다.' }], 'u52'),
u54: H(todo({ range: 1, hot: 1, copy: 1 }), "[복사] 버튼을 넣었습니다. 메신저에 바로 붙여넣을 수 있습니다.", [
 { fr: 1, t: '세 번 말해서 세 가지 기능이 붙었습니다. 차곡도 이렇게 자랐습니다.' }], 'u53'),
};

return { text, html, media: { u22: '', u25: '' }, noDoc: ['u14', 'u23', 'u24'] };
})();
