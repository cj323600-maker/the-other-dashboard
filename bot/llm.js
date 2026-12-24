/* 2026-12-25부터 구글 Gemini(gemini-helium)를 씀(12/18~12/24 NVIDIA qwen). 아래 EXAONE 설명은 그 전 기록 */
/* KAA Bot 문장 AI · 2026-12-15 사용자 지시("최신 EXAONE으로 업그레이드, 무료 API")
   LG K-EXAONE(EXAONE API Platform)을 중계 서버(Cloudflare Workers, 포털_대화창/exaone/worker.js)를 거쳐 부른다.
   규칙 봇이 찾은 [조회 결과]를 1~3문장으로 바꾸고, 화면에 올리기 전에 검사한다(check). 통과하지 못하면 문장 없이 조회 결과만 보인다.
   API 키는 이 파일 · 저장소에 없다(중계 서버의 비밀 변수). 바깥으로 나가는 것 = 질문 글(메일 · 전화 · 긴 숫자는 가림, 200자)과 게시 화면에서 찾은 근거 글뿐.
   이전 방식(브라우저에 EXAONE 3.5 2.4B 약 1.7GB를 내려받아 실행)은 뺐다. 백업 포털_백업/llm_백업_20261215_API전.js */
(function () {
  'use strict';
  if (window.__kaaLLM) return;
  var EP = 'https://red-smoke-b900.cj323600.workers.dev/';
  var L = window.__kaaLLM = { state: 'off', pct: 100, device: 'api gemini', start: start, write: write, check: check, SYS: '' }, P = null, OFF = 0;
  function fire() { try { window.dispatchEvent(new Event('kaa-ai')); } catch (e) {} }
  function start() {
    if (P) return P;
    var O = window.__kaaLLMOpt || null;   // 점검용: {force:1}이면 자동 점검 브라우저에서도 켠다
    L.state = (navigator.webdriver && !(O && O.force)) ? 'fail' : 'ready';   // 자동 점검은 API를 부르지 않는다(하루 사용 한도 보호)
    P = Promise.resolve(); fire(); return P;
  }
  /* 답 문장 쓰기: 조회 결과(ctx) 안의 숫자 · 판정만 쓰게 지시. 반환 = 검사를 통과한 문장 또는 null */
  var SYS = L.SYS = '당신은 코오롱오토옥션 사내 정보 AI다. 사용자 질문에 [조회 결과]만 근거로 한국어 1~3문장으로 답한다.\n' +
    '규칙: ① 숫자는 [조회 결과]에 적힌 그대로 단위와 함께 옮기고 새로 계산 · 반올림 · 합산하지 않는다. ② 달성 · 미달 · 증가 · 감소 같은 판정은 [조회 결과]에 적힌 말만 쓴다. ' +
    '③ 칭찬 · 평가 · 추측 · 전망 · 원인 설명을 지어내지 않는다. ④ "네" · "아니요"로 시작하지 않는다. ⑤ 정중한 업무체(~습니다)로 쓰고 인사말은 쓰지 않는다. ⑥ [조회 결과]에 답이 없으면 "게시 자료에서 찾지 못했습니다."라고만 쓴다.';
  var CHAIN = Promise.resolve();
  function write(q, ctx, onTok) {
    if (L.state !== 'ready') return Promise.resolve(null);
    var r = CHAIN.then(function () { return write1(q, ctx, onTok); }); CHAIN = r.catch(function () {}); return r;
  }
  /* 2026-12-15 사용자 지시("자유롭게 답하게 넓혀줘, AI 일반 답변 표시 붙여서"): 게시 자료에서 답을 못 찾았거나 업무 외 질문일 때 근거 자료 없이 K-EXAONE 일반 지식으로 답한다.
     화면에는 'AI 일반 답변 · ERP 자료 아님' 표시를 붙인다(chat.js). 숫자 검사는 없고 길이 · 기호만 정리한다. */
  /* 2026-12-24: AI 서버가 잠깐 느릴 때(504 등) 바로 포기하지 않고 한 번 더 부른다 */
  function post(o) {
    function one(last) { return fetch(EP, o).then(function (r) { return !last && r.status >= 500 && !(o.signal && o.signal.aborted) ? new Promise(function (k) { setTimeout(k, 700); }).then(function () { return one(1); }) : r; }, function (e) { if (last || (o.signal && o.signal.aborted)) throw e; return new Promise(function (k) { setTimeout(k, 700); }).then(function () { return one(1); }); }); }
    return one(0);
  }
  function free(q, k) {
    if (L.state !== 'ready' || OFF > Date.now()) { L.why = L.state !== 'ready' ? 'AI 연결 준비 전' : '사용 한도 초과(잠시 뒤 다시)'; return Promise.resolve(null); }
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ac && ac.abort(); }, 58000);
    return post({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: mask(q, k ? 1100 : 1150) + (k ? KO : ''), mode: 'free' }), signal: ac ? ac.signal : undefined })
      .then(function (r) { if (!r.ok) { if (r.status === 429) OFF = Date.now() + 60000; L.why = r.status === 429 ? '사용 한도 초과(1분 뒤 다시)' : (r.status === 504 ? 'AI 서버 응답 지연' : 'AI 서버 응답 오류(' + r.status + ')'); return r.json().then(function (e) { var w = String(e && e.error || '').split(' · ')[1]; if (w && r.status !== 429) L.why = w; return null; }, function () { return null; }); } return r.json(); })
      .then(function (j) { clearTimeout(to); var t = j && j.text ? String(j.text).replace(/\*\*|^#+\s*/gm, '').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/~+(?=\s|$)/g, '').replace(/\n{3,}/g, '\n\n').replace(/(^|[\s·])[a-z]{4,}(?=[\s·,.])/g, '$1').replace(/ {2,}/g, ' ').replace(/니다입니다/g, '니다').trim() : ''; if (!t) { if (j) L.why = '빈 답'; } else if (t.length > 1200) L.why = '답이 너무 김'; else if (HAN.test(t)) { if (!k) return free(q, 1); var u = t.replace(/\s*[(（][^()（）]*[\u3400-\u9fff\uf900-\ufaff][^()（）]*[)）]/g, ''); if (!HAN.test(u)) return u; L.why = '한자가 섞인 답이라 제외'; } return t.length >= 2 && t.length <= 1200 && !HAN.test(t) ? t : null; })
      .catch(function (e) { clearTimeout(to); L.why = e && e.name === 'AbortError' ? '응답 시간 초과' : 'AI 서버 연결 실패'; return null; });
  }
  L.free = free; var KO = ' (한자 · 중국어 없이 한글로만 답해 주세요)';   // 2026-12-23: 한자가 섞이면 버리지 않고 한 번 더 받음
  function mask(q, n) { return String(q || '').replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[메일]').replace(/01[016789][-\s]?\d{3,4}[-\s]?\d{4}/g, '[번호]').replace(/\d{7,}/g, '[번호]').slice(0, n || 200); }
  function write1(q, ctx, onTok, k) {
    if (OFF > Date.now()) { L.why = '사용 한도 초과(잠시 뒤 다시)'; return Promise.resolve(null); }   // 한도 초과 · 연결 실패 뒤 10분은 부르지 않는다
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ac && ac.abort(); }, 58000);
    return post({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: mask(q, k ? 160 : 200) + (k ? KO : ''), ctx: String(ctx).slice(0, 4000) }), signal: ac ? ac.signal : undefined })
      .then(function (r) { if (!r.ok) { if (r.status === 429) OFF = Date.now() + 60000; L.why = r.status === 429 ? '사용 한도 초과(1분 뒤 다시)' : (r.status === 504 ? 'AI 서버 응답 지연' : 'AI 서버 응답 오류(' + r.status + ')'); return r.json().then(function (e) { var w = String(e && e.error || '').split(' · ')[1]; if (w && r.status !== 429) L.why = w; return null; }, function () { return null; }); } return r.json(); })
      .then(function (j) { clearTimeout(to); if (!j || !j.text) { if (j) L.why = '빈 답'; return null; } if (!k && HAN.test(j.text)) return write1(q, ctx, onTok, 1); var c = clean(j.text), g = !HAN.test(c) && check(c, ctx, q); L.last = { raw: j.text, text: c, ok: g }; if (!g) L.why = HAN.test(c) ? '한자가 섞인 답이라 제외' : '근거 자료에 없는 숫자 · 표현이 있어 제외'; return g ? c : null; })
      .catch(function (e) { clearTimeout(to); L.why = e && e.name === 'AbortError' ? '응답 시간 초과' : 'AI 서버 연결 실패'; return null; });
  }
  /* 검사: 조회 결과에 없는 숫자 · 평가어 · 판정 모순 · 지나친 길이가 있으면 버린다 */
  var BAD = /상당히|활발|뛰어|훌륭|좋은 성과|우수|아쉽|안타깝|긍정적|부정적|호조|부진|기대됩니다|예상됩니다|것으로 보입니다|노력하겠|감사합니다|안녕하세요|추정됩니다|것 같습니다|추세|경향|의미합니다|나타나고|점진적|특히|따라서|이는 |다소|약 \d|\*\*|다음과 같습니다|명시되어 있지|제공하기 어렵|작품/;
  /* 평가어가 든 문장 · 앞머리 "네," 같은 대답 말은 그 부분만 뺀다 */
  var HAN = /[\u3400-\u9fff\uf900-\ufaff]/;   // 2026-12-18: NVIDIA Qwen이 한자 · 중국어를 섞는 경우가 있어 한자가 든 답은 버림
  function clean(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim().replace(/^(네|예|아니요|아니오)[,.\s]+/, '').replace(/(\d)\.(\d)/g, '$1\u00a7$2');   // 소수점은 문장 끝이 아님
    var ss = t.match(/[^.!?]+[.!?]?/g) || []; ss = ss.map(function (x) { return x.trim(); }).filter(function (x) { return x && !BAD.test(x); });
    return ss.join(' ').replace(/\u00a7/g, '.').replace(/니다입니다/g, '니다').trim();
  }
  L.clean = clean;
  function nums(s) { return (s.match(/\d[\d,]*(\.\d+)?/g) || []).map(function (x) { return x.replace(/,/g, ''); }); }
  /* 숫자가 나온 줄이 질문 낱말을 담고 있는지(다른 항목 숫자를 옮겨 쓰는 실수 방지). 질문 낱말이 없거나 첫 3줄이면 통과 */
  var STOP = /^(얼마|얼마야|몇|몇대|몇명|어때|어땠어|알려줘|요즘|이번|지난|최근|가격|현황|비교|비교해줘|결과|총|대|있어|되나|되|나가|많이|채웠나|남았어|달성했어|들어왔어|어디야|이랑|작년이랑|해줘)$/;
  function keys(q) { return (String(q || '').match(/[가-힣A-Za-z]{2,}/g) || []).map(function (w) { return w.replace(/(은|는|이|가|을|를|에|로|으로|의|도|만|랑|이랑|하고|에서)$/, ''); }).filter(function (w) { return w.length >= 2 && !STOP.test(w); }); }
  function near(t, ctx, q) {
    var K = keys(q); if (!K.length) return true;
    var lines = ctx.split('\n'), tn = nums(t);
    for (var i = 0; i < tn.length; i++) {
      var n = tn[i], hit = false, any = false;
      for (var j = 0; j < lines.length; j++) {
        if (nums(lines[j]).indexOf(n) < 0) continue; any = true;
        if (j < 4 || K.some(function (k) { return lines[j].indexOf(k) >= 0; })) { hit = true; break; }
      }
      if (any && !hit) return false;
    }
    /* 첫 줄(답의 제목 줄)에 숫자가 있고 질문 낱말과 겹치면, 문장은 그 숫자를 하나 이상 써야 한다(제목 숫자를 두고 다른 숫자를 답으로 쓰는 실수 방지) */
    var h = lines[0] || '', hn = nums(h);
    if (hn.length && K.some(function (k) { return h.indexOf(k) >= 0; }) && !hn.some(function (n) { return tn.indexOf(n) >= 0; })) return false;
    return true;
  }
  L.near = near;
  function check(t, ctx, q) {
    /* 2026-12-15: K-EXAONE API로 바꾸며 줄 위치 검사(near)는 뺌(작은 모델용 검사라 맞는 문장까지 버림). 숫자가 모두 근거에 있는지 · 평가어 · 판정 모순 검사는 그대로 */
    t = String(t || '').trim(); if (t.length < 8 || t.length > 600) return false;
    if (BAD.test(t) || /^(네|예|아니요|아니오)\b|^(네|예|아니요|아니오)[,.\s]/.test(t)) return false;
    if (/게시 자료에서 찾지 못했습니다/.test(t)) return false;
    var cn = {}; nums(ctx).forEach(function (n) { cn[n] = 1; cn[String(+n)] = 1; });
    var tn = nums(t); if (!tn.length) return false;
    for (var i = 0; i < tn.length; i++) { var n = tn[i]; if (!cn[n] && !cn[String(+n)] && !(+n >= 1 && +n <= 12 && /\d+\s*월/.test(t)) && !(+n === 2026 || +n === 2025 || +n === 2024)) return false; }
    if (/미달/.test(ctx) && !/달성/.test(ctx.replace(/미달/g, '')) && /달성했|달성하였|목표를 넘/.test(t)) return false;
    if (/달성(되었|됐|했|하였|되어)|목표를 (넘|채웠)/.test(t) && !/(^|[^미])달성(?!률)/.test(ctx.replace(/목표 달성률|달성률/g, ''))) return false;   // 조회 결과에 '달성' 판정이 없으면 달성했다고 쓰지 못함
    if (/미달|채우지 못/.test(t) && !/미달|▼|부족/.test(ctx)) return false;
    if (/달성/.test(ctx.replace(/미달/g, '')) && !/미달/.test(ctx) && /미달/.test(t)) return false;
    if (/▼|감소|하락/.test(ctx) && !/▲|증가|상승|\+/.test(ctx) && /(증가|늘었|늘어|상승)/.test(t)) return false;
    if (/▲|증가|상승/.test(ctx) && !/▼|감소|하락/.test(ctx) && /(감소|줄었|줄어|하락)/.test(t)) return false;
    return true;
  }
})();
