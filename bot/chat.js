/* 포털 홈 정보 열람 봇 카드: 카드 안 대화(2026-12-12)
   서버 없이 브라우저에서 bot/kb.json(게시된 범위의 숫자 · 화면 글자)으로 바로 답한다.
   만들기: KAA_ClaudeCode/포털_대화창/열람봇 build_data.py → build_kb.py
   홈이 다시 그려져도 대화가 이어지도록 상태(ST)를 따로 두고 카드가 생길 때마다 다시 붙인다. */
(function () {
  'use strict';
  var U = 'https://claude.ai/artifact/33g2hWRanCpw6jcuxwrdar';
  var QS = ['최근 회차 출품 · 낙찰 알려줘', '최근 회차 팀별 실적 정리해줘', '원/달러 환율 알려줘', '오늘 안성 날씨 어때'];
  var ST = window.__kaaChat || (window.__kaaChat = { open: false, msgs: [], draft: '', busy: false });
  var KB = null, KBP = null;
  var BQ = null, BQP = null;   // KAA Bot 사용 기록 개수(질문 글 없음)
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '') || 'bot/';
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n0(v) { return Number(v).toLocaleString('ko-KR'); }
  function p1(v) { return (Math.round(v * 10) / 10).toFixed(1) + '%'; }
  function md(d) { var x = new Date(d + 'T00:00:00'); return (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)) + '(' + WD[x.getDay()] + ')'; }
  function load() {
    if (KB) return Promise.resolve(KB);
    if (!BQP) BQP = fetch(BASE + '../track/botq.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.rows) return; var R = j.rows, td = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), w7 = new Date(Date.now() + 9 * 36e5 - 6 * 864e5).toISOString().slice(0, 10), dv = {}, pg = {};
      R.forEach(function (r) { dv[r.vid] = 1; pg[r.page] = (pg[r.page] || 0) + 1; });
      BQ = { tot: R.length, td: R.filter(function (r) { return String(r.time).slice(0, 10) === td; }).length, w7: R.filter(function (r) { return String(r.time).slice(0, 10) >= w7; }).length, dev: Object.keys(dv).length, pg: pg, up: j.updated || '', first: R.length ? String(R[0].time).slice(0, 10) : '' };
    }).catch(function () {});
    if (!KBP) KBP = fetch(BASE + 'kb.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { try { j.docs.forEach(function (d) { if (d.name !== '일간보고') return; var b = d.text.match(/기준일\s*20\d\d\.(\d\d)\.(\d\d)/); if (b) d.text = d.text.replace(/출품대수 확정\(D-\d\)/g, '출품대수(' + +b[1] + '/' + +b[2] + ' 기준)'); }); } catch (e) {} KB = j; return j; });
    return KBP;
  }

  /* 글꼴: 어느 화면에 붙어도 Pretendard Variable로(2026-12-12 사용자 지시 "폰트 고급지게") */
  (function () {
    var F = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
    if (!document.querySelector('link[href*="pretendardvariable"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = F; document.head.appendChild(l); }
    if (document.getElementById('kaabotfont')) return;
    var st = document.createElement('style'); st.id = 'kaabotfont';
    st.textContent = 'section.chb,section.chb *,.kbp,.kbp *,.kbl,.kbl *{font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif!important;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-feature-settings:"tnum"}' +
      'section.chb .chh b,section.chb .cbh b,section.chb .chc h4{font-weight:700;letter-spacing:-.025em}' +
      'section.chb .cba>div,section.chb .cbu>div{font-weight:450;letter-spacing:-.012em;line-height:1.65}' +
      'section.chb .cba b{font-weight:700}section.chb .chh small,section.chb .cbx a,section.chb .cbs,section.chb .cbl li span{letter-spacing:-.005em;font-weight:500}' +
      'section.chb .cbt th{font-weight:600;letter-spacing:-.01em}section.chb .chq button,section.chb .cbx button{font-weight:550;letter-spacing:-.01em}' +
      'section.chb .chgo,section.chb .cbf button{font-weight:700;letter-spacing:-.015em}section.chb .cbf input{font-weight:450;letter-spacing:-.01em}';
    document.head.appendChild(st);

    var sk = document.createElement('style'); sk.id = 'kaabotskin';
    sk.textContent = [
      '.cbnx{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px dashed rgba(160,190,235,.35)}.cbnx span{flex:0 0 100%;font-size:13px;font-weight:700;color:#A8C8F5}.cbnx button{cursor:pointer;padding:8px 14px;border-radius:999px;border:1px solid #5B8FE0;background:rgba(49,130,246,.16);color:#EAF2FF;font:600 14px Pretendard Variable,Pretendard,sans-serif;text-align:left;word-break:keep-all}.cbnx button:hover{background:rgba(49,130,246,.34)}section.chb .cba>div{background:linear-gradient(180deg,#14294A,#0F2140)!important;color:#E6EDF8!important;border:1px solid rgba(110,160,240,.38)!important;border-radius:6px 20px 20px 20px!important;padding:15px 17px!important;box-shadow:0 6px 20px rgba(0,0,0,.25)}',
      'section.chb .cba p,section.chb .cba li{color:#C9D6EA!important}section.chb .cba b{color:#fff!important}',
      'section.chb .cba ul.cbl{list-style:none;padding:0!important;margin:8px 0 0!important;display:grid;gap:7px}section.chb .cba ul.cbl li{background:rgba(255,255,255,.05);border:1px solid rgba(140,180,240,.22);border-radius:12px;padding:9px 12px;margin:0!important;line-height:1.55}section.chb .cba b.cbn{color:#fff!important;font-size:1.06em;font-weight:800}section.chb .cba ul.cbl li span{color:#A9BBD6!important;margin-top:3px}',
      'section.chb .cba>div>p:first-child{font-size:15.5px;color:#C9D6EA!important}',
      'section.chb .cba .cbm{color:#A9BBD6!important}section.chb .cba a{color:#8CC0FF!important}',
      'section.chb .cba .up{color:#5BE39F!important}section.chb .cba .dn{color:#FF8A80!important}section.chb .cba .nt{color:#A9BBD6!important}',
      'section.chb .cbu>div{background:#1B64DA!important;color:#fff!important;border-radius:22px 22px 6px 22px!important;padding:10px 18px!important;font-size:15.5px!important;box-shadow:0 4px 14px rgba(27,100,218,.35)}',
      'section.chb .cbkt{color:#fff!important;font-size:16px!important;margin:0 0 10px!important}',
      'section.chb .cbkg{gap:10px!important}',
      'section.chb .cbkg>div{background:rgba(255,255,255,.035)!important;border:1px solid rgba(120,165,240,.32)!important;border-radius:16px!important;padding:11px 14px!important}',
      'section.chb .cbkg span{color:#8FB8F5!important;font-weight:700!important}section.chb .cbkg b{color:#fff!important;font-size:23px!important}section.chb .cbkg small{color:#A9BBD6!important}',
      'section.chb .cbkc{background:rgba(255,255,255,.09)!important;color:#E3EAF5!important;border-radius:14px!important;padding:11px 14px!important;margin:10px 0 0!important;font-size:14px!important;line-height:1.6}',
      'section.chb .cbs{color:#8FA4C2!important;margin-top:10px!important}',
      'section.chb .cbrl{display:flex;flex-direction:column;gap:9px;margin:10px 0 4px}',
      'section.chb .cbrb{height:7px;border-radius:4px;background:rgba(255,255,255,.08);margin:7px 0 2px;overflow:hidden}section.chb .cbrb i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#2F6FE0,#7FB2FF)}',
      'section.chb .cbr{border:1px solid rgba(120,165,240,.32);border-radius:16px;padding:11px 14px;background:rgba(255,255,255,.03)}',
      'section.chb .cbr.tot{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.22)}section.chb .cbr.tot .cbrk{color:#fff!important}',
      'section.chb .cbrh{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 12px}',
      'section.chb .cbrk{color:#7FB2FF!important;font-size:15px;font-weight:700;min-width:0;flex:1 1 auto;word-break:keep-all;overflow-wrap:normal;white-space:normal}.cbrv{margin-left:auto}.cbrk{min-width:5.5em}',
      'section.chb .cbrv{color:#fff;font-size:19px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}',
      'section.chb .cbrv em{font-style:normal;font-size:12.5px;font-weight:600;color:#A9BBD6;margin-right:6px}',
      'section.chb .cbrc{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      'section.chb .cbrc span{background:rgba(0,0,0,.28);border:1px solid rgba(120,165,240,.22);border-radius:10px;padding:4px 10px;font-size:13.5px;color:#E3EAF5;font-variant-numeric:tabular-nums}',
      'section.chb .cbrc span em{font-style:normal;color:#9FB4D3;margin-right:5px}section.chb .cbrc span.up{color:#5BE39F}section.chb .cbrc span.dn{color:#FF8A80}',
      'section.chb .cbtd{margin-top:8px}section.chb .cbtd summary{cursor:pointer;display:inline-block;list-style:none;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:6px 14px;font-size:13.5px;color:#E3EAF5;font-weight:600}',
      'section.chb .cbtd summary::-webkit-details-marker{display:none}',
      'section.chb .cbt th{background:#1B3A66!important;color:#fff!important}section.chb .cbt td{color:#E3EAF5!important;border-bottom:1px solid rgba(255,255,255,.08)!important}',
      'section.chb .cbl li{color:#C9D6EA!important}section.chb .cbai{background:rgba(255,255,255,.09)!important;color:#fff!important;border:1px solid rgba(120,165,240,.3)!important;border-radius:14px;padding:11px 14px}.cbaf{font-weight:500!important;line-height:1.65}.cbfl{display:block;width:max-content;max-width:100%;margin:0 0 7px;padding:3px 10px;border-radius:999px;background:linear-gradient(90deg,#A8D4FF,#CDBBFF);color:#0A1F44;font-size:12.5px;font-weight:800;line-height:1.4;white-space:normal}',
      '@media (min-width:1000px){section.chb .cbrl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}section.chb .cbr.tot{grid-column:1/-1}}',
      '@media (max-width:760px){section.chb .cba>div{padding:13px 13px!important}section.chb .cbrv{font-size:17px}section.chb .cbkg b{font-size:20px!important}}'
    ].join('');
    document.head.appendChild(sk);
  })();

  /* ---------- 질문 해석 ---------- */
  function rounds() { return KB.tables['회차별 출품 · 낙찰'].rows; } // [경매일,연도,월,출품,낙찰,률]
  function teams() { return KB.tables['회차별 출품 분류별 실적'].rows; } // [경매일,월,분류,출품,낙찰,률]
  function lastDate() { var r = rounds(); return r[r.length - 1][0]; }

  function parse(q) {
    var Q = q.replace(/\s+/g, ' ').trim(), o = { q: Q }, m;
    Q = Q.replace(/(20\d\d)\s*[-.\/]\s*(\d{1,2})\s*[-.\/]\s*(\d{1,2})/g, function (x, y, mo, d) { return y + '년 ' + (+mo) + '/' + (+d); }).replace(/(20\d\d)\s*[-.]\s*(\d{1,2})(?![\d\/])/g, function (x, y, mo) { return y + '년 ' + (+mo) + '월'; });
    var L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7);
    /* 2026-12-14 07시 점검: '12월 2회차' = 그 달 2번째 경매 회차 */
    Q = Q.replace(/(\d{1,2})\s*월\s*([1-6])\s*(?:번째\s*)?회차/, function (x, mo, k) { var ym = Q.match(/(20\d\d)\s*년/), yy = ym ? +ym[1] : /작년|지난해|전년도/.test(Q) ? LY - 1 : LY;
      var ds = rounds().filter(function (r) { return r[1] === yy && r[2] === +mo; }); var d = ds[+k - 1]; return d ? (+mo) + '/' + (+d[0].slice(8, 10)) + ' 회차' : x; });
    if ((m = Q.match(/(20\d\d)\s*년/))) o.year = +m[1];
    else if (/올해|금년/.test(Q)) o.year = LY;
    else if (/작년|전년도|지난해/.test(Q)) o.year = LY - 1;
    else if (/재작년/.test(Q)) o.year = LY - 2;
    if ((m = Q.match(/(\d{1,2})\s*[\/.]\s*(\d{1,2})(?!\d|\s*(?:억|만\s*원|%|프로|퍼센트|배(?![가-힣])|조원))/)) || (m = Q.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/))) {
      o.md = [+m[1], +m[2]];
    } else if ((m = Q.match(/(\d{1,2})\s*월/))) o.month = +m[1];
    else if (/지난\s*달|전월|저번\s*달/.test(Q)) { o.month = LM === 1 ? 12 : LM - 1; if (LM === 1 && !o.year) o.year = LY - 1; }
    else if (/이번\s*달|당월|이달/.test(Q)) o.month = LM;
    // 2026-12-12 사용자 지시: 이번 · 최근 경매 = 가장 최근에 끝난 회차, 지난 · 직전 경매 = 그 전 회차
    // 2026-12-27 새벽 점검: 이번 주 경매가 아직 없는 날(월 · 화)의 지난 · 직전 경매는 가장 최근 회차(지난주와 같은 기준)
    if (!o.md && /(최근|지난|이번|직전|마지막|전)\s*(회차|경매)/.test(Q)) o.latest = /직전|지난|전\s*(회차|경매)/.test(Q) && !/최근|이번|마지막/.test(Q) && thisWeekDone() ? 2 : 1;
    if (/이번\s*주|금주/.test(Q) && !o.md) o.latest = thisWeekDone() ? 1 : 'up';   // 이번 주 경매 전(월 · 화)이면 다음 경매 예상
    if (/지난\s*주|전주|저번\s*주/.test(Q) && !o.md && !/이번\s*주|금주/.test(Q)) o.latest = thisWeekDone() ? 2 : 1;
    o.team = /팀|분류|조직|구분별|출품처별|부서/.test(Q);
    o.country = /국가|나라|수출|권역/.test(Q);
    o.stock = /재고|유찰|판정|가격\s*가이드|가격\s*조정|회원\s*부족|차량 상태|판단 불가|표본\s*부족|관찰\s*(?:판정|차|대상)/.test(Q);
    o.rank = /많은|상위|순위|순서|top|큰|높은/i.test(Q);
    if ((m = Q.match(/(\d+)\s*(개국|개|곳|위|대 ?만)/))) o.topN = Math.min(+m[1], 30);
    o.year2 = Q.match(/20\d\d/g);
    return o;
  }

  /* 2026-12-28 21:41 점검: 이번 주 경매가 아직 없는 날(월 · 화)의 지난주 · 지난 회차 = 가장 최근 회차. 비교를 묻는 말은 그대로 둠 */
  function lastW(q, d) { return thisWeekDone() || /대비|보다|비교|비해|이랑|하고/.test(q) ? q : q.replace(/(?:지난|저번)\s*(?:주|회차|경매)|직전\s*(?:회차|경매)/, d + ' '); }
  /* 2026-12-28 21:41 점검: 월 · 화에 다가오는 회차를 '이번 경매 · 수요일 경매'로 부르는 말 */
  function nextQ(q) {
    var s = String(q || ''); if (/이번에/.test(s) && /팔|낙찰|출품|나왔|유찰/.test(s) && !/공매|오더|요청/.test(s)) q = s = s.replace(/이번에/, '이번 경매'); if (!KB || /\d\s*[\/월]\s*\d|결과|실적|지난|저번|직전|공매/.test(s)) return q;
    if (/목표\s*까지|목표\S*\s*\S*\s*(?:모자라|부족|남았)/.test(s)) s = s.replace(/(?:이번|다음)\s*(?:경매|회차)|(?:이번\s*)?수요일\s*(?:경매|회차)?/, '이번 주');
    else if (!thisWeekDone() && /신규|재출품|초회/.test(s) && !/팀|차종|회원|낙찰/.test(s)) s = s.replace(/(?:이번\s*)?수요일\s*(?:경매|회차)?/, '다음 경매');
    if (/신규/.test(s) && /재출품/.test(s) && !/팀|차종|회원|낙찰/.test(s)) s = s.replace(/각각|(출품|대수)\s*(?:이랑|하고|과|와)/g, '$1 ');
    if (/(?:어느|어떤|무슨)\s*팀\S*\s*(?:(?:제일|가장|젤)\s*)?(?:부족|모자라|처지|처졌|뒤처|저조)/.test(s) && /이번\s*주|금주|다음\s*경매|이번\s*경매/.test(s) && !/회원|재고|차종/.test(s)) s = '이번 주 목표 미달 팀';
    return s;
  }
  function thisWeekDone() {   // 가장 최근 회차가 이번 주(월요일 시작, 한국 시각) 안이면 true
    var n = new Date(Date.now() + 9 * 3600e3), d = (n.getUTCDay() + 6) % 7, mon = new Date(n.getTime() - d * 864e5).toISOString().slice(0, 10);
    return lastDate() >= mon;
  }
  function findRound(o) {
    var R = rounds();
    if (o.md) {
      var cand = R.filter(function (r) { return +r[0].slice(5, 7) === o.md[0] && +r[0].slice(8, 10) === o.md[1] && (!o.year || r[1] === o.year); });
      if (!o.year && cand.length) {
        var LYr = +lastDate().slice(0, 4), cur = cand.filter(function (r) { return r[1] === LYr; });
        if (cur.length) return cur[cur.length - 1];
        var dd = LYr + '-' + ('0' + o.md[0]).slice(-2) + '-' + ('0' + o.md[1]).slice(-2);
        if (dd <= new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10)) { var t0 = new Date(dd + 'T00:00:00Z').getTime(), near = R.filter(function (r) { return r[1] === LYr && Math.abs(new Date(r[0] + 'T00:00:00Z').getTime() - t0) <= 3 * 864e5; }).sort(function (x, y) { return Math.abs(new Date(x[0] + 'T00:00:00Z') - t0) - Math.abs(new Date(y[0] + 'T00:00:00Z') - t0); })[0];
          if (near) { ST.near = LYr + '년 ' + o.md[0] + '/' + o.md[1] + '은 경매일이 아닙니다. 가장 가까운 ' + (+near[0].slice(5, 7)) + '/' + (+near[0].slice(8, 10)) + '(수) 회차로 답합니다.'; return near; } }
      }
      return cand.length ? cand[cand.length - 1] : null;
    }
    if (o.latest === 'up') return null;
    if (o.latest) return R[R.length - o.latest];
    return null;
  }

  /* ---------- 답 만들기 ---------- */
  /* 2026-12-14 사용자 지시("Bot 답변 디자인을 카드형으로, 딴 표만 성의 없이 보내지 말고"): 표는 줄마다 카드(왼쪽 이름 · 오른쪽 큰 숫자 · 아래 항목 칩)로 보여 주고, 12줄이 넘으면 앞 6장 + 전체 표 접기 */
  function cUnit(c) { var m = /\(([^)]+)\)\s*$/.exec(c || ''); return m ? m[1] : ''; }
  function cLab(c) { return String(c || '').replace(/\s*\([^)]*\)\s*$/, ''); }
  function cFmt(v, i, cols, num) {
    var u = cUnit(cols[i]), UN = /^(대|개소|만원|억원|회|위|명|건|개|종|개국|원|%p|bp|%)$/;
    /* 2026-12-25: 소수 자리를 지키려고 글자로 넣은 숫자(5.02)에도 머리글 단위를 붙임(화면 카드 · 문장 AI 둘 다 단위가 빠지던 것) */
    if (typeof v !== 'number') return v == null ? '' : typeof v === 'string' && /^[+▼-]?[\d,]+(\.\d+)?$/.test(v) && UN.test(u) ? v + u : String(v);
    if (num && num[i] === 'p') return p1(v);
    return n0(v) + (u === '%' ? '%' : /^(대|개소|만원|억원|회|위|명|건|개|종|개국|원|%p|bp)$/.test(u) ? u : '');
  }
  function cards(cols, rows, num) {
    var ni = -1; for (var j = 1; j < cols.length; j++) { if (rows.some(function (r) { return typeof r[j] === 'number'; })) { ni = j; break; } }
    // 2026-12-14 사용자 지시("모든 답변은 직관적이고 가시성 높게, 차트든 표든"): 카드마다 큰 숫자 비교 막대
    var TOT = /^(합계|전체|전사|계|총계)$/, mx = 0, bars = ni > 0 && !/순위|위\)|^위/.test(cols[ni]) && rows.filter(function (r) { return !TOT.test(String(r[0])) && typeof r[ni] === 'number' && r[ni] > 0; }).length >= 2;
    if (bars) rows.forEach(function (r) { if (!TOT.test(String(r[0])) && typeof r[ni] === 'number' && r[ni] > mx) mx = r[ni]; });
    if (!(mx > 0)) bars = false;
    return '<div class="cbrl">' + rows.map(function (r) {
      var keyN = ni > 0 ? ni : 1, key = r.slice(0, keyN).filter(function (v) { return v !== '' && v != null; }).map(function (v, i) { return cFmt(v, i, cols, num); }).join(' · ');
      var big = ni > 0 ? '<span class="cbrv"><em>' + esc(cLab(cols[ni])) + '</em>' + esc(cFmt(r[ni], ni, cols, num)) + '</span>' : '';
      var ch = '';
      for (var i = (ni > 0 ? ni + 1 : 1); i < cols.length; i++) {
        var v = r[i]; if (v === '' || v == null) continue; var t = cFmt(v, i, cols, num), k = /^▼/.test(t) ? ' dn' : /^\+/.test(t) ? ' up' : '';
        ch += '<span class="' + k + '"><em>' + esc(cLab(cols[i])) + '</em>' + esc(t) + '</span>';
      }
      var bar = bars && !TOT.test(String(r[0])) && typeof r[ni] === 'number' && r[ni] > 0 ? '<div class="cbrb"><i style="width:' + Math.max(2, Math.round(r[ni] / mx * 1000) / 10) + '%"></i></div>' : '';
      return '<div class="cbr' + (/^(합계|전체|전사|계|총계)$/.test(String(r[0])) ? ' tot' : '') + '"><div class="cbrh"><b class="cbrk">' + esc(key) + '</b>' + big + '</div>' + bar + (ch ? '<div class="cbrc">' + ch + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function table(cols, rows, num, opt) {
    if (rows.length && cols.length >= 2 && cols.length <= 12) {
      if (rows.length <= 12) return cards(cols, rows, num);
      return cards(cols, rows.slice(0, 6), num) + '<details class="cbtd"><summary>전체 ' + n0(rows.length) + '줄 표로 보기</summary>' + table0(cols, rows, num, opt) + '</details>';
    }
    return table0(cols, rows, num, opt);
  }
  function table0(cols, rows, num, opt) {
    opt = opt || [];
    var h = '<div class="cbt"><table><thead><tr>' + cols.map(function (c, i) { return '<th' + (opt.indexOf(i) >= 0 ? ' class="op"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr>' + r.map(function (v, i) { var isN = typeof v === 'number'; return '<td class="' + (isN ? 'n' : '') + (opt.indexOf(i) >= 0 ? ' op' : '') + '">' + esc(isN ? (num && num[i] === 'p' ? p1(v) : n0(v)) : v) + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  function srcNm(s) {   // 2026-12-27(field-18): 옛 화면 이름 · 쉼표 없는 대수 · 옛 판정 이름을 지금 표기로
    return String(s).replace(/수요\s*-\s*공급\s*매칭\s*테이블/g, 'MATCH-UP 프로젝트').replace(/매칭테이블 (?:이번 공매 연락 대상|공매 회원 매칭)(?: 화면)?/g, 'MATCH-UP 프로젝트 공매 회원 연락').replace(/매칭테이블 회원 부족 차량 리스트/g, 'MATCH-UP 프로젝트 유찰 매칭 현황').replace(/매칭테이블 첫 화면/g, 'MATCH-UP 프로젝트 팀 관제').replace(/매칭테이블 현재 유찰 재고/g, 'MATCH-UP 프로젝트 유찰 매칭 현황').replace(/매칭테이블 오더 차량 KPI/g, 'MATCH-UP 프로젝트 오더 성과').replace(/매칭테이블(?=\s)/g, 'MATCH-UP 프로젝트').replace(/MATCH-UP 프로젝트 MATCH-UP 프로젝트/g, 'MATCH-UP 프로젝트').replace(/(^|[^\d.,\/])(\d{4,6})(?=대|개소|건|명)/g, function (m, a, n) { return a + n0(+n); }).replace(/판단 불가/g, '희망가 15% 초과 · 같은 트림 낙찰 없음');
  }
  function src(s) { return '<div class="cbs">출처 · ' + esc(srcNm(s)) + '</div>'; }
  function diffTxt(a, b, unit) { var d = a - b; return (d >= 0 ? '+' : '▼') + n0(Math.abs(d)) + unit; }
  function dP(a, b) { var d = a - b; return (d >= 0 ? '+' : '▼') + Math.abs(d).toFixed(1) + '%p'; }
  // 2026-12-12 사용자 지시("주저리주저리 말고 직관적으로"): 답 맨 위는 숫자 카드(이름 · 큰 숫자 · 증감 · 보조 한 줄)
  function kp(title, cards, cap) {
    return '<div class="cbk">' + (title ? '<div class="cbkt">' + esc(title) + '</div>' : '') + '<div class="cbkg">' + cards.map(function (c) {
      var k = c[4] || (/^▼/.test(c[2] || '') ? 'dn' : /^[+▲]/.test(c[2] || '') ? 'up' : 'nt');
      return '<div><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b>' + (c[2] ? '<i class="' + k + '">' + esc(c[2]) + '</i>' : '') + (c[3] ? '<small>' + esc(c[3]) + '</small>' : '') + '</div>';
    }).join('') + '</div>' + (cap ? '<p class="cbkc">' + esc(cap) + '</p>' : '') + '</div>';
  }


  /* 팀(2026-12-12 전체 점검): 출품 분류 → 화면 팀 이름. 법인영업 = 제휴 + 법인(협력점 포함), 플랫폼매입 = 매입, 코오롱인증중고차(시너지) = 시너지 */
  var TEAMS = [['출품영업', /출품\s*영업/, ['출품영업']], ['FC', /(^|[^a-z])fc([^a-z]|$)|에프씨/i, ['FC', '일반']], ['법인영업', /법인/, ['제휴', '법인(협력점 포함)']],
    ['코오롱인증중고차(시너지)', /시너지|코오롱\s*인증|인증\s*중고차/, ['시너지']], ['플랫폼매입', /플랫폼/, ['매입']], ['제휴(법인영업 소속 분류)', /제휴/, ['제휴']], ['기타', /^$/, ['일반']]];
  function teamOf(k) { for (var i = 0; i < TEAMS.length; i++) if (TEAMS[i][2].indexOf(k) >= 0) return TEAMS[i][0]; return k; }
  // 2026-12-14 사용자 지시("팀별 실적에 매출이익도"): 팀 매출이익 = 이번 달 누적(일보) · 마감월(월보) · 주보 회차
  function teamGP(kind, y, k) {
    var out = {}, LY = +lastDate().slice(0, 4);
    if (kind === 'm' && y === LY) { var M = monTeam(); if (M && M.mo === k) { M.rows.forEach(function (r) { out[r.t] = [r.g[0], r.g[1], r.gr]; }); return { m: out, s: '일간보고 ' + k + '월 누적 팀별 성적표' }; } }
    var GT = KB.tables['팀별 매출이익'];   // 주보 · 월보 게시본 + 보관본(build_kb.py)
    if (GT) { var key = kind === 'm' ? y + '-' + (k < 10 ? '0' : '') + k : k, gk = kind === 'm' ? '월' : '회차';
      GT.rows.forEach(function (r) { if (r[0] === gk && r[1] === key) out[r[2]] = [r[3], r[4], r[5]]; });
      if (Object.keys(out).length >= 3) return { m: out, s: (kind === 'm' ? '월간보고' : '주간보고') + ' 팀별 표' }; out = {}; }
    var nm = kind === 'm' ? '월간보고' : '주간보고', d = KB.docs.filter(function (x) { return x.name === nm; })[0]; if (!d || y !== LY) return null;
    var t = d.text;
    if (kind === 'm') { var mm = t.match(/(\d{1,2})월 마감/); if (!mm || +mm[1] !== k) return null; }
    else { var wm = t.match(/(\d{1,2}\/\d{1,2}) 경매 주 실적/); if (!wm || wm[1] !== md(k).replace(/\(.*$/, '')) return null; }
    var re = /^(출품영업|FC|법인영업|플랫폼매입|코오롱인증중고차\(시너지\)) · [\d,]+\/ [\d,]+ · [\d,]+\/ [\d,]+ · [\d.]+%(?: · [\d.]+%)? · ([\d.]+)\/ ([\d.]+) · (\d+)%/gm, m;
    while ((m = re.exec(t))) if (!out[m[1]]) out[m[1]] = [+m[2], +m[3], +m[4]];
    return Object.keys(out).length >= 3 ? { m: out, s: nm + ' 팀별 표' } : null;
  }
  function teamAgg(rs, gp) {
    var ag = {}; rs.forEach(function (x) { var t = teamOf(x[2]), a = ag[t] || (ag[t] = [0, 0]); a[0] += x[3]; a[1] += x[4]; });
    var out = TEAMS.map(function (t) { return t[0]; }).filter(function (k) { return ag[k]; }).map(function (k) { return [k, ag[k][0], ag[k][1], ag[k][0] ? ag[k][1] / ag[k][0] * 100 : 0]; });
    var sn = out.reduce(function (s, r) { return s + r[1]; }, 0), sw = out.reduce(function (s, r) { return s + r[2]; }, 0);
    if (gp && gp.m) {
      var gs = 0, gt = 0; out.forEach(function (r) { var g = gp.m[r[0]]; if (g) { gs += g[0]; gt += g[1]; } r.push(g ? g[0].toFixed(2) : '-', g ? g[2] + '%' : '-'); });
      return table(['팀', '출품(대)', '낙찰(대)', '낙찰률(%)', '매출이익(억원)', '달성률(매출이익)'], out.concat([['합계', sn, sw, sn ? sw / sn * 100 : 0, gs.toFixed(2), gt ? Math.round(gs / gt * 100) + '%' : '-']]), [0, 0, 0, 'p']) + '<p class="cbm">매출이익 = 팀 KPI 기준(VAT 별도, ' + esc(gp.s) + ') · 출품 · 낙찰 = 출품 분류 기준</p>';
    }
    return table(['팀', '출품(대)', '낙찰(대)', '낙찰률(%)'], out.concat([['합계', sn, sw, sn ? sw / sn * 100 : 0]]), [0, 0, 0, 'p']) + (gp === null ? '<p class="cbm">팀 매출이익은 주간보고 팀별 표가 있는 회차(11/25 이후)와 월간보고(10월 마감부터) · 이번 달 누적에만 있습니다.</p>' : '');
  }
  function teamHit(q) { for (var i = 0; i < TEAMS.length - 1; i++) if (TEAMS[i][1].test(q)) return TEAMS[i]; return null; }
  function ansTeam(T, o) {
    var all = teams(), mine = all.filter(function (x) { return T[2].indexOf(x[2]) >= 0; }), L = mine.length ? mine[mine.length - 1][0] : lastDate(), sc, ttl;
    var r = findRound(o);
    if (r) { sc = mine.filter(function (x) { return x[0] === r[0]; }); ttl = md(r[0]) + ' 회차'; }
    else if (o.month) { var y = o.year || +L.slice(0, 4); sc = mine.filter(function (x) { return +x[0].slice(0, 4) === y && x[1] === o.month; }); ttl = y + '년 ' + o.month + '월'; }
    else if (o.year) { sc = mine.filter(function (x) { return +x[0].slice(0, 4) === o.year; }); ttl = o.year + '년'; }
    else { var m0 = +L.slice(5, 7), y0 = +L.slice(0, 4); sc = mine.filter(function (x) { return +x[0].slice(0, 4) === y0 && x[1] === m0; }); ttl = y0 + '년 ' + m0 + '월 누적'; }
    if (!sc.length) return '<p>' + esc(T[0]) + ' ' + esc(ttl) + ' 자료가 없습니다. 팀별 자료는 2026년 1월 회차부터 있습니다.</p>';
    var by = {}, ds = []; sc.forEach(function (x) { if (!by[x[0]]) { by[x[0]] = [0, 0]; ds.push(x[0]); } by[x[0]][0] += x[3]; by[x[0]][1] += x[4]; });
    var n = 0, w = 0; ds.forEach(function (d) { n += by[d][0]; w += by[d][1]; });
    var tn = 0; all.forEach(function (x) { if (by[x[0]]) tn += x[3]; });
    var h = kp(T[0] + ' · ' + ttl + (ds.length > 1 ? '(' + ds.length + '개 회차)' : ''), [['출품', n0(n) + '대', tn ? '전사의 ' + p1(n / tn * 100) : '', '', 'nt'], ['낙찰', n0(w) + '대'], ['낙찰률', p1(n ? w / n * 100 : 0)]]);
    if (ds.length > 1) h += table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], ds.slice(-12).map(function (d) { return [md(d), by[d][0], by[d][1], by[d][0] ? by[d][1] / by[d][0] * 100 : 0]; }), [0, 0, 0, 'p']);
    return h + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계라 공식 낙찰과 조금 다를 수 있음)');
  }

  function ansRound(r, o) {
    var R = rounds(), i = R.indexOf(r), pv = i > 0 ? R[i - 1] : null;
    var h = kp(r[1] + '년 ' + md(r[0]) + ' 회차', [['출품', n0(r[3]) + '대', pv ? diffTxt(r[3], pv[3], '대') : ''], ['낙찰', n0(r[4]) + '대', pv ? diffTxt(r[4], pv[4], '대') : ''], ['낙찰률', p1(r[5]), pv ? dP(r[5], pv[5]) : ''], ['유찰', n0(r[3] - r[4]) + '대', pv ? diffTxt(r[3] - r[4], pv[3] - pv[4], '대') : '']], pv ? '증감 = 직전 회차 ' + md(pv[0]) + '(출품 ' + n0(pv[3]) + ' · 낙찰 ' + n0(pv[4]) + '대 · ' + p1(pv[5]) + ') 대비' : '');
    if (o.team) {
      var t = teams().filter(function (x) { return x[0] === r[0]; }).sort(function (a, b) { return b[3] - a[3]; });
      if (t.length) {
        h += teamAgg(t, teamGP('r', r[1], r[0]));
        h += src('일보 누적 실적(경매 다음 날 집계 기준이라 공식 낙찰과 조금 다를 수 있음)');
        return h;
      }
      h += '<p class="cbm">이 회차의 출품 분류별 자료는 2026년 1월 회차부터 있습니다.</p>';
    }
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  function sum(rs) { var n = 0, w = 0; rs.forEach(function (r) { n += r[3]; w += r[4]; }); return { n: n, w: w, c: rs.length, p: n ? w / n * 100 : 0 }; }

  function ansMonth(y, mo, o) {
    var R = rounds(), rs = R.filter(function (r) { return r[1] === y && r[2] === mo; });
    if (!rs.length) return '<p>' + y + '년 ' + mo + '월 경매 회차 자료가 없습니다. 자료 범위는 ' + R[0][0] + ' ~ ' + lastDate() + '입니다.</p>';
    var s = sum(rs), py = R.filter(function (r) { return r[1] === y - 1 && r[2] === mo; }), t = py.length ? sum(py) : null;
    var an = Math.round(s.n / s.c), aw = Math.round(s.w / s.c), h = kp(y + '년 ' + mo + '월 · ' + s.c + '개 회차', [
      ['출품', n0(s.n) + '대', t ? '회차당 ' + diffTxt(an, Math.round(t.n / t.c), '대') : '', '회차당 ' + n0(an) + '대'],
      ['낙찰', n0(s.w) + '대', t ? '회차당 ' + diffTxt(aw, Math.round(t.w / t.c), '대') : '', '회차당 ' + n0(aw) + '대'],
      ['낙찰률', p1(s.p), t ? dP(s.p, t.p) : '']], t ? '증감 = 전년 ' + mo + '월(' + t.c + '개 회차, 회차당 출품 ' + n0(Math.round(t.n / t.c)) + ' · 낙찰 ' + n0(Math.round(t.w / t.c)) + '대 · ' + p1(t.p) + ') 대비' : '');
    if (o.team) {
      var tm = teams().filter(function (x) { return +x[0].slice(0, 4) === y && x[1] === mo; });
      if (tm.length) return h + teamAgg(tm, teamGP('m', y, mo)) + src('일보 누적 실적(경매 다음 날 집계 기준)');
      h += '<p class="cbm">팀별 자료는 2026년 회차부터 있어 전사 회차별 값으로 답합니다.</p>';
    }
    h += table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], rs.map(function (r) { return [md(r[0]), r[3], r[4], r[5]]; }), [0, 0, 0, 'p']);
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  function ansYear(y, o) {
    var R = rounds(), rs = R.filter(function (r) { return r[1] === y; });
    if (!rs.length) return '<p>' + y + '년 자료가 없습니다. 자료 범위는 2024 ~ ' + lastDate().slice(0, 4) + '년입니다.</p>';
    var s = sum(rs), last = rs[rs.length - 1][0], mmdd = last.slice(5);
    var py = R.filter(function (r) { return r[1] === y - 1 && r[0].slice(5) <= mmdd; }), pn = '같은 기간'; if (!py.length) { py = R.filter(function (r) { return r[1] === y - 1; }).slice(0, s.c); pn = '첫 회차부터 같은 회차 수'; } var t = py.length ? sum(py) : null;   // 2026-12-27: 새해 첫 회차(1/6)가 지난해 첫 회차(1/7)보다 일러 비교가 빠지던 것
    var h = kp(y + '년 · ' + s.c + '개 회차(~' + md(last) + ')', [['출품', n0(s.n) + '대', t ? diffTxt(s.n, t.n, '대') : ''], ['낙찰', n0(s.w) + '대', t ? diffTxt(s.w, t.w, '대') : ''], ['낙찰률', p1(s.p), t ? dP(s.p, t.p) : '']],
      t ? '증감 = 전년 ' + pn + '(' + t.c + '개 회차, 출품 ' + n0(t.n) + ' · 낙찰 ' + n0(t.w) + '대 · ' + p1(t.p) + ') 대비' : '');
    if (o && o.team) { var tm = teams().filter(function (x) { return +x[0].slice(0, 4) === y; }); if (tm.length) return h + teamAgg(tm) + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계라 공식 낙찰과 조금 다를 수 있음)'); h += '<p class="cbm">팀별 자료는 2026년 회차부터 있어 전사 월별 값으로 답합니다.</p>'; }   // 2026-12-27: '올해 팀별 실적'이 전사 월별 표로 나오던 것
    var by = {}; rs.forEach(function (r) { var a = by[r[2]] || (by[r[2]] = []); a.push(r); });
    h += table(['월', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], Object.keys(by).map(function (k) { var u = sum(by[k]); return [k + '월', u.c, u.n, u.w, u.p]; }), [0, 0, 0, 0, 'p'], [1]);
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  // 차종 이름 맞추기(2026-12-12 사용자 지시 "단어를 맞추는 게 좋을 듯"): 같은 이름 → 이름으로 시작 → 3글자 이상이면 포함 순
  function carHit(q) {
    var T = KB.tables['수출 차종 × 국가']; if (!T) return null;
    var names = T.names || (T.names = T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i && v !== '미상'; }));
    var qz9 = q.replace(/\s+/g, '').toLowerCase(), fh = names.filter(function (n) { var a = n.replace(/\s/g, '').toLowerCase(); return a.length >= 3 && /\s|[가-힣]{3,}/.test(n) && qz9.indexOf(a) >= 0; });
    fh = fh.filter(function (n) { return !fh.some(function (m) { return m !== n && m.replace(/\s/g, '').indexOf(n.replace(/\s/g, '')) >= 0; }); });   // 2026-12-14 50만 개 점검: 여러 낱말 차종(디스커버리 스포츠)은 전체 이름 우선
    if (fh.length) return fh.slice(0, 6);   // 2026-12-14: 체로키처럼 한 낱말 차종도 전체 이름 우선(로체 오인 방지)
    var toks = q.replace(/\d{1,2}\s*\/\s*\d{1,2}/g, ' ').replace(/[^\w가-힣]/g, ' ').split(/\s+/).map(strip).filter(function (t) { return t.length >= 2 && !BASIC.test(t); });
    var nz = function (x) { return x.replace(/\s/g, '').toLowerCase(); };
    for (var pass = 0; pass < 3; pass++) {
      var hit = names.filter(function (n) { var a = nz(n); return toks.some(function (t) { t = nz(t); return pass === 0 ? a === t : pass === 1 ? a.indexOf(t) === 0 && t.length >= 2 : t.length >= 3 && a.indexOf(t) >= 0; }); });
      if (hit.length) return hit.slice(0, 6);
    }
    return null;
  }
  function ansCarCountry(cars, o) {
    var T = KB.tables['수출 차종 × 국가'], rs = T.rows.filter(function (r) { return cars.indexOf(r[0]) >= 0; });
    var ag = {}, tot = 0, lt = 0; rs.forEach(function (r) { var a = ag[r[1]] || (ag[r[1]] = [r[1], r[2], 0, 0]); a[2] += r[3]; a[3] += r[4]; tot += r[3]; lt += r[4]; });
    var L = Object.keys(ag).map(function (k) { return ag[k]; }).filter(function (a) { return !/미확정|^기타$/.test(a[0]); });
    var latest = o.latest === 1; L.sort(function (a, b) { return latest ? b[3] - a[3] : b[2] - a[2]; }); L = L.filter(function (a) { return latest ? a[3] > 0 : a[2] > 0; });
    var nm = cars.join(' · '), base = latest ? lt : tot, idx = latest ? 3 : 2;
    if (!base) return '<p>' + esc(nm) + ' 수출 회원사 낙찰이 ' + (latest ? '최근 회차에 ' : '') + '없습니다.</p>';
    var ttl = nm + ' 수출 국가 순위 · ' + (latest ? md(T.last) + ' 회차' : cumT());
    return kp(ttl, L.slice(0, 3).map(function (a, i) { return [(i + 1) + '위 ' + a[0], n0(a[idx]) + '대', p1(a[idx] / base * 100), a[1]]; }), nm + ' 수출 회원사 낙찰 ' + n0(base) + '대 · 비중 = 이 차종 수출 낙찰 중') +
      (L.length > 3 ? table(['순위(위)', '국가', '낙찰(대)', '비중(%)'], L.slice(3, 10).map(function (a, i) { return [i + 4, a[0], a[idx], a[idx] / base * 100]; }), [0, 0, 0, 'p']) : '') + src(T.desc);
  }
  // 2026-12-30: 26년 연간 목표 = 1~7월 실적 + 8~12월 목표(2026-12-28 사용자 확정, 12-29 취합본에서 전사 · 팀 모두 이 기준으로 통일). 월 목표는 그대로
  var GOALY = { 2026: { '전사 합계': [107011, 53210], '출품영업': [54415, 26482], 'FC': [30422, 15589], '법인영업': [16835, 8599], '플랫폼매입': [2261, 1345], '코오롱인증중고차(시너지)': [2952, 1113] } };
  // 목표 대수(26년 조정계획, 일보 목표 설정). 2026-12-12 사용자 지적("26년도 출품영업팀 목표 대수")
  function ansTarget(Tm, o) {
    var GY = (o.year && KB.tables['팀별 월 목표 ' + o.year] ? o.year : 0) || (KB.tables['팀별 월 목표 ' + lastDate().slice(0, 4)] ? +lastDate().slice(0, 4) : 2026), G = KB.tables['팀별 월 목표 ' + GY]; if (!G) return null;
    var nm = Tm ? Tm[0] : '전사 합계', row = G.rows.filter(function (r) { return r[0] === nm; })[0]; if (!row) return null;
    var ex = row.slice(1, 13), wn = row.slice(13, 25), L = (rounds().filter(function (r) { return r[1] === GY; }).pop() || [lastDate()])[0], LM = +L.slice(5, 7), mo = o.month || 0;
    var keys = Tm ? Tm[2] : null, act = {}; teams().forEach(function (x) { if (+x[0].slice(0, 4) !== GY || (keys && keys.indexOf(x[2]) < 0)) return; var a = act[x[1]] || (act[x[1]] = [0, 0]); a[0] += x[3]; a[1] += x[4]; });
    if (!Tm) { act = {}; rounds().forEach(function (r) { if (r[1] !== GY) return; var a = act[r[2]] || (act[r[2]] = [0, 0]); a[0] += r[3]; a[1] += r[4]; }); }
    var sum = function (a, n) { var t = 0; for (var i = 0; i < n; i++) t += a[i] || 0; return t; }, hw = wn[0] != null;
    var ya = 0, yw = 0; for (var m = 1; m <= 12; m++) if (act[m]) { ya += act[m][0]; yw += act[m][1]; }
    var gy = (GOALY[GY] || {})[nm], ge = gy ? gy[0] : sum(ex, 12), gw = gy ? gy[1] : hw ? sum(wn, 12) : 0;
    var c = [[GY + '년 출품 목표', n0(Math.round(ge)) + '대', '', gy ? '1~7월 실적 + 8~12월 목표' : '월 평균 ' + n0(Math.round(ge / 12)) + '대'], ['출품 실적(~' + md(L) + ')', n0(ya) + '대', '연 목표의 ' + p1(ya / ge * 100), '', 'nt']];
    if (gw) c.push([GY + '년 낙찰 목표', n0(Math.round(gw)) + '대', '', '낙찰 실적 ' + n0(yw) + '대(' + p1(yw / gw * 100) + ')']);
    var mm = mo || LM, ma = act[mm] || [0, 0];
    c.push([mm + '월 출품 목표', n0(Math.round(ex[mm - 1])) + '대', ma[0] ? '실적 ' + n0(ma[0]) + '대' + (ex[mm - 1] ? ' · ' + p1(ma[0] / ex[mm - 1] * 100) : '') : '', G.days ? '경매 ' + G.days[mm - 1] + '회 · 주 목표 ' + n0(Math.round(ex[mm - 1] / G.days[mm - 1])) + '대' : '', ma[0] >= ex[mm - 1] ? 'up' : 'dn']);
    if (hw && /낙찰/.test(o.q || '') && !/낙찰률/.test(o.q || '')) c.push([mm + '월 낙찰 목표', n0(Math.round(wn[mm - 1])) + '대', ma[1] ? '실적 ' + n0(ma[1]) + '대' + (wn[mm - 1] ? ' · ' + p1(ma[1] / wn[mm - 1] * 100) : '') : '', G.days ? '경매 ' + G.days[mm - 1] + '회 · 주 목표 ' + n0(Math.round(wn[mm - 1] / G.days[mm - 1])) + '대' : '', ma[1] >= wn[mm - 1] ? 'up' : 'dn']);  // 2026-12-16 점검: 낙찰 목표를 물으면 그 달 낙찰 목표를 앞에
    if (o.month || /이번\s*달|당월/.test(o.q || '')) { var mc = c.pop(); c.unshift(mc); }  // 2026-12-15: 달을 물으면 그 달 목표를 맨 앞에
    var h = kp(nm + ' ' + ((o.month || /이번\s*달|당월/.test(o.q || '')) ? mm + '월 목표 대수' : GY + '년 목표 대수'), c, mm === LM ? mm + '월 실적은 경매가 지난 회차까지 · 목표는 월 전체' : '');
    h += table(['월', '출품 목표(대)', '출품 실적(대)', '달성률(%)'].concat(hw ? ['낙찰 목표(대)', '낙찰 실적(대)'] : []), ex.map(function (v, i) { var a = act[i + 1]; return [(i + 1) + '월', Math.round(v), a ? a[0] : '-', a && v ? a[0] / v * 100 : '-'].concat(hw ? [Math.round(wn[i]), a ? a[1] : '-'] : []); }), [0, 0, 0, 'p', 0, 0], hw ? [4, 5] : []);
    return h + src(G.desc + (Tm ? ' · 실적 = 일보 누적 실적(출품 분류 기준)' : ' · 실적 = 출품 및 낙찰 추이'));
  }
  function ansCountry(o) {
    var T = KB.tables['수출 국가별 회원사 · 낙찰'], rows = T.rows;
    var hit = rows.filter(function (r) { var nm = r[0].replace(/\(.*\)/, '').trim(); return nm.length >= 2 && !/미확정/.test(r[0]) && o.q.indexOf(nm) >= 0; });
    var reg = rows.map(function (r) { return r[1]; }).filter(function (v, i, a) { return v && v !== '기타' && a.indexOf(v) === i && v.split('/').some(function (p) { return (p === '아시아' ? /(^|[^앙])아시아/.test(o.q) : o.q.indexOf(p) >= 0) || (p === 'CIS' && /중앙\s*아시아|cis/i.test(o.q)); }); });
    if (hit.length) {
      return table(['국가', '권역', '수출 회원사(개소)', '낙찰 회원사(개소)', '누적 낙찰(대)', '최근 회차 낙찰(대)'], hit.map(function (r) { return [r[0], r[1], r[2], r[3], r[4], r[7]]; }), null, [1]) + src(T.desc);
    }
    var rs = reg.length ? rows.filter(function (r) { return reg.indexOf(r[1]) >= 0; }) : rows.slice();
    if (o.latest) {   // 이번 · 최근 경매 국가 순위 = 최근 회차 낙찰(회원사 분석은 최근 회차만 국가별 값이 있음)
      var LR = rounds()[rounds().length - 1], rs2 = rs.filter(function (r) { return r[7] > 0 && !/미확정/.test(r[0]); }).sort(function (a, b) { return b[7] - a[7]; }), t7 = rows.reduce(function (s, r) { return s + (r[7] || 0); }, 0);
      var nt = o.latest === 2 ? '<p class="cbm">국가별 값은 최근 회차만 있어 ' + md(LR[0]) + ' 회차로 답합니다. 그 전 회차 국가별 값은 게시 자료에 없습니다.</p>' : '';
      var NN = o.topN || 10;
      return nt + kp(md(LR[0]) + ' 회차 ' + (reg.length ? reg.join(' · ') + ' ' : '') + '수출 낙찰 순위', rs2.slice(0, Math.min(3, NN)).map(function (r, i) { return [(i + 1) + '위 ' + r[0], n0(r[7]) + '대', p1(r[7] / t7 * 100), r[1]]; }), '그 회차 수출 회원사 낙찰 ' + n0(t7) + '대 · 전사 낙찰 ' + n0(LR[4]) + '대의 ' + p1(t7 / LR[4] * 100) + ' · 비중 = 수출 낙찰 중') +
        (NN > 3 && rs2.length > 3 ? table(['순위(위)', '국가', '낙찰(대)', '비중(%)'], rs2.slice(3, NN).map(function (r, i) { return [i + 4, r[0], r[7], r[7] / t7 * 100]; }), [0, 0, 0, 'p']) : '') + src(T.desc);
    }
    rs.sort(function (a, b) { return b[4] - a[4]; });
    var N = o.topN || 10, tot = rows.reduce(function (s, r) { return s + r[4]; }, 0);
    var rsum = rs.reduce(function (s, r) { return s + r[4]; }, 0), rcnt = rs.reduce(function (s, r) { return s + r[3]; }, 0);
    var yr = cumT();
    var h = reg.length ? kp(reg.join(' · ') + ' 권역 · ' + yr, [['권역 수출 낙찰', n0(rsum) + '대', p1(rsum / tot * 100), '수출 누적 ' + n0(tot) + '대 중'], ['국가', rs.length + '개국'], ['수출 회원사', n0(rs.reduce(function (s2, r) { return s2 + r[2]; }, 0)) + '개소', '', '낙찰 회원사 ' + n0(rcnt) + '개소', 'nt']]) :
      kp(yr + ' 수출 낙찰 순위', rs.slice(0, Math.min(3, N)).map(function (r, i) { return [(i + 1) + '위 ' + r[0], n0(r[4]) + '대', p1(r[4] / tot * 100), '최근 회차 ' + n0(r[7]) + '대']; }), '수출 회원사 누적 낙찰 ' + n0(tot) + '대 · 비중 = 수출 누적 중');
    h += table(['순위(위)', '국가', '누적 낙찰(대)', '비중(%)', '최근 회차(대)'], rs.slice(reg.length ? 0 : 3, N).map(function (r, i) { return [i + (reg.length ? 1 : 4), r[0], r[4], r[4] / tot * 100, r[7]]; }), [0, 0, 0, 'p', 0], [4]);
    return h + src(T.desc);
  }


  /* 공매(2026-12-12 사용자 지적 "공매 물어봤는데 엉뚱한 소리"): 일보 공매 탭과 같은 원천, 낙찰률 = 낙찰 ÷ (낙찰 + 유찰) */
  function ansPub(o) {
    var T = KB.tables['공매 회차별']; if (!T) return null;
    var R = T.rows, m, sel, ttl, h9 = '', L = lastDate(), LY = +L.slice(0, 4);
    function rt(w, l) { return w + l ? p1(w / (w + l) * 100) : '-'; }
    function sum(rs) { var a = { n: 0, w: 0, l: 0, rp: 0 }; rs.forEach(function (r) { a.n += r[3]; a.w += r[4]; a.l += r[5]; a.rp += r[6] + r[7]; }); return a; }
    if ((m = o.q.match(/(\d{1,3})\s*회(?:차)?(?![가-힣]*원)/))) { sel = R.filter(function (r) { return r[0] === +m[1]; }); ttl = m[1] + '회차 공매'; }
    else if (o.month) { sel = R.filter(function (r) { return +r[1].slice(0, 4) === (o.year || LY) && +r[1].slice(5, 7) === o.month; }); ttl = o.month + '월 공매(시작일 기준, 일보와 같음)'; }
    else if ((m = o.q.match(/낙찰\s*률\S*\s*(제일|가장)\s*(높|낮)|(제일|가장)\s*(높|낮)\S*\s*낙찰\s*률/))) {   // 2026-12-14 05시: 공매 낙찰률 순위(종료분 10대 이상)
      var lw = /낮/.test(m[2] || m[4]), rr = function (r) { return r[4] / (r[4] + r[5]) * 100; };
      sel = R.filter(function (r) { return r[4] + r[5] >= 10; }).slice().sort(function (x, y) { return lw ? rr(x) - rr(y) : rr(y) - rr(x); }).slice(0, 5); ttl = '공매 낙찰률 ' + (lw ? '낮은' : '높은') + ' 회차 순';
      var t1 = sel[0]; if (t1) return '<p><b>' + esc(ttl) + ' · 1위 ' + t1[0] + '회차 낙찰률 ' + p1(rr(t1)) + '</b>(낙찰 ÷ (낙찰 + 유찰), 종료 10대 이상 회차)</p>' +
        table(['회차', '종료일', '출품(대)', '낙찰(대)', '유찰(대)', '낙찰률(%)'], sel.map(function (r) { return [r[0] + '회차', md(r[2]), r[3], r[4], r[5], rr(r)]; }), [0, 0, 0, 0, 0, 'p']) + src(T.desc); }
    else if ((m = o.q.match(/(유찰|낙찰|출품|응찰|입찰)\S*\s*(제일|가장)\s*(많|적)|(제일|가장)\s*(많|적)\S*\s*(유찰|낙찰|출품|응찰|입찰)/))) {   // 2026-12-14: 공매 회차 순위
      var kk = m[1] || m[6], few = /적/.test(m[3] || m[5]), ci = { '출품': 3, '낙찰': 4, '유찰': 5, '응찰': 8, '입찰': 9 }[kk];
      sel = R.filter(function (r) { return r[ci] != null; }).slice().sort(function (x, y) { return few ? x[ci] - y[ci] : y[ci] - x[ci]; }).slice(0, 5); ttl = '공매 ' + kk + ' ' + (few ? '적은' : '많은') + ' 회차 순';
      var tp = sel[0]; if (tp) { var h0 = '<p><b>' + esc(ttl) + ' · 1위 ' + tp[0] + '회차 ' + kk + ' ' + n0(tp[ci]) + (ci >= 8 ? (ci === 8 ? '명' : '건') : '대') + '</b></p>';
        return h0 + table(['회차', '종료일', '출품(대)', '낙찰(대)', '유찰(대)', '응찰 회원(명)', '입찰(건)'], sel.map(function (r) { return [r[0] + '회차', md(r[2]), r[3], r[4], r[5], r[8] == null ? '-' : r[8], r[9] == null ? '-' : r[9]]; }), null, [5, 6]) + src(T.desc); } }
    else if (/다음\s*(회차|공매)|언제\s*(해|열|시작|하나|있)|일정/.test(o.q) && !/\d{1,3}\s*회/.test(o.q)) {   // 2026-12-17 08:41: 공매 다음 회차 · 일정
      var lr = R[R.length - 1], go = R.filter(function (r) { return r[6] + r[7] > 0; });
      return '<p><b>최근 공매 ' + lr[0] + '회차 · ' + md(lr[1]) + ' ~ ' + md(lr[2]) + '</b></p><p>다음 회차 일정은 게시 자료에 아직 없습니다.' + (go.length ? ' 진행 중 · 예정 회차는 ' + go.map(function (r) { return r[0] + '회차'; }).join(' · ') + '입니다.' : '') + ' 일정은 법인영업팀 공지로 확인해 주세요.</p>' +
        table(['회차', '시작일', '종료일', '출품(대)', '낙찰(대)', '유찰(대)'], R.slice(-4).reverse().map(function (r) { return [r[0] + '회차', md(r[1]), md(r[2]), r[3], r[4], r[5]]; }), [0, 0, 0, 0, 0, 0]) + src(T.desc); }
    else if (o.latest || /최근|마지막|직전/.test(o.q)) { var dn = R.filter(function (r) { return r[4] + r[5] > 0; }); sel = dn.slice(-1); ttl = '결과가 나온 최근 공매 ' + (sel[0] ? sel[0][0] + '회차' : ''); var pd9 = R.filter(function (r) { return sel[0] && r[0] > sel[0][0] && r[6] + r[7] > 0; }); if (pd9.length) h9 = '<p>' + pd9.map(function (r) { return r[0] + '회차(' + md(r[1]) + ' ~ ' + md(r[2]) + ', 출품 ' + n0(r[3]) + '대)'; }).join(' · ') + '는 아직 결과가 없습니다.</p>'; }
    if (sel && !sel.length) return '<p>' + esc(ttl) + ' 자료가 없습니다. 공매 자료는 ' + R[0][0] + '회차(' + md(R[0][1]) + ' 시작)부터 있습니다.</p>' + src(T.desc);
    var all = sum(R), h = h9;
    if (!sel) {  // 기본: 누적 + 이번 달
      var mm = R[R.length - 1][1].slice(0, 7), cur = R.filter(function (r) { return r[1].slice(0, 7) === mm; }), c = sum(cur);
      h += '<p><b>공매 누적(' + R[0][0] + '~' + R[R.length - 1][0] + '회차) 출품 ' + n0(all.n) + '대 · 낙찰 ' + n0(all.w) + '대 · 유찰 ' + n0(all.l) + '대 · 낙찰률 ' + rt(all.w, all.l) + '</b>(종료분 기준, 진행 중 · 예정 ' + n0(all.rp) + '대 제외)</p>';
      h += '<p>' + (+mm.slice(5)) + '월(시작일 기준) 출품 ' + n0(c.n) + '대 · 낙찰 ' + n0(c.w) + '대 · 유찰 ' + n0(c.l) + '대 · 낙찰률 ' + rt(c.w, c.l) + (c.rp ? ' · 진행 중 · 예정 ' + n0(c.rp) + '대' : '') + '</p>';
      sel = R.slice(-6); ttl = '최근 6개 회차';
    } else {
      var a = sum(sel);
      if (a.w + a.l === 0 && a.rp) h += '<p><b>' + esc(ttl) + ' · 출품 ' + n0(a.n) + '대(진행 중 · 예정 ' + n0(a.rp) + '대), 아직 결과가 없습니다.</b></p>'; else
      h += '<p><b>' + esc(ttl) + ' 출품 ' + n0(a.n) + '대 · 낙찰 ' + n0(a.w) + '대 · 유찰 ' + n0(a.l) + '대 · 낙찰률 ' + rt(a.w, a.l) + '</b>' + (a.rp ? '(진행 중 · 예정 ' + n0(a.rp) + '대 제외)' : '') + '</p>';
    }
    if (sel.length === 1) h += '<p>기간 ' + md(sel[0][1]) + ' ~ ' + md(sel[0][2]) + '(시작 ~ 종료)</p>';   // 2026-12-16 02시 점검: 회차 기간
    h += table(['회차', '기간(시작 ~ 종료)', '출품(대)', '낙찰(대)', '유찰(대)', '진행 · 예정(대)', '낙찰률(%)', '응찰 회원(명)', '입찰(건)'],
      sel.map(function (r) { return [r[0] + '회차', md(r[1]) + ' ~ ' + md(r[2]), r[3], r[4], r[5], r[6] + r[7], r[4] + r[5] ? rt(r[4], r[5]) : '진행 중', r[8] == null ? '자료 없음' : r[8], r[9] == null ? '자료 없음' : r[9]]; }), null, [5, 7, 8]);
    return h + src(T.desc + ' · 공매 유찰 뒤 경매 전환은 일간보고 공매 탭');
  }

  /* 2026-12-27 새벽 점검(field-5): 유찰 재고 목록 자료에 차량 상태 확인 · 가격 가이드 어려움 368대가 없어, 있는 차를 '없습니다' · '0대'로 답하던 것 →
     자료에 네 판정이 모두 있으면 유찰 재고 전체로 답하고, 두 판정이 빠진 자료면 그 사실과 확인할 화면을 함께 알림 */
  var SVD = ['가격 조정', '회원 부족', '차량 상태 확인', '희망가 15% 초과', '같은 트림 낙찰 없음'], SVO = SVD[3] + ' · ' + SVD[4];   // 2026-12-28 가격 가이드 어려움을 둘로 나눔. 옛 이름으로 물으면 두 판정을 함께 답함(SVO)
  function jdOk(v, jd) { return v === jd || (jd === SVO && (v === SVD[3] || v === SVD[4])); }
  function stkFull() { var V = KB.tables['현재 유찰 재고 차량']; if (V && V.FU == null) V.FU = V.rows.some(function (r) { return SVD.indexOf(r[13]) >= 2; }); return !!(V && V.FU); }
  /* 2026-12-28: MATCH-UP이 유찰 재고 전체(1,331대)와 판정 대상(1,319대, 최근 낙찰 뒤 유찰 12대를 뺀 대수)을 나누어 적으므로 답도 두 대수를 함께 적음 */
  function stkAll(J, tot) { var e = J.exc || 0;
    return kp((e ? J.last + ' 유찰 재고 ' + n0(tot + e) + '대 · 판정 대상 ' + n0(tot) + '대' : '현재 유찰 재고 ' + n0(tot) + '대 · ' + J.last + ' 경매 기준'), J.rows.map(function (r) { return [r[0], n0(r[1]) + '대', p1(r[1] / (tot + e) * 100)]; }).concat(e ? [['최근 낙찰 뒤 유찰', n0(e) + '대', p1(e / (tot + e) * 100), '판정 대상에서 제외', 'nt']] : [])); }
  /* 2026-12-28: 유찰 재고 대책(할 일별 대수) */
  function ansPlan(q) { var d = docOf('매칭테이블 유찰 재고 대책'); if (!d || !/유찰|재고|안\s*팔린|회원\s*부족|가격\s*조정|상태\s*확인|가격\s*가이드|15\s*%?\s*(?:초과|넘)|(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)/.test(q) || !/대책|할\s*일|조치|대응|어떻게\s*(?:해야|하면|처리|할)/.test(q) || /공매|KAI|라이브|erp|재고\s*자산|평가액|\d+\s*\/\s*\d+|지난/i.test(q)) return null;
    var L = d.text.split('\n'), h = (L[0].match(/할 일 있는 차량 ([\d,]+) \/ ([\d,]+)대 · 기한 (\S+ \S+)/) || []), R = L.slice(1).map(function (l) { return l.split(' | '); }).filter(function (r) { return r.length === 4; }); if (!h[1] || !R.length) return null;
    var jd = /회원\s*부족/.test(q) ? '회원 부족' : /가격\s*조정/.test(q) ? '가격 조정' : /상태\s*확인/.test(q) ? '차량 상태 확인' : /가이드/.test(q) ? SVO : /희망가\s*15\s*%?\s*(?:초과|넘)/.test(q) ? SVD[3] : /(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)\S*\s*없/.test(q) ? SVD[4] : ''; if (jd) R = R.filter(function (r) { return jdOk(r[0], jd); });
    var n = R.reduce(function (s, r) { return s + (/할 일 없음/.test(r[1]) ? 0 : +r[3].replace(/,/g, '')); }, 0), J8 = jd && [jd, KB.tables['유찰 재고 판정별'].rows.reduce(function (s, r) { return s + (jdOk(r[0], jd) ? r[1] : 0); }, 0)];
    return '<p><b>유찰 재고 대책 · ' + (jd ? jd + ' 할 일 있는 차량 ' + n0(n) + (J8 ? ' / ' + n0(J8[1]) : '') + '대' : '할 일 있는 차량 ' + h[1] + ' / ' + h[2] + '대') + '</b>(기한 ' + esc(h[3]) + ')</p>' + table(['판정 · 할 일', '담당 팀(대)', '차량(대)'], R.map(function (r) { return [r[0] + ' · ' + r[1], /^\s*-?\s*$/.test(r[2]) ? '담당 팀 없음' : r[2], +r[3].replace(/,/g, '')]; })) + src('MATCH-UP 프로젝트 유찰 재고 대책'); }
  /* 2026-12-28: 회원 부족 차를 안내할 회원사(최근 비슷한 차를 낙찰받은 회원사) */
  function ansBuy(q) { var d = docOf('매칭테이블 안내할 회원사'); if (!d || !/안내할\s*(?:회원|업체|상사|곳)|(?:회원\s*부족|유찰)\S*.{0,14}(?:어느|어디|누구|누굴|어떤)\s*\S{0,5}\s*(?:회원|업체|상사|한테|에게|에|안내|연락|권)/.test(q) || /공매|KAI|라이브|비활성|신규/i.test(q)) return null;
    var L = d.text.split('\n'), h = L[0].match(/(\d[\d,]*)개소.*안내할 차량 ([\d,]+) \/ ([\d,]+)대/), R = L.slice(1).map(function (l) { return l.split(' | '); }).filter(function (r) { return r.length === 7; }); if (!h || !R.length) return null;
    return '<p><b>회원 부족 차량을 안내할 회원사 ' + h[1] + '개소 · 안내할 차량 ' + h[2] + ' / ' + h[3] + '대</b></p>' + (/ \/ /.test(R[0][4]) ? table(['순위(위)', '회원사', '안내할 차량(대)', '먼저 권할 차(대)', '누적 안내(대)', '비슷한 차 최근 낙찰일'], R.slice(0, 10).map(function (r) { return [+r[0], r[1].replace(/\s*(같은 상호 \d+개소)$/, '($1)'), +r[2].replace(/,/g, ''), +r[3].replace(/,/g, ''), +r[4].split(' / ')[0].replace(/,/g, ''), r[5]]; }))/* 2026-12-30 오더부터: 통화할 순서 */ : table(['순위(위)', '회원사', '새로 안내되는 차량(대)', '안내할 차량(대)', '누적 안내(대)', '비슷한 차 최근 낙찰일'], R.slice(0, 10).map(function (r) { return [+r[0], r[1].replace(/\s*(같은 상호 \d+개소)$/, '($1)'), +r[4].replace(/,/g, ''), +r[2].replace(/,/g, ''), +r[5].split(' / ')[0].replace(/,/g, ''), r[6]]; }))) + src('MATCH-UP 프로젝트 안내할 회원사(최근 비슷한 차를 낙찰받은 회원사)'); }
  function stkBase() { var V = KB.tables['현재 유찰 재고 차량']; var J9 = KB.tables['유찰 재고 판정별']; return (stkFull() ? (J9 && J9.exc ? '판정 대상 유찰 재고 ' : '유찰 재고 ') : '가격 조정 · 회원 부족 판정 ') + n0(V.rows.length) + '대'; }
  function stkMiss() { if (stkFull()) return ''; var a = KB.tables['유찰 재고 판정별'].rows.filter(function (r) { return SVD.indexOf(r[0]) >= 2 && r[1]; }); return a.length ? a.map(function (r) { return r[0] + ' ' + n0(r[1]) + '대'; }).join(' · ') + '는 이 목록에 없습니다. 전체 차량은 MATCH-UP 프로젝트의 유찰 매칭 현황 화면에서 확인합니다.' : ''; }
  function stkCnt(rows) { return SVD.map(function (v) { return [v, rows.filter(function (r) { return r[13] === v; }).length]; }).filter(function (c, i) { return c[1] || i < 2; }); }   // 판정별 대수(가격 조정 · 회원 부족은 0대여도 표시)
  function stkTeam(V) {   // 출품 팀 × 판정 표
    var vs = stkFull() ? SVD : SVD.slice(0, 2), ag = {}; V.rows.forEach(function (r) { var a = ag[r[10]] || (ag[r[10]] = { n: 0 }); a[r[13]] = (a[r[13]] || 0) + 1; a.n++; });
    var ks = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; }); return { ag: ag, ks: ks, vs: vs, t: table(['출품 팀'].concat(vs.map(function (v) { return v + '(대)'; }), ['합계(대)']), ks.map(function (k) { return [k].concat(vs.map(function (v) { return ag[k][v] || 0; }), [ag[k].n]); })) };
  }
  function ansStock(o) {
    var J = KB.tables['유찰 재고 판정별'], V = KB.tables['현재 유찰 재고 차량'];
    var toks = o.q.replace(/[^\w가-힣 ]/g, ' ').split(' ').filter(function (t) { return t.length >= 2 && !/재고|유찰|판정|차량|알려|정리|목록|현황|얼마|있는|대수|가격|조정|회원|부족|출품|몇|현재|지금|남은|전체|모든|총/.test(t) && !STOP.test(t) && !/^(대상|물어|궁금|부탁|확인|보여|해줘|해주세요|있을까|줄래|얼마야)/.test(t); });
    var cars = [];
    if (toks.length) cars = V.rows.filter(function (r) { var s = r[1] + ' ' + r[2] + ' ' + r[11]; return toks.some(function (t) { return inNm(s, t); }); });
    if (cars.length) {
      var h = '<p><b>' + esc(toks.join(' · ')) + ' 유찰 재고 ' + n0(cars.length) + '대</b>(' + stkBase() + ' 기준)</p>';
      h += table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '판정'], cars.slice(0, 12).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[13]]; }), null, [0, 2]);
      if (cars.length > 12) h += '<p class="cbm">12대까지 표시. 나머지는 MATCH-UP 프로젝트의 유찰 매칭 현황 화면에서 확인합니다.</p>';
      return h + src(V.desc);
    }
    var tmh = teamHit(o.q);
    if (tmh) { var tr = V.rows.filter(function (r) { return r[10] === tmh[0]; }), tp = tr.filter(function (r) { return r[13] === '가격 조정'; }).length;
      return '<p><b>' + esc(tmh[0]) + ' 유찰 재고 ' + n0(tr.length) + '대</b>(' + stkCnt(tr).map(function (c) { return c[0] + ' ' + n0(c[1]); }).join(' · ') + '대, ' + esc(J.last) + ' 경매 기준)</p>' + table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '판정'], tr.slice().sort(function (a, b) { return b[5] - a[5]; }).slice(0, 10).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[13]]; }), null, [0, 2]) + '<p class="cbm">유찰 많은 10대까지 표시.</p>' + src(V.desc); }
    var vd = /가격\s*조정/.test(o.q) ? '가격 조정' : /회원\s*부족/.test(o.q) ? '회원 부족' : '';
    if (vd) {
      var vs = V.rows.filter(function (r) { return r[13] === vd; }), tg = {};
      vs.forEach(function (r) { tg[r[10]] = (tg[r[10]] || 0) + 1; });
      var tk = Object.keys(tg).sort(function (a, b) { return tg[b] - tg[a]; });
      var top = vs.slice().sort(function (a, b) { return b[5] - a[5]; }).slice(0, 8);
      return kp(vd + ' 판정 유찰 재고 ' + n0(vs.length) + '대 · ' + J.last + ' 경매 기준', tk.map(function (k) { return [k, n0(tg[k]) + '대', p1(tg[k] / vs.length * 100)]; })) +
        '<p class="cbm">유찰 많은 차량 8대</p>' + table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)'], top.map(function (r) { return [r[0], r[1], r[5], r[6], r[7]]; }), null, [0]) + src(V.desc);
    }
    if (o.team) {
      return '<p><b>출품 팀별 유찰 재고</b>(' + stkBase() + ')</p>' + stkTeam(V).t + src(V.desc);
    }
    var tot = J.total || J.rows.reduce(function (s, r) { return s + r[1]; }, 0);
    return stkAll(J, tot) + src(J.desc);
  }

  var STOP = /^(알려줘|알려|정리해줘|정리|보여줘|해줘|줘|좀|어때|얼마|현황|관련|대해|무엇|뭐야|있어|있나요|부탁|해주세요|주세요|하나만|하나|물어볼게|물어볼께|궁금한데|궁금해|혹시|근데|그럼|저기|음|빨리|봇아|봇|kaa|bot|부탁해|확인해줘|확인|알려줄래|알려줄|알려주세요|수|있어요|있을까|줄래|얼마야|해봐)$/i;
  function strip(t) { return t.replace(/(은|는|이|가|을|를|의|에|에서|으로|로|와|과|도|만|이랑|랑|하고)$/, ''); }
  function tidy(L) { return L.replace(/([가-힣)])(\d)/g, '$1 $2').replace(/(\d(?:%|대|bp|명|건|개소|억원))(?=[가-힣])/g, '$1 ').replace(/\s+/g, ' '); }
  /* 화면 이름 낱말 → 문서 이름 */
  var DOCMAP = [   // 2026-12-15 사용자 지시("왼쪽 탭의 모든 데이터와 KAA Bot 연동"): 매칭테이블 나머지 메뉴 · 관리 메뉴
    [/기존\s*회원\s*활성화|비활성\s*회원|회원\s*활성화|재접촉/, '기존 회원 활성화'], [/신규\s*회원\s*모집|가입\s*유치|상위\s*상사|모집\s*후보|미가입\s*상사|보유\s*재고\s*많은/, '신규 회원 모집'],
    [/이번\s*공매|공매\s*연락|공매\s*(차량\s*)?(낙찰\s*)?회원사|공매\s*안내\s*대상/, '이번 공매 연락 대상'], [/같은\s*사양|공매\s*[·와과]?\s*경매\s*비교/, '같은 사양 비교'], [/가격\s*조정\s*필요\s*재고|희망가\s*조정\s*대상/, '가격 조정 필요 재고'], [/분포\s*그리드|유찰\s*재고\s*분포/, '분포 그리드'], [/유찰\s*차량\s*분석/, '유찰 차량 분석'], [/회원\s*부족\s*차량\s*리스트/, '회원 부족 차량 리스트'],
    [/보고서\s*점검|점검\s*(결과|프로그램|현황)|불일치|화면\s*규격/, '보고서 점검 프로그램'],
    [/환율|원\s*\/?\s*달러|루블|금리|국고채|두바이|유가|scfi|운임|수출\s*금액\s*지수|국제\s*동향/i, '일간보고'],
    [/매출\s*이익|영업\s*이익|매출액|목표|달성|재고\s*(자산|평가|기간|원가|금액)|평가액|예상|예측\s*낙찰|초회|재출품|낙찰\s*취소|총\s*회원|신규\s*회원|회원\s*(가입|탈퇴|수)|경매\s*참여|응찰/, '일간보고', '주간보고'],
    [/월간|월보|마감(?!기)/, '월간보고'], [/주간|주보|주차/, '주간보고'], [/일간|일보/, '일간보고'], [/환경\s*모니터|수출\s*시장|규제|인증|관세|재활용\s*수수료/, '수출시장 환경모니터'],
    [/국내\s*경매장|타\s*경매장|다른\s*경매장|협회|경매장\s*시장|점유율|글로비스|오토벨|케이카|k\s*car|롯데|aj|셀카|오토허브|현대|삼성/i, '국내 경매장 시장'], [/kai|라이브/i, 'KAI 라이브 옥션'],
    [/출품\s*구조|출품대행|매입대행|자사(?!랑|용)|유도|성약|서비스|(법인|공매|출품전문점)\s*(공매\s*)?비중/, '출품 구조 분석'],
    [/예측\s*통계|정기\s*점검|오차|정확도/, '예측통계'], [/회원사|수출\s*비중/, '회원사 분석'], [/매칭|공급\s*부족|오더/, '매칭테이블'], [/추이/, '추이'], [/공매/, '일간보고']];
  function docHint(q) { q = q.replace(/코오롱\s*인증\s*중고차|인증\s*중고차/g, ' '); var h = []; DOCMAP.forEach(function (m) { if (m[0].test(q)) m.slice(1).forEach(function (x) { if (h.indexOf(x) < 0) h.push(x); }); }); return h; }
  function arcWant(q, o) { return /보관|지난\s*(일보|주보|월보|보고)|과거|그때|당시/.test(q) || (!!o.md && /(일보|주보|월보|일간|주간|월간)/.test(q)) || /\d{1,2}\s*월\s*\d\s*주차|\d{1,2}\s*월\s*마감/.test(q); }
  function arcName(q, o) {  // 질문의 날짜 · 주차 · 마감월에 맞는 보관본 이름 조각
    var L = lastDate(), Y = o.year || +L.slice(0, 4), m;
    if ((m = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/))) return m[1] + '월 ' + m[2] + '주차';
    if ((m = q.match(/(\d{1,2})\s*월\s*마감/))) return m[1] + '월 마감';
    if (o.md) return Y + '-' + ('0' + o.md[0]).slice(-2) + '-' + ('0' + o.md[1]).slice(-2);
    return '';
  }
  var ARC = null, ARCP = null;
  function loadArc() { if (!ARCP) ARCP = fetch(BASE + 'kb_arc.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { ARC = j; return j; }); return ARCP; }
  function cells(l) { return l.replace(/\s*·\s*$/, '').split(' · ').map(function (c) { return c.trim(); }).filter(function (c, i, a) { return c !== '' || i < a.length - 1; }); }
  function hdrOf(x) {  // 표 줄 위의 머리글 줄(첫 칸에 숫자가 없는 · 줄) 한두 줄
    var me = cells(x.l), hs = [];
    for (var i = x.i - 1; i >= Math.max(0, x.i - 25); i--) {
      var c = cells(x.LS[i].trim()); if (c.length < 2) { if (hs.length) break; continue; }
      var hd = c.slice(1).every(function (v) { return !/^[▲▼+\-−]?\s*[\d,.]+$/.test(v); });
      if (hd) { hs.unshift(x.LS[i].trim()); var p = x.LS[i - 1] ? cells(x.LS[i - 1].trim()) : []; if (p.length >= 2 && p.slice(1).every(function (v) { return !/^[▲▼+\-−]?\s*[\d,.]+$/.test(v); })) hs.unshift(x.LS[i - 1].trim()); return hs; }
    }
    return null;
  }
  function ansDocs(q, docs, note, must) {
    var toks = q.replace(/[^\w가-힣/.%]/g, ' ').split(' ').map(strip).filter(function (t) { return t.length >= 2 && !STOP.test(t) && !/^(일보|주보|월보|일간보고|주간보고|월간보고|보관본|보관|지난|과거)$/.test(t) && !/^\d{1,2}\/\d{1,2}$/.test(t); });
    var tk2 = toks.filter(function (t) { return !/^(\d{1,2}월|\d주차|\d{1,2}일|20\d\d년?|\d{1,2}월\d주차)$/.test(t); }); if (tk2.length) toks = tk2;
    if (!toks.length) toks = ['결론', '총평'];
    var SYN = { '환율': ['원/달러', '원/루블', '원/100엔'], '원달러': ['원/달러'], '달러': ['원/달러'], '루블': ['원/루블'], '엔화': ['원/100엔'], '유가': ['두바이유'], '금리': ['기준금리', '국고채'], '글로비스': ['현대글로비스'], '케이카': ['KG모빌리티', 'K-car'], '오토벨': ['현대글로비스'], '정확도': ['평균 오차'], '오차': ['평균 오차'] };
    toks = toks.map(function (t) { return t === '정확도' ? '평균 오차' : t; });
    toks.slice().forEach(function (t) { if (SYN[t]) toks = toks.concat(SYN[t]); });
    if (must) { var m2 = must.slice(); must.forEach(function (t) { if (SYN[t]) m2 = m2.concat(SYN[t]); }); must = m2; }
    var best = [];
    docs.forEach(function (d) {
      var LS = d.LS || (d.LS = d.text.split('\n'));
      LS.forEach(function (line, li) {
        var L = line.trim(); if (L.length < 6 || L.length > 400) return;
        if ((L.match(/%/g) || []).length > 6 && (L.match(/ /g) || []).length < L.length / 10) return;   // 그래프 축 · 점 글자가 붙은 줄
        if (must && must.length && !must.some(function (t) { return t === '환율' ? /(^|[^전])환율/.test(L) : L.indexOf(t) >= 0; })) return;
        var sc = 0; toks.forEach(function (t) { if (t === '환율' ? /(^|[^전])환율/.test(L) : L.indexOf(t) >= 0) sc += t.length >= 3 ? 2 : 1; });
        if (sc > 0) { if (/\d/.test(L)) sc += 0.5; if (li < 40 && /\d/.test(L)) sc += 1; best.push({ s: sc, l: L, d: d.name, LS: LS, i: li }); }
      });
    });
    best.sort(function (a, b) { return b.s - a.s; });
    var seen = {}, out = [];
    best = best.filter(function (b) { return /\d/.test(b.l) || b.l.length >= 30 || docs.every(function (d) { return d.name !== b.l; }) && b.l.length >= 20; });
    for (var i = 0; i < best.length && out.length < 5; i++) { if (seen[best[i].l]) continue; seen[best[i].l] = 1; if (best[i].s < Math.max(1, best[0].s * 0.6)) break; out.push(best[i]); }
    if (!out.length) return null;
    if (out.length <= 2 && out[0].l.length < 60 && out[0].LS) {  // 제목 줄만 맞으면 그 아래 숫자 줄을 이어 보여 줌
      var t0 = out[0]; for (var k = t0.i + 1; k < t0.LS.length && k <= t0.i + 12 && out.length < 6; k++) { var L2 = t0.LS[k].trim(); if (L2.length >= 6 && L2.length <= 220 && /\d/.test(L2) && !seen[L2]) { seen[L2] = 1; out.push({ s: 0, l: L2, d: t0.d, LS: t0.LS, i: k }); } }
    }
    var NUMC = /^[▲▼+\-−]?\s*[\d,.]+\s*(%|%p|대|억원|건|명|개소)?$/;
    var rows = out.filter(function (x) { var c = cells(x.l); return c.length >= 3 && !NUMC.test(c[0]) && c.slice(1).filter(function (v) { return NUMC.test(v) || v === '-'; }).length >= (c.length - 1) / 2 && hdrOf(x); });
    if (rows.length && rows.length >= out.length / 2) {  // 표 줄이면 머리글과 함께 표로
      var h = '<p>' + esc(note || '게시된 화면에서 찾은 내용입니다.') + '</p>', gs = {};
      rows.forEach(function (x) { var hd = hdrOf(x), k = x.d + '|' + hd.join('\n'); (gs[k] || (gs[k] = { hd: hd, r: [], d: x.d })).r.push(cells(x.l)); });
      Object.keys(gs).slice(0, 3).forEach(function (k) {
        var g = gs[k], n = Math.max.apply(null, g.r.map(function (r) { return r.length; }));
        var hh = g.hd.map(cells), top = hh[hh.length - 1];
        if (hh.length > 1 && top.length < n && hh[0].length > 1) { var a = hh[0], b = top, m = [a[0]], per = Math.round(b.length / Math.max(1, a.length - 1)); for (var j = 0; j < b.length; j++) m.push(a[1 + Math.floor(j / per)] + ' ' + b[j]); top = m; }
        if (top.length < n) top = top.concat(new Array(n - top.length).fill(''));
        h += '<div class="cbt"><table><thead><tr>' + top.slice(0, n).map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + g.r.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td class="' + (i && /^[▲▼+\-−]?\s*[\d,.]+%?$/.test(c) ? 'n' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + src(g.d);
      });
      return h;
    }
    return '<p>' + esc(note || '게시된 화면에서 찾은 내용입니다.') + '</p>' + lst(out);
  }
  function lst(items) {  // items = [{l, d}] · 출처가 하나면 맨 아래에 한 번만
    var one = items.every(function (x) { return x.d === items[0].d; });
    var hn = function (t) { return t.replace(/((?:▼|[+-])?\d[\d,]*(?:\.\d+)?(?:\s?\/\s?\d[\d,]*(?:\.\d+)?)?\s?(?:억원|만원|개소|대|%p|%|bp|원|명|건|회차|위))/g, '<b class="cbn">$1</b>'); };   // 2026-12-14: 숫자 강조
    return '<ul class="cbl">' + items.map(function (x) { return '<li>' + hn(esc(tidy(x.l))) + (one ? '' : '<span>' + esc(srcNm(x.d)) + '</span>') + '</li>'; }).join('') + '</ul>' + (one ? src(items[0].d) : '');
  }
  function summ(d, note) {  // 맞는 줄이 없을 때 그 화면 앞부분(제목 · 핵심 숫자) 보여 주기
    var ls = d.text.split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return l.length >= 6 && l.length <= 220 && /\d/.test(l); }).slice(0, 7);
    if (!ls.length) return null;
    return '<p>' + esc(note || (d.name + ' 핵심 내용입니다.')) + '</p>' + lst(ls.map(function (l) { return { l: l, d: d.name }; }));
  }
  function pick(docs, hint) { return hint.length ? docs.filter(function (d) { return hint.some(function (h) { return d.name.indexOf(h) >= 0; }); }) : docs; }
  function docAnswer(q, o) {
    var hint = docHint(q), q0 = q;
    if (hint.length) { var q2 = q.replace(/월간\s*보고|주간\s*보고|일간\s*보고|월보|주보|일보|수출시장\s*환경\s*모니터|환경\s*모니터|국내\s*경매장\s*시장|kai|라이브\s*옥션|출품\s*구조\s*분석|예측\s*통계|정기\s*점검|회원사\s*분석|매칭\s*테이블/gi, ' '); if (q2.replace(/[\s\d\/.월일주차]/g, '').length >= 2) q = q2; }
    if (arcWant(q0, o)) {
      var nm0 = arcName(q0, o), cd = nm0 ? pick(KB.docs, hint.length ? hint : ['일간보고', '주간보고', '월간보고']).filter(function (d) { var h0 = d.text.slice(0, 600); if (/주차$/.test(nm0)) return new RegExp('(?:^|\\D)' + nm0 + ' · 경매').test(h0); return h0.indexOf(nm0) >= 0 || h0.indexOf(nm0.replace(/-/g, '.')) >= 0; }) : [];
      if (cd.length) return ansDocs(q, cd) || summ(cd[0], cd[0].name + ' 첫 화면 핵심 내용입니다.');
      return loadArc().then(function () {
        var nm = arcName(q0, o), ds = pick(ARC.docs, hint);
        if (nm) ds = ds.filter(function (d) { return d.name.indexOf(nm) >= 0; });
        if (!ds.length) return '<p>' + esc(nm || '해당') + ' 보관본을 찾지 못했습니다. 보관본은 일간보고 ' + ARC.docs.filter(function (d) { return /일간/.test(d.name); }).length + '건 · 주간보고 · 월간보고가 있습니다. 날짜(예 12/3 일보) · 주차(예 11월 4주차 주보) · 마감월(예 10월 마감 월보)로 물어 주세요.</p>';
        return (/총평|결론|요약|핵심|어땠/.test(q0) ? summ(ds[0], ds[0].name + ' 첫 화면 핵심 내용입니다.') : null) || ansDocs(q, ds, '지난 보관본에서 찾은 내용입니다.') || summ(ds[0], ds[0].name + '에서 맞는 줄이 없어 첫 화면 핵심 내용을 보여 드립니다.') || '<p>' + esc(ds[0].name) + '에서 맞는 줄을 찾지 못했습니다. 낱말을 바꿔 물어 주세요.</p>';
      }, function () { return '<p>보관본 자료를 불러오지 못했습니다. 잠시 뒤 다시 물어 주세요.</p>'; });
    }
    var ds = pick(KB.docs, hint);
    return ansDocs(q, ds) || (hint.length && ds.length ? summ(ds[0], ds[0].name + '에서 맞는 줄이 없어 첫 화면 핵심 내용을 보여 드립니다.') : null) || (hint.length ? ansDocs(q, KB.docs) : null);
  }


  /* 국제 동향(일보 국제 동향 탭 지표 줄): 2026-12-12 전체 점검 */
  function ansIntl(q) {
    var d = KB.docs.filter(function (x) { return x.name === '일간보고'; })[0]; if (!d) return null;
    var N = ['원/달러', '원/루블', '원/100엔', '국고채 3년', '미국 기준금리', '기준금리', 'SCFI', '두바이유', '수출금액지수'];
    var ls = d.text.split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /전년 대비/.test(l) && /· (일|주|월)별/.test(l) && N.some(function (n) { return l.indexOf(n) === 0; }); });
    var want = [];
    if (/환율|원\s*\/?\s*달러|달러/.test(q)) want.push('원/달러'); if (/루블|환율/.test(q)) want.push('원/루블'); if (/엔|환율/.test(q)) want.push('원/100엔');
    if (/기준\s*금리|금리/.test(q)) { want.push('기준금리'); want.push('미국 기준금리'); } if (/국고채|금리/.test(q)) want.push('국고채 3년');
    if (/유가|두바이/.test(q)) want.push('두바이유'); if (/scfi|운임/i.test(q)) want.push('SCFI'); if (/수출\s*금액/.test(q)) want.push('수출금액지수');
    var sp = [];   // 2026-12-14: 지표 하나를 콕 집은 질문(엔화 · 미국 금리 · 루블 · 달러)은 그 지표만
    if (/미국|연준|fed/i.test(q) && /금리/.test(q)) sp.push('미국 기준금리');
    if (/한국\s*(기준\s*)?금리|한은/.test(q)) sp.push('기준금리');
    if (/엔화|100\s*엔|엔\s*환율|일본\s*돈/.test(q)) sp.push('원/100엔');
    if (/루블/.test(q)) sp.push('원/루블');
    if (/달러/.test(q) && !/미국\s*(기준\s*)?금리/.test(q)) sp.push('원/달러');
    if (/국고채/.test(q)) sp.push('국고채 3년');
    if (sp.length) want = sp;
    var pk = ls.filter(function (l) { return !want.length || want.some(function (w) { return l.indexOf(w) === 0 && !(w === '기준금리' && l.indexOf('미국') === 0); }); });
    if (!pk.length) return null;
    if (want.length) pk.sort(function (x, y) { var ix = want.findIndex(function (w) { return x.indexOf(w) === 0 && !(w === '기준금리' && x.indexOf('미국') === 0); }), iy = want.findIndex(function (w) { return y.indexOf(w) === 0 && !(w === '기준금리' && y.indexOf('미국') === 0); }); return ix - iy; });
    var rows = pk.map(function (l) { var m = l.match(/^(.+?)(\d{1,2}\/\d{1,2}) · (.별)(.+?)(전년 대비[^전]*)(전[주월] 대비.*)?$/); return m ? [m[1].trim(), m[4].trim(), m[2] + ' · ' + m[3], m[5].replace('전년 대비', '').trim(), (m[6] || '').replace(/전[주월] 대비/, '').trim()] : [l, '', '', '', '']; });
    var dq = String(q).match(/(1[0-2]|[1-9])\s*(?:월\s*(3[01]|[12]?\d)\s*일|\/\s*(3[01]|[12]?\d)(?!\d)|월(?!\s*\d))/), has = dq && rows.some(function (r) { var z = r[2].match(/^(\d+)\/(\d+)/); return z && +z[1] === +dq[1] && (!(dq[2] || dq[3]) || +z[2] === +(dq[2] || dq[3])); }), past = (dq && !has) || /작년|지난\s*(?:해|달)|재작년|20\d\d\s*년|(?:몇|\d+)\s*(?:달|개월|년|주)\s*전/.test(q) && !/대비|비교|보다|올랐|내렸|변화|변동|추이/.test(q);   // 2026-12-27: 지난 날짜를 물어도 지금 값만 답하던 것
    return (past ? '<p><b>지난 날짜의 지표 값은 게시 자료에 없습니다.</b> 아래는 가장 최근 값과 전년 · 전주(전월) 대비입니다. 최근 1년 흐름은 일간보고 국제 동향 탭 그래프에서 볼 수 있습니다.</p>' : '') + '<p><b>국제 동향 지표</b>(일간보고 국제 동향 탭)</p>' + table(['지표', '값', '날짜 · 주기', '전년 대비', '전주 · 전월 대비'], rows, null, [2]) + src('일간보고 국제 동향');
  }

  /* 일보 첫 화면 묶음(이번 회차 예상 · 월 누적 · 재출품 차수): 2026-12-12 전체 점검 */
  function blockOf(re, n, title) {
    var d = KB.docs.filter(function (x) { return x.name === '일간보고'; })[0]; if (!d) return null;
    var L = d.text.split('\n').map(function (l) { return l.trim(); }), i = -1;
    for (var k = 0; k < L.length; k++) if (re.test(L[k])) { i = k; break; }
    if (i < 0) return null;
    var head = L[1] && /^기준일/.test(L[1]) ? L[1] : '';
    var cs = [], ex = [];
    L.slice(i + 1, i + 1 + n).forEach(function (l) {
      var m = l.match(/^(.+?[^\d,.\s])\s*([\d,.]+) \/ (?:목표 )?([\d,.]+)(대|억원|%)\s*([\d.]+%|[▼▲] ?[\d.]+%p)?$/);
      if (m) { var lb = m[1].replace(/\s*·\s*범위\s*(.+)$/, ''), rg = (m[1].match(/범위\s*(.+)$/) || [])[1]; var pc = m[5] || ''; cs.push([lb.trim(), m[2] + (m[4] === '%' ? '%' : m[4]), pc ? (/%p/.test(pc) ? pc.replace(/\s/g, '') : '달성률 ' + pc) : '', '목표 ' + m[3] + m[4] + (rg ? ' · 범위 ' + rg : ''), /%p/.test(pc) ? (/▼/.test(pc) ? 'dn' : 'up') : pc ? (parseFloat(pc) >= 100 ? 'up' : 'dn') : '']); return; }
      var pr = [], re2 = /(신규 출품|재출품|내수|수출) ([\d,]+대) · ([\d.]+%)/g, q2; while ((q2 = re2.exec(l))) pr.push(q2[1] + ' ' + q2[2] + '(' + q2[3] + ')');
      if (pr.length) { var hd2 = l.slice(0, l.search(/(신규 출품|재출품|내수|수출) [\d,]+대/)).trim(); if (!ex.some(function (e) { return e.indexOf(pr[0]) >= 0; })) ex.push((hd2 ? hd2 + ' ' : '') + pr.join(' · ')); }
    });
    if (cs.length) return kp(title || L[i], cs, (ex.length ? ex.join(' | ') + ' · ' : '') + (head || '')) + src('일간보고');
    var ls = L.slice(i + 1, i + 1 + n).filter(function (l) { return l && !/^(신규 출품 [\d,]+대 · 재출품|내수 [\d,]+대 · 수출)/.test(l); }).map(function (l) {
      return l.replace(/([가-힣)])(\d)/g, '$1 $2').replace(/(대|억원)(\d+%)$/, '$1 · 달성률 $2').replace(/(%)(▼|▲)/, '$1 · $2').replace(/(\d)(신규|재출품|내수|수출)/g, '$1 · $2');
    });
    return '<p><b>' + esc(title || L[i]) + '</b>' + (head ? '<br><span class="cbm">' + esc(head) + '</span>' : '') + '</p><ul class="cbl">' + ls.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' + src('일간보고');
  }
  /* 타 경매장 최근 4주 평균(일보 타 경매장 탭): 2026-12-14 15시 점검 */
  function ans4w(q) {
    var d = KB.docs.filter(function (x) { return x.name === '일간보고'; })[0]; if (!d) return null;
    var L = d.text.split('\n').map(function (l) { return l.trim(); }), rows = [], cur = null;
    L.forEach(function (l) {
      var h = l.match(/^(.+?)(\d{1,2}\/\d{1,2})일 주 [\d,]+ \/ [\d,]+대/); if (h) { cur = h[1]; return; }
      var m = l.match(/^최근 4주 평균 · ([\d,]+) · ([\d,]+) · ([\d.]+)%/);
      if (m && cur && !rows.some(function (r) { return r[0] === cur; })) rows.push([cur, +m[1].replace(/,/g, ''), +m[2].replace(/,/g, ''), +m[3]]);
    });
    if (!rows.length) return null;
    var tk = (q.match(/[가-힣A-Za-z]{2,}/g) || []).filter(function (w) { return !/^(타|경매장|다른|최근|평균|낙찰률|낙찰율|낙찰|출품|얼마|몇|대수|주간|알려줘|비교|어때|기준)$/.test(w) && !/^(경매장|낙찰|출품|평균|최근)/.test(w); }); var qz = q.replace(/\s/g, '').toLowerCase(), f0 = rows.filter(function (r) { var z = r[0].replace(/\(.*\)/, '').replace(/\s/g, '').toLowerCase(); return z !== '코오롱오토옥션' && qz.indexOf(z) >= 0; }); tk = tk.filter(function (w) { return !/^(오토옥션|옥션|경매)$/.test(w); }); var f = f0.length ? f0 : rows.filter(function (r) { var nm = r[0].replace(/\s/g, ''); return tk.some(function (w) { return nm.toLowerCase().indexOf(w.toLowerCase()) >= 0; }) || (/케이카|k\s*car/i.test(q) && /K-car/.test(r[0])) || (/오토벨/.test(q) && /글로비스/.test(r[0])); });
    if (f.length && f.length < rows.length) { var base = rows[0]; if (f.indexOf(base) < 0 && base[0] === '코오롱오토옥션') f = [base].concat(f); rows = f; }
    var wk = (L.filter(function (l) { return /일 주 [\d,]+ \/ /.test(l); })[0] || '').match(/(\d{1,2}\/\d{1,2})일 주/);
    return '<p><b>타 경매장 최근 4주 평균' + (wk ? ' · ' + wk[1] + '일 주까지' : '') + '</b><br><span class="cbm">협회 주간 속보, 출품 · 낙찰은 주 평균 대수, 낙찰률은 4주 합 기준</span></p>' + table(['경매장', '출품(대)', '낙찰(대)', '낙찰률(%)'], rows, [0, 0, 0, 'p']) + src('일간보고');
  }
  function ansMarket(q) {
    var d = KB.docs.filter(function (x) { return x.name === '국내 경매장 시장'; })[0]; if (!d) return null;
    var L = d.text.split('\n').map(function (l) { return l.trim(); }), i = -1;
    for (var k = 0; k < L.length; k++) if (/^경매장 · 출품\(대\) · 출품 점유율/.test(L[k])) { i = k; break; }
    if (i < 0) return null;
    var hd = cells(L[i]), rs = [];
    for (var j = i + 1; j < L.length && cells(L[j]).length >= hd.length - 1; j++) rs.push(cells(L[j]));
    var nm = q.replace(/\s/g, ''), hit = rs.filter(function (r) { var a = r[0].replace(/\s/g, ''); return a.split(/[()]/).some(function (p) { return p.length >= 2 && nm.indexOf(p) >= 0; }) || (/글로비스|오토벨/.test(q) && /글로비스/.test(a)) || (/케이카|k\s*car/i.test(q) && /K-car|KG/.test(a)) || (/코오롱|당사|오토허브/.test(q) && /오토허브|코오롱/.test(a)); });
    var sel = hit.length ? hit.concat(rs.filter(function (r) { return /시장 합계/.test(r[0]); })) : rs;
    var t = L[i - 2] && /주간 속보/.test(L[i - 2]) ? L[i - 2] : '협회 주간 속보 경매장별', yh = '';
    for (var y = 0; y < L.length; y++) { var mm = L[y].match(/^경매장 · (20\d\d년 [\d~]+월) · (20\d\d년 [\d~]+월) · 증감/); if (!mm) continue;
      var yr = []; for (var z = y + 2; z < L.length && cells(L[z]).length >= 10; z++) yr.push(cells(L[z]));
      var ysel = hit.length ? yr.filter(function (r) { return hit.some(function (h) { return h[0] === r[0]; }) || /시장\s*합계|합계/.test(r[0]); }) : yr;
      if (ysel.length) yh = '<p><b>' + mm[1] + ' 누적 경매장별(전년 ' + mm[2] + ' 대비)</b></p>' + table(['경매장', '출품(대)', '출품 점유율(%)', '낙찰률(%)', '전년 출품(대)', '전년 점유율(%)', '출품 증감(대)', '점유율 증감(%p)'], ysel.map(function (r) { return [r[0], r[1], r[2], r[3], r[4], r[5], r[7], r[8]].map(function (c, x) { return (x === 1 || x === 4) && /^[\d,]+$/.test(c) ? +c.replace(/,/g, '') : c; }); }), [0, 0, 'p0', 'p0', 0, 'p0', 0, 0], [3, 4, 5, 7]);
      break; }
    return yh + '<p><b>' + esc(t) + '</b></p>' + table(hd.map(function (h) { return h; }), sel.map(function (r) { return r.map(function (c, x) { return x && !/%/.test(hd[x] || '') && /^[\d,]+$/.test(c) ? +c.replace(/,/g, '') : c; }); }), hd.map(function (h) { return /%/.test(h) ? 'p0' : 0; }), [5, 6]) + src('국내 경매장 시장(한국자동차경매협회 주간 속보)');
  }
  var BASIC = /^(출품|낙찰|낙찰률|낙찰율|실적|성적|회차|경매|결과|대수|몇|대|누적|비교|올해|금년|작년|전년|지난|이번|최근|직전|마지막|주|달|월|년|팀|팀별|분류|분류별|조직|부서|구분|구분별|현황|합계|전체|총|얼마|비율|많은|상위|순위|순서|개|개국|국가|나라|수출|권역|기준|대비|전주|지난주|이번주|금주|이번달|지난달|당월|전월|같은|기간|증감|변화|경매일|요일|건|명|개소|알려|알려줘|정리|정리해줘|보여줘|해줘|줘|좀|어때|어땠어|궁금|말해줘|팀의|팀은|어떻게|되나|돼|됐어|인가|낙찰된|출품된|들어온|나온|기록|자료|정보|데이터|제일|가장|어느|어디|어디야|적은|적게|낮은|높았던|낮았던|꼴찌|1등|비중|차지|차지하는|요새|요즘|월별|추이|많이|최고|최저|평균|분기|상반기|하반기|순|등|쪽|한번|다시|그럼|그러면|이랑|하고|팔았|했어|했나|했냐|나왔어|됐나|인지|인데|우리|회사|전사)$/;
  function resid(q) {
    return q.replace(/\d{1,2}\s*[\/.]\s*\d{1,2}/g, ' ').replace(/[^\w가-힣]/g, ' ').split(/\s+/).map(strip).filter(function (t) {
      if (/^(kai|라이브|옥션|월간보고|주간보고|일간보고|월보|주보|일보|환경모니터|매칭테이블|매칭|테이블|분석|화면|보고|보고서|내용|핵심|요약)$/i.test(t)) return false;
      if (t.length < 2 || STOP.test(t) || BASIC.test(t) || /^\d/.test(t) || /^(20\d\d년|\d+월|\d+주차|\d+회차)$/.test(t)) return false;
      if (TEAMS.some(function (x) { return x[1].test(t); }) || /^(팀|영업|플랫폼|코오롱|인증|중고차|인증중고차)/.test(t) && TEAMS.some(function (x) { return x[1].test(q); })) return false;
      return true;
    });
  }
  /* 2026-12-14 실사용 질문("바이브코딩으로 삽입한 기능이지? 클로드로")을 못 받던 것: 봇 자신에 대한 질문 */
  var ABOUT = '<p class="cbtalk"><b>카봇(KAA BOT)은 전략기획팀이 AI(Claude)를 활용해 만든 ERP 실적 조회 봇입니다.</b></p><p>ERP에 게시된 일간 · 주간 · 월간보고와 분석 화면의 숫자로 답하고, 답마다 어느 화면 자료인지 함께 보여 드립니다. 숫자는 게시본에서 바로 찾고, 문장으로 풀어 쓰는 답은 구글 Gemini가 씁니다.</p><p>예: 12/9 회차 실적, FC 11월 매출이익, 유찰 재고 판정별</p>';
  /* 2026-12-14 사용자 지시("저런 질문이 많이 들어올 거야, 여러 질문 가능하게"): 실적이 아닌 일상 · 안내 질문(감사 · 정확도 · 갱신 시각 · 경매일 · 위치 · 가입 · 보안 등) */
  var BIZW = /성약|면제|코인중|출품|낙찰|매출|실적|회차|수출|재고|공매|목표|팀|국가|회원사|달성|이익|대수/;
  function tk(t) { return '<p class="cbtalk">' + t + '</p>'; }
  /* 2026-12-25 사용자 지시("업무 질문 이외의 것을 물어봐도 괜찮은데"): 업무 밖 대화는 cbcas로 표시해 AI에게 묻고, 이 글은 AI가 답하지 못할 때만 보임.
     k=1 인사 · 감사처럼 바로 답하는 말(대화가 이어지는 중이면 AI) · k=2 시각 · 정치 · 급여 · 사용법처럼 언제나 이 글로 답함 */
  function tkc(t, k) { return '<p class="cbtalk cbcas' + (k === 2 ? ' cbk cbh' : k ? ' cbk' : '') + '">' + t + '</p>'; }
  var PERS = /여행|맛집|데이트|영화|드라마|노래|음식|요리|휴가지|관광|축구|야구|농구|게임|언어|공부/;
  var EX = '예: 12/9 회차 실적 · FC 11월 매출이익 · 수출 많은 나라 순위';
  /* 2026-12-27 새벽 점검: 날짜 도우미. 경매일은 월/일만 적혀 있어 새해가 되면 12/30이 올해 12/30으로 읽히던 것 → 일간보고 기준일의 연도로 정함 */
  function dIso(y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }
  function dAdd(s, n) { return new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function dToday() { var k = kst(); return dIso(k.y, k.mo, k.dd); }
  function dWed(y, m) { var s = dIso(y, m, 1); while (new Date(s + 'T00:00:00Z').getUTCDay() !== 3) s = dAdd(s, 1); return s; }   // 그 달 첫 수요일
  function aucOver(s) { var t = dToday(); return s < t || (s === t && kst().h >= 18); }   // 경매일 18시부터 끝난 것으로 봄
  function repAuc() {   // 일간보고가 다루는 경매일. res = 경매 결과가 들어간 판(경매일 저녁)
    var d = KB && KB.docs.filter(function (x) { return x.name === '일간보고'; })[0], t = d ? d.text : '', m = t.match(/경매일\s*(\d{1,2})\/(\d{1,2})\(([월화수목금토일])\)/), b = t.match(/기준일\s*(20\d\d)\s*[.\-\/]\s*(\d{1,2})/);
    if (!m) return null; var y = b ? +b[1] + (+m[1] < +b[2] ? 1 : 0) : kst().y;
    return { iso: dIso(y, +m[1], +m[2]), y: y, t: m[1] + '/' + m[2] + '(' + m[3] + ')', mo: +m[1], dd: +m[2], res: /확정\s*\(경매일\)|낙찰대수\s*\(경매일\)/.test(t) };
  }
  function nextAuc() {
    var r = null;
    try {   // 2026-12-16 22:41 점검: 일보 경매일이 이미 지났거나 오늘 끝났으면 오늘 뒤 첫 수요일
      r = repAuc(); var L = lastDate();
      if (!r || aucOver(r.iso) || L >= r.iso) { var s = dToday(); if (aucOver(s) || L >= s) s = dAdd(s, 1); while (new Date(s + 'T00:00:00Z').getUTCDay() !== 3) s = dAdd(s, 1); r = { iso: s, y: +s.slice(0, 4), t: md(s), mo: +s.slice(5, 7), dd: +s.slice(8, 10) }; }
    } catch (e) {}
    return r;
  }
  function kst() { var n = new Date(Date.now() + 9 * 3600e3); return { mo: n.getUTCMonth() + 1, dd: n.getUTCDate(), wd: n.getUTCDay(), h: n.getUTCHours(), mi: n.getUTCMinutes(), y: n.getUTCFullYear() }; }
  /* 업무 밖 대화(분류 → 자연스러운 한두 문장, 같은 질문에는 같은 답) */
  var BIZX = /성약|면제|코인중|출품|낙찰|매출|실적|회차|수출|내수|재고|공매|(?:월|주|연간|팀|사업|매출|출품|낙찰)\s*목표|목표\s*(?:대수|달성|대비|몇)|팀|국가|나라|회원|달성|이익|대수|몇\s*대|팔(?:렸|린|려|리)|사\s*(?:갔|간)|경매|환율|금리|유가|두바이|루블|달러|뉴스|기사|매칭|유찰|판정|kai|라이브|예측|오차|보도|보고서|일간\s*보고|주간\s*보고|월간\s*보고|일보|주보|월보|차종|연식|트림|희망가|시세|수수료|매입|판매|입찰|응찰|점검|접속|오더|상사|딜러|인증|규제|관세|협회|타\s*경매장|글로비스|오토벨|케이카|롯데|오토허브|코오롱|erp|대시보드|그리드|추이|분석|비중|순위|증감|전년|작년|올해|월\s*누적|분기|반기|주차|[0-9]/i;
  function hsh(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  function pickv(a, q) { return a[hsh(q) % a.length]; }
  var CAS = [
    /* 2026-12-24 사용자 화면("배부르다"에 엉뚱한 안내): 짧은 일상 말을 먼저 받음 */
    [/배\s*(부르|불러|불렀|터지)|(밥|점심|저녁|아침|간식)\S*\s*(잘\s*)?(먹었|먹고\s*왔|먹고\s*옴)|^\s*(잘|다|많이|맛있게)\s*먹었|맛있었|맛있다/, ['든든하게 드셨나 봐요. 잠깐 숨 돌리시고, 필요한 숫자가 있으면 불러 주세요.', '맛있게 드셨다니 다행입니다. 남은 하루도 힘내세요.']],
    [/화이팅|파이팅|힘내|아자/, ['감사합니다. 저도 힘내서 필요한 숫자를 바로 찾아 드리겠습니다.', '네, 오늘도 화이팅입니다.']],
    [/^\s*(응+|어+|네+|넵|예|그래|오케이|ok|okay|ㅇㅋ|알겠(어|습니다|다)|알았(어|다)|확인|좋아|오\s*좋은데|아니(야|요|오)?|됐(어|다|습니다)|괜찮(아|습니다)|아냐)\s*[.!~ㅎㅋ]*\s*$/i, ['네, 필요하실 때 언제든 불러 주세요.', '알겠습니다. 궁금한 숫자가 생기면 편하게 물어봐 주세요.'], 1],
    [/^\s*(나|저|난|전)?\s*(이제|먼저|잠깐|잠시)?\s*(간다|갈게(요)?|가볼게(요)?|갑니다|다녀올게(요)?|갔다\s*올게(요)?|나갔다\s*올게(요)?|나간다)\s*[.!~]*\s*$/, ['네, 조심히 다녀오세요. 다녀오신 뒤에 필요한 숫자를 찾아 드리겠습니다.']],
    [/야근|지겹|지루|잠\s*(온다|와|이\s*(온다|와))|눈\s*감긴|배탈|목\s*말라|목이\s*말라|허리\s*아|어깨\s*아|몸살/, ['고생이 많으십니다. 무리하지 마시고 잠깐 쉬어 가세요. 숫자 찾는 일은 제가 덜어 드리겠습니다.', '많이 힘드시겠어요. 필요한 자료는 제가 바로 찾아 드릴 테니 편하게 물어봐 주세요.']],
    [/(비|눈|길)\s*(많이\s*)?(온다|와|미끄|오네|온대|내린다|내려|쏟아)/, ['이동하실 때 조심하세요. 자세한 예보는 "오늘 날씨"라고 물어보시면 알려 드립니다.']],
    [/^\s*(오늘|내일|모레)?\s*(쉰다|쉬는\s*날(이다|이야)?)\s*[.!~]*\s*$/, ['푹 쉬고 오세요. 쉬시는 동안에도 실적이 궁금하시면 언제든 물어보실 수 있습니다.']],
    [/(회식|보고|발표|회의|미팅|시험|마감)\S*\s*(다\s*)?(끝났|끝남|마쳤|잘\s*됐)/, ['수고 많으셨습니다. 이제 한숨 돌리세요.', '잘 마치셨다니 다행입니다. 고생하셨습니다.']],
    [/혼났|깨졌어|실수했/, ['속상하셨겠어요. 너무 마음 쓰지 마시고, 필요한 숫자는 제가 바로 찾아 드리겠습니다.']],
    [/(이제|나)?\s*(자야지|잘게|자러|씻고\s*잘)/, ['편히 쉬세요. 내일도 필요한 자료가 있으면 불러 주세요.']],
    [/(회식|모임|약속|회의|미팅)\S*\s*(가기)?\s*싫/, ['마음이 무거우시겠어요. 부담 없이 잘 마무리되시길 바랍니다.']],
    [/월급날|보너스\s*(나왔|받았|날)/, ['기다리시던 날이군요. 기분 좋은 하루 보내세요.']],
    [/(머리|배|이|목|몸|허리|어깨)\S*\s*(가\s*)?아(파|프다|픕니다)|감기|몸살|열\s*나/, ['몸이 먼저입니다. 무리하지 마시고 쉬어 가세요. 급한 숫자는 말씀만 주시면 바로 찾아 드리겠습니다.']],
    [/(차|길)\S*\s*(막힌다|막혀|막히네)|(버스|지하철|기차)\S*\s*(놓쳤|놓침)|지각/, ['마음 급하시겠어요. 천천히 조심히 오세요.']],
    [/(^|\s)(hello|hi)(\s|$|[?!.~,])|하이(?!브리드|패스|엔드|라이트|퍼)|헬로|안녕|반가|반갑|좋은\s*(아침|오후|저녁|하루)|굿모닝|처음\s*뵙|잘\s*지냈/i, ['안녕하세요. 오늘도 좋은 하루 보내세요. 출품 · 낙찰 · 팀 실적이 궁금하시면 편하게 물어봐 주세요.', '반갑습니다. 필요한 숫자가 있으면 바로 찾아 드릴게요. 예를 들어 "12/9 회차 결과"처럼 물어보시면 됩니다.'], 1],
    [/잘\s*(자|가|있어|쉬어)|좋은\s*(밤|꿈)|퇴근\s*(한다|할게|해요)|내일\s*봐|다음에\s*(봐|또)|바이|bye/i, ['수고 많으셨습니다. 편히 쉬세요. 내일 또 필요한 자료가 있으면 불러 주세요.', '오늘도 고생 많으셨어요. 다음에 또 도와 드릴게요.'], 1],
    [/잘했|똑똑|최고|대단|훌륭|멋지|천재|굿|짱|칭찬|좋아요|좋네|맘에\s*들|마음에\s*들/, ['말씀 감사합니다. 더 정확하게 답할 수 있도록 계속 배우고 있어요.', '칭찬 감사합니다. 궁금한 숫자가 더 있으면 언제든 물어봐 주세요.'], 1],
    [/멍청|바보|쓸모\s*없|(?<![가-힣])별로|(?:진짜|정말|완전|되게|너무|좀|영|답|답이|이거|이건|그건|봇|봇이)\s*별로|별로(?:야|네|다|였|인데|임)|답답|짜증|구리|못\s*알아|이상해|엉망|한심|꺼져|닥쳐|시발|씨발|ㅅㅂ|개새|병신|ㅂㅅ|미친/, ['불편을 드려 죄송합니다. 원하시는 답을 못 드렸다면 날짜 · 팀 · 지표를 함께 넣어 다시 물어봐 주세요. 이런 질문도 모아서 계속 고치고 있습니다.', '답이 마음에 들지 않으셨군요. 죄송합니다. 어떤 숫자가 필요하신지 조금만 더 구체적으로 알려 주시면 다시 찾아볼게요.'], 1],
    [/(회의|미팅)\S*\s*(가|이)?\s*(너무|진짜|엄청)?\s*많(아|네|다|음)\s*[.!?？ㅠㅜ]*\s*$/, ['회의가 많은 날이군요. 회의 전에 필요한 숫자를 물어보시면 바로 찾아 드릴게요. 예: "12월 팀별 실적"']],
    [/^\s*(요즘|오늘|많이)?\s*바빠\s*[?？]*\s*$|^\s*(요즘|오늘)?\s*바쁘(지|니|세요|시죠)\s*[?？]*\s*$/, ['저는 질문이 올 때마다 바로 답할 준비가 되어 있어요. 확인할 실적이 있으면 편하게 물어봐 주세요.']],
    [/(오늘\s*)?기분\s*(어때|어떠|은\s*어|괜찮)/, ['저는 늘 같은 마음으로 질문을 기다리고 있어요. 오늘 하루는 어떠셨나요? 궁금한 실적이 있으면 언제든 물어봐 주세요.']],
    [/퇴근\s*(하고\s*)?싶|집에\s*가고\s*싶|일\s*하기\s*싫|출근\s*하기\s*싫|힘들|피곤|지쳐|지쳤|졸려|졸리|우울|슬퍼|외로|스트레스|짜증\s*나|화\s*나|화가\s*나|불안|걱정|멘붕|퇴사|그만\s*두고|때려\s*치/, ['많이 지치셨나 봐요. 잠깐 쉬어 가셔도 괜찮습니다. 보고서 숫자 찾는 일은 제가 대신 해 드릴게요.', '오늘 쉽지 않으셨군요. 무리하지 마시고, 필요한 자료는 제가 빠르게 찾아 드릴게요.']],
    [/기뻐|행복|신나|신난|좋은\s*일|기분\s*좋|설레|뿌듯/, ['좋은 일이 있으셨나 봐요. 저도 덩달아 기분이 좋네요. 오늘 하루도 잘 마무리하세요.', '그 기분 오래가면 좋겠습니다. 필요한 자료가 있으면 언제든 말씀해 주세요.']],
    [/날씨|비\s*(와|오|올)|눈\s*(와|오|올)|덥|춥|미세\s*먼지|기온|우산/, ['날씨는 제가 알 수 없어요. 외출 전에는 날씨 앱을 확인해 주세요. 저는 경매 · 실적 숫자를 찾아 드리는 일을 합니다.', '날씨 정보는 제 자료에 없습니다. 대신 경매 결과나 팀 실적은 바로 알려 드릴 수 있어요.']],
    [/점심|저녁|아침\s*(밥|메뉴)|메뉴|뭐\s*먹|먹을까|맛집|배고|배고파|커피|술|회식|야식|간식|라면|치킨/, ['메뉴 추천은 제가 잘 못하지만, 맛있게 드시고 오세요. 다녀오셔서 필요한 숫자가 있으면 찾아 드릴게요.', '식사 메뉴는 제 전문이 아니에요. 든든하게 드시고, 자료는 제가 준비해 둘게요.']],
    [/몇\s*시|지금\s*시간|오늘\s*(며칠|날짜|무슨\s*[요여]일)|무슨\s*[요여]일|오늘이\s*며칠/, null],
    [/(새해|명절|설|추석|연말)\s*(복|잘\s*보내|인사)|복\s*많이|메리\s*크리스마스|해피\s*뉴\s*이어/, ['감사합니다. 즐거운 연말 보내시고 새해 복 많이 받으세요. 경매 · 실적이 궁금하면 언제든 물어봐 주세요.'], 1],   // 2026-12-20
    [/주말|휴가|연휴|여행|휴일|크리스마스|연말|새해|명절|설날|추석/, ['좋은 계획 있으시면 좋겠네요. 경매는 매주 수요일에 열리니 일정 짤 때 참고하세요.', '쉬는 날은 푹 쉬셔야죠. 경매 일정이나 실적이 궁금하면 언제든 물어봐 주세요.']],
    [/주식(?!\s*회사)|코인|비트코인|부동산|로또|복권|투자|재테크|금값|아파트/, ['투자 정보는 제가 드릴 수 없어요. 저는 ERP에 게시된 경매 · 실적 자료만 다룹니다.', '그 분야는 제 자료 밖이에요. 대신 중고차 시장 숫자라면 찾아 드릴 수 있습니다.']],
    [/축구|야구|농구|올림픽|월드컵|게임|영화|드라마|음악|노래|가수|배우|연예|아이돌|넷플릭스|유튜브|웹툰|책\s*추천/, ['그 이야기는 제가 아는 게 없어서 아쉽네요. 저는 경매 · 실적 숫자를 찾아 드리는 봇이에요.', '재미있는 주제지만 제 자료에는 없어요. 업무 숫자가 필요하면 바로 도와 드릴게요.']],
    [/연애|결혼|여자\s*친구|남자\s*친구|애인|소개팅|(?<!업)데이트|사랑|좋아하는\s*사람|가족|(?<![가-힣])아이(?!오닉|패드|폰|템|디|콘|카|작|언|티|엠|에스|케이|콘)|육아/, ['그런 고민은 제가 답을 드리기 어렵네요. 대신 업무 자료 찾는 일은 확실히 도와 드릴게요.', '개인적인 이야기는 제가 잘 모르지만, 좋은 일만 있으시길 바랍니다.']],
    [/(너|넌|당신|봇)\s*(는|은|도)?\s*(뭐\s*)?(몇\s*살|나이|성별|남자|여자|사람|인간|살아\s*있|감정|기분|꿈|좋아하|좋아해|싫어하|싫어해|잠|밥|먹어|쉬어|피곤|힘들)|너\s*(이름|정체)|사람\s*이야|로봇\s*이야/, ['저는 사람이 아니라 ERP 자료를 찾아 답하는 AI 봇이에요. 나이도 기분도 없지만, 언제든 질문에 답할 준비는 되어 있습니다.', '저는 전략기획팀이 만든 AI 봇이라 쉬거나 먹지 않아요. 대신 24시간 자료를 찾아 드릴 수 있습니다.']],
    [/농담|웃겨|웃긴|재밌는\s*(얘기|이야기)|재미있는\s*이야기|심심|놀아|장난|(?<!부탁)드립(?!니다|니까|게요|겠)/, ['재미있는 이야기는 서툴지만, 낙찰률이 오르는 날은 저도 웃음이 납니다. 궁금한 숫자가 있으면 물어봐 주세요.', '농담은 제 특기가 아니에요. 대신 숫자는 정확하게 찾아 드릴게요.']],
    [/우주|고양이|강아지|반려|운동|헬스|다이어트|잠이\s*안|불면|머리\s*아파|감기|병원|아파|이사|차\s*사고\s*싶|이직|자격증|공부|운전\s*연습|취미|산책/, ['그건 제가 도와 드리기 어려운 이야기네요. 대신 경매 · 실적 숫자가 필요하면 언제든 찾아 드릴게요.', '저는 ERP 자료만 알고 있어서 그 이야기는 잘 몰라요. 업무 숫자라면 바로 도와 드릴게요.']],
    [/수도|번역|영어로|계산해|코딩|프로그래밍|파이썬|엑셀\s*함수|vlookup|xlookup|함수|수식|피벗|단축키|맞춤법|사전|뜻이\s*뭐|백과|역사|과학|수학/, ['일반 지식 질문에는 제가 답하지 못해요. 저는 ERP에 게시된 경매 · 실적 자료로만 답하는 봇입니다.', '그 질문은 제 자료 밖이에요. ERP 보고서 숫자라면 바로 찾아 드릴 수 있습니다.']],
    [/연봉|월급|급여|보너스|성과급|인사\s*발령|승진|휴가\s*(규정|며칠)|복지|출근\s*시간|근무\s*시간/, ['인사 · 급여 관련 내용은 제가 다루지 않아요. 경영지원 담당 부서에 문의해 주세요.', '그 부분은 회사 규정이라 담당 부서에 확인하시는 게 정확합니다. 저는 실적 자료를 찾아 드려요.'], 2],
    [/정치|대통령|선거|국회|종교|교회|(?<![가-힣])절(?=\s*(?:에|은|이|을)?(?:\s|$))|성당/, ['정치 · 종교 이야기는 제가 답하지 않습니다. 업무 자료가 필요하시면 말씀해 주세요.'], 2],
    [/도와\s*줘|도움|살려|어떻게\s*써|사용법|사용\s*방법|뭘\s*물어|뭐\s*물어/, ['이렇게 물어보시면 됩니다. "12/9 회차 결과", "11월 팀별 매출이익", "수출 국가별 낙찰 순위", "다음 경매 낙찰 예상", "유찰 재고 판정별 대수". 날짜 · 팀 · 지표를 넣을수록 정확해집니다.'], 2]
  ];
  /* 2026-12-25: 글쓰기 부탁(메일 문구 · 보고서 제목 등)과 중고차 상식은 AI 일반 답변으로. 실적 숫자가 필요한 글은 제외 */
  var WRT = /(메일|이메일|문자|카톡|문구|제목|인사말|초안|멘트|공지|안내문|문장|축사|건배사|자기소개)\S*\s*.{0,14}(써|다듬|추천|만들|작성|고쳐|고치|바꿔|지어|번역|알려)|감가\S*\s*(심|큰|적|작|없|많)|중고차\s*(살\s*때|고르는|고를\s*때|사는\s*법|구매\s*(팁|요령))/, WRX = /출품|낙찰|매출|이익|실적|회차|재고|공매|수출|\d+\s*월|주간\s*보고|일간\s*보고|월간\s*보고|주보|일보|월보|요청\s*리스트|기사|뉴스|전화|번호/;
  function casual(q, early) {
    var x = fluff(q); if (WRT.test(x) && !WRX.test(x)) return tkc('글쓰기나 일반 상식은 AI가 답하는데, 지금은 AI 답을 받기 어렵습니다.'); if (early && /바이브|클로드|claude|gpt|누가\s*만들|누가\s*관리|만든\s*(사람|곳|팀)|개발자|이름이?\s*(뭐|머)|정체|누구야|너\s*누구/i.test(x)) return null; x = x.replace(/^\s*(점심|저녁|커피|밥)\s*(먹고|마시고)\s*(보려는데|보려고|볼\s*건데|확인하려는데)\s*/, ''); x = x.replace(/^\s*(?:(?:점심|저녁|퇴근|회의)\s*시간\s*(?:전에|되기\s*전에)|경매\s*(?:끝나기|시작하기|열리기)\s*전에)\s*/, ''); var xt = x.replace(/어제|엊그제|그저께|그제|이따가|아까|방금|오늘|내일|지금/g, ' '); if (early && syn(xt) !== xt) return null; var xg = xt.replace(/(새해|신년|인생|개인|다이어트|운동|공부|올해의?)\s*(목표|계획|다짐)/g, ' '); var ps = PERS.test(xg); if (!x || BIZX.test(ps ? xg.replace(/나라|국가/g, ' ') : xg)) return null;
    try { if (teamHit(xg) || (!ps && (countriesHit(xg) || []).length) || docHint(xg).length || carHit(xg)) return null; } catch (e) {}
    try { var tk1 = talk(x); if (tk1) return tk1; } catch (e) {}   // 업무 낱말이 없을 때는 기존 안내 답(talk)을 먼저
    for (var i = 0; i < CAS.length; i++) if (CAS[i][0].test(x)) {
      if (!CAS[i][1]) { var d = new Date(Date.now() + 9 * 36e5), wd = '일월화수목금토'[d.getUTCDay()]; return tkc('오늘은 ' + d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일(' + wd + '), 지금은 ' + d.getUTCHours() + '시 ' + d.getUTCMinutes() + '분입니다(한국 시각). 다음 경매는 ' + mdY(nextAuc()) + '입니다.', 2); }
      return tkc(pickv(CAS[i][1], x), CAS[i][2]);
    }
    if (early) return null;
    /* 2026-12-24: 묻는 말이 아닌 짧은 혼잣말("집 도착", "보고 끝났다")에는 '자료 밖' 안내 대신 짧게 받음 */
    if (x.length <= 14 && !/[?？]|뭐|무엇|어디|언제|누구|왜|어떻게|얼마|몇|알려|보여|추천|뜻|설명|해\s*줘|있나|있어|되나|가능|까\s*$|니\s*$|냐\s*$/.test(x)) return tkc(pickv(['그러셨군요. 궁금한 실적이 있으면 언제든 편하게 물어봐 주세요.', '네, 잘 들었습니다. 필요한 숫자가 생기면 바로 찾아 드리겠습니다.', '그렇군요. 오늘도 고생 많으셨습니다. 확인할 숫자가 있으면 불러 주세요.'], x));
    return tkc(pickv(['그 질문은 ERP 자료 밖이라 제가 답하기 어려워요. 경매 · 실적 · 수출 · 유찰 재고처럼 ERP에 있는 내용을 물어봐 주세요.', '그 내용은 ERP 자료에는 없습니다. 실적은 "12/9 회차 결과"처럼 물어보시면 바로 찾아 드립니다.', '제가 답할 수 있는 자료가 없네요. 출품 · 낙찰 · 팀 실적 · 매출이익 같은 업무 질문이라면 바로 찾아 드릴게요.'], x));
  }
  function talk(q) {
    if (/(너|카봇|봇)\s*(는|도|은)?\s*(쉬는\s*날|쉬어|쉬니|휴가|퇴근|잠\s*(자|은))/.test(String(q || ''))) return '<p class="cbtalk">카봇(KAA BOT)은 쉬는 날 없이 언제든 답합니다. 경매 · 실적 · 수출이 궁금하면 물어봐 주세요.</p>';   // 2026-12-20
    if (/반출/.test(q) && /공매/.test(q)) return tk('반출증이 나간 공매 유찰 차는 경매장을 나간 차라 공매 회원 연락 대상에서 뺍니다. 공매 뒤 경매에 다시 나와 유찰된 차는 경매장 재고라 그대로 둡니다. 남은 대수는 "공매 유찰 차량 몇 대 남았어"로 물어보세요.');
    var x = String(q || '').trim(), na, k;
    if (/^(ㅋ|ㅎ|ㅇ|ㄴ|\.|\?|!|~)+$|^(테스트|test|ㅌㅅㅌ|있어\??|하이|안녕\S*)\s*[?!.~]*$/i.test(x)) return tk('네, 질문을 기다리고 있습니다. 출품 · 낙찰 · 팀 실적 · 수출 · 유찰 재고 · 공매를 물어봐 주세요.<br>' + EX);
    if (/접속\s*(기록|몇|건|수|자|현황)|방문자?\s*(수|몇|기록)|몇\s*명\s*(들어|접속|봤)/.test(x) && !/공매|입찰|응찰|경매\s*참여/.test(x)) return tk('ERP 접속 기록은 카봇(KAA BOT)이 다루지 않습니다. 왼쪽 메뉴 관리 > 접속 기록 화면에서 일자 · 화면별 접속 수를 확인해 주세요. 카봇(KAA BOT)이 받은 질문 수는 "카봇(KAA BOT) 질문 몇 건"으로 물어보시면 됩니다.');
    var SCOPE = /(자료|데이터|숫자|실적|erp)\s*(관련|관련된|에\s*대한)?\s*(것|거|질문)?\s*만\s*(질문|물어|답|대답|가능)|(무엇|뭐|어디)\s*까지\s*(물어|질문|답|대답)|(다른|일반|아무|업무\s*외|일상|업무\s*말고)\s*(다른\s*)?(것|거|질문|얘기|이야기)\s*(도|은|는)?\s*(?:물어\S*\s*)?(돼|되나|되니|될까|괜찮|가능|할\s*수|답|대답)|질문\s*(범위|가능\s*범위)/i, WHYQ = /(왜|무슨\s*이유로?|어째서|어떻게)\s*(이런|저런|그런|이|저|그)?\s*(답|대답)|(답|대답)\s*(을|를)?\s*(준|한|낸)\s*(이유|근거)|(엉뚱|이상|틀린|잘못된)\s*(한\s*)?(답|대답)|질문\s*(이랑|과|하고)\s*(답|대답)\s*(이|가)?\s*(다르|안\s*맞|안맞)|동문서답/, MSC = '업무 숫자는 ERP에 게시된 자료로만 답합니다. 일간 · 주간 · 월간보고, 회원사 분석, 출품 및 낙찰 추이, 출품 구조 분석, MATCH-UP 프로젝트, KAI 라이브 옥션, 수출시장 환경모니터, 국내 경매장 시장, 예측통계 정기점검의 숫자와 문구를 찾아 보여 드립니다. 맛집 · 여행 · 상식처럼 업무와 상관없는 이야기도 편하게 물어보셔도 됩니다. 이때는 AI가 일반 지식으로 답하고 \'ERP 자료 아님\' 표시를 붙입니다. 예: "12/9 회차 출품 · 낙찰", "11월 팀별 매출이익", "수출 국가별 낙찰 순위", "다음 경매 낙찰 예상"', MWHY = '카봇(KAA BOT)은 질문의 낱말(회차 날짜 · 팀 · 지표 · 화면 이름)로 게시된 화면에서 가장 가까운 줄을 찾아 보여 줍니다. 맞는 낱말을 찾지 못하면 비슷한 낱말이 들어간 다른 화면의 줄이 나올 수 있습니다. 정확한 답을 받으려면 날짜(12/9) · 팀(출품영업) · 지표(낙찰 · 매출이익) · 화면 이름(주간보고)을 함께 넣어 물어 주세요. 엉뚱한 답이 나온 질문은 정기 점검 때 모아 고칩니다.', xb = x.replace(/자료|데이터|숫자|실적|erp/gi, '');
    if ((SCOPE.test(x) || WHYQ.test(x)) && !BIZW.test(xb)) return tk((WHYQ.test(x) ? MWHY + (SCOPE.test(x) ? ' ' : '') : '') + (SCOPE.test(x) ? MSC : ''));
    if (/(질문|물어\s*본|사용|이용|대화)\s*(을|를|은|는)?\s*(얼마나|몇\s*(번|개|건|명)|횟수|건수|수)|(몇|얼마나)\s*(번|개|건|명)?\s*(물어|질문|사용|이용)|몇\s*명이?\s*(써|쓰|사용|물어)/.test(x) && /(너|kaa|봇|bot|여기|지금까지|오늘|이번\s*주)/i.test(x) && !/(공매|입찰|응찰|경매|회원사|출품|낙찰)/.test(x)) {
      if (!BQ) return tk('카봇(KAA BOT) 사용 기록을 불러오는 중입니다. 잠시 뒤 다시 물어봐 주세요.');
      var pgs = Object.keys(BQ.pg).sort(function (a, b) { return BQ.pg[b] - BQ.pg[a]; }).map(function (k) { return k + ' ' + n0(BQ.pg[k]) + '건'; }).join(' · ');
      return kp('카봇(KAA BOT) 질문 ' + n0(BQ.tot) + '건' + (BQ.first ? ' · ' + BQ.first + '부터' : ''), [['오늘', n0(BQ.td) + '건', ''], ['최근 7일', n0(BQ.w7) + '건', ''], ['물어본 기기', n0(BQ.dev) + '대', '']], '화면별 ' + pgs + ' · 질문 글은 잠긴 채 보관(내용은 표시하지 않음) · 전략기획팀 기기 제외' + (BQ.up ? ' · ' + BQ.up + ' 기준' : '')) + src('보고서 점검 프로그램 KAA Bot 사용 기록');
    }
    /* 2026-12-21 점검(새 화면 · 기능 질문): 작업 관제 · 팀 관제 사무실 · 요청 리스트 · 일보 게시 · 오더 이행 · 경매장 주차 */
    if (/작업\s*관제|점검\s*프로그램|관제\s*(?:화면|센터|실(?:은|이|\s|$))/.test(x) && !/팀\s*관제|매치|매칭/.test(x) && /뭐|무엇|란|이야|어디|설명|소개|어떻게/.test(x) && !/오류|몇\s*건/.test(x)) return tk('작업 관제 · 점검 프로그램은 ERP 관리 메뉴 화면입니다. 3D 사무실에서 보고서 · 분석 · 시장 정보 · 예측 · MATCH-UP · KAI 수출 · 출품 구조 · 카봇 방의 상태와 숫자를 한눈에 보고, 오른쪽에 다음 경매 예상 · 점검 5가지 · 경매 준비 단계가 나옵니다. 오른쪽 위 "점검 상세"를 누르면 보고서 점검 화면이 열립니다.');
    if (/관제\s*사무실|팀\s*사무실/.test(x) && /뭐|무엇|어디|설명|소개|어떻게|보|들어/.test(x)) return tk('팀 관제는 MATCH-UP 프로젝트 첫 화면(왼쪽 메뉴 맨 위)입니다. 직전 경매 결과 → 남은 유찰 차량 판정(가격 조정 · 회원 부족 · 차량 상태 확인) → 팀별 할 일 → 이행률을 한 장의 흐름도로 보여 주고, 상자를 누르면 해당 목록으로 이동합니다.');
    if (/요청\s*리스트|요청\s*(몇|건수)|받은\s*요청/.test(x) && /몇|건|얼마|현황|있어/.test(x) && !/공매|입찰|응찰/.test(x)) return tk('요청 리스트는 팀끼리 실시간으로 주고받는 장부라 카봇(KAA BOT) 자료에는 들어 있지 않습니다. MATCH-UP 프로젝트의 요청 리스트에서 팀별 요청 · 진행 · 완료 건수를 바로 볼 수 있습니다.');
    if (/주차\s*(돼|되|가능|할\s*수|공간|장|요금|비)/.test(x) && !/\d\s*주차/.test(x)) return tk('경매장 주차 · 출입 안내는 게시 자료에 없습니다. 경매지원팀에 문의해 주세요.');
    if (/일보|일간\s*보고/.test(x) && /나왔|올라|게시|언제|기준일|최신/.test(x) && !/매출|낙찰|출품|예상/.test(x)) { var dd = docOf('일간보고'), m1 = dd && dd.text.match(/기준일\s*(\d{4})\.(\d{2})\.(\d{2})\s*\(([^)]+)\)/); if (m1) return tk('최신 일간보고는 기준일 ' + (+m1[2]) + '/' + (+m1[3]) + '(' + m1[4] + ') 판입니다. 일간보고는 평일 18시가 조금 지나 그날 원천으로 만들어 올립니다.'); }
    if (/오더/.test(x) && /이행|따랐|지켰|내린|내렸/.test(x) && !/시뮬|했다면/.test(x)) { var kd = docOf('매칭테이블 오더 차량 KPI'), TM = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'], tq = TM.filter(function (t) { return x.indexOf(t.replace('(시너지)', '')) >= 0 || (t === '코오롱인증중고차(시너지)' && /시너지/.test(x)); })[0];
      if (kd) { var T0 = kd.text, i0 = tq ? T0.indexOf(tq, T0.indexOf('위')) : T0.indexOf('② 가격 조정 필요 재고'), seg = i0 >= 0 ? T0.slice(i0) : '', m2 = seg.match(/희망가 내린 차\s*\n?\s*([\d.]+)%\s*\n?\s*([\d,]+)대 중 ([\d,]+)대 낙찰/);
        if (m2) return tk((tq || '전체') + ' · 12/9 가격 조정 오더 뒤 희망가를 내린 차 ' + m2[2] + '대 중 ' + m2[3] + '대 낙찰(' + m2[1] + '%)입니다. 팀별 오더 이행률(오더 차 중 희망가를 내린 비율)과 차량별 잘한 것 · 못한 것은 팀 관제의 팀 방을 누르면 나옵니다.'); } }
    // 2026-12-23 04:41 점검: MATCH-UP 낱말 뜻(뜻을 묻는 질문만, 대수 질문은 이전 답)
    if (/자연\s*발생|협의\s*외(?!국)/.test(x) && !/몇|대수|건수|출산/.test(x)) return tk('실제 진행은 팀이 경매 전날까지 요청 리스트에 직접 적은 값 가운데 경매 결과로 확인된 차입니다(희망가를 3% 넘게 내린 차, 재출품하지 않은 차, 확보해 초회로 출품된 차). 협의 외는 적지 않았는데 희망가를 3% 넘게 내린 차와 초회로 출품된 차이고, 결과에서 실제 진행을 빼서 셉니다. 1/6 경매 결과부터 이행률은 실제 진행만 셉니다.');
    if (/(?:무슨|어떤)\s*뜻|뜻이|의미|(?:가|이|은|는|란)?\s*(?:뭐야|뭐지|뭔가요|뭐예요|무엇|뭐임)|기준이\s*(?:뭐|어떻)|(?:기준\s*낙찰가|요청\s*희망가|희망가|오더)\S*\s*(?:어떻게|무슨\s*수로)\s*(?:정|계산|나|구|만)/.test(x) && !/몇|대수|얼마|차종|순위|목록|제일|가장|\d\s*위/.test(x)) {
      var DF = [[/기준\s*낙찰가/, '기준 낙찰가는 최근 6개월(없으면 2026년 전체)에 낙찰된 같은 차종 · 트림 · 연식 · 유종 차량 중 사고 구분 · 선루프 · 평가등급 · 주행거리가 가장 비슷한 1대의 낙찰가에 조건 차이를 반영한 값입니다(주행거리 1만 km 2% · 평가등급 한 단계 2.5% · 선루프 8% · 골격판금 6% · 사고 등급 B 이하 15%, 5만원 단위). 예를 들어 그 차보다 주행거리가 2만 km 많으면 4% 낮춰 봅니다. 희망가가 이 값보다 얼마나 높고 낮은지로 유찰 재고를 구분합니다.'],
        [/요청\s*희망가/, '요청 희망가는 기준 낙찰가 +5% 이하(5만원 단위)이고 적어도 4%는 내려 달라고 요청합니다. 희망가가 기준 낙찰가보다 0~15% 높은 차량에만 요청하므로 내려 달라는 폭은 대체로 4~9%입니다.'],
        [/가격\s*가이드/, '가격 가이드 어려움은 지금 두 판정으로 나눠 부릅니다. 희망가 15% 초과는 희망가가 기준 낙찰가보다 15% 넘게 높은 차로, 경매영업사업부가 재협의 · 반출을 검토합니다. 같은 트림 낙찰 없음은 2026년에 같은 트림(앞뒤 1년 연식 포함) 낙찰이 없는 차로, 출품 팀이 다른 트림 낙찰가를 참고해 시세를 확인한 뒤 희망가를 협의합니다.'],
        [/(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)\S*\s*없/, '같은 트림 낙찰 없음은 2026년에 같은 트림(앞뒤 1년 연식 포함) 낙찰이 없어 기준 낙찰가를 정하지 못한 차입니다. 출품 팀이 다른 트림 낙찰가를 참고해 시세를 확인한 뒤 희망가를 협의합니다.'],
        [/희망가\s*15\s*%?\s*(?:초과|넘)/, '희망가 15% 초과는 희망가가 기준 낙찰가보다 15% 넘게 높은 차입니다. 가격 조정 요청은 보내지 않고 경매영업사업부가 재협의 · 반출 검토, 기준 낙찰가 확인, 희망가 입력값 확인으로 나눠 봅니다. 출품사가 희망가를 내려 15% 안에 들어오면 다음 오더에서 요청합니다.'],
        [/회원\s*부족/, '회원 부족은 희망가가 기준 낙찰가 이하(−15%까지)라 희망가 조정을 요청하지 않는 차량입니다. 최근 3개월에 팔린 비슷한 다른 낙찰 차 2대 이상이 모두 희망가 이상에 팔린 차와, 비교할 낙찰 차가 없고 최근 8개 회차에 그 차종 · 연식 낙찰도 없는 차, 같은 트림 낙찰은 없지만 비슷한 트림이나 다른 트림 낙찰가가 희망가 이상인 차도 여기에 넣습니다. 회원운영팀은 이 중 부재자 입찰이 있던 차량의 입찰 회원과 같은 차를 낙찰받았던 비활성 회원사에 연락합니다.'],
        [/차량\s*상태\s*확인/, '차량 상태 확인은 희망가가 기준 낙찰가보다 15% 넘게 낮은데도 유찰된 차량입니다. 값이 싼데 안 팔린 이유(사고 · 상태)를 경매운영팀이 확인합니다. 비교한 낙찰 차와의 조건 차이는 기준 낙찰가에 이미 들어 있습니다(12/23 오더부터). 12/30 오더부터는 확인 기준이 정해질 때까지 배정하지 않습니다.'],
        [/보류/, '재출품 확인 전 보류는 요청을 받고도 재출품이 없었던 출품처의 가격 조정 차량입니다. 출품 팀이 다음 경매 재출품 여부를 확인할 때까지 요청 희망가를 비워 두고 요청하지 않으며, 확인되면 요청 대상에 들어갑니다(12/23 오더부터).'],
        [/요청\s*제외/, '요청 제외는 가격 조정 오더에는 들어 있지만 요청을 보내지 않기로 한 차량입니다. 오더 대수는 그대로 두고 남은 요청 대수에서만 뺍니다.'],
        [/부재자/, '부재자 입찰이 있던 유찰 차량은 경매에서 부재자 입찰이 들어왔지만 유찰된 회원 부족 차량입니다. 회원운영팀이 입찰했던 회원에게 다음 경매 재출품을 안내하며, 입찰 회원은 ERP 부재자 입찰 내역에서 확인합니다(12/23 오더부터).'],
        [/요청\s*기한/, '요청 기한은 다음 경매 전날(화) 18시입니다. 그때까지 답이나 결과가 없으면 요청 리스트에 기한 지남으로 표시됩니다.'],
        [/가격\s*조정/, '가격 조정은 희망가가 기준 낙찰가보다 0~15% 높아 유찰된 차량입니다. 출품 팀이 희망가를 기준 낙찰가 +5%(5만원 단위) 이하로, 적어도 4%는 낮추도록 협의합니다. 재출품 확인 전 보류 차량은 요청하지 않습니다. 요청 기한은 경매 전날(화) 18시입니다.'],
        [/자연\s*발생|실제\s*진행/, '실제 진행은 팀이 경매 전날까지 요청 리스트에 직접 적은 값 가운데 경매 결과로 확인된 차입니다(희망가를 3% 넘게 내린 차, 재출품하지 않은 차, 확보해 초회로 출품된 차). 협의 외는 적지 않았는데 희망가를 3% 넘게 내린 차와 초회로 출품된 차이고, 결과에서 실제 진행을 빼서 셉니다. 1/6 경매 결과부터 이행률은 실제 진행만 셉니다.'],
        [/이행(?:률|\s*(?:기준|차종|의미|뜻)|(?:이|은|는|란)?\s*(?:뭐|무엇|무슨))/, '공급 부족 이행은 리스트 30종 중 팀의 초회 출품이 8주 평균(직전 8개 회차)보다 1대 이상 많은 차종입니다. 종합 이행률은 공급 부족 이행률과 희망가 내림 비율의 평균입니다. 1/6 경매 결과부터는 요청 리스트에 적은 실제 진행만 셉니다.'],
        [/공급\s*부족/, '공급 부족 차량 리스트는 초회 출품 낙찰률이 높은데 출품이 모자란 차종 · 연식 상위 30종입니다. 매주 경매 결과가 나오면 최근 8개 회차 낙찰 실적으로 정하고 다음 경매까지 바꾸지 않습니다.'],
        [/비활성\s*회원/, '비활성 회원은 예전에 낙찰받았지만 최근 3개월 동안 경매 참여가 없는 회원사입니다.'],
        [/오더/, '오더는 경매가 끝난 뒤 그 결과로 정하는 팀별 할 일 목록(가격 조정 · 공급 부족 · 회원 부족 · 차량 상태 확인)입니다. 판정 · 기준 낙찰가 · 요청 희망가 · 대상 대수는 다음 경매까지 바꾸지 않고, 희망가 내림 · 출품취소 · 반출 같은 진행만 매일 갱신합니다. 다음 경매가 끝나면 그 오더의 결과를 이행률과 시뮬레이션으로 집계합니다.']];
      for (var di = 0; di < DF.length; di++) if (DF[di][0].test(x)) return tk(DF[di][1]); }
    if (/매칭\s*테이블|매치\s*-?\s*업|match\s*-?\s*up/i.test(x) && /뭐|무엇|란|이야|인가|어떤|설명|소개/.test(x) && !/몇|대수|판정별|회원\s*부족|가격\s*조정|순위|차종|재고/.test(x)) return tk('MATCH-UP 프로젝트(데이터 기반 경매장 수요-공급 매칭 체계)는 ERP 분석 메뉴 화면입니다. 경매에서 팔리지 않은 차(유찰 재고)를 회원 수요와 맞춰 가격 조정 · 회원 부족 · 차량 상태 확인으로 판정하고, 공급 부족 차량 리스트 · 요청 리스트 · 팀별 이행률 · 공매 연락 대상을 보여 줍니다. 판정별 대수는 "유찰 재고 판정별"로 물어보세요.');
    if (!/vlookup|xlookup|함수|수식|피벗|단축키|매크로|조건부\s*서식/i.test(x) && /엑셀|xlsx|csv|다운\s*로드|내려\s*받|파일로\s*(받|줘|보내)/i.test(x) && !/엑셀(에|로)\s*(옮길게|옮겨\s*둘게|정리할게|붙일게|적을게)/.test(x) && !/수출사업팀|업체 조건|출품|낙찰|매출|이익|재고|수출|공매/.test(x)) return tk('카봇(KAA BOT)에서는 파일로 내려받을 수 없습니다. 차량 · 회원사 목록은 MATCH-UP 프로젝트와 KAI 라이브 옥션 재고 선별 화면의 엑셀 단추로 바로 내려받을 수 있습니다. 그 밖의 원본 자료는 전략기획팀에 요청해 주세요.');
    if (/(오류|버그|틀린\s*답|잘못된\s*답|이상한\s*답).{0,8}(신고|제보|알려|어디|말해)|건의\s*(사항|하고|할)|개선\s*요청/.test(x) && !BIZW.test(x)) return tk('답이 틀리거나 이상하면 전략기획팀에 알려 주세요. 들어온 질문은 정기 점검 때 확인해 고칩니다.');
    if (/누구(한테|에게)\s*(물어|문의|연락)|담당자\s*(누구|어디)|어디에?\s*문의/.test(x) && !/출품|낙찰|매출|이익|재고|수출|공매/.test(x)) return tk('숫자 · 화면 문의는 전략기획팀으로 해 주세요. 수수료 · 회원 가입은 회원운영팀, 출품 등록은 출품영업팀이 담당합니다.');
    if (/^\s*(잘\s*(자|가|있어)|좋은\s*(하루|밤|아침)|수고\s*(해|하세요)|내일\s*봐|안녕히)\S*\s*[!.~]*\s*$/.test(x)) return tk('네, 좋은 하루 보내세요. 궁금한 실적이 있으면 언제든 물어봐 주세요.');
    if (/오토\s*허브/.test(x) && /뭐|무엇|란|이야|인가|어디|누구|의미|뜻/.test(x) && !/출품|낙찰|실적|점유율|낙찰률/.test(x)) return tk('오토허브옥션은 한국자동차경매협회 자료에서 코오롱오토옥션을 부르는 이름입니다. 협회 월간 · 주간 자료의 오토허브옥션 숫자가 코오롱오토옥션 실적입니다(일간보고 타 경매장 탭 · 국내 경매장 시장 화면).');
    if (BIZW.test(x) || NEWSW.test(x)) return null;
    if (/고마(?!사다)|고맙|감사|땡큐|thank|수고|잘했|좋네|좋아|최고|굿|짱|대단/i.test(x) && !(x.length > 8 && /[?？]|왜|어디|뭐|무엇|어떻게|추천|좋아(하|해|할)/.test(x))) return tkc('감사합니다. 더 궁금한 실적이 있으면 언제든 물어봐 주세요.', 1);
    if (/점검\s*(?:오류|이상|경고)|오류\s*(?:있|없|몇)/.test(x) && !/예측|예상|답|봇|신고/.test(x)) return tk('보고서 숫자 대조 · 화면 규격 · 접속 기록 · 카봇 답 · MATCH-UP 점검 결과는 ERP 관리 > 작업 관제 · 점검 프로그램 화면에 실시간으로 나옵니다. 오류가 있으면 그 방 이름표와 관제실 화면이 빨간색으로 바뀝니다.');
    if (/정확(해|하니|하냐|한가|한\s*거|도|성)|믿어|믿을|신뢰|맞는\s*거|맞아\s*\?|틀렸|틀린|오류|엉터리|이상해/.test(x) && !/예측|예상|오차/.test(x)) return tk('ERP에 게시된 보고서 숫자로 답하고, 답 아래에 어느 화면 자료인지 적습니다. 질문을 다르게 알아들었다면 질문을 조금 바꿔 다시 물어봐 주세요. 틀린 답은 전략기획팀이 확인해 고칩니다.');
    if (!/영화|노래|드라마|음악|게임|핸드폰|휴대폰|아이폰|갤럭시|책|소설/.test(x) && /업데이트|갱신|최신|몇\s*시\s*기준|언제\s*(자료|기준)|기준\s*(시각|시간|날짜|일)/.test(x)) {
      var t = KB && KB.made ? new Date(Date.parse(KB.made) + 9 * 3600e3) : null;
      return tk('자료는 일간보고가 게시될 때마다(평일 저녁 18시 이후) 갱신됩니다.' + (t ? ' 지금 자료는 ' + t.getUTCFullYear() + '.' + String(t.getUTCMonth() + 1).padStart(2, '0') + '.' + String(t.getUTCDate()).padStart(2, '0') + ' ' + String(t.getUTCHours()).padStart(2, '0') + ':' + String(t.getUTCMinutes()).padStart(2, '0') + '에 갱신된 것입니다.' : '') + ' 주간 · 월간보고 숫자는 각 보고서가 나온 날 기준입니다.');
    }
    if (/경매\s*(는|은)?\s*(언제|몇\s*시|무슨\s*요일|날짜)|경매일\s*(언제|이|은)?|오늘\s*경매|경매\s*(있|하|없)(어|니|나|냐|지|는)|연말\s*휴무|휴무\s*(있|일|언제)|경매\s*(쉬|안\s*하)|결과\s*(는|은)?\s*언제|언제\s*(나와|나오|올라)|경매\s*일정|남은\s*경매|(연말|올해|이번\s*달|12월)\s*까지\s*경매\s*몇\s*(번|회)|경매\s*몇\s*(번|회)\s*남|(?<!작년\s*|\d년\s*)(올해|연말)\s*마지막\s*경매/.test(x) && !/몇\s*대|대수|출품|낙찰|예상|매출|실적|결과(?!\s*(는|은)?\s*언제)/.test(x)) {
      na = nextAuc(); k = kst();
      var today = na && na.mo === k.mo && na.dd === k.dd;
      if (today) { try { var ymd = k.y + '-' + String(k.mo).padStart(2, '0') + '-' + String(k.dd).padStart(2, '0'); if (lastDate() >= ymd) { var nd = dAdd(ymd, 7); return tk('경매는 매주 수요일에 열립니다. 오늘(' + na.t + ') 경매는 끝났고, 다음 경매는 ' + mdY({ iso: nd, y: +nd.slice(0, 4), mo: +nd.slice(5, 7), dd: +nd.slice(8, 10), t: md(nd) }) + '입니다. 오늘 결과는 "오늘 경매 결과"로, 다음 회차 예상은 다음 날 일간보고부터 "다음 경매 예상 낙찰"로 물어봐 주세요.'); } } catch (e) {} }
      var rest = ''; if (na && /남(은|았|아)|일정|까지|마지막/.test(x)) { var dd = [], y0 = na.y || k.y, d0 = new Date(Date.UTC(y0, na.mo - 1, na.dd)); for (var w = 0; w < 6; w++) { var dw = new Date(d0.getTime() + w * 7 * 864e5); if (dw.getUTCMonth() + 1 !== na.mo) break; dd.push((dw.getUTCMonth() + 1) + '/' + dw.getUTCDate() + '(수)'); } rest = ' ' + na.mo + '월 남은 경매는 수요일 기준 ' + dd.length + '회(' + dd.join(' · ') + ')이며, 휴무 일정은 경매지원팀 공지를 확인해 주세요.'; if (y0 > k.y && /올해|연말|12\s*월/.test(x)) rest = ' 올해 경매는 ' + md(dAdd(na.iso, -7)) + '로 모두 끝났습니다.' + rest; else if (/(?:올해|금년)\s*(?:의\s*)?마지막/.test(x)) { var zl = dIso(k.y, 12, 31); while (new Date(zl + 'T00:00:00Z').getUTCDay() !== 3) zl = dAdd(zl, -1); rest = ' 올해 마지막 경매는 수요일 기준 ' + md(zl) + '입니다.' + (k.mo === 12 ? rest : ' 휴무 일정은 경매지원팀 공지를 확인해 주세요.'); } }
      return tk('경매는 매주 수요일에 열립니다.' + (na ? (today ? ' 오늘(' + na.t + ') 경매가 있습니다.' : (/이번\s*주|금주/.test(x) && aucOver(dAdd(dToday(), 2 - (k.wd + 6) % 7)) ? ' 이번 주 경매는 ' + md(dAdd(dToday(), 2 - (k.wd + 6) % 7)) + '에 끝났습니다.' : '') + ' 다음 경매는 ' + mdY(na) + '입니다.') : '') + rest + (/휴무|쉬|안\s*하/.test(x) ? ' 연말 · 명절 휴무 일정은 게시 자료에 없어 경매지원팀 공지를 확인해 주세요.' : '') + ' 경매 결과는 경매 당일 저녁 일간보고에, 재무 추정 매출이익은 다음 날 주간보고에 반영됩니다.<br>예상 숫자는 "다음 경매 예상 낙찰"처럼 물어봐 주세요.');
    }
    if (/(경매장|경매)\s*(은|는)?\s*(위치|어디(야|에|서|있)|주소|오시는\s*길)/.test(x) && !/타\s*경매장|다른|순위|비교/.test(x)) return tk('경매는 경기도 안성 경매장에서 열립니다. 자세한 주소 · 오시는 길은 게시 자료에 없어 경매지원팀에 문의해 주세요.');
    if (!/가입\s*신청\s*중|신청\s*중인?\s*회원|(몇|수)\s*(개소|곳|명)?\s*$|몇\s*개소/.test(x) && /가입\s*(방법|하려면|어떻게|절차|신청|하는\s*법)|어떻게\s*가입|출품\s*(하려면|방법|절차|신청)|수수료\s*(율|기준|얼마|몇)|이용\s*방법/.test(x)) return tk('게시된 보고서에는 회원 가입 · 출품 절차 · 수수료 기준 안내가 없습니다. 회원 가입은 회원운영팀, 출품은 출품영업팀, 수수료 기준은 경매지원팀에 문의해 주세요.<br>최근 경매의 수수료 금액은 "수수료 매출"로 물어봐 주세요.');
    if (/대표|(?<!회)사장|회장|ceo|임원|조직도|담당자|연락처|전화|이메일|메일/i.test(x)) return tk('임원 · 담당자 · 연락처 정보는 카봇(KAA BOT)이 다루지 않습니다. 경매 · 실적 숫자를 물어봐 주세요.<br>' + EX);
    if (/무료|유료|요금|비용|돈\s*(드|들|내)/.test(x) && (/카봇|봇|bot|너|이거|여기|erp|사용|이용/i.test(x) || x.length <= 9)) return tk('카봇(KAA BOT)은 ERP 화면 안에서 동작해 별도 이용 요금이 없습니다.');
    if (/보안|개인\s*정보|기록\s*(돼|되|남)|저장\s*(돼|되)|누가\s*(봐|보(?!내))|감시/.test(x)) return tk('서비스 개선을 위해 질문 수와 질문 글을 기록합니다. 질문 글은 잠근(암호화) 상태로 보관해 전략기획팀만 볼 수 있고, 전화번호 · 메일 같은 개인정보는 보내기 전에 가립니다. 답에는 개인정보 · 원가 자료를 쓰지 않습니다.');
    if (/^(erp|이알피|포털)\s*(가|이|는|은)?\s*(뭐|무엇|뭔)/i.test(x) || /erp\s*(뭐야|가\s*뭐|란)/i.test(x)) return tk('ERP(전략기획 ERP 포털)는 일간 · 주간 · 월간보고, 회원사 분석, 출품 및 낙찰 추이, MATCH-UP 프로젝트 등 전략기획팀 보고서를 한곳에 모은 화면입니다. 왼쪽 메뉴에서 각 보고서를 열 수 있습니다.');
    if (/(일간|주간|월간)\s*보고\s*(는|은)?\s*(어디|어떻게\s*봐|보려면|링크|주소)/.test(x)) return tk('ERP 포털 왼쪽 메뉴 "보고"에서 일간보고 · 주간보고 · 월간보고를 열 수 있습니다. 숫자만 필요하면 여기서 "이번 주 주간보고 요약"처럼 물어봐 주세요.');
    if (/코오롱\s*오토\s*옥션\s*(은|는|이)?\s*(어떤|뭐\s*하는|무슨|소개)|회사\s*(소개|어떤)/.test(x)) return tk('코오롱오토옥션 주식회사는 매주 수요일 경기도 안성에서 중고차 경매를 여는 회사입니다. 경매 실적은 "올해 누적 실적"처럼 물어봐 주세요.');
    return null;
  }
  /* 2026-12-14 사용자 지시("뉴스 기사도 다 연동"): kb 표 '중고차 뉴스'(일보 국제 동향 탭 뉴스, 원문 확인 기사)로 답함 */
  var NEWSW = /뉴스|기사|보도|언론|소식|헤드라인|중고차\s*시세\s*(어때|동향|흐름|전망)|시세\s*(동향|흐름|전망)/;
  function ansNews(q) {
    var t = KB && KB.tables && KB.tables['중고차 뉴스']; if (!t || !t.rows.length) return null;
    var stop = /^(뉴스|기사|보도|언론|소식|최근|최신|요즘|오늘|관련|알려줘|알려주세요|보여줘|있어|있니|뭐|무슨|어떤|중고차|업계|내용|요약|요약해줘|정리|정리해줘|몇|개|좀|혹시|근데|그럼|나온|에서|해줘|궁금해|헤드라인|동향|흐름|어때|어떄|있나|나와|나왔어)$/;
    var ws = String(q).replace(/[?!.,]/g, ' ').split(/\s+/).map(function (w) { return w.replace(/(에서|에서는|관련|기사|뉴스|소식|보도|은|는|이|가|을|를|의|도)$/, ''); }).filter(function (w) { return w.length >= 2 && !stop.test(w); });
    var rows = t.rows, hit = rows;
    if (ws.length) {
      hit = rows.filter(function (r) { var s = r[1] + ' ' + r[2] + ' ' + r[3]; return ws.some(function (w) { return s.indexOf(w) >= 0; }); });
    }
    var qz0 = String(q).replace(/\s+/g, ''), mh = rows.filter(function (r) { return r[1].length >= 2 && qz0.indexOf(r[1].replace(/\s+/g, '')) >= 0; }); if (mh.length) { hit = mh; ws = [mh[0][1]]; }
    if (ws.length && !hit.length) { var qz = String(q).replace(/\s+/g, ''); var h2 = rows.filter(function (r) { return r[1].length >= 2 && qz.indexOf(r[1].replace(/\s+/g, '')) >= 0; }); if (h2.length) { hit = h2; ws = [h2[0][1]]; } }
    var all = !ws.length || !hit.length, show = (all ? rows : hit).slice(0, 6);
    var h = '<p><b>중고차 뉴스' + (all ? ' · 최근 ' + show.length + '건' : ' · "' + esc(ws.join(' ')) + '" 관련 ' + hit.length + '건') + '</b></p>';
    if (ws.length && !hit.length) h += '<p class="cbkc">"' + esc(ws.join(' ')) + '"이 들어간 기사는 없어 최근 기사를 보여 드립니다.</p>';
    h += '<ul class="cbl">' + show.map(function (r) {
      var d = r[0].slice(5).replace('-', '/').replace(/^0/, '').replace('/0', '/');
      var tt = r[4] ? '<a href="' + esc(r[4]) + '" target="_blank" rel="noopener">' + esc(r[2]) + '</a>' : esc(r[2]);
      return '<li><b>' + esc(r[1]) + ' ' + d + '</b> · ' + tt + '<br>' + esc(r[3]) + '</li>';
    }).join('') + '</ul>';
    return h + src('일간보고 국제 동향 탭 중고차 뉴스(일보를 만들 때 원문을 확인한 기사, 제목을 누르면 원문)');
  }
  /* 2026-12-14 사용자 지적("12월 팀별 실적에 매출이익이 없고, 매출이익을 물으면 12/9만 나온다"): 일보 "N월 누적 팀별 성적표"(이번 달 지난 회차 합)로 팀별 출품 · 낙찰 · 매출이익 */
  var TMN = ['법인영업', '출품영업', 'FC', '플랫폼매입', '코오롱인증중고차(시너지)'];
  function monTeam() {
    var d = KB && KB.docs.filter(function (x) { return x.name === '일간보고'; })[0]; if (!d) return null;
    var t = d.text, h = t.match(/(\d{1,2})월 누적 팀별 성적표([^\n]*)/); if (!h) return null;
    var i = -1; t.replace(/순위 · 팀 · (?:확정 )?출품대수 · 낙찰대수 · 매출이익/g, function (a, k) { i = k; return a; }); if (i < 0) return null;
    var b = t.slice(i, i + 4000), rows = [], m, re = /\d · ([^\n·]+?) · ([\d,]+) · ([\d,]+) · (\d+)% · ([\d.]+)%\s*\n기준 [\d.]+ · ([\d,]+) · ([\d,]+) · ([\d.]+)% · ([\d.]+) · ([\d.]+) · [▲▼]?\s*[\d.]+ ·\s*\n(\d+)%/g;
    var num = function (s) { return +String(s).replace(/,/g, ''); };
    while ((m = re.exec(b))) { var nm = TMN.filter(function (x) { return m[1].indexOf(x) === 0; })[0] || m[1]; rows.push({ t: nm, n: [num(m[3]), num(m[2])], nr: num(m[4]), w: [num(m[7]), num(m[6])], r: +m[8], g: [+m[10], +m[9]], gr: +m[11] }); }
    var s = b.match(/· 합계 · ([\d,]+) · ([\d,]+) · (\d+)% · [\d.]+% · ([\d,]+) · ([\d,]+) · ([\d.]+)% · ([\d.]+) · ([\d.]+) · [▲▼]?\s*[\d.]+ ·\s*\n(\d+)%/);
    var c = b.match(/전사 매출이익재무 (?:추정|확정)[^\n]*? · ([\d.]+) · ([\d.]+) · [▲▼]?\s*[\d.]+ ·\s*\n(\d+)%/);
    if (rows.length < 3 || !s) return null;
    return { mo: +h[1], per: (h[2] || '').trim(), rows: rows, sum: { n: [num(s[2]), num(s[1])], w: [num(s[5]), num(s[4])], r: +s[6], g: [+s[8], +s[7]], gr: +s[9] }, co: c ? { g: [+c[2], +c[1]], gr: +c[3] } : null };
  }
  function ansMonTeam(q, one) {
    var M = monTeam(); if (!M) return null;
    var mm = String(q).match(/(1[0-2]|[1-9])\s*월/); if (mm && +mm[1] !== M.mo) return null;
    var S = M.sum, ttl = M.mo + '월 누적 팀별 실적 · ' + M.per;
    if (one) {
      var R = M.rows.filter(function (r) { return r.t === one; })[0]; if (!R) return null;
      return kp(R.t + ' · ' + M.mo + '월 누적 · ' + M.per, [['출품', n0(R.n[0]) + '대', '달성률 ' + R.nr + '%', '월 누적 목표 ' + n0(R.n[1]) + '대', R.nr >= 100 ? 'up' : 'dn'],
        ['낙찰', n0(R.w[0]) + '대', '', '목표 ' + n0(R.w[1]) + '대 · 낙찰률 ' + p1(R.r), 'nt'],
        ['매출이익', R.g[0].toFixed(2) + '억원', '달성률 ' + R.gr + '%', '목표 ' + R.g[1].toFixed(2) + '억원', R.gr >= 100 ? 'up' : 'dn'],
        ['낙찰 1대당 매출이익', (R.w[0] ? (R.g[0] * 1e4 / R.w[0]).toFixed(1) : '-') + '만원', '', '', 'nt']], '목표 = 지난 회차까지의 목표 합 · 팀 매출이익 = 팀 KPI 기준(VAT 별도)' + (function () { try { var tk = TEAMS.filter(function (x) { return x[0] === one; })[0], yy = +lastDate().slice(0, 4), a = [0, 0]; teams().forEach(function (x) { if (+x[0].slice(0, 4) === yy && +x[1] === M.mo && tk && tk[2].indexOf(x[2]) >= 0) { a[0] += x[3]; a[1] += x[4]; } }); return a[0] && a[0] !== R.n[0] ? ' · 출품 분류 기준(일반 · 클레임 제외) 출품 ' + n0(a[0]) + ' · 낙찰 ' + n0(a[1]) + '대' : ''; } catch (e) { return ''; } })()) + src('일간보고 ' + M.mo + '월 누적 팀별 성적표');
    }
    var cards = [['출품', n0(S.n[0]) + '대', '', '목표 ' + n0(S.n[1]) + '대', 'nt'], ['낙찰', n0(S.w[0]) + '대', '', '목표 ' + n0(S.w[1]) + '대 · 낙찰률 ' + p1(S.r), 'nt'],
      ['팀 합계 매출이익', S.g[0].toFixed(2) + '억원', '달성률 ' + S.gr + '%', '목표 ' + S.g[1].toFixed(2) + '억원', S.gr >= 100 ? 'up' : 'dn']];
    if (M.co) cards.push(['전사 매출이익(재무 추정)', M.co.g[0].toFixed(2) + '억원', '달성률 ' + M.co.gr + '%', '목표 ' + M.co.g[1].toFixed(2) + '억원', M.co.gr >= 100 ? 'up' : 'dn']);
    var rs = M.rows.slice().sort(function (a, b) { return b.g[0] - a.g[0]; });
    return kp(ttl, cards, '목표 = 지난 회차까지의 목표 합 · 팀 매출이익 = 팀 KPI 기준(VAT 별도) · 전사 = 팀 합계 − 에누리 · 성능점검 원가 등') +
      table(['팀', '출품(대)', '출품 목표(대)', '낙찰(대)', '낙찰률(%)', '매출이익(억원)', '매출이익 목표(억원)', '달성률(%)'], rs.map(function (r) { return [r.t, r.n[0], r.n[1], r.w[0], r.r, r.g[0].toFixed(2), r.g[1].toFixed(2), r.gr]; }), [0, 0, 0, 0, 'p', 0, 0, 0]) +
      src('일간보고 ' + M.mo + '월 누적 팀별 성적표(경매 다음 날 집계 · 재무 추정)');
  }
  var HELP = '<p>게시된 ERP 화면의 숫자로 바로 답합니다. 예를 들면</p><ul class="cbl"><li>회차 · 월 · 연도: 12/9 회차 실적, 11월 출품 낙찰, 올해 누적 낙찰률</li><li>팀: 출품영업팀 11월 실적, FC 이번 달 낙찰</li><li>수출 · 회원사: 러시아 낙찰, 수출 상위 5개국, 회원사 몇 개소</li><li>재고 · 공매: 유찰 재고 판정별, 가격 조정 차량, 11월 공매 실적</li><li>보고서: 12월 매출이익 달성률, 주보 결론, 11월 마감 월보, 12/3 일보 총평, 환율 · 두바이유</li></ul>';
  function focusDoc(q, o) {  // 주보 · 월보를 콕 집은 질문(이름 · 주차 · 마감월 · 그 보고서의 경매일)
    var W = KB.docs.filter(function (d) { return d.name === '주간보고'; })[0], M = KB.docs.filter(function (d) { return d.name === '월간보고'; })[0];
    var fin = /매출\s*이익|영업\s*이익|매출액|달성|신규|재출품|비중|목표|대비|구성|결론|시사점|총평|요약/.test(q);
    var m, wk = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/), mc = q.match(/(\d{1,2})\s*월\s*마감/);
    if (wk && !(W && new RegExp('(?:^|\\D)' + (+wk[1]) + '월 ' + wk[2] + '주차 · 경매').test(W.text.slice(0, 400)))) return null;   // 다른 주차 = 보관본
    if (mc && !(M && new RegExp('(^|[^\\d])' + mc[1] + '월 마감').test(M.text.slice(0, 300)))) return null;
    if (o.md && /주보|월보|일보/.test(q)) return null;
    if (/주보|주간\s*보고/.test(q) && W) return [W];
    if (/월보|월간\s*보고|\d+\s*월\s*마감/.test(q) && M) return [M];
    if (W && (m = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/)) && new RegExp('(?:^|\\D)' + (+m[1]) + '월 ' + m[2] + '주차 · 경매').test(W.text.slice(0, 400))) return [W];
    if (M && (m = q.match(/(\d{1,2})\s*월\s*대비/)) && new RegExp('(^|[^\\d])' + m[1] + '월 대비').test(M.text.slice(0, 2000))) return [M];
    if (M && o.month && !o.md && fin && (!o.year || String(o.year) === M.text.slice(0, 4)) && new RegExp('(^|[^\\d])' + o.month + '월 마감').test(M.text.slice(0, 300))) return [M];
    if (W && o.md && fin && !/예상/.test(q) && W.text.slice(0, 400).indexOf(o.md[0] + '/' + o.md[1] + '(') >= 0) return [W];
    return null;
  }
  /* ================= 말투 해석 층(2026-12-12 사용자 지적 "봇이 말을 못 알아먹는다") =================
     ① norm: 줄임말 · 구어 · 붙여 쓴 질문을 표준 낱말로 바꾼다 ② follow: 앞 질문을 기억해 이어 묻는 말을 채운다
     ③ pre: 팀 순위 · 비교 · 목표 · 예상, 기간 비교 · 최고 · 최저, 자료에 없는 것 안내를 화면 글자 검색보다 먼저 답한다 */
  var SEGW = ['출품영업', '법인영업', '플랫폼매입', '코오롱인증중고차', '인증중고차', '시너지', '낙찰률', '낙찰율', '낙찰취소', '낙찰대수', '출품대수', '재출품', '신규출품', '매출이익', '영업이익', '매출액', '달성률', '유찰재고', '유찰', '재고', '가격조정', '회원부족', '수출', '내수', '국가별', '국가', '팀별', '회차', '경매', '출품', '낙찰', '실적', '목표', '공매', '환율', '금리', '유가', '누적', '비교', '순위', '예상', '알려줘', '알려주세요', '보여줘', '정리해줘', '어때', '얼마야', '얼마', '몇대', '몇', '지난주', '이번주', '저번주', '다음주', '지난달', '이번달', '저번달', '올해', '작년', '최근', '직전', '현황', '판정', '차량', '회원사', '점유율', '타경매장', '경매장'];
  var SEGRE = new RegExp('(' + SEGW.slice().sort(function (a, b) { return b.length - a.length; }).join('|') + ')', 'g');
  var ALIAS = [
    [/러샤|russia|러시아\s*쪽/gi, '러시아'], [/키르기즈스탄|키르기스탄|키르기즈|키르기스(?!스)|키르키스스탄|키르키즈스탄/g, '키르기스스탄'], [/uae|아랍\s*에미리트|에미리트|아부다비/gi, '두바이'], [/터키/g, '튀르키예'], [/카자흐(?!스)/g, '카자흐스탄'], [/우즈벡(?!키)/g, '우즈베키스탄'], [/사우디\s*아라비아/g, '사우디'], [/타지크(?!스)/g, '타지키스탄'], [/아제르(?!바)/g, '아제르바이잔'],
    [/중앙아(?!시)|씨아이에스|스탄\s*국가(들)?/g, 'CIS 권역'], [/남미|중남미|북미|아메리카/g, '미주 권역'], [/동남아(시아)?/g, '아시아 권역'], [/아랍(?!\s*에)\s*(쪽)?/g, '중동 '],
    [/소렌토/g, '쏘렌토'], [/산타페/g, '싼타페'], [/그랜져|그렌저|그렌져/g, '그랜저'], [/소나타/g, '쏘나타'], [/스포티쥐|스포티지알/g, '스포티지'], [/카니발리|카니벌/g, '카니발'], [/펠리세이드|팰리세이트|펠리세이트/g, '팰리세이드'], [/아반테/g, '아반떼'], [/제네시스\s*(g\s*80|지팔공)/gi, 'G80'],
    [/바이어|수출\s*업체|수출\s*상(?=[^가-힣]|$)|수출\s*업자/g, '수출 회원사'], [/수출\s*국(?!가)|구매\s*국/g, '수출 국가'], [/몇\s*군데|몇\s*곳|몇\s*개\s*업체/g, '몇 개소'], [/(차를?|우리\s*차)?\s*(제일|가장)?\s*많이\s*(사가는|사는|가져가는)\s*(데|곳|나라)/g, ' 수출 국가 순위 '],
    [/사가(?=[^가-힣]|$)|사감|가져가(는|요|나)?/g, ' 수출 낙찰 '],
    [/카이(?=\s|$)/g, 'KAI'], [/재고자산/g, '재고 자산'], [/판단불가/g, '가격 가이드 어려움'], [/가격가이드(?:없음|어려움)/g, '가격 가이드 어려움'], [/비교할\s*차(?=\s*(?:없|차))/g, '비교할 낙찰 차'], [/(유찰\s*재고\s*)?(?:비교할\s*낙찰\s*차\S*|같은\s*트림\s*낙찰\S*)\s*없(?:음|는)(?:\s*차량|\s*차)?(?=\s|$)/g, '유찰 재고 같은 트림 낙찰 없음 차량'], [/가격가이드/g, '가격 가이드'], [/공매\s*연락\s*돌리기\s*전에?\s*/g, ' '], [/요즘\s*(?=안\s*나가|안\s*팔|못\s*판)/g, ''], [/가격\s*가이드\s*(?:없(?:음|는)|어려(?:움|운))\s*(?:차량|차)?/g, '유찰 재고 가격 가이드 어려움 차량'], [/유찰재고/g, '유찰 재고'],
    [/미낙찰\s*(차량|차)|유찰된\s*(차량|차)|유찰\s*(차량|차)(?!종)|팔리지\s*않은\s*(차량|차)|남은\s*(거|것|물량)|남아\s*있는\s*(거|것|물량)/g, '유찰 재고 '],
    [/(희망가가?\s*)?(비싸게|비싸서|비싸)\s*(나와서|나와|내놔서|올려서)?\s*(안\s*팔린|안\s*팔리는|못\s*판|유찰된|안\s*나간)\s*(차량|차)?/g, '가격 조정 유찰 재고 '], [/응찰자?\s*(가)?\s*없|입찰\s*(이)?\s*없/g, '회원 부족 '], [/상태\s*(를)?\s*확인(해야|할|이\s*필요)/g, '차량 상태 확인 '],
    [/ㅊㅍㅇㅇ/g, '출품영업'], [/ㅂㅇㅇㅇ/g, '법인영업'], [/ㅍㄹㅍㅁㅇ/g, '플랫폼매입'],
    [/출영|출품\s*영업\s*[1-9]?\s*팀|출품\s*팀/g, '출품영업'], [/플매|플랫폼\s*매입\s*팀|플랫폼\s*팀|(^|[^가-힣])매입\s*팀/g, '$1플랫폼매입'],
    [/코인중|인증\s*중고(?!차)|코오롱\s*인증(?!\s*중고)/g, '코오롱인증중고차'], [/에프\s*씨/g, 'FC'], [/법인\s*팀|법인\s*영업\s*팀/g, '법인영업'],
    [/최현우(\s*팀장)?(네|님)?(\s*팀)?/g, '출품영업'], [/김지훈(\s*팀장)?(네|님)?(\s*팀)?/g, '법인영업'], [/조성익(\s*팀장)?(네|님)?(\s*팀)?/g, '플랫폼매입'], [/조창규(\s*(본부장|팀장|사업부장))?(네|님)?(\s*팀)?/g, 'FC 시너지'],
    [/저번\s*주|전\s*주(?=[^가-힣]|$)|지난\s*번\s*경매|저번\s*경매/g, '지난주'], [/저번\s*달|전\s*달(?=[^가-힣]|$)/g, '지난달'], [/요새|요즘|요근래|근래/g, '최근 회차'],
    [/(어제|엊그제|그저께|그제)\s*(경매|회차)?/g, '최근 경매'], [/(다음|담)\s*주(?!차|보)(\s*(경매|회차))?|차주|다음\s*번\s*(경매|회차)/g, '다음 경매'], [/내년도?/g, '__NY__'], [/내후년/g, '__NY2__'],
    [/안\s*팔린|안\s*팔리는|안\s*팔리고|안\s*나가는|안\s*나간|못\s*판|못\s*팔고|남아\s*있는\s*차|남은\s*차|쌓인\s*차|쌓여\s*있는|쌓였|악성\s*재고|묶인\s*차/g, '유찰 재고 '],
    [/(값|가격|희망가)\s*(을|를|이)?\s*(내려야|내릴|낮춰야|낮출|깎아야|인하|비싼|높은|높게)|비싸게\s*(나온|올린)|비싼\s*차/g, '가격 조정 '],
    [/(살|사려는|사는|찾는)\s*(사람|회원|데)\s*(이|가)?\s*없|수요\s*(가)?\s*(없|부족|약)|회원\s*(이)?\s*(없|모자)/g, '회원 부족 '],
    [/원\s*달러|달러\s*값|달러\s*환율/g, '원/달러 환율'], [/기름\s*값|원유\s*(가격|값)?|오일\s*가격/g, '유가 두바이유'], [/해상\s*운임|컨테이너\s*운임|운송비/g, '운임 SCFI'],
    [/경쟁\s*(사|업체|경매장)|타\s*사(?=[^가-힣]|$)|다른\s*(데|곳|회사)|타\s*옥션|다른\s*옥션/g, '타 경매장'],
    [/해외|외국/g, '수출 국가'], [/어느\s*나라|어디\s*나라|무슨\s*나라/g, '국가 순위'],
    [/돈\s*(을)?\s*얼마\s*(나)?\s*(벌|남)|얼마\s*(나)?\s*벌었|(^|[^가-힣])(수익|이익|마진)(?!률)/g, '$1매출이익'],
    [/(률)(은|는|이|가)?\s*몇\s*(프로|퍼센트|퍼)\S*/g, '$1 '], [/몇\s*프로|몇\s*퍼(센트)?|진도율|진척/g, '달성률'], [/(목표\s*(를|는|은)?\s*)?(채웠|채웠나|넘겼|넘었|못\s*채운|못\s*채웠|못\s*미친)/g, '목표 달성 '], [/물량/g, '출품 대수'],
    [/낙찰율/g, '낙찰률'], [/팔린\s*(대수|차)|판\s*(대수|차)|팔았|팔렸|나갔/g, '낙찰 '], [/들어온\s*(차|대수)|나온\s*(차|대수)|들어왔|냈어|냈나|냈냐/g, '출품 '],
    [/(^|[^a-z])vs\.?(?![a-z])/gi, '$1 비교 ']];
  /* 시간 표현을 표준 꼴(20YY년 · N월 · M/D)로 */
  function normTime(s) {
    var R = rounds(), L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7), done = thisWeekDone(), m;
    var mdOf = function (r) { return r ? (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)) : ''; };
    s = s.replace(/재작년/g, (LY - 2) + '년').replace(/(^|[^\d.\/])['’]?(2[4-9])\s*년/g, '$120$2년').replace(/(^|\s)(2[4-9])\.(1[0-2]|0?[1-9])(?=\s|$)/g, '$120$2년 $3월');
    [['십이월', 12], ['십일월', 11], ['시월', 10], ['구월', 9], ['팔월', 8], ['칠월', 7], ['유월', 6], ['오월', 5], ['사월', 4], ['삼월', 3]].forEach(function (k) { s = s.replace(new RegExp('(^|\\s)' + k[0], 'g'), '$1' + k[1] + '월'); });
    s = s.replace(/(^|\s)(1[0-2]|0?[1-9])([0-3]\d)(?=\s*(회차|경매))/g, function (x, a, mo, d) { return a + (+mo) + '/' + (+d) + ' '; });
    if (!/이번\s*달|당월|\d\s*월|팀|국가|나라|수출|매출|이익|회원|공매|초회|재출품/.test(s) && /출품|낙찰|실적|유찰/.test(s)) s = s.replace(/(?:지난\s*달|저번\s*달|전월)\s*(?:보다|대비|에\s*비해)/, '이번 달 지난달 비교 ');   // 2026-12-27: '지난달보다 낙찰 늘었어'가 지난달 값만 답하던 것
    s = s.replace(/전\s*달(?!하|받|드|해|됐|된|이\s*안)/g, '지난달').replace(/yoy/gi, '전년 대비').replace(/mom|전월\s*비(?!교)/gi, '지난달 이번달 비교');
    s = s.replace(/올\s*한\s*해|연초\s*부터|올해\s*들어(서)?|금년\s*들어(서)?|올\s*들어/g, '올해 ').replace(/(\d{1,2}\s*월|하반기|상반기|분기)\s*들어(서)?/g, '$1 ').replace(/누계/g, '누적').replace(/지금\s*까지|현재\s*까지|여태(까지)?/g, ' ');
    /* 2026-12-14 03시 점검: 같은 분기 · 이번 분기, 분기 질문의 '비교'는 분기 답(전년 같은 기간 대비 포함)으로 */
    try { var cq = Math.ceil(+lastDate().slice(5, 7) / 3); if (cq > 1 && /이번\s*분기/.test(s) && /(?:지난|직전|저번|전)\s*분기/.test(s)) s = s.replace(/이번\s*분기(?:이?랑|와|과|하고|는|은)?/, ' ').replace(/((?:지난|직전|저번|전)\s*분기)\S*/, '$1 비교'); if (cq > 1) s = s.replace(/(^|[^가-힣])(?:지난|직전|저번|전)\s*분기\s*(?:대비|보다|(?:이?랑|와|과|하고)\s*비교|비교)/g, '$1' + (cq - 1) + '분기 ' + cq + '분기 '); s = s.replace(/(^|[^가-힣])(?:지난|직전|저번|전)\s*분기(?!\s*(?:대비|보다|비교|이?랑|와|과))/g, function (x, a) { return a + (cq === 1 ? (LY - 1) + '년 4분기 ' : (cq - 1) + '분기 '); }).replace(/(작년|전년도?|지난해)\s*(같은|동)\s*분기/g, '올해 ' + cq + '분기 ').replace(/(이번|올|금|같은|현재|이)\s*분기/g, cq + '분기 '); } catch (e) {}
    if (/[1-4]\s*분기|상반기|하반기/.test(s)) s = s.replace(/(이?랑|와|과|하고)?\s*비교(해\s*줘|해\s*봐|하면|해|좀)?/g, ' ');
    s = s.replace(/(최근|지난)\s*(한|1)\s*(달|개월)/g, '최근 4주 ');
    s = s.replace(/여름(철)?(에)?/g, '6~8월 ').replace(/연말(에)?/g, '12월 ').replace(/연초(에)?/g, '1월 ');
    if (LY === 2026) s = s.replace(/추석\s*(주간|주|연휴|때)?(\s*(경매|회차))?/g, '9/22 회차 ');
    // 지지난주 · N주 전 · 지난 수요일
    s = s.replace(/지지난\s*주|전전\s*주|저저번\s*주/g, function () { return mdOf(R[R.length - (done ? 3 : 2)]) + ' 회차 '; });
    s = s.replace(/(\d|한|두|세|네)\s*주\s*전/g, function (x, n) { n = { '한': 1, '두': 2, '세': 3, '네': 4 }[n] || +n; return mdOf(R[R.length - (done ? 1 : 0) - n]) + ' 회차 '; });
    var wdUp = !done && !/결과|실적|[았었했됐]|팔린|나온|끝난/.test(s) ? '다음 경매 ' : '최근 경매 ';   // 2026-12-28: 월 · 화의 '수요일 경매'는 다가오는 회차
    s = s.replace(/지난\s*주\s*수요일/g, '지난주 ').replace(/(지난|저번)\s*수요일(\s*(경매|회차))?/g, '최근 경매 ').replace(/이번\s*수요일(\s*(경매|회차))?/g, wdUp).replace(/수요일\s*(경매|회차)/g, wdUp);
    // 2026-12-15 09:41: 작년 같은 주 · 작년 이번 주 · 작년 같은 회차 → 1년 전 가장 가까운 회차
    if ((m = s.match(/(작년|전년|지난해)\s*(같은\s*주|이번\s*주|같은\s*회차|이맘때\s*회차|이맘때\s*경매)/))) { var lt = Date.parse(R[R.length - 1][0]) - 364 * 864e5, bb = null; R.forEach(function (r) { if (r[1] !== LY - 1) return; var dd = Math.abs(Date.parse(r[0]) - lt); if (!bb || dd < bb[0]) bb = [dd, r]; }); if (bb) s = s.replace(m[0], (LY - 1) + '년 ' + mdOf(bb[1]) + ' 회차 '); }
    // 작년 이맘때 · 전년 동월
    if ((m = s.match(/(작년|전년|지난해)\s*(이맘때|같은\s*달|같은\s*기간|동월|동기)(\s*(대비|보다|이랑|랑|하고|와|과))?/))) s = s.replace(m[0], /\d{1,2}\s*월/.test(s.replace(m[0], '')) ? ' 전년 대비 ' : (LY - 1) + '년 ' + LM + '월 ');
    if (/지난\s*달/.test(s) && /이번\s*달|당월/.test(s)) s = s.replace(/지난\s*달/, (LM === 1 ? (LY - 1) + '년 12' : LM - 1) + '월 ').replace(/이번\s*달|당월/, (LM === 1 ? LY + '년 ' : '') + LM + '월 ');
    // N월 첫째 주 · 마지막 주 · N주차 → 그 달 N번째 회차
    var ORD = { '첫째': 1, '첫': 1, '첫번째': 1, '첫 번째': 1, '1번째': 1, '둘째': 2, '두번째': 2, '두 번째': 2, '2번째': 2, '셋째': 3, '세번째': 3, '세 번째': 3, '3번째': 3, '넷째': 4, '네번째': 4, '네 번째': 4, '4번째': 4, '다섯째': 5, '다섯번째': 5, '5번째': 5, '마지막': -1 };
    s = s.replace(/(재작년|작년|지난해|올해|금년)\s*(\d{1,2})\s*월(?=\s*(?:첫|두|세|네|다섯|마지막|[1-5]번째))/g, function (x, w, mo) { return (/올해|금년/.test(w) ? LY : /재작년/.test(w) ? LY - 2 : LY - 1) + '년 ' + mo + '월'; });  // 2026-12-15: 작년 12월 마지막 경매처럼 상대 연도 + 월
    s = s.replace(/(20\d\d년\s*)?(\d{1,2})\s*월\s*(첫\s?번째|두\s?번째|세\s?번째|네\s?번째|다섯번째|[1-5]번째|첫째|둘째|셋째|넷째|다섯째|마지막|첫)\s*(주차|주|경매|회차)/g, function (x, yy, mo, k) {
      var y = yy ? +yy.slice(0, 4) : LY, rs = R.filter(function (r) { return r[1] === y && r[2] === +mo; }), n = ORD[k.replace(/\s/g, '')] || ORD[k], r = n < 0 ? rs[rs.length - 1] : rs[n - 1];
      return r ? (yy || '') + mdOf(r) + ' 회차 ' : x; });
    if (/출품|낙찰/.test(s) && !/주보|주간|매출|이익|결론|총평|목표|달성|보관|신규|재출품|회원|수출|내수/.test(s)) s = s.replace(/(20\d\d년\s*)?(\d{1,2})\s*월\s*([1-5])\s*주차/g, function (x, yy, mo, k) { var y = yy ? +yy.slice(0, 4) : LY, rs = R.filter(function (r) { return r[1] === y && r[2] === +mo; }), r = rs[+k - 1]; return r ? (yy || '') + mdOf(r) + ' 회차 ' : x; });
    // 2026-12-15 07:41: 올해 · 작년 · N년 첫 · 마지막 경매(회차) → 그 해 첫 · 마지막 회차
    s = s.replace(/(올해|금년|작년|지난해|전년|재작년|20\d\d\s*년)\s*(?:의\s*)?(첫\s*번째|첫|마지막)\s*(경매|회차)/g, function (x, yy, k) {
      var y = /올해|금년/.test(yy) ? LY : /재작년/.test(yy) ? LY - 2 : /작년|지난해|전년/.test(yy) ? LY - 1 : +yy.replace(/\D/g, ''), rs = R.filter(function (r) { return r[1] === y; }), r = /마지막/.test(k) ? rs[rs.length - 1] : rs[0];
      return r ? y + '년 ' + mdOf(r) + ' 회차 ' : x; });
    // 월 없는 "N일 경매" → 가장 가까운 그 날짜 회차
    s = s.replace(/(\d{1,2}\s*월\s*|\d\s*[\/.]\s*)?(\d{1,2})\s*일\s*(경매|회차)/g, function (x, pre0, d) { if (pre0) return x; for (var i = R.length - 1; i >= Math.max(0, R.length - 30); i--) if (+R[i][0].slice(8, 10) === +d) return mdOf(R[i]) + ' 회차'; return x; });
    return s;
  }
  function norm(q) {
    var s = norm2(String(q).replace(/\s+/g, ' ').trim());
    if (s.length >= 7 && s.indexOf(' ') < 0) s = s.replace(/(\d{1,2}월|\d{1,2}일|20\d\d년|\d주차|\d+회차)/g, ' $1 ').replace(SEGRE, ' $1 ').replace(/\s+/g, ' ').trim();   // 붙여 쓴 질문 띄우기
    ALIAS.forEach(function (a) { s = s.replace(a[0], a[1]); });
    s = normTime(s);
    var LY = +lastDate().slice(0, 4);
    s = s.replace(/__NY__/g, (LY + 1) + '년').replace(/__NY2__/g, (LY + 2) + '년');
    if (/(^|[^가-힣])영업\s*팀/.test(s) && !/출품\s*영업|법인\s*영업/.test(s)) s = s.replace(/영업\s*팀/, '출품영업 법인영업 ');   // 영업팀 = 두 팀을 나란히
    try { s = fixTypos(s); } catch (e) {}
    return s.replace(/\s+/g, ' ').trim();
  }

  /* 기간 묶음: 분기 · 반기 · 최근 N개 회차 · N~M월 */
  function span(q, o) {
    var Y = o.year || +lastDate().slice(0, 4), m, R = rounds();
    if ((m = q.match(/([1-4])\s*분기|([1-4])\s*[qQ](?![a-z])|[qQ]\s*([1-4])/))) { var k = +(m[1] || m[2] || m[3]); return { y: Y, a: k * 3 - 2, b: k * 3, t: Y + '년 ' + k + '분기(' + (k * 3 - 2) + '~' + (k * 3) + '월)' }; }
    if (/상반기/.test(q)) return { y: Y, a: 1, b: 6, t: Y + '년 상반기(1~6월)' };
    if (/하반기/.test(q)) return { y: Y, a: 7, b: 12, t: Y + '년 하반기(7~12월)' };
    if ((m = q.match(/(\d{1,2})\s*월?\s*(?:~|부터|에서|-)\s*(\d{1,2})\s*월/)) && +m[1] >= 1 && +m[2] <= 12 && +m[1] < +m[2]) return { y: Y, a: +m[1], b: +m[2], t: Y + '년 ' + m[1] + '~' + m[2] + '월' };
    if ((m = q.match(/(?:최근|지난)\s*(\d{1,2})\s*(?:개\s*)?(주|회차|회|번)/)) && +m[1] >= 2) { var n = Math.min(+m[1], 26), rs = R.slice(-n); return { rs: rs, t: '최근 ' + n + '개 회차(' + md(rs[0][0]) + '~' + md(rs[rs.length - 1][0]) + ')' }; }
    if ((m = q.match(/(?:최근|지난)\s*(한|두|세|석|\d)\s*달|(?:최근|지난)\s*(\d)\s*개월/))) { var nn = { '한': 1, '두': 2, '세': 3, '석': 3 }[m[1]] || +(m[1] || m[2]), L = lastDate(), lm = +L.slice(5, 7), ly = +L.slice(0, 4); if (nn >= 2 && lm - nn + 1 >= 1) return { y: ly, a: lm - nn + 1, b: lm, t: ly + '년 ' + (lm - nn + 1) + '~' + lm + '월' }; }
    return null;
  }
  function spanRows(sp) { return sp.rs || rounds().filter(function (r) { return r[1] === sp.y && r[2] >= sp.a && r[2] <= sp.b; }); }
  function inSpan(sp, d) { if (sp.rs) return sp.rs.some(function (r) { return r[0] === d; }); var y = +d.slice(0, 4), mo = +d.slice(5, 7); return y === sp.y && mo >= sp.a && mo <= sp.b; }

  /* 질문의 기간 → 팀 분류 행 고르기. 반환 {rs, t} */
  function scope(o, q, dflt) {
    var all = teams(), L = all[all.length - 1][0], r = findRound(o), sp = span(q, o);
    if (r) return { rs: all.filter(function (x) { return x[0] === r[0]; }), t: md(r[0]) + ' 회차', r: r };
    if (sp) return { rs: all.filter(function (x) { return inSpan(sp, x[0]); }), t: sp.t };
    if (o.month) { var y = o.year || +L.slice(0, 4); return { rs: all.filter(function (x) { return +x[0].slice(0, 4) === y && x[1] === o.month; }), t: y + '년 ' + o.month + '월' }; }
    if (o.year) return { rs: all.filter(function (x) { return +x[0].slice(0, 4) === o.year; }), t: o.year + '년' };
    if (dflt === 'month') { var m0 = +L.slice(5, 7), y0 = +L.slice(0, 4); return { rs: all.filter(function (x) { return +x[0].slice(0, 4) === y0 && x[1] === m0; }), t: y0 + '년 ' + m0 + '월 누적' }; }
    return { rs: all.filter(function (x) { return x[0] === L; }), t: md(L) + ' 회차' };
  }
  function teamsHit(q) { var out = []; for (var i = 0; i < TEAMS.length - 1; i++) if (TEAMS[i][1].test(q)) out.push(TEAMS[i]); if (out.length > 1 && out.some(function (t) { return t[0] === '법인영업'; })) out = out.filter(function (t) { return t[0] !== '제휴(법인영업 소속 분류)'; }); return out; }
  function agg(rs, T) { var n = 0, w = 0; rs.forEach(function (x) { if (T[2].indexOf(x[2]) >= 0) { n += x[3]; w += x[4]; } }); return { n: n, w: w, p: n ? w / n * 100 : 0 }; }
  var MAIN5 = function () { return TEAMS.filter(function (t) { return !/기타|제휴/.test(t[0]); }); };
  var HI = /제일|가장|젤|최고|최대|최다|1\s*등|1\s*위|탑|top|많은|많이|많았|높은|높았|큰|컸|상위|순위|순서|랭킹|잘\s*(한|했|나가|팔)|좋은|좋았/i, LO = /적은|적게|적었|낮은|낮았|꼴찌|꼴등|최하|최저|최소|못\s*한|못\s*했|부진|안\s*좋|저조|나쁜|나빴/;
  function metricOf(q) { return /낙찰\s*률|성사율|낙찰\s*비율/.test(q) ? 2 : /낙찰/.test(q) ? 1 : /출품/.test(q) ? 0 : 2; }

  /* 팀 순위 */
  function ansTeamRank(q, o) {
    var sc = scope(o, q), mi = metricOf(q), lo = LO.test(q) && !/많|높|최고|1\s*등/.test(q), MN = ['출품', '낙찰', '낙찰률'];
    if (!sc.rs.length) return '<p>' + esc(sc.t) + ' 팀별 자료가 없습니다. 팀별 자료는 2026년 1월 회차부터 있습니다.</p>';
    var L = MAIN5().map(function (T) { var a = agg(sc.rs, T); return [T[0], a.n, a.w, a.p]; }).filter(function (r) { return r[1] > 0; });
    L.sort(function (a, b) { return b[mi + 1] - a[mi + 1]; });
    var tn = L.reduce(function (s, r) { return s + r[1]; }, 0), fmt = function (r) { return mi === 2 ? p1(r[3]) : n0(r[mi + 1]) + '대'; };
    var top = lo ? L.slice().reverse() : L;
    var h = kp(sc.t + ' 팀별 ' + MN[mi] + (lo ? ' 낮은 순' : ' 순위'), top.slice(0, 3).map(function (r, i) { return [(lo ? (i === 0 ? '최하위 ' : '아래에서 ' + (i + 1) + '번째 ') : (i + 1) + '위 ') + r[0], fmt(r), mi === 0 ? '전체의 ' + p1(r[1] / tn * 100) : '', mi === 2 ? '출품 ' + n0(r[1]) + ' · 낙찰 ' + n0(r[2]) + '대' : mi === 1 ? '낙찰률 ' + p1(r[3]) : '낙찰 ' + n0(r[2]) + '대', 'nt']; }), '5개 팀 기준(기타 분류 제외)');
    h += table(['순위(위)', '팀', '출품(대)', '낙찰(대)', '낙찰률(%)'], L.map(function (r, i) { return [i + 1, r[0], r[1], r[2], r[3]]; }), [0, 0, 0, 0, 'p']);
    return h + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계라 공식 낙찰과 조금 다를 수 있음)');
  }
  /* 여러 팀 비교 */
  function ansTeamCmp(Ts, q, o) {
    var sc = scope(o, q, 'month');
    if (!sc.rs.length) return '<p>' + esc(sc.t) + ' 팀별 자료가 없습니다. 팀별 자료는 2026년 1월 회차부터 있습니다.</p>';
    var tn = sc.rs.reduce(function (s, x) { return s + x[3]; }, 0), L = Ts.map(function (T) { var a = agg(sc.rs, T); return [T[0], a.n, a.w, a.p, tn ? a.n / tn * 100 : 0]; });
    var h = kp(L.map(function (r) { return r[0]; }).join(' · ') + ' 비교 · ' + sc.t, L.map(function (r) { return [r[0], n0(r[1]) + ' / ' + n0(r[2]) + '대', '낙찰률 ' + p1(r[3]), '출품 / 낙찰 · 전체 출품의 ' + p1(r[4]), 'nt']; }));
    h += table(['팀', '출품(대)', '낙찰(대)', '낙찰률(%)', '출품 비중(%)'], L, [0, 0, 0, 'p', 'p']);
    if (L.length === 2) h += '<p class="cbkc">' + esc(L[0][0]) + ' − ' + esc(L[1][0]) + ' = 출품 ' + diffTxt(L[0][1], L[1][1], '대') + ' · 낙찰 ' + diffTxt(L[0][2], L[1][2], '대') + ' · 낙찰률 ' + dP(L[0][3], L[1][3]) + '</p>';
    return h + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)');
  }
  /* 두 기간 비교(팀 또는 전사). A = 기준(앞선 기간), B = 비교 대상(나중 기간) */
  function monthsIn(q) { var out = [], re = /(\d{1,2})\s*월(?!\s*\d{1,2}\s*일)/g, m; while ((m = re.exec(q))) { var v = +m[1]; if (v >= 1 && v <= 12 && out.indexOf(v) < 0) out.push(v); } return out; }
  var PCQ = '';   // 2026-12-13: 월 비교 질문에 '회차당'이 있으면 회차당 평균을 큰 숫자로
  function ansPeriodCmp(T, A, B) {   // A,B = {t, f(date,row)} 필터
    var perQ = /회차\s*당|평균/.test(PCQ); PCQ = '';
    function one(P) { if (T) { var tr = teams().filter(function (x) { return P.f(x[0]); }), a = agg(tr, T); a.c = tr.map(function (x) { return x[0]; }).filter(function (v, i, z) { return z.indexOf(v) === i; }).length; return a; } var s = sum(rounds().filter(function (r) { return P.f(r[0]); })); return { n: s.n, w: s.w, p: s.p, c: s.c }; }
    var a = one(A), b = one(B); if (!a.n || !b.n) return null;
    var nm = T ? T[0] : '전사';
    if (perQ && a.c && b.c) {
      var an = Math.round(a.n / a.c), bn = Math.round(b.n / b.c), aw = Math.round(a.w / a.c), bw = Math.round(b.w / b.c);
      return kp(nm + ' · ' + (B.y || '') + B.t + ' 회차당 평균(' + A.t + ' 대비)', [['회차당 출품', n0(bn) + '대', diffTxt(bn, an, '대'), A.t + ' ' + n0(an) + '대'], ['회차당 낙찰', n0(bw) + '대', diffTxt(bw, aw, '대'), A.t + ' ' + n0(aw) + '대'], ['낙찰률', p1(b.p), dP(b.p, a.p), A.t + ' ' + p1(a.p)]], A.t + ' ' + a.c + '개 · ' + B.t + ' ' + b.c + '개 회차') +
        table(['기간', '회차(개)', '출품(대)', '낙찰(대)', '회차당 출품(대)', '회차당 낙찰(대)', '낙찰률(%)'], [[A.t, a.c, a.n, a.w, an, aw, a.p], [B.t, b.c, b.n, b.w, bn, bw, b.p]], [0, 0, 0, 0, 0, 0, 'p']) + src(T ? '일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)' : '출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
    }
    var h = kp(nm + ' · ' + (B.y || '') + B.t + '(' + A.t + ' 대비)', [['출품', n0(b.n) + '대', diffTxt(b.n, a.n, '대'), A.t + ' ' + n0(a.n) + '대'], ['낙찰', n0(b.w) + '대', diffTxt(b.w, a.w, '대'), A.t + ' ' + n0(a.w) + '대'], ['낙찰률', p1(b.p), dP(b.p, a.p), A.t + ' ' + p1(a.p)]],
      (a.c && b.c && a.c !== b.c ? '회차 수가 다름(' + A.t + ' ' + a.c + '개 · ' + B.t + ' ' + b.c + '개 회차) · 회차당 출품 ' + n0(Math.round(a.n / a.c)) + ' → ' + n0(Math.round(b.n / b.c)) + '대, 낙찰 ' + n0(Math.round(a.w / a.c)) + ' → ' + n0(Math.round(b.w / b.c)) + '대' : ''));
    h += table(['기간', '출품(대)', '낙찰(대)', '낙찰률(%)'], [[A.t, a.n, a.w, a.p], [B.t, b.n, b.w, b.p]], [0, 0, 0, 'p']);
    return h + src(T ? '일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)' : '출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  /* 팀 월별 추이 */
  function ansTeamTrend(T, o) {
    var y = o.year || +lastDate().slice(0, 4), by = {}; teams().forEach(function (x) { if (+x[0].slice(0, 4) !== y || T[2].indexOf(x[2]) < 0) return; var a = by[x[1]] || (by[x[1]] = [0, 0, {}]); a[0] += x[3]; a[1] += x[4]; a[2][x[0]] = 1; });
    var ks = Object.keys(by).map(Number).sort(function (a, b) { return a - b; }); if (!ks.length) return '<p>' + esc(T[0]) + ' ' + y + '년 자료가 없습니다. 팀별 자료는 2026년 1월 회차부터 있습니다.</p>';
    var tn = 0, tw = 0; ks.forEach(function (k) { tn += by[k][0]; tw += by[k][1]; });
    return kp(T[0] + ' · ' + y + '년 월별', [['출품', n0(tn) + '대'], ['낙찰', n0(tw) + '대'], ['낙찰률', p1(tn ? tw / tn * 100 : 0)]]) +
      table(['월', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], ks.map(function (k) { return [k + '월', Object.keys(by[k][2]).length, by[k][0], by[k][1], by[k][0] ? by[k][1] / by[k][0] * 100 : 0]; }), [0, 0, 0, 0, 'p'], [1]) + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)');
  }

  /* 팀 성적표(일보 = 다음 회차 예상, 주보 = 최근 회차 실적, 월보 = 마감월): 화면의 "팀 · 출품대수 …" 표를 읽는다 */
  function board(name) {
    var d = KB.docs.filter(function (x) { return x.name === name; })[0]; if (!d) return null;
    if (d.BD) return d.BD;
    var L = d.text.split('\n').map(function (l) { return l.trim(); }), i = -1;
    for (var k = 0; k < L.length; k++) if (/^팀 · 출품대수/.test(L[k])) { i = k; break; }
    if (i < 0) return null;
    var hd = L[i]; if (!/·\s*$/.test(hd) || cells(hd).length < 6) hd += ' ' + (L[i + 1] || '');
    var H = cells(hd), col = function (re) { for (var c = 0; c < H.length; c++) if (re.test(H[c])) return c; return -1; };
    var cN = col(/^출품대수/), cW = col(/^낙찰대수/), cR = col(/^낙찰률/), cNew = col(/^신규 출품/), cP = col(/^매출이익(?!만원)/), cA = col(/^달성률/), c1 = col(/1대당|^매출이익만원/), cY = col(/미달 원인/);
    var pr = function (s) { var m = (s || '').replace(/,/g, '').match(/^([\d.]+)\s*\/\s*([\d.]+|–|-)/); return m ? [+m[1], isNaN(+m[2]) ? null : +m[2]] : null; };
    var rows = [], per1 = {};
    for (var t = 0; t < i; t++) { var m1 = L[t].match(/^(.+?)[\d.]+%(?:출품 [\d,]+대|매출이익 [\d.]+억원)/); /* 2026-12-17: 주보 칸 = 매출이익 비중 + 매출이익 · 1대당 · 출품 순 */ if (m1) { var m2 = ((L[t] + ' ' + (L[t + 1] || '')).match(/낙찰 1대당 ([\d.]+)만원/)); if (m2) per1[m1[1]] = +m2[1]; } }
    for (var j = i + 1; j < L.length && j < i + 14; j++) {
      var c = L[j].split(' · ').map(function (x) { return x.trim().replace(/\s*·$/, ''); }); if (c.length < 5) { if (rows.length) break; continue; }   // 2026-12-27: 줄 끝 '·'이 달성률 · 미달 원인 뒤에 남던 것
      var nm = c[0], n = pr(c[cN]), w = pr(c[cW]); if (!n) { if (rows.length) break; continue; }
      rows.push({ nm: nm, n: n, w: w, r: c[cR], nw: cNew >= 0 ? (c[cNew] || '').replace(/(\d%)(신규)/, '$1 · $2') : '', p: cP >= 0 ? pr(c[cP]) : null, a: cA >= 0 ? c[cA] : '', one: c1 >= 0 && /^[\d.]+$/.test(c[c1] || '') ? +c[c1] : per1[nm], why: cY >= 0 ? (c[cY] || '').replace(/(억원)(?=[가-힣])/g, '$1 · ') : '' });
      if (/^합계/.test(nm)) break;
    }
    var ttl = (L[3] || '').replace(/\s*\(.*$/, ''), fc = name === '일간보고', r9 = fc && repAuc();
    return (d.BD = { rows: rows, t: fc ? ttl.replace(/\s*경매일\s*$/, '') : ttl, fc: fc, res: !!(r9 && r9.res)/* 2026-12-30: 경매일 저녁 판이면 출품 · 낙찰은 실적, 매출이익만 예상 */, name: name, unit: name === '월간보고' ? '월 목표' : '주 목표', head: L[1] || '' });
  }
  /* 2026-12-27: 미달 원인 두 가지(출품 · 낙찰률)의 합이 목표와의 차이보다 작게 보이던 것 → 나머지(낙찰 1대당 매출이익 차이 등)를 함께 적음 */
  function whyTxt(r) {
    if (!r.why || !r.p || r.p[1] == null) return r.why; var s = 0, k = 0; r.why.replace(/([−+\-▼▲]?)\s*([\d.]+)억원/g, function (z, g, v) { s += (g === '+' || g === '▲' ? 1 : -1) * +v; k++; });
    var d = Math.round((r.p[0] - r.p[1] - s) * 100) / 100; return k && Math.abs(d) >= 0.02 ? r.why + ' · 낙찰 1대당 매출이익 차이 등 ' + (d < 0 ? '−' : '+') + Math.abs(d).toFixed(2) + '억원' : r.why;
  }
  /* 전사 매출이익(보고서 첫 묶음). 팀 합계에서 에누리 · 성능점검 원가 등을 뺀 값이라 팀 합계와 다름 */
  function boardFin(B) {
    var L = linesOf(B.name), m = null; for (var i = 3; i < 13 && !m; i++) m = (L[i] || '').match(/^매출이익(?: 예상)?\s*\((재무 확정|재무 추정|재무|전사 매출이익)\)[^\d]*(?:범위 [\d.~]+억원)?\s*([\d.]+) \/ ([\d.]+)억원\s*([\d.]+%)/);
    return m ? ['전사 매출이익' + (B.fc ? ' 예상' : m[1] === '재무 추정' ? '(재무 추정)' : '(재무 확정)'), m[2] + '억원', '달성률 ' + m[4], '목표 ' + m[3] + '억원 · 팀 합계에서 에누리 등을 뺀 값', parseFloat(m[4]) >= 100 ? 'up' : 'dn'] : null;
  }
  /* 2026-12-28 21:41 점검: 팀 하나의 신규 출품 · 재출품 대수(일간보고 팀별 성적표) */
  function teamRe(q) {
    var T = teamsHit(q); if (T.length !== 1) return null; var B = board('일간보고'), r = B && bRow(B, T[0]), m = r && String(r.nw || '').match(/신규\s*([\d,]+)대/); if (!m || !r.n) return null;
    var n = +String([].concat(r.n)[0]).replace(/,/g, ''), a = +m[1].replace(/,/g, ''), c = n - a; if (!(n > 0) || c < 0) return null;
    return kp(T[0][0] + ' 출품 구성 · ' + B.t, [['재출품', n0(c) + '대', '', '출품 ' + n0(n) + '대의 ' + p1(c / n * 100), 'nt'], ['신규 출품', n0(a) + '대', '', '출품 ' + n0(n) + '대의 ' + p1(a / n * 100), 'nt']]) + src('일간보고 팀별 성적표 · 초회 · 재출품 탭');
  }
  function bRow(B, T) { return B.rows.filter(function (r) { return r.nm === T[0]; })[0]; }
  function pct(a, b) { return b ? p1(a / b * 100) : '-'; }
  function whichBoard(q, o) {
    if (o && o.md) {   // 2026-12-17: 날짜를 집어 물으면 그 회차 보드만(12/9 팀별 매출이익이 12/16 주보로 가던 것)
      var rr = findRound(o); if (!rr) return null; var k0 = (+rr[0].slice(5, 7)) + '/' + (+rr[0].slice(8, 10)), re0 = new RegExp('(^|[^\\d])' + k0.replace('/', '\\/') + '([^\\d]|$)');
      var bs = ['주간보고', '일간보고'].map(board).filter(function (b) { return b && re0.test(b.t); }); return bs[0] || null;
    }
    if (/예상|다음\s*(경매|회차)|확정|원인|왜|이유/.test(q) || o.latest === 'up') return board('일간보고');
    var M = board('월간보고'); if (M && (/월보|월간|마감/.test(q) || (o.month && new RegExp('(^|[^\\d])' + o.month + '월 마감').test(M.t)))) return M;
    return board('주간보고') || board('일간보고');
  }
  function ansBoardTeam(T, B, q) {
    var r = bRow(B, T); if (!r) return null;
    var f = B.fc ? '예상 ' : '', c = [['출품', n0(r.n[0]) + '대', r.n[1] ? '달성률 ' + pct(r.n[0], r.n[1]) : '', r.n[1] ? B.unit + ' ' + n0(r.n[1]) + '대' : '', r.n[1] && r.n[0] >= r.n[1] ? 'up' : 'dn'],
      [(B.res ? '' : f) + '낙찰', n0(r.w[0]) + '대', r.w[1] ? '달성률 ' + pct(r.w[0], r.w[1]) : '', (r.w[1] ? B.unit + ' ' + n0(r.w[1]) + '대 · ' : '') + '낙찰률 ' + r.r, r.w[1] && r.w[0] >= r.w[1] ? 'up' : 'dn']];
    if (r.p) c.push([f + '매출이익', r.p[0].toFixed(2) + '억원', r.a ? '달성률 ' + r.a : '', r.p[1] != null ? B.unit + ' ' + r.p[1].toFixed(2) + '억원' : '', parseFloat(r.a) >= 100 ? 'up' : 'dn']);
    if (r.one != null) c.push(['낙찰 1대당 매출이익', r.one.toFixed(1) + '만원', '', '', 'nt']);
    var cap = (r.nw ? '신규 출품 비중 ' + r.nw : '') + (r.why ? (r.nw ? ' · ' : '') + '미달 원인: ' + whyTxt(r) : (/원인|왜|이유/.test(q) && parseFloat(r.a) >= 100 ? ' · 매출이익 목표를 달성해 미달 원인이 없습니다' : ''));
    return kp(T[0] + ' · ' + B.t + (B.fc && !B.res ? ' 예상' : ' 실적'), c, cap) + src(B.name + ' 팀별 성적표' + (B.res ? '(매출이익은 재무 추정 전 예상, 달성률 = ' : B.fc ? '(경매 전 예상, 달성률 = ' + B.unit + ' 대비)' : '(달성률 = ' + B.unit + ' 대비)'));
  }
  function ansBoardAll(B, q) {
    var rows = B.rows.filter(function (r) { return !/^합계/.test(r.nm); }), tot = B.rows.filter(function (r) { return /^합계/.test(r.nm); })[0];
    var one = /1\s*대당|대당/.test(q), want = /못|미달|부진|안\s*좋|낮은|꼴찌/.test(q) ? 'lo' : /달성한|달성\s*팀|채운|넘긴|잘\s*한|높은|1\s*등|제일/.test(q) ? 'hi' : '';
    var key = one ? function (r) { return r.one == null ? -1 : r.one; } : function (r) { return parseFloat(r.a) || 0; };
    var S = rows.slice().sort(function (a, b) { return key(b) - key(a); }); if (want === 'lo') S.reverse();
    var ok = rows.filter(function (r) { return parseFloat(r.a) >= 100; }), ng = rows.filter(function (r) { return r.a && parseFloat(r.a) < 100; });
    var f = B.fc ? '예상 ' : '';
    var h = one ? kp(B.t + ' 팀별 낙찰 1대당 매출이익' + (B.fc ? '(예상)' : ''), S.slice(0, 3).map(function (r, i) { return [(want === 'lo' ? '낮은 순 ' : '') + (i + 1) + '위 ' + r.nm, r.one != null ? r.one.toFixed(1) + '만원' : '-', '', '낙찰 ' + n0(r.w[0]) + '대', 'nt']; })) :
      kp(B.t + ' 팀별 ' + f + '매출이익 달성률(' + B.unit + ' 대비)', [['목표 달성', ok.length + '개 팀', '', ok.map(function (r) { return r.nm + ' ' + r.a; }).join(' · ') || '없음', 'up'], ['목표 미달', ng.length + '개 팀', '', ng.map(function (r) { return r.nm + ' ' + r.a; }).join(' · ') || '없음', 'dn']].concat(tot && tot.p ? [['팀 합계 ' + f + '매출이익', tot.p[0].toFixed(2) + '억원', tot.a ? '달성률 ' + tot.a : '', tot.p[1] != null ? '목표 ' + tot.p[1].toFixed(2) + '억원' : '', parseFloat(tot.a) >= 100 ? 'up' : 'dn']] : []).concat([boardFin(B)].filter(Boolean)));
    var fr = function (v) { return v ? n0(v[0]) + ' / ' + (v[1] == null ? '-' : n0(v[1])) : '-'; }, fp = function (v) { return v ? v[0].toFixed(2) + ' / ' + (v[1] == null ? '-' : v[1].toFixed(2)) : '-'; };
    h += table(['팀', '출품 / 목표(대)', (B.res ? '' : f) + '낙찰 / 목표(대)', '낙찰률(%)', f + '매출이익 / 목표(억원)', '달성률(%)', '낙찰 1대당(만원)'], S.concat(tot ? [tot] : []).map(function (r) { return [r.nm, fr(r.n), fr(r.w), r.r, fp(r.p), r.a || '-', r.one != null ? r.one.toFixed(1) : '-']; }), null, [3]);
    return h + src(B.name + ' 팀별 성적표(달성률 = 매출이익 ' + B.unit + ' 대비)');
  }
  /* 2026-12-23 08:41 점검: '다음 · 오늘 경매 팀별 출품 · 예상'이 전사 숫자만 나오던 것 → 일간보고 팀별 예상 표(경매 전 판일 때만) */
  function ansNextTeams(q) {
    var d = KB.docs.filter(function (x) { return x.name === '일간보고'; })[0], B = board('일간보고'); if (!d || !B || !/예상 낙찰대수/.test(d.text)) return null;
    var win = /낙찰/.test(q) && !/출품/.test(q), k = win ? 'w' : 'n', rows = B.rows.filter(function (r) { return !/^합계/.test(r.nm); }).sort(function (a, b) { return b[k][0] - a[k][0]; }), tot = B.rows.filter(function (r) { return /^합계/.test(r.nm); })[0]; if (rows.length < 3) return null;
    var fr = function (v) { return v ? n0(v[0]) + ' / ' + (v[1] == null ? '-' : n0(v[1])) : '-'; }, fp = function (v) { return v ? v[0].toFixed(2) + ' / ' + (v[1] == null ? '-' : v[1].toFixed(2)) : '-'; };
    return kp(B.t + ' 팀별 ' + (win ? '예상 낙찰' : '출품') + ' 순위(경매 전)', rows.slice(0, 3).map(function (r, i) { return [(i + 1) + '위 ' + r.nm, n0(r[k][0]) + '대', r[k][1] ? '주 목표의 ' + pct(r[k][0], r[k][1]) : '', win ? '출품 ' + n0(r.n[0]) + '대' : '예상 낙찰 ' + n0(r.w[0]) + '대', r[k][1] && r[k][0] >= r[k][1] ? 'up' : 'dn']; })) +
      table(['팀', '출품 / 목표(대)', '예상 낙찰 / 목표(대)', '예상 낙찰률(%)', '예상 매출이익 / 목표(억원)'], rows.concat(tot ? [tot] : []).map(function (r) { return [r.nm, fr(r.n), fr(r.w), r.r, fp(r.p)]; }), null, [3]) + src('일간보고 팀별 성적표(경매 전 예상)');
  }
  var LEAD = { '출품영업': '최현우 팀장', 'FC': '조창규 본부장', '법인영업': '김지훈 팀장', '플랫폼매입': '조성익 팀장', '코오롱인증중고차(시너지)': '조창규 본부장(겸직)' };
  var NOORG = [[/경매\s*운영\s*사업부|경매\s*영업\s*사업부|사업부/, '사업부'], [/경매\s*운영(?!\s*사업)/, '경매운영팀'], [/회원\s*운영/, '회원운영팀'], [/소매\s*판매|소매\s*팀/, '소매판매팀'], [/경매\s*지원/, '경매지원팀']];
  var NODATA = [[/(팀|부서|회사|직원|팀별)\s*인원|인원\s*(수|몇)|직원\s*수|임직원|퇴사|채용/, '인원 · 인사 자료', /응찰|입찰|공매|회원|참여/], [/인센티브|성과급|연봉|급여|월급|보너스/, '인센티브 · 급여 자료'], [/날씨|주가|주식(?!\s*회사)|코스피|비트코인|맛집|점심|나스닥/, '그 내용'], [/수수료율|수수료\s*(체계|요율)/, '수수료율 · 수수료 기준'], [/직원\s*(이|은|수)?\s*몇\s*명|몇\s*명\s*(이야|일해|근무)/, '인원 · 인사 자료', /응찰|입찰|공매|회원|참여|바이어|수출/], [/연락처|전화\s*번호|핸드폰|휴대폰|이메일|사업자\s*번호|대표자/, '연락처 · 차대번호 같은 개인정보'], [/^(?!.*(유찰|재고|매칭)).*(평균\s*낙찰가|낙찰\s*단가|시세\s*(얼마|알려))/, '차종별 평균 낙찰가 · 시세'], [/엠파크(?!\s*(?:지점|오토|모터스|점))|aj\s*셀카|오토허브\s*셀카/i, '그 경매장 자료(국내 경매장 시장은 한국자동차경매협회 회원사 9개 기준)'], [/유로|위안|wti|브렌트/i, '그 지표(국제 동향에는 원/달러 · 원/루블 · 원/100엔 · 기준금리 · 국고채 3년 · 두바이유 · SCFI · 수출금액지수가 있습니다)']];

  /* 전사: 회차 · 월 가운데 최고 · 최저 · 평균 */
  function ansExtreme(q, o) {
    var mi = metricOf(q), lo = LO.test(q) && !/많|높|최고/.test(q), R = rounds(), sp = span(q, o), y = o.year || +lastDate().slice(0, 4);
    var rs = sp ? spanRows(sp) : R.filter(function (r) { return r[1] === y && (!o.month || r[2] === o.month); }), ttl = sp ? sp.t : y + '년' + (o.month ? ' ' + o.month + '월' : ''); if (!rs.length) return null;
    var MN = ['출품', '낙찰', '낙찰률'], byMonth = /달|월/.test(q.replace(/\d{1,2}\s*월|이번\s*달|지난\s*달/g, '')) && !/회차|경매|주(?!차)/.test(q);
    var items;
    if (byMonth) { var by = {}; rs.forEach(function (r) { var k = r[1] + '-' + r[2]; (by[k] || (by[k] = [])).push(r); }); items = Object.keys(by).map(function (k) { var s = sum(by[k]); return [k.split('-')[1] + '월(' + s.c + '개 회차)', s.n, s.w, s.p]; }); }
    else items = rs.map(function (r) { return [md(r[0]) + (sp && sp.rs ? '' : ''), r[3], r[4], r[5]]; });
    if (/평균|회차당/.test(q) && !HI.test(q.replace(/평균/, '')) && !LO.test(q)) { var s2 = sum(rs); return kp(ttl + ' 회차당 평균 · ' + s2.c + '개 회차', [['회차당 출품', n0(Math.round(s2.n / s2.c)) + '대', '', '합계 ' + n0(s2.n) + '대'], ['회차당 낙찰', n0(Math.round(s2.w / s2.c)) + '대', '', '합계 ' + n0(s2.w) + '대'], ['낙찰률', p1(s2.p)]]) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)'); }
    var S = items.slice().sort(function (a, b) { return lo ? a[mi + 1] - b[mi + 1] : b[mi + 1] - a[mi + 1]; }), fmt = function (r) { return mi === 2 ? p1(r[3]) : n0(r[mi + 1]) + '대'; };
    return kp(ttl + ' ' + MN[mi] + (lo ? ' 낮은 ' : ' 높은 ') + (byMonth ? '달' : '회차') + ' 순', S.slice(0, 3).map(function (r, i) { return [(i + 1) + '위 ' + r[0], fmt(r), '', '출품 ' + n0(r[1]) + ' · 낙찰 ' + n0(r[2]) + '대 · ' + p1(r[3]), 'nt']; }), (byMonth ? items.length + '개 달' : items.length + '개 회차') + ' 가운데') +
      table([byMonth ? '월' : '경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], S.slice(0, 10), [0, 0, 0, 'p']) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  /* 2026-12-14 17시 점검: 올해 N분기 · 작년 같은 분기(또는 작년 N분기) 비교 */
  function ansQQ(q) {
    if (!/비교|대비|차이/.test(q)) return null;
    var m = q.match(/(?:(올해|금년|20\d\d\s*년)\s*)?([1-4])\s*분기.*?(작년|전년|지난\s*해|20\d\d\s*년)\s*(?:같은\s*분기|동\s*분기|([1-4])\s*분기)?/); if (!m) return null;
    var ly = +lastDate().slice(0, 4), y1 = m[1] && /20/.test(m[1]) ? +m[1].replace(/\D/g, '') : ly, y2 = /20/.test(m[3]) ? +m[3].replace(/\D/g, '') : y1 - 1, k1 = +m[2], k2 = m[4] ? +m[4] : k1;
    if (y1 === y2 && k1 === k2) return null;
    var B0 = { y: y1, a: k1 * 3 - 2, b: k1 * 3, t: y1 + '년 ' + k1 + '분기' }, A0 = { y: y2, a: k2 * 3 - 2, b: k2 * 3, t: y2 + '년 ' + k2 + '분기' }, A = sum(spanRows(A0)), B = sum(spanRows(B0));
    if (!A.c || !B.c) return null;
    return kp(B0.t + ' · ' + A0.t + ' 대비', [['출품', n0(B.n) + '대', diffTxt(B.n, A.n, '대'), A0.t + ' ' + n0(A.n) + '대'], ['낙찰', n0(B.w) + '대', diffTxt(B.w, A.w, '대'), A0.t + ' ' + n0(A.w) + '대'], ['낙찰률', p1(B.p), (B.p - A.p >= 0 ? '+' : '▼') + Math.abs(B.p - A.p).toFixed(1) + '%p', A0.t + ' ' + p1(A.p)]], '회차 수 ' + A0.t + ' ' + A.c + '개 · ' + B0.t + ' ' + B.c + '개') +
      table(['기간', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], [[A0.t, A.c, A.n, A.w, A.p], [B0.t, B.c, B.n, B.w, B.p]], [0, 0, 0, 0, 'p']) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  /* 2026-12-14 19시 점검: 월평균(달 단위 평균) · 회차당 기준 달 순위 */
  function ansMonthAvg(q) {
    var R = rounds(), ly = +lastDate().slice(0, 4), m = q.match(/(20\d\d)\s*년/), y = m ? +m[1] : /작년|전년|지난\s*해/.test(q) ? ly - 1 : ly;
    var rs = R.filter(function (r) { return r[1] === y; }); if (!rs.length) return null;
    var by = {}; rs.forEach(function (r) { (by[r[2]] || (by[r[2]] = [])).push(r); }); var ks = Object.keys(by).map(Number).sort(function (a, b) { return a - b; });
    if (/회차당/.test(q) && /(많|높|적|낮)/.test(q)) {
      var lo = /적|낮/.test(q), mw = /출품/.test(q) && !/낙찰/.test(q) ? 0 : 1;
      var items = ks.map(function (k) { var u = sum(by[k]); return [k + '월(' + u.c + '개 회차)', Math.round((mw ? u.w : u.n) / u.c), u.c, u.n, u.w]; }).sort(function (a, b) { return lo ? a[1] - b[1] : b[1] - a[1]; });
      return kp(y + '년 회차당 ' + (mw ? '낙찰' : '출품') + (lo ? ' 적은' : ' 많은') + ' 달 순', items.slice(0, 3).map(function (r, i) { return [(i + 1) + '위 ' + r[0], n0(r[1]) + '대', '', '출품 ' + n0(r[3]) + ' · 낙찰 ' + n0(r[4]) + '대']; })) +
        table(['월', '회차당 ' + (mw ? '낙찰' : '출품') + '(대)', '회차(회)', '출품(대)', '낙찰(대)'], items, [0, 0, 0, 0, 0]) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
    }
    var s = sum(rs), mo = ks.length;
    return kp(y + '년 월평균 · ' + mo + '개월(' + s.c + '개 회차)', [['월평균 출품', n0(Math.round(s.n / mo)) + '대', '', '합계 ' + n0(s.n) + '대 ÷ ' + mo + '개월'], ['월평균 낙찰', n0(Math.round(s.w / mo)) + '대', '', '합계 ' + n0(s.w) + '대 ÷ ' + mo + '개월'], ['낙찰률', p1(s.p), '', '회차당 출품 ' + n0(Math.round(s.n / s.c)) + '대']], '월평균 = 연 합계 ÷ 경매가 있었던 달 수') + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  function ansSpan(sp, o, q) {
    /* 2026-12-14 03시 점검: 두 기간 비교(1분기 · 2분기, 상반기 · 하반기) */
    var qq = (q || '').match(/[1-4]\s*분기/g) || [], sps = null;
    if (qq.length === 2) sps = qq.map(function (x) { var k = +x.match(/[1-4]/)[0]; return { y: sp.y, a: k * 3 - 2, b: k * 3, t: sp.y + '년 ' + k + '분기' }; });
    else if (/상반기/.test(q || '') && /하반기/.test(q || '')) sps = [{ y: sp.y, a: 1, b: 6, t: sp.y + '년 상반기' }, { y: sp.y, a: 7, b: 12, t: sp.y + '년 하반기' }];
    if (sps) { var A = sum(spanRows(sps[0])), B = sum(spanRows(sps[1]));
      if (A.c && B.c) return kp(sps[1].t + ' · ' + sps[0].t + ' 대비', [['출품', n0(B.n) + '대', diffTxt(B.n, A.n, '대'), sps[0].t + ' ' + n0(A.n) + '대'], ['낙찰', n0(B.w) + '대', diffTxt(B.w, A.w, '대'), sps[0].t + ' ' + n0(A.w) + '대'], ['낙찰률', p1(B.p), dP(B.p, A.p), sps[0].t + ' ' + p1(A.p)]]) +
        table(['기간', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], [[sps[0].t, A.c, A.n, A.w, A.p], [sps[1].t, B.c, B.n, B.w, B.p]], [0, 0, 0, 0, 'p']) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)'); }
    var rs = spanRows(sp); if (!rs.length) return '<p>' + esc(sp.t) + ' 경매 회차 자료가 없습니다. 자료 범위는 ' + rounds()[0][0] + ' ~ ' + lastDate() + '입니다.</p>';
    var s = sum(rs), t = null;
    if (!sp.rs) { var py = rounds().filter(function (r) { return r[1] === sp.y - 1 && r[2] >= sp.a && r[2] <= sp.b && r[0].slice(5) <= rs[rs.length - 1][0].slice(5); }); if (py.length) t = sum(py); }
    var h = kp(sp.t + ' · ' + s.c + '개 회차', [['출품', n0(s.n) + '대', t ? diffTxt(s.n, t.n, '대') : '', '회차당 ' + n0(Math.round(s.n / s.c)) + '대'], ['낙찰', n0(s.w) + '대', t ? diffTxt(s.w, t.w, '대') : '', '회차당 ' + n0(Math.round(s.w / s.c)) + '대'], ['낙찰률', p1(s.p), t ? dP(s.p, t.p) : '']], t ? '증감 = 전년 같은 기간(' + t.c + '개 회차, 출품 ' + n0(t.n) + ' · 낙찰 ' + n0(t.w) + '대 · ' + p1(t.p) + ') 대비' : '');
    if (o.team) { var tm = teams().filter(function (x) { return inSpan(sp, x[0]); }); if (tm.length) return h + teamAgg(tm) + src('일보 누적 실적(경매 다음 날 집계 기준)'); }
    if (sp.rs || rs.length <= 6) h += table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], rs.map(function (r) { return [md(r[0]), r[3], r[4], r[5]]; }), [0, 0, 0, 'p']);
    else { var by = {}; rs.forEach(function (r) { (by[r[2]] || (by[r[2]] = [])).push(r); }); h += table(['월', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], Object.keys(by).map(function (k) { var u = sum(by[k]); return [k + '월', u.c, u.n, u.w, u.p]; }), [0, 0, 0, 0, 'p'], [1]); }
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  /* 화면 글자 검색보다 먼저 답하는 질문들 */
  /* ---------- 수출 · 국가 · 차종(2026-12-12 탐침 172문항 중 104문항 실패 → 다시 짬) ---------- */
  var BRAND = [[/벤츠|메르세데스/i, /클래스|^EQ[A-Z]$|^CLE$/], [/bmw|비엠더블유|비엠|베엠베/i, /^\d시리즈|^[XM]시리즈|^X\d|^Z\d|^i\d$/], [/아우디/, /^[AQ]\d$|^S[Q]?\d$|^A\d\(/], [/제네시스/, /^G[V]?\d\d|^EQ900|^제네시스/], [/볼보/, /^XC\d\d|^[SV]\d\d$/], [/렉서스/, /^(ES|LS|IS|GS|RX|NX|CT)(\(|$)/], [/포르쉐/, /카이엔|마칸|파나메라|박스터/], [/랜드로버/, /레인지로버|디스커버리|프리랜더/]];
  function ctable() { return KB.tables['수출 국가별 회원사 · 낙찰']; }
  function cname(r) { return r[0].replace(/\(.*\)/, '').trim(); }
  function countriesHit(q) { return ctable().rows.filter(function (r) { var nm = cname(r); return nm.length >= 2 && !/미확정|^기타$/.test(r[0]) && q.replace(/두바이유/g, ' ').indexOf(nm) >= 0; }); }
  function regionsHit(q) { var all = ctable().rows.map(function (r) { return r[1]; }).filter(function (v, i, a) { return v && v !== '기타' && a.indexOf(v) === i; }); return all.filter(function (v) { return v.split('/').some(function (p) { return p === '아시아' ? /(^|[^앙남])아시아/.test(q) : p === 'CIS' ? /cis|중앙\s*아시아/i.test(q) : q.indexOf(p) >= 0; }); }); }
  function carsHit(q) {   // 차종 이름: 원문 낱말 → 조사 뗀 낱말 → 브랜드 묶음
    var T = KB.tables['수출 차종 × 국가']; if (!T) return null;
    var names = T.names || (T.names = T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i && v !== '미상'; }));
    var qz9 = q.replace(/\s+/g, '').toLowerCase(), fh = names.filter(function (n) { var a = n.replace(/\s/g, '').toLowerCase(); return a.length >= 3 && /\s|[가-힣]{3,}/.test(n) && qz9.indexOf(a) >= 0; });
    fh = fh.filter(function (n) { return !fh.some(function (m) { return m !== n && m.replace(/\s/g, '').indexOf(n.replace(/\s/g, '')) >= 0; }); });   // 2026-12-14 50만 개 점검: 여러 낱말 차종(디스커버리 스포츠)은 전체 이름 우선
    if (fh.length) return { names: fh.slice(0, 8), label: fh.slice(0, 4).join(' · ') };
    for (var b = 0; b < BRAND.length; b++) if (BRAND[b][0].test(q)) { var bn = names.filter(function (n) { return BRAND[b][1].test(n); }); if (bn.length) return { names: bn, label: q.match(BRAND[b][0])[0] }; }
    var raw = q.replace(/[^\w가-힣\-]/g, ' ').split(/\s+/).filter(function (t) { return t.length >= 2 && !BASIC.test(t) && !STOP.test(t); }), nz = function (x) { return x.replace(/\s/g, '').toLowerCase(); };
    var sets = [raw, raw.map(strip).filter(function (t) { return t.length >= 2 && !BASIC.test(t); })];
    for (var pass = 0; pass < 3; pass++) for (var k = 0; k < 2; k++) {
      var hit = names.filter(function (n) { var a = nz(n); return sets[k].some(function (t) { t = nz(t); return pass === 0 ? a === t : pass === 1 ? (a.indexOf(t) === 0 && t.length >= 2 && a.length - t.length <= 4) || (t.indexOf(a) === 0 && a.length >= 2 && t.length - a.length <= 2) : t.length >= 3 && a.indexOf(t) >= 0; }); });
      if (hit.length) return { names: hit.slice(0, 8), label: hit.slice(0, 4).join(' · ') };
    }
    return null;
  }
  function rankOf(r) { var S = ctable().rows.filter(function (x) { return !/미확정|^기타$/.test(x[0]); }).sort(function (a, b) { return b[4] - a[4]; }); return S.indexOf(r) + 1; }
  function ansCountryOne(hits, q, o, note) {
    var T = ctable(), tot = T.rows.reduce(function (s, r) { return s + r[4]; }, 0), t7 = T.rows.reduce(function (s, r) { return s + (r[7] || 0); }, 0), L = lastDate(), LM = +L.slice(5, 7), PM = LM === 1 ? 12 : LM - 1;
    var h = note || '';
    if (hits.length === 1) {
      var r = hits[0], d = r[6] - r[5];
      h += kp(r[0] + ' · ' + (/년$/.test(cumY()) ? cumT() + '(~' + md(L) + ')' : cumT()), [['누적 낙찰', n0(r[4]) + '대', '수출의 ' + p1(r[4] / tot * 100), '수출 국가 ' + rankOf(r) + '위 · ' + r[1], 'nt'], ['최근 회차(' + md(L) + ')', n0(r[7]) + '대', t7 ? '그 회차 수출의 ' + p1(r[7] / t7 * 100) : '', '', 'nt'],
        [LM + '월 회차당 평균', n0(r[6]) + '대', (d >= 0 ? '+' : '▼') + n0(Math.abs(d)) + '대' + (r[5] ? '(' + (d >= 0 ? '+' : '▼') + Math.abs(d / r[5] * 100).toFixed(1) + '%)' : ''), PM + '월 회차당 ' + n0(r[5]) + '대 대비'], ['수출 회원사', n0(r[2]) + '개소', '', '낙찰 회원사 ' + n0(r[3]) + '개소', 'nt']]);
    } else h += table(['국가', '권역', '순위(위)', '누적 낙찰(대)', '수출 비중(%)', PM + '월 회차당(대)', LM + '월 회차당(대)', '최근 회차(대)', '수출 회원사(개소)'], hits.map(function (r) { return [r[0], r[1], rankOf(r), r[4], r[4] / tot * 100, r[5], r[6], r[7], r[2]]; }), [0, 0, 0, 0, 'p', 0, 0, 0, 0], [1, 8]);
    return h + src(T.desc);
  }
  function ansCountryCars(hits, q) {   // 국가 → 많이 사는 차종
    var X = KB.tables['수출 차종 × 국가'], nm = hits.map(function (r) { return r[0]; }), rs = X.rows.filter(function (r) { return nm.indexOf(r[1]) >= 0 && r[0] !== '미상'; }), ag = {};
    rs.forEach(function (r) { var a = ag[r[0]] || (ag[r[0]] = [r[0], 0, 0]); a[1] += r[3]; a[2] += r[4]; });
    var L = Object.keys(ag).map(function (k) { return ag[k]; }).sort(function (a, b) { return b[1] - a[1]; }), tot = L.reduce(function (s, a) { return s + a[1]; }, 0); if (!L.length) return null;
    return kp(nm.join(' · ') + ' 회원사가 많이 낙찰한 차종 · ' + cumT(), L.slice(0, 3).map(function (a, i) { return [(i + 1) + '위 ' + a[0], n0(a[1]) + '대', p1(a[1] / tot * 100), '최근 회차 ' + n0(a[2]) + '대', 'nt']; }), '차종이 확인된 낙찰 ' + n0(tot) + '대 중 비중') +
      table(['순위(위)', '차종', '누적 낙찰(대)', '비중(%)', '최근 회차(대)'], L.slice(3, 12).map(function (a, i) { return [i + 4, a[0], a[1], a[1] / tot * 100, a[2]]; }), [0, 0, 0, 'p', 0], [4]) + src(X.desc);
  }
  function ansCarTop(q, o) {   // 수출 차종 순위
    var X = KB.tables['수출 차종 × 국가'], ag = {}, lt = o.latest === 1;
    X.rows.forEach(function (r) { if (r[0] === '미상') return; var a = ag[r[0]] || (ag[r[0]] = [r[0], 0, 0]); a[1] += r[3]; a[2] += r[4]; });
    var ix = lt ? 2 : 1, L = Object.keys(ag).map(function (k) { return ag[k]; }).sort(function (a, b) { return b[ix] - a[ix]; }), tot = L.reduce(function (s, a) { return s + a[ix]; }, 0), N = o.topN || 10;
    return kp('수출 회원사가 많이 낙찰한 차종 · ' + (lt ? md(X.last) + ' 회차' : cumT()), L.slice(0, 3).map(function (a, i) { return [(i + 1) + '위 ' + a[0], n0(a[ix]) + '대', p1(a[ix] / tot * 100), '', 'nt']; }), '차종이 확인된 수출 낙찰 ' + n0(tot) + '대 중 비중') +
      table(['순위(위)', '차종', '낙찰(대)', '비중(%)'], L.slice(3, Math.max(N, 4)).map(function (a, i) { return [i + 4, a[0], a[ix], a[ix] / tot * 100]; }), [0, 0, 0, 'p']) + src(X.desc);
  }
  function ansCarCell(cars, hits) {   // 차종 × 국가 칸 값
    var X = KB.tables['수출 차종 × 국가'], nm = hits.map(function (r) { return r[0]; }), rs = X.rows.filter(function (r) { return cars.names.indexOf(r[0]) >= 0; }), mine = rs.filter(function (r) { return nm.indexOf(r[1]) >= 0; });
    var a = mine.reduce(function (s, r) { return s + r[3]; }, 0), b = mine.reduce(function (s, r) { return s + r[4]; }, 0), all = rs.reduce(function (s, r) { return s + r[3]; }, 0);
    return kp(cars.label + ' × ' + nm.join(' · ') + ' · ' + cumT(), [['낙찰', n0(a) + '대', all ? cars.label + ' 수출의 ' + p1(a / all * 100) : '', cars.label + ' 수출 낙찰 ' + n0(all) + '대 중', 'nt'], ['최근 회차(' + md(X.last) + ')', n0(b) + '대']]) +
      (mine.length > 1 ? table(['차종', '국가', '누적 낙찰(대)', '최근 회차(대)'], mine.sort(function (x, y) { return y[3] - x[3]; }).slice(0, 10).map(function (r) { return [r[0], r[1], r[3], r[4]]; })) : '') + src(X.desc);
  }
  function ansRegionAll(regs, q) {
    var T = ctable(), by = {}, tot = 0; T.rows.forEach(function (r) { var a = by[r[1]] || (by[r[1]] = [r[1], 0, 0, 0, 0, 0]); a[1] += r[4]; a[2] += r[2]; a[3] += r[3]; a[4] += r[7] || 0; if (!/미확정|^기타$/.test(r[0])) a[5]++; tot += r[4]; });
    var L = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return (a[0] === '기타') - (b[0] === '기타') || b[1] - a[1]; });
    if (regs && regs.length) L = L.filter(function (a) { return regs.indexOf(a[0]) >= 0; });
    var nC = T.rows.filter(function (r) { return !/미확정|^기타$/.test(r[0]); }).length;
    return kp((regs && regs.length ? regs.join(' · ') + ' 권역' : '권역별 수출 낙찰') + ' · ' + cumT(), L.slice(0, 3).map(function (a, i) { return [(regs && regs.length ? '' : (i + 1) + '위 ') + a[0], n0(a[1]) + '대', '수출의 ' + p1(a[1] / tot * 100), '국가 ' + a[5] + '개국 · 수출 회원사 ' + n0(a[2]) + '개소', 'nt']; }), '수출 회원사 누적 낙찰 ' + n0(tot) + '대 · 국가 ' + nC + '개국 · 권역 ' + (Object.keys(by).length - (by['기타'] ? 1 : 0)) + '개') +
      table(['권역', '누적 낙찰(대)', '수출 비중(%)', '국가(개국)', '수출 회원사(개소)', '낙찰 회원사(개소)', '최근 회차(대)'], L.map(function (a) { return [a[0], a[1], a[1] / tot * 100, a[5], a[2], a[3], a[4]]; }), [0, 0, 'p', 0, 0, 0, 0], [5, 6]) + src(T.desc);
  }
  function ansExportTotal(q, o) {
    var T = ctable(), R = rounds(), LY = +lastDate().slice(0, 4), tot = T.rows.reduce(function (s, r) { return s + r[4]; }, 0), t7 = T.rows.reduce(function (s, r) { return s + (r[7] || 0); }, 0), LR = R.filter(function (r) { return r[0] <= cumP()[1]; }).pop() || R[R.length - 1];
    var PR = cumP(), yw = sum(cumR()).w, dom = /내수/.test(q) && !/수출/.test(q);
    var mem = T.rows.reduce(function (s, r) { return s + r[2]; }, 0), act = T.rows.reduce(function (s, r) { return s + r[3]; }, 0);
    var c = dom ? [[cumY() + ' 내수 낙찰(전사 − 수출 회원사)', n0(yw - tot) + '대', '전사의 ' + p1((yw - tot) / yw * 100), '전사 낙찰 ' + n0(yw) + '대', 'nt'], ['최근 회차(' + md(LR[0]) + ') 내수', n0(LR[4] - t7) + '대', '그 회차의 ' + p1((LR[4] - t7) / LR[4] * 100), '낙찰 ' + n0(LR[4]) + '대 중', 'nt']] :
      [[cumY() + ' 수출 회원사 낙찰', n0(tot) + '대', '전사의 ' + p1(tot / yw * 100), '전사 낙찰 ' + n0(yw) + '대', 'nt'], ['최근 회차(' + md(LR[0]) + ') 수출', n0(t7) + '대', '그 회차의 ' + p1(t7 / LR[4] * 100), '낙찰 ' + n0(LR[4]) + '대 중', 'nt'], ['수출 회원사', n0(mem) + '개소', '', '낙찰 회원사 ' + n0(act) + '개소', 'nt']];
    var cap = (o.month || (o.year && o.year !== LY) || (o.md && !(findRound(o) && findRound(o)[0] === LR[0]))) ? '국가 · 수출 회원사 값은 ' + cumT() + '과 최근 회차(' + md(LR[0]) + ')만 게시돼 있습니다. 월별 수출 대수 · 비중은 월간보고 · 회원사 분석 화면에 있습니다.' : '수출 = 수출 회원사 낙찰 기준(회원사 분석)';
    if (!yw || tot > yw || t7 > LR[4]) c.forEach(function (z) { if (/의 [\d.]+%$/.test(z[2])) { z[2] = ''; z[3] = ''; } });   // 두 자료의 기간이 어긋나면 비중을 내지 않음
    if (PR[1] !== lastDate()) cap = '회원사 분석은 ' + md(PR[1]) + ' 회차까지 반영돼 있습니다. ' + cap;
    return kp(dom ? '내수 낙찰' : '수출 낙찰', c, cap) + src(T.desc);
  }
  function ansCountryDelta(q, o, regs) {
    var T = ctable(), L = lastDate(), LM = +L.slice(5, 7), PM = LM === 1 ? 12 : LM - 1, down = /줄|빠진|빠졌|감소|떨어/.test(q) && !/늘|증가/.test(q);
    var rs = T.rows.filter(function (r) { return !/미확정|^기타$/.test(r[0]) && (r[5] || r[6]) && (!regs.length || regs.indexOf(r[1]) >= 0); }).map(function (r) { return [r[0], r[5], r[6], r[6] - r[5], r[1]]; });
    rs = rs.filter(function (r) { return down ? r[3] < 0 : /늘|증가|올랐/.test(q) ? r[3] > 0 : true; }).sort(function (a, b) { return down ? a[3] - b[3] : b[3] - a[3]; });
    if (!rs.length) return null;
    return kp(PM + '월 → ' + LM + '월 회차당 평균 수출 낙찰 ' + (down ? '감소' : '증가') + ' 국가', rs.slice(0, 3).map(function (r) { return [r[0], n0(r[2]) + '대', (r[3] >= 0 ? '+' : '▼') + n0(Math.abs(r[3])) + '대', PM + '월 회차당 ' + n0(r[1]) + '대']; }), '회차당 평균 낙찰 기준 · ' + LM + '월은 경매가 지난 회차까지') +
      table(['국가', '권역', PM + '월 회차당(대)', LM + '월 회차당(대)', '증감(대)'], rs.slice(0, 12).map(function (r) { return [r[0], r[4], r[1], r[2], (r[3] >= 0 ? '+' : '▼') + n0(Math.abs(r[3]))]; }), null, [1]) + src(T.desc);
  }
  var WORLD = /일본|미국|독일|인도(?!네)|인도네시아|영국|프랑스|호주|멕시코|필리핀|태국|말레이시아|나이지리아|가나|케냐|페루|파라과이|볼리비아|아르헨티나|폴란드|루마니아|벨라루스|아르메니아|투르크메니스탄|오만|카타르|쿠웨이트|레바논|이스라엘|리투아니아|에티오피아|라오스|미얀마|방글라데시|스리랑카|네팔|대만|홍콩|싱가포르/;
  function exportIntent(q, o) {
    if (/내수/.test(q) && /수출/.test(q)) return null;
    if (/규제|인증|관세|재활용|수수료|법|환경\s*모니터|환율|금리|유가|두바이유|운임|시세|기사|뉴스|단속|밀반출|매칭|오더|kai|라이브|카이(?!엔)|주보|월보|일보|보관|예상|다음\s*(경매|회차)|출품\s*구조|공매/i.test(q)) return null;
    var hits = countriesHit(q), regs = regionsHit(q), stockish = /재고|유찰|판정|가격\s*조정|회원\s*부족/.test(q), ex = /수출|국가|나라|바이어|해외|사가|사감|가져가|권역|개국/.test(q), LY = +lastDate().slice(0, 4), LR = rounds()[rounds().length - 1];
    if (stockish) return null;
    var cars = (ex || hits.length || regs.length || /어디/.test(q)) ? carsHit(q.replace(/수출|국가|나라|어디|회원사|낙찰|출품/g, ' ')) : null;
    var perNote = '';
    var rr = findRound(o), notLatest = (o.year && o.year !== LY) || o.month || (rr && rr[0] !== LR[0]);
    if (rr && rr[0] === LR[0]) o.latest = 1;
    if (notLatest && (hits.length || regs.length || ex)) perNote = '<p class="cbm">국가별 값은 ' + cumT() + ' · 직전 달과 이번 달 회차당 평균 · 최근 회차(' + md(LR[0]) + ')만 게시돼 있어 ' + cumT() + '으로 답합니다.</p>';
    var m = q.match(/(?:탑|top|상위)\s*(\d{1,2})|(\d{1,2})\s*(?:위까지|등까지|개만|개국|개 나라|나라)/i); if (m) o.topN = Math.min(+(m[1] || m[2]), 30);
    if (!hits.length && ex && WORLD.test(q)) { var wn = q.match(WORLD)[0]; return '<p><b>' + esc(wn) + eun28(wn) + ' 수출 회원사 국가 목록에 없습니다.</b></p><p>회원사 분석의 수출 회원사 국가는 ' + ctable().rows.filter(function (r) { return !/미확정|^기타$/.test(r[0]); }).length + '개국입니다. 상위 국가는 "수출 국가 순위"로 볼 수 있습니다.</p>'; }
    var whatCar = /무슨\s*차|어떤\s*차|뭐\s*(를)?\s*(사|가져|많이)|차종|인기\s*(차|모델)|많이\s*(사는|사가는|팔리는|나가는)\s*차|모델/.test(q);
    if (hits.length && cars) return perNote + ansCarCell(cars, hits);
    if (hits.length && whatCar) return perNote + (ansCountryCars(hits, q) || '');
    if (cars && !hits.length && (ex || /어디/.test(q))) return perNote + ansCarCountry(cars.names, o);
    if (!hits.length && whatCar && ex) return perNote + ansCarTop(q, o);
    if (/회원사\s*당/.test(q) && !/수출|내수|그룹|누적|나라|국가|지역|권역|작년|지난\s*해|올해|연간|20\d\d|출품/.test(q)) { var pm = perMem(q); if (pm) return pm; }
    if (/회원사/.test(q) && /그룹|미낙찰|낙찰\s*(을)?\s*안\s*한|회원사당|내수\s*회원/.test(q)) {
      var D0 = KB.docs.filter(function (d) { return d.name === '회원사 분석'; })[0], LS0 = D0 ? D0.text.split('\n').map(function (l) { return l.trim(); }) : [], gi = -1, G = []; var dmN0 = (D0 && (D0.text.match(/내수 ([\d,]+)개소/) || [])[1]) || '';
      for (var z = 0; z < LS0.length; z++) if (/^회원사 그룹 구성/.test(LS0[z])) { gi = z; if (!/내수/.test(q) || (dmN0 && LS0[z].indexOf(dmN0) >= 0)) break; }
      if (gi >= 0) for (var z2 = gi + 1; z2 < gi + 14 && z2 < LS0.length; z2++) { var gm = LS0[z2].match(/^(A|B|C|D|(?:최근 3개월 )?미낙찰)(?: (월 [\d~,]+대(?: 이상| 미만)?))? ([\d,]+)(?:개소)?$/); if (gm) G.push([/미낙찰/.test(gm[1]) ? '최근 3개월 미낙찰' : gm[1] + '그룹' + (gm[2] ? '(' + gm[2] + ')' : ''), gm[3]]); }
      var val = function (lb) { var k = LS0.indexOf(lb); return k >= 0 ? LS0[k + 1] : ''; }, dm0 = D0 && D0.text.match(/내수 ([\d,]+)개소/);
      if (/내수\s*회원/.test(q) && !/그룹|미낙찰|회원사당/.test(q) && dm0) return kp('내수 회원사 · ' + cumY(), [['내수 회원사', dm0[1] + '개소']], '수출 회원사 명단(회원사 분석)에 없는 낙찰 회원 전체 · 출처 · 회원사 분석');   // 2026-12-16: 내수 회원사 수를 물으면 수출 그룹 구성으로 답하던 것
      if (G.length) return kp((/수출|내수/.test(LS0[gi]) || (dmN0 && LS0[gi].indexOf(dmN0) >= 0) ? '' : '수출 ') + LS0[gi], G.map(function (g) { return [g[0], g[1] + '개소']; }), '그룹 = 최근 3개월(13개 회차) 낙찰의 월평균 대수 · 회원사당 ' + val('회원사당') + ' · 평균 낙찰가 ' + val('평균 낙찰가') + (dm0 ? ' · 내수 회원사 ' + dm0[1] + '개소' : '')) + src('회원사 분석(수출 회원사)');
      return null;
    }
    if (/회원사|바이어|수출\s*업체|수출상|업체/.test(q) && /평균\s*낙찰가|상위\s*회원사/.test(q)) return null;   // 회원사 분석 화면 글자로
    if (hits.length === 1) {   // 2026-12-26 06:41 점검: 국가 + 이번 달 · 직전 달 = 그 달 회차당 평균을 먼저(2026년 누적만 앞에 나오던 것)
      var LMn = +lastDate().slice(5, 7), PMn = LMn === 1 ? 12 : LMn - 1, isP = /직전\s*달|지난\s*달|저번\s*달|전월/.test(q) || o.month === PMn, isL = /이번\s*달|이달|당월/.test(q) || o.month === LMn;
      if ((isP || isL) && (!o.year || o.year === LY)) { var cr = ctable().rows.filter(function (r) { return r[0] === hits[0][0] || r[0] === hits[0]; })[0]; if (cr) perNote = '<p><b>' + esc(cr[0]) + ' ' + (isP && !isL ? PMn + '월 회차당 평균 낙찰 ' + n0(cr[5]) + '대</b> · ' + LMn + '월 ' + n0(cr[6]) + '대' : LMn + '월 회차당 평균 낙찰 ' + n0(cr[6]) + '대</b> · ' + PMn + '월 ' + n0(cr[5]) + '대') + '</p>'; }
    }
    if (hits.length) return ansCountryOne(hits, q, o, perNote);
    var delta = /늘어난|줄어든|늘었|줄었|빠졌|빠진|증감|증가|감소|변화|떨어진|떨어졌|올랐/.test(q);
    if (delta && (ex || regs.length) && !/비중/.test(q)) { var dl = ansCountryDelta(q, o, regs); if (dl) return dl; }
    if (regs.length === 1 && !/권역별|지역별|대륙별/.test(q)) { o.country = true; return perNote + ansCountry(o); }
    if (regs.length || /권역별|권역\s*(현황|순위|비중|몇)|지역별|대륙별/.test(q)) return perNote + ansRegionAll(regs, q);
    if (!ex) return null;
    var rankish = HI.test(q) || /어디|어느|순위|순서|몇\s*위|몇\s*등|국가별|나라별|국가\s*순|개국/.test(q) || o.topN;
    if (/몇\s*개국|국가\s*(수|가\s*몇)|나라\s*(수|가\s*몇)|몇\s*개\s*(나라|국가)/.test(q)) return ansRegionAll(null, q);
    if (rankish && !/비중|비율|퍼센트|반\s*넘/.test(q)) { o.country = true; return perNote + ansCountry(o); }
    if (/회원사|바이어|수출\s*업체|수출상/.test(q) && /몇|개소|회원사\s*수|곳|군데/.test(q) && !/낙찰|몇\s*대|비중|비율/.test(q)) {
      var T = ctable(), mem = T.rows.reduce(function (s, r) { return s + r[2]; }, 0), act = T.rows.reduce(function (s, r) { return s + r[3]; }, 0), D = KB.docs.filter(function (d) { return d.name === '회원사 분석'; })[0], dm = D && D.text.match(/내수 ([\d,]+)개소/);
      return kp('수출 회원사 · ' + (/년$/.test(cumY()) ? cumY() + '(~' + md(lastDate()) + ')' : cumY()), [['수출 회원사', n0(mem) + '개소'], ['낙찰 회원사', n0(act) + '개소', p1(act / mem * 100), /년$/.test(cumY()) ? cumY() + ' 1대 이상 낙찰' : '이 기간 1대 이상 낙찰', 'nt']].concat(dm ? [['내수 회원사', dm[1] + '개소']] : [])) + src(T.desc);
    }
    if (!o.month && /수출|내수|해외/.test(q) && /몇\s*대|대수|얼마|비중|비율|퍼센트|총|합계|전체|낙찰|반\s*넘|실적|어때|많이|늘|줄/.test(q)) return ansExportTotal(q, o);
    return null;
  }

  /* ---------- 유찰 재고(조건을 모두 함께 적용) ---------- */
  var FUEL = [[/전기\s*차|전기|ev(?![a-z0-9])/i, '전기'], [/디젤|경유/, '디젤'], [/가솔린|휘발유/, '가솔린'], [/lpg|엘피지|가스\s*차/i, 'LPG'], [/하이브리드|하브/, '하이브리드']];
  var STW = /^(남았어|남았나|남았냐|남았니|남아|대야|있냐|있니|재고|유찰|유찰된|판정|차량|차|차들|차는|알려|알려줘|정리|목록|리스트|현황|얼마|얼마나|있는|있어|있나|있나요|대수|가격|조정|회원|부족|출품|몇|몇대|현재|지금|남은|전체|모든|총|상태|확인|판단|불가|대|중|중에|중에서|것|거|많은|많이|제일|가장|순위|순|차종|차종별|팀별|별|희망가|낙찰가|중앙값|비싼|높은|큰|차이|대비|오래된|장기|이상|넘게|번|회|돼|되나|어때|보여줘|해줘|줘|좀|뭐야|뭐|어떤|무슨|어디|어느|팀|유종|출품처|출품번호|번호|만|및|그리고|우리|회사|이번|최근)$/;
  // 유찰 재고 차종 이름(세대 표기 포함) 기준 브랜드 묶음: 수출 차종 이름(X시리즈)과 달라 BMW X3 · X5가 빠지던 것
  var STB = [[/벤츠|메르세데스/i, /클래스|^EQ[A-Z](?![A-Z\d])|^CLE(?![A-Z])/i], [/bmw|비엠더블유|비엠|베엠베/i, /\d\s*시리즈|(?:^|\s)[XMZ]\d(?!\d)|^i[X3-8](?!\d)/i], [/아우디/, /(?:^|\s)(?:[AQS]|SQ|RS)\d(?!\d)|e-?트론/i], [/제네시스/, /GV?\d0(?!\d)|EQ900|제네시스/], [/볼보/, /XC\d\d|(?:^|\s)[SV]\d\d(?!\d)/], [/렉서스/, /(?:^|\s)(?:ES|LS|IS|GS|RX|NX|CT|UX|RC)(?![A-Z])/], [/포르쉐/, /카이엔|마칸|파나메라|박스터|타이칸|911/], [/랜드로버/, /레인지로버|디스커버리|프리랜더|디펜더/]];
  var NMX = {};
  function inNm(s, t) {   // 2026-12-24 밤 점검: 'A4'가 카니발(KA4)에, 'Q5'가 Q50 · SQ5에, 'E클래스'가 GLE클래스에 맞던 것. 영문 · 숫자는 앞뒤가 이어지면 다른 차로 본다
    t = String(t || '').replace(/\s/g, ''); if (!t) return false;
    var r = NMX[t] || (NMX[t] = new RegExp((/^[a-z0-9]/i.test(t) ? '(?:^|[^a-z0-9])' : '') + t.split('').map(function (c) { return c.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&'); }).join('\\s*') + (/\d$/.test(t) ? '(?!\\d)' : /[a-z]$/i.test(t) ? '(?![a-z0-9])' : ''), 'i'));
    return r.test(String(s || ''));
  }
  function stockIntent(q, o) {
    var pl9 = ansBuy(q) || ansPlan(q); if (pl9) return pl9;
    if (/회원\s*부족|가격\s*조정|유찰\s*재고/.test(q)) q = q.replace(/(수요\s*-?\s*공급\s*)?매칭\s*테이블/g, ' ');   // 2026-12-16 20:41 점검: '매칭테이블 회원 부족 차종 1위'
    if (!/유찰|재고|판정|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가|표본\s*부족|관찰\s*(?:판정|차|대상)|출품\s*번호|\d{3,4}\s*번\s*차|^\s*\d{3,4}\s*번\s*[?.]?\s*$/.test(q)) return null;
    if (/재고\s*(자산|평가|기간|원가|금액|추이)|평가액|kai|라이브|카이(?!엔)|매칭|공매|오더|시뮬|낙찰률|낙찰\s*률|한\s*번도|재출품|유찰\s*(률|율)|주보|일보|월보|보관(?!\s*일)|수출\s*업체|조건|모집|활성|erp|매입\s*원가/i.test(q)) return null;
    if ((o.md || o.month || (o.year && o.year !== +lastDate().slice(0, 4))) && !/재고/.test(q)) return null;   // 지난 회차의 유찰 대수는 이 표로 답할 수 없음
    var J = KB.tables['유찰 재고 판정별'], V = KB.tables['현재 유찰 재고 차량'], tot = J.total || J.rows.reduce(function (s, r) { return s + r[1]; }, 0);
    if (/차대\s*번호|차대|vin/i.test(q)) return '<p><b>차대번호는 게시하지 않는 정보라 답하지 않습니다.</b></p><p>유찰 재고는 출품번호 · 차종 · 연식 · 트림 · 유찰 횟수 · 희망가 · 낙찰가 중앙값 · 판정 · 출품 팀으로 찾을 수 있습니다.</p>';
    if (/색상|색깔|컬러|보관\s*일|입고\s*일|(?<!플랫폼\s*)매입\s*(가(?!\s*격)|원가)|원가|마진|연락처|전화|대표/.test(q)) return '<p><b>그 항목은 유찰 재고 게시 자료에 없습니다.</b></p><p>있는 칸은 출품번호 · 차종 · 연식 · 트림 · 사고 구분 · 주행거리 · 최근 기간 유찰 횟수 · 희망가 · 낙찰가 중앙값 · 출품처 · 출품 팀 · 유종 · 평가등급 · 판정입니다.</p>';
    if (o.year && o.year !== +lastDate().slice(0, 4)) return '<p><b>유찰 재고는 현재(' + esc(J.last) + ' 경매 기준) 값만 게시돼 있습니다.</b> 지난 시점의 유찰 재고는 자료에 없습니다.</p>' + stkAll(J, tot) + src(J.desc);
    if (/(평가\s*)?등급\s*별|사고\s*(구분\s*)?별/.test(q)) {   // 2026-12-16 12:41 점검: 평가등급 · 사고 구분별 대수
      var gi = /사고/.test(q) ? 3 : 12, gc = {}; V.rows.forEach(function (r) { var g = r[gi] || '-'; gc[g] = (gc[g] || 0) + 1; });
      var gk = Object.keys(gc).sort(function (a, b) { return gc[b] - gc[a]; }), gn = gi === 3 ? '사고 구분' : '평가등급';
      return kp(gn + '별 유찰 재고 · ' + J.last + ' 경매 기준', gk.slice(0, 8).map(function (g) { return [g, n0(gc[g]) + '대', p1(gc[g] / V.rows.length * 100), stkBase() + ' 중']; }), stkMiss()) + src(J.desc);
    }
    var conds = [], rows = V.rows.slice(), m;
    if ((m = q.match(/출품\s*번호\s*(\d{3,4})|(\d{3,4})\s*번(?:\s*차)?/))) { var no = m[1] || m[2], one = rows.filter(function (r) { return String(r[0]) === no; })[0];
      if (!one) return '<p><b>출품번호 ' + no + eun28(no) + ' ' + stkBase() + ' 목록에 없습니다(' + esc(J.last) + ' 경매 기준).</b></p><p>' + (stkMiss() || '낙찰됐거나 다음 경매에 새로 출품된 차일 수 있습니다. 출품번호는 경매 회차마다 새로 붙습니다.') + '</p>';
      return kp('출품번호 ' + no + ' · ' + one[1], [one[7] ? ['희망가', n0(one[6]) + '만원', (one[8] >= 0 ? '+' : '▼') + Math.abs(one[8]) + '%', '낙찰가 중앙값 ' + n0(one[7]) + '만원 대비', one[8] > 0 ? 'dn' : 'up'] : ['희망가', n0(one[6]) + '만원', '', '기준 낙찰가 없음 · 2026년 같은 트림 낙찰 없음', 'nt'], ['최근 기간 유찰', one[5] + '회'], ['판정', one[13], '', one[13] === SVD[2] ? '최근 8개 회차 낙찰보다 15% 넘게 낮아 상태를 먼저 확인할 차' : one[13] === SVD[3] ? (one[7] ? '기준 낙찰가보다 15% 넘게 높은 차' : '같은 트림 낙찰이 없는 차') : one[13] === SVD[4] ? '같은 트림 낙찰이 없어 시세 확인 뒤 희망가를 협의할 차' : '', 'nt'], ['출품 팀', one[10], '', one[9], 'nt']], one[2] + ' · ' + one[3] + ' · 주행 ' + one[4] + '만 km · ' + one[11] + ' · 평가 ' + one[12] + (qx_matchup_gz(one[0]) ? ' · 경매 고지 ' + qx_matchup_gz(one[0]) : '')) + src(V.desc); }
    var jd = /가격\s*조정/.test(q) ? '가격 조정' : /회원\s*부족/.test(q) ? '회원 부족' : /차량\s*상태\s*확인|상태\s*확인/.test(q) ? '차량 상태 확인' : /가격\s*가이드\s*(?:없|어려)|판단\s*불가/.test(q) ? SVO : /희망가\s*15\s*%?\s*(?:초과|넘)/.test(q) ? SVD[3] : /(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)\S*\s*없/.test(q) ? SVD[4] : /표본\s*부족/.test(q) ? '표본 부족' : /관찰/.test(q) ? '관찰' : '';
    var Ts = teamsHit(q).filter(function (t) { return !/제휴/.test(t[0]); }), fu = FUEL.filter(function (f) { return f[0].test(q); })[0], cars = carsHit(q.replace(/가격\s*가이드\s*(?:없음|어려움)|희망가\s*15\s*%?\s*초과|(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)\S*\s*없\S*|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가|표본\s*부족|관찰|평가\s*등급\s*[a-f]{1,2}(?![a-z])|(?:^|[^a-z])[a-f]{1,2}\s*등급/gi, ' '));
    var nmin = (m = q.match(/(\d)\s*(?:회|번|차례)\s*(?:이상|넘게|넘는|넘은|넘어간|초과)/)) ? +m[1] + (/넘|초과/.test(m[0]) ? 1 : 0) : /오래된|장기|묵은|묵힌|오래\s*(안|못)/.test(q) ? 5 : 0;
    if (((jd === '차량 상태 확인' || jd === SVD[3] || jd === SVD[4]) && !stkFull()) || jd === '표본 부족' || jd === '관찰') { var jr = J.rows.filter(function (r) { return r[0] === jd; })[0]; if (!jr) return null;
      return kp(jd + ' 판정 ' + n0(jr[1]) + '대 · ' + J.last + ' 경매 기준', [[jd, n0(jr[1]) + '대', p1(jr[1] / (tot + (J.exc || 0)) * 100), '유찰 재고 ' + n0(tot + (J.exc || 0)) + '대 중', 'nt']], '차량 목록은 가격 조정 · 회원 부족 판정만 게시돼 있습니다. ' + jd + ' 차량 목록은 MATCH-UP 프로젝트 화면에서 확인합니다.') + src(J.desc); }
    if (jd) { rows = rows.filter(function (r) { return jdOk(r[13], jd); }); conds.push(jd); }
    if (Ts.length) { rows = rows.filter(function (r) { return Ts.some(function (t) { return r[10] === t[0]; }); }); conds.push(Ts.map(function (t) { return t[0]; }).join(' · ')); }
    if (fu) { rows = rows.filter(function (r) { return r[11] === fu[1]; }); conds.push(fu[1]); }
    // 2026-12-16 12:41 점검: 사고 구분 · 평가등급으로도 찾기
    var acc = /골격|판금/.test(q) ? '골격판금' : /사고\s*등급\s*b|사고\s*(이력\s*)?(있는|난)|사고차/i.test(q) ? '사고 등급 B 이하' : /무사고|단순\s*교환/.test(q) ? '무사고 · 단순교환' : '';
    if (acc) { rows = rows.filter(function (r) { return r[3] === acc; }); conds.push(acc); }
    var gm = q.match(/평가\s*등급\s*([a-f]{1,2})(?![a-z])|(?:^|[^a-z])([a-f]{1,2})\s*등급/i), gd = gm ? (gm[1] || gm[2]).toUpperCase() : '';
    if (gd) { rows = rows.filter(function (r) { return String(r[12]).indexOf(gd) === 0; }); conds.push('평가등급 ' + gd + (gd.length === 1 ? '로 시작' : '')); }
    var mk9 = V.cols.indexOf('제조사'), MH9 = mk9 > 0 ? mkHit(q) : [];   // 2026-12-27: 제조사 조건
    if (MH9.length) { rows = rows.filter(function (r) { return MH9.some(function (m) { return m[1] === r[mk9]; }); }); conds.push(MH9.map(function (m) { return m[1]; }).join(' · ')); q = mkCut(q, MH9); cars = carsHit(q.replace(/가격\s*가이드\s*(?:없음|어려움)|희망가\s*15\s*%?\s*초과|(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)\S*\s*없\S*|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|유찰\s*재고|평가\s*등급\s*[a-f]{1,2}(?![a-z])/gi, ' ')); }
    var used = MH9.length > 0 && !cars;
    if (cars) { var cr = rows.filter(function (r) { return cars.names.some(function (n) { return inNm(r[1], n); }); }), lb9 = cars.label, bd9 = STB.filter(function (b) { return b[0].test(cars.label); })[0]; if (bd9) cr = rows.filter(function (r) { return bd9[1].test(r[1].replace(/ \d{4}년식$/, '')); }); if (!cr.length) cr = rows.filter(function (r) { return cars.names.some(function (n) { return inNm(r[1] + ' ' + r[2], n); }); });
      // 차종 뒤에 붙은 세대 · 모델 이름(그랜저 IG · BMW X3 · 벤츠 E클래스)으로 더 좁힘
      (q.match(/\d\s*시리즈|[a-z]{1,3}\s*-?\s*클래스|[a-z]{1,3}\d{0,3}(?![a-z0-9])/ig) || []).forEach(function (t) { t = t.replace(/\s/g, ''); if (t.length < 2 || /^(?:ev|bmw|fc|kai|kaa|erp|ai|suv|lpg|vip|[a-f]{1,2})$/i.test(t) || (!bd9 && cars.names.some(function (n) { return n.toLowerCase().replace(/\s/g, '') === t.toLowerCase(); })) || lb9.toLowerCase().indexOf(t.toLowerCase()) >= 0) return; var nr = cr.filter(function (r) { return inNm(r[1], t); }); if (!nr.length) nr = rows.filter(function (r) { return inNm(r[1], t); }); if (nr.length && nr.length < cr.length) { cr = nr; lb9 += ' ' + t.toUpperCase(); } });
      rows = cr; conds.push(lb9); used = true; }
    if (!used) {   // 2026-12-16: 출품처 이름(주식회사 · (주) 빼고) 그대로 찾기
      var nz = function (t) { return String(t || '').replace(/\(주\)|㈜|주식회사|\s/g, ''); }, qz = nz(q), srcs = {};
      rows.forEach(function (r) { var z = nz(r[9]); if (z.length >= 2 && qz.indexOf(z) >= 0) srcs[r[9]] = 1; });
      var sk = Object.keys(srcs); if (sk.length) { rows = rows.filter(function (r) { return srcs[r[9]]; }); conds.push(sk.join(' · ')); used = true; }
    }
    var toks = q.replace(/[^\w가-힣 ]/g, ' ').split(' ').map(function (t) { return t.trim(); }).filter(function (t) { return t.length >= 2 && !STW.test(t) && !STW.test(strip(t)) && !STOP.test(t) && !STOP.test(strip(t)) && !/^(대상|물어|궁금|부탁|확인|보여|해줘|정리|있을까|줄래|얼마야)/.test(t) && !/^\d/.test(t) && !teamsHit(t).length && !FUEL.some(function (f) { return f[0].test(t); }); });
    if (!used && toks.length) {   // 출품처 · 트림 · 차종 글자 찾기
      toks = toks.filter(function (t) { return !/^(평가|등급|평가등급|사고|무사고|단순교환|골격|판금|골격판금|[a-fA-F]{1,2}등급|[a-fA-F]{1,2})$/.test(strip(t)); });
      var tk = toks.map(strip), fr = rows.filter(function (r) { var s = r[1] + ' ' + r[2] + ' ' + r[9]; return tk.some(function (t) { return t.length >= 2 && inNm(s, t); }); });
      if (fr.length) { rows = fr; conds.push(tk.join(' · ')); used = true; }
      else if (!jd && !Ts.length && !fu && tk.length === 1 && /(?:캐피탈|금융|카드|렌터카|렌탈|모터스|옥션|글로벌|네트워크)$/.test(tk[0])) return '<p><b>' + esc(J.last) + ' 경매 기준 유찰 재고에 "' + esc(tk[0]) + '" 출품 차량은 없습니다.</b></p>' + stkAll(J, tot) + src(J.desc);
      else if (!jd && !Ts.length && !fu && !acc && !gd && !nmin && !/희망가|비싼|차이|순위|차종|많이|제일/.test(q)) return '<p><b>유찰 재고 목록에서 "' + esc(tk.join(' ')) + '"을(를) 찾지 못했습니다.</b> 차종 이름(예 그랜저 · 카니발 · E클래스) · 출품처 · 팀 · 유종 · 판정으로 찾을 수 있습니다.</p>' + stkAll(J, tot) + src(J.desc);
    }
    if (nmin) { rows = rows.filter(function (r) { return r[5] >= nmin; }); conds.push('최근 기간 유찰 ' + nmin + '회 이상'); }
    var listy = conds.length || /희망가|비싼|차이|차종\s*(별|순위)|순위|목록|리스트|제일|가장|많이\s*(된|유찰)|여러\s*번/.test(q);
    if (!listy) {
      if (o.team || /팀별|어느\s*팀|팀\s*(중|순위)/.test(q)) { var tm8 = stkTeam(V);
        return kp('출품 팀별 유찰 재고 · ' + J.last + ' 경매 기준', tm8.ks.slice(0, 3).map(function (k, i) { return [(i + 1) + '위 ' + k, n0(tm8.ag[k].n) + '대', p1(tm8.ag[k].n / V.rows.length * 100), '가격 조정 ' + (tm8.ag[k][SVD[0]] || 0) + ' · 회원 부족 ' + (tm8.ag[k][SVD[1]] || 0) + '대', 'nt']; }), stkBase() + ' 기준' + (stkMiss() ? ' · ' + stkMiss() : '')) + tm8.t + src(V.desc); }
      if (/차종\s*(별|순위|1\s*위|top)|1\s*위\s*차종|많은\s*차종|어떤\s*차종|무슨\s*차/i.test(q)) { var cg0 = {}; V.rows.forEach(function (r) { cg0[r[1]] = (cg0[r[1]] || 0) + 1; }); var ck0 = Object.keys(cg0).sort(function (a, b) { return cg0[b] - cg0[a]; }).slice(0, 10);   // 2026-12-16 20:41 점검: 유찰 재고 많은 차종
        return kp('유찰 재고 많은 차종 · ' + J.last + ' 경매 기준', ck0.slice(0, 3).map(function (k, i) { return [(i + 1) + '위 ' + k, n0(cg0[k]) + '대', '', '', 'nt']; }), stkBase() + ' 기준' + (stkMiss() ? ' · ' + stkMiss() : '')) + table(['순위(위)', '차종 · 연식', '유찰 재고(대)'], ck0.map(function (k, i) { return [i + 1, k, cg0[k]]; })) + src(V.desc); }
      return stkAll(J, tot) + src(J.desc);
    }
    var ttl = (conds.length ? conds.join(' · ') + ' ' : '') + '유찰 재고';
    if (!rows.length) return '<p><b>' + esc(ttl) + ' 0대</b>(' + stkBase() + ' 중 맞는 차량이 없습니다, ' + esc(J.last) + ' 경매 기준)</p>' + (!jd && stkMiss() ? '<p>' + stkMiss() + '</p>' : '') + src(V.desc);
    var tg = {}; rows.forEach(function (r) { tg[r[10]] = (tg[r[10]] || 0) + 1; });
    var tk2 = Object.keys(tg).sort(function (a, b) { return tg[b] - tg[a]; });
    var h = kp(ttl + ' ' + n0(rows.length) + '대 · ' + J.last + ' 경매 기준', [['대수', n0(rows.length) + '대', '', stkBase() + ' 중', 'nt']].concat(jd ? [] : stkCnt(rows).map(function (c) { return [c[0], n0(c[1]) + '대', p1(c[1] / rows.length * 100)]; })).concat(Ts.length === 1 ? [] : tk2.slice(0, jd ? 5 : 1).map(function (k) { return [k, n0(tg[k]) + '대', p1(tg[k] / rows.length * 100), '', 'nt']; })), jd ? '' : stkMiss());
    if (/차종\s*(별|순위|1\s*위|top)|1\s*위\s*차종|많은\s*차종|어떤\s*차종|무슨\s*차/i.test(q)) { var cg = {}; rows.forEach(function (r) { cg[r[1]] = (cg[r[1]] || 0) + 1; }); var ck = Object.keys(cg).sort(function (a, b) { return cg[b] - cg[a]; }).slice(0, 10);
      return h + table(['순위(위)', '차종 · 연식', '유찰 재고(대)'], ck.map(function (k, i) { return [i + 1, k, cg[k]]; })) + src(V.desc); }
    var by = /차이|대비|중앙값/.test(q) ? 8 : /희망가|비싼|고가/.test(q) ? 6 : 5, S = rows.slice().sort(function (a, b) { return b[by] - a[by] || b[5] - a[5]; });
    var PT = jd === '가격 조정' && KB.tables['매칭테이블 가격 조정 차량'], PM = {}; if (PT) PT.rows.forEach(function (r) { PM[r[0]] = r; });
    if (PT && S.some(function (r) { return PM[r[0]]; })) {   // 2026-12-27: 조정 대상 차량에 얼마로 내려야 하는지가 없던 것
      return h + '<p class="cbm">' + (by === 8 ? '기준 낙찰가 대비 희망가가 높은' : by === 6 ? '희망가가 높은' : '유찰이 많은') + ' 순 ' + Math.min(10, S.length) + '대' + (PT.due ? ' · 요청 회신 ' + esc(qx_matchup_due(PT)) + '까지' : '') + '</p>' + table(['출품번호', '차종 · 연식', '희망가(만원)', '요청 희망가 이하(만원)', '내릴 금액(만원)', '낙찰가 중앙값(만원)', '중앙값 대비(%)', '유찰(회)', '출품 팀'], S.slice(0, 10).map(function (r) { var z = PM[r[0]] || []; return [r[0], r[1], r[6], z[6] == null ? '없음' : z[6], z[7] == null ? '없음' : z[7], r[7], r[8] === null || r[8] === undefined ? null : (r[8] >= 0 ? '+' : '▼') + Math.abs(r[8]), r[5], r[10]]; }), null, [5, 7]) + src(V.desc);
    }
    h += '<p class="cbm">' + (by === 8 ? '낙찰가 중앙값 대비 희망가가 높은' : by === 6 ? '희망가가 높은' : '유찰이 많은') + ' 순 ' + Math.min(10, S.length) + '대</p>' + table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '중앙값 대비(%)', '판정', '출품 팀'], S.slice(0, 10).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[8] === null || r[8] === undefined ? null : (r[8] >= 0 ? '+' : '▼') + Math.abs(r[8]), r[13], r[10]]; }), null, [0, 5, 7]);
    return h + src(V.desc);
  }
  /* ---------- 2차(2026-12-12): 재무 지표 · 재고 자산 · 예측 정확도 · 규제 · 국제 동향 · 오타 · 두 질문 ---------- */
  function docOf(n) { return KB.docs.filter(function (x) { return x.name === n; })[0]; }
  function linesOf(n) { var d = docOf(n); return d ? (d.LT || (d.LT = d.text.split('\n').map(function (l) { return l.trim(); }))) : []; }
  /* 첫 화면 숫자 묶음을 카드로(주보 · 월보 · 일보 공통): "이름 a / b단위 p%" 줄 */
  function blockDoc(name, re, n, title, keep) {
    var L = linesOf(name), i = -1; for (var k = 0; k < L.length; k++) if (re.test(L[k])) { i = k; break; }
    if (i < 0) return null;
    var cs = [], ex = [];
    var seg = []; for (k = i + 1; k < L.length && k <= i + n; k++) { if (/오른쪽 =|^팀별 /.test(L[k])) break; seg.push(L[k]); }
    seg.forEach(function (l) {
      var pw = l.match(/^(매출이익|영업이익|매출액)\s*입력 대기/);   // 2026-12-24: 재무 확정 전이면 '입력 대기'와 확정 전 예상을 함께
      if (pw) { var px = pw[1] === '매출이익' && L.join('\n').match(/확정 전 예상 ([\d.]+억원)[^\n]*?주 목표 ([\d.]+억원)의 ([\d.]+%)/); cs.push([pw[1], '입력 대기', '', px ? '확정 전 예상 ' + px[1] + ' · 주 목표 ' + px[2] + '의 ' + px[3] : '재무회계팀 확정 전', 'nt']); return; }
      var m = l.match(/^(.+?[^\d,.\s])\s*([\d,.]+) \/ (?:목표 )?([\d,.]+)(대|억원|%)\s*([\d.]+%|[▼▲] ?[\d,.]+(?:%p|대|억원))?$/);
      if (m) { var pc = m[5] || '', ach = /^[\d.]+%$/.test(pc); cs.push([m[1].trim(), m[2] + m[4], pc ? (ach ? '달성률 ' + pc : pc.replace(/\s/g, '')) : '', (/대비/.test(L[i]) ? '비교 ' : '목표 ') + m[3] + m[4], ach ? (parseFloat(pc) >= 100 ? 'up' : 'dn') : /▼/.test(pc) ? 'dn' : pc ? 'up' : 'nt']); return; }
      var pr = [], re2 = /(신규 출품|재출품|내수|수출) ([\d,]+대) · ([\d.]+%)/g, q2; while ((q2 = re2.exec(l))) pr.push(q2[1] + ' ' + q2[2] + '(' + q2[3] + ')');
      if (pr.length && !ex.some(function (e) { return e.indexOf(pr[0]) >= 0; })) ex.push(pr.join(' · '));
    });
    if (keep) { cs = cs.filter(function (c) { return keep.test(c[0]); }); ex = []; }
    if (!cs.length) return null;
    return kp(title || L[i].replace(/\s*\(.*$/, ''), cs, ex.join(' | ')) + src(name);
  }
  function pickCards(html, re) { return html; }
  function weekOrd(r) { var rs = rounds().filter(function (x) { return x[1] === r[1] && x[2] === r[2]; }); return r[2] + '월 ' + (rs.indexOf(r) + 1) + '주차'; }
  var FINW = /매출\s*이익|영업\s*이익|매출액/;
  /* 2026-12-27 새벽 점검(planner-1): 월간보고의 '10월 대비(11월 / 10월)' 줄은 앞이 11월 값이라, 10월을 물으면 11월 값이 큰 숫자로 나오던 것 → 물은 달 값을 큰 숫자로, 마감월은 비교로 */
  function monFinT() {   // 월간보고 전월 비교 표의 재무 금액(마감월 · 앞 달). 첫 화면 '10월 대비' 칸은 회차당 값일 수 있어 월 금액은 이 표에서 읽음
    var M = linesOf('월간보고'), i = M.findIndex(function (l) { return /^지표 · 20\d\d년 \d{1,2}월 · 20\d\d년 \d{1,2}월 · 증감/.test(l); }); if (i < 0) return null;
    var h = M[i].match(/^지표 · (20\d\d)년 (\d{1,2})월 · (20\d\d)년 (\d{1,2})월/), v = {}, n = null, g = function (x) { return +x.replace(/,/g, ''); };
    for (var k = i + 1; k < i + 30 && M[k]; k++) { var m = M[k].match(/^(매출액|매출이익|영업이익)\s*\(억원\) · ([\d,.]+) · ([\d,.]+) ·/), c = M[k].match(/^경매 회차\s*\(회\) · (\d+) · (\d+) ·/); if (m) v[m[1]] = [g(m[2]), g(m[3])]; if (c) n = [+c[1], +c[2]]; }
    return v['매출이익'] && v['영업이익'] && v['매출액'] ? { y: +h[1], m: +h[2], py: +h[3], p: +h[4], v: v, n: n } : null;
  }
  function monFin(mo, q) {   // 물은 달을 큰 숫자로, 다른 달은 비교로(회차당을 물으면 월 금액 ÷ 경매 회차)
    var T = monFinT(); if (!T || (mo !== T.m && mo !== T.p)) return null;
    var per = /회차\s*당/.test(q) && T.n, a = mo === T.m ? 0 : 1, ot = a ? T.m : T.p, f = function (x) { return (Math.round(x * 100 + 1e-6) / 100).toFixed(2); };
    var w = /영업\s*이익/.test(q) && !/매출\s*이익/.test(q) ? '영업이익' : /매출액/.test(q) && !/이익/.test(q) ? '매출액' : '매출이익';
    var cs = ['매출이익', '영업이익', '매출액'].sort(function (x, y) { return (y === w) - (x === w); }).map(function (k) {
      var x = T.v[k].map(function (z, j) { return per ? +f(z / T.n[j]) : z; }), d = Math.round((x[0] - x[1]) * 100) / 100;
      return [(per ? '회차당 ' : '') + k + (k === '매출액' ? '' : '(재무)'), f(x[a]) + '억원', '', ot + '월 ' + f(x[1 - a]) + '억원(' + T.p + '월 대비 ' + (d < 0 ? '▼' : '+') + f(Math.abs(d)) + '억원)', 'nt']; });
    return kp(mo + '월 ' + (per ? '회차당 ' : '') + '재무 실적', cs, '큰 숫자 = ' + mo + '월, 작은 글씨 = ' + ot + '월과 비교' + (per ? ' · 월 금액 ÷ 경매 회차(' + T.m + '월 ' + T.n[0] + '회 · ' + T.p + '월 ' + T.n[1] + '회)' : '')) + src('월간보고 ' + T.m + '월 마감(전월 비교)');
  }
  function finIntent(q, o, Ts) {
    if (!FINW.test(q) || Ts.length) return null;
    if (/팀|예측|오차|정확|적중|1\s*대당|대당|출품대행|자사|유도|구조|공매|kai|매칭|보관|총평|결론|시사점|원인|왜/i.test(q)) return null;
    var LY = +lastDate().slice(0, 4), L = lastDate(), LM = +L.slice(5, 7), R = rounds(), LR = R[R.length - 1], W = linesOf('주간보고'), M = linesOf('월간보고');
    var MT = monFinT(); if (MT && o.month && o.year && o.year !== LY && !/목표|달성|누적|분기|반기/.test(q) && ((o.month === MT.m && o.year === MT.y) || (o.month === MT.p && o.year === MT.py))) return monFin(o.month, q);
    if (/이익률|마진율/.test(q)) return '<p><b>영업이익률 · 매출이익률은 게시 자료에 없습니다.</b> 매출이익 · 영업이익 · 매출액 금액과 목표 대비 달성률은 주간보고 · 월간보고 첫 화면에 있습니다.</p>';
    if ((o.year && o.year !== LY) || /분기|상반기|하반기|연간|연\s*누적|올해\s*(누적|전체|총)|(올해|금년)\s*(매출|영업)/.test(q) || (o.year === LY && !o.month && !o.md)) {
      var mh = blockDoc('주간보고', /^\d+월 누적\s*\(/, 8, '');
      return '<p><b>연 누적 · 분기 · 지난해 매출이익 · 영업이익은 게시 자료에 없습니다.</b> 게시 화면에는 이번 주 · 이번 달 누적(주간보고)과 마감월(월간보고) 값이 있습니다.</p>' + (mh || '');
    }
    if (/예상|다음\s*(경매|회차)/.test(q) || o.latest === 'up') return null;   // 일보 예상 묶음으로
    var rr = findRound(o), wkDoc = W[1] || '', wk = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/);
    if (wk) { if (new RegExp('년 ' + (+wk[1]) + '월 ' + wk[2] + '주차 · 경매').test(wkDoc)) return blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표'); var wr = R.filter(function (x) { return x[1] === LY && x[2] === +wk[1]; })[+wk[2] - 1]; if (!wr) return null; rr = wr; }
    /* 2026-12-23: 경매 저녁(새 회차는 있는데 주간보고는 아직 지난 회차)일 때 — 주간보고의 회차를 물으면 그 첫 화면, 이번 회차를 물으면 재무 확정 전 안내를 먼저 */
    var wm = wkDoc.match(/경매 (\d{1,2})\/(\d{1,2})/), wIs = function (r) { return !!wm && !!r && +wm[1] === +r[0].slice(5, 7) && +wm[2] === +r[0].slice(8, 10); }, wOld = wm && !wIs(LR), ld = (+L.slice(5, 7)) + '/' + (+L.slice(8, 10)), wBlk = function () { return blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표'); };
    if (wOld && wIs(rr)) return wBlk();
    if (wOld && ((rr && rr[0] === LR[0]) || (!wk && !rr && !o.month && /이번\s*주|주보|주간|주\s*목표|회차|경매/.test(q)))) { var dl = linesOf('일간보고').filter(function (l) { return /^매출이익\s*예상.*억원/.test(l); })[0]; return '<p><b>' + ld + ' 경매 주의 매출이익 · 영업이익 · 매출액은 아직 재무 추정 전입니다(경매 다음 날 주간보고에 반영).</b></p>' + (dl ? lst([{ l: dl.replace(/^매출이익\s*예상/, ld + ' 매출이익 예상').replace(/(\))([\d.]+)/, '$1 $2'), d: '일간보고' }]) : '') + '<p>가장 최근 확정 주는 아래와 같습니다.</p>' + wBlk(); }
    if (rr && R.length > 1 && rr[0] === R[R.length - 2][0]) {   // 2026-12-24: 직전 주 = 주간보고 전사 지표 표의 두 번째 값(재무 확정 뒤에는 문장 형식이 달라져 엉뚱한 줄을 읽던 것)
      var pv3 = ['매출이익', '영업이익', '매출액'].map(function (n) { var h = W.join('\n').match(new RegExp('(?:^|\\n)' + n + '\\s*\\(억원\\)\\s*·\\s*([\\d.]+)\\s*·\\s*([\\d.]+)\\s*·')); return h ? [n, h[2] + '억원', '', '', 'nt'] : null; });
      if (pv3.every(Boolean)) return kp(weekOrd(rr) + ' · 경매 ' + md(rr[0]) + ' 재무 추정', pv3) + src('주간보고');
      var fl = W.join('\n').match(new RegExp(weekOrd(rr) + ' 매출이익 ([\\d.]+)억원 · 영업이익 ([\\d.]+)억원')); if (fl) return kp(weekOrd(rr) + ' · 경매 ' + md(rr[0]) + ' 재무 추정', [['매출이익', fl[1] + '억원', '', '', 'nt'], ['영업이익', fl[2] + '억원', '', '', 'nt']]) + src('주간보고'); var pl = W.filter(function (l) { return /매출이익.+억원\s*에서\s*[\d.]+억원/.test(l); })[0]; if (pl) return '<p><b>' + md(rr[0]) + ' 회차 주(' + weekOrd(rr) + ') 재무 실적 · 이번 주와 비교</b></p>' + lst([{ l: pl, d: '주간보고(직전 주 대비)' }]); }
    if (rr && rr[0] !== LR[0]) { var q2 = weekOrd(rr) + ' 주보 ' + (q.match(FINW) || ['매출이익'])[0].replace(/\s/g, ''); return docAnswer(q2, parse(q2)); }   // 지난 회차 = 보관 주보
    if (rr || /이번\s*주|주보|주간|주\s*목표|회차|경매/.test(q) && !o.month) return blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표');
    if (o.month && o.month !== LM) {
      if (MT && !/목표|달성/.test(q) && (!o.year || o.year === LY)) { var m2 = monthsIn(q), in2 = m2.length > 1 && m2.every(function (z) { return z === MT.m || z === MT.p; });
        if (o.month === MT.p && (m2.length < 2 || in2)) return monFin(in2 || /대비|비교|차이|보다/.test(q) ? MT.m : MT.p, q);
        if (o.month === MT.m && (in2 || (m2.length < 2 && /매출액|회차\s*당|전월|전달|지난\s*달\s*(?:대비|보다)|대비|비교/.test(q)))) return monFin(MT.m, q); }
      if (M[1] && new RegExp('(^|[^\\d])' + o.month + '월 마감').test(M[1])) return ((blockDoc('월간보고', /^\d+월 마감 · 경매/, 8, (M[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 월 목표') || '') + (/매출액|대비|전월|비교/.test(q) ? (blockDoc('월간보고', /^\d+월 대비\s*\(/, 7, (M[11] || '').replace(/\s*\(.*$/, '')) || '') : '')) || null;
      var q3 = o.month + '월 마감 월보 ' + (q.match(FINW) || ['매출이익'])[0].replace(/\s/g, ''), pm = M[1] && new RegExp('전월\\(' + o.month + '월\\)').test(M[1]) ? blockDoc('월간보고', new RegExp('^' + o.month + '월 대비'), 6, (M[11] || '').replace(/\s*\(.*$/, '') + ' · 마감월 / ' + o.month + '월') : null;
      if (pm && !/목표|달성/.test(q)) return pm;
      return docAnswer(q3, parse(q3));
    }
    var a = blockDoc('주간보고', /^\d+월 누적\s*\(/, 8, LM + '월 누적 · 실적 / 월 목표'), b = !/누적|이번\s*달|\d+\s*월|당월|월\s*목표/.test(q) ? blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표') : null;
    return (b || '') + (a || '') || null;
  }
  /* 재고 자산(ERP 재고 · 재무 평가액 · 월말 예측) */
  function invIntent(q) {
    if (!/재고/.test(q) || /유찰|판정|가격\s*조정|회원\s*부족|kai|라이브|매칭|주보|월보|보관/i.test(q)) return null;
    if (!/erp|자산|억|금액|평가|월말|연말|예측|\d+\s*일|기간별|매입\s*원가|원가|재출품\s*\d|3\s*회\s*이상|얼마야|얼마$/i.test(q)) return null;
    var L = linesOf('일간보고'), head = L.filter(function (l) { return /^재고 자산 현황ERP 재고/.test(l); })[0]; if (!head) return null;
    var m = head.match(/ERP 재고 ([\d,]+대) · ([\d.]+억원)\((.+?)\) · 이번 회차 출품 ([\d,]+대) · ([\d.]+억원)/), fv = L.filter(function (l) { return /^재무 재고 평가액\(/.test(l); })[0], pd = L.filter(function (l) { return /^예측\(점선\)/.test(l); })[0], r3 = L.filter(function (l) { return /재출품 3회 이상 재고/.test(l); })[0];
    if (!m) return null;
    var fm = fv && fv.match(/재무 재고 평가액\((.+?)\) ([\d.]+억원)/), pm = pd && pd.match(/(\d+\/\d+) 월말 ([\d.]+억원)\(범위 (.+?)\)/), r3m = r3 && r3.match(/재출품 3회 이상 재고 ([\d,]+대) · ([\d.]+억원)/);
    var c = [['ERP 재고(매입원가)', m[2], '', m[1] + ' · ' + m[3], 'nt'], ['이번 회차 출품 재고', m[5], '', m[4], 'nt']];
    if (fm) c.push(['재무 재고 평가액(' + fm[1] + ')', fm[2], '', '', 'nt']);
    if (pm) c.push([pm[1] + ' 월말 예측', pm[2], '', '범위 ' + pm[3] + '억원', 'nt']);
    if (!pm) { var wl = linesOf('주간보고').filter(function (l) { return /\(예측\)/.test(l); })[0], wp = wl && wl.match(/(\d+\/\d+)\((월말|연말)\) · ERP 재고 ([\d.]+억원)\s*\(예측\)/); if (wp) c.push([wp[1] + ' ' + wp[2] + ' 예측(주간보고)', wp[3], '', 'ERP 재고 매입원가 기준', 'nt']); }
    if (r3m) c.push(['재출품 3회 이상 재고', r3m[2], '', r3m[1], 'nt']);
    return kp('재고 자산 현황', c, '유찰 재고(판정별 대수)는 "유찰 재고"로 물어 주세요.') + src('일간보고 재고 자산 현황');
  }
  /* 예측 정확도 */
  /* 2026-12-27: 예측통계 정기점검 글자가 바뀌어도(경매일 '12/23' · 빼기 '\u2212' · 누적 '4회 중 2회' · 최신 회차부터) 한 가지 모양으로 맞춰 읽음 */
  var PRDK = null, PRDL = null;
  function predL() {
    var L = linesOf('일간보고 예측통계 정기점검'); if (PRDK === L) return PRDL;
    var LD = lastDate(), lim = Date.parse(LD) + 14 * 864e5, at = [], row = [], d2 = function (v) { return ('0' + v).slice(-2); }, bl = function (v) { return /결과 전|기록 전|확정 전/.test(v || '') ? '' : (v || ''); };
    var out = L.map(function (l, i) {
      l = l.replace(/\u2212/g, '-');
      if (/^(낙찰대수|매출이익|출품대수) · 평균 오차 [\d.]+%/.test(l)) return l.replace(/평균 오차 ([\d.]+%)/g, '$1').replace(/3% 이내 (\d+)회 중 (\d+)회/g, '3% 이내 $2/$1회').replace(/평균 ([\d.]+%) (높게|낮게) 예상/g, function (a, b, c) { return '부호 ' + (c === '높게' ? '+' : '-') + b; });
      var m = l.match(/^(\d{1,2})\/(\d{1,2})(?:\s*\(([^)]*)\))? · (\d{1,2})\/(\d{1,2}) · ([\d,]+ \/ .+)$/); if (!m) return l;
      var y = +LD.slice(0, 4) + 1; while (Date.parse(y + '-' + d2(m[1]) + '-' + d2(m[2])) > lim) y--;
      var c = m[6].replace(/\s*·\s*$/, '').split(' · '), iso = y + '-' + d2(m[1]) + '-' + d2(m[2]);
      at.push(i); row.push(iso + '(' + d2(m[4]) + '-' + d2(m[5]) + ')' + (m[3] ? ' ' + m[3] : '') + ' · ' + [c[0], bl(c[1]), c[2], bl(c[3]), /잠정/.test(c[2] || '') ? '경매 당일(잠정)' : '다음 날 집계', c[4], bl(c[5]), bl(c[6]), bl(c[7])].join(' · ') + ' ·'); return l;
    });
    row.sort(); at.forEach(function (i, k) { out[i] = row[k]; });
    PRDK = L; PRDL = out; return out;
  }
  function predIntent(q, o) {
    if (/(예측|예상).{0,8}(잘\s*맞|맞고\s*있|틀려|틀리|틀린|빗나가|안\s*맞)/.test(q) && !/오차|정확도/.test(q)) q = q + ' 정확도';
    if (/(예측|예상).{0,10}(3\s*%|목표)/.test(q) && /달성|맞췄|맞춰|됐|했|여부|어때/.test(q) && !/오차|정확도/.test(q)) q = q + ' 정확도';   // 2026-12-18 08:41 점검   // 2026-12-16 04시 점검
    if (!/적중|맞았|맞췄|빗나|틀렸|정확도|오차|화요일\s*일보|예상\s*(대비|이랑|과|하고)\s*실제|예측\s*(이|은)?\s*(어때|어떤|얼마나|성적|결과)|3\s*%\s*(안|이내|미만)/.test(q)) return null;
    var L = predL(); if (!L.length) return null;
    var cs = L.filter(function (l) { return /평균 오차\(최근/.test(l); }).map(function (l) { var m = l.match(/^(.+?평균 오차)\((.+?)\)([\d.]+%)(.*)$/); return m ? [m[1], m[3], '', m[2] + ' · ' + m[4], /달성/.test(m[4]) && !/미달/.test(m[4]) ? 'up' : 'dn'] : null; }).filter(Boolean);
    var rows = L.filter(function (l) { return /^20\d\d-\d\d-\d\d\(/.test(l); }).map(function (l) { return cells(l); }), rr = findRound(o);
    if (rr) { var hit = rows.filter(function (c) { return c[0].indexOf(rr[0]) === 0; }); if (hit.length) rows = hit; }
    if (/8\s*개?\s*회차|여덟\s*(?:개\s*)?회차/.test(q)) { var c8 = L.filter(function (l) { return /^(낙찰대수|매출이익|출품대수) · [\d.]+% · 3% 이내/.test(l); }).map(function (l) { var p = l.split(' · ').filter(Boolean); return [p[0] + ' 평균 오차', p[4], '', '최근 8개 회차 · 3% 이내 ' + p[5].replace('3% 이내 ', '') + ' · 목표 3% 미만', parseFloat(p[4]) < 3 ? 'up' : 'dn']; }); if (c8.length) cs = c8; }
    var h = kp('화요일 일보 예상 대비 실제 · ' + (L[1] || '').split(' · ')[0], cs);
    try {   // 2026-12-16 04시 점검: 누적 성적(최근 4 · 8 · 12개 회차 평균 오차 · 3% 안 회차 수)
      var cu = L.filter(function (l) { return /^(낙찰대수|매출이익|출품대수) · [\d.]+% · 3% 이내/.test(l); }).map(function (l) {
        var p = l.split(' · ').filter(Boolean); return [p[0], p[1], p[2].replace('3% 이내 ', ''), p[4], p[5].replace('3% 이내 ', ''), p[7], p[8].replace('3% 이내 ', '')]; });
      var c3 = cells(L.filter(function (l) { return /^항목 · 최근 4개 회차 · 최근 8개 회차 · /.test(l); })[0] || '')[3] || '최근 12개 회차';
      if (cu.length) h += table(['항목', '최근 4개 회차 평균 오차', '3% 안(최근 4개)', '최근 8개 회차 평균 오차', '3% 안(최근 8개)', c3 + ' 평균 오차', '3% 안(' + c3.replace(/\(.*$/, '').replace(/ 회차$/, '') + ')'], cu, null, [2, 4, 6]);
    } catch (e) {}
    h += table(['경매일(예상 기준일)', '출품 예상 / 실제(대)', '오차', '낙찰 예상 / 실제(대)', '오차', '매출이익 예상 / 확정(억원)', '오차'], rows.slice(-6).map(function (c) { return [c[0], c[1], c[2], c[3], c[4], c[6], c[7]]; }), null, [1, 2]);
    return h + src('일간보고 예측통계 정기점검(+ = 높게 예상, − = 낮게 예상)');
  }
  /* 국가 + 규제 → 환경모니터의 그 국가 줄 */
  var REGW = /규제|인증|관세|재활용|수입\s*금지|금지|연식\s*제한|몇\s*년식|상황\s*허가|폐차세|유틸|통관|면세|세율|우핸들|수수료\s*인상|제재|완화|강화|풀렸/;
  function regIntent(q) {
    if (!REGW.test(q) && !/라마단|연휴|일정/.test(q)) return null;
    var L = linesOf('수출시장 환경모니터'); if (!L.length) return null;
    var hits = countriesHit(q).map(cname); if (/두바이/.test(q)) hits.push('UAE'); if (/러시아/.test(q)) hits.push('EAEU');
    if (hits.length) {
      var ls = L.filter(function (l, i) { return l.length >= 12 && l.length <= 420 && !/^\[\d+\]/.test(l) && hits.some(function (n) { return l.indexOf(n) >= 0; }) && (REGW.test(l) || /\d{4}-\d\d|시행|예정|연장|인상|폐지|중단|봉쇄/.test(l)); }), seen = {};
      ls = ls.filter(function (l) { if (seen[l]) return false; seen[l] = 1; return true; }).slice(0, 7);
      if (ls.length) return '<p><b>' + esc(hits[0]) + ' 수출 규제 · 동향</b></p>' + lst(ls.map(function (l) { return { l: l, d: '수출시장 환경모니터' }; }));
    }
    if (/라마단|연휴|일정/.test(q)) { var key = (q.match(/라마단|설\s*연휴|추석|노루즈|연휴/) || [''])[0].replace(/\s/g, ' '), out = [];
      L.forEach(function (l, i) { if (key && l.indexOf(key) >= 0 && l.length < 120 && /\d\d\.\d\d\.\d\d/.test(L[i - 1] || '')) out.push({ l: L[i - 1] + ' · ' + l, d: '수출시장 환경모니터 다가오는 일정' }); });
      if (out.length) return '<p><b>' + esc(key) + ' 일정</b></p>' + lst(out.slice(0, 4)); }
    if (/몇\s*(개|건|나라)|건수|현황|요약/.test(q)) { var sm = L.filter(function (l) { return /강화\s*\d+/.test(l) && /완화\s*\d+/.test(l); })[0]; if (sm) return '<p><b>수출 규제 현황</b></p>' + lst([{ l: sm, d: '수출시장 환경모니터' }]); }
    return null;
  }
  /* 오타 바로잡기: 자모 한두 개만 다른 낱말을 표준 낱말로(게시 화면에 실제로 있는 낱말은 건드리지 않음) */
  function jamo(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i) - 0xAC00; if (c < 0 || c > 11171) { o += s[i]; continue; } o += String.fromCharCode(0x1100 + Math.floor(c / 588), 0x1161 + Math.floor(c % 588 / 28)) + (c % 28 ? String.fromCharCode(0x11A7 + c % 28) : ''); } return o; }
  function lev(a, b, mx) { if (Math.abs(a.length - b.length) > mx) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
  var VOC = null, ALLT = null, FXC = {};   /* 2026-12-22 FXC: 같은 낱말은 한 번만 계산(답 속도) */
  function fixTypos(s) {
    if (!VOC) { VOC = ['출품영업', '법인영업', '플랫폼매입', '시너지', '낙찰률', '낙찰', '출품', '매출이익', '영업이익', '매출액', '유찰', '재고', '수출', '공매', '환율', '달성률', '회원사', '점유율', '목표', '유찰재고'].concat(ctable().rows.map(cname).filter(function (n) { return n.length >= 2 && !/미확정|기타/.test(n) && n.indexOf(' ') < 0; })).map(function (w) { return [w, jamo(w)]; }); ALLT = KB.docs.map(function (d) { return d.text; }).join('\n'); }
    return s.split(' ').map(function (tok) { return Object.prototype.hasOwnProperty.call(FXC, tok) ? FXC[tok] : (FXC[tok] = fix1(tok)); }).join(' ');
    function fix1(tok) {
      var m = tok.match(/^([가-힣]{2,7})([^가-힣]*)$/); if (!m) return tok;
      var w = m[1], tries = [w, strip(w)].filter(function (x, i, a) { return x.length >= 2 && a.indexOf(x) === i; });
      for (var t = 0; t < tries.length; t++) { var x = tries[t]; if (VOC.some(function (v) { return x === v[0]; }) || BASIC.test(x) || STOP.test(x) || ALLT.indexOf(x) >= 0) return tok; }
      for (t = 0; t < tries.length; t++) { var x2 = tries[t], jx = jamo(x2), best = null;
        VOC.forEach(function (v) { if (v[0].length !== x2.length) return; var d = lev(jx, v[1], 2); if (d <= (x2.length >= 4 ? 2 : 1) && (!best || d < best[1])) best = [v[0], d]; });
        if (best) return best[0] + w.slice(x2.length) + m[2]; }
      return tok;
    }
  }
  /* 주제 가르기(두 질문 나누기 · 모호한 질문 판별용) */
  function topicOf(p) {
    return /유찰|재고|판정|가격\s*조정|회원\s*부족/.test(p) ? 'stock' : /환율|달러|루블|엔화|금리|국고채|유가|두바이유|운임|scfi/i.test(p) ? 'intl' : /공매/.test(p) ? 'pub' : /경매장|점유율|글로비스|오토벨|케이카|롯데|시장/.test(p) ? 'mkt' : FINW.test(p) ? 'fin' : (countriesHit(p).length || /수출|국가|나라|권역/.test(p)) ? 'ex' : teamsHit(p).length ? 'team' : /출품|낙찰|실적|회차|경매\s*결과/.test(p) ? 'round' : '';
  }
  function splitTwo(q) {
    if (/비교|대비|차이|보다|vs/i.test(q)) return null;
    var m = q.match(/^(.+?)(?:\s*(?:이랑|랑|하고|그리고|및)\s+|\s*,\s*|(?<=[가-힣])(?:와|과)\s+)(.+)$/); if (!m) return null;
    var a = m[1].trim(), b = m[2].trim(), ta = topicOf(a), tb = topicOf(b);
    if (!ta || !tb || ta === tb || a.length < 2 || b.length < 2) return null;
    if (ta === 'team' && tb === 'round' || ta === 'round' && tb === 'team') return null;
    var per = q.match(PERW); if (per) { if (!PERW.test(a)) a = per[0] + ' ' + a; PERW.lastIndex = 0; if (!PERW.test(b) && /round|team|fin/.test(tb)) b = per[0] + ' ' + b; PERW.lastIndex = 0; }
    return [a, b];
  }
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function norm2(s) {   // 1차 norm 앞에 도는 말투 정리
    s = s.replace(/^.*연말\s*까지\s*(출품|낙찰)?\s*목표\s*(?:얼마|몇\s*대)?\s*남\S*.*$/, function (x, k) { return '12월 ' + (k || '') + ' 목표'; });   // 2026-12-21 22:41
    s = s.replace(/^(ㅇㅇ|ㅇㅋ|응|네|넵|예|오케이|ok|okay)[\s,.!]+/i, '그럼 ').replace(/요번\s*달/g, '이번달').replace(/요번\s*주/g, '이번주').replace(/저저번\s*주|저지난\s*주/g, '지지난주');
    s = s.replace(/(재고|유찰)(?=몇)/g, '$1 ').replace(/몇대/g, '몇 대 ').replace(/^수출\s*(현황|실적|어때|요약)?\s*[?？]*$/, '수출 낙찰 몇대');
    s = s.replace(/this\s*month|mtd/gi, '이번달').replace(/last\s*week/gi, '지난주').replace(/last\s*month/gi, '지난달').replace(/this\s*week/gi, '이번주').replace(/ytd/gi, '올해 누적').replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/gi, function (x, a) { return MON[a.toLowerCase()] + '월'; });
    s = s.replace(/(\d{1,2}\s*월)\s*w\s*([1-5])\b|(\d{1,2}\s*월)\s*([1-5])\s*w\b/gi, function (x, a, b, c, d) { return (a || c) + ' ' + (b || d) + '주차'; });
    s = s.replace(/매익/g, '매출이익').replace(/영익/g, '영업이익').replace(/(^|[^a-z])op(?![a-z])/gi, '$1영업이익').replace(/(^|[^a-z])gp(?![a-z])/gi, '$1매출이익').replace(/매출(?!\s*(이익|액|에누리|총))\s*(은|는|이)?\s*(얼마|찍|어때|몇)/g, '매출액 $3');
    s = s.replace(/(돈\s*(을)?\s*)?얼마\s*(나)?\s*(벌었|남겼|남았)(어요|습니까|어|냐|나|니|지|노)?/g, '매출이익 ').replace(/출대/g, '출품대행').replace(/매입\s*대행/g, '출품대행').replace(/출품\s*유도/g, '유도').replace(/자사\s*출품/g, '자사');
    s = s.replace(/미낙찰\s*물량|남은\s*물량|안\s*팔린\s*물량|유찰\s*물량/g, '유찰 재고 ').replace(/한은\s*금리/g, '기준금리').replace(/연준|fed(?![a-z])|미\s*금리/gi, '미국 기준금리').replace(/3\s*년물/g, '국고채 3년').replace(/국제동향|거시\s*지표/g, '국제 동향').replace(/운임\s*지수|해운\s*운임/g, '운임 SCFI').replace(/원\s*루블|루블\s*환율/g, '루블').replace(/엔\s*환율|엔화/g, '엔화 원/100엔');
    s = s.replace(/폐차세|재활용세|유틸세|유틸리제이션/g, '재활용수수료').replace(/업계\s*1\s*(위|등)/g, '경매장 점유율 순위').replace(/(우리|저희|자사)\s*(점유율|순위)/g, '코오롱 $2');
    return s;
  }
  function pubDetail(q) {   // 공매 응찰 · 입찰 · 최종 낙찰률 · 출품처
    if (!/공매/.test(q)) return null;
    if (/\d{1,3}\s*회(?!원)/.test(q) || /(?:^|[^\d])(1[0-2]|[1-9])\s*월/.test(q) || /(제일|가장)\s*(많|적|높|낮)/.test(q)) return null;   // 2026-12-14: 회차 · 월 · 순위는 공매 회차별 표(ansPub)로
    var L = linesOf('일간보고'), i0 = -1, k; for (k = 0; k < L.length; k++) if (/^전체 공매 출품/.test(L[k])) { i0 = k; break; }
    if (i0 < 0) return null;
    if (/응찰|입찰|최종|참여\s*회원/.test(q)) { var ls = L.slice(i0, i0 + 8).filter(function (l) { return /^(전체 공매 출품|최종 낙찰률|응찰|입찰)/.test(l); }).map(function (l) { return { l: l.replace(/^(전체 공매 출품|최종 낙찰률\s*\(공매 \+ 경매\)|응찰 회원|입찰 · [\d~]+회차)/, '$1 '), d: '일간보고 공매 현황' }; }); if (ls.length) return '<p><b>공매 현황(누적)</b></p>' + lst(ls); }
    var hit = null; L.forEach(function (l) { var c = cells(l); if (!hit && c.length >= 4 && c[0].length >= 2 && q.indexOf(c[0]) >= 0 && !/회차|합계|공매/.test(c[0]) && /^\d+$/.test(c[1]) && /^\d+$/.test(c[2]) && /^\d+$/.test(c[3]) && +c[1] === +c[2] + +c[3]) hit = c; });
    if (hit) return kp(hit[0] + ' 공매(누적)', [['출품', hit[1] + '대', '', '', 'nt'], ['낙찰', hit[2] + '대', '', '낙찰률 ' + (Math.round(+hit[2] / (+hit[1] || 1) * 1000) / 10).toFixed(1) + '%', 'nt'], ['유찰', hit[3] + '대', '', '', 'nt']]) + src('일간보고 공매 출품처별 출품 · 낙찰');
    return null;
  }
  function mixIntent(q) {   // 신규 출품 · 재출품 구성
    var mq = q.match(/(\d{1,2})\s*월(?!\s*\d)/), MT = KB.tables['회차별 신규 출품'];   // 2026-12-25: 'N월 신규 출품 몇 대' = 그 달 회차 합
    if (mq && MT && /(신규\s*출품|재출품)\s*(?:은|는|이|가|차량|대수)?\s*(?:몇|대수|얼마|비중|비율|총|합)/.test(q) && !/차수|팀별|낙찰률|재고|공매|주보|월보|마감|보관|주차|회차당|평균|작년|전년|대비|비교|202[45]/.test(q) && !teamsHit(q).length) {
      var mr = MT.rows.filter(function (r) { return +r[0].slice(0, 4) === LYR() && +r[0].slice(5, 7) === +mq[1]; }), ms = mr.reduce(function (a, r) { return [a[0] + r[1], a[1] + r[2], a[2] + r[3]]; }, [0, 0, 0]);
      if (mr.length) return kp(LYR() + '년 ' + +mq[1] + '월 출품 구성 · ' + mr.length + '개 회차', [['신규 출품', n0(ms[1]) + '대', p1(ms[1] / ms[0] * 100), '', 'nt'], ['재출품', n0(ms[2]) + '대', p1(ms[2] / ms[0] * 100), '', 'nt'], ['출품', n0(ms[0]) + '대']]) + table(['경매일', '출품(대)', '신규 출품(대)', '재출품(대)'], mr.map(function (r) { return [md(r[0]), r[1], r[2], r[3]]; })) + src(MT.desc); }
    if (!/(재출품|신규\s*출품|신규)\s*(은|는|이|가)?\s*(비중|비율|몇|대수|얼마)|출품\s*구성|\d{1,2}\s*\/\s*\d{1,2}\S*\s*신규\s*출품/.test(q) || /차수|팀별|낙찰률|재고|공매|\d+\s*월|주보|월보|마감|보관/.test(q) || teamsHit(q).length) return null;
    var dm = q.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/), NT = KB.tables['회차별 신규 출품'];
    if (dm && NT) {   // 2026-12-24: 날짜를 집어 물으면 그 회차
      var nr = NT.rows.filter(function (r) { return +r[0].slice(5, 7) === +dm[1] && +r[0].slice(8) === +dm[2]; })[0];
      if (nr) return '<p><b>' + md(nr[0]) + ' 신규 출품 ' + n0(nr[2]) + '대(' + p1(nr[2] / nr[1] * 100) + ') · 재출품 ' + n0(nr[3]) + '대(' + p1(nr[3] / nr[1] * 100) + ')</b></p><p>출품 ' + n0(nr[1]) + '대</p>' + src(NT.desc);
    }
    function pick(name, idx) { var L = linesOf(name).filter(function (l) { return /^출품 구성/.test(l); })[idx]; var m = L && L.match(/신규 출품 ([\d,]+대) · ([\d.]+%).*?재출품 ([\d,]+대) · ([\d.]+%)/); return m ? '신규 출품 ' + m[1] + '(' + m[2] + ') · 재출품 ' + m[3] + '(' + m[4] + ')' : null; }
    var D = linesOf('일간보고'), W = linesOf('주간보고'), out = [], a = pick('일간보고', 0), b = pick('주간보고', 0), c = pick('주간보고', 1);
    if (a) out.push({ l: (D.filter(function (l) { return /^\d+월 \d주차 · 경매일/.test(l); })[0] || '다음 경매').replace(/\s*\(.*$/, '') + ' — ' + a, d: '일간보고' });
    if (b) out.push({ l: (W[3] || '').replace(/\s*\(.*$/, '') + ' — ' + b, d: '주간보고' });
    if (c) out.push({ l: (W[12] || '').replace(/\s*\(.*$/, '') + ' — ' + c, d: '주간보고' });
    return out.length ? '<p><b>출품 구성(신규 출품 · 재출품)</b></p>' + lst(out) : null;
  }
  /* 2026-12-24: 출품 구조 분석은 화면 기본 회차(가장 최근) 값이므로 답에 회차를 적고, 다른 날짜를 물으면 그 화면에서 회차를 고르라고 알림 */
  function structIntent(q) {
    var h = structIntent0(q); if (!h && /^\s*(?:최근\s*)?출품\s*전문점\s*출품(?:대수|\s*대수|\s*몇\s*대)?\s*[?]?\s*$/.test(q)) { var d0 = docOf('출품 구조 분석'), m0 = d0 && d0.text.match(/출품전문점([\d,]+)대([\d.]+)%/); if (m0) h = '<p><b>출품전문점 출품 ' + m0[1] + '대</b></p><p>그중 출품대행 ' + m0[2] + '%</p>' + src('출품 구조 분석'); }
    if (!h) return h; var d = docOf('출품 구조 분석'), m = d && d.text.match(/(\d{1,2}\/\d{1,2}) 회차/), a = q.match(/(\d{1,2})\s*(?:\/|월\s*)(\d{1,2})(?:일)?/); if (!m) return h;
    var ask = a ? +a[1] + '/' + +a[2] : /올해|연간|누적|전체|이번\s*달|지난\s*달|\d월/.test(q) ? '그 기간' : '';
    h = h.replace('<p><b>', '<p><b>' + m[1] + ' 회차 · '); return ask && ask !== m[1] ? h + '<p>' + esc(ask) + ' 값은 출품 구조 분석 화면에서 회차나 기간을 고르면 볼 수 있습니다.</p>' : h;
  }
  function structIntent0(q) {   // 출품 구조 분석 낱말
    if (/오토핸즈\s*오토인사이드/.test(q) && /유찰/.test(q)) return null;   // 2026-12-23: 출품처 이름(오토핸즈 오토인사이드 …)의 유찰 재고
    if (!/출품대행|(^|\s)유도|헤이딜러|엔카|오토인사이드|성약\s*수수료|매입\s*경로|자사\s*(비중|출품|낙찰)|출품\s*구분|법인(?:\s*영업)?\s*공매\s*비중|면제\s*추정|면제/.test(q) && !/(출품전문점|FC|출품전문인)\S*\s*자사/.test(q)) return null;
    var d = docOf('출품 구조 분석'); if (!d) return null;
    // 2026-12-16 06시 점검: 업체 구분별 출품대행 비중 · 법인 공매 비중 · 성약수수료 면제 추정 금액은 그 줄을 바로 답함
    var L0 = d.text.split('\n').map(function (l) { return l.trim(); });
    var seg = (q.match(/출품\s*전문점|출품\s*전문인|FC/i) || [''])[0].replace(/\s/g, '');
    var segK = /자사/.test(q) && !/출품대행/.test(q) ? '자사' : '출품대행';
    if (seg && /출품대행|자사/.test(q) && /비중|비율|몇\s*%|퍼센트|달성률|얼마/.test(q)) {
      var i0 = L0.indexOf('업체 구분별 출품대행 비중'), hit = null;
      if (i0 >= 0) for (var j = i0 + 1; j < Math.min(L0.length, i0 + 6); j++) { var mm = L0[j].match(/^(출품전문점|FC|출품전문인\(개인\))([\d,]+)대([\d.]+)%(?:([\d.]+)%)?$/); if (mm && mm[1].indexOf(seg.toUpperCase() === 'FC' ? 'FC' : seg) === 0) { hit = mm; break; } }
      if (hit && segK === '자사' && !hit[4]) return '<p><b>' + esc(hit[1]) + ' 자사 출품은 이번 회차에 없습니다.</b></p>' + lst([{ l: hit[1] + ' 출품 ' + hit[2] + '대 중 출품대행 ' + hit[3] + '%', d: '출품 구조 분석' }]);
      if (hit && segK === '자사') return '<p><b>' + esc(hit[1]) + ' 자사 비중 ' + hit[4] + '%</b></p>' + lst([{ l: hit[1] + ' 출품 ' + hit[2] + '대 중 자사 ' + hit[4] + '% · 출품대행 ' + hit[3] + '%', d: '출품 구조 분석' }]);
      if (!hit && i0 >= 0) return '<p><b>이번 회차 자료에는 ' + esc(seg) + '의 출품이 없습니다.</b></p><p>업체 구분별 비중은 출품이 있던 구분만 나옵니다. 지난 기간은 출품 구조 분석 화면에서 월간이나 2026년 전체를 고르면 볼 수 있습니다.</p>' + src('출품 구조 분석');
      if (hit) return '<p><b>' + esc(hit[1]) + ' 출품대행 비중 ' + hit[3] + '%</b></p>' + lst([{ l: hit[1] + ' 출품 ' + hit[2] + '대 중 출품대행 ' + hit[3] + '%' + (hit[4] ? ' · 자사 ' + hit[4] + '%' : ''), d: '출품 구조 분석' }]);
    }
    if (/법인(?:\s*영업)?\s*공매\s*비중/.test(q)) { var lp = L0.filter(function (l) { return /^법인 공매 비중[\d.]+%/.test(l); })[0]; if (lp) { var mp = lp.match(/^법인 공매 비중([\d.]+%)([\d,]+대)/); return '<p><b>법인 공매 비중 ' + mp[1] + '</b></p>' + lst([{ l: '법인영업 거래처 차량 중 공매 ' + mp[2] + ' · ' + mp[1], d: '출품 구조 분석' }]); } }
    var org = (q.replace(/코오롱\s*인증\s*중고차(\(시너지\))?/g, '코인중').match(/코인중|법인\s*협력점|경공매|출품\s*전문점|출품\s*전문인|(^|\s)FC/i) || [''])[0].replace(/\s/g, '');
    if (org && /면제/.test(q)) { var io = L0.indexOf('성약수수료 면제 현황 · 출품처 × 출품구분'), oi = -1; for (var k2 = io + 1; io >= 0 && k2 < L0.length; k2++) { if (L0[k2].indexOf(org.toUpperCase() === 'FC' ? 'FC' : org) === 0) { oi = k2; break; } } var mo = oi >= 0 && (L0[oi + 1] || '').match(/^([\d.]+억원)/); if (mo) return '<p><b>' + esc(L0[oi]) + ' 성약수수료 면제 추정 ' + mo[1] + '</b></p>' + lst([{ l: L0[oi] + ' 청구 검토 대상 면제 추정 ' + mo[1] + '(VAT 별도)', d: '출품 구조 분석' }]); }
    if (/면제\s*추정/.test(q)) { var lm = L0.filter(function (l) { return /^면제 추정 금액[\d.]+억원/.test(l); })[0]; if (lm) { var m2 = lm.match(/^면제 추정 금액([\d.]+억원)(.*)$/); return '<p><b>성약수수료 면제 추정 금액 ' + m2[1] + '</b></p>' + lst([{ l: '면제 추정 금액 ' + m2[1] + (m2[2] ? ' · ' + m2[2] : '') + '(VAT 별도)', d: '출품 구조 분석' }]); } }
    var kw = (q.match(/출품대행|유도|자사|헤이딜러|엔카|오토인사이드|성약\s*수수료/) || [''])[0].replace(/\s/g, ''), tm = teamsHit(q)[0], seen = {};
    var ls = kw ? d.text.split('\n').map(function (l) { return l.trim(); }).filter(function (l) { if (l.length > 220 || l.length < 6 || !/\d/.test(l) || l.replace(/\s/g, '').indexOf(kw) < 0 || seen[l]) return false; seen[l] = 1; return true; }) : [];
    if (tm) { var t1 = ls.filter(function (l) { return l.indexOf(tm[0].replace(/\(.*$/, '')) >= 0; }); if (t1.length) ls = t1; }
    if (ls.length) return '<p><b>출품 구조 분석 · ' + esc(kw) + '</b></p>' + lst(ls.slice(0, 6).map(function (l) { return { l: l, d: '출품 구조 분석' }; }));
    return ansDocs(q.replace(TEAMW, ' ').replace(/비율/g, '비중'), [d]) || summ(d, '출품 구조 분석 첫 화면 핵심 내용입니다.');
  }
  /* ---------- 3차(2026-12-13): 국내 경매장 시장 세부 · 회원 · 총평 ---------- */
  var MKN = [[/글로비스|오토벨/i, '현대글로비스'], [/케이카|k\s*-?\s*car|kg\s*모빌|(?:^|[^가])케이지/i, 'KG모빌리티'], [/롯데/, '롯데오토옥션'], [/sk\s*렌터카|에스케이|sk\s*오토|(^|\s)sk(\s|$)/i, 'SK렌터카오토옥션'], [/오토핸즈/, '오토핸즈'], [/오토플러스/, '오토플러스'], [/카옥션/, '카옥션'], [/대구/, '대구경매장'], [/코오롱|당사|우리|저희|자사|오토허브/, '코오롱오토옥션']];
  function mkData() {
    var L = linesOf('국내 경매장 시장'), D = { L: L, ytd: [], yr: [], wk: {}, wkh: [] }, i, c;
    for (i = 0; i < L.length; i++) {
      var m1 = L[i].match(/^경매장 · (20\d\d년 [\d~]+월) · (20\d\d년 [\d~]+월) · 증감/);
      if (m1) { D.yt = m1[1]; D.yp = m1[2]; for (var z = i + 2; z < L.length && (c = cells(L[z])).length >= 10; z++) D.ytd.push(c); }
      if (/^경매장 · 2023년 · 2024년 · 2025년/.test(L[i])) { D.yrs = cells(L[i]).slice(1).map(function (x) { return parseInt(x, 10); }); for (var z2 = i + 2; z2 < L.length && (c = cells(L[z2])).length >= 10; z2++) D.yr.push(c); }
      var m2 = L[i].match(/^(출품대수|낙찰대수|낙찰률)\s*\((대|%)\)$/);
      if (m2 && /^경매장 · /.test(L[i + 1] || '')) { D.wkh = cells(L[i + 1]).slice(1); var rows = []; for (var z3 = i + 2; z3 < L.length && (c = cells(L[z3])).length >= D.wkh.length + 1 && !/^경매장/.test(c[0]); z3++) rows.push(c); D.wk[m2[1]] = rows; }
    }
    return D;
  }
  function num(x) { return parseFloat(String(x).replace(/,/g, '')); }
  function cumP() {   // 회원사 분석 수출 누적의 [시작일, 끝일](build_data.py가 넣은 값, 없으면 회차 표로 짐작)
    var P = (ctable() || {}).per; if (P && P.length === 2) return P; var y0 = +(KB.tables['국가별 월별 낙찰'] || {}).year || 2026, r0 = rounds().filter(function (r) { return r[1] === y0; })[0]; return [r0 ? r0[0] : lastDate().slice(0, 4) + '-01-01', lastDate()]; }
  function cumY() { var P = cumP(), a = P[0].slice(0, 4), b = P[1].slice(0, 4); return a === b ? b + '년' : a + '.' + qx_market_md(P[0]) + '~' + b + '.' + qx_market_md(P[1]); }
  function cumR() { var P = cumP(); return rounds().filter(function (r) { return r[0] >= P[0] && r[0] <= P[1]; }); }   // 누적 기간의 전사 회차
  function cumT() { return cumY() + ' 누적'; }   // 2026-12-27: 회원사 분석 수출 값은 해가 바뀌어도 2026.1/7부터 이어서 셈
  function LYR() { return +lastDate().slice(0, 4); }
  function mktIntent(q, o) {
    if (/차이|격차|비교|얼마나\s*(?:높|낮|많|적|앞|뒤)/.test(q) && !/전년|작년|시장\s*(?:평균|전체)|\d\s*월|주간|속보/.test(q)) { var nmK = MKN.filter(function (k) { return k[0].test(q); }); if (nmK.length === 1 && nmK[0][1] !== '코오롱오토옥션') q += ' 코오롱오토옥션'; }
    if (!/시장|업계|경매장|점유율|글로비스|오토벨|케이카|k\s*-?\s*car|롯데|sk\s*렌터카|에스케이|오토핸즈|오토플러스|카옥션|협회/i.test(q) || /수출\s*시장|환경\s*모니터|규제|kai|라이브|유찰|재고|공매|주보|월보|일보|4\s*주\s*평균|대구\s*(지점|매장)/i.test(q)) return null;
    var D = mkData(); if (!D.ytd.length) return null;
    var names = MKN.filter(function (a) { return a[0].test(q); }).map(function (a) { return a[1]; }), all = !names.length;
    if (names.length === 1 && names[0] === '코오롱오토옥션' && !/시장|업계|경매장|점유율|순위|몇\s*(위|등)/.test(q)) return null;
    function pick(rows) { return rows.filter(function (r) { return all ? !/합계/.test(r[0]) : names.some(function (n) { return r[0].indexOf(n) === 0; }); }); }
    var tot = D.ytd.filter(function (r) { return /합계/.test(r[0]); })[0], S = src('국내 경매장 시장(한국자동차경매협회 회원사 9개 집계)');
    var met = /낙찰률/.test(q) ? 'r' : /점유율|비중/.test(q) ? 's' : /낙찰/.test(q) ? 'w' : /출품|물량|규모/.test(q) ? 'e' : '';
    // ① 지난 연도(2023~2025)
    var y = (q.match(/20(2[3-5])\s*년/) || [])[0]; y = y ? parseInt(y, 10) : 0;
    if (!y && /(?:^|\s)(?:작년|지난해|전년도)(?=\s|에|의|도|$)/.test(q) && !/대비|비교|보다|같은|동기|올해|증감|늘|줄|올랐|떨어/.test(q)) y = LYR() - 1;   // 2026-12-25: '작년 롯데 출품대수' = 작년 연간 값
    if (y && D.yrs && D.yrs.indexOf(y) >= 0) { var k = D.yrs.indexOf(y) * 3 + 1, rs = (all ? D.yr : D.yr.filter(function (r) { return names.some(function (n) { return r[0].indexOf(n) === 0; }) || /합계/.test(r[0]); }));
      var ord = D.yr.filter(function (r) { return !/합계/.test(r[0]) && r[k] !== '-'; }).sort(function (a, b) { return num(b[k]) - num(a[k]); });
      return '<p><b>' + y + '년 경매장별 출품 · 점유율 · 낙찰률</b></p>' + table(['경매장', '출품(대)', '출품 점유율(%)', '낙찰률(%)', '출품 순위(위)'], rs.map(function (r) { var rk = ord.indexOf(r); return [r[0], r[k], r[k + 1], r[k + 2], rk >= 0 ? rk + 1 : '-']; }), null, []) + S; }
    // ② 특정 주(M/D 주) · 최근 주
    var wm = q.match(/(\d{1,2})\s*\/\s*(\d{1,2})/), wi = -1;
    if (wm) wi = D.wkh.indexOf(+wm[1] + '/' + (+wm[2]) + ' 주');
    if (wm && wi < 0 && D.wkh.length) { var best = 99; D.wkh.forEach(function (h, i) { var a = h.match(/(\d+)\/(\d+)/), d = (+wm[1] - a[1]) * 31 + (+wm[2] - a[2]); if (d >= 0 && d < 7 && d < best) { best = d; wi = i; } }); }
    if (wi < 0 && /최근\s*주|이번\s*주|지난\s*주|주간|속보|최근 회차|요즘|어때/.test(q) && !/누적|올해|연간/.test(q)) wi = 0;
    if (wi >= 0 && D.wk['출품대수']) { var E = D.wk['출품대수'], W2 = D.wk['낙찰대수'] || [], R2 = D.wk['낙찰률'] || [];
      var rows = E.filter(function (r) { return all || /합계/.test(r[0]) || names.some(function (n) { return r[0].indexOf(n) === 0; }); }).map(function (r) { var w = W2.filter(function (x) { return x[0] === r[0]; })[0], rr = R2.filter(function (x) { return x[0] === r[0]; })[0], e = num(r[wi + 1]), wv = w ? num(w[wi + 1]) : NaN; return [r[0], r[wi + 1], w ? w[wi + 1] : '-', rr ? rr[wi + 1] : (e ? (Math.round(wv / e * 1000) / 10).toFixed(1) : '-')]; });
      if (met === 'r' && (HI.test(q) || LO.test(q))) rows = rows.filter(function (r) { return !/합계/.test(r[0]); }).sort(function (a, b) { return (LO.test(q) ? 1 : -1) * (num(b[3]) - num(a[3])); });
      return '<p><b>' + esc(D.wkh[wi]) + ' 경매장별 출품 · 낙찰 · 낙찰률(협회 주간 속보)</b></p>' + table(['경매장', '출품(대)', '낙찰(대)', '낙찰률(%)'], rows, null, []) + S; }
    // ③ 순위(제일 높은 · 낮은 · 많은)
    if ((HI.test(q) || LO.test(q) || /순위|몇\s*(위|등)|1\s*(위|등)|순서/.test(q)) && (all || /순위|몇\s*(위|등)/.test(q))) { var col = met === 'r' ? 3 : met === 's' ? 2 : 1, lab = ['', '출품(대)', '출품 점유율(%)', '낙찰률(%)'][col];
      var so = D.ytd.filter(function (r) { return !/합계/.test(r[0]); }).sort(function (a, b) { return (LO.test(q) && !/순위/.test(q) ? -1 : 1) * (num(b[col]) - num(a[col])); });
      var cs = so.slice(0, 3).map(function (r, i) { return [(i + 1) + '위 ' + r[0], r[col] + (col === 1 ? '대' : '%'), '', '출품 ' + r[1] + '대 · 점유율 ' + r[2] + '% · 낙찰률 ' + r[3] + '%', 'nt']; });
      var me = so.filter(function (r) { return /코오롱/.test(r[0]); })[0];
      return kp(D.yt + ' 경매장 ' + lab.replace(/\(.*/, '') + ' ' + (LO.test(q) && !/순위/.test(q) ? '낮은' : '높은') + ' 순', cs, me ? '코오롱오토옥션 ' + (so.indexOf(me) + 1) + '위(' + me[col] + (col === 1 ? '대' : '%') + ') · 9개 경매장 중' : '') + table(['순위(위)', '경매장', '출품(대)', '출품 점유율(%)', '낙찰률(%)'], so.map(function (r, i) { return [i + 1, r[0], r[1], r[2], r[3]]; }), null, []) + S; }
    // ④ 경매장 하나 · 둘 · 시장 전체
    var sel = pick(D.ytd);
    if (!all && sel.length) { var dfh = ''; if (sel.length === 2 && /차이|격차|비교|얼마나/.test(q)) { var kc = /점유율/.test(q) ? 2 : /낙찰률|낙찰율/.test(q) ? 3 : /출품/.test(q) ? 1 : 0, sA = sel.filter(function (r) { return /코오롱/.test(r[0]); })[0] || sel[0], sB = sel.filter(function (r) { return r !== sA; })[0]; if (kc) { var dv = Math.round((num(sA[kc]) - num(sB[kc])) * 10) / 10, un = kc === 1 ? '대' : '%p'; dfh = '<p><b>' + esc(sA[0]) + ' ' + ['', '출품', '출품 점유율', '낙찰률'][kc] + ' ' + sA[kc] + (kc === 1 ? '대' : '%') + '로 ' + esc(sB[0]) + ' ' + sB[kc] + (kc === 1 ? '대' : '%') + (dv ? '보다 ' + (kc === 1 ? n0(Math.abs(dv)) : Math.abs(dv).toFixed(1)) + un + (kc === 1 ? (dv > 0 ? ' 많습니다.' : ' 적습니다.') : dv > 0 ? ' 높습니다.' : ' 낮습니다.') : '와 같습니다.') + '</b></p>'; } } var ord2 = D.ytd.filter(function (r) { return !/합계/.test(r[0]); }).sort(function (a, b) { return num(b[1]) - num(a[1]); });
      return dfh + sel.map(function (r) { return kp(r[0] + ' · ' + D.yt + ' 누적', [['출품', r[1] + '대', r[7].replace(/\s/g, '') + '대', '전년 같은 기간 ' + r[4] + '대 · 출품 ' + (ord2.indexOf(r) + 1) + '위', /▼/.test(r[7]) ? 'dn' : 'up'], ['출품 점유율', r[2] + '%', r[8].replace(/\s/g, '') + '%p', '전년 ' + r[5] + '%', /▼/.test(r[8]) ? 'dn' : 'up'], ['낙찰률', r[3] + '%', r[9].replace(/\s/g, '') + '%p', '전년 ' + r[6] + '% · 시장 ' + (tot ? tot[3] : '') + '%', /▼/.test(r[9]) ? 'dn' : 'up']]); }).join('') + S; }
    if (tot && /시장|업계|전체|합계|규모/.test(q)) { var me2 = D.ytd.filter(function (r) { return /코오롱/.test(r[0]); })[0], wkl = D.L.filter(function (l) { return /^협회 주간\(속보\) 발표/.test(l); })[0];
      return kp('국내 경매장 시장 · ' + D.yt + ' 누적', [['시장 출품', tot[1] + '대', tot[7].replace(/\s/g, '') + '대', '전년 같은 기간 ' + tot[4] + '대', /▼/.test(tot[7]) ? 'dn' : 'up'], ['시장 낙찰률', tot[3] + '%', tot[9].replace(/\s/g, '') + '%p', '전년 ' + tot[6] + '%', /▼/.test(tot[9]) ? 'dn' : 'up']].concat(me2 ? [['코오롱오토옥션 출품 점유율', me2[2] + '%', me2[8].replace(/\s/g, '') + '%p', '출품 ' + me2[1] + '대 · 전년 ' + me2[5] + '%', /▼/.test(me2[8]) ? 'dn' : 'up'], ['코오롱오토옥션 낙찰률', me2[3] + '%', '', '시장 ' + tot[3] + '% 대비 ' + (Math.round((num(me2[3]) - num(tot[3])) * 10) / 10).toFixed(1) + '%p', 'nt']] : []), wkl ? wkl.replace(/ · 주 = .*$/, '') : '') + S; }
    return null;
  }
  function topIntent(q) {   // 2026-12-21 공급 부족 차량 리스트(주력 · 강세 · 안정 · 유망 차종)
    var T = KB.tables['공급 부족 차량 리스트']; if (!T) return null;
    // 2026-12-24: '공급 부족 1위 · 제일 많이 팔리는 공급 부족 차' = 초회 낙찰이 가장 많은 차종부터
    if (/공급\s*부족/.test(q) && /1\s*위|제일|가장|순위/.test(q)) { var TR = T.rows.slice().sort(function (a, b) { return b[2] - a[2]; }).slice(0, 5); return '<p><b>공급 부족 차종 · 초회 낙찰 많은 순</b></p>' + table(['차종 · 연식', '초회 차량 낙찰 (대)', '초회 차량 (대)', '초회 차량 낙찰률 (%)', '연속 낙찰 (회차)'], TR.map(function (r) { return [r[1], n0(r[2]), n0(r[3]), p1(r[4]), r[5]]; })) + src(T.desc); }
    var G = ['8주 연속 차종', '6주 연속 차종', '4주 연속 차종', '2주 연속 차종'], g = G.filter(function (x) { return q.indexOf(x) >= 0 || q.indexOf(x.replace(' 차종', '')) >= 0 && /차종/.test(q); })[0];
    if (!g && !/공급\s*부족\s*(차량|리스트|차)|(물량|공급)(이|가)?\s*(모자란|부족한|달리는)\s*(차종|차량|차|모델)/.test(q)) return null;
    var R = T.rows.filter(function (r) { return !g || r[0] === g; }); if (/내수|수출/.test(q)) { var m = /내수/.test(q) ? '내수' : '수출'; R = R.filter(function (r) { return r[6] === m; }); }
    var qn = q.replace(/\s+/g, ''), one = T.rows.filter(function (r) { return qn.indexOf(String(r[1]).replace(/\s+/g, '')) >= 0; });   // 2026-12-22: 차종 · 연식을 집어 물으면 그 차종만
    if (one.length) { one.sort(function (a, b) { return b[1].length - a[1].length; }); var o = one[0]; return kp('공급 부족 차량 리스트 · ' + o[1], [['초회 차량 낙찰률', p1(o[4]), n0(o[2]) + ' / ' + n0(o[3]) + '대', '낙찰 / 초회 차량', 'nt'], ['연속 낙찰', o[5] + '회차', '', o[0], 'nt'], ['낙찰 많은 쪽', o[6]]]) + src(T.desc); }
    var cnt = G.filter(function (x) { return T.rows.some(function (r) { return r[0] === x; }); }).map(function (x) { return x + ' ' + n0(T.rows.filter(function (r) { return r[0] === x; }).length) + '종'; }).join(' · ');
    return '<p><b>' + esc((g || '공급 부족 차량 리스트') + ' ' + n0(R.length) + '종') + '</b> · ' + esc(cnt) + '</p>' + table(['구분', '차종 · 연식', '초회 차량 낙찰 (대)', '초회 차량 (대)', '초회 차량 낙찰률 (%)', '연속 낙찰 (회차)'], R.map(function (r) { return [r[0], r[1], n0(r[2]), n0(r[3]), p1(r[4]), r[5]]; })) + src(T.desc);
  }
  function mdY(na) { return na && na.y && na.y !== kst().y ? na.y + '.' + ('0' + na.mo).slice(-2) + '.' + ('0' + na.dd).slice(-2) + '(' + WD[new Date(na.iso + 'T00:00:00').getDay()] + ')' : na ? na.t : ''; }   // 2026-12-28: 12/30 저녁부터 다음 경매가 '1/6(수)'로만 나와 해를 알 수 없던 것
  function rosterIntent(q) {   // 2026-12-15 회원 명부 현황(전체 · 활성 · 비활성 · 출품 회원)
    if (!/활성|비활성|참여\s*기록|명부|가입\s*신청|전체\s*회원사|출품\s*회원|낙찰\s*회원\s*(몇|수)/.test(q) || /차종|연식|리스트|목록|누구|어디|상사/.test(q)) return null;
    var T = KB.tables['회원 명부 현황']; if (!T) return null;
    var k = /수출/.test(q) ? '수출' : /내수/.test(q) ? '내수' : '전체', r = T.rows.filter(function (x) { return x[0] === k; })[0]; if (!r) return null;
    // 2026-12-27: 비율은 MATCH-UP 회원 현황 화면과 같게 표시값 합이 100.0%가 되도록 끝수가 큰 순으로 올림(가입 신청 중 2.3 → 2.4%)
    var pv = [4, 5, 6, 7].map(function (i) { return r[2] ? r[i] / r[2] * 1000 : 0; }), pf = pv.map(Math.floor), pl = 1000 - pf.reduce(function (s, v) { return s + v; }, 0);
    if (r[4] + r[5] + r[6] + r[7] === r[2]) [0, 1, 2, 3].sort(function (a, b) { return (pv[b] - pf[b]) - (pv[a] - pf[a]); }).slice(0, Math.max(0, pl)).forEach(function (i) { pf[i]++; }); else pf = pv.map(Math.round);
    var pc = function (v) { var i = [4, 5, 6, 7].filter(function (c) { return r[c] === v; })[0]; return r[2] && i ? (pf[i - 4] / 10).toFixed(1) + '%' : ''; };
    return kp((k === '전체' ? '' : k + ' ') + '회원사 ' + n0(r[1]) + '개소 · 낙찰 회원 ' + n0(r[2]) + ' · 출품 회원 ' + n0(r[3]) + '개소',
      [['활성 회원', n0(r[4]) + '개소', pc(r[4])], ['비활성 회원', n0(r[5]) + '개소', pc(r[5])], ['경매 참여 기록이 없는 회원', n0(r[6]) + '개소', pc(r[6])], ['가입 신청 중인 회원', n0(r[7]) + '개소', pc(r[7])]],
      '활성 = 최근 3개월 경매 참여 또는 낙찰 · 주간보고 총회원(회원운영팀 주간 보고)과 기준일이 다를 수 있음') + (function () { var f = k === '전체' && /비활성/.test(q) ? (docOf('매칭테이블 첫 화면') || { text: '' }).text.replace(/\s+/g, ' ') : '', a = f.match(/비활성 회원사 ([\d,]+)개소 연락 남은 ([\d,]+)대/), o = f.match(/팀별 할 일 · (\d+\/\d+) 오더/); return a && o ? '<p>MATCH-UP 프로젝트 ' + o[1] + ' 오더에서 연락할 비활성 회원사는 <b>' + a[1] + '개소</b>입니다(안내할 유찰 차량 ' + a[2] + '대).</p>' : ''; })() + src(T.desc);
  }
  function memIntent(q) {   // 회원 수 · 신규 · 탈퇴 · 경매 참여(주간보고 회원 탭)
    if (!/회원/.test(q) || /모집|가입\s*유치|상사|리스트|목록/.test(q) || !(/신규\s*회원|회원\s*(신규|가입)|탈퇴|총\s*회원|전체\s*회원|경매\s*참여|참여\s*회원|순증/.test(q) || (!/회원사/.test(q) && /회원\s*(수|몇)|몇\s*(개|명|곳)/.test(q))) || countriesHit(q).length || /내수/.test(q) || /수출|국가|나라|부족|공매|응찰|kai|매칭|낙찰\s*회원사/i.test(q)) return null;
    var L = linesOf('주간보고'), ls = L.filter(function (l) { return /^(총회원총회원|경매 참여참여 회원|참여 대비 낙찰경매 참여)/.test(l); }).map(function (l) { return { l: l.replace(/^(총회원|경매 참여|참여 대비 낙찰)/, '$1 — '), d: '주간보고 회원' }; });
    var mc = memCards(L); if (mc) return mc;   // 2026-12-14 사용자 지시: 회원 수는 카드로 한눈에(총회원 · 참여 · 낙찰 · 수출 · 내수)
    return ls.length ? '<p><b>회원 현황 · ' + esc((L[3] || '').replace(/\s*\(.*$/, '')) + '</b></p>' + lst(ls) : null;
  }
  function memCards(L) {
    var t = L.join('\n'), wk = (L[3] || '').replace(/\s*\(.*$/, ''), nn = function (x) { return +String(x).replace(/,/g, ''); };
    var tm = t.match(/총회원\s*([\d,]+)개소,\s*(\d+월\s*\d주차)\s*([\d,]+)개소 대비[^·]*·\s*월 목표\s*([\d,]+)개소/), nt = t.match(/신규\s*(\d+)개소,\s*탈퇴\s*(\d+)개소/);
    var pm = t.match(/경매 참여\s*([\d,]+)개소\((\d+월\s*\d주차)\s*([\d,]+)개소\)\s*중 낙찰\s*([\d,]+)개소\(([\d.]+)%/);
    if (!tm || !pm) {   // 2026-12-24: 이번 주 회원 값 입력 전이면 지난 주차 값으로
      var lw = KB.tables['회원 현황 지난 주차'], z = lw && lw.rows[0], pj = t.match(/(?:W\d|\d주차) 총회원 ([\d,]+)개소, 실시간 참여 ([\d,]+)개소/); if (!z || !/입력 대기/.test(t)) return null;
      var dz = z[1] - z[3], ez = KB.docs.map(function (d) { return d.text; }).join('\n').match(/수출 회원사\s*([\d,]+)개소/);
      return kp('회원 현황 · ' + z[0], [['총회원', n0(z[1]) + '개소', dz > 0 ? '+' + dz + '개소' : dz < 0 ? '▼' + (-dz) + '개소' : '변동 없음', '신규 ' + z[5] + '개소 · 탈퇴 ' + z[6] + '개소 · 월 목표 ' + n0(z[4]) + '개소']].concat(pj ? [['실시간 참여 회원', pj[2] + '개소', '', '']] : []).concat(ez ? [['수출 회원사(올해 낙찰)', ez[1] + '개소', '', '']] : []), wk + ' 값은 회원운영팀 입력 전입니다') + src('주간보고 회원 현황');
    }
    var all = KB.docs.map(function (d) { return d.text; }).join('\n'), ex = all.match(/수출 회원사\s*([\d,]+)개소/), dm = all.match(/내수 회원사\s*([\d,]+)개소/);
    var d1 = nn(tm[1]) - nn(tm[3]), d2 = nn(pm[1]) - nn(pm[3]), sg = function (d) { return d > 0 ? '+' + d.toLocaleString() + '개소' : d < 0 ? '▼' + (-d).toLocaleString() + '개소' : '변동 없음'; };
    var cards = [['총회원', tm[1] + '개소', sg(d1), '월 목표 ' + tm[4] + '개소' + (nt ? ' · 신규 ' + nt[1] + '개소 · 탈퇴 ' + nt[2] + '개소' : '')],
      ['경매 참여 회원', pm[1] + '개소', sg(d2), pm[2] + ' ' + pm[3] + '개소 대비'],
      ['낙찰 회원', pm[4] + '개소', '', '참여 회원의 ' + pm[5] + '%']];
    if (ex) cards.push(['수출 회원사', ex[1] + '개소', '', '올해 낙찰 기준(회원사 분석)', 'nt']);
    if (dm) cards.push(['내수 회원사', dm[1] + '개소', '', '올해 낙찰 기준(회원사 분석)', 'nt']);
    return kp('회원 현황 · ' + wk, cards, '총회원 · 참여 · 낙찰 = 주간보고 회원 현황' + (ex ? ', ' + (dm ? '수출 · 내수' : '수출') + ' 회원사 = 회원사 분석' : '')) + src('주간보고 회원 현황 · 회원사 분석');
  }
  function teamWhyMon(q, Ts) {   // 2026-12-15: 팀 + 마감월 + 원인 = 월간보고 팀 패널의 원인 · 액션(이번 달은 일보 답 그대로)
    if (Ts.length !== 1 || !/왜|원인|이유|부진|미달\s*(한|했|인|난)/.test(q)) return null;
    var m = q.match(/(1[0-2]|[1-9])\s*월/); if (!m || /주차|회차|\d\s*\/\s*\d/.test(q)) return null;
    var L = linesOf('월간보고'), t = Ts[0][0], nm = /FC/i.test(t) ? 'FC' : /시너지|인증/.test(t) ? '코오롱인증중고차' : t, i, hit = -1, any = 0;
    for (i = 0; i < L.length; i++) if (L[i].indexOf(nm) === 0 && L[i].indexOf('매출이익 달성률') > 0) { any = 1; if (L[i].indexOf(m[1] + '월 누적 실적') > 0) { hit = i; break; } }
    if (hit < 0) { if (!any || +m[1] === +lastDate().slice(5, 7)) return null; var mm = (L.join(' ').match(/(\d+)월 누적 실적/) || [])[1]; return tk(m[1] + '월 팀별 원인은 지금 게시된 월간보고(' + (mm || '') + '월 마감)에 없습니다. "' + m[1] + '월 마감 월보 ' + nm + '"처럼 물으면 지난 보관본에서 찾습니다.'); }
    var out = [{ l: L[hit].replace(/\d+월 누적 실적.*$/, '').replace(nm, nm + ' · '), d: '월간보고' }], j, lab = '';
    for (j = hit + 1; j < Math.min(hit + 14, L.length); j++) { if (/매출이익 달성률/.test(L[j])) break; if (/^(원인|액션)$/.test(L[j])) { lab = L[j]; continue; } if (lab) { out.push({ l: lab + ' — ' + L[j], d: '월간보고' }); lab = ''; } }
    return out.length > 1 ? '<p><b>' + esc(nm) + ' · ' + m[1] + '월 실적 원인 · 액션</b></p>' + lst(out) : null;
  }
  function whyIntent(q, Ts) {   // 전사 총평 · 원인 · 시사점(주간보고 결론)
    if (Ts.length || !/왜|원인|이유|총평|결론|시사점|분석해|진단/.test(q) || /월보|월간|일보|일간|보관|\d+\s*월|국가|수출\s*규제|환율|금리|재고|유찰|공매|경매장|시장/.test(q)) return null;
    var L = linesOf('주간보고'), a = L.filter(function (l) { return /^결론[^ ·]/.test(l); })[0], b = L.filter(function (l) { return /^시사점[^ ]/.test(l); })[0], out = [];
    if (a) out.push({ l: a.replace(/^결론/, '결론 — '), d: '주간보고' }); if (b) out.push({ l: b.replace(/^시사점/, '시사점 — '), d: '주간보고' });
    return out.length ? '<p><b>' + esc((L[3] || '').replace(/\s*\(.*$/, '')) + ' 결론 · 시사점</b></p>' + lst(out) : null;
  }
  function pre(q, o) {
    if (/kai|라이브|카이(?!엔)/i.test(q) && /몇|대수|재고|차량|얼마나/.test(q) && !/업체|조건|순위|기준/.test(q)) {
      try { var KL = linesOf('KAI 라이브 옥션'), kc = []; KL.forEach(function (l) { var m = l.match(/^(유찰 재고\s*\(FC · 코인중\)|업체 조건 차종에 해당하는 차|조건 일치 업체가 1개소 이상인 차|확인 필요만 있는 차)\s*([\d,]+)대$/); if (m) kc.push([m[1], m[2] + '대']); });
        if (kc.length) return kp('KAI 라이브 옥션 재고 선별', kc, (KL[1] || '').split(' · ')[0]) + src('KAI 라이브 옥션'); } catch (e) {}
    }
    if (/내수/.test(q) && !/수출|회원사|회원|주보|월보|일보|보관|예상|재고|유찰|kai|매칭|공매/i.test(q) && /낙찰|몇\s*대|대수|비중|비율|얼마/.test(q) && !teamsHit(q).length) { try { return ansExportTotal(q, o); } catch (e) {} }
    var Ts = teamsHit(q), T = Ts[0], LY = +lastDate().slice(0, 4), i, sp = span(q, o);
    var docish = /주보|월보|일보|주간\s*보고|월간\s*보고|일간\s*보고|보관|공매|재고|유찰|kai|라이브|매칭|환경\s*모니터|출품\s*구조/i.test(q);
    for (i = 0; i < NODATA.length; i++) if (NODATA[i][0].test(q) && !(NODATA[i][2] && NODATA[i][2].test(q))) return '<p><b>' + NODATA[i][1] + (((NODATA[i][1].charCodeAt(NODATA[i][1].length - 1) - 0xAC00) % 28) > 0 ? '은' : '는') + ' 게시 자료에 없습니다.</b></p><p>카봇(KAA BOT)은 ERP에 게시된 화면의 숫자(출품 · 낙찰 · 낙찰률 · 팀 실적 · 매출이익 · 수출 국가 · 유찰 재고 · 공매 · 시장)로 답합니다.</p>';
    if (o.year && o.year > LY) return '<p><b>' + o.year + '년 자료는 아직 게시 자료에 없습니다.</b></p><p>실적 · 목표는 ' + LY + '년까지 있습니다(자료 범위 ' + rounds()[0][0] + ' ~ ' + lastDate() + '). ' + LY + '년 값이 필요하면 "' + (T ? T[0] + ' ' : '') + LY + '년 목표"처럼 물어 주세요.</p>';
    if (o.year === 2023 && !o.month && !o.md && !docish && !Ts.length && /출품|낙찰|점유율|실적/.test(q)) { try { var y23 = mktIntent('코오롱오토옥션 경매장 2023년', {}); if (y23) return '<p>회차별 자료는 2024년 1월부터라, 2023년은 협회 월간 집계의 연간 값으로 답합니다.</p>' + y23; } catch (e) {} }
    if (o.year && o.year < 2024 && !docish && !/경매장|시장|협회|점유율|환율|금리|유가/.test(q)) return '<p><b>' + o.year + '년 자료는 게시 자료에 없습니다.</b></p><p>회차별 출품 · 낙찰은 2024년 1월부터 있습니다.</p>';
    if (/달러|환율|루블|엔화|금리|국고채|유가|두바이유|운임|scfi|국제\s*동향/i.test(q) && !Ts.length && !REGW.test(q)) return null;
    var pd0 = pubDetail(q); if (pd0) return pd0;
    var sx0 = structIntent(q); if (sx0) return sx0;
    var mx0 = mixIntent(q); if (mx0) return mx0;
    var mk0 = mktIntent(q, o); if (mk0) return mk0;
    var me0 = memIntent(q); if (me0) return me0;
    try { var twm = teamWhyMon(q, Ts); if (twm) return twm; } catch (e) {}
    var wy0 = whyIntent(q, Ts); if (wy0) return wy0;
    if (/오늘\s*(은|이)?\s*(날짜|며칠|몇\s*일|무슨\s*요일)|지금\s*몇\s*일/.test(q)) { var nd = new Date(Date.now() + 9 * 36e5), ds = nd.toISOString().slice(0, 10); return '<p><b>오늘은 ' + ds.slice(0, 4) + '년 ' + (+ds.slice(5, 7)) + '월 ' + (+ds.slice(8, 10)) + '일(' + '일월화수목금토'[nd.getUTCDay()] + ')입니다.</b> 가장 최근 경매 회차는 ' + md(lastDate()) + '입니다.</p>'; }
    if (!Ts.length && (o.md || /지난\s*주|전\s*주/.test(q)) && !o.year && /보다|대비/.test(q) && /늘|줄|올랐|떨어|빠졌|많|적|어때|차이/.test(q) && !/국가|나라|수출|매출|이익|목표|환율|금리/.test(q)) { var Rr = rounds(), r0 = findRound(o), rl = Rr[Rr.length - 1]; if (r0 && r0[0] === rl[0] && Rr.length > 1) { rl = r0; r0 = Rr[Rr.length - 2]; }   /* 2026-12-14: 이번 주 경매 전에는 '지난주보다' = 최근 회차와 그 앞 회차 비교 */
      if (r0 && r0[0] !== rl[0]) { var rc = ansPeriodCmp(null, { t: md(r0[0]), f: function (d) { return d === r0[0]; } }, { t: md(rl[0]), f: function (d) { return d === rl[0]; } }); if (rc) return rc; } }
    var p0 = predIntent(q, o); if (p0) return p0;
    var iv0 = invIntent(q); if (iv0) return iv0;
    var rg0 = regIntent(q); if (rg0) return rg0;
    var st0 = stockIntent(q, o); if (st0) return st0;
    var ex0 = exportIntent(q, o); if (ex0) return ex0;
    if (!docish) for (i = 0; i < NOORG.length; i++) if (NOORG[i][0].test(q) && !T && /실적|출품|낙찰|목표|달성|성적|어때/.test(q)) {
      var da = docAnswer(q, o);
      return '<p><b>' + NOORG[i][1] + eun28(NOORG[i][1]) + ' 출품 실적을 집계하는 단위가 아닙니다.</b> 출품 · 낙찰 실적은 출품영업 · FC · 법인영업 · 플랫폼매입 · 코오롱인증중고차(시너지) 5개 팀 기준입니다.</p>' + (typeof da === 'string' && da ? '<p class="cbm">게시 화면에서 ' + NOORG[i][1].replace(/팀$/, '') + ' 글자가 든 줄은 아래와 같습니다.</p>' + da : '');
    }
    if (!Ts.length && FINW.test(q) && !/지난|보관|\d\s*주차|저번|전주|원인|왜|총평|결론|시사점|팀/.test(q)) {
      if (/주보|주간\s*보고/.test(q)) { var wb = blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (linesOf('주간보고')[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표'); if (wb) return wb + (blockDoc('주간보고', /^\d+월 누적\s*\(/, 8, '월 누적 · 실적 / 월 목표') || ''); }
      if (/월보|월간\s*보고/.test(q)) { var q9 = q.replace(/월보|월간\s*보고/g, ' ').trim(), o9 = parse(q9); if (!o9.month) { var MM = (linesOf('월간보고')[1] || '').match(/(\d+)월 마감/); if (MM) { q9 = MM[1] + '월 ' + q9; o9 = parse(q9); } } var mb9 = finIntent(q9, o9, []); if (mb9) return mb9; }
    }
    if (docish) return null;
    var fi0 = finIntent(q, o, Ts); if (fi0) return fi0;
    if (T && /영업\s*이익|매출액/.test(q)) { var Bn = whichBoard(q, o), hb = Bn && ansBoardTeam(T, Bn, q); return '<p><b>팀별 영업이익 · 매출액은 게시 자료에 없습니다.</b> 팀 단위로는 출품 · 낙찰 · 매출이익까지 게시됩니다(영업이익 · 매출액은 전사 값만).</p>' + (hb || ''); }
    if (T && /팀장|담당자|책임자|누구|리더/.test(q) && !/실적|출품|낙찰|목표/.test(q.replace(TEAMW, ' '))) return '<p><b>' + esc(T[0]) + ' · ' + (LEAD[T[0]] || '법인영업 김지훈 팀장 소속 분류') + '</b></p>' + src('조직 표기(주간보고 · 일간보고 팀별 성적표)');
    var goal = /목표|달성|미달|매출\s*이익|1\s*대당|대당|원인|왜|이유|신규\s*출품\s*(비중|률)/.test(q), fut = /예상|다음\s*(경매|회차)/.test(q) || o.latest === 'up';
    // 팀 하나 + 예상 · 주 목표 · 매출이익 · 1대당 · 원인 → 팀 성적표
    if (Ts.length === 1 && (fut || (goal && !(/목표|달성/.test(q) && !/주\s*목표|이번\s*주|지난\s*주|회차|경매|매출\s*이익|원인|왜|이유|1\s*대당|대당/.test(q)) && !/연간|올해|년\s*목표|목표\s*대수/.test(q)))) {
      var B = whichBoard(q, o), h1 = B && ansBoardTeam(T, B, q);
      if (h1) return h1;
    }
    if (Ts.length === 1 && /목표|달성/.test(q) && !/영업\s*이익|매출액/.test(q)) { var h2 = ansTarget(T, o), MB = board('월간보고'); if (h2) return (o.month && MB && new RegExp('(^|[^\\d])' + o.month + '월 마감').test(MB.t) ? (ansBoardTeam(T, MB, q) || '') : '') + h2; }
    // 팀 여러 개 · 팀 전체의 목표 · 매출이익 · 1대당
    if (!T && /팀/.test(q) && /매출\s*이익|달성/.test(q) && o.md && !/영업\s*이익|매출액/.test(q)) {   // 2026-12-17: 날짜 + 팀별 매출이익 = 주간보고 팀별 표(게시본 · 보관본)
      var rG = findRound(o), gG = rG && teamGP('r', +rG[0].slice(0, 4), rG[0]);
      if (gG && gG.m) { var nmG = Object.keys(gG.m), sG = 0, tG = 0; nmG.forEach(function (k) { sG += gG.m[k][0]; tG += gG.m[k][1]; });
        return '<p><b>' + md(rG[0]) + ' 회차 팀별 매출이익 · 주 목표 대비</b></p>' + table(['팀', '매출이익(억원)', '주 목표(억원)', '달성률(%)'], nmG.map(function (k) { return [k, gG.m[k][0].toFixed(2), gG.m[k][1].toFixed(2), gG.m[k][2] + '%']; }).concat([['합계', sG.toFixed(2), tG.toFixed(2), tG ? Math.round(sG / tG * 100) + '%' : '-']]), [0, 0, 0, 0]) + src(md(rG[0]) + ' 회차 · ' + gG.s); }
    }
    if (!T && /팀/.test(q) && goal && !/영업\s*이익|매출액/.test(q) && !/목표\s*대수|연간/.test(q)) { var B2 = whichBoard(q, o); if (B2) return ansBoardAll(B2, q); }
    if (!T && /팀|어디|어느/.test(q) && /1\s*대당|대당/.test(q)) { var B3 = whichBoard(q, o); if (B3) return ansBoardAll(B3, q); }
    // 팀 순위
    if (!T && (/팀|조직|부서/.test(q)) && (HI.test(q) || LO.test(q) || /어디|어느/.test(q)) && !/국가|나라|수출|경매장|목표|달성/.test(q)) return ansTeamRank(q, o);
    // 여러 팀 비교
    if (Ts.length >= 2 && !goal) return ansTeamCmp(Ts, q, o);
    if (Ts.length >= 2 && goal) { var B4 = whichBoard(q, o); if (B4) { var hh = Ts.map(function (t) { return ansBoardTeam(t, B4, q); }).filter(Boolean).join(''); if (hh) return hh; } }
    // 기간 두 개 비교(팀 또는 전사)
    var ms = monthsIn(q), cmpw = /대비|비교|보다|차이|증감|늘었|줄었|변화|vs|어떻게\s*달라/i.test(q);
    if (ms.length >= 3 && !sp && !/국가|나라|수출|환율|금리|매출\s*이익|영업\s*이익|목표/.test(q)) { var lo3 = Math.min.apply(null, ms), hi3 = Math.max.apply(null, ms), y3 = o.year || LY, sp3 = { y: y3, a: lo3, b: hi3, t: y3 + '년 ' + lo3 + '~' + hi3 + '월' }; return T ? ansTeamSpan(T, sp3) : ansSpan(sp3, o, q); }
    var ym2 = []; q.replace(/(20\d\d)\s*년\s*(1[0-2]|[1-9])\s*월/g, function (z, y, m) { if (!ym2.some(function (v) { return v[0] === +y && v[1] === +m; })) ym2.push([+y, +m]); });   // 2026-12-27: '2026년 12월 · 2027년 1월 비교'처럼 해가 다른 두 달
    if (ym2.length === 2 && ym2[0][0] !== ym2[1][0] && ym2[0][1] !== ym2[1][1] && !/국가|나라|수출|매출|이익|목표|점유율|경매장|시장/.test(q)) { ym2.sort(function (x, z) { return x[0] - z[0]; }); PCQ = q; var pf = function (v) { return { t: v[0] + '년 ' + v[1] + '월', f: function (d) { return +d.slice(0, 4) === v[0] && +d.slice(5, 7) === v[1]; } }; }, r5 = ansPeriodCmp(T, pf(ym2[0]), pf(ym2[1])); if (r5) return r5; }
    if (ms.length === 2 && !sp && !/국가|나라|수출|환율|금리|매출\s*이익|영업\s*이익|목표/.test(q)) {
      var y = o.year || LY, a = Math.min(ms[0], ms[1]), b = Math.max(ms[0], ms[1]);
      PCQ = q; var yl = y === LY ? '' : y + '년 ', r1 = ansPeriodCmp(T, { t: a + '월', f: function (d) { return +d.slice(0, 4) === y && +d.slice(5, 7) === a; } }, { t: b + '월', y: yl, f: function (d) { return +d.slice(0, 4) === y && +d.slice(5, 7) === b; } });
      if (r1) return r1;
    }
    var ys = (q.match(/20\d\d/g) || []).map(Number).filter(function (v, k, arr) { return arr.indexOf(v) === k; });
    if (!ys.length && /작년|전년|지난해/.test(q) && (/올해|금년/.test(q) || (/보다|대비|비교/.test(q) && !o.month && !o.md))) ys = [LY - 1, LY];
    if (ys.length === 1 && ys[0] === LY - 1 && /보다|대비|비교/.test(q)) ys.push(LY);
    if (ys.length === 2 && !o.md && !/국가|나라|수출|환율|금리|매출\s*이익|목표|점유율|경매장/.test(q)) {
      var ya = Math.min(ys[0], ys[1]), yb = Math.max(ys[0], ys[1]), lim = yb === LY ? lastDate().slice(5) : '12-31', mo = o.month;
      PCQ = q; var r2 = ansPeriodCmp(T, { t: ya + '년' + (mo ? ' ' + mo + '월' : yb === LY ? '(같은 기간)' : ''), f: function (d) { return +d.slice(0, 4) === ya && (mo ? +d.slice(5, 7) === mo : d.slice(5) <= lim); } }, { t: yb + '년' + (mo ? ' ' + mo + '월' : ''), f: function (d) { return +d.slice(0, 4) === yb && (mo ? +d.slice(5, 7) === mo : true); } });
      if (r2) return r2;
    }
    if (T && cmpw && /지난\s*주|전\s*주|직전|지난\s*(회차|경매)|얼마나\s*(줄|늘)/.test(q)) {   // 최근 회차와 그 전 회차
      var R = rounds(), rb = R[R.length - 1], ra = R[R.length - 2];
      var r3 = ansPeriodCmp(T, { t: md(ra[0]), f: function (d) { return d === ra[0]; } }, { t: md(rb[0]), f: function (d) { return d === rb[0]; } }); if (r3) return r3;
    }
    var mds = [], reD = /(\d{1,2})\s*\/\s*(\d{1,2})(?!\d)/g, mD; while ((mD = reD.exec(q))) { var rr = rounds().filter(function (r) { return +r[0].slice(5, 7) === +mD[1] && +r[0].slice(8, 10) === +mD[2] && (!o.year || r[1] === o.year); }).pop(); if (rr && mds.indexOf(rr) < 0) mds.push(rr); }
    if (mds.length === 2 && !/국가|나라|수출|매출\s*이익|목표/.test(q)) { mds.sort(function (x, z) { return x[0] < z[0] ? -1 : 1; }); var r4 = ansPeriodCmp(T, { t: md(mds[0][0]), f: function (d) { return d === mds[0][0]; } }, { t: md(mds[1][0]), f: function (d) { return d === mds[1][0]; } }); if (r4) return r4; }
    if (o.md && !findRound(o) && !o.year) {   // 아직 열리지 않은 경매일
      var dd = LY + '-' + ('0' + o.md[0]).slice(-2) + '-' + ('0' + o.md[1]).slice(-2);
      if (dd > lastDate() && new Date(dd + 'T00:00:00').getDay() === 3) { var B8 = T && Ts.length === 1 ? board('일간보고') : null, bf = (B8 && B8.fc && bRow(B8, T) && ansBoardTeam(T, B8, q)) || (/팀별|각\s*팀|팀마다/.test(q) && ansNextTeams(q)) || blockOf(/^\d+월 \d주차 · 경매일/, 7), ov = aucOver(dd); return '<p><b>' + o.md[0] + '/' + o.md[1] + '(수) 경매는 ' + (ov ? '끝났고 결과는 아직 ERP에 반영되지 않았습니다.' : '아직 열리지 않았습니다.') + '</b> 가장 최근' + (ov ? '에 반영된' : '') + ' 회차는 ' + md(lastDate()) + '입니다.' + (bf ? (ov ? ' 아래는 경매 전에 낸 예상입니다.' : ' 일간보고의 다음 회차 예상은 아래와 같습니다.') : '') + '</p>' + (bf || ''); }
    }
    if (!T && /(직전|지난|전)\s*(회차|경매|주)\s*(대비|보다)|지난주\s*(대비|보다)|얼마나\s*(빠졌|줄었|늘었|떨어졌|올랐)/.test(q) && !o.md && !o.month && !/국가|나라|수출|매출|이익|목표|재출품|신규|환율|금리|유가/.test(q)) return ansRound(rounds()[rounds().length - 1], o);
    if (!T && /연도별|년도별|해마다|매년|3개년|삼\s*개년/.test(q) && /출품|낙찰|실적/.test(q) && !/국가|나라|수출|매출|이익|목표|회원/.test(q)) {
      var YS = {}; rounds().forEach(function (r) { (YS[r[1]] || (YS[r[1]] = [])).push(r); });
      return table(['연도', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)', '회차당 출품(대)', '회차당 낙찰(대)'], Object.keys(YS).map(function (k) { var u = sum(YS[k]); return [k + '년' + (+k === LY ? '(~' + md(lastDate()) + ')' : ''), u.c, u.n, u.w, u.p, Math.round(u.n / u.c), Math.round(u.w / u.c)]; }), [0, 0, 0, 0, 'p', 0, 0], [1]).replace(/(\d),(\d{3})년/g, '$1$2년') + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
    }
    if (T && /월별|추이|흐름|트렌드/.test(q)) return ansTeamTrend(T, o);
    if (T && /비중|차지/.test(q) && !/신규|재출품|수출|내수/.test(q)) return ansTeam(T, o);
    // 전사 최고 · 최저 · 평균
    if (/글로비스|오토벨|케이카|롯데|경매장|시장|업계|협회|점유율/.test(q) && !Ts.length) return null;
    if (!T && !o.md && !o.latest && (HI.test(q) || LO.test(q) || /평균|회차당/.test(q)) && (/평균|회차당/.test(q) || /회차|경매|주(?!보)|달|월|날|때/.test(q.replace(/\d{1,2}\s*월/g, ''))) && /출품|낙찰|실적|성적/.test(q) && !/국가|나라|수출|팀|경매장|차종|회원|목표|매출|재출품|신규|대비|비교/.test(q)) { var e1 = ansExtreme(q, o); if (e1) return e1; }
    if (sp && !T && !/국가|나라|수출|환율|금리|매출\s*이익|영업\s*이익|목표|경매장|점유율|회원/.test(q)) return ansSpan(sp, o, q);
    if (sp && T) return ansTeamSpan(T, sp, q);
    if (!T && o.year && !o.month && !o.md && /누적|전체|합계|총/.test(q) && !docHint(q).length && !/재고|유찰|국가|나라|수출|회원|공매|경매장|시장/.test(q)) return ansYear(o.year, o);
    var hasPer = o.md || o.month || o.year || o.latest === 1 || o.latest === 2;
    if (hasPer && /출품|낙찰|실적|성적|결과|몇\s*대|대수|어땠|어때/.test(q) && !docHint(q).length && !/재고|유찰|국가|나라|수출|내수|권역|회원|비중|구성|차종|업체|경매장|점유율|시장|환율|금리|유가|취소|신규|재출품|초회|차수|응찰|입찰/.test(q) && !(/누적/.test(q) && !o.year) && !/대비|비교/.test(q) && !cHitQ(q)) {
      var rr2 = findRound(o);
      if (T) return ansTeam(T, o);
      if (rr2) return ansRound(rr2, o);
      if (o.md) return null;
      if (o.month) return ansMonth(o.year || LY, o.month, o);
      if (o.year) return ansYear(o.year, o);
    }
    return null;
  }
  function cHitQ(q) { return KB.tables['수출 국가별 회원사 · 낙찰'].rows.some(function (r) { var nm = r[0].replace(/\(.*\)/, '').trim(); return nm.length >= 2 && !/미확정/.test(r[0]) && q.indexOf(nm) >= 0; }) || !!(/수출|국가|나라/.test(q) && carHit(q)); }
  function ansTeamSpan(T, sp, q) {
    /* 2026-12-14 07시 점검: 팀 두 분기 · 상반기 하반기 비교 */
    var qq = (q || '').match(/[1-4]\s*분기/g) || [], sps = null;
    if (qq.length === 2) sps = qq.map(function (x) { var k = +x.match(/[1-4]/)[0]; return { y: sp.y, a: k * 3 - 2, b: k * 3, t: sp.y + '년 ' + k + '분기' }; });
    else if (/상반기/.test(q || '') && /하반기/.test(q || '')) sps = [{ y: sp.y, a: 1, b: 6, t: sp.y + '년 상반기' }, { y: sp.y, a: 7, b: 12, t: sp.y + '년 하반기' }];
    if (sps) { var ag = sps.map(function (z) { var n1 = 0, w1 = 0, d1 = {}; teams().forEach(function (x) { if (inSpan(z, x[0]) && T[2].indexOf(x[2]) >= 0) { n1 += x[3]; w1 += x[4]; d1[x[0]] = 1; } }); return { n: n1, w: w1, c: Object.keys(d1).length, p: n1 ? w1 / n1 * 100 : 0 }; });
      var A = ag[0], B = ag[1];
      if (A.c && B.c) return kp(T[0] + ' · ' + sps[1].t + ' · ' + sps[0].t + ' 대비', [['출품', n0(B.n) + '대', diffTxt(B.n, A.n, '대'), sps[0].t + ' ' + n0(A.n) + '대'], ['낙찰', n0(B.w) + '대', diffTxt(B.w, A.w, '대'), sps[0].t + ' ' + n0(A.w) + '대'], ['낙찰률', p1(B.p), dP(B.p, A.p), sps[0].t + ' ' + p1(A.p)]]) +
        table(['기간', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], [[sps[0].t, A.c, A.n, A.w, A.p], [sps[1].t, B.c, B.n, B.w, B.p]], [0, 0, 0, 0, 'p']) + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)'); }
    var rs = teams().filter(function (x) { return inSpan(sp, x[0]) && T[2].indexOf(x[2]) >= 0; }); if (!rs.length) return '<p>' + esc(T[0]) + ' ' + esc(sp.t) + ' 자료가 없습니다. 팀별 자료는 2026년 1월 회차부터 있습니다.</p>';
    var by = {}, ds = [], n = 0, w = 0; rs.forEach(function (x) { if (!by[x[0]]) { by[x[0]] = [0, 0]; ds.push(x[0]); } by[x[0]][0] += x[3]; by[x[0]][1] += x[4]; n += x[3]; w += x[4]; });
    var tn = 0; teams().forEach(function (x) { if (by[x[0]]) tn += x[3]; });
    return kp(T[0] + ' · ' + sp.t + '(' + ds.length + '개 회차)', [['출품', n0(n) + '대', tn ? '전사의 ' + p1(n / tn * 100) : '', '회차당 ' + n0(Math.round(n / ds.length)) + '대', 'nt'], ['낙찰', n0(w) + '대', '', '회차당 ' + n0(Math.round(w / ds.length)) + '대'], ['낙찰률', p1(n ? w / n * 100 : 0)]]) +
      (ds.length <= 14 ? table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], ds.map(function (d) { return [md(d), by[d][0], by[d][1], by[d][0] ? by[d][1] / by[d][0] * 100 : 0]; }), [0, 0, 0, 'p']) : '') + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)');
  }

  /* 이어 묻기: 앞 질문의 기간 · 팀 자리를 새 말로 바꿔 끼운다 */
  var PERW = /(20\d\d\s*년도?|올해|금년|작년|전년도?|지난해|재작년|\d{1,2}\s*월\s*\d{1,2}\s*일|\d{1,2}\s*\/\s*\d{1,2}|\d{1,2}\s*월(\s*\d\s*주차)?|[1-4]\s*분기|상반기|하반기|지난\s*주|이번\s*주|금주|전주|지난\s*달|이번\s*달|당월|전월|(최근|직전|지난|이번|마지막|다음)\s*(회차|경매))/g;
  var TEAMW = /출품\s*영업|법인\s*영업|플랫폼\s*매입|플랫폼|코오롱\s*인증\s*중고차(\(시너지\))?|인증\s*중고차|시너지|제휴|(^|[^a-zA-Z])fc(?![a-zA-Z])|법인/gi;
  function follow(q) { if (/뉴스|기사(?!님)|소식|보도/.test(q)) return q;   // 2026-12-26: 뉴스 질문은 앞 질문을 잇지 않음
   
    var mc9 = qx_market_moncm(q); if (mc9) { ST.note = mc9; return mc9; } var c = ST.ctx; if (!c || !c.q) return q;
    // 2026-12-15 사용자 지적("11월 플랫폼매입팀 실적 뒤에 '이유는'을 물었는데 12월 내용"): 이유만 물으면 앞 질문의 팀 · 기간을 그대로 이어 원인을 답함
    if (/^(그럼|그러면|그건|그거|근데|그런데)?\s*(그\s*)?(이유|원인|왜)\s*(는|은|가|도|요|야|죠|지|뭐야|뭔데|뭐지|뭐에요|뭐예요|뭔가요|그래|그런데|그런거야|그런\s*거야|인지|알려\s*줘|설명해\s*줘|가\s*뭐야|는\s*뭐야|가\s*뭔데)?\s*[?？!.]*$/.test(q.trim()) && !/원인|이유|왜/.test(c.q)) { var wq = c.q.replace(/\s*(알려\s*줘|보여\s*줘|정리해\s*줘|어때|어땠어)\s*[?？]*$/, '') + ' 원인'; ST.note = wq; return wq; }
    if ((q.match(/20\d\d\s*년/g) || []).length >= 2) return q;
    if ((q.match(/(1[0-2]|[1-9])\s*월/g) || []).length >= 2 && (/20\d\d\s*년/.test(q) || /비교|대비|보다/.test(q))) return q;  // 2026-12-15: 연도 + 두 달을 직접 말하면 그 자체로 완결  // 연도 둘을 직접 비교하면 앞 질문 주제를 잇지 않는다(2026-12-13)
    if (/(1[0-2]|[1-9])\s*월/.test(q) && /작년|전년|지난해/.test(q) && /비교|대비/.test(q)) return q;  // 2026-12-14 09시: 전년 같은 달 비교는 그 자체로 완결
    var lead = /^(그럼|그러면|그렇다면|그건|그거|그리고|그중|거기서|그때|반대로|근데|그런데|또|then)[\s,]*/i.test(q), body = q.replace(/^(그럼|그러면|그렇다면|그건|그거|그리고|그중|거기서|그때|반대로|근데|그런데|또)[\s,]*/, '');
    var per = body.match(PERW), tm = teamsHit(body), C = KB.tables['수출 국가별 회원사 · 낙찰'].rows, ctry = C.filter(function (r) { var nm = r[0].replace(/\(.*\)/, '').trim(); return nm.length >= 2 && !/미확정/.test(r[0]) && body.indexOf(nm) >= 0; }).map(function (r) { return r[0].replace(/\(.*\)/, '').trim(); });
    if (lead && (per || tm.length || ctry.length) && /출품|낙찰|유찰|매출|실적|결과|경매|수출|재고|공매|목표|어땠|몇\s*대|회원사|팔린|팔렸|팔리|사\s*간|가져간/.test(body)) return body;   // 2026-12-14 6만 개 점검: 그럼 · 근데로 시작해도 기간 · 지표가 다 있으면 앞 질문을 잇지 않음
    var rest = body.replace(PERW, ' ').replace(TEAMW, ' '); ctry.forEach(function (n) { rest = rest.replace(n, ' '); });
    var extra = rest.replace(/[^\w가-힣]/g, ' ').split(/\s+/).map(strip).filter(function (t) { return t.length >= 1 && !/^(은|는|요|도|만|쪽|팀|팀은|팀도|팀별|팀별로|국가별|국가별로|월별|월별로|회차별|회차별로|어때|어땠어|어떤데|얼마|얼마야|몇|몇대|대|알려줘|알려|보여줘|정리해줘|해줘|줘|좀|그럼|으로|로|에는|엔|때|때는|쪽은|건|거|것|것도|기준|기준으로|으로는|로는|비교|비교해줘|대비|보다|랑|이랑|하고|다시|한번|더|자세히)$/.test(t); });
    var view = /팀별|국가별|월별|회차별/.test(body) ? body.match(/팀별|국가별|월별|회차별/)[0] : '';
    var mt = body.match(/^(출품|낙찰률|낙찰|유찰|매출이익|영업이익|매출액)\s*(대수|율|률)?\s*(은|는|도|이|가)?\s*(요|얼마\S*|몇\s*대\S*|어때\S*)?\s*[?？]*$/);
    if (mt && !/^(출품|낙찰률|낙찰|유찰|매출이익|영업이익|매출액)\s*(대수|율|률)?\s*[?？]*$/.test(c.q)) { var b0 = c.q.replace(/출품(?!\s*영업|\s*구조|\s*전문)|낙찰률|낙찰|유찰|매출이익|영업이익|매출액|실적|어땠어|어때|순위|(?:알려|보여|말해|찾아|정리해|설명해)\s*(?:줘|주세요|줄래)(?:요)?|부탁\S*|[?？!]/g, ' ').replace(/(^|\s)[·,](?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); if (b0.length >= 2) { var nq0 = b0 + ' ' + mt[1]; ST.note = nq0; return nq0; } }
    var short = extra.length === 0 && (per || tm.length || ctry.length || view);
    if (!short && !(lead && extra.length <= 1 && (per || tm.length || ctry.length || view))) return lead ? body : q;
    var base = c.q;
    if (per) base = base.replace(PERW, ' ');
    if (tm.length) base = base.replace(TEAMW, '$2 ').replace(/팀별|어느\s*팀|팀\s*순위/g, ' ');
    if (ctry.length) C.forEach(function (r) { var nm = r[0].replace(/\(.*\)/, '').trim(); if (nm.length >= 2) base = base.replace(nm, ' '); });
    if (view) base = base.replace(/팀별|국가별|월별|회차별/g, ' ');
    var add = (tm.length ? body.match(TEAMW).join(' ') + ' ' : '') + (ctry.length ? ctry.join(' ') + ' ' : '') + (per ? per.join(' ') + ' ' : '') + (view ? view + ' ' : '') + (/비교|대비|보다/.test(body) ? '비교 ' : '');
    var nq = (add + base).replace(/\s+/g, ' ').trim();
    ST.note = nq; return nq;
  }
  /* 소형 AI: 규칙으로 답을 못 찾은 질문만 뜻으로 의도를 맞춘다(ai.js) */
  var FALL = /게시된 화면에서 찾은 내용입니다|맞는 답을 찾지 못했습니다/;
  function aiNo(m) { m.aiw = 0; var L = window.__kaaLLM; m.aiwhy = (L && L.why) || 'AI 답을 받지 못함'; }   /* 2026-12-19 사용자 지시("AI 분석을 먼저 해 보고 안 되면 안 되는 이유를 기입") */
  var ECQ = /경제|경기|불황|호황|침체|물가|인플레|금리|환율|달러|루블|유가|운임|무역|관세|수출 시장|중고차 시장|시장 전망|시황/;
  function macroCtx() {   /* 2026-12-19: 경제 · 전망 질문에 붙일 일간보고 국제 동향 지표(이름 · 값 · 전년 대비만, 짧게) */
    return linesOf('일간보고').filter(function (l) { return /^(원\/달러|원\/루블|국고채 3년|기준금리|미국 기준금리|두바이유|SCFI|수출금액지수 자동차)/.test(l) && l.length < 120; }).slice(0, 9)
      .map(function (l) { var m = l.match(/^(.+?)(\d+\/\d+|\d+월) · \S+?([\d,.]+ ?[^\d\s전]*)전년 대비 ?([^전]+)/); return m ? m[1].trim().replace('수출금액지수 ', '수출지수 ') + ' ' + m[3].replace(/ ?달러\/배럴/, '달러').trim() + '(전년 ' + m[4].trim() + ')' : ''; }).filter(Boolean).join(', ');
  }
  var OPQ = /확률|전망|가능성|오를까|내릴까|떨어질까|오를지|내릴지|떨어질지|어떻게 ?될|어떻게 ?돼|왜 (?:올|내|떨|늘|줄)|영향|해석|의미|시사점|어떨까|예측해|(?:금리|환율|유가|달러|루블|운임|관세).{0,25}(?:좋|나쁘|나빠|유리|불리|도움|타격)/;
  var FREEQ = /찾지 못했습니다|게시된 화면에서 찾은 내용입니다|게시 자료에 없습니다|뜻이 가까운 항목을 AI가 골랐습니다|cbtalk/;
  var MOB = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.connection && navigator.connection.saveData);
  function llmLoad(go) {   // 문장 AI(Gemini, llm.js): PC · 휴대폰 모두 대화를 열면 자동으로 켠다
    if (window.__kaaLLM) { if (go) window.__kaaLLM.start(); return; }
    if (llmLoad.p) return;
    llmLoad.p = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = BASE + 'llm.js?v=1227e'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    llmLoad.p.then(function () { if (go && window.__kaaLLM) window.__kaaLLM.start(); });
  }
  function aiLoad(go) { llmLoad(go); aiOnly(go); }
  function aiOnly(go) {   // 뜻 맞추기 AI(ai.js)만. 포털 안에서 열린 보고서도 바깥 창의 이것을 불러 함께 씀(2026-12-27)
    if (window.__kaaAI) { if (go) window.__kaaAI.start(); return; }
    if (aiLoad.p) { if (go) aiLoad.p.then(function () { window.__kaaAI && window.__kaaAI.start(); }); return; }
    aiLoad.p = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = BASE + 'ai.js?v=1227a'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    aiLoad.p.then(function () { if (go && window.__kaaAI) window.__kaaAI.start(); });
  }
  window.__kaaAiLoad = aiOnly;
  function aiPill() {
    var A = window.__kaaLLM, st = A ? A.state : 'off', S = 'align-self:center;margin-right:8px;padding:3px 10px;border-radius:999px;font-style:normal;font-weight:700;font-size:12.5px;line-height:1.3;white-space:nowrap;';
    if (st === 'ready') return '';
    if (st === 'loading') return '';   // 2026-12-14 사용자 지시("AI 준비 중 너무 느리다"): 받는 동안에도 표시하지 않음. 답은 규칙 봇이 바로 내고 문장 AI는 준비되면 덧붙임
    if (st === 'fail') return '';
    if (st === 'nogpu') return '';
    if (!aiPill.t) aiPill.t = setTimeout(function () { aiLoad(true); }, 0);   // 어느 화면에서 열어도 자동으로 켠다
    return '';
  }
  window.addEventListener('kaa-ai', function () { if (ST.open) { ST.draft = (document.querySelector('section.chb .cbf input') || {}).value || ST.draft; renderAll(); } });
  /* 일상 말 → 봇이 아는 낱말(규칙이 엉뚱한 답을 내던 질문) */
  /* 2026-12-22 21시 점검: 질문 앞뒤 채움말을 어느 답보다 먼저 뗌(일부 경로에서 안 떼여 화면 글자 · 대화 답으로 가던 것) */
  // 2026-12-24: 이번 오더 할 일(MATCH-UP 첫 화면 글)
  /* 2026-12-24 21:41 점검: 낙찰 구성(실시간 · 부재자 · 현장 낙찰률) 질문이 회차 합계나 매치업 부재자 차량으로 가던 것 */
  function ansChan(q) {
    if (!/(?:실시간|부재자|현장)\s*(?:입찰\s*)?(?:으로\s*|에서\s*|로\s*)?(?:낙찰|팔린|팔렸|비중)|(?:낙찰|경로)\s*구성\s*(?:실시간|부재자)/.test(q) || /공매|회원|개소|유찰\s*(?:차|재고)|명\s*(?:이|참)|수출|내수/.test(q)) return null;
    var T = KB.tables['후상담 회차별']; if (!T) return null;
    var R = T.rows, r = R[R.length - 1], m; q = lastW(q, r[0]); if (/지난\s*주|직전|지난\s*회차|저번/.test(q)) r = R[R.length - 2];
    if ((m = q.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/))) { var dd = +m[1] + '/' + +m[2]; r = R.filter(function (x) { return x[0] === dd; })[0]; if (!r) return '<p><b>' + dd + ' 낙찰 구성은 게시 자료에 없습니다.</b></p><p>주간보고에는 최근 12개 회차(' + R[0][0] + ' ~ ' + R[R.length - 1][0] + ')가 있습니다.</p>' + src('주간보고 후상담 탭'); }
    var pc = function (v) { return (v / r[1] * 100).toFixed(1) + '%'; };
    return kp(r[0] + ' 경매 낙찰 ' + n0(r[1]) + '대 구성', [['실시간 낙찰', n0(r[2]) + '대', '', pc(r[2]), 'nt'], ['부재자 낙찰', n0(r[3]) + '대', '', pc(r[3]), 'nt'], ['후상담 낙찰', n0(r[4]) + '대', '', pc(r[4]), 'nt'], ['현장 낙찰률', r[6].toFixed(1) + '%', '', '후상담까지 최종 ' + r[8].toFixed(1) + '%', 'nt']]) + src('주간보고 후상담 탭');
  }
  function ansTalk(q) {   // 2026-12-24: 후상담 질문(주간보고 후상담 탭과 같은 값)
    if (!/후\s*상담|경매\s*(?:끝나고|뒤|후)\s*상담/.test(q) || /공매/.test(q)) return null;
    var T = KB.tables['후상담 회차별'], M = KB.tables['후상담 팀별']; if (!T || !M) return null;
    var N = T.now, R = T.rows, S = src('주간보고 후상담 탭'), last = R[R.length - 1], prev = R[R.length - 2], m; q = lastW(q, last[0]);
    if (/수수료/.test(q)) { var fd = docOf('주간보고'), fe = fd && fd.text.match(/후상담 수수료\s*([\d.]+)억원\s*전체 ([\d.]+)억원의 ([\d.]+)%/), oth = /지난\s*(?:주|회차)|직전|저번|\d\s*[\/월]\s*\d|\d+\s*월|이번\s*달|누적|팀별|올해|작년/.test(q) && !new RegExp('(?:^|[^\\d])' + last[0].replace('/', '\\s*[\\/월]\\s*') + '(?!\\d)').test(q);
      return fe ? (oth ? '<p><b>후상담 수수료 금액은 최근 회차 값만 게시됩니다.</b></p>' : '') + kp(last[0] + ' 경매 후상담 수수료', [['후상담 수수료', fe[1] + '억원', '', '전체 ' + fe[2] + '억원의 ' + fe[3] + '%', 'nt'], ['후상담 낙찰', n0(last[4]) + '대', '', '전체 낙찰 ' + n0(last[1]) + '대의 ' + p1(last[4] / last[1] * 100), 'nt']], 'VAT 별도') + S : '<p><b>후상담 수수료 금액은 주간보고 후상담 탭에 있습니다.</b></p>' + S; }
    if (/(뭐야|뭐예요|무엇|뜻|의미|란\??$)/.test(q)) return '<p><b>후상담 = 현장에서 유찰된 차량을 경매 뒤 응찰 회원 · 출품처와 가격을 맞춰 파는 것</b></p><p>' + last[0] + ' 경매는 현장 유찰 ' + n0(N.n) + '대 중 ' + n0(N.ok) + '대(' + N.r.toFixed(1) + '%)가 후상담으로 팔렸습니다.</p>' + S;
    var CT = KB.tables['후상담 차수별'], ZT = KB.tables['후상담 희망가 구간별'], TP = KB.tables['후상담 팀별 가격'];   // 2026-12-24: 차수별 · 구간별 가격(후상담 탭 아래 표와 같은 값)
    var won = function (r, k) { return r.map(function (v, i) { return i === k ? (v < 0 ? '▼' + Math.abs(v) : '+' + v) : i === k + 1 ? (v < 0 ? '▼' : '+') + Math.abs(v).toFixed(1) : v; }); };
    /* 2026-12-25 06:41 점검: 차수 하나 · 팀 하나 · 희망가 구간 하나를 콕 집은 질문이 전체 평균으로 답하던 것 */
    var one = function (t, r, k, b0) { return kp(last[0] + ' 후상담 · ' + t, [['출품대수', n0(r[1]) + '대'], ['후상담 낙찰', n0(r[2]) + '대', '', r[1] ? '출품의 ' + (r[2] / r[1] * 100).toFixed(1) + '%' : '', 'nt'], ['1대당 판매가', n0(r[k + 1]) + '만원', '', b0 + ' ' + n0(r[k]) + '만원', 'nt'], ['낮아진 금액', (r[k + 2] < 0 ? '▼' : '+') + n0(Math.abs(r[k + 2])) + '만원', '', (r[k + 3] < 0 ? '▼' : '+') + Math.abs(r[k + 3]).toFixed(1) + '%', 'nt']]) + S; };
    var qn = q.replace(/,/g, ''), cn = /차수별|구성|(?<!준)비중|비교|추이|차수\S*\s*(?:마다|순)|(?:어느|무슨|몇)\s*(?:차수|회)|부터/.test(q) ? null : /초회|첫\s*출품/.test(q) && !/재출품|다회|[2-9]\s*회(?!\s*차)/.test(q) ? '초회' : (m = q.match(/(?:^|[^\d])([2-9])\s*회(?!\s*차(?!량|\s))/)) ? (+m[1] >= 5 ? '5회 이상' : m[1] + '회') : null, cr = cn && CT ? CT.rows.filter(function (r) { return r[0] === cn; })[0] : null;
    if (cr) return one(cn + (cn === '초회' ? '' : ' 출품') + ' 차량', cr, 4, '처음 희망가');
    var zb = ZT ? (/500\s*만?\s*원?\s*(?:[~∼-]|에서)\s*1000|500\s*만\s*원?\s*(?:초과|넘)/.test(qn) ? 1 : /1000\s*만?\s*원?\s*(?:[~∼-]|에서)\s*2000/.test(qn) ? 2 : /2000\s*만\s*원?\s*(?:초과|이상|넘)/.test(qn) ? 3 : /500\s*만\s*원?\s*(?:이하|미만|아래|안)/.test(qn) ? 0 : -1) : -1;
    if (zb >= 0 && ZT.rows[zb]) return one('희망가 ' + ZT.rows[zb][0], ZT.rows[zb], 3, '희망가');
    var tp = TP && /희망가|싸게|낮게|낮아|깎|내려|판매가|가격/.test(q) ? TP.rows.filter(function (r) { return q.replace(/\s/g, '').toUpperCase().indexOf(r[0].replace(/\(.*/, '').toUpperCase()) >= 0 || (/시너지/.test(q) && /시너지/.test(r[0])); })[0] : null;
    if (tp) return one(tp[0], tp, 3, '희망가');
    if (CT && /차수|초회|재출품|다회|\d\s*회\s*(?:차량|차\b|이상)|몇\s*회/.test(q) && !/회차별|추이/.test(q)) { var c0 = CT.rows[0], c9 = CT.rows[CT.rows.length - 2]; return '<p><b>' + last[0] + ' 후상담 낙찰 ' + n0(N.ok) + '대 중 초회 ' + c0[2] + '대(' + c0[3].toFixed(1) + '%)</b></p><p>처음 희망가보다 낮아진 금액은 초회 ▼' + Math.abs(c0[6]) + '만원, ' + c9[0] + ' ▼' + Math.abs(c9[6]) + '만원(1대당 평균)</p>' + table(CT.cols, CT.rows.map(function (r) { return won(r, 6); }), [0, 0, 0, 'p', 0, 0, 0, 0]) + S; }
    if (ZT && /구간/.test(q)) return '<p><b>' + last[0] + ' 희망가 구간별 후상담 낙찰과 1대당 평균 가격</b></p>' + table(ZT.cols, ZT.rows.map(function (r) { return won(r, 5); }), [0, 0, 0, 0, 0, 0, 0]) + S;
    if (/희망가|싸게|낮게|얼마나\s*(내|깎|싸)|판매가|가격/.test(q)) { var a1 = N.avg[0], a0 = N.avg[1], dz = function (a) { return '▼' + (a[1] - a[2]) + '만원(▼' + ((a[1] - a[2]) / a[1] * 100).toFixed(1) + '%)'; }; return '<p><b>' + last[0] + ' 후상담 평균 판매가 ' + n0(a1[2]) + '만원 · 희망가 ' + n0(a1[1]) + '만원보다 ' + dz(a1) + '</b></p><p>직전 회차 ' + prev[0] + ' ' + n0(a0[2]) + '만원 · ' + dz(a0) + '</p>' + (/팀/.test(q) && TP ? table(TP.cols, TP.rows.map(function (r) { return won(r, 5); }), [0, 0, 0, 0, 0, 0, 0]) : table(['희망가 대비', '낙찰(대)', '비중(%)'], N.bin, [0, 0, 'p'])) + S; }
    var tn = M.rows.filter(function (r) { return q.replace(/\s/g, '').indexOf(r[0].replace(/\(.*/, '')) >= 0 || (/시너지/.test(q) && /시너지/.test(r[0])); })[0];
    if (/팀\s*별|팀마다|어느\s*팀|무슨\s*팀|팀\s*순|(많|높|적|낮)\S*\s*(?:하는|한|된|나온|파는|판)?\s*팀|팀\S*\s*(제일|가장)/.test(q) || tn) {
      var rs = tn ? [tn] : /성사/.test(q) ? M.rows.slice().sort(function (x, y) { return y[4] - x[4]; }) : /많|대수|몇\s*대/.test(q) ? M.rows.slice().sort(function (x, y) { return y[2] - x[2]; }) : M.rows, h = rs[0], cnt = !tn && !/성사|비중|비율/.test(q) && /많|대수|몇\s*대/.test(q);
      return '<p><b>' + last[0] + ' ' + (tn ? '' : '팀별 후상담 · 1위 ') + esc(h[0]) + (cnt ? ' 후상담 낙찰 ' + h[2] + '대</b>(팀 낙찰 ' + h[3] + '대의 ' + h[1].toFixed(1) + '%)</p>' : (/성사/.test(q) ? ' 현장 유찰 차량 중 후상담 낙찰 ' + h[4].toFixed(1) + '%' : ' 낙찰 중 후상담 비중 ' + h[1].toFixed(1) + '%') + '</b>(후상담 낙찰 ' + h[2] + '대)</p>') + table(['팀', '낙찰 중 후상담 비중(%)', '후상담 낙찰(대)', '현장 유찰 차량 중 낙찰(%)', '현장 유찰(대)'], rs.map(function (r) { return [r[0], r[1], r[2], r[4], r[5]]; }), [0, 'p', 0, 'p', 0]) + S;
    }
    if (/지난\s*주|직전|지난\s*회차|저번/.test(q) && !/대비|보다|비해/.test(q)) q += ' ' + prev[0];
    if ((m = q.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/))) {
      var dd = +m[1] + '/' + +m[2], d1 = R.filter(function (r) { return r[0] === dd; })[0];
      if (!d1) return '<p><b>' + dd + ' 후상담 값은 게시 자료에 없습니다.</b></p><p>주간보고에는 최근 12개 회차(' + R[0][0] + ' ~ ' + last[0] + ')가 있습니다.</p>' + S;
      if (d1 !== last) return '<p><b>' + dd + ' 후상담 낙찰 ' + n0(d1[4]) + '대 · 낙찰 ' + n0(d1[1]) + '대의 ' + d1[5].toFixed(1) + '%</b></p>' + (/끌어|기여|올린/.test(q) ? '<p>현장 낙찰률 ' + d1[6].toFixed(1) + '%에 후상담으로 ' + d1[7].toFixed(1) + '%p를 더해 최종 ' + d1[8].toFixed(1) + '%</p>' : '') + table(T.cols, [d1.map(function (v, i) { return i === 7 ? v.toFixed(1) + '%p' : v; })], [0, 0, 0, 0, 0, 'p', 'p', 0, 'p']) + S;
    }
    if (/추이|추세|흐름|회차별|최근\s*\d+\s*개|늘었|늘어|증가|줄었|변화|비교/.test(q)) return '<p><b>후상담 비중 ' + R[0][0] + ' ' + R[0][5].toFixed(1) + '%에서 ' + last[0] + ' ' + last[5].toFixed(1) + '%로</b>(후상담 낙찰 ' + n0(R[0][4]) + '대에서 ' + n0(last[4]) + '대)</p>' + table(['경매일', '후상담 낙찰(대)', '후상담 비중(%)', '낙찰(대)'], R.slice().reverse().map(function (r) { return [r[0], r[4], r[5], r[1]]; }), [0, 0, 'p', 0]) + S;
    if (/성사|성공/.test(q)) return '<p><b>' + last[0] + ' 현장 유찰 차량 중 후상담 낙찰 ' + N.r.toFixed(1) + '%</b>(현장 유찰 ' + n0(N.n) + '대 중 ' + n0(N.ok) + '대)</p><p>직전 회차 ' + prev[0] + ' ' + N.rl.toFixed(1) + '%</p>' + S;
    return '<p><b>' + last[0] + ' 후상담 낙찰 ' + n0(N.ok) + '대 · 전체 낙찰 ' + n0(N.sold) + '대의 ' + N.sh.toFixed(1) + '%</b></p>' + (last.length > 8 ? '<p>현장 낙찰률 ' + last[6].toFixed(1) + '%를 후상담으로 +' + last[7].toFixed(1) + '%p 끌어올려 최종 ' + last[8].toFixed(1) + '%</p>' : '') + '<p>직전 회차 ' + prev[0] + ' ' + n0(prev[4]) + '대 · ' + N.shl.toFixed(1) + '%. 현장 유찰 차량 중 낙찰 ' + N.r.toFixed(1) + '%(현장 유찰 ' + n0(N.n) + '대 중 ' + n0(N.ok) + '대)</p>' + table(['낙찰 구성', '대수(대)', '비중(%)'], [['실시간', last[2], last[2] / last[1] * 100], ['부재자', last[3], last[3] / last[1] * 100], ['후상담', last[4], last[4] / last[1] * 100]], [0, 0, 'p']) + S;
  }
  function ansOrdBand(q) {   // 2026-12-24 22:50 점검: 첫 화면 '지난 오더' 띠와 '희망가 15% 초과' 칸의 숫자
    if (/공매|KAI|라이브|회원|\d\s*\/\s*\d|출품\s*번호|\d{4}/i.test(q) || /대책/.test(q) || FUEL.some(function (f) { return f[0].test(q); })) return null; var d = docOf('매칭테이블 첫 화면'), t = (d ? d.text : '').replace(/\s+/g, ' '), m, S = src('MATCH-UP 프로젝트 팀 관제');
    if (/(?:내린|내림)\S*\s*(?:차|차량)\S*\s*(?:중에?\s*)?(?:낙찰률|낙찰\s*비율|결과\s*[?？]*$)|\d\s*%?\s*(?:초과|넘게|이상)\s*(?:로\s*)?(?:내린|내림)|(?:지난|직전)\s*오더\S*\s*(?:효과|비교|낙찰률)/.test(q) && (m = t.match(/지난 오더\((\d+\/\d+)\) 요청 ([\d,]+)대 중 희망가 내림 ([\d,]+)대\(([\d.]+%)(?: · 오더 전 [\d.]+%)?\) 내린 차 중 낙찰 ([\d,]+)대\(낙찰률 ([\d.]+%)(?: · 오더 전 [\d.]+%)?\)/)))
      return kp('MATCH-UP 지난 오더(' + m[1] + ') 결과 · 요청 ' + m[2] + '대', [['희망가 내림', m[3] + '대', m[4], '요청 ' + m[2] + '대 중', 'nt'], ['내린 차 중 낙찰', m[5] + '대', '낙찰률 ' + m[6], '내린 차 ' + m[3] + '대 중', 'nt']]) + S;   // 2026-12-28 사용자 지시: 오더 전 비교는 화면 · 답에서 뺌
    if (/(?:내린|내림)\S*\s*(?:차|차량)\S*\s*(?:중에?\s*)?(?:낙찰률|낙찰\s*비율|결과\s*[?？]*$)|\d\s*%?\s*(?:초과|넘게|이상)\s*(?:로\s*)?(?:내린|내림)|(?:지난|직전)\s*오더\S*\s*(?:효과|비교|낙찰률)/.test(q) && (m = t.match(/지난 오더\((\d+\/\d+)\) 희망가 내린 차 ([\d.]+%)\(오더 전 ([\d.]+%)\) 3% 초과 내림 ([\d.]+%)\(오더 전 ([\d.]+%)\) 내린 차 중 낙찰률 ([\d.]+%)\(오더 전 ([\d.]+%)\)/)))
      return kp('MATCH-UP 지난 오더(' + m[1] + ') 결과', [['희망가 내린 차', m[2], '', '오더 전 ' + m[3], 'nt'], ['3% 초과 내림', m[4], '', '오더 전 ' + m[5], 'nt'], ['내린 차 중 낙찰률', m[6], '', '오더 전 ' + m[7], 'nt']], '오더 전 = 같은 기준으로 되짚은 직전 회차 평균') + S;
    if (/희망가\s*입력(?:값)?\s*(?:확인|오류)|재협의\s*검토|반출\s*검토|기준\s*낙찰가\s*확인\s*(?:할|필요|대상|이|차|몇|\S*\s*(?:차|차량)?\s*(?:몇|대수))|15\s*%\s*(?:초과|넘게?)/.test(q) && (m = t.match(/희망가 입력값 확인 (?:([\d,]+)대)?(?: · )?(?:완료 ([\d,]+)대)? ›\s*재협의 검토 ([\d,]+)대 · 반출 검토 ([\d,]+)대 · 기준 낙찰가 확인 ([\d,]+)대/))) { var a = m.slice(1).reduce(function (x, v) { return x + +(v || '0').replace(/,/g, ''); }, 0);
      return kp('희망가가 기준 낙찰가보다 15% 넘게 높은 차량 ' + n0(a) + '대', [['재협의 검토', m[3] + '대'], ['기준 낙찰가 확인', m[5] + '대'], ['반출 검토', m[4] + '대'], ['희망가 입력값 확인', (m[1] || '0') + '대', '', '희망가가 잘못 입력됐는지 출품 팀에 확인', 'nt']].concat(m[2] ? [['입력값 확인 완료', m[2] + '대', '', '등록 희망가를 고쳤거나 출품을 취소한 차', 'nt']] : []), '희망가 조정 요청 대상에는 넣지 않고 따로 추적하는 차량') + S; }
    return null;
  }
  /* 2026-12-25: 진행 중인 공매의 마감 · 기간 */
  function ansPubEnd(q) {
    if (!/공매/.test(q) || !/마감|언제\s*(?:까지|끝)|끝나(?:나|는지|는\s*날|요|\?|$)|종료|기간|며칠\s*까지/.test(q) || /누적|지난|직전|\d+\s*회차|\d+\s*월|출품|낙찰|유찰|몇\s*대|실적/.test(q)) return null;
    var d = docOf('매칭테이블 이번 공매 연락 대상'), m = d && d.text.replace(/\s+/g, ' ').match(/(\d+)회차 공매 · 공매 기간 (\S+ \S+) ~ (\S+) (\S+)/); if (!m) return null;
    var n = (d.text.replace(/\s+/g, ' ').match(/이번 공매 진행 차량\s*([\d,]+)대/) || [])[1], c = (d.text.replace(/\s+/g, ' ').match(/연락할 회원사\s*([\d,]+)개소/) || [])[1], k = kst(), md = m[3].split('/'), hm = m[4].split(':'), late = k.mo * 1e6 + k.dd * 1e4 + k.h * 100 + k.mi > md[0] * 1e6 + md[1] * 1e4 + hm[0] * 100 + +hm[1] && Math.abs(k.mo - md[0]) < 6;
    return kp(m[1] + '회차 공매' + (late ? ' · 마감됨' : ''), [['마감', m[3] + ' ' + m[4], '', '시작 ' + m[2], 'nt']].concat(n ? [['진행 차량', n + '대']] : []).concat(c ? [['연락할 회원사', c + '개소', '', '회원운영팀', 'nt']] : [])) + src('MATCH-UP 프로젝트 공매 회원 연락');
  }
  function ansTodo(q) {
    var pe = ansPubEnd(q); if (pe) return pe;
    /* 2026-12-30 화면의 새 이름('1/6 회차 오더')으로 물어도 이번 오더로 읽음 */
    (function () { var d0 = docOf('매칭테이블 첫 화면'), z = d0 && d0.text.replace(/\s+/g, ' ').match(/(\d+\/\d+) 오더(?:\(진행 중\))? · (\d+\/\d+) (?:경매 뒤 결과|결과로 집계)/); if (z && !/결과|성과|이행|처리율/.test(q)) q = q.replace(/(\d{1,2})\s*(?:\/|월\s*)\s*(\d{1,2})\s*일?\s*(회차\s*)?오더/g, function (m, a, b, c) { var k = +a + '/' + +b; return k === z[2] || k === z[1] && !c ? '이번 오더' : m; }); })();
    try { var o99 = ordNow9(q); if (o99) return o99; } catch (e) {}
    if (/공매|KAI|카이(?!엔)|라이브|지난\s*오더|직전\s*오더|12\s*\/\s*16|11월|10월|이행률|시뮬/i.test(q)) return null;
    if (/(출품사|출품처|고객)\S*\s*(?:한테|에게|께)?\s*(?:뭐라고|머라고|어떻게|무슨)\s*(?:말|안내|얘기|이야기|전달|설명|연락)/.test(q)) return tk('출품처에 전달할 문구는 MATCH-UP 프로젝트 요청 리스트에서 가격 조정 요청을 누르면 차량마다 "출품처 안내"로 나옵니다. 문구 옆 복사 단추로 그대로 보낼 수 있고, 엑셀로 내려받아도 같은 칸이 들어 있습니다.');
    if (/배정\s*(?:된|받은)\s*(?:일|요청|오더|건)\S*\s*(?:은|는|을|를)?\s*(?:어떻게|어디)|요청\S*\s*(?:어떻게|어디서|어디에서)\s*(?:처리|진행|답|회신|보내|올려|올리|해)|요청\s*(?:처리|회신|보내는)\s*(?:방법|법)/.test(q)) return tk('MATCH-UP 프로젝트의 요청 리스트에서 처리합니다. 오더의 할 일은 매주 경매 결과가 반영되면 전략기획팀이 각 팀장에게 한 번에 요청합니다. 받은 팀은 모두 수락 · 조정 제안 · 불가 가운데 하나로 회신하고, 차량 표의 실제 진행 칸에 협의한 결과를 적은 뒤 완료로 바꿉니다. 하지 못한 일은 사유를 적어 미완료로 남깁니다.');
    var d = docOf('매칭테이블 첫 화면'), t = (d ? d.text : '').replace(/\s+/g, ' '), g = function (r) { var m = t.match(r); return m; };
    var o = g(/팀별 할 일 · (\d+\/\d+) 오더/), rq = g(/경매영업사업부 ([\d,]+)대 희망가 조정 요청 (?:남은 대상 [\d,]+대 )?1대 평균 ([\d,]+만원)\(([\d.]+%)\) 인하/), hb = g(/재출품 확인 전 보류 ([\d,]+대)/), nx = g(/\d+\/\d+ 오더(?:\(진행 중\))? · (\d+\/\d+) (?:경매 뒤 결과|결과로 집계)/);
    if (!o || !rq) return null;
    var S = src('MATCH-UP 프로젝트 팀 관제'), cap = o[1] + ' 오더' + (nx ? ' · ' + nx[1] + ' 경매 뒤 결과 집계' : '');
    var mb = g(/회원 부족 ([\d,]+)대 ([\d,]+)대 부재자 입찰/), ol = g(/([\d,]+)대 비활성 회원사 ([\d,]+)개소 연락/), nw = g(/([\d,]+)대 신규 회원 모집 · 후보 상사 ([\d,]+)개소/), no = g(/([\d,]+)대 (?:(?:연결할 회원사 · 상사|비활성 회원사 · 후보 상사) 없음|안내할 회원사 [\d,]+개소 연락)/);
    if (/오더\S*\s*(?:는|은|가)?\s*(?:언제|며칠)\s*(?:확정|나와|나오|바뀌|바뀐|새로|다시|끝)|(?:새|다음)\s*오더\S*\s*(?:언제|며칠)/.test(q)) return '<p><b>오더는 경매가 끝난 날 저녁 그 결과로 정하고 다음 경매까지 바꾸지 않습니다.</b></p><p>지금은 ' + o[1] + ' 오더이며' + (nx ? ', ' + nx[1] + ' 경매가 끝나면 결과를 집계하고 새 오더를 냅니다.' : ' 다음 경매 뒤 새 오더를 냅니다.') + '</p>' + S;
    if (nw && /(?:신규|모집|유치)\S*\s*(?:업체|상사|회원|대상)?\s*(?:후보)\S*|(?:어느|어떤|무슨)\s*상사\S*|후보\s*상사|상사\S*\s*(?:몇\s*(?:개소|곳)|연락)/.test(q) && !/출품\s*(?:많|대수|순)|낙찰\s*(?:많|순)/.test(q)) return kp('신규 회원 모집 후보 상사', [['모집 후보 상사', nw[2] + '개소'], ['안내할 유찰 차량', nw[1] + '대']], '유찰 차량과 같은 차를 가진 경기 매매상사 중 회원사가 아닌 상사 · 상사 이름은 MATCH-UP 프로젝트 신규 회원 모집 화면에서 확인') + src('MATCH-UP 프로젝트 신규 회원 모집 · ' + cap);
    if (mb && /부재자/.test(q) && /몇|대수|얼마|차량|차\s|있/.test(q) && !/뜻|무엇|뭐야|란\s|수수료|입찰\s*건수|응찰/.test(q)) return kp('부재자 입찰이 있던 유찰 차량', [['유찰 차량', mb[2] + '대', '', '회원운영팀이 입찰 회원에게 재출품 안내', 'nt']].concat((function () { var h = docOf('매칭테이블 첫 화면'), m = h && h.text.match(/부재자 입찰 회원에게 재출품 안내\n([^\n]*?) · 남은 (\d+)대/); return m ? [['남은 차량', m[2] + '대', '', m[1] + ' 제외', 'nt']] : []; })()), '회원 부족 ' + mb[1] + '대 중 · 입찰 회원은 ERP 부재자 입찰 내역에서 확인') + src('MATCH-UP 프로젝트 팀 관제 · ' + cap);
    if (mb && ol && nw && no && (/회원\s*부족\S*.{0,14}(?:나뉘|나눠|나누|구성|내역|쪼개|할\s*일)/.test(q) || /회원운영\S*.{0,8}(?:할\s*일|해야|맡은)/.test(q))) return kp('회원 부족 유찰 차량 ' + mb[1] + '대 · 회원운영팀 할 일', [['부재자 입찰 회원 안내', mb[2] + '대'], ['비활성 회원사 연락', ol[1] + '대', '', ol[2] + '개소', 'nt'], ['신규 회원 모집', nw[1] + '대', '', '후보 상사 ' + nw[2] + '개소', 'nt'], (function () { var m = t.match(/안내할 회원사 ([\d,]+)개소 연락/); return m ? ['최근 낙찰 회원사 연락', no[1] + '대', '', m[1] + '개소', 'nt'] : ['비활성 회원사 · 후보 상사 없음', no[1] + '대']; })()], cap) + S;
    if (/희망가\S*.{0,14}(?:얼마나?|몇\s*(?:만|프로|퍼센트|%))\s*(?:나\s*)?(?:내려|낮춰|낮추|내리|인하|내릴)|(?:평균|1대당|대당)\s*(?:인하|내릴|내려)\S*/.test(q) && !/출품번호|내렸|내린|낮춘/.test(q)) return kp('이번 오더 희망가 조정', [['1대 평균 내릴 금액', rq[2], '', '희망가의 ' + rq[3], 'nt'], ['요청 대상', rq[1] + '대']], cap) + S;
    /* 2026-12-25 06:41 점검: 팀 하나의 요청 대상 · 할 일, 등록 전 · 희망가 입력 전, 요청 전 대수 */
    var TS = [['출품영업', /출품\s*영업|출영/], ['FC', /(?:^|[^a-z])fc(?![a-z])|에프씨/i], ['법인영업', /법인\s*영업|법인팀/], ['플랫폼매입', /플랫폼|플매/], ['코오롱인증중고차(시너지)', /시너지|인증\s*중고차/]].filter(function (r) { return r[1].test(q); });
    if (TS.length === 1 && (/(?:이번|지금|현재|새)\s*오더\S*.*(?:몇\s*대|대수)/.test(q) || /요청\s*대상|남은\s*대상|(?:오더|희망가\s*조정)\S*\s*(?:대상|요청)|남은\s*(?:희망가|가격)\s*조정|(?:희망가|가격)\s*조정\S*\s*(?:은|는|이|가)?\s*(?:남은|남았|몇\s*대\s*(?:남|야|예|인|나|$))/.test(q) || (/할\s*일|뭐\s*(?:해야|하면|부터)|무엇을\s*해/.test(q))) && !/실적|수출|낙찰|매출|거절|완료|유찰\s*(?:재고|\d)|\d\s*회\s*(?:이상|넘)/.test(q)) {
      var sg = t.slice(t.indexOf(rq[0])), tm9 = sg.match(new RegExp(TS[0][0].replace(/[()]/g, '\\$&') + ' ([\\d,]+)대(?: 남은 ([\\d,]+)대)?')), kd9 = sg.match(/([\d,]+)종 공급 부족/);
      if (tm9) return kp(TS[0][0] + ' · 이번 오더 할 일', [['희망가 조정 요청 대상', tm9[1] + '대', '', '전체 ' + rq[1] + '대 중', 'nt'], ['남은 대상', (tm9[2] || tm9[1]) + '대', '', '내림 · 출품취소 · 반출 · 요청 제외를 뺀 차량', 'nt']].concat(kd9 ? [['공급 부족 차량 확보', kd9[1] + '종', '', '영업팀 공통', 'nt']] : []), cap) + src('MATCH-UP 프로젝트 팀 관제'); }
    if (/등록\s*전|희망가\s*(?:입력\s*전|미입력|안\s*(?:넣|적))/.test(q) || /^\s*(?:다음\s*경매\s*)?(?:유찰\s*(?:차량?|재고)\s*(?:중(?:에)?\s*)?)?(?:출품\s*취소|반출)(?:된|한|차량)?\s*(?:차량?\S*)?\s*(?:몇\s*대|대수)\S*\s*[?.]?$/.test(q)) { var cx = /취소|반출/.test(q), sd = docOf('매칭테이블 가격 조정 필요 재고'), sm = sd && sd.text.replace(/\s+/g, ' ').match(/(\d+\/\d+) 기준 남은 ([\d,]+)대\(반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 제외 · 등록 전 ([\d,]+)대 포함(?: · 희망가 입력 전 ([\d,]+)대 포함)?/);
      var T0 = KB.tables['매칭테이블 가격 조정 차량']; if (!sm && T0 && T0.next && !T0.at) return '<p><b>' + esc(T0.next) + ' 경매 등록 자료가 아직 들어오지 않았습니다.</b></p><p>등록 전 · 출품취소 · 반출 대수는 등록 자료를 받은 뒤 MATCH-UP 프로젝트 가격 조정 필요 재고에서 셉니다.</p>' + src('MATCH-UP 프로젝트 가격 조정 필요 재고');
      if (sm && cx) return kp('유찰 차량 중 출품취소 ' + sm[4] + '대 · 반출 ' + sm[3] + '대 · ' + sm[1] + ' 등록 자료 기준', [['출품취소', sm[4] + '대'], ['반출', sm[3] + '대'], ['남은 유찰 차량', sm[2] + '대', '', '출품취소 · 반출을 뺀 차량', 'nt']]) + src('MATCH-UP 프로젝트 가격 조정 필요 재고');
      if (sm) return kp('유찰 차량의 다음 경매 등록 현황 · ' + sm[1] + ' 기준', [['등록 전', sm[5] + '대', '', '다음 경매에 아직 접수되지 않음', 'nt']].concat(sm[6] ? [['희망가 입력 전', sm[6] + '대', '', '접수됐지만 희망가가 비어 있음', 'nt']] : []).concat([['남은 유찰 차량', sm[2] + '대', '', '반출 ' + sm[3] + '대 · 출품취소 ' + sm[4] + '대 제외', 'nt']])) + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
    if (/요청\s*(?:전|안\s*(?:보낸|한)|미발송)\s*(?:몇|대수|차|$)|요청\s*보낸\s*(?:차|몇|대수)/.test(q)) { var lf0 = t.match(/희망가 조정 요청 남은 대상 ([\d,]+)대/); return tk('요청을 보낸 대수와 요청 전 대수는 실시간 기록이라 MATCH-UP 프로젝트 요청 리스트 맨 위에서 볼 수 있습니다. 이번 오더의 희망가 조정 요청 대상은 ' + rq[1] + '대' + (lf0 ? ', 남은 대상은 ' + lf0[1] + '대' : '') + '입니다.'); }
    if (/(?:이번|지금|현재|새)?\s*(?:오더|희망가\s*조정)\S*\s*(?:요청\s*)?(?:대상|요청)\S*|요청\s*대상|남은\s*대상|(?:희망가|가격)\s*조정\S*\s*(?:남은|남았|몇\s*대\s*남)/.test(q) && /몇|대수|얼마|팀별|어디|현황|대상\s*(?:은|이)?\s*[?？]?$/.test(q) && !/출품번호|공급|업체/.test(q) || /(?:이번|지금|현재|새)\s*오더/.test(q) && /팀별|각\s*팀|팀마다|팀들/.test(q) && /몇\s*대|대수/.test(q) && !/출품번호|공급|업체|결과|이행|낙찰|내린|내렸/.test(q)) {
      var ad = docOf('매칭테이블 가격 조정 필요 재고'), at = ad ? ad.text.replace(/\s+/g, ' ') : '', ai0 = at.search(/요청 대상 ?[\d,]+대 ?가격 조정/), seg = ai0 >= 0 ? at.slice(ai0, ai0 + 700).replace(/(출품영업|FC|법인영업|플랫폼매입|\(시너지\))(?=\d)/g, '$1 ') : t.slice(t.indexOf(rq[0]), t.indexOf('공급 부족 차량 확보')), lf = t.match(/희망가 조정 요청 남은 대상 ([\d,]+)대/), N = [['출품영업', /출품영업 ([\d,]+)대/], ['FC', /FC ([\d,]+)대/], ['법인영업', /법인영업 ([\d,]+)대/], ['플랫폼매입', /플랫폼매입 ([\d,]+)대/], ['코오롱인증중고차(시너지)', /\(시너지\) ([\d,]+)대/]];
      var c9 = [['희망가 조정 요청 대상', rq[1] + '대', '', '1대 평균 ' + rq[2] + '(' + rq[3] + ') 인하', 'nt']]; if (lf) c9.push(['남은 대상', lf[1] + '대', '', '내림 · 출품취소 · 반출 · 요청 제외를 뺀 차량', 'nt']); N.forEach(function (n) { var m = seg.match(n[1]); if (m) c9.push([n[0], m[1] + '대']); });
      return kp('이번 오더 요청 대상', c9, (N.length ? '팀별 대수는 요청 대상 기준 · ' : '') + cap + (hb ? ' · 재출품 확인 전 보류 ' + hb[1] + ' 별도' : '')) + S; }
    return null;
  }
  function tailx(q) {   // 질문 뒤에 붙는 다짐 말(보고에 쓸게 · 팀장님께 보고할게 · 월요일에 볼게)을 먼저 뗌(2026-12-26)
    var x = String(q || '').trim(), y = x.replace(/(\S)\s*(?:(?:내일|오늘|이따|이따가|나중에|이번\s*주|다음\s*주|월요일|주간|월간)(?:에)?\s*)?(?:(?:팀장|실장|본부장|대표|이사|부장)님(?:께|한테)\s*보고(?:할게|드릴게|하려고)|(?:팀|단톡방?|카톡방?|메신저|메일)(?:에|으로|로)\s*(?:공유할게|올릴게|보낼게|쓸게)|(?:보고서?|회의록|회의|엑셀|노션|표|대시보드|발표\s*자료|인수인계|결재\s*올릴\s*때)(?:에|에서|때)?\s*(?:쓸게|붙일게|적을게|넣을게|옮길게|말할게|적어\s*둘게))(?:요)?\s*[.!]*$/, '$1')
      .replace(/(\S)\s*(?:출근해서|퇴근하고|저녁에|저녁\s*먹고|점심\s*먹고|오후에|이따|이따가|나중에|월요일에|다음\s*주에|회의실에서|내일\s*(?:아침|오전|오후)?(?:에)?)\s*(?:다시\s*)?(?:볼게|확인할게)(?:요)?\s*[.!]*$/, '$1')
      .replace(/(\S)\s*(?:알려|확인해|보여|정리해|답해|말해|찾아)\s*주시면\s*(?:정말\s*|너무\s*|대단히\s*)?감사(?:하겠습니다|합니다|드리겠습니다|하겠어요|드려요|해요)\s*[.!~]*$/, '$1 알려줘').replace(/(두바이유|원달러|원\/달러|기준금리|국고채)(?=\d)/g, '$1 ').replace(/([가-힣])(두바이유)/g, '$1 $2');
    // 2026-12-28: '이번 주에 볼게 · 다음 주 회의 때 말할게 · 지난주에 못 봤어'의 날짜 말을 묻는 회차로 읽던 것
    y = y.replace(/(\S)\s*(?:이번\s*주|다음\s*주|지난\s*주|저번\s*주|금주|어제|오늘|내일|모레)(?:에|의)?\s*(?:아침|오전|오후|저녁)?(?:에)?\s*(?:(?:주간\s*|팀\s*|임원\s*)?(?:회의|보고|미팅)\s*(?:할\s*때|때|에서|에)?\s*)?(?:다시\s*)?(?:(?:볼게|볼래|확인할게|쓸게|정리할게|보고할게|말할게|공유할게|적을게)(?:요)?|못\s*(?:봤|본|챙겼)(?:어|어요|네|네요|거든|거든요)?)\s*[?？.!~]*\s*$/, '$1');
    return y.length > 3 ? y : x;
  }
  /* 2026-12-27 13:41 점검: 연휴 · 연말 말투(앞뒤에 붙는 말) */
  // '내일 회의 준비하는데 …'의 앞말을 뗌. 남은 말에 무엇을 묻는지가 있을 때만(2026-12-28)
  function preTalk(x) {
    var m = x.match(/^\s*((?:오늘|내일|모레|(?:이번|다음)\s*주)\s*)?(미팅|회의|보고|발표|면담|오더|보고서|엑셀|실적|마감|(?:미팅|회의|보고|발표)\s*자료)\s*(?:준비|정리|작성)\s*(?:하다가|하는데|하는\s*중인데|중인데|하면서)\s*(?=\S)/); if (!m) return x; var r = x.slice(m[0].length);
    if (/^(?:오더|보고서|엑셀|실적|마감)$/.test(m[2]) && m[1]) return x;
    return /유찰|낙찰|출품|가격|조정|회원|희망가|재고|매출|이익|이행률|시장|점유|수출|내수|공매|후상담|부재자|환율|유가|뉴스|처리|대책|공급|부족|요청|안내|kai|라이브|경매장|글로비스|초회|차수|상태\s*확인|목표|달성/i.test(r) || /팔(?:렸|린|았)|실적|결과|(?:로|으로)\s*간|회차|경매|차종|몇\s*대|\d\s*(?:월|년)|\d\s*\/\s*\d/.test(r) ? r : x;
  }
  function fluff27(q) { var x = String(q || ''), y = preTalk(x).replace(/^\s*(?:(?:월|화|수|목|금|토|일)요일\s*(?:아침|오전|오후|저녁|밤)\s*(?:인데|이라(?:서(?!울|안성|부|진|해|전|대구|희|주모))?|에)|연휴\s*마지막\s*날\s*(?:인데|이라(?:서(?!울|안성|부|진|해|전|대구|희|주모))?)|한\s*해\s*마무리\s*하다가)\s*(?=\S)/, '').replace(/(\S)\s*(?:(?:월|화|수|목|금|토|일)요일\s*(?:아침|오전|오후|저녁)에\s*(?:다시\s*)?(?:볼게|확인할게|쓸게)|종무식\s*(?:전에|때|끝나고)\s*(?:볼게|쓸게)|(?:올해\s*)?(?:마지막|다음|이번|수요일)\s*경매\s*(?:하기\s*)?전에\s*(?:다시\s*)?(?:볼게|확인할게|쓸게|말할게)|연말\s*정리할\s*때\s*쓸게)\S*\s*$/, '$1').trim(); return y.length > 2 ? y : x; }
  function fluff(q) { return tailx(fluff27(String(q || '')/* 2026-12-29 21:41 앞말 · 뒷말 */.replace(/^\s*(?:오더\s*(?:이행\s*)?(?:챙기는|확인하는|보는)\s*중(?:인데|이라|에)|(?:내일|오늘)\s*경매\s*(?:끝나고|전에|준비하면서)\s*(?:볼게|볼건데|보려는데)|대표님\s*오시기\s*전에)\s*(?=\S)/, '').replace(/\s*(?:(?:내일|오늘)?\s*경매\s*(?:끝나고|끝나면)\s*(?:다시\s*)?볼게|대표님\s*오시기\s*전에(?:\s*볼게)?)\s*$/, '').replace(/설레아\s*그리고/, '설레 그리고').replace(/^\s*(?:올해|금년|연말)\s*마지막\s*경매\s*(?:를|을)?\s*(?:앞두고|준비하는데|준비하다가|전에)\s*(?=\S)/, '').replace(/^\s*(?:(?:안성|용인|본사|경매장|팀별|팀장)\s*)(?:미팅|회의)\s*(?:가는\s*(?:길|중)인데|준비하다가|준비하는데|준비\s*중인데|앞두고|들어가기\s*전에)\s*(?=\S)/, '').replace(/^\s*(?:오더|재고|자료|보고서|회의록|엑셀)\s*(?:정리|확인)(?:하다가|하는데|하는\s*중인데)\s*(?=\S)/, '').replace(/^\s*(?:실장님|대표님|팀장님|임원)\s*보고용으로\s*(?=\S)(?!.*(?:요약|핵심|정리|줄로|줄만|문장|멘트|카톡))/, '').replace(/(\S)\s*(?:팀장님?들?|실장님|대표님|팀원들?)\s*(?:이랑|하고|과|와)\s*(?:같이|함께)\s*볼(?:게|께|거야|거예요)(?:요)?\s*[.!~]*$/, '$1').replace(/(\S)\s*(?:안성|용인|본사|경매장)\s*(?:미팅|회의)\s*(?:때|에서|전에|가기\s*전에|끝나고|가서)\s*(?:다시\s*)?(?:쓸|볼|보여\s*줄|말할)(?:게|께|거야|거예요)(?:요)?\s*[.!~]*$/, '$1'))).replace(/\s*이브라\s*일찍\s*볼게\s*$/, '').replace(/^(?:아침|점심|저녁|밥)\s*먹고\s*(?:나서\s*)?(?:확인하는데|보는데|보는\s*중인데|잠깐\s*보는데)\s*(?=\S)/, '').replace(/(\S)\s*(?:내일|이따|이따가|나중에|모레|주말에|월요일에|다음\s*주에?)\s*정리(?:할게|할께|해\s*둘게|하려고)(?:요)?\s*$/, '$1').replace(/^(?:토요일\s*아침인데|(?:점심|저녁)\s*시간에\s*(?:잠깐|잠시)?\s*(?:보는데|확인하는데))\s*(?=\S)/, '').replace(/(\S)\s*(?:주간|월간|팀장|임원|아침|오전|오후)\s*회의\s*(?:때|에|에서)\s*쓸게(?:요)?\s*$/, '$1').replace(/(\S)\s*주말\s*(?:지나고|끝나고)\s*(?:다시\s*)?볼게(?:요)?\s*$/, '$1').replace(/^KAA\s*Bot\s*(?=FC)/i, '').replace(/^(?:(?:아침|점심|저녁|밥)\s*먹고\s*(?:졸린데|나른한데|배부른데|왔는데|들어왔는데)|(?:버스|지하철|택시|기차)에서\s*(?:보는데|보는\s*중인데|보면서)|해\s*뜨기\s*전인데|잠이\s*안\s*와서|새벽에\s*잠이\s*깨서|야간\s*근무하다가|야근하다가\s*(?:궁금해서|생각나서)|당직\s*서는\s*중인데|(?:아침|점심|저녁|오전|오후)?\s*회의\s*중(?:인데|이라)|지하철이라\s*짧게|전자\s*결재\s*올리기\s*전에|송년회\s*가기\s*전에|경매\s*전날이라\s*바쁜데|공매\s*연락\s*돌리기\s*전에|퇴근길에\s*(?:확인하는데|잠깐)|발표\s*준비하다가|(?:점심|저녁|아침)\s*회의\s*준비\s*중인데|내일\s*경매\s*자료\s*만들다가|연휴\s*전이라\s*(?:짧게|바쁜데)|크리스마스\s*이브(?:인데|라서?)|(?:크리스마스|성탄절|연휴)\s*(?:인데|라서|이라)(?:\s*짧게)?(?=.*(?:낙찰|출품|실적|매출|재고|요청|가격|수출|공매|오더|유찰|목표|달성|회원|\d\s*[\/월]|어땠|소식|뉴스|기사|보도)))\s*/, '').replace(/\s*(?:(?:내일|모레)\s*)?(?:저녁|밤|아침|주말|오전|오후)에\s*(?:다시\s*)?볼게\S*$/, '').replace(/\s*(?:연휴\s*(?:끝나고|지나고|때)\s*(?:볼게|확인할게)|(?:저녁|점심|아침)\s*먹고\s*(?:다시\s*)?볼게|이따(?:가)?\s*(?:확인할게|볼게)|인수인계에\s*적을게|(?:아침|팀장|임원|주간|월간)\s*회의에\s*쓸게|(?:월요일|다음\s*주)에?\s*회의(?:할\s*때|에서|에)\s*쓸게|회의\s*끝나면\s*볼게|출근(?:하면|해서)\s*(?:바로\s*|다시\s*)?(?:볼게|확인할게))\S*$/, '').trim() || String(q || '').trim(); }
  var SYN = [
    [/^.*연말\s*재고\s*(?:목표|예측|얼마|몇).*$/, '월말 재고 예측'], [/^.*회원운영팀?\s*(?:은|는|이)?\s*(?:뭐|무엇|무슨\s*일).*$/, '회원운영팀 이행률'],   // 2026-12-22 22:41
    [/^\s*(?:오늘|어제|최신|이번)?\s*(?:의\s*)?(?:일보|일간\s*보고)\s*(?:내용\s*)?(?:요약|정리|핵심)\S*(?:\s*(?:해\s*줘|해줘|알려\s*줘|좀))*\s*$/, '다음 경매 낙찰 예상'],   // 2026-12-22: 점검 화면 글자로 가던 것 → 일간보고 첫 화면
    [/^.*신규\s*회원\S*\s*(?:몇\s*(?:개소|곳|명)\S*\s*)?낙찰\s*(?:을\s*)?시작\S*.*$/, '회원운영팀 신규 회원 이행률'],   // 2026-12-22: 회원 현황으로 가던 것
    [/(?:매치\s*-?\s*업|match\s*-?\s*up)(?:\s*프로젝트)?/ig, '매칭테이블'],   // 2026-12-22 화면 이름 MATCH-UP 프로젝트
    [/^.*연말\s*까지\s*(출품|낙찰)?\s*목표\s*(?:얼마|몇\s*대)?\s*남\S*.*$/, '12월 $1 목표'],   // 2026-12-21 22:41: 유찰 재고 찾기로 가던 것
    [/^.*(?:연락할|연락\s*대상|재접촉)\s*비활성\s*회원사?\S*.*$/, '기존 회원 활성화 리스트 몇 개소'],   // 2026-12-16 02시: 회원 명부 답으로 가던 것
    [/^.*공매\s*(?:회원\s*)?매칭\S*.*$/, '매칭테이블 공매 회원 매칭 화면'],
    [/^.*공매\s*유찰\s*(?:차량|차)?\s*(?:몇\s*대\s*)?(?:남|현재|지금).*$/, '매칭테이블 공매 회원 매칭 화면'],   // 2026-12-16: 남은 공매 유찰 차는 공매 회원 매칭 대상(반출 차 제외)   // 2026-12-16 02시: 공매 누적 답으로 가던 것
    [/수출\s*(?:로|으로|에서)?\s*(?:제일|가장)?\s*많이\s*(?:(?:가는|팔린|팔리는|나가는|되는)\s*차|낙찰\s*(?:차|종|된\s*차))(?:종)?(?:\s*(?:순위|뭐\S*|는\S*|가\S*))?\S*/, '수출 차종 순위'],   // 2026-12-15 13시
    [/(올해|2026년|금년|작년|2025년|2024년)?\s*(?:제일|가장)\s*(?:잘한|좋았던|실적\s*좋은)\s*(?:달|월)\S*/, '$1 낙찰 제일 많은 달'],   // 2026-12-15 05시
    [/낙찰률\s*(?:은|는)?\s*(올해|2026년|금년)\s*(?:몇\s*(?:프로|퍼센트|%)|얼마\S*|어때\S*)\S*/, '$1 낙찰률'], [/(올해|2026년|금년)\s*낙찰률\s*(?:몇\s*(?:프로|퍼센트|%)|얼마\S*)\S*/, '$1 낙찰률'],   // 2026-12-14 13시: '팀 낙찰률 올해 몇 프로'가 목표 답으로 가던 것
    [/(?:경매\s*)?(?:차|출품)?\s*제일\s*많이\s*(?:나온|출품된|올라온|들어온)\s*(?:날|회차|때|경매)\S*/, '출품 제일 많았던 회차'],   // 2026-12-14 13시
    [/(?:올해\s*)?(1[0-2]|[1-9])\s*월\s*(?:작년|전년|지난해)\s*같은\s*달\S*?\s*(?:이랑|과|와|하고)?\s*(?:대비|비교)\S*/, '올해 $1월 경매 출품 낙찰 전년 같은 달 대비'],   // 2026-12-14 11시: 'N월 작년 같은 달이랑 비교'가 월보로 가던 것
    [/경매\s*(횟수|회수)/g, '경매 몇 회'],   // 2026-12-14 05시
    [/(?:올해\s*)?(1[0-2]|[1-9])\s*월\s*(?:작년|전년)\s*\1\s*월\s*(?:이랑|과|와|하고)?\s*(?:대비|비교)\S*/, '올해 $1월 경매 출품 낙찰 전년 같은 달 대비'],   // 2026-12-14 09시
    [/작년\s*(1[0-2]|[1-9])\s*월\s*(이랑|과|와|하고|대비|보다)?\s*비교\S*/, '올해 $1월 경매 출품 낙찰 전년 같은 달 대비'], [/^(지금\s*)?(우리\s*)?재고\s*(몇\s*대|얼마\S*|현황|규모)?\s*(있어|있나|돼|야|이야)?\S*\s*[?？]*$/, 'ERP 재고 자산'],
    [/(월보|월간\s*보고|마감\s*월보)\s*(요약|정리|핵심)\S*/, '$1 결론'],
    [/(현재\s*)?유찰\s*재고\s*판정\s*별\S*(\s*대수)?/, '유찰 재고 몇 대'],
    [/^(우리\s*)?(회원|회원사)\s*(수|몇\s*(명|개소|곳|개)|현황|얼마\S*)\S*(\s*(이야|야|돼|임|있어))?\s*[?？]*$|^총\s*회원\S*(\s*\S+)?$/, '총 회원 몇 개소'],
    [/이자(율)?(?!격)(?!\S*수익)/, '금리'], [/(업계|최근|요즘|새로운|자동차|중고차)\s*(소식|뉴스|기사|이슈)|뉴스\s*(뭐|있어|알려)/, '자동차 뉴스'],
    [/(수입|통관|수출)\s*(규정|규제|제한|정책)\S*\s*(바뀐|바뀌|생긴|강화|변화|변경)\S*(\s*(나라|국가|곳))?(\s*있\S*)?/, '수출 규제 바뀐 나라'],
    [/공매\S*\s*(몇\s*명|참여|참가|경쟁)\S*(\s*(참여|참가|들어)\S*)?/, '공매 응찰 입찰'],
    [/(예상|예측|전망)\S*(\s*(것|거|값))?\s*(과|이랑|랑|하고|대비)?\s*실제\S*\s*(얼마나\s*)?(차이|달랐|다른|틀렸|맞았)\S*|(예상|예측|전망)\S*\s*(얼마나\s*)?(맞았|틀렸|빗나)\S*/, '예측 정확도'],
    [/(다시|또|재)\s*(출품(?!\s*(?:영업|전문|대수|번호|처|사))|나온)\S*\s*차\S*(\s*(가|는))?(\s*(얼마나|몇\s*대)\S*(\s*되\S*)?)?/, '재출품 비율'],
    [/이번\s*주\s*(보고서?|리포트)\s*(요약|정리|핵심|결론)\S*|(주간|금주)\s*(요약|총평)/, '주간보고 결론'],
    [/(이번|지난)\s*달\s*(보고서?|리포트)\s*(요약|정리|핵심|결론)\S*|월간\s*(요약|총평)/, '월간보고 요약'],
    [/어느\s*(팀|부서)\s*차\S*\s*(제일|가장)?\s*(많이\s*)?(남|쌓|안\s*팔)\S*|(팀|부서)별\s*(남은|안\s*팔린|쌓인)\s*차\S*/, '유찰 재고 팀별'],
    [/(외국|해외)\s*(바이어|업체|회원)\S*\s*(사간|사가는|가져간|낙찰)\S*\s*(비율|비중|퍼센트)|(해외|외국)\S*\s*나가는\s*(비율|비중)/, '수출 비중'],
    [/수출\s*국가\s*수출\s*회원\s*수출\s*낙찰\s*(사간|사가는|가져간)?\s*(비율|비중|퍼센트)/, '수출 비중'],
    [/(국내|내수)\s*(딜러|상사|업체|회원)\S*\s*(사간|사가는|가져간|낙찰)\S*(\s*(물량|대수|차))?|국내\S*\s*팔린\s*차\S*/, '내수 낙찰 몇 대'],
    [/(요즘|요새)?\s*(안\s*나가는|안\s*팔리는|못\s*판|쌓인|쌓여\s*있는|남아\s*있는)\s*(차|차량|물량)\S*(\s*얼마나\s*(쌓였|남았|있)\S*)?/, '현재 유찰 재고 몇 대'],
    [/(새로|신규로?)\s*(가입|들어온|등록)\S*\s*(업체|회원|회원사|상사)\S*|가입\S*\s*(업체|회원사?)\s*(수|몇)\S*/, '신규 회원'],
    [/(사겠다는|살|찾는|사는)\s*(사람|회원|바이어|업체)\S*\s*(없는|적은|부족한)\s*(차|차량)\S*|수요\S*\s*(없는|부족한)\s*(차|차량)\S*/, '회원 부족 유찰 재고'],
    [/희망가\s*내림\s*비율/, '희망가 조정 이행률'],   // 2026-12-24 화면 이름이 바뀐 것
    [/(물량|공급|차)\S*\s*(모자란|부족한|달리는)\s*(차종|차|차량|모델)\S*|더\s*(가져와야|확보해야)\s*(하는|할)\s*(차|차종|차량)\S*/, '공급 부족 차량 리스트'],
    [/(부서|조직)별(로)?(\s*(어떻게|얼마나)\s*(했|했는지)\S*)?(\s*(성적|실적))?/, '팀별 출품 낙찰'],
    [/(어디|어느)\s*(지역|권역|대륙)\S*\s*(많이\s*)?(수출|나가|팔려)\S*|(지역|대륙)별\s*수출/, '권역별 수출 낙찰'],
    [/(값|가격)\S*\s*(내려야|낮춰야|비싼|비싸게)\S*(\s*(하는|되는|나온|내놓은|할))?\s*(차|차량)\S*/, '가격 조정 유찰 재고'],
    [/(돈|얼마나?)\s*(얼마나?\s*)?(벌었|남겼|남았어\?*$)\S*|벌이|수익(?!\S*률)/, '매출이익']
  ];
  function syn(q) { for (var i = 0; i < SYN.length; i++) if (SYN[i][0].test(q)) { var n = q.replace(SYN[i][0], ' ' + SYN[i][1] + ' ').replace(/\s+/g, ' ').trim(); if (n !== q) return n; } return q; }
  function one(q1) {
    var qr = q1; q1 = syn(q1);
    var h = one0(q1), A = window.__kaaAI;
    if (typeof h === 'string' && FALL.test(h) && q1 === qr) { try { var cs1 = casual(qr); if (cs1) return cs1; } catch (e) {} }   // 2026-12-15: 업무 낱말 없는 질문에 화면 글자를 이어 붙이지 않음
    if (typeof h !== 'string' || !A || A.state !== 'ready' || /게시 자료에 없습니다|바로 답합니다|더 필요한 숫자|이어서 이해한 질문|보관본/.test(h)) return h;
    var fb = FALL.test(h), headOf = function (x) { var d = document.createElement('div'); d.innerHTML = x; return d.textContent.replace(/\s+/g, '').slice(0, 60); };
    var per = q1.match(PERW) || [], tm = (q1.match(TEAMW) || []).map(function (x) { return x.replace(/^[^a-zA-Z가-힣]+/, ''); }), ct = countriesHit(q1).map(cname);
    var sk = q1.replace(PERW, ' ').replace(TEAMW, ' '); ct.forEach(function (n) { sk = sk.replace(n, ' '); }); sk = sk.replace(/\s+/g, ' ').trim();
    if (sk.replace(/[^가-힣a-zA-Z]/g, '').length < 2) return h;
    var ent = per.concat(tm).concat(ct).join(' ').replace(/\s+/g, ' ').trim(), mk = function (c) { return (ent && !/이번 달|올해|다음 경매|전년/.test(c) ? ent + ' ' : (tm.concat(ct).join(' ') ? tm.concat(ct).join(' ') + ' ' : '')) + c; };
    var chip = function (rs) { return rs.length ? '<div class="chq" style="margin:8px 0 2px">' + rs.map(function (r) { return '<button type="button" data-q="' + esc(mk(r.c)) + '" style="background:#EEF3FB;color:#12325F;border:1px solid #C9D7EE">' + esc(mk(r.c)) + '</button>'; }).join('') + '</div>' : ''; };
    return A.match(sk).then(function (r) {
      var TH = A.th; if (!r || !r.length || r[0].s < TH.min) return h;
      if (!fb) {   // 규칙이 답을 냈을 때: AI가 아주 확실하고 답이 다르면 AI 답, 꽤 확실하면 아래에 다른 뜻 단추
        var mg = r[0].s - (r[1] ? r[1].s : 0), lv = r[0].s >= TH.top && mg >= TH.tmg ? 2 : r[0].s >= TH.sure && mg >= TH.mg ? 1 : 0;
        if (!lv) return h;
        var qa = mk(r[0].c), ctx0 = ST.ctx;
        return Promise.resolve(one0(qa)).then(function (ha) {
          if (typeof ha !== 'string' || FALL.test(ha) || /게시 자료에 없습니다/.test(ha) || headOf(ha) === headOf(h)) { ST.ctx = ctx0; return h; }
          ST.ctx = ctx0;
          if (lv === 2) return '<p class="cbm">AI는 아래 뜻으로 읽었습니다. 찾는 답이 아니면 눌러 주세요.</p>' + chip([r[0]]) + '<div style="height:8px"></div>' + h;
          return h + '<p class="cbm" style="margin-top:10px">다른 뜻이었다면 아래를 눌러 주세요.</p>' + chip([r[0]]);
        });
      }
      var sure = r[0].s >= TH.sure && r[0].s - (r[1] ? r[1].s : 0) >= TH.mg, near = r.filter(function (x) { return x.s >= r[0].s - 0.03 && x.s >= TH.min; }).slice(0, 3);
      if (sure) {
        var q2 = mk(r[0].c);
        return Promise.resolve(one0(q2)).then(function (h2) {
          if (typeof h2 !== 'string' || FALL.test(h2)) return h;
          if (!/찾지 못했습니다/.test(h)) return '<p class="cbm">AI가 이해한 질문: ' + esc(q2) + '</p>' + h2 + '<div style="height:12px"></div>' + h;
          return '<p class="cbm">AI가 이해한 질문: ' + esc(q2) + '</p>' + h2 + (near.length > 1 ? '<p class="cbm" style="margin-top:10px">다른 뜻이었다면 아래에서 골라 주세요.</p>' + chip(near.slice(1)) : '');
        });
      }
      if (/찾지 못했습니다/.test(h)) return '<p>질문과 뜻이 가까운 항목을 AI가 골랐습니다. 눌러서 확인해 주세요.</p>' + chip(near);
      return h + '<p class="cbm" style="margin-top:10px">찾는 내용이 아니면 AI가 고른 가까운 질문을 눌러 주세요.</p>' + chip(near);
    }).catch(function () { return h; });
  }
  // 2026-12-15 밤 사용자 지시("'근거는' 같은 것도 답하게"): 앞 답의 근거 · 출처 · 계산 방법을 이어 물으면 앞 질문 기준으로 답함
  var BASQ = /^(그럼|그러면|그건|그거|근데|이건|이거|저건|위)?\s*(그\s*|이\s*)?(숫자|수치|답|예상|예측|값)?\s*(의|은|는)?\s*(근거|출처|기준|산식|계산\s*(방법|식|방식)?|산출\s*(근거|방법)?|어떻게\s*(계산|나온|나왔|구한|구했|산출|뽑|만든|만들|예측|예상)\S*(\s*(거|건|것)\S*)?|어디서\s*(나온|나왔|가져)\S*(\s*(거|건|것|숫자)\S*)?)\s*(는|은|가|이|도|요|야|뭐야|뭔데|뭐지|뭐에요|뭐예요|뭔가요|알려\s*줘|설명해\s*줘|가\s*뭐야|는\s*뭐야)?\s*[?？!.]*$/;
  function goalTxt() { var na = nextAuc(), y = na ? na.y : kst().y; return y <= 2026 ? '목표는 2026년 조정계획의 주 목표입니다.' : goalYears().indexOf(y) >= 0 ? '목표는 ' + y + '년 사업계획의 주 목표입니다.' : '목표는 일간보고에 실린 주 목표이며, ' + y + '년 목표는 그해 첫 회차 일간보고부터 실립니다.'; }
  function basis(pq) {
    var src = (ST.src || '').replace(/^출처\s*·\s*/, ''), h = '<p><b>앞 답(' + esc(pq) + ')의 근거입니다.</b></p>';
    if (/예상|예측|전망|내일/.test(pq) || (/이번\s*주/.test(pq) && /일간보고/.test(src))) {
      h += '<p class="cbkc">예상 낙찰대수 = 공급과 수요를 7 : 3으로 곱해 합친 일간보고 산식 값입니다. 공급 = 이번 출품 명단을 분류 · 업체 · 재출품 차수별로 나눠 최근 4개 회차 낙찰률을 곱한 합, 수요 = 직전 4개 회차 낙찰대수 평균입니다. 여기에 외부 환경 · 특이 회차 보정을 곱합니다.</p>'
        + '<p class="cbkc">경매 전날(화요일) 일간보고는 이 값과 2024년부터의 차량 단위 학습 모형 값을 섞어 냅니다. 범위는 예상값 ±2.9%입니다.</p>'
        + '<p class="cbkc">매출이익 예상 = 항목별 산식 합계(수수료 · 상품이익 등)와 전사 회귀식(지난 재무 확정 실적에 맞춘 식) 값의 평균입니다. ' + goalTxt() + '</p>'
        + '<p class="cbkc">자료 = 그날 18시 조금 지나 받은 ERP 출품관리 · 매입관리 · 매출관리 원천과 지난 회차 경매 결과입니다. 예상이 얼마나 맞았는지는 "예측 정확도"로 물어보시면 회차별 오차를 보여 드립니다.</p>';
    } else {
      h += '<p class="cbkc">' + (src ? '출처 = ' + esc(src) + '. ' : '') + 'ERP에 게시된 화면의 값을 그대로 읽은 숫자입니다. 증감 · 비율 · 회차당 평균은 그 값끼리 빼거나 나눈 것이고, 봇이 새로 추정한 값은 없습니다.</p>'
        + '<p class="cbkc">경매 실적은 출품 및 낙찰 추이(낙찰취소 반영), 팀 실적 · 매출이익은 일간 · 주간 · 월간보고, 수출은 회원사 분석, 유찰 재고는 MATCH-UP 프로젝트 값을 씁니다. 원본 화면에서 같은 숫자를 확인하실 수 있습니다.</p>';
    }
    return h;
  }
  function one0(q1) {
    ST.note = ''; ST.near = '';
    if (BASQ.test(String(q1).trim()) && ST.ctx && ST.ctx.q && String(q1).trim().length <= 24) return basis(ST.ctx.q);
    var q = follow(q1).replace(/(제일|가장)\s*많이\s*(팔린|낙찰된)\s*(날|회차|주|경매)/, '낙찰 제일 많았던 회차').replace(/(제일|가장)\s*(적게|안)\s*(팔린|낙찰된)\s*(날|회차|주|경매)/, '낙찰 제일 적었던 회차'), o = parse(q), h = null;
    if (/^(고마워|고맙|감사|수고|ㄱㅅ|땡큐|thanks|thank you|thx|굿|좋아|알겠|넵|네$|ㅇㅋ$|오케이$)/i.test(q) && q.length <= 14) return '<p>네. 더 필요한 숫자가 있으면 이어서 물어 주세요.</p>';
    if (/^(최근 회차\s*)?(회사|전사|경매|경매장|실적|매출)?\s*(은|는|이|가)?\s*(상황|분위기|근황|어때|어떤가요?|어떻게\s*돼\S*|잘\s*(되|돼)\S*|괜찮\S*)(\s*(어때|어떤가요?|알려줘|좀))*\s*[?？]*$/.test(q) && !teamsHit(q).length) {
      var R = rounds(), mb = null; try { mb = blockDoc('주간보고', /^\d+월 누적\s*\(/, 8, (+lastDate().slice(5, 7)) + '월 누적 · 실적 / 월 목표'); } catch (e) {}
      ST.ctx = { q: '최근 회차 실적' };
      return ansRound(R[R.length - 1], parse('최근 회차')) + (mb || '');
    }
    try { h = pre(q, o); } catch (e) { h = null; }
    if (h == null) h = answer0(q);
    var note = ST.note; ST.note = '';
    if (ST.near && typeof h === 'string') { h = '<p class="cbm">' + esc(ST.near) + '</p>' + h; } ST.near = '';
    if (!/^(안녕|하이|hi|hello)/i.test(q) && q.length >= 2) ST.ctx = { q: q };
    var _ss = function (x) { if (typeof x === 'string') { var m = x.replace(/<[^>]+>/g, ' ').match(/출처\s*·\s*[^|]{2,70}/); ST.src = m ? m[0].trim() : ''; } return x; };
    if (typeof h === 'string') _ss(h); else if (h && h.then) h = h.then(_ss);
    if (note && typeof h === 'string') h = '<p class="cbm">이어서 이해한 질문: ' + esc(note) + '</p>' + h;
    else if (note && h && h.then) h = h.then(function (x) { return '<p class="cbm">이어서 이해한 질문: ' + esc(note) + '</p>' + x; });
    return h;
  }
  /* 2026-12-14 6만 개 점검: 띄어쓰기 없이 붙여 쓴 질문(예 카니발주로어디로팔려 · 아반떼러시아낙찰)을 국가 · 차종 · 팀 · 지표 낱말 기준으로 띄움 */
  var SPW = null;
  function despace(q) {
    q = String(q).replace(/출품\s*번호\s*(\d{2,5})(?=[가-힣])/g, ' 출품번호 $1 ').replace(/^\s*KAA\s*Bot(?=[가-힣A-Z0-9][^ ]*\d)/i, '').trim();
    if (!/[가-힣A-Za-z0-9\-\/]{6,}/.test(q) || !KB) return q;
    if (!SPW) {
      var w = {}; (KB.tables['수출 국가별 회원사 · 낙찰'] || { rows: [] }).rows.forEach(function (r) { var n = r[0].replace(/\(.*\)/, '').trim(); if (n.length >= 2 && !/미확정/.test(n)) w[n] = 1; });
      (KB.tables['수출 차종 × 국가'] || { rows: [] }).rows.forEach(function (r) { var n = String(r[0]).trim(); if (n.length >= 2 && n.length <= 12) w[n] = 1; });
      ('KAABot|CIS/중앙아시아|중앙아시아|중동|아프리카|유럽|중남미|북미|오세아니아|상반기|하반기|회차당|회차수|회차 수|연간|분기|반기|FC|출영|플매|법인|출품영업|플랫폼매입|법인영업|코오롱인증중고차|시너지|출품|낙찰률|낙찰율|낙찰|유찰|재출품|실적|결과|매출이익|영업이익|수출|내수|재고|공매|회차|몇대|몇 대|어디로|주로|목표|달성률|누적|평균|비교|대비|순위|뉴스|기사|알려줘|알려주세요|보여줘|확인해줘|정리해줘|얼마야|부탁해|궁금해|혹시|근데|그럼|저기|빨리|궁금한데|하나만 물어볼게').split('|').forEach(function (n) { w[n] = 1; });
      var ks = Object.keys(w).sort(function (a, b) { return b.length - a.length; }).map(function (k) { var e = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return (/^\d/.test(k) ? '(?<!\\d)' : '') + e + (/\d$/.test(k) ? '(?!\\d)' : ''); });   // 2026-12-22: 숫자 차종(208 · 308)이 출품번호 2085 안에서 잘라지지 않게
      SPW = new RegExp('(' + ks.join('|') + ')', 'g');
    }
    return q.replace(/[가-힣A-Za-z0-9\-\/]{6,}/g, function (run) { return ' ' + run.replace(SPW, ' $1 ') + ' '; }).replace(/회차수/g, '회차 수').replace(/실적은/g, '실적 ').replace(/\s+/g, ' ').trim();
  }
  function ansLong(q) {   // 2026-12-15 13시: 가격 조정 필요 재고 화면의 팀별 장기재고(5회차 이상)
    var J = KB.tables['유찰 재고 판정별'];
    if (/장기\s*재고|오래\s*(?:된|남은)?\s*(?:재고|차|유찰\s*재고)/.test(q)) {   // 2026-12-15 13시: 가격 조정 필요 재고 화면의 팀별 장기재고(5회차 이상)
      var LD = (KB.docs.filter(function (x) { return /현재 유찰 재고/.test(x.name); })[0] || {}).text || '', LR2 = [], LJ = LD.replace(/\s+/g, ' '), LGN = (/장기재고\s*\|?\s*(\d)회차 이상/.exec((KB.docs.filter(function (x) { return x.name === '매칭테이블 요약'; })[0] || {}).text || '') || [])[1] || '5';   // 2026-12-29: 2027년 오더부터 4회차 이상(기준은 요약 화면에서 읽음)
      LJ.replace(/(출품영업|FC|법인영업|플랫폼매입|코오롱인증중고차\(시너지\)) ?([\d,]+대) ?[\d,]+대 중 ([\d.]+)% ?(?:팀(?: 전체)? 유찰 재고 중)? ?장기재고 ?(?:\(5회차 이상\))? ?([\d,]+)대/g, function (m0, t1, n1, p1b, l1) { if (!LR2.some(function (r) { return r[0] === t1; })) LR2.push([t1, n1, l1]); });   // 2026-12-24: 줄 나눔이 바뀌어도 읽게 한 줄로 이어서 찾음
      if (LR2.length) { var LT = LR2.reduce(function (s2, r) { return s2 + +r[2].replace(/,/g, ''); }, 0);
        return kp('현재 유찰 재고 중 장기재고(' + LGN + '회차 이상) ' + n0(LT) + '대 · ' + J.last + ' 경매 기준', LR2.map(function (r) { return [r[0], r[2] + '대', '', '가격 조정 필요 재고 ' + r[1], 'nt']; }), '장기재고 = 최근 8개 회차에 ' + LGN + '회차 이상 출품되고도 안 팔린 차') + src('MATCH-UP 프로젝트 가격 조정 필요 재고(' + J.last + ' 경매 기준)'); }
    }
    if (/유찰/.test(q) && /(?:많이|많은|많았던|제일|가장|최다|순위|순으로|오래)/.test(q) && /(?:차|차량|재고|대)/.test(q) && !/희망가|비싼|낙찰가/.test(q) && !/(?:팀|회차|공매|국가|월|분기|년|차종|모델|연식)/.test(q.replace(/유찰\s*재고/g, ''))) {   // 2026-12-17: 유찰 많이 된 차 = 현재 유찰 재고를 최근 기간 유찰 횟수 순으로
      var VT = KB.tables['현재 유찰 재고 차량'], VC = VT.cols, VR = VT.rows.slice(), vi = function (n) { return VC.indexOf(n); };
      var vj = /가격\s*조정/.test(q) ? '가격 조정' : /회원\s*부족/.test(q) ? '회원 부족' : '';
      if (vj) VR = VR.filter(function (r) { return r[vi('판정')] === vj; });
      var sf9 = stkSel(q); if (sf9) { VR = VR.filter(sf9.f); vj = sf9.t + (vj ? ' ' + vj : ''); }   // 2026-12-27: 제조사 · 유종 조건
      VR.sort(function (a2, b2) { return (+b2[vi('최근 기간 유찰(회)')] || 0) - (+a2[vi('최근 기간 유찰(회)')] || 0) || (+b2[vi('낙찰가 중앙값 대비 희망가(%)')] || 0) - (+a2[vi('낙찰가 중앙값 대비 희망가(%)')] || 0); });
      if (VR.length) return '<p><b>' + (vj || (stkFull() ? '' : '가격 조정 · 회원 부족 ') + '유찰 재고') + ' ' + n0(VR.length) + '대 중 유찰 많은 차 · ' + J.last + ' 경매 기준</b></p>' + table(['출품번호', '차종 · 연식', '트림', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '출품 팀', '판정'], VR.slice(0, 10).map(function (r) { return [r[vi('출품번호')], r[vi('차종 · 연식')], r[vi('트림')], +r[vi('최근 기간 유찰(회)')], +r[vi('희망가(만원)')], +r[vi('낙찰가 중앙값(만원)')], r[vi('출품 팀')], r[vi('판정')]]; }), [0, 0, 0, 0, 0, 0, 0, 0], [2, 5]) + src('MATCH-UP 프로젝트 현재 유찰 재고(최근 8개 회차 유찰 횟수)');
    }
    return null;
  }
  /* 2026-12-23 사용자 지적("업체별로 알 수 있나"를 불평으로 읽고 답하지 못함): 업체별 출품 · 낙찰(최근 8개 회차). 앞 질문의 팀 · 회차를 이어받음 */
  function ansVen(q0) {
    var VT = KB.tables['업체별 출품 · 낙찰']; if (!VT) return null; var q = String(q0 || '').trim(), uc = /유찰/.test(q) && /\d{1,2}\s*\/\s*\d{1,2}|\d+\s*월\s*\d+\s*일|최근\s*(?:회차|경매)|(?:이번|지난)\s*(?:경매|회차|주)/.test(q) && !/재고|횟수|\d\s*회(?!차)|많은|남은|회원|공매|희망가/.test(q), R = VT.rows, key = function (v) { return String(v).replace(/주식회사|유한회사|\(주\)|[\s·()_]/g, '').toLowerCase(); };
    if (ST.ctx && ST.ctx.rp && /공매/.test(String(ST.ctx.q)) && q.length <= 34 && !/경매|출품\s*(?:대수|순위)/.test(q)) return null; /* 공매 뒤 이어 묻기 */
    if (/kai|라이브|수출|내수|회원|바이어|매칭|매치업|match|공매|유찰|재고|조건|희망가|가격|출품\s*(?:구조|구분|대행|취소)|성약|매출|수수료|이익|인센티브|에누리|예상|예측|목표|달성|이행|오더|상사\s*(?:수|몇)|경매장|신규|재출품|(?:^|[^준])비중|1\s*대\s*당|대당|평균\s*낙찰가/i.test(uc ? q.replace(/유찰/g, '낙찰') : q)) return null;
    var by = /(?:업체|거래처|출품처|출품사|상사)\s*별|(?:어느|어떤|무슨)\s*(?:업체|거래처|출품처|출품사)|(?:업체|거래처|출품처|출품사)\s*(?:순위|랭킹|top|상위|목록|리스트|명단)|(?:많은|많이|높은|적은|낮은)\s*(?:출품한|낙찰된|낙찰한|나온|한|낸)?\s*(?:업체|거래처|출품처|출품사)|(?:업체|거래처|출품처)\s*(?:까지|단위|수준|기준)/i.test(q), kq = key(q), hit = [];
    if (!by && q.length >= 2) { var N = {}; R.forEach(function (r) { N[r[2]] = 1; }); Object.keys(N).forEach(function (n) { var k = key(n); if ((k.length >= 3 || (k.length === 2 && new RegExp('(^|\\s)' + k + '(\\s|은|는|이|가|의|$)|' + k + '(\\d|출품|낙찰|최근)|(?:회차|경매|주식회사)\\s*' + k + '\\s*(?:몇|\\d|출품|낙찰|최근)', 'i').test(q))) && !/^(플랫폼매입|신규기타|법인협력점|업체미기재|자사법인|자사클레임|중고차마트|오토플러스주?)$/.test(k) && kq.indexOf(k) >= 0) hit.push(n); });
      if (hit.length && !/출품|낙찰|실적|몇|대수|어때|어땠|결과|추이|성적/.test(q) && kq.length > Math.max.apply(null, hit.map(function (n) { return key(n).length; })) + 2) hit = []; }
    if (!by && !hit.length && ST.ctx && /업체별 출품 낙찰/.test(String(ST.ctx.q)) && /^(?:그럼|그러면|그건)?\s*[\d\/월일\s가-힣A-Za-z]{1,14}(?:은|는|도|요)?\s*[?？]*$/.test(q) && !/출품|낙찰|실적|왜|이유|원인|근거/.test(q)) { var of = parse(q); by = !!(of.md || of.month || of.latest || teamsHit(q).length); }
    if (!by && !hit.length || uc && !hit.length) return null;
    if (hit.length > 1) { var mx = Math.max.apply(null, hit.map(function (n) { return key(n).length; })); hit = hit.filter(function (n) { return key(n).length === mx; }); }
    hit.forEach(function (n) { if (/^\d/.test(n)) q = q.split(n).join(' ' + n + ' '); });   // 2026-12-25: '11/18153네트워크'처럼 숫자로 시작하는 업체를 날짜에 붙여 쓴 질문
    var o = parse(q), tm = teamsHit(q), cq = ST.ctx && ST.ctx.q ? String(ST.ctx.q) : '', used = '';
    if (by && cq && !tm.length) { var t0 = teamsHit(cq); if (t0.length && !/전체|전사/.test(q)) { tm = t0; used = cq; } }
    if (!o.md && !o.month && !o.latest && !o.year && by && cq) { var oc = parse(cq); if (oc.md || oc.month || oc.latest) { o.md = oc.md; o.month = oc.month; o.latest = oc.latest; o.year = oc.year; used = cq; } }
    if (o.latest === 'up') o.latest = 1;
    var DS = []; R.forEach(function (r) { if (DS.indexOf(r[0]) < 0) DS.push(r[0]); }); var fr = o.md || o.latest ? findRound(o) : null, note = '', pk;
    if (fr && DS.indexOf(fr[0]) >= 0) pk = [fr[0]];
    else if (o.month && !fr) { pk = DS.filter(function (d) { return +d.slice(5, 7) === o.month && (!o.year || +d.slice(0, 4) === o.year); }); }
    else if (hit.length && !fr) pk = DS.slice();
    if (!pk || !pk.length) { if (fr || o.month || o.year) note = '업체별 자료는 최근 8개 회차(' + md(DS[0]) + '~' + md(DS[DS.length - 1]) + ')만 있어 최근 회차로 답합니다.'; pk = [DS[DS.length - 1]]; }
    if (/내일|모레|다음\s*(?:경매|회차|주)|이번\s*(?:출품|수요일)|수요일\s*경매/.test(q) || !thisWeekDone() && /이번\s*(?:경매|회차|주)/.test(q)) { var na9 = nextAuc(); if (na9 && /출품|나와|나오|올라|등록/.test(q) && !/낙찰|유찰|팔/.test(q)) note = na9.t + ' 경매에 등록된 업체별 대수는 게시 자료에 없어 지난 경매 실적으로 답합니다.'; }   // 2026-12-29
    var tl = pk.length === 1 ? md(pk[0]) + ' 회차' : o.month ? o.month + '월(' + pk.length + '개 회차)' : '최근 ' + pk.length + '개 회차', S = R.filter(function (r) { return pk.indexOf(r[0]) >= 0 && (!tm.length || tm.some(function (t) { return t[2].indexOf(r[1]) >= 0; })); }), sr = src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계라 공식 낙찰과 조금 다를 수 있음)');
    if (hit.length) { S = S.filter(function (r) { return hit.indexOf(r[2]) >= 0; }); if (!S.length) return null; var n1 = 0, w1 = 0, tn = {}; S.forEach(function (r) { n1 += r[3]; w1 += r[4]; tn[teamOf(r[1])] = 1; });
      ST.ctx = { q: q }; return (note ? tk(note) : '') + kp(hit[0] + ' · ' + tl, (uc ? [['유찰', n0(n1 - w1) + '대', p1(n1 ? (n1 - w1) / n1 * 100 : 0), '유찰률', 'nt']] : []).concat([['출품', n0(n1) + '대', Object.keys(tn).join(' · '), '', 'nt'], ['낙찰', n0(w1) + '대'], ['낙찰률', p1(n1 ? w1 / n1 * 100 : 0)]])) + (pk.length > 1 ? table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], pk.map(function (d) { var a = 0, b = 0; S.forEach(function (r) { if (r[0] === d) { a += r[3]; b += r[4]; } }); return [md(d), a, b, a ? b / a * 100 : 0]; }), [0, 0, 0, 'p']) : '') + sr; }
    var G = {}, tN = 0, tW = 0; S.forEach(function (r) { var g = G[r[2]] || (G[r[2]] = [r[2], teamOf(r[1]), 0, 0]); g[2] += r[3]; g[3] += r[4]; tN += r[3]; tW += r[4]; }); var L = Object.keys(G).map(function (k) { return G[k]; }); if (!L.length) return null;
    var low = /적은|낮은/.test(q), mt = /낙찰\s*률/.test(q) ? 4 : /낙찰/.test(q) ? 3 : 2; L = L.map(function (g) { return [g[0], g[1], g[2], g[3], g[2] ? g[3] / g[2] * 100 : 0]; }); if (mt === 4) L = L.filter(function (g) { return g[2] >= 10; }); L.sort(function (a, b) { return low ? a[mt] - b[mt] : b[mt] - a[mt]; });
    var tn1 = tm.length ? tm.map(function (t) { return t[0]; }).join(' · ') : '전체 팀', rs = L.slice(0, 15); ST.ctx = { q: (tm.length ? tm[0][0] + ' ' : '') + (pk.length === 1 ? (+pk[0].slice(5, 7)) + '/' + (+pk[0].slice(8, 10)) : o.month ? o.month + '월' : '') + ' 업체별 출품 낙찰' }; if (used) ST.note = tn1 + ' ' + tl + ' 업체별 출품 · 낙찰';
    return (note ? tk(note) : '') + kp(tn1 + ' · ' + tl + ' 업체별', [['업체', n0(Object.keys(G).length) + '개소'], ['출품', n0(tN) + '대'], ['낙찰', n0(tW) + '대', '낙찰률 ' + p1(tN ? tW / tN * 100 : 0), '', 'nt']], (mt === 4 ? '출품 10대 이상 업체를 낙찰률' : mt === 3 ? '낙찰' : '출품') + (low ? ' 적은' : ' 많은') + ' 순 ' + rs.length + '개소') + table(tm.length ? ['업체', '출품(대)', '낙찰(대)', '낙찰률(%)'] : ['업체', '팀', '출품(대)', '낙찰(대)', '낙찰률(%)'], rs.map(function (g) { return tm.length ? [g[0], g[2], g[3], g[4]] : [g[0], g[1], g[2], g[3], g[4]]; }), tm.length ? [0, 0, 0, 'p'] : [0, 0, 0, 0, 'p']) + sr;
  }
  /* 2026-12-26 06:41 점검: 연말 · 내년 경매 일정, 다음 회차 번호, 휴일 일간보고, 봇이 쓰는 AI, 희망가 순 유찰 재고, 이번 달 · 지난달 수출 비중 */
  function sumBy(R, i) { return R.reduce(function (a, r) { return a + (+r[i] || 0); }, 0); }
  /* 2026-12-26 13:41 점검: matchup */
  /* ---------- MATCH-UP 묶음(2026-12-26): 오더 결과 · 이행률 · 유찰 횟수 · 요청 희망가 · 회원 부족 분포 ---------- */
  function qx_matchup_T(n) { return KB.tables['매칭테이블 ' + n] || null; }
  function qx_matchup_D(n) { var d = docOf('매칭테이블 ' + n); return d ? String(d.text).replace(/\s+/g, ' ') : ''; }
  function qx_matchup_n(s) { return +String(s).replace(/,/g, ''); }
  function qx_matchup_ok(x, h) { if (h) ST.ctx = { q: x }; return h || null; }   // 이어 묻기를 위해 질문을 남김
  function qx_matchup_sg(v, u) { return (v > 0 ? '+' : v < 0 ? '▼' : '') + n0(Math.abs(v)) + u; }
  function qx_matchup_wd(d) {   // '12/30' 의 요일(연도는 최근 회차 기준, 월이 작아지면 다음 해)
    var L = lastDate(), a = String(d).split('/'), y = +L.slice(0, 4) + (+a[0] < +L.slice(5, 7) - 6 ? 1 : 0);
    return '일월화수목금토'.charAt(new Date(Date.UTC(y, +a[0] - 1, +a[1])).getUTCDay());
  }
  function qx_matchup_teams(x) {   // 표에 적힌 팀 이름으로
    return [['출품영업', /출품\s*영업|출영/], ['FC', /(?:^|[^a-z])fc(?![a-z])|에프씨/i], ['법인영업', /법인\s*영업|법인\s*팀|법인(?=은|는|이|도|\s|$|유찰|희망가|가격|차량|재고|회원|오더|요청|이행|알려|좀|확인|보여|보고|궁금|얼마|뭐|몇)/], ['플랫폼매입', /플랫폼|플매/], ['코오롱인증중고차(시너지)', /시너지|인증\s*중고차/]]
      .filter(function (t) { return t[1].test(x); }).map(function (t) { return t[0]; });
  }
  /* 질문이 가리키는 결과 회차: '12/16 오더' = 그 다음 회차 결과, 날짜가 없으면 표의 마지막 회차. 표에 없는 날짜 · 월 단위면 null */
  function qx_matchup_round(x, T) {
    var ds = T.rows.map(function (r) { return r[0]; }).filter(function (d, i, a) { return /^\d+\/\d+$/.test(d) && a.indexOf(d) === i; });
    if (/최근\s*8\s*개?|8\s*개\s*회차|회차당|8\s*회차\s*평균/.test(x)) return 'avg';
    var m = x.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})\s*일?\s*(오더)?/);
    if (m) { var d = +m[1] + '/' + +m[2], i = ds.indexOf(d); if (m[3]) return i >= 0 ? ds[i + 1] || null : T.base === d ? T.last : null; return i >= 0 ? d : null; }
    if (/\d{1,2}\s*월|이번\s*달|지난\s*달|올해|작년|분기|누적|지지난|저저번/.test(x)) return null;
    if (/(?:지난|저번)\s*주(?!\s*보다)/.test(x)) { var k = kst(), L = lastDate(), gap = (Date.UTC(k.y, k.mo - 1, k.dd) - Date.UTC(+L.slice(0, 4), +L.slice(5, 7) - 1, +L.slice(8, 10))) / 864e5; if (gap <= (k.wd + 6) % 7) return ds[ds.length - 2] || null; }   // 이번 주 경매가 끝났으면 그 앞 회차
    return ds[ds.length - 1];
  }
  function qx_matchup_due(P) { var m = qx_matchup_D('요약').match(/(\d+\/\d+)\(.\) ((?:\S+ )?\d+시) 요청 회신 마감/); return m ? m[1] + ' ' + m[2] : P.due; }   // 예 '12/29 18시'
  function qx_matchup_ord(d, T) {   // 결과 회차 → 그 결과를 낸 오더 날짜
    var ds = T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return /^\d+\/\d+$/.test(v) && a.indexOf(v) === i; }), i = ds.indexOf(d);
    var o = d === T.last ? T.base : i > 0 ? ds[i - 1] : ''; return (o ? o + ' 오더 · ' : '') + d + ' 결과';
  }
  function qx_matchup_now() {   // 진행 중인 오더 {o: 오더 날짜, r: 결과를 집계할 경매일}
    var m = qx_matchup_D('첫 화면').match(/(\d+\/\d+) 오더\(진행 중\) · (\d+\/\d+) 결과로 집계/) || qx_matchup_D('요약').match(/(\d+\/\d+) 오더 · (\d+\/\d+) 경매로 결과 집계/); return m ? { o: m[1], r: m[2] } : null;
  }
  function qx_matchup_od(x) { var m = x.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})\s*일?\s*(?:자\s*)?오더/); return m ? +m[1] + '/' + +m[2] : ''; }   // '12/16 오더'의 날짜
  function qx_matchup_cur(x, f) {   // 진행 중인 오더의 결과를 물으면 집계일을 먼저 알리고 지난 오더 값을 참고로 붙임
    var N = qx_matchup_now(), W = /(?:이번|현재|지금|진행\s*중인?)\s*오더/; if (!N || !(W.test(x) || qx_matchup_od(x) === N.o)) return null;
    var h = f(W.test(x) ? x.replace(W, '지난 오더') : x.replace(/\d{1,2}\s*(?:\/|월)\s*\d{1,2}\s*일?\s*(?:자\s*)?오더/, '지난 오더'), true); if (!h) return null;
    return '<p><b>이번 오더(' + N.o + ') 결과는 ' + N.r + '(' + qx_matchup_wd(N.r) + ') 경매가 끝나면 집계합니다.</b> 아래는 참고로 지난 오더 값입니다.</p>' + h;
  }
  /* 차종 집기: 게시 표의 차종 이름에서 '더 뉴 · 올 뉴 · 신형' 같은 앞말과 괄호를 뗀 이름으로 찾는다 */
  function qx_matchup_nz(s) { return String(s || '').replace(/\(주\)/g, '').replace(/Ⅲ/g, '3').replace(/Ⅱ/g, '2').replace(/II(?![A-Z])/g, '2').replace(/\([^)]*\)/g, '').replace(/[\s\-]/g, '').toLowerCase(); }
  function qx_matchup_core(name) { return String(name).replace(/\s*\d{4}년식$/, '').replace(/^(?:더\s*뉴|디\s*올\s*뉴|더\s*올\s*뉴|올\s*뉴|베리\s*뉴|더\s*기아|기아|더\s*넥스트|신형|뉴|더|디)\s*/, '').replace(/^기아\s*/, ''); }
  function qx_matchup_keys() {
    if (KB.__mk) return KB.__mk;
    var K = {}, add = function (k) { if (k.length >= 2 && !/^\d+$/.test(k)) K[k] = 1; }, all = [];
    ['현재 유찰 재고 차량', '공급 부족 차량 리스트', '매칭테이블 15% 초과 차량'].forEach(function (n) { var T = KB.tables[n]; if (T) T.rows.forEach(function (r) { all.push(r[1]); }); });
    all.forEach(function (n) {
      var c = qx_matchup_core(n), z = qx_matchup_nz(c), f = qx_matchup_nz(String(n).replace(/\s*\d{4}년식$/, '')); add(z); add(f);
      var h = c.match(/^[가-힣]{2,}/), t = c.match(/^[A-Z]{2}([가-힣]{2,})/); if (h) add(h[0]); if (t) add(t[1]);   // 포터II는 '포터', LF쏘나타는 '쏘나타'로도
      var w = qx_matchup_nz(c.split(/\s+/)[0]); add(w);
    });
    ['그랜드', '스타', '제네', '디스', '레인', '더뉴', '신형', '크로스', '올뉴', '마이스터', '모델'].forEach(function (k) { delete K[k]; });
    return KB.__mk = Object.keys(K).sort(function (a, b) { return b.length - a.length; });
  }
  function qx_matchup_car(x) {   // 반환 {k: 이름 열쇠들, y: 연식, label}
    var s = String(x).replace(/\b(?:erp|kai|kaa|match-?up)\b/ig, ' ').replace(/Ⅲ/g, '3').replace(/Ⅱ/g, '2').replace(/II(?![A-Z])/g, '2').replace(/\([^)]*\)/g, ''), sp = /\s/.test(s.trim()), hit = [], z = s.toLowerCase();
    if (!sp) z = z.replace(/-/g, '');
    qx_matchup_keys().forEach(function (k) {
      var body = k.split('').map(function (c) { return c.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('[\\s\\-]*');
      var pre = /^[a-z0-9]/.test(k) ? '(^|[^a-z0-9])' : k.length <= 2 ? '(^|[^가-힣]|뉴\\s*)' : '(^|.)', post = /\d$/.test(k) ? '(?!\\d|\\s*년)' : /[a-z]$/.test(k) ? '(?![a-z0-9])' : k.length <= 2 ? '(?=$|[^가-힣]|은|는|이|가|도|를|을|의|중|유찰|희망|요청|얼마|회원|연속|초회|공급|처음|랑|와|과)' : '';
      var r = new RegExp(pre + body + post, 'i'), m = z.match(r); if (m) { hit.push(k); z = z.replace(r, '$1 # '); }
    });
    if (!hit.length) return null;
    var y = x.match(/(20[0-3]\d|[0-3]\d)\s*년\s*식?/); y = y ? (y[1].length === 2 ? 2000 + +y[1] : +y[1]) : 0;
    return { k: hit.slice(0, 3), y: y };
  }
  function qx_matchup_is(name, c) {   // 표의 차종이 질문의 차종인지
    var z = qx_matchup_nz(qx_matchup_core(name)), f = qx_matchup_nz(String(name).replace(/\s*\d{4}년식$/, '')), ym = String(name).match(/(\d{4})년식$/);
    if (c.y && (!ym || +ym[1] !== c.y)) return false;
    return c.k.some(function (k) { if (z === k || f === k) return true; var i = z.indexOf(k); if (i < 0) return false; var b = z.charAt(i - 1), a = z.charAt(i + k.length); if (i > 0 && (/^[a-z0-9]/.test(k) ? /[a-z0-9]/ : /[가-힣]/).test(b)) return false; return !(/\d$/.test(k) && /\d/.test(a)) && !(/[a-z]$/.test(k) && /[a-z0-9]/.test(a)); });
  }
  function qx_matchup_cut(s, c) {   // 질문에서 차종 이름을 뺀 나머지
    s = String(s).replace(/Ⅲ/g, '3').replace(/Ⅱ/g, '2'); c.k.forEach(function (k) { s = s.replace(new RegExp(k.split('').map(function (h) { return h.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('[\\s\\-]*'), 'i'), ' '); }); return s;
  }
  function qx_matchup_lab(c, x) {   // 화면에 보일 차종 이름(질문에 쓴 말 그대로)
    return c.k.map(function (k) { var m = String(x).match(new RegExp(k.split('').map(function (h) { return h.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('[\\s\\-]*'), 'i')); return m ? m[0] : k.toUpperCase(); }).join(' · ') + (c.y ? ' ' + c.y + '년식' : '');
  }
  function qx_matchup_no(x) {   // 출품번호(4자리). 연도 · 금액 · 대수는 제외
    var m = x.match(/출품\s*번호\s*(\d{4})(?!\d)/) || x.match(/(?:^|\D)(\d{4})\s*번(?!째)/) || x.match(/(?:^|[^\d,.\/])(\d{4})(?!\d|\s*(?:년|대|만|원|km|회|개|종|명|,\d))/);
    return m ? m[1] : '';
  }

  /* 요청 희망가 · 내릴 금액 · 유찰 횟수(차를 집어 물을 때) */
  /* 2026-12-28: 경매 고지 낱말(자료 = 매칭테이블 경매 고지, 화면 차량 창의 '경매 고지'와 같음) */
  function qx_matchup_gz(no) { var G = qx_matchup_T('경매 고지'), a = G && G.rows.filter(function (r) { return String(r[0]) === String(no); })[0]; return a ? a[1] : ''; }
  function qx_matchup_notice(x) {
    var G = qx_matchup_T('경매 고지'), V = KB.tables['현재 유찰 재고 차량']; if (!G || !V) return null;
    var W = [['침수', /침수/], ['전손', /전손/], ['택시', /택시/], ['부활', /부활\s*(?:차|이력)|부활/], ['보험이력 미확정', /보험\s*이력/], ['수출제한', /수출\s*제한/], ['검사 불가', /검사\s*(?:불가|안\s*되)/], ['주행거리 불명', /주행\s*거리\s*(?:불명|모르|확인\s*(?:불가|안))/], ['계기판 교체', /계기판/], ['마일 표기', /마일(?!리지)/]].filter(function (w) { return w[1].test(x); }), all = !W.length && /(?:경매|차량)\s*고지|고지\s*(?:사항|내용|있는|차)/.test(x);
    if (!W.length && !all) return null;
    var n8 = all && x.match(/(?:^|[^\d,.])(\d{4})(?=\s*(?:번|차|의|은|는|이|경매|차량|$))/); if (n8) { var v8 = V.rows.filter(function (r) { return String(r[0]) === n8[1]; })[0], g8 = qx_matchup_gz(n8[1]); if (v8) return '<p><b>' + n8[1] + ' · ' + esc(v8[1]) + '의 경매 고지는 ' + (g8 ? esc(g8) + '입니다.' : '없습니다.') + '</b></p>' + src('MATCH-UP 프로젝트 유찰 재고 · ' + G.last + ' 경매 기준'); }
    if (/공매|후상담|KAI|카이(?!엔)|라이브|시세|나라|국가|규제|통관|관세|낙찰(?!\s*차)|팔렸|팔린|뜻|무엇|뭐야|란\s|왜|환산/i.test(x) || /수출/.test(x.replace(/수출\s*제한/g, ' '))) return null;
    if (!/유찰|재고|조정|회원\s*부족|상태\s*확인|매치|match|오더|차|대수|몇|있|목록|찾|보여|알려/i.test(x)) return null;
    var rec = {}; V.rows.forEach(function (r) { rec[r[0]] = r; }); var ts = qx_matchup_teams(x), jd = /(?:희망가|가격)\s*조정/.test(x) ? '가격 조정' : /회원\s*부족/.test(x) ? '회원 부족' : /상태\s*확인/.test(x) ? '차량 상태 확인' : '';
    var L = G.rows.filter(function (r) { var w = r[1].split(' · '); return rec[r[0]] && (all || W.some(function (z) { return w.indexOf(z[0]) >= 0; })); }).map(function (r) { return { g: r[1], v: rec[r[0]] }; }), A = L.filter(function (o) { return (!ts.length || ts.indexOf(o.v[10]) >= 0) && (!jd || o.v[13] === jd); });
    var nm = all ? '경매 고지가 있는 차' : '경매 고지 ' + W.map(function (w) { return w[0]; }).join(' · '), sc = (ts.length ? ts.join(' · ') + ' ' : '') + (jd ? jd + ' ' : '') + '유찰 재고', S = src('MATCH-UP 프로젝트 유찰 재고 · ' + G.last + ' 경매 기준');
    if (!A.length) return '<p><b>' + esc(sc) + '에 ' + esc(nm) + ' 차량이 없습니다.</b> · ' + esc(G.last) + ' 경매 기준</p>' + (L.length ? '<p>유찰 재고 전체로는 ' + n0(L.length) + '대입니다.</p>' : '') + S;
    var C = {}; A.forEach(function (o) { C[o.v[13]] = (C[o.v[13]] || 0) + 1; }); A.sort(function (a, b) { return (b.v[13] === '가격 조정') - (a.v[13] === '가격 조정') || b.v[5] - a.v[5] || b.v[6] - a.v[6]; });
    return '<p><b>' + esc(sc) + ' · ' + esc(nm) + ' ' + n0(A.length) + '대</b>' + (jd ? '' : '(' + Object.keys(C).sort(function (a, b) { return C[b] - C[a]; }).map(function (k) { return esc(k) + ' ' + n0(C[k]) + '대'; }).join(' · ') + ')') + ' · ' + esc(G.last) + ' 경매 기준</p>' + table(['출품번호', '차종 · 연식', '경매 고지', '희망가(만원)', '판정', '출품 팀'], A.slice(0, 10).map(function (o) { return [o.v[0], o.v[1], o.g, o.v[6], o.v[13], o.v[10]]; }), null, [3]) + (A.length > 10 ? '<p class="cbm">' + n0(A.length) + '대 중 10대 · 가격 조정 차량부터</p>' : '') + S;
  }
  /* 2026-12-28: 비활성 회원사 가운데 먼저 전화할 곳(기존 회원 활성화 리스트의 순위 그대로 5개소) */
  function qx_matchup_call(d, x) {
    if (!d || !/어디|어느|누구|누굴|먼저|부터|순서|순위|목록|리스트|명단|이름|업체명/.test(x)) return '';
    var R = [], L = String(d.text).split('\n'), k = 1; for (var i = 0; i + 1 < L.length && k <= 5; i++) { if (L[i].indexOf(String(k)) !== 0) continue; var a = L[i].slice(String(k).length).match(/^(.+?)(수출|내수)(최근 8개 회차 낙찰 없음)?$/), b = L[i + 1].match(/^안내할 차량\(대\)([\d,]+)대안내 차종.*최근 1년 낙찰\(대\)([\d,]+)대마지막 경매 참여(\d+\/\d+|-)마지막 연락/); if (a && b) { R.push([k, a[1].trim(), a[2], b[1], b[2], b[3]]); k++; } }
    return R.length < 3 ? '' : table(['순위', '회원사', '구분', '안내할 차량(대)', '최근 1년 낙찰(대)', '마지막 경매 참여'], R) + '<p class="cbm">화면의 연락 순위 1~' + R.length + '위 · 통화 결과는 화면에서 적음</p>';
  }
  function qx_matchup_price(x) {
    if (/공매|후상담|KAI|라이브|업체|출품처|회원사|이상|초과|넘게|넘는|미만/i.test(x)) return null;
    var pr = /(?:얼마|몇\s*(?:만\s*원?|프로|퍼센트|%|원))\s*(?:까지|나|만큼|를|을|이나|정도)?\s*(?:더\s*)?(?:내려|내리|내릴|낮춰|낮추|낮출|인하|깎)|(?:내려야|낮춰야|깎아야)|내릴\s*(?:금액|돈|폭)|요청\s*(?:희망가|가격|금액)|희망가\S*\s*얼마\s*까지/.test(x) && !/내렸|내린|낮춘|몇\s*대|시세|입찰|받을\s*수|떨어|내려(?:갔|간|왔|온)|낙찰가|매입가/.test(x.replace(/기준\s*낙찰가/g, ' '));   // 낙찰가 · 시세 · 받을 금액 질문은 희망가 조정이 아님
    var fc = /유찰/.test(x) && /몇\s*(?:번|회|차례)|횟수/.test(x) && !/많|제일|가장|순/.test(x);
    if (!pr && !fc) return null;
    var P = qx_matchup_T('가격 조정 차량'), O = qx_matchup_T('15% 초과 차량'), V = KB.tables['현재 유찰 재고 차량']; if (!P || !V) return null;
    var no = qx_matchup_no(x), car = no ? null : qx_matchup_car(x);
    if (!no && !car && /(?:제일|가장)\s*(?:많이\s*)?(?:내려|내릴|내리|낮춰|낮출|낮추|인하|깎)|(?:많이|크게)\s*(?:내려야|내릴|낮춰야|낮출|깎아야)|(?:내릴|인하|낮출)\s*(?:금액|폭)\S*\s*(?:제일|가장)?\s*(?:큰|많은|높은)/.test(x)) {   // 2026-12-28 21:41 점검: 내릴 금액이 큰 차 순서
      var t9 = qx_matchup_teams(x), Z9 = P.rows.filter(function (r) { return r[7] && r[10] === '남은 대상' && (!t9.length || t9.indexOf(r[3]) >= 0); }).sort(function (a, b) { return b[7] - a[7]; }); if (!Z9.length) return null;
      return '<p><b>' + (t9.length ? esc(t9.join(' · ')) + ' ' : '') + '희망가를 가장 많이 내려야 하는 차는 출품번호 ' + esc(Z9[0][0]) + ' ' + esc(Z9[0][1]) + ' · ' + n0(Z9[0][7]) + '만원입니다.</b> · ' + esc(P.last) + ' 경매 기준</p>' + table(['출품번호', '차종 · 연식', '희망가(만원)', '요청 희망가 이하(만원)', '내릴 금액(만원)', '내릴 폭(%)', '출품 팀'], Z9.slice(0, 10).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[7] / r[5] * 100, r[3]]; }), [0, 0, 0, 0, 0, 'p', 0], [5]) + '<p class="cbm">남은 요청 대상 ' + n0(Z9.length) + '대 중 내릴 금액이 큰 순 ' + Math.min(10, Z9.length) + '대' + (P.due ? ' · 요청 회신 ' + esc(qx_matchup_due(P)) + '까지' : '') + '</p>' + src('MATCH-UP 프로젝트 가격 조정 필요 차량');
    }
    if (!no && !car) {   // 팀 하나의 1대 평균 내릴 금액
      var t1 = qx_matchup_teams(x), Q1 = t1.length === 1 && pr && /희망가|가격/.test(x) ? P.rows.filter(function (r) { return r[3] === t1[0] && r[7] !== null; }) : []; if (!Q1.length) return null;
      var al = P.rows.filter(function (r) { return r[7] !== null; }), sm = function (a, i) { return a.reduce(function (s, r) { return s + r[i]; }, 0); }, av = function (a) { return n0(Math.round(sm(a, 7) / a.length)) + '만원'; }, rt = function (a) { return p1(sm(a, 7) / sm(a, 5) * 100); };
      return kp(t1[0] + ' · 이번 오더 희망가 1대 평균 ' + av(Q1) + ' 인하', [['1대 평균 내릴 금액', av(Q1), '', '희망가의 ' + rt(Q1), 'nt'], ['요청 대상', n0(Q1.length) + '대', '', '남은 대상 ' + n0(Q1.filter(function (r) { return r[10] === '남은 대상'; }).length) + '대', 'nt'], ['전사 1대 평균', av(al), '', '희망가의 ' + rt(al) + ' · ' + n0(al.length) + '대', 'nt']], P.last + ' 오더' + (P.due ? ' · 요청 회신 ' + qx_matchup_due(P) + '까지' : '')) + src('MATCH-UP 프로젝트 가격 조정 필요 재고 · ' + P.last + ' 경매 기준');
    }
    var f = function (r) { return no ? String(r[0]) === no : qx_matchup_is(r[1], car); }, ts = no ? [] : qx_matchup_teams(x), tf = function (i) { return function (r) { return !ts.length || ts.indexOf(r[i]) >= 0; }; };
    var A = P.rows.filter(f).filter(tf(3)), M = V.rows.filter(function (r) { return r[13] === '회원 부족'; }).filter(f).filter(tf(10)), B = O ? O.rows.filter(f).filter(tf(2)) : [];
    var rec = {}; V.rows.forEach(function (r) { rec[r[0]] = r[5]; });
    var lb = no ? '출품번호 ' + no : qx_matchup_lab(car, x) + (ts.length ? ' · ' + ts.join(' · ') : ''), S = src('MATCH-UP 프로젝트 가격 조정 필요 재고 · ' + P.last + ' 경매 기준'), cum = '누적 유찰은 재출품을 포함한 전체 횟수, 최근 유찰은 최근 8개 회차 횟수';
    var inB = {}; B.forEach(function (r) { inB[r[0]] = 1; }); var CC = stkFull() ? V.rows.filter(function (r) { return SVD.indexOf(r[13]) >= 2 && !inB[r[0]]; }).filter(f).filter(tf(10)) : [];
    if (!A.length && !M.length && !B.length && CC.length && (no || pr)) { CC.sort(function (a, b) { return b[5] - a[5]; }); return no ? null : '<p><b>' + esc(lb) + ' · 요청 희망가를 정하지 않은 차량 ' + n0(CC.length) + '대</b> · ' + esc(P.last) + ' 경매 기준</p>' + table(['출품번호', '차종 · 연식', '희망가(만원)', '판정', '출품 팀'], CC.slice(0, 10).map(function (r) { return [r[0], r[1], r[6], r[13], r[10]]; }), null, [4]) + '<p class="cbm">차량 상태 확인 = 상태를 먼저 확인할 차, 희망가 15% 초과 = 기준 낙찰가보다 15% 넘게 높은 차, 같은 트림 낙찰 없음 = 2026년에 같은 트림 낙찰이 없는 차</p>' + S; }
    if (!A.length && !M.length && !B.length && !CC.length) return no ? null : tk('<b>' + esc(lb) + '</b> 차량은 ' + (stkFull() ? '현재 유찰 재고' : '가격 조정 · 회원 부족 · 15% 초과 차량 목록') + '(' + esc(P.last) + ' 경매 기준)에 없습니다.') ;
    if (no && !A.length && !B.length && fc && !pr && /출품\s*번호|\d{4}\s*번/.test(x)) return null;   // 회원 부족 차의 유찰 횟수는 원래 답이 맞음
    var row1 = A[0];
    if (A.length === 1 && (no || (!M.length && !B.length) || pr)) {
      var c1 = []; if (pr || !fc) { if (row1[6] !== null) c1.push(['요청 희망가', n0(row1[6]) + '만원 이하', n0(row1[7]) + '만원 내림', '지금 희망가 ' + n0(row1[5]) + '만원', 'nt']); else c1.push(['희망가', n0(row1[5]) + '만원', '', '출품취소 차량이라 요청 희망가 없음', 'nt']); }
      c1.push(['누적 유찰', n0(row1[4]) + '회', '', rec[row1[0]] !== undefined ? '최근 8개 회차 ' + rec[row1[0]] + '회' : '', 'nt']);
      if (!pr) c1.push(['희망가', n0(row1[5]) + '만원', '', row1[6] !== null ? '요청 희망가 ' + n0(row1[6]) + '만원 이하' : '', 'nt']);
      if (row1[8]) c1.push(['기준 낙찰가', n0(row1[8]) + '만원', '', '가장 비슷한 낙찰 차량', 'nt']);
      c1.push(['판정', '가격 조정', '', row1[3] + (row1[10] !== '남은 대상' ? ' · ' + row1[10] : ''), 'nt']);
      return kp('출품번호 ' + row1[0] + ' · ' + row1[1], c1, row1[2] + (qx_matchup_gz(row1[0]) ? ' · 경매 고지 ' + qx_matchup_gz(row1[0]) : '') + (pr && P.due ? ' · 요청 회신 ' + qx_matchup_due(P) + '까지' : '') + (M.length && !no ? ' · 같은 차종 회원 부족 ' + n0(M.length) + '대는 희망가를 내릴 대상이 아님' : '')) + S;
    }
    if (fc && !pr && !no) {   // 판정과 관계없이 유찰이 가장 많은 차부터(최근 8개 회차 횟수, 같으면 누적 횟수)
      var U = A.map(function (r) { return { n: r[0], c: r[1], t: r[3], h: r[5], r: rec[r[0]] === undefined ? Math.min(r[4], 8) : rec[r[0]], a: r[4], j: '가격 조정' }; }).concat(M.map(function (r) { return { n: r[0], c: r[1], t: r[10], h: r[6], r: r[5], a: null, j: '회원 부족' }; }), B.map(function (r) { return { n: r[0], c: r[1], t: r[2], h: r[4], r: r[3], a: null, j: '희망가 ' + O.cap + '% 초과' }; }), CC.map(function (r) { return { n: r[0], c: r[1], t: r[10], h: r[6], r: r[5], a: null, j: r[13] }; }));
      U.sort(function (a, b) { return b.r - a.r || (b.a || 0) - (a.a || 0) || b.h - a.h; }); var u0 = U[0], ue = U.filter(function (o) { return o.r === u0.r && (o.a || 0) === (u0.a || 0) && o !== u0; }), uc = U.filter(function (o) { return o.a !== null; }).sort(function (a, b) { return b.a - a.a; })[0];
      return '<p><b>' + esc(lb) + (U.length > 1 ? ' ' + n0(U.length) + '대 중 유찰이 가장 많은 차 · ' : ' · ') + '최근 8개 회차 ' + u0.r + '회' + (u0.a !== null && u0.a > u0.r ? ', 누적 ' + u0.a + '회' : '') + '</b>(출품번호 ' + esc(u0.n) + ' ' + esc(u0.c) + ' · ' + esc(u0.j) + (ue.length ? ', 같은 횟수 ' + ue.slice(0, 3).map(function (o) { return esc(o.n); }).join(' · ') + (ue.length > 3 ? ' 등 ' + n0(ue.length) + '대' : '') : '') + ') · ' + esc(P.last) + ' 경매 기준' + (uc && uc !== u0 && uc.a > u0.r ? ', 누적으로는 출품번호 ' + esc(uc.n) + ' ' + uc.a + '회' : '') + '</p>' +
        table(['출품번호', '차종 · 연식', '최근 8개 회차 유찰(회)', '누적 유찰(회)', '판정', '희망가(만원)', '출품 팀'], U.slice(0, 8).map(function (o) { return [o.n, o.c, o.r, o.a, o.j, o.h, o.t]; }), null, [5]) + '<p class="cbm">' + (U.length > 8 ? n0(U.length) + '대 중 8대 · ' : '') + '누적 유찰 횟수는 가격 조정 차량만 게시' + (stkFull() ? '' : '. 차량 상태 확인 차량과 비교할 낙찰 차가 없는 차량은 목록이 없어 빠짐') + '</p>' + src('MATCH-UP 프로젝트 유찰 매칭 현황 · ' + P.last + ' 경매 기준');
    }
    if (A.length) {
      var L = A.slice().sort(function (a, b) { return fc && !pr ? b[4] - a[4] : (b[7] || 0) - (a[7] || 0); }), q9 = L.filter(function (r) { return r[7]; }), hd;
      if (pr) hd = lb + ' · 희망가를 내릴 차량 ' + n0(q9.length) + '대' + (q9.length ? '(1대 평균 ' + n0(Math.round(q9.reduce(function (s, r) { return s + r[7]; }, 0) / q9.length)) + '만원)' : ''); else hd = lb + ' · 가격 조정 차량 중 누적 유찰이 가장 많은 차 ' + L[0][4] + '회(출품번호 ' + L[0][0] + ')';
      return '<p><b>' + esc(hd) + '</b> · ' + esc(P.last) + ' 경매 기준' + (pr && P.due ? ', 요청 회신 ' + esc(qx_matchup_due(P)) + '까지' : '') + '</p>' +
        table(['출품번호', '차종 · 연식', '희망가(만원)', '요청 희망가 이하(만원)', '내릴 금액(만원)', '누적 유찰(회)', '최근 8개 회차 유찰(회)', '출품 팀'], L.slice(0, 10).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[4], rec[r[0]] === undefined ? null : rec[r[0]], r[3]]; }), null, fc && !pr ? [2, 3] : [6]) +
        '<p class="cbm">' + (L.length > 10 ? '가격 조정 ' + n0(L.length) + '대 중 10대 · ' : '') + (M.length ? '회원 부족 ' + n0(M.length) + '대는 기준 낙찰가보다 낮거나 같아 내릴 대상이 아님' + (fc ? '(최근 8개 회차 유찰 최대 ' + Math.max.apply(null, M.map(function (r) { return r[5]; })) + '회)' : '') + ' · ' : '') + (B.length ? O.cap + '% 초과 ' + n0(B.length) + '대는 요청 희망가 없이 따로 추적 · ' : '') + cum + '</p>' + S;
    }
    if (B.length && (pr || !M.length)) return '<p><b>' + esc(lb) + ' · 기준 낙찰가보다 ' + O.cap + '% 넘게 높아 요청 희망가를 정하지 않은 차량 ' + n0(B.length) + '대</b> · ' + esc(O.last) + ' 경매 기준</p>' + table(['출품번호', '차종 · 연식', '희망가(만원)', '기준 낙찰가(만원)', '기준보다 높은 폭(%)', '최근 8개 회차 유찰(회)', '할 일', '출품 팀'], B.slice(0, 10).map(function (r) { return [r[0], r[1], r[4], r[5], '+' + r[6], r[3], r[7], r[2]]; }), null, [5]) + (M.length ? '<p class="cbm">회원 부족 ' + n0(M.length) + '대는 희망가를 내릴 대상이 아님</p>' : '') + src('MATCH-UP 프로젝트 15% 초과 차량 추적 · ' + O.last + ' 경매 기준');
    M.sort(function (a, b) { return b[5] - a[5]; });
    return '<p><b>' + esc(lb) + (pr ? ' · 희망가를 내릴 대상이 아님(회원 부족 ' + (no ? '판정' : n0(M.length) + '대') + ')' : no ? ' ' + M[0][1] + ' · 최근 8개 회차 유찰 ' + M[0][5] + '회' : ' · 최근 8개 회차 유찰 최대 ' + M[0][5] + '회(출품번호 ' + M[0][0] + ')') + '</b> · ' + esc(P.last) + ' 경매 기준</p>' + table(['출품번호', '차종 · 연식', '희망가(만원)', '기준 낙찰가(만원)', '최근 8개 회차 유찰(회)', '출품 팀'], M.slice(0, 8).map(function (r) { return [r[0], r[1], r[6], r[7] || '없음', r[5], r[10]]; })) + '<p class="cbm">' + (pr ? '회원 부족 = 희망가가 기준 낙찰가와 같거나 낮아 구매 회원을 찾을 차량' : '누적 유찰 횟수는 가격 조정 차량만 게시') + '</p>' + src('MATCH-UP 프로젝트 유찰 매칭 현황 · ' + P.last + ' 경매 기준');
  }

  /* 유찰 많은 차: 누적은 가격 조정 차량만, 그 밖은 최근 8개 회차. 팀 조건 반영, 기준 낙찰가 빈 칸은 '없음' */
  function qx_matchup_most(x) {
    if (/유찰/.test(x)) x = x.replace(/(^|[^가-힣])(열|아홉)\s*(?=번|회)/g, function (a, b, w) { return b + (w === '열' ? 10 : 9); });
    if (!/유찰/.test(x) || /공매|KAI|라이브|업체|출품처|차종별|모델|국가|\d\s*월|\d+\s*\/\s*\d+|회차별|분기|후상담|등급|유종/i.test(x)) return null;
    var P = qx_matchup_T('가격 조정 차량'), V = KB.tables['현재 유찰 재고 차량']; if (!P || !V) return null;
    var ts = qx_matchup_teams(x), many = /제일|가장|최다|최고|많이|많은|순위|순으로|상위|1\s*위|top/i.test(x), nz = x.match(/(\d{1,2})\s*(?:번|회(?!차)|차례)\s*(?:이상|넘게|넘는|넘은|초과)/), ex = !nz && x.match(/(?:^|\D)(9|[1-9]\d)\s*(?:번|회(?!차)|차례)/), big = (nz && +nz[1] + (/넘|초과/.test(nz[0]) ? 1 : 0) > 8) || !!ex, S = src('MATCH-UP 프로젝트 가격 조정 필요 재고 · ' + P.last + ' 경매 기준');
    if (((/누적/.test(x) && (many || nz)) || (big && /차|대|재고|거|것/.test(x))) && !/팀별|어느\s*팀|팀\s*순위|회원\s*부족/.test(x)) {
      var R = P.rows.slice().sort(function (a, b) { return b[4] - a[4]; }); if (ts.length) R = R.filter(function (r) { return ts.indexOf(r[3]) >= 0; }); var cm = qx_matchup_car(x); if (cm) R = R.filter(function (r) { return qx_matchup_is(r[1], cm); }); if (!R.length) return null;
      var all = R.length, lim = nz ? +nz[1] + (/넘|초과/.test(nz[0]) ? 1 : 0) : ex ? +ex[1] : 0, ll = nz ? nz[1] + '회 ' + (/넘|초과/.test(nz[0]) ? '초과' : '이상') : lim + '회'; if (lim) R = R.filter(function (r) { return ex ? r[4] === lim : r[4] >= lim; });
      var wh = (ts.length ? ts.join(' · ') + ' ' : '') + (cm ? qx_matchup_lab(cm, x) + ' ' : '');
      if (!R.length) return '<p><b>' + esc(wh) + '누적 유찰 ' + ll + ' 가격 조정 차량 0대</b> · ' + esc(P.last) + ' 경매 기준</p>' + S;
      var t = R[0], hd = lim ? wh + '누적 유찰 ' + ll + ' 가격 조정 차량 ' + n0(R.length) + '대' : '누적 유찰 가장 많은 차 · 출품번호 ' + t[0] + ' ' + t[1] + ' ' + t[4] + '회(' + t[3] + ')';
      return '<p><b>' + esc(hd) + '</b> · ' + esc(P.last) + ' 경매 기준, ' + esc(wh) + '가격 조정 차량 ' + n0(all) + '대 중</p>' + table(['출품번호', '차종 · 연식', '누적 유찰(회)', '희망가(만원)', '요청 희망가 이하(만원)', '출품 팀'], R.slice(0, 5).map(function (r) { return [r[0], r[1], r[4], r[5], r[6] === null ? '없음' : r[6], r[3]]; })) + '<p class="cbm">누적 유찰 횟수는 가격 조정 차량만 게시. 회원 부족 등 다른 판정은 최근 8개 회차 횟수만 있음</p>' + S;
    }
    // 원래 답(ansLong)과 같은 조건. 팀을 집었거나 기준 낙찰가가 빈 차를 0만원으로 보이던 것을 바로잡음
    if (/(?:많이|많은|많았던|제일|가장|최다|순위|순으로|오래)/.test(x) && /(?:차|차량|재고|대)/.test(x) && !nz && !/팀별|어느\s*팀|팀\s*(?:순위|중)|회차|공매|국가|월|분기|년|차종|모델|연식|희망가|비싼|장기|오래|주행|몇\s*대|상태|가이드|판정|이유|왜|비율|유찰률|날/.test(x.replace(/유찰\s*재고/g, '')) && !qx_matchup_car(x)) {
      var jd = /가격\s*조정/.test(x) ? '가격 조정' : /회원\s*부족/.test(x) ? '회원 부족' : '', cu = {}; P.rows.forEach(function (r) { cu[r[0]] = r[4]; });
      var sf8 = stkSel(x), W = V.rows.filter(function (r) { return (!jd || r[13] === jd) && (!ts.length || ts.indexOf(r[10]) >= 0) && (!sf8 || sf8.f(r)); }); if (!W.length) return null;   // 2026-12-27: 제조사 · 유종 조건
      W.sort(function (a, b) { return b[5] - a[5] || (cu[b[0]] || 0) - (cu[a[0]] || 0) || (b[8] || 0) - (a[8] || 0); });
      return '<p><b>' + esc((ts.length ? ts.join(' · ') + ' ' : '') + (sf8 ? sf8.t + ' ' : '') + (jd || (stkFull() ? '' : '가격 조정 · 회원 부족 ') + '유찰 재고')) + ' ' + n0(W.length) + '대 중 유찰 많은 차 · 최근 8개 회차 ' + W[0][5] + '회</b> · ' + esc(P.last) + ' 경매 기준</p>' + table(['출품번호', '차종 · 연식', '최근 8개 회차 유찰(회)', '누적 유찰(회)', '희망가(만원)', '기준 낙찰가(만원)', '출품 팀', '판정'], W.slice(0, 8).map(function (r) { return [r[0], r[1], r[5], cu[r[0]] === undefined ? null : cu[r[0]], r[6], r[7] || '없음', r[10], r[13]]; }), null, [5]) + '<p class="cbm">누적 유찰 횟수는 가격 조정 차량만 게시</p>' + src('MATCH-UP 프로젝트 유찰 매칭 현황 · ' + P.last + ' 경매 기준');
    }
    return null;
  }

  /* 판정별 출품취소 · 반출 · 남은 대수 */
  function qx_matchup_left(x) {
    var va, vr = /([가-힣A-Za-z]{2,}) 출품취소(?: · 반출)? ([\d,]+)대 제외/g, vd = qx_matchup_D('현재 유찰 재고') || qx_matchup_D('가격 조정 필요 재고'), vx = x.replace(/\s+/g, '');
    if (/출품\s*취소/.test(x)) while ((va = vr.exec(vd))) if (vx.indexOf(va[1]) >= 0) {   // 화면에 이름과 함께 적힌 출품취소(예 '하나캐피탈 출품취소 24대 제외')
      var v1 = vd.match(/가격 조정 ([\d,]+)대/), v2 = vd.match(/요청 대상 ?([\d,]+)대/), v3 = (vd.match(/(\d+\/\d+ [\d:]+) 등록 자료 기준/) || [])[1], v4 = (vd.match(/(\d+\/\d+) 경매 뒤 (?:판정 대상 )?유찰 차량/) || [])[1];
      var vl0 = /반출/.test(va[0]) ? '출품취소 · 반출' : '출품취소'; return kp(va[1] + ' ' + vl0 + ' ' + va[2] + '대', [[vl0, va[2] + '대', '', '희망가 조정 요청 대상에서 제외', 'nt']].concat(v1 && v2 ? [['가격 조정 차량', v1[1] + '대', '', '제외하고 요청 대상 ' + v2[1] + '대', 'nt']] : []), '가격 조정 차량 기준' + (v3 ? ' · ' + v3 + ' 등록 자료 기준' : '')) + src('MATCH-UP 프로젝트 가격 조정 필요 재고' + (v4 ? ' · ' + v4 + ' 경매 기준' : '')); }
    if (/(?:가격\s*)?가이드\s*(?:어려|없)|\d+\s*(?:%|프로|퍼센트)\s*(?:초과|넘)/.test(x) && /출품\s*취소|취소된|반출(?!\s*검토)/.test(x) && !/공매|KAI|라이브/i.test(x)) {   // 따로 게시하지 않는 구분
      var gt = qx_matchup_D('첫 화면'), g1 = gt.match(/희망가 (\d+)% 초과 ([\d,]+)대 · [\d.]+%/), g2 = gt.match(/같은 트림 낙찰 없음 ([\d,]+)대 · [\d.]+%/), gb = (qx_matchup_D('현재 유찰 재고').match(/(\d+\/\d+) 경매 뒤 (?:판정 대상 )?유찰 차량/) || [])[1]; if (!g1) return null;
      return '<p><b>' + (/가이드/.test(x) ? '희망가 ' + g1[1] + '% 초과 ' + g1[2] + '대' + (g2 ? ' · 같은 트림 낙찰 없음 ' + g2[1] + '대' : '') : g1[1] + '% 초과 차량 ' + g1[2] + '대') + '의 출품취소 · 반출 대수는 따로 게시되지 않습니다.</b></p><p>희망가 ' + g1[1] + '% 초과는 재협의 검토 · 반출 검토 · 기준 낙찰가 확인 · 희망가 입력값 확인으로만 나뉘어 있습니다.</p>' + src('MATCH-UP 프로젝트 팀 관제' + (gb ? ' · ' + gb + ' 경매 기준' : '')); }
    var tL = qx_matchup_teams(x), PL = qx_matchup_T('가격 조정 차량');   // 팀(또는 팀별) 아직 희망가를 안 내린 차 · 남은 대상
    if (PL && /희망가|가격\s*조정/.test(x) && /안\s*내린|남은\s*(?:대상|차|거|것)|남았/.test(x) && (tL.length || /팀\s*별|팀마다|각\s*팀/.test(x)) && !/공매|KAI|라이브|취소|반출|회원\s*부족|회차|지난|초과|낙찰|팔|유찰/i.test(x)) {
      var tN = tL.length ? tL : ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'], tR = tN.map(function (n) { var R0 = PL.rows.filter(function (r) { return r[3] === n; }), c0 = function (k) { return R0.filter(function (r) { return r[10] === k; }).length; }; return [n, c0('남은 대상'), c0('요청 희망가까지 내림'), c0('출품취소'), c0('반출')]; }).filter(function (r) { return r[1] + r[2] + r[3] + r[4]; }), tS = src('MATCH-UP 프로젝트 가격 조정 필요 재고 · ' + PL.last + ' 경매 기준' + (PL.at ? ', ' + PL.at + ' 등록 자료' : ''));
      if (tR.length === 1) return kp(tR[0][0] + ' · 희망가 조정 남은 대상 ' + n0(tR[0][1]) + '대', [['남은 대상', n0(tR[0][1]) + '대', '', '요청 희망가까지 내리지 않은 차량', 'nt'], ['요청 희망가까지 내림', n0(tR[0][2]) + '대'], ['출품취소', n0(tR[0][3]) + '대'], ['반출', n0(tR[0][4]) + '대']], PL.due ? '요청 회신 ' + qx_matchup_due(PL) + '까지' : '') + tS;
      if (tR.length) { tR.sort(function (a, b) { return b[1] - a[1]; }); return '<p><b>희망가 조정 남은 대상은 ' + tR.map(function (r) { return esc(r[0]) + ' ' + n0(r[1]) + '대'; }).join(', ') + '입니다.</b></p>' + table(['팀', '남은 대상(대)', '요청 희망가까지 내림(대)', '출품취소(대)', '반출(대)'], tR) + tS; }
    }
    if (/공매|KAI|라이브|비활성|부재자|신규|오더|요청|1\s*위|등록\s*전/i.test(x) || qx_matchup_teams(x).length || !/출품\s*취소|취소된|반출(?!\s*검토)|남은\s*(?:차|대|재고|거|것|건|조정)|남았|남아|남은$|안\s*내린\s*(?:차|거|것|대수)(?!.*(?:낙찰|팔|유찰))/.test(x) || !/몇|대수|얼마나|현황|알려|있|\?|？|$/.test(x)) return null;
    var g, S;
    if (/회원\s*부족/.test(x)) {
      g = (qx_matchup_D('기존 회원 활성화 리스트').match(/회원 부족 차량 ?([\d,]+)대 ?(\d+\/\d+) 유찰 재고 ([\d,]+)대 중 ([\d.]+)% ?출품취소 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대\((\d+\/\d+ [\d:]+) 등록 자료 기준\)/) || qx_matchup_D('신규 회원 모집 리스트').match(/회원 부족 차량 ?([\d,]+)대 ?(\d+\/\d+) 유찰 재고 ([\d,]+)대 중 ([\d.]+)% ?출품취소 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대\((\d+\/\d+ [\d:]+) 등록 자료 기준\)/));
      if (!g) { var gn = [qx_matchup_D('기존 회원 활성화 리스트'), qx_matchup_D('신규 회원 모집 리스트')].map(function (t) { return t.match(/회원 부족 차량 ?([\d,]+)대 ?(?:판정 대상|유찰 재고) ([\d,]+)대 중 ([\d.]+)% ?출품취소 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대\((\d+\/\d+ [\d:]+) 등록 자료 기준\)/); }).filter(Boolean)[0]; if (gn) g = [gn[0], gn[1], (qx_matchup_D('현재 유찰 재고').match(/(\d+\/\d+) 경매 뒤/) || [])[1] || '', gn[2], gn[3], gn[4], gn[5], gn[6]]; }   // 2026-12-28 '판정 대상 N대 중' 표기
      if (!g) { var g0 = qx_matchup_D('기존 회원 활성화 리스트').match(/회원 부족 차량 ?([\d,]+)대 ?(\d+\/\d+) 유찰 재고/); if (!g0) return null;   // 경매 직후라 등록 자료가 아직 없을 때
        return '<p><b>회원 부족 유찰 차량은 ' + g0[1] + '대이며, 출품취소 · 반출과 남은 대수는 다음 경매 등록 자료가 들어온 뒤 집계합니다.</b></p>' + src('MATCH-UP 프로젝트 기존 회원 활성화 · ' + g0[2] + ' 경매 기준'); }
      var c = [['남은 차량', g[6] + '대', '', '출품취소 · 반출을 뺀 차량', 'nt'], ['출품취소 · 반출', g[5] + '대', p1(qx_matchup_n(g[5]) / qx_matchup_n(g[1]) * 100), '회원 부족 ' + g[1] + '대 중', 'nt']]; if (/취소|반출/.test(x)) c.reverse();
      return kp('회원 부족 유찰 차량 ' + g[1] + '대 · ' + (/취소|반출/.test(x) ? '출품취소 · 반출 ' + g[5] + '대' : '남은 ' + g[6] + '대'), c.concat([['회원 부족 판정', g[1] + '대', g[4] + '%', '유찰 재고 ' + g[3] + '대 중', 'nt']]), '출품취소와 반출은 합친 대수만 게시 · ' + g[7] + ' 등록 자료 기준') + src('MATCH-UP 프로젝트 기존 회원 활성화 · ' + g[2] + ' 경매 기준');
    }
    var F = qx_matchup_D('첫 화면');
    if (/상태\s*확인/.test(x)) { g = F.match(/경매운영팀 ([\d,]+)대 차량 상태 확인 (?:기준 정한 뒤 배정 )?출품취소 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대/); if (!g) return null;
      return kp('차량 상태 확인 ' + g[1] + '대 · 출품취소 · 반출 ' + g[2] + '대', [['출품취소 · 반출', g[2] + '대'], ['남은 차량', g[3] + '대'], ['차량 상태 확인 판정', g[1] + '대']]) + src('MATCH-UP 프로젝트 팀 관제'); }
    if ((/가격\s*조정/.test(x) && /남은|남았|남아|안\s*내린/.test(x) || /희망가/.test(x) && /안\s*내린/.test(x)) && !/취소|반출|회차|낙찰|팔|유찰/.test(x)) { g = F.match(/희망가 조정 요청 남은 대상 ([\d,]+)대/); var g2 = F.match(/희망가 조정 ([\d,]+)대 · 경매 전 등록 자료 기준 ?목록 › 요청 희망가까지 내림 ([\d,]+)대 출품취소 ([\d,]+)대 반출 ([\d,]+)대 (?:요청 제외 ([\d,]+)대 )?남은 대상 ([\d,]+)대/), g3 = F.match(/ 가격 조정 ([\d,]+)대 · [\d.]+%/), at = (F.match(/(\d+\/\d+ [\d:]+) 등록 자료 기준/) || [])[1]; if (!g || !g2) return null;
      return kp('가격 조정 남은 대상 ' + g2[6] + '대', [['남은 대상', g2[6] + '대', '', '요청 대상 ' + g2[1] + '대 중', 'nt'], ['요청 희망가까지 내림', g2[2] + '대'], ['출품취소', g2[3] + '대'], ['반출', g2[4] + '대']].concat(g2[5] ? [['요청 제외', g2[5] + '대']] : []), (g3 ? '가격 조정 판정 ' + g3[1] + '대 중 ' : '') + '요청 대상 ' + g2[1] + '대' + (at ? ' · ' + at + ' 등록 자료 기준' : '')) + src('MATCH-UP 프로젝트 팀 관제'); }
    if (/유찰/.test(x) && /취소|반출|남은/.test(x) && !/가격\s*(?:조정|가이드)|판정|희망가|차종|횟수/.test(x) && /재고|차량?|전체/.test(x)) { g = qx_matchup_D('현재 유찰 재고').match(/(\d+\/\d+) 경매 뒤 (?:판정 대상 )?유찰 차량 ([\d,]+)대 · (\d+\/\d+) 기준 남은 ([\d,]+)대\(반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 제외/); if (!g || (!/취소|반출/.test(x) && !/남은/.test(x))) return null;
      return kp(g[1] + ' 경매 뒤 판정 대상 유찰 차량 ' + g[2] + '대 · ' + (/반출/.test(x) && !/취소/.test(x) ? '반출 ' + g[5] + '대' : /취소/.test(x) && !/반출/.test(x) ? '출품취소 ' + g[6] + '대' : '남은 ' + g[4] + '대'), [['출품취소', g[6] + '대'], ['반출', g[5] + '대'], ['남은 유찰 차량', g[4] + '대', '', g[3] + ' 등록 자료 기준', 'nt']]) + src('MATCH-UP 프로젝트 유찰 매칭 현황'); }
    return null;
  }

  /* 오더 결과 나오는 날 · 요청 회신 기한 */
  function qx_matchup_when(x) {
    if (/공매|후상담|KAI|라이브/i.test(x)) return null;
    var U = qx_matchup_D('요약'), N = qx_matchup_now(), T = qx_matchup_T('내린 폭별 결과'), od = qx_matchup_od(x), prev = /(?:지난|직전|저번)\s*오더/.test(x), m, S = src('MATCH-UP 프로젝트 팀 관제 · 운영 기준');
    if (/오더|매치\s*-?\s*업|match\s*-?\s*up/i.test(x) && /언제|며칠|몇\s*일/.test(x) && /결과|집계|성과|효과|평가|성적/.test(x) && !/까지|마감|기한|\d+\s*\/\s*\d+\s*결과/.test(x)) {
      if (!N) return null;
      if ((od && od !== N.o) || (prev && !od)) {   // 이미 끝난 오더: 그 오더를 집계한 경매일
        if (!T) return null; var ds = T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return /^\d+\/\d+$/.test(v) && a.indexOf(v) === i; }), o1 = od || T.base, r1 = o1 === T.base ? T.last : ds[ds.indexOf(o1) + 1]; if (!r1 || (o1 !== T.base && ds.indexOf(o1) < 0)) return null;
        return '<p><b>' + o1 + ' 오더 결과는 ' + r1 + '(' + qx_matchup_wd(r1) + ') 경매로 집계했습니다.</b> 지금 진행 중인 ' + N.o + ' 오더 결과는 ' + N.r + '(' + qx_matchup_wd(N.r) + ') 경매 뒤에 나옵니다.</p>' + src('MATCH-UP 프로젝트 오더 성과 · 운영 기준'); }
      return '<p><b>이번 오더(' + N.o + ') 결과는 ' + N.r + '(' + qx_matchup_wd(N.r) + ') 경매가 끝나면 집계합니다.</b> 지금은 진행 중입니다.</p>' + (T ? '<p>지금 볼 수 있는 결과는 ' + T.base + ' 오더의 ' + T.last + ' 경매 결과입니다.</p>' : '') + S;
    }
    if (!/(?:언제|며칠|몇\s*시|몇\s*일)\s*까지|마감|기한|시한/.test(x) && !(/요청/.test(x) && /(?:지금|이제|아직)\s*(?:도\s*)?보내도|보내도\s*(?:돼|되|괜찮)/.test(x))) return null;
    // 다른 업무의 요청 기한은 게시 자료에 없음(MATCH-UP 기한으로 답하지 않음)
    if (!/오더|희망가|매치\s*-?\s*업|match\s*-?\s*up/i.test(x) && (m = x.match(/(세금\s*계산서|계산서|탁송|배송|출품\s*취소|낙찰\s*취소|반출|회원\s*가입|가입|탈퇴|명의\s*이전|명의\s*변경|서류|환불|정산|송금|입금|견적|점검|수리|촬영|진단|주차|계약|구매|출품)\s*(?:신청\s*|발행\s*|접수\s*|변경\s*|수정\s*)?요청/) || x.match(/(출품\s*취소|낙찰\s*취소|탁송|세금\s*계산서|명의\s*이전)\s*(?:신청|접수|발행)/))) return tk('<b>' + esc(m[1]) + ' ' + (/요청/.test(x) ? '요청' : '신청') + '의 기한은 게시 자료에 없습니다.</b> 그 업무를 맡은 팀에 확인해 주세요.');
    if (/입찰|출품\s*(?:접수|신청|등록|마감)|월\s*마감|마감본|월보|월간|보고서|보고\s*(?:는|를|은|기한|마감|언제)|결재|환불|납부|주소|휴가(?!\s*가기)|연차(?!\s*쓰기)|근태/.test(x)) return null;
    if (!(/요청|회신|매치\s*-?\s*업|match\s*-?\s*up/i.test(x) || (/오더/.test(x) && /까지|기한|회신|마감/.test(x)) || (/연락/.test(x) && /비활성|신규\s*회원|회원사/.test(x)))) return null;
    // 요청 · 회신 · 오더 · 회원 연락 말고 다른 낱말이 남으면 다른 업무의 기한으로 보고 답하지 않음
    var rest = x.replace(/match\s*-?\s*up|매치\s*-?\s*업|매칭\s*테이블|프로젝트|희망가|가격|조정|인하|오더|요청|회신|답변|답장|회답|답|처리|완료|배정|수락|거절|결과|입력|기록|비활성|신규|기존|회원사|회원|모집|활성화|후보|상사|연락|안내|이번|지난|직전|저번|현재|지금|다음|경매|받은|보낸|리스트|마감|기한|시한|시간|시각|날짜|일정|언제|며칠|몇\s*시|몇\s*일|까지|정확히|혹시|보통|공급|부족|차량|확보|[월화수목금토일]요일|\d{1,2}\s*(?:\/|월)\s*\d{1,2}\s*일?|(?:낮\s*)?\d+시|출품\s*영업|법인\s*영업|플랫폼\s*매입|코오롱\s*인증\s*중고차|시너지|fc|회원\s*운영|경매\s*운영|영업|운영|팀/gi, ' ');
    if (rest.split(/[\s,.?？!·()]+/).some(function (w) { return /[가-힣A-Za-z0-9]{2,}/.test(w) && !/^(?:이|가|은|는|을|를|의|에|로)?(?:이?야|이?에요|예요|이?죠|인가|인지|입니까|이었|였|언|줘야|주면|줘|주세|해야|하면|해|하나|하는|할|합니까|돼|되|됩|됐|알려|말해|좀|뭐|어떻게|맞|남았|지났|정해|있|없|보내|적|넣|끝내|끝나|마쳐|내야|내면|써|가능|드려|드리).*$/.test(w); })) return null;
    m = U.match(/(\d+\/\d+)\((.)\) ((?:낮 )?\d+시) 요청 회신 마감/) || qx_matchup_D('현재 유찰 재고').match(/요청 기한 (\d+\/\d+)\((.)\) ((?:낮 )?\d+시)/); if (!m) return null;
    if (N && (prev || (od && od !== N.o))) return '<p><b>' + (T && (!od || od === T.base) ? '지난 오더(' + T.base + ')' : od ? od + ' 오더' : '지난 오더') + '의 요청 기한은 게시 화면에 남아 있지 않습니다.</b> 지금 게시된 기한 ' + m[1] + '(' + m[2] + ') ' + m[3] + '는 이번 오더(' + N.o + ') 기한입니다.</p>' + src('MATCH-UP 프로젝트 운영 기준');
    var nx = (qx_matchup_D('현재 유찰 재고').match(/다음 경매 (\d+\/\d+)/) || [])[1];
    // 2026-12-28: 기한이 지난 뒤(화 18시 뒤 · 경매 뒤)에도 '그때까지 적습니다'로 답하던 것
    var dk = kst(), dd = m[1].split('/'), dy = +dd[0] === 12 && dk.mo === 1 ? dk.y - 1 : +dd[0] === 1 && dk.mo === 12 ? dk.y + 1 : dk.y, di = dIso(dy, +dd[0], +dd[1]), ov = dToday() > di || (dToday() === di && dk.h >= +m[3].replace(/\D/g, '')), nd = dAdd(di, 1);
    if (ov && aucOver(nd)) return '<p><b>이번 오더의 요청 기한 ' + m[1] + '(' + m[2] + ') ' + m[3] + '는 지났고 ' + md(nd) + ' 경매도 끝났습니다.</b></p><p>새 오더와 다음 기한은 ' + md(nd) + ' 경매 결과를 반영한 뒤 확정합니다.</p>' + src('MATCH-UP 프로젝트 운영 기준');
    if (ov) return '<p><b>요청 기한 ' + m[1] + '(' + m[2] + ') ' + m[3] + '는 지났습니다.</b></p><p>지금 보내는 요청은 ' + md(nd) + ' 경매 전까지 처리하며, 결과는 요청 리스트에 적습니다.</p>' + src('MATCH-UP 프로젝트 운영 기준');
    return '<p><b>요청 기한은 ' + m[1] + '(' + m[2] + ') ' + m[3] + '입니다' + (nx ? '(' + nx + ' 경매 전날)' : '') + '.</b></p><p>' + (/연락/.test(x) ? '회원사 연락 결과도 그때까지 요청 리스트에 적습니다.' : '요청 리스트에서 배정된 일의 결과를 그때까지 적습니다.') + (/오더/.test(x) && N ? ' ' + N.o + ' 오더의 결과는 ' + N.r + '(' + qx_matchup_wd(N.r) + ') 경매 뒤 집계합니다.' : '') + '</p>' + src('MATCH-UP 프로젝트 운영 기준');
  }

  /* 내린 폭별 낙찰률 · 희망가를 내린 차의 낙찰 · 오더 효과(팀 · 회차 · 최근 8개 회차) */
  function qx_matchup_past(x) {   // 2026-12-27: '11/18 오더 모두 이행했으면 낙찰 몇 대' · '최근 8개 회차 평균 …'을 최근 오더 값으로 답하던 것
    if (!/\d{1,2}\s*(?:\/|월)\s*\d{1,2}|8\s*개\s*회차|8\s*회차\s*평균/.test(x) || qx_matchup_teams(x).length) return null;
    var E = qx_matchup_T('오더 효과'); if (!E) return null; var d = qx_matchup_round(x, E); if (!d) {
      var N = qx_matchup_now(), md = (x.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/) || []).slice(1).map(Number).join('/'); if (!md) return null;
      if (N && (md === N.o || md === N.r)) return '<p><b>' + N.o + ' 오더 결과는 ' + N.r + '(' + qx_matchup_wd(N.r) + ') 경매 뒤에 나옵니다.</b> 가장 최근 결과는 ' + E.base + ' 오더(' + E.last + ' 경매)입니다.</p>' + src('MATCH-UP 프로젝트 오더 성과');
      var ds = E.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return /^\d+\/\d+$/.test(v) && a.indexOf(v) === i; });
      return '<p><b>' + md + ' 회차의 오더 결과는 게시돼 있지 않습니다.</b> 최근 8개 회차(' + ds[0] + ' ~ ' + ds[ds.length - 1] + ')만 있습니다.</p>' + src('MATCH-UP 프로젝트 오더 성과 · 팀별 실행과 결과'); }
    if (d === E.last) return null;
    var a = E.rows.filter(function (r) { return r[1] === '전사' && r[0] === (d === 'avg' ? '최근 8개 회차 평균' : d); })[0]; if (!a) return null;
    var ot = d === 'avg' ? '최근 8개 회차 평균' : qx_matchup_ord(d, E), pc = function (v) { return v === null ? '' : p1(v); };
    return kp('MATCH-UP ' + ot, [['이행하지 않았을 때', n0(a[5]) + '대', pc(a[11]), '추정', 'nt'], ['실제 낙찰', n0(a[6]) + '대', pc(a[12]), '이행 효과 ' + qx_matchup_sg(a[8], '대'), 'nt'], ['모두 이행했을 때', n0(a[7]) + '대', pc(a[13]), '추정 · 남은 여지 ' + qx_matchup_sg(a[9], '대'), 'nt']], '가격 조정 대상 ' + n0(a[2]) + '대 중 ' + n0(a[3]) + '대가 희망가를 내림' + (d === 'avg' ? ' · 회차당 평균' : '')) + src('MATCH-UP 프로젝트 오더 성과 · 팀별 실행과 결과(' + ot + ')');
  }
  function qx_matchup_band(x, all) {
    var cv = qx_matchup_cur(x, qx_matchup_band); if (cv) return cv;
    x = x.replace(/깎은|인하한/g, '내린').replace(/깎았/g, '내렸').replace(/깎아서/g, '내려서').replace(/깎으면/g, '내리면');
    if (/공매|후상담|후상|KAI|라이브|회원|수출|내수|환율|수수료|예상|예측/i.test(x) || (/15\s*%/.test(x) && !/내린|내렸|내려|내림/.test(x))) return null;
    var T = qx_matchup_T('내린 폭별 결과'), E = qx_matchup_T('오더 효과'); if (!T || !E) return null;
    var ts = qx_matchup_teams(x), cut = new RegExp('(?:^|\\D)' + T.cut + '\\s*(?:%|퍼센트|프로)'), neg = /안\s*(?:팔|낙찰)|못\s*(?:팔|낙찰)|팔리지\s*(?:않|못)|낙찰\s*(?:안|못|되지)|유찰(?:된|됐|한|돼|률|\s*몇|\s*대수|\s*비율)/.test(x), won = neg || /낙찰|팔렸|팔린|팔려|팔리|나갔/.test(x);
    var low = /내린|내렸|내림|낮춘|낮췄|내려서|낮춰서|내리고|인하한/.test(x), keep = /(?:희망가|가격)(?:를|을|가|는|은|도)?\s*(?:안(?!\s*(?:팔|낙찰))|그대로|유지|못(?!\s*(?:팔|낙찰)))|(?:안|못)\s*(?:내린|낮춘|내렸)|내리지\s*(?:않|못)|그대로\s*(?:둔|나온|출품)/.test(x);
    var bandQ = (cut.test(x) && low) || (keep && won && /차|비교|낙찰률|몇/.test(x)) || /내린\s*폭\s*별|내림\s*폭\s*별|폭별\s*(?:결과|낙찰)/.test(x) || (/희망가\S*\s*(?:를\s*)?(?:내리|낮추)면/.test(x) && /낙찰률|팔/.test(x) && !/모두|전부|다\s*내|더\s*팔|몇\s*대|언제/.test(x));
    var adjQ = /가격\s*조정/.test(x) && /팔렸|팔린|낙찰(?:됐|된|률)/.test(x) && /몇|낙찰률|얼마나/.test(x) && !low && !keep && !/유찰|이번|재고|시뮬|언제|하면/.test(x);
    var effQ = /오더\s*(?:의\s*)?(?:효과|덕)|(?:이행|내린|내림|인하|조정|내려서|낮춰서)\s*(?:의\s*)?(?:효과|덕)|더\s*(?:팔|판|낙찰)|추가(?:로)?\s*(?:팔|판|낙찰)|늘어난\s*낙찰|낙찰\S*\s*(?:얼마나|몇\s*대(?:나)?)?\s*(?:더\s*)?(?:늘었|늘어났|늘렸|늘어)/.test(x) && /희망가|오더|내려|내린|내림|낮춰|이행|인하|가격\s*조정/.test(x) && !neg && !/했으면|했다면|하면|다\s*내리|전부|모두|시뮬|언제|뜻|뭐야|정의/.test(x);
    var ratQ = low && won && !keep && !bandQ && !effQ && /몇\s*(?:%|퍼센트|프로|퍼|대)|낙찰률|유찰률|낙찰\s*비율|비율|얼마나|대수/.test(x) && (/(?:내린|낮춘|인하한|내렸던)\s*(?:차|것|거|건|재고|유찰|가격\s*조정)/.test(x) || /(?:내려서?|낮춰서?)\s*(?:다시\s*)?(?:나온|출품한|출품된)\s*(?:차|거|것)/.test(x) || /희망가/.test(x));
    // 게시된 구분(3%)이 아닌 폭을 물으면 그 폭의 값이 없음을 먼저 알림
    var ow = low && !keep && !effQ ? x.match(/(?:^|[^\d.])(\d{1,3}(?:\.\d+)?)\s*(%|퍼센트|프로|만\s*원?)\s*(?:를|을|로|나|정도|쯤|대로?)?\s*(?:넘|초과|이상|이하|미만|이내|안쪽|내린|내렸|낮춘|낮췄|내려)/) : null; if (ow && (/만/.test(ow[2]) || +ow[1] !== T.cut) && /차|낙찰|몇|대수|비율|결과/.test(x)) bandQ = true; else ow = null;
    if (!bandQ && !effQ && !ratQ && !adjQ) return null;
    var d = qx_matchup_round(x, effQ ? E : T); if (!d) return null;
    if (effQ) {
      if (!all && !ts.length && d === E.last && !/팀별|각\s*팀|팀마다|내려서|낮춰서|(?:내린|내림|인하)\s*효과/.test(x)) return null;   // 전사 최근 회차 오더 효과는 원래 답이 맞음
      var lab = d === 'avg' ? '최근 8개 회차 평균' : d, un = d === 'avg' ? '회차당 ' : '', er = E.rows.filter(function (r) { return r[0] === lab; }), a0 = er.filter(function (r) { return r[1] === '전사'; })[0]; if (!a0) return null;
      var ot = d === 'avg' ? '최근 8개 회차 평균' : qx_matchup_ord(d, E), SE = src('MATCH-UP 프로젝트 오더 성과 · 팀별 실행과 결과(' + ot + ')'), nt = '이행하지 않았을 때 · 모두 이행했을 때는 추정';
      if (ts.length === 1) { var r1 = er.filter(function (r) { return r[1] === ts[0]; })[0]; if (!r1) return null;
        return kp(ts[0] + ' · 희망가를 내려 늘어난 낙찰 ' + un + qx_matchup_sg(r1[8], '대') + '(추정)', [['늘어난 낙찰', un + qx_matchup_sg(r1[8], '대'), '', '이행하지 않았을 때 ' + n0(r1[5]) + '대, 실제 ' + n0(r1[6]) + '대', 'nt'], ['희망가 내림', n0(r1[3]) + ' / ' + n0(r1[2]) + '대', r1[2] ? p1(r1[3] / r1[2] * 100) : '', '가격 조정 대상 중', 'nt'], ['모두 이행했을 때', n0(r1[7]) + '대', '', '가격 조정 대상 낙찰 추정', 'nt'], ['전사', un + qx_matchup_sg(a0[8], '대'), '', '비교', 'nt']], ot + ' · ' + nt) + SE; }
      var h = kp((d === 'avg' ? '최근 8개 회차 평균 오더 효과 회차당 ' : ot + ' · 희망가를 내려 늘어난 낙찰 ') + qx_matchup_sg(a0[8], '대') + '(추정)', [['이행하지 않았을 때', n0(a0[5]) + '대', a0[11] !== null ? p1(a0[11]) : '', '추정', 'nt'], ['실제 낙찰', n0(a0[6]) + '대', a0[12] !== null ? p1(a0[12]) : '', '이행 효과 ' + qx_matchup_sg(a0[8], '대'), 'nt'], ['모두 이행했을 때', n0(a0[7]) + '대', a0[13] !== null ? p1(a0[13]) : '', '추정', 'nt'], ['희망가 내림', n0(a0[3]) + ' / ' + n0(a0[2]) + '대', a0[2] ? p1(a0[3] / a0[2] * 100) : '', '가격 조정 대상 중', 'nt']]);
      if (/팀별|각\s*팀|팀마다/.test(x) || ts.length > 1) h += table(['팀', '늘어난 낙찰(대)', '이행하지 않았을 때(대)', '실제 낙찰(대)', '희망가 내림(대)', '가격 조정 대상(대)'], er.filter(function (r) { return r[1] !== '전사' && (ts.length < 2 || ts.indexOf(r[1]) >= 0); }).sort(function (a, b) { return b[8] - a[8]; }).map(function (r) { return [r[1], qx_matchup_sg(r[8], ''), r[5], r[6], r[3], r[2]]; }));
      return h + SE;
    }
    var tm = ts.length === 1 ? ts[0] : '전체', lb = d === 'avg' ? '최근 8개 회차' : d, B = T.rows.filter(function (r) { return r[0] === lb; }), b = B.filter(function (r) { return r[1] === tm; })[0]; if (!b) return null;
    var tt = d === 'avg' ? '최근 8개 회차 합계' : qx_matchup_ord(d, T), who = tm === '전체' ? '' : tm + ' ', tot = b[2] + b[4] + b[6] + b[8], pc = function (w, n) { return n ? p1(w / n * 100) : '-'; }, o2 = function (w, n) { return n0(n) + '대 중 ' + n0(w) + '대 낙찰'; }, SB = src('MATCH-UP 프로젝트 오더 성과 · 내린 폭별 결과(' + tt + ')');
    var ln = b[2] + b[4], lw = b[3] + b[5], C = T.cut, f = null;
    if (/팀별|각\s*팀|팀마다/.test(x)) { var cq = function (w, n) { return n ? pc(w, n) + '(' + n0(w) + ' / ' + n0(n) + '대)' : '0대'; };
      return '<p><b>팀별 희망가를 내린 차 낙찰률 · 전체 ' + pc(lw, ln) + '</b>(' + o2(lw, ln) + ') · ' + esc(tt) + '</p>' + table(['팀', '내린 차 낙찰률', C + '% 초과 내림', C + '% 이하 내림', '희망가 그대로'], B.filter(function (r) { return r[1] !== '전체'; }).map(function (r) { return [r[1], cq(r[3] + r[5], r[2] + r[4]), cq(r[3], r[2]), cq(r[5], r[4]), cq(r[7], r[6])]; })) + SB; }
    var K = { over: [C + '% 초과 내림', pc(b[3], b[2]), '', o2(b[3], b[2]), 'nt'], under: [C + '% 이하 내림', pc(b[5], b[4]), '', o2(b[5], b[4]), 'nt'], keep: ['희망가 그대로', pc(b[7], b[6]), '', o2(b[7], b[6]), 'nt'] };
    if (ow) { var on = ow[1] + (/만/.test(ow[2]) ? '만원' : '%') + (/이하|미만|이내|안쪽/.test(ow[0]) ? ' 이하로' : /넘|초과|이상/.test(ow[0]) ? ' 넘게' : '');
      return '<p><b>' + on + ' 내린 차만 따로 낸 값은 게시돼 있지 않습니다.</b> 내린 폭은 ' + C + '% 초과와 ' + C + '% 이하로만 나뉘어 있습니다.</p>' + kp('참고 · ' + who + C + '% 초과로 내린 차 낙찰률 ' + pc(b[3], b[2]) + '(' + o2(b[3], b[2]) + ')', [K.over, K.under, K.keep], tt + ' · 가격 조정 대상 ' + n0(tot) + '대 중') + SB; }
    if (neg && (ratQ || bandQ)) {   // 안 팔린 대수를 물으면 유찰을 결론으로
      var gp = keep && !cut.test(x) ? ['희망가를 내리지 않고 다시 나온 차', b[6], b[7]] : cut.test(x) ? (/이하|미만|이내|안쪽/.test(x) ? [C + '% 이하 내린 차', b[4], b[5]] : [C + '% 초과 내린 차', b[2], b[3]]) : ['희망가를 내린 차', ln, lw];
      return kp(who + gp[0] + ' ' + n0(gp[1]) + '대 중 ' + n0(gp[1] - gp[2]) + '대 유찰 · ' + pc(gp[1] - gp[2], gp[1]), [['유찰', n0(gp[1] - gp[2]) + '대', pc(gp[1] - gp[2], gp[1]), n0(gp[1]) + '대 중', 'nt'], ['낙찰', n0(gp[2]) + '대', pc(gp[2], gp[1]), n0(gp[1]) + '대 중', 'nt']].concat(gp[1] === ln && !cut.test(x) && !keep ? [[C + '% 초과 내림 유찰', n0(b[2] - b[3]) + '대', '', n0(b[2]) + '대 중', 'nt'], [C + '% 이하 내림 유찰', n0(b[4] - b[5]) + '대', '', n0(b[4]) + '대 중', 'nt']] : []), tt) + SB; }
    if (ratQ) { f = tm === '전체' && d === T.last ? qx_matchup_D('첫 화면').match(/지난 오더\((\d+\/\d+)\) .{0,120}?내린 차 중 낙찰률 [\d.]+%\(오더 전 ([\d.]+%)\)/) : null;
      return kp(who + '희망가를 내린 차 ' + n0(ln) + '대 중 ' + n0(lw) + '대 낙찰 · ' + pc(lw, ln), [['내린 차 중 낙찰률', pc(lw, ln), f && f[1] === T.base ? '오더 전 ' + f[2] : '', o2(lw, ln), 'nt'], K.over, K.under, K.keep], tt) + SB; }
    if (adjQ && !bandQ && !effQ && !ratQ) return kp(who + '가격 조정 대상 ' + n0(tot) + '대 중 ' + n0(lw + b[7]) + '대 낙찰 · ' + pc(lw + b[7], tot), [['낙찰', n0(lw + b[7]) + '대', pc(lw + b[7], tot), '가격 조정 대상 ' + n0(tot) + '대 중', 'nt'], ['희망가를 내린 차', pc(lw, ln), '', o2(lw, ln), 'nt'], K.keep, ['재출품 안 함', n0(b[8]) + '대']], tt) + SB;
    if (!won && !/내리면|낮추면/.test(x)) { var un1 = /이하|미만|이내|안쪽|(?:안|못)\s*(?:되|돼|된|넘)/.test(x) && !/초과|(?:^|[^안못\s])\s*넘/.test(x), cs9 = [[C + '% 초과 내림', n0(b[2]) + '대', pc(b[2], tot), '가격 조정 대상 ' + n0(tot) + '대 중' + (tm === '전체' && d === T.last && (f = qx_matchup_D('첫 화면').match(/지난 오더\((\d+\/\d+)\) .{0,60}?초과 내림 [\d.]+%\(오더 전 ([\d.]+%)\)/)) && f[1] === T.base ? ' · 오더 전 ' + f[2] : ''), 'nt'], [C + '% 이하 내림', n0(b[4]) + '대', pc(b[4], tot)], ['희망가 그대로', n0(b[6]) + '대', pc(b[6], tot)], ['재출품 안 함', n0(b[8]) + '대', pc(b[8], tot)]]; if (un1) cs9.unshift(cs9.splice(1, 1)[0]);
      return kp(who + (un1 ? C + '% 이하 내림 ' + n0(b[4]) + '대 · 가격 조정 대상의 ' + pc(b[4], tot) : C + '% 초과 내림 ' + n0(b[2]) + '대 · 가격 조정 대상의 ' + pc(b[2], tot)), cs9, tt + ' · 가격 조정 대상 ' + n0(tot) + '대 중') + SB; }
    var first = cut.test(x) && !keep ? (/이하|미만|안쪽|이내|못\s*미|(?:안|못)\s*(?:되|돼|된|넘)/.test(x) ? ['under', 'over', 'keep'] : ['over', 'under', 'keep']) : keep && !cut.test(x) && !/비교|차이/.test(x) ? ['keep', 'over', 'under'] : ['over', 'keep', 'under'];
    var hn = { over: C + '% 초과 내린 차', under: C + '% 이하 내린 차', keep: '희망가를 내리지 않은 차' };
    return kp(who + first.slice(0, 2).map(function (k) { return hn[k] + ' 낙찰률 ' + K[k][1]; }).join(' · '), first.map(function (k) { return K[k]; }), tt + (d === 'avg' ? '' : ' · 가격 조정 대상 ' + n0(tot) + '대 중 재출품 안 함 ' + n0(b[8]) + '대')) + SB;
  }

  /* 2026-12-28 06:41 점검: 희망가 조정 대상 중 다음 회차에 다시 나오지 않은 차(회차 · 팀 · 최근 8개 회차) */
  function qx_matchup_nore(x) {
    var cv = qx_matchup_cur(x, qx_matchup_nore); if (cv) return cv;
    if (!/(?:재\s*출품|다시\s*출품|다시\s*나오|다시)\s*(?:을|를)?\s*(?:안\s*(?:한|함|했|하|된|됐|나온|나왔|나오)|하지\s*(?:않|못)|되지\s*않|지\s*(?:않|못)|못\s*(?:한|했|나온|나왔))/.test(x) || !/차|몇|대수|비율|비중|팀|얼마/.test(x)) return null;
    if (/공매|후상담|후상|KAI|라이브|회원|수출|내수|수수료|예상|예측|왜|이유|뜻|차종|업체|신규/i.test(x)) return null;
    var T = qx_matchup_T('내린 폭별 결과'); if (!T) return null;
    var d = qx_matchup_round(x, T), ts = qx_matchup_teams(x); if (!d) return null;
    var lb = d === 'avg' ? '최근 8개 회차' : d, tt = d === 'avg' ? '최근 8개 회차 합계' : qx_matchup_ord(d, T), B = T.rows.filter(function (r) { return r[0] === lb; }), al = B.filter(function (r) { return r[1] === '전체'; })[0]; if (!al) return null;
    var to = function (r) { return r[2] + r[4] + r[6] + r[8]; }, pc = function (w, n) { return n ? p1(w / n * 100) : '-'; }, SB = src('MATCH-UP 프로젝트 오더 성과 · 내린 폭별 결과(' + tt + ')');
    if (/팀별|각\s*팀|팀마다|어느\s*팀|무슨\s*팀/.test(x) || ts.length > 1) { var L = B.filter(function (r) { return r[1] !== '전체' && (ts.length < 2 || ts.indexOf(r[1]) >= 0); }).sort(function (a, b) { return b[8] - a[8]; });
      return '<p><b>가격 조정 대상 ' + n0(to(al)) + '대 중 재출품하지 않은 차 ' + n0(al[8]) + '대(' + pc(al[8], to(al)) + ')</b> · ' + esc(tt) + '</p>' + table(['팀', '재출품 안 함(대)', '가격 조정 대상(대)', '비율(%)'], L.map(function (r) { return [r[1], r[8], to(r), to(r) ? Math.round(r[8] / to(r) * 1000) / 10 : 0]; }), [0, 0, 0, 'p']) + SB; }
    var b = ts.length ? B.filter(function (r) { return r[1] === ts[0]; })[0] : al; if (!b) return null; var n = to(b);
    return kp((ts.length ? ts[0] + ' ' : '') + '가격 조정 대상 ' + n0(n) + '대 중 재출품하지 않은 차 ' + n0(b[8]) + '대 · ' + pc(b[8], n), [['재출품 안 함', n0(b[8]) + '대', pc(b[8], n), '가격 조정 대상 ' + n0(n) + '대 중', 'nt'], ['희망가 내려 재출품', n0(b[2] + b[4]) + '대', pc(b[2] + b[4], n), '', 'nt'], ['희망가 그대로 재출품', n0(b[6]) + '대', pc(b[6], n), '', 'nt']], tt) + SB;
  }

  /* 종합 이행률과 순위(두 이행률의 평균) */
  function qx_matchup_rate(x) {
    var cv = qx_matchup_cur(x, qx_matchup_rate); if (cv) return cv;
    var lowQ = /꼴찌|꼴등|최하위|최저|못\s*한|못한|낮은|낮았|적은|적게|안\s*좋/.test(x) && !/순위|높은/.test(x), hp = /희망가/.test(x) && /내린|내림|인하|낮춘/.test(x) && /팀/.test(x) && /순위|제일|가장|1\s*위|꼴찌|꼴등|최저|최고|최하위|높은|낮은|많이|적게/.test(x) && !/공매|후상담|낙찰|팔|더\s*내/.test(x);
    if (/이행|희망가\s*내림\s*비율/.test(x) && /회차|경매일|때|시기|언제/.test(x) && /제일|가장|최고|최저|높|낮|좋|꼴찌|나쁜|나빴/.test(x) && !/회원|신규|시뮬|효과|뜻|정의|기준|어느\s*팀|팀\s*순위|팀은|팀이|팀\s*[?？]?$|(?:이번|지난|직전|최근)\s*(?:회차|오더|경매)|\d+\s*\/\s*\d+/.test(x)) return qx_matchup_best(x);
    if ((!/이행/.test(x) && !hp) || /회원|신규|시뮬|효과|언제|뜻|정의|무엇|기준/.test(x)) return null;
    var tot = /종합\s*이행/.test(x), rk = /이행률|이행/.test(x) && /순위|꼴찌|꼴등|[1-5]\s*(?:위|등)|몇\s*(?:위|등)|최하위|제일|가장|최고|최저|잘\s*한|잘한|못\s*한|못한|높은\s*순|낮은\s*순|순으로/.test(x) && !/차종|공급\s*부족|희망가|내림/.test(x);
    if (!tot && !rk && !hp) return null;
    var T = KB.tables['매칭테이블 이행률'], B = qx_matchup_T('내린 폭별 결과'); if (!T || !B) return null;
    var d = qx_matchup_round(x, { rows: T.rows, last: B.last, base: B.base }); if (!d || d === 'avg') return null;
    var R = T.rows.filter(function (r) { return r[0] === d && r[1] !== '전체'; }).map(function (r) { var a = r[3] ? r[2] / r[3] * 100 : null, b = r[5] ? r[4] / r[5] * 100 : null; return { t: r[1], a: a, b: b, v: a !== null && b !== null ? (a + b) / 2 : a !== null ? a : b, r: r }; }).filter(function (o) { return o.v !== null; }).sort(function (p, q) { return q.v - p.v; }); if (R.length < 2) return null;
    var av = R.reduce(function (s, o) { return s + o.v; }, 0) / R.length, ts = qx_matchup_teams(x), tt = qx_matchup_ord(d, B), S = src('MATCH-UP 프로젝트 오더 성과(' + tt + ')'), cap = '종합 이행률 = 공급 부족 이행률(8주 평균보다 1대 이상 더 초회로 출품한 차종 비율)과 희망가 내림 비율의 평균';
    var card = function (o) { var i = R.indexOf(o); return [(i + 1) + '위 ' + o.t, p1(o.v), '', '차종 ' + o.r[2] + ' / ' + o.r[3] + '종 · 희망가 ' + o.r[4] + ' / ' + o.r[5] + '대', 'nt']; };
    if (hp && !tot && !ts.length) { R = R.filter(function (o) { return o.b !== null; }).sort(function (p, q) { return q.b - p.b; }); var hc = R.map(function (o, i) { return [(i + 1) + '위 ' + o.t, p1(o.b), '', '가격 조정 대상 ' + o.r[5] + '대 중 ' + o.r[4] + '대 내림', 'nt']; }), hz = R[R.length - 1];
      return lowQ ? kp('희망가 내림 비율이 가장 낮은 팀 · ' + hz.t + ' ' + p1(hz.b), hc.slice().reverse(), tt) + S : kp('희망가 내림 비율 1위 ' + R[0].t + ' ' + p1(R[0].b), hc, tt) + S; }
    if (ts.length === 1) { var me = R.filter(function (o) { return o.t === ts[0]; })[0]; if (!me) return null; return kp(me.t + ' 종합 이행률 ' + p1(me.v) + ' · ' + R.length + '개 팀 중 ' + (R.indexOf(me) + 1) + '위', [['종합 이행률', p1(me.v), '', R.length + '개 팀 평균 ' + p1(av), 'nt'], ['공급 부족 이행률', p1(me.a), '', me.r[2] + ' / ' + me.r[3] + '종', 'nt'], ['희망가 내림 비율', p1(me.b), '', me.r[4] + ' / ' + me.r[5] + '대', 'nt']], tt + ' · ' + cap) + S; }
    var last = /꼴찌|꼴등|최하위|최저|못\s*한|못한|낮은/.test(x) && !/순위/.test(x), L = R[R.length - 1], hd = last ? '종합 이행률 가장 낮은 팀 · ' + L.t + ' ' + p1(L.v) : /순위|제일|가장|1\s*위|1\s*등|최고|잘/.test(x) ? '종합 이행률 1위 ' + R[0].t + ' ' + p1(R[0].v) + ' · ' + R.length + '개 팀 평균 ' + p1(av) : R.length + '개 팀 평균 종합 이행률 ' + p1(av);
    return kp(hd, (last ? R.slice().reverse() : R).map(card), tt + ' · ' + R.length + '개 팀 평균 ' + p1(av) + ' · ' + cap) + S;
  }

  /* 이행률이 가장 높은 · 낮은 회차 */
  function qx_matchup_best(x) {
    var T = KB.tables['매칭테이블 이행률'], B = qx_matchup_T('내린 폭별 결과'); if (!T || !B) return null;
    var ts = qx_matchup_teams(x); if (ts.length > 1) return null; var kd = /희망가/.test(x) ? 'b' : /차종|공급/.test(x) ? 'a' : 'v', nm = { a: '공급 부족 이행률', b: '희망가 내림 비율', v: '종합 이행률' };
    var ds = T.rows.map(function (r) { return r[0]; }).filter(function (d, i, a) { return a.indexOf(d) === i; }), one = function (r) { var a = r[3] ? r[2] / r[3] * 100 : null, b = r[5] ? r[4] / r[5] * 100 : null; return { a: a, b: b, v: a !== null && b !== null ? (a + b) / 2 : a !== null ? a : b }; };
    var L = ds.map(function (d) { var R = T.rows.filter(function (r) { return r[0] === d && r[1] !== '전체'; }).map(one).filter(function (o) { return o.v !== null; }), A = T.rows.filter(function (r) { return r[0] === d && r[1] === (ts[0] || '전체'); })[0]; if (!A) return null; var o = one(A); return { d: d, a: o.a, b: o.b, v: ts.length ? o.v : R.length ? R.reduce(function (s, e) { return s + e.v; }, 0) / R.length : null }; }).filter(function (o) { return o && o[kd] !== null; }); if (L.length < 2) return null;
    var lo = /최저|낮|안\s*좋|꼴찌|나쁜|나빴/.test(x), K = L.slice().sort(function (p, q) { return lo ? p[kd] - q[kd] : q[kd] - p[kd]; }), t = K[0], z = K[K.length - 1], tn = T.rows.filter(function (r) { return r[0] === t.d && r[1] !== '전체'; }).length, who = ts[0] ? ts[0] + ' ' : kd === 'v' ? tn + '개 팀 평균 ' : '전사 ';
    return '<p><b>' + esc(who + nm[kd]) + '이 가장 ' + (lo ? '낮은' : '높은') + ' 회차 · ' + t.d + ' ' + p1(t[kd]) + '</b>(' + (lo ? '가장 높은' : '가장 낮은') + ' 회차 ' + z.d + ' ' + p1(z[kd]) + ', 최근 ' + L.length + '개 회차 중)</p>' + table(['회차', '종합 이행률(%)', '공급 부족 이행률(%)', '희망가 내림 비율(%)'], L.slice().reverse().map(function (o) { return [o.d, p1(o.v), o.a === null ? '-' : p1(o.a), o.b === null ? '-' : p1(o.b)]; })) + '<p class="cbm">회차 = 결과를 집계한 경매일. 종합 이행률 = 공급 부족 이행률과 희망가 내림 비율의 평균' + (ts.length ? '' : '이며 ' + tn + '개 팀 값을 다시 평균, 나머지 두 칸은 전사') + '</p>' + src('MATCH-UP 프로젝트 오더 성과(' + L[0].d + '~' + L[L.length - 1].d + ' 결과)');
  }

  /* 공급 부족: 회차에 들어온 초회 대수 · 초회 낙찰률 순 · 차종 하나의 연속 낙찰 */
  function qx_matchup_short(x) {
    if (!/공급\s*부족/.test(x) && !/회원|현금|시간|인력|목표/.test(x)) x = x.replace(/(?:물량\s*(?:이\s*)?)?(?:모자란|모자라는|모자른|부족한)\s*(?:차종|차량|차(?=\s|$))/, '공급 부족 차종');
    if (/공급\s*부족/.test(x)) x = x.replace(/(두|세|네|다섯)\s*번\s*째(?:로)?/g, function (a, w) { return { '두': 2, '세': 3, '네': 4, '다섯': 5 }[w] + '위 '; });
    var T = KB.tables['공급 부족 차량 리스트'], B = qx_matchup_T('내린 폭별 결과'), I = KB.tables['매칭테이블 이행률']; if (!T) return null;
    var ts = qx_matchup_teams(x), S0 = src(T.desc), car, d;
    if (/공매|KAI|라이브|회원|후상담/i.test(x)) return null;
    if (/공급\s*부족/.test(x) && /초회/.test(x) && /낙찰률/.test(x) && !/높|낮|제일|가장|순|위|최|차종별|리스트|목록|이상|초과|년식|기준|뜻/.test(x) && !ts.length && !/회차|\d+\s*[\/월]/.test(x) && !qx_matchup_car(x)) {
      var u = T.rows.reduce(function (a, r) { return [a[0] + r[3], a[1] + r[2]]; }, [0, 0]), H9 = T.rows.slice().sort(function (a, b) { return b[4] - a[4]; });
      return kp('공급 부족 ' + n0(T.rows.length) + '종 초회 낙찰률 ' + p1(u[1] / u[0] * 100), [['초회 낙찰률', p1(u[1] / u[0] * 100), '', '초회 ' + n0(u[0]) + '대 중 ' + n0(u[1]) + '대 낙찰', 'nt'], ['가장 높은 차종', p1(H9[0][4]), '', H9[0][1], 'nt'], ['가장 낮은 차종', p1(H9[H9.length - 1][4]), '', H9[H9.length - 1][1], 'nt']]) + S0; }
    if (/공급\s*부족/.test(x) && /낙찰률|낙찰\s*비율/.test(x) && /높|낮|제일|가장|순위|순으로|순서|순$|순\s|\d\s*(?:위|등(?!급))|최고|최저|top/i.test(x) && !ts.length && !/팀별|회차|팀\s*(?:은|이)?\s*[?？]?$|\d+\s*\/\s*\d+/.test(x)) {
      var lo = /낮|최저/.test(x), L = T.rows.slice().sort(function (a, b) { return lo ? a[4] - b[4] || b[3] - a[3] : b[4] - a[4] || b[3] - a[3]; }), t = L[0], rk = x.match(/(\d{1,2})\s*(?:위|등(?!급))/), rn = rk ? +rk[1] : 1; if (rn < 1 || rn > L.length) rn = 1;
      if (rn > 1) { t = L[rn - 1]; var fr = Math.max(0, Math.min(rn - 3, L.length - 5));
        return '<p><b>공급 부족 ' + n0(T.rows.length) + '종 중 초회 낙찰률 ' + (lo ? '낮은 순 ' : '') + rn + '위 · ' + esc(t[1]) + ' ' + p1(t[4]) + '</b>(초회 ' + n0(t[3]) + '대 중 ' + n0(t[2]) + '대 낙찰)</p>' + table(['순위(위)', '차종 · 연식', '초회 낙찰률(%)', '초회 낙찰(대)', '초회 차량(대)', '연속 낙찰'], L.slice(fr, fr + 5).map(function (r, i) { return [fr + i + 1, r[1], p1(r[4]), r[2], r[3], r[5] + '회차']; })) + S0; }
      return '<p><b>공급 부족 ' + n0(T.rows.length) + '종 중 초회 낙찰률이 가장 ' + (lo ? '낮은' : '높은') + ' 차종 · ' + esc(t[1]) + ' ' + p1(t[4]) + '</b>(초회 ' + n0(t[3]) + '대 중 ' + n0(t[2]) + '대 낙찰)</p>' + table(['순위(위)', '차종 · 연식', '초회 낙찰률(%)', '초회 낙찰(대)', '초회 차량(대)', '연속 낙찰'], L.slice(0, 5).map(function (r, i) { return [i + 1, r[1], p1(r[4]), r[2], r[3], r[5] + '회차']; })) + S0;
    }
    var dq = /\d{1,2}\s*(?:\/|월)\s*\d{1,2}|(?:지난|이번|최근|직전|저번)\s*(?:회차|경매|주)/.test(x), most = /팀/.test(x) && /제일|가장|최다|1\s*위|순위|많은|적은|꼴찌/.test(x) && /가져|들어|출품|확보|낙찰/.test(x), rate = dq && /낙찰률|낙찰\s*비율/.test(x);
    if (/공급\s*부족/.test(x) && B && /초회|출품|들어/.test(x) && /회차별/.test(x) && !/유찰|이행/.test(x) && ts.length < 2 && !qx_matchup_car(x)) {   // 회차별 초회 출품 · 낙찰
      var hr = B.rows.filter(function (r) { return r[1] === (ts[0] || '전체') && /^\d+\/\d+$/.test(r[0]); }); if (hr.length) return '<p><b>' + (ts[0] ? esc(ts[0]) + ' ' : '') + '공급 부족 차종 초회 출품 · 최근 회차 ' + esc(hr[hr.length - 1][0]) + ' ' + n0(hr[hr.length - 1][9]) + '대</b>(' + hr.length + '개 회차 합 ' + n0(hr.reduce(function (a, r) { return a + r[9]; }, 0)) + '대)</p>' + table(['회차', '초회 출품(대)', '초회 낙찰(대)', '낙찰률(%)'], hr.slice().reverse().map(function (r) { return [r[0], r[9], r[11], r[9] ? p1(r[11] / r[9] * 100) : '-']; })) + src('MATCH-UP 프로젝트 오더 성과 · 공급 부족 초회 출품'); }
    if (/공급\s*부족/.test(x) && B && I && ((rate && !/차종별|리스트|목록/.test(x)) || most || (dq && /초회|출품|들어/.test(x)) || /들어왔|들어온|들어오|가져왔|가져온|확보했|확보한|출품(?:했|됐|한|된|\s*대수|\s*몇)|나왔|나온|초회\s*(?:차량?\s*)?(?:출품|대수)|몇\s*대\s*(?:출품|낙찰|팔)|낙찰(?:됐|된)|팔렸|팔린/.test(x) && /몇\s*대|대수|얼마나|팀별|어느\s*팀/.test(x)) && !(/낙찰률/.test(x) && !rate) && !/언제|가져와야|해야|유찰|이행|목표|종류|몇\s*종|뜻|기준/.test(x) && !qx_matchup_car(x)) {
      if (/이번\s*오더/.test(x)) { var im = qx_matchup_D('첫 화면').match(/(\d+\/\d+) 오더\(진행 중\) · (\d+\/\d+) 결과로 집계/), lr = B.rows.filter(function (r) { return r[0] === B.last && r[1] === (ts[0] || '전체'); })[0]; if (!im || !lr) return null;
        return '<p><b>이번 오더(' + im[1] + ')의 공급 부족 차량은 ' + im[2] + '(' + qx_matchup_wd(im[2]) + ') 경매 뒤 집계합니다.</b></p><p>직전 결과인 ' + B.last + ' 회차에는 ' + (ts[0] ? esc(ts[0]) + ' ' : '') + '공급 부족 차종 초회 차량 ' + n0(lr[9]) + '대가 출품돼 ' + n0(lr[11]) + '대가 낙찰됐습니다.</p>' + src('MATCH-UP 프로젝트 오더 성과'); }
      var mm = x.match(/(\d{1,2})\s*월(?!\s*\d)/), mo = mm ? +mm[1] : /이번\s*달|이달|당월/.test(x) ? +lastDate().slice(5, 7) : 0;
      if (mo && ts.length < 2 && !/팀별|\d\s*\/\s*\d|작년/.test(x)) { var Y = lastDate().slice(0, 4), all = rounds().filter(function (r) { return String(r[0]).slice(0, 4) === Y && +String(r[0]).slice(5, 7) === mo; }), mr = B.rows.filter(function (r) { return r[1] === (ts[0] || '전체') && /\//.test(r[0]) && +r[0].split('/')[0] === mo; });
        if (!mr.length || mr.length !== all.length) return null; var s9 = mr.reduce(function (a, r) { return a + r[9]; }, 0), w9 = mr.reduce(function (a, r) { return a + r[11]; }, 0);
        return '<p><b>' + (ts[0] ? esc(ts[0]) + ' ' : '') + mo + '월 공급 부족 차종 초회 출품 ' + n0(s9) + '대</b>(' + mr.length + '개 회차 합, 회차당 ' + n0(Math.round(s9 / mr.length)) + '대) · 낙찰 ' + n0(w9) + '대(' + p1(w9 / s9 * 100) + ')</p>' + table(['회차', '초회 출품(대)', '초회 낙찰(대)', '낙찰률(%)'], mr.map(function (r) { return [r[0], r[9], r[11], r[9] ? p1(r[11] / r[9] * 100) : '-']; })) + src('MATCH-UP 프로젝트 오더 성과 · 공급 부족 초회 출품'); }
      d = qx_matchup_round(x, B); if (!d || d === 'avg') return null;
      var sold = rate || /낙찰(?:됐|된)|팔렸|팔린|몇\s*대\s*(?:낙찰|팔)|낙찰\s*(?:대수|제일|가장)|(?:제일|가장)\s*많이\s*낙찰/.test(x), tt = qx_matchup_ord(d, B), rs = B.rows.filter(function (r) { return r[0] === d; }), ki = function (n) { return I.rows.filter(function (r) { return r[0] === d && r[1] === n; })[0]; }, S1 = src('MATCH-UP 프로젝트 오더 성과(' + tt + ')'), one = function (r) { var k = ki(r[1]); return { n: r[9], av: r[10], w: r[11], k: k ? k[2] + ' / ' + k[3] + '종' : '' }; };
      if (/팀별|각\s*팀|팀마다|어느\s*팀/.test(x) || (most && !ts.length)) { if (most || /어느\s*팀/.test(x)) { var fw = /적은|적게|꼴찌/.test(x), sx = sold ? 11 : 9, AT = rs.filter(function (r) { return r[1] === '전체'; })[0], TL = rs.filter(function (r) { return r[1] !== '전체'; }).sort(function (a, b) { return fw ? a[sx] - b[sx] : b[sx] - a[sx]; });
          return '<p><b>' + esc(d) + ' 회차 공급 부족 차종 초회 ' + (sold ? '낙찰' : '출품') + '이 가장 ' + (fw ? '적은' : '많은') + ' 팀 · ' + TL.filter(function (r) { return r[sx] === TL[0][sx]; }).map(function (r) { return esc(r[1]); }).join(' · ') + ' ' + (TL[1][sx] === TL[0][sx] ? '각 ' : '') + n0(TL[0][sx]) + '대</b>(전체 ' + n0(AT[sx]) + '대 중 ' + p1(TL[0][sx] / AT[sx] * 100) + ')</p>' + table(['팀', '초회 출품(대)', '초회 낙찰(대)', '직전 8개 회차 평균 출품(대)', '8주 평균보다 더 출품한 차종'], TL.map(function (r) { var o = one(r); return [r[1], o.n, o.w, o.av, o.k]; })) + S1; }
        var A = one(rs.filter(function (r) { return r[1] === '전체'; })[0]);
        return '<p><b>' + esc(d) + ' 회차 공급 부족 차종 초회 출품 ' + n0(A.n) + '대</b> · 직전 8개 회차 평균 ' + n0(A.av) + '대 대비 ' + qx_matchup_sg(A.n - A.av, '대') + '</p>' + table(['팀', '초회 출품(대)', '직전 8개 회차 평균(대)', '평균 대비(대)', '초회 낙찰(대)', '8주 평균보다 더 출품한 차종'], rs.filter(function (r) { return r[1] !== '전체'; }).sort(function (a, b) { return b[9] - a[9]; }).map(function (r) { var o = one(r); return [r[1], o.n, o.av, qx_matchup_sg(o.n - o.av, ''), o.w, o.k]; })) + S1; }
      if (ts.length > 1) return null;
      var nm = ts[0] || '전체', r0 = rs.filter(function (r) { return r[1] === nm; })[0]; if (!r0) return null; var o0 = one(r0), who = ts[0] ? ts[0] + ' ' : '';
      var cs = [['초회 출품', n0(o0.n) + '대', qx_matchup_sg(o0.n - o0.av, '대'), '직전 8개 회차 평균 ' + n0(o0.av) + '대 대비', o0.n < o0.av ? 'dn' : 'up'], ['그중 낙찰', n0(o0.w) + '대', o0.n ? p1(o0.w / o0.n * 100) : '', '', 'nt']]; if (sold) cs.reverse(); if (o0.k) cs.push(['8주 평균보다 더 출품한 차종', o0.k, '', '공급 부족 리스트 중', 'nt']);
      var dl = B.rows.filter(function (r) { return r[1] === nm; }), pi = dl.indexOf(r0) - 1; if (pi >= 0) cs.push(rate ? ['직전 ' + dl[pi][0] + ' 회차', dl[pi][9] ? p1(dl[pi][11] / dl[pi][9] * 100) : '-', '', n0(dl[pi][9]) + '대 중 ' + n0(dl[pi][11]) + '대 낙찰', 'nt'] : ['직전 ' + dl[pi][0] + ' 회차', n0(sold ? dl[pi][11] : dl[pi][9]) + '대', '', sold ? '초회 낙찰' : '초회 출품', 'nt']);
      return kp(who + d + ' 회차 공급 부족 차종 초회 ' + (rate ? '낙찰률 ' + p1(o0.n ? o0.w / o0.n * 100 : 0) + '(' + n0(o0.n) + '대 중 ' + n0(o0.w) + '대 낙찰)' : sold ? '낙찰 ' + n0(o0.w) + '대' : '출품 ' + n0(o0.n) + '대'), cs, tt) + S1;
    }
    if ((/연속\s*(?:으로\s*)?낙찰|낙찰\s*연속|몇\s*(?:주|회차|회)\s*(?:째\s*)?연속|연속\s*몇\s*(?:주|회)/.test(x) || (/초회|처음/.test(x) && /낙찰률/.test(x) && /년\s*식/.test(x))) && !/유찰|재고|희망가|팀/.test(x) && (car = qx_matchup_car(x))) {
      var qn = x.replace(/\s+/g, ''); if (T.rows.some(function (r) { return qn.indexOf(String(r[1]).replace(/\s+/g, '')) >= 0; })) return null;   // 이름을 다 쓴 질문은 원래 답이 맞음
      var H = T.rows.filter(function (r) { return qx_matchup_is(r[1], car); }).sort(function (a, b) { return b[5] - a[5] || b[2] - a[2]; }), lb = qx_matchup_lab(car, x);
      if (!H.length) return '<p><b>' + esc(lb) + eun28(lb) + ' 공급 부족 차량 리스트 ' + n0(T.rows.length) + '종에 없습니다.</b> 연속 낙찰 회차 수는 이 리스트에 오른 차종만 게시됩니다.</p>' + S0;
      if (H.length === 1) { var h = H[0]; return kp(h[1] + ' · ' + (/낙찰률/.test(x) && !/연속/.test(x) ? '초회 낙찰률 ' + p1(h[4]) : '연속 낙찰 ' + h[5] + '회차'), [['연속 낙찰', h[5] + '회차', '', h[0], 'nt'], ['초회 차량 낙찰률', p1(h[4]), '', n0(h[3]) + '대 중 ' + n0(h[2]) + '대 낙찰', 'nt'], ['낙찰 많은 쪽', h[6]]]) + S0; }
      return '<p><b>' + esc(lb) + ' · 공급 부족 리스트 ' + n0(H.length) + '종, 연속 낙찰 최대 ' + H[0][5] + '회차(' + esc(H[0][1]) + ')</b></p>' + table(['차종 · 연식', '연속 낙찰', '초회 낙찰률(%)', '초회 낙찰(대)', '초회 차량(대)'], H.slice(0, 8).map(function (r) { return [r[1], r[5] + '회차', p1(r[4]), r[2], r[3]]; })) + S0;
    }
    return null;
  }

  /* 회원 부족 · 가격 조정 유찰 차량을 조건으로 세기: 연식 · 희망가 · 주행거리 · 유찰 횟수 · 유종 · 사고 구분 · 평가등급 · 팀 · 차종 · 출품처. 읽지 못한 조건이 하나라도 남으면 답하지 않음 */
  function qx_matchup_won(s) {   // '천만원' · '2천만원' · '5백만원' · '1억 5천만원'을 '1000만원'처럼 숫자로
    return String(s).replace(/(\d),(?=\d{3})/g, '$1')
      .replace(/(\d+(?:\.\d+)?)\s*억\s*(?:(\d+)\s*천(?:\s*만)?)?\s*원?/g, function (a, b, c) { return Math.round(+b * 10000 + (c ? +c * 1000 : 0)) + '만원'; }).replace(/(^|[^\d가-힣])일?억\s*(?:원|(?=대|넘|이상|이하|초과|미만))/g, '$110000만원')
      .replace(/(\d+)\s*천\s*만\s*원?/g, function (a, b) { return b + '000만원'; }).replace(/(\d+)\s*백\s*만\s*원?/g, function (a, b) { return b + '00만원'; })
      .replace(/(^|[^\d])(일|이|삼|사|오|육|칠|팔|구)?천\s*만\s*원?/g, function (a, b, c) { return b + ('일이삼사오육칠팔구'.indexOf(c || '일') + 1) + '000만원'; }).replace(/(^|[^\d천])(일|이|삼|사|오|육|칠|팔|구)?백\s*만\s*원?/g, function (a, b, c) { return b + ('일이삼사오육칠팔구'.indexOf(c || '일') + 1) + '00만원'; });
  }
  function qx_matchup_wn(v, u) { var e = Math.floor(v / 10000), r = v % 10000; return e ? e + '억' + (r ? ' ' + n0(r) + '만' : '') + u : n0(v) + '만' + u; }   // 10000만원 = 1억원
  function qx_matchup_grid(x) {
    if (/공매|후상담|KAI|라이브|평균|제일|가장|낙찰률|팀별|비싼|요청|얼마나\s*내|내려|내린|내렸|누적|순위|순으로|많은\s*순|높은\s*순|낮은\s*순|출품\s*번호|실적|매출|비중|비율|회차|보다|대비/i.test(x)) return null;
    var V = KB.tables['현재 유찰 재고 차량'], J = KB.tables['유찰 재고 판정별']; if (!V) return null;
    var named = /회원\s*부족|가격\s*조정|유찰\s*(?:재고|차)/.test(x); if (!named && /낙찰|출품|경매|팔|목표|실적|회원|신규|수출|내수/.test(x)) return null;
    var pc = /기준\s*낙찰가/.test(x) ? 7 : 6, pn = pc === 7 ? '기준 낙찰가' : '희망가'; if (pc === 7) { if (/희망가/.test(x)) return null; x = x.replace(/기준\s*낙찰가/g, ' '); }   // 금액은 희망가, 기준 낙찰가를 집으면 기준 낙찰가
    var OP = '(안\\s*넘|넘지\\s*않|안\\s*되|안\\s*돼|못\\s*되|못\\s*미치|미만|아래|밑|이하|이내|안쪽|까지|이전|전(?=\\s|$|에|의|거|차)|이상|이후|부터|넘어가|넘|초과|위)', SF = '(?:이면서|이고|이며|면서|인데|인|이고요|고|는|은|된|의|로|하고|거나|그리고)*', z = ' ' + qx_matchup_won(x) + ' ', m, F = [], lab = {}, used = {};
    var dir = function (o) { o = o.replace(/\s/g, ''); return /^(?:안넘|넘지않|이하|이내|까지)/.test(o) ? '<=' : /^(?:안되|안돼|못되|못미치|미만|아래|밑|안쪽)/.test(o) ? '<' : /^(?:이전|전)/.test(o) ? '<=' : /^(?:이상|이후|부터|위)/.test(o) ? '>=' : '>'; };
    var W = { '<=': '이하', '<': '미만', '>=': '이상', '>': '초과' }, ok = function (v, d, t) { return typeof v === 'number' && (d === '<=' ? v <= t : d === '<' ? v < t : d === '>=' ? v >= t : v > t); };
    var eat = function (re, f) { z = z.replace(re, function () { var a = arguments, r = f.apply(null, a); return r === false ? a[0] : ' '; }); }, note = function (k, t) { (lab[k] = lab[k] || []).push(t); used[k] = true; };
    var yr = function (r) { var g = String(r[1]).match(/(\d{4})년식$/); return g ? +g[1] : null; }, y2 = function (t) { t = +t; return t < 100 ? 2000 + t : t; };
    // 주행거리(만 km) · 유찰 횟수는 금액 · 연식보다 먼저 읽음
    eat(new RegExp('(?:주행\\s*(?:거리)?\\s*(?:가|이|는|은)?\\s*)?(\\d+(?:\\.\\d+)?)\\s*만\\s*(?:km|킬로(?:미터)?|키로(?:미터)?|㎞)\\s*(?:를|을|도)?\\s*' + OP + SF, 'gi'), function (a, n, o) { var d = dir(o); F.push(function (r) { return ok(r[4], d, +n); }); note('주행', '주행 ' + n + '만 km ' + W[d]); });
    eat(new RegExp('(?:유찰\\s*(?:횟수)?\\s*(?:가|이)?\\s*)?(?:^|[^\\d.])(\\d{1,2})\\s*(?:회|번|차례)\\s*(?:를|을)?\\s*' + OP + SF + '\\s*(?:유찰(?:된|됐|한)?)?', 'g'), function (a, n, o) { var d = dir(o); F.push(function (r) { return ok(r[5], d, +n); }); note('유찰', '최근 8개 회차 유찰 ' + n + '회 ' + W[d]); });
    eat(/(?:^|[^\d.])(\d{1,2})\s*(?:회|번)\s*유찰(?:된|됐|한)?|유찰\s*(\d{1,2})\s*(?:회|번)(?=\s|인|이|짜리|차)/g, function (a, n, k) { var v = +(n || k); F.push(function (r) { return r[5] === v; }); note('유찰', '최근 8개 회차 유찰 ' + v + '회'); });
    // 연식: '2014년식 이하' · '연식 2014년 이하' · '2015~2018년식' · '2020년식'
    if (/연식/.test(z)) z = z.replace(/(20[0-3]\d|\d\d)\s*년(?!\s*식)/g, '$1년식').replace(/(연식\S{0,2}\s*)(20[0-3]\d)(?!\d|\s*년|\s*만)/g, '$1$2년식'); else z = z.replace(new RegExp('(20[0-3]\\d)\\s*년(?!\\s*식)(?=\\s*(?:이하|이전|미만|이상|이후|초과))', 'g'), '$1년식');
    eat(/(20[0-3]\d|\d\d)\s*(?:년\s*식?)?\s*(?:~|-|부터|에서)\s*(20[0-3]\d|\d\d)\s*년\s*식(?:\s*(?:까지|사이))?(?:의|인)?/g, function (a, b, c) { var lo = y2(b), hi = y2(c); if (lo > hi) return false; F.push(function (r) { var y = yr(r); return y !== null && y >= lo && y <= hi; }); note('연식', lo + '~' + hi + '년식'); used.ylo = lo; used.yhi = hi; });
    eat(new RegExp('(20[0-3]\\d|\\d\\d)\\s*년\\s*식\\s*(?:을|를|이|은|의)?\\s*' + OP + SF, 'g'), function (a, b, o) { var v = y2(b), d = dir(o); F.push(function (r) { return ok(yr(r), d, v); }); note('연식', v + '년식 ' + (d === '>=' ? '이후' : W[d])); if (d === '<=') used.yhi = v; else if (d === '>=') used.ylo = v; else used.yx = true; });
    eat(new RegExp('(20[0-3]\\d|\\d\\d)\\s*년\\s*식(?:인|의|이)?' + SF, 'g'), function (a, b) { var v = y2(b); F.push(function (r) { return yr(r) === v; }); note('연식', v + '년식'); used.ylo = used.yhi = v; });
    // 희망가: '500~1000만원' · '1000만원대' · '1000만원 넘고 2000만원 안 되는'
    eat(/(\d{2,6})\s*(?:만\s*원?)?\s*(?:~|-|부터|에서)\s*(\d{2,6})\s*만\s*원?\s*(미만|이하|까지|사이)?(?:인|의)?/g, function (a, b, c, o) { b = +b; c = +c; if (b >= c) return false; var d = /이하|까지/.test(o || '') ? '<=' : '<'; F.push(function (r) { return ok(r[pc], '>=', b) && ok(r[pc], d, c); }); note('희망가', qx_matchup_wn(b, '~') + qx_matchup_wn(c, '원')); used.pl = b; used.ph = c; });
    eat(/(\d{2,6})\s*만\s*원?\s*대(?!\s*수)(?:의|인)?/g, function (a, b) { var st = Math.pow(10, b.match(/0*$/)[0].length), v = +b; if (st < 10) return false; F.push(function (r) { return ok(r[pc], '>=', v) && ok(r[pc], '<', v + st); }); note('희망가', qx_matchup_wn(v, '~') + qx_matchup_wn(v + st, '원')); used.pl = v; used.ph = v + st; });
    eat(new RegExp('(\\d{2,6})\\s*만\\s*원?\\s*(?:을|를|이|은|도)?\\s*' + OP + SF, 'g'), function (a, b, o) { var v = +b, d = dir(o); F.push(function (r) { return ok(r[pc], d, v); }); note('희망가', qx_matchup_wn(v, '원') + ' ' + W[d]); if (d === '<') used.ph = v; else if (d === '>=') used.pl = v; else used.px = true; });
    if (!used['연식'] && !used['희망가'] && !used['주행']) return null;
    if (!named && !(used['연식'] && used['희망가'])) return null;
    // 유종 · 사고 구분 · 평가등급 · 팀 · 차종
    var fu = FUEL.filter(function (f) { return f[0].test(z); }); if (fu.length) { fu.forEach(function (f) { z = z.replace(f[0], ' '); }); F.push(function (r) { return fu.some(function (f) { return r[11] === f[1]; }); }); note('유종', fu.map(function (f) { return f[1]; }).join(' · ')); }
    var ac = /골격|판금/.test(z) ? '골격판금' : /무사고|단순\s*교환|사고\s*(?:이력\s*)?(?:없|안\s*난)/.test(z) ? '무사고 · 단순교환' : /사고\s*등급\s*b|사고\s*(?:이력\s*)?(?:있|난)|사고\s*차/i.test(z) ? '사고 등급 B 이하' : ''; if (ac) { z = z.replace(/골격\s*(?:판금)?|판금|무사고|단순\s*교환|사고\s*등급\s*b(?:\s*이하)?|사고\s*(?:이력\s*)?(?:이|가)?\s*(?:없|있|난|안\s*난)(?:는|은|던)?|사고(?=\s*차)/gi, ' '); F.push(function (r) { return r[3] === ac; }); note('사고', ac); }
    var gm = z.match(/(?:평가\s*)?등급\s*([a-f]{1,2})(?![a-z])|(?:^|[^a-z])([a-f]{1,2})\s*등급/i); if (gm) { var gd = (gm[1] || gm[2]).toUpperCase(); z = z.replace(gm[0], ' ').replace(/평가/, ' '); F.push(function (r) { return String(r[12]).indexOf(gd) === 0; }); note('등급', '평가등급 ' + gd + (gd.length === 1 ? '로 시작' : '')); }
    var jd = /회원\s*부족/.test(x) ? '회원 부족' : /가격\s*조정/.test(x) ? '가격 조정' : ''; if (/회원\s*부족/.test(x) && /가격\s*조정/.test(x)) jd = '';
    z = z.replace(/회원\s*부족|가격\s*조정|유찰\s*재고|유찰(?:된|된)?|재고|판정|희망가|가격|금액|주행\s*거리|연식/g, ' ');
    var ts = qx_matchup_teams(z); if (ts.length) { F.push(function (r) { return ts.indexOf(r[10]) >= 0; }); note('팀', ts.join(' · ')); z = z.replace(/출품\s*영업|출영|(^|[^a-z])fc(?![a-z])|에프씨|법인\s*영업|법인|플랫폼\s*매입|플랫폼|플매|코오롱\s*인증\s*중고차(?:\s*\(시너지\))?|인증\s*중고차|시너지/gi, '$1 '); }
    var car = qx_matchup_car(z); if (car) { var c0 = { k: car.k, y: 0 }; F.push(function (r) { return qx_matchup_is(r[1], c0); }); note('차종', qx_matchup_lab(c0, z)); z = qx_matchup_cut(z, c0); }
    // 남은 낱말은 출품처 이름으로 찾고, 거기에도 없으면 읽지 못한 조건이므로 답하지 않음
    z = z.replace(/더\s*뉴|올\s*뉴|차량|차종|대수|개수|갯수|몇\s*(?:대|종|개|건)|얼마나|모두|전부|전체|현재|지금|남은|남아|중에서|중에|이면서|그리고|있는|있어|있나|있을까|있습니까|알려\S*|보여\S*|말해\S*|궁금\S*|부탁\S*|한번|한\s*번|다시|정확히|대략|짧게|빨리|숫자(?:로|만)?|찾아\S*|세어\S*|뽑아\S*|정리\S*|확인\S*|혹시|매치\s*-?\s*업|match-?up|매칭\s*테이블/gi, ' ');
    var left = z.split(/[\s,.?？!·()~\-]+/).map(function (t) { return t.replace(/^(?:차|대)(?=[가-힣]{0,3}$)/, '').replace(/(?:이랑|하고|에서|으로|은|는|이|가|을|를|의|도|만|인|야|요|에)$/, ''); }).filter(function (t) { return /[가-힣A-Za-z0-9]{2,}|\d/.test(t) && !/^(?:이야|예요|에요|이에|인가|인지|입니|되나|되는|이나|정도|총|수|돼|좀)$/.test(t); });
    var miss = [];   // 게시 자료로 나눌 수 없는 조건
    if (left.length) { var hit = {}; if (!left.every(function (t) { var h = V.rows.filter(function (r) { return t.length >= 2 && !/^\d+$/.test(t) && String(r[9]).replace(/\s/g, '').toLowerCase().indexOf(t.toLowerCase()) >= 0; }); h.forEach(function (r) { hit[r[9]] = 1; }); return h.length; })) { if (!named || left.length > 2 || left.some(function (t) { return /\d/.test(t) || t.length > 8; })) return null; miss = left; }
      else F.push(function (r) { return left.every(function (t) { return String(r[9]).replace(/\s/g, '').toLowerCase().indexOf(t.toLowerCase()) >= 0; }); }); if (!miss.length) note('출품처', '출품처 ' + left.join(' ')); }
    var Bn = V.rows.filter(function (r) { return !jd || r[13] === jd; }), R = Bn.filter(function (r) { return F.every(function (f) { return f(r); }); }), ks = {}; R.forEach(function (r) { ks[r[1]] = (ks[r[1]] || 0) + 1; });
    var cell = false, who = ['차종', '팀', '출품처', '유종', '사고', '등급', '연식', '주행', '유찰', '희망가'].filter(function (k) { return lab[k]; }).map(function (k) { var L = lab[k]; return k === '희망가' ? pn + ' ' + L.join(' ') : k === '출품처' || L.length === 1 ? L.join(' · ') : L.join(' · '); });
    var jn = jd || (stkFull() ? '유찰 재고' : '가격 조정 · 회원 부족'), c = [['대수', n0(R.length) + '대', Bn.length ? p1(R.length / Bn.length * 100) : '', jn + ' ' + n0(Bn.length) + '대 중', 'nt'], ['차종 · 연식', n0(Object.keys(ks).length) + '종']];
    if (!jd) stkCnt(R).forEach(function (g) { c.push([g[0], n0(g[1]) + '대']); });
    // 분포 그리드의 같은 칸이면 비활성 회원사 · 모집 후보 상사도 함께
    var only = Object.keys(lab).every(function (k) { return k === '연식' || k === '희망가'; }), lo = used.ylo || 0, hi = used.yhi || 9999, pl = used.pl || 0, ph = used.ph || Infinity;
    if (jd === '회원 부족' && only && used['연식'] && used['희망가'] && !used.yx && !used.px && pc === 6 && !miss.length) {
      var G = qx_matchup_D('유찰 재고 분포 그리드'), rx = /(~\d{4}년식|\d{4}~\d{4}년식|\d{4}년식~) ?((?:[\d,]+대(?:비활성 회원사 [\d,]+개소 · 모집 후보 상사 [\d,]+개소 ?차종 · 연식 [\d,]+종)? ?){4})/g, g, pi = pl === 0 && ph === 500 ? 0 : pl === 500 && ph === 1000 ? 1 : pl === 1000 && ph === 2000 ? 2 : pl === 2000 && ph === Infinity ? 3 : -1;
      while (pi >= 0 && (g = rx.exec(G))) { var ya = g[1].match(/^~(\d{4})/) ? [0, +g[1].slice(1, 5)] : /~$/.test(g[1]) ? [+g[1].slice(0, 4), 9999] : [+g[1].slice(0, 4), +g[1].slice(5, 9)]; if (ya[0] !== lo || ya[1] !== hi) continue;
        var ce = g[2].match(/[\d,]+대(?:비활성 회원사 [\d,]+개소 · 모집 후보 상사 [\d,]+개소 ?차종 · 연식 [\d,]+종)?/g)[pi], cm = ce && ce.match(/([\d,]+)대비활성 회원사 ([\d,]+)개소 · 모집 후보 상사 ([\d,]+)개소 ?차종 · 연식 ([\d,]+)종/); if (cm && qx_matchup_n(cm[1]) === R.length && (cell = true)) c.push(['비활성 회원사', cm[2] + '개소', '', '같은 차를 낙찰했던 연락 대상', 'nt'], ['모집 후보 상사', cm[3] + '개소', '', '같은 차를 보유한 상사', 'nt']); break; }
    }
    return (miss.length ? '<p><b>"' + esc(miss.join(' · ')) + '" 조건은 게시 자료로 나눌 수 없어 빼고 센 값입니다.</b></p>' : '') + kp(who.join(' · ') + ' · ' + (jn === '유찰 재고' ? '' : jn + ' ') + '유찰 차량 ' + n0(R.length) + '대', c, (used['희망가'] ? '금액은 ' + pn + ' · ' : '') + '출품취소 · 반출 차량 포함' + (jd || stkFull() ? '' : ' · ' + stkMiss()) + (J && J.last ? ' · ' + J.last + ' 경매 기준' : '')) + src('MATCH-UP 프로젝트 ' + (cell ? '유찰 매칭 현황' : '유찰 매칭 현황') + (J && J.last ? ' · ' + J.last + ' 경매 기준' : ''));
  }

  /* 공매 · 경매 낙찰 회원사 비교 · 비활성 회원 다시 낙찰 */
  function qx_matchup_mem(x) {
    var m, only = x.match(/(경매|공매)(?:에서|로|에)?\s*만\s*(?:산|사(?:는|간|고|들)|샀|구매|낙찰|받|거래|참여|이용)/), both = /공매/.test(x) && /경매/.test(x) && /둘\s*다|양쪽|모두|동시에|같이|(?:경매|공매)\s*(?:랑|와|하고|도)?\s*다\s*(?:산|사|샀|낙찰|구매|이용|참여)/.test(x) && /회원|개소|곳|업체|군데/.test(x), same = /같은\s*사양/.test(x) && /공매|경매/.test(x);
    if ((only && /회원|개소|곳|업체|군데/.test(x)) || (both && !/전환|재출품|출품처/.test(x)) || (same && !/차종|연식|\d{4}/.test(x))) {
      var D = qx_matchup_D('공매 · 경매 같은 사양 비교'), a = D.match(/경매만 낙찰 회원사 ?([\d,]+)개소/), b = D.match(/둘 다 ?([\d,]+)개소/), c = D.match(/공매만 낙찰 회원사 ?([\d,]+)개소/), p = D.match(/공매 1~(\d+)회차/), dt = D.match(/경매 (\d+\/\d+~\d+\/\d+)/); if (!a || !b || !c) return null;
      var A = ['경매만 낙찰', a[1] + '개소'], B = ['공매 · 경매 둘 다 낙찰', b[1] + '개소'], C = ['공매만 낙찰', c[1] + '개소'], o = both ? [B, A, C] : only && only[1] === '공매' ? [C, A, B] : [A, B, C];
      var hd = both ? '공매와 경매 둘 다 낙찰한 회원사 ' + b[1] + '개소' : only ? only[1] + '에서만 낙찰한 회원사 ' + (only[1] === '공매' ? c : a)[1] + '개소' : '공매에 나온 차와 같은 사양 비교', cap = '공매에 나온 차와 6가지 사양이 같은 차 기준' + (p ? ' · 공매 1~' + p[1] + '회차' : '') + (dt ? ' · 경매 ' + dt[1] : '');
      if (same && !only && !both) { var e = D.match(/공매 낙찰률 ?([\d.]+)%/), f = D.match(/공매 출품 ?([\d,]+)건/), g = D.match(/같은 사양 경매 낙찰 ?([\d,]+)대/); o = [].concat(f ? [['공매 출품', f[1] + '건', e ? '낙찰률 ' + e[1] + '%' : '', '', 'nt']] : [], g ? [['같은 사양 경매 낙찰', g[1] + '대']] : [], o); if (e && g) hd += ' · 공매 낙찰률 ' + e[1] + '%, 경매 낙찰 ' + g[1] + '대'; }
      return kp(hd, o, cap) + src('MATCH-UP 프로젝트 공매 · 경매 같은 사양 비교');
    }
    var back = /돌아(?:온|왔|오)|다시\s*(?:낙찰|샀|산|사기|구매|참여|거래|온|왔)|재낙찰|재\s*구매|복귀/.test(x);
    if (/탈퇴/.test(x) && back && /회원/.test(x)) return tk('<b>탈퇴한 회원이 다시 돌아온 수는 게시 자료에 없습니다.</b> 탈퇴 회원 수는 주간보고 회원 현황에, 비활성 회원사(참여 · 낙찰 기록은 있으나 최근 3개월 안에 없는 회원사)가 다시 낙찰한 수는 MATCH-UP 프로젝트 오더 성과에 있습니다.');
    if ((/비활성|기존\s*회원|쉬던\s*회원/.test(x) || (/회원/.test(x) && /돌아(?:온|왔)/.test(x))) && back && !/연락할|기준|방법|하려면|뜻|이행률|차종|차량\s*목록|신규|수출|내수/.test(x) && !countriesHit(x).length) {
      var T = KB.tables['매칭테이블 회원운영 이행률']; if (!T || !T.rows.length) return null;
      var R = T.rows, r = null, set = null, lbl = '', Y = lastDate().slice(0, 4), md1 = x.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/), mm = !md1 && x.match(/(\d{1,2})\s*월/), mo = mm ? +mm[1] : /이번\s*달|이달|당월/.test(x) ? +lastDate().slice(5, 7) : /지난\s*달|저번\s*달|전월/.test(x) ? (+lastDate().slice(5, 7) + 10) % 12 + 1 : 0;
      if (/올해|작년|분기|상반기|하반기/.test(x)) return null;
      if (md1 || !(mo || /최근\s*\d+\s*개?|\d+\s*개\s*회차|회차별|추이|매주/.test(x))) { var d = qx_matchup_round(x, { rows: R, last: R[R.length - 1][0], base: (qx_matchup_T('내린 폭별 결과') || {}).base }); r = R.filter(function (w) { return w[0] === d; })[0]; if (!r) return null; }
      else if (mo) { set = R.filter(function (w) { return +w[0].split('/')[0] === mo; }); if (!set.length || set.length !== rounds().filter(function (w) { return String(w[0]).slice(0, 4) === Y && +String(w[0]).slice(5, 7) === mo; }).length) return null; lbl = mo + '월 ' + set.length + '개 회차'; }
      else { var nn = x.match(/(\d+)\s*개?\s*회차/), k = nn ? +nn[1] : R.length; if (k > R.length || k < 2) return null; set = R.slice(-k); lbl = '최근 ' + k + '개 회차'; }
      if (set) { var tt = set.reduce(function (a, w) { return [a[0] + w[2], a[1] + w[1], a[2] + w[3]]; }, [0, 0, 0]);
        return '<p><b>' + lbl + '에 비활성 회원사 ' + n0(tt[0]) + '개소 다시 낙찰</b>(회차별 개소를 더한 값, 낙찰 ' + n0(tt[2]) + '대)</p>' + table(['회차', '다시 낙찰(개소)', '연락 대상(개소)', '낙찰(대)'], set.slice().reverse().map(function (w) { return [w[0], w[2], w[1], w[3]]; })) + '<p class="cbm">비활성 회원사 = 참여 · 낙찰 기록은 있으나 최근 3개월 안에 없는 회원사</p>' + src('MATCH-UP 프로젝트 오더 성과 · 회원운영(' + set[0][0] + '~' + set[set.length - 1][0] + ' 결과)'); }
      var v = R[R.indexOf(r) - 1], S = src('MATCH-UP 프로젝트 오더 성과 · 회원운영(' + r[0] + ' 결과)');
      return kp(r[0] + ' 회차 비활성 회원사 ' + n0(r[2]) + '개소 다시 낙찰', [['다시 낙찰', n0(r[2]) + '개소', r[1] ? p1(r[2] / r[1] * 100) : '', '연락 대상 ' + n0(r[1]) + '개소 중', 'nt'], ['낙찰 대수', n0(r[3]) + '대']].concat(v ? [['직전 ' + v[0] + ' 회차', n0(v[2]) + '개소', v[1] ? p1(v[2] / v[1] * 100) : '', '연락 대상 ' + n0(v[1]) + '개소 중 · ' + n0(v[3]) + '대', 'nt']] : []), '비활성 회원사 = 참여 · 낙찰 기록은 있으나 최근 3개월 안에 없는 회원사') + S;
    }
    return null;
  }

  /* 팀별 할 일: 경매운영팀 · 회원운영팀 · 영업팀 전체 · 15% 초과 차량 팀별 */
  function qx_matchup_todo(x) {
    if (/공매|KAI|라이브/i.test(x)) return null;
    var F = qx_matchup_D('첫 화면'), m, ts = qx_matchup_teams(x), T = qx_matchup_T('15% 초과 팀별'), S = src('MATCH-UP 프로젝트 팀 관제'), od = (F.match(/팀별 할 일 · (\d+\/\d+) 오더/) || [])[1], cap = od ? od + ' 오더' : '';
    if (T && (new RegExp('(?:^|\\D)' + Math.round(T.cap) + '\\s*(?:%|퍼센트|프로)').test(x) || /재협의\s*검토|반출\s*검토|기준\s*낙찰가\s*확인/.test(x)) && (ts.length || /팀별|각\s*팀|팀마다|어느\s*팀|팀\s*순위/.test(x)) && !/내린|내림|낮은|낮게|회원/.test(x)) {
      var L = T.rows.filter(function (r) { return r[0] !== '전체'; }).sort(function (a, b) { return b[5] - a[5]; }), A = T.rows.filter(function (r) { return r[0] === '전체'; })[0], S2 = src('MATCH-UP 프로젝트 15% 초과 차량 추적 · ' + T.last + ' 경매 기준'), cl = ['재협의 검토', '반출 검토', '기준 낙찰가 확인', '희망가 입력값 확인']; if (!A) return null;
      if (ts.length === 1) { var r1 = L.filter(function (r) { return r[0] === ts[0]; })[0]; if (!r1) return null; var k1 = cl.map(function (n, i) { return new RegExp(n.replace(/ /g, '\\s*')).test(x) ? i : -1; }).filter(function (i) { return i >= 0; });
        if (k1.length === 1) { var ki = k1[0]; return kp(r1[0] + ' · ' + cl[ki] + ' ' + n0(r1[ki + 1]) + '대(전체 ' + n0(A[ki + 1]) + '대 중)', [[cl[ki], n0(r1[ki + 1]) + '대', A[ki + 1] ? p1(r1[ki + 1] / A[ki + 1] * 100) : '', '전체 ' + cl[ki] + ' ' + n0(A[ki + 1]) + '대 중', 'nt'], [T.cap + '% 초과 차량 합계', n0(r1[5]) + '대', '', r1[0] + ' 전체 구분', 'nt']].concat(cl.map(function (n, i) { return i === ki ? null : [n, n0(r1[i + 1]) + '대']; }).filter(Boolean)), T.last + ' 경매 기준') + S2; }
        return kp(r1[0] + ' · 기준 낙찰가보다 ' + T.cap + '% 넘게 높은 차량 ' + n0(r1[5]) + '대', [['합계', n0(r1[5]) + '대', p1(r1[5] / A[5] * 100), '전체 ' + n0(A[5]) + '대 중', 'nt']].concat(cl.map(function (n, i) { return [n, n0(r1[i + 1]) + '대']; })), T.last + ' 경매 기준') + S2; }
      var k = cl.map(function (n, i) { return new RegExp(n.replace(/ /g, '\\s*')).test(x) ? i : -1; }).filter(function (i) { return i >= 0; });
      if (k.length === 1) L.sort(function (a, b) { return b[k[0] + 1] - a[k[0] + 1]; });
      return '<p><b>' + (k.length === 1 ? cl[k[0]] + ' 차량 ' + n0(A[k[0] + 1]) + '대' : '기준 낙찰가보다 ' + T.cap + '% 넘게 높은 차량 ' + n0(A[5]) + '대') + ' · ' + esc(L[0][0]) + ' ' + n0(L[0][k.length === 1 ? k[0] + 1 : 5]) + '대로 가장 많음</b> · ' + esc(T.last) + ' 경매 기준</p>' + table(k.length === 1 ? ['팀', cl[k[0]] + '(대)', T.cap + '% 초과 합계(대)'] : ['팀', '합계(대)', '재협의 검토(대)', '반출 검토(대)', '기준 낙찰가 확인(대)', '희망가 입력값 확인(대)'], L.map(function (r) { return k.length === 1 ? [r[0], r[k[0] + 1], r[5]] : [r[0], r[5], r[1], r[2], r[3], r[4]]; })) + S2;
    }
    if (/(?:판정|유찰|가이드\s*어려움|가격\s*조정|회원\s*부족|상태\s*확인|희망가\s*15\s*%?\s*(?:초과|넘)|비교할\s*(?:낙찰\s*)?차\S*\s*없|같은\s*트림\s*낙찰\S*\s*없)/.test(x) && /(?:어느|어떤|무슨)\s*(?:팀|부서|사업부)(?:이|에서|가)?\s*(?:봐|보나|보는|맡|담당|처리|확인|해)|누가\s*(?:봐|보나|보는|맡|담당|처리|확인|해)|담당\s*(?:팀|부서)|담당(?:이|은|자)?\s*(?:누구|어디)|맡은\s*(?:팀|부서)/.test(x) && !/몇|많|적|순위|제일|가장/.test(x)) {
      var wh = [['희망가 15% 초과', /가이드|희망가\s*15\s*%?\s*(?:초과|넘)/, '경매영업사업부', '15% 넘게 높은 차량은 재협의 · 반출 검토, 기준 낙찰가 · 희망가 입력값 확인으로 나눠 봅니다.'], ['같은 트림 낙찰 없음', /(?:비교할\s*(?:낙찰\s*)?차|같은\s*트림\s*낙찰)\S*\s*없/, '경매영업사업부', '출품 팀이 시세를 확인한 뒤 희망가를 협의합니다.'], ['최근 낙찰 뒤 유찰', /최근\s*낙찰\s*뒤\s*유찰/, '경매영업사업부', '지난 낙찰가와 견줘 출품처와 희망가를 협의합니다. 12/30 오더부터는 다른 유찰 차와 같은 기준으로 판정합니다.'], ['회원 부족', /회원\s*부족/, '회원운영팀', '부재자 입찰 회원 안내, 비활성 회원사 연락, 신규 회원 모집으로 나눠 진행합니다.'], ['차량 상태 확인', /상태\s*확인/, '경매운영팀', '희망가가 낮은데 유찰된 까닭(사고 · 상태)을 확인합니다. 12/30 오더부터는 확인 기준이 정해진 뒤 배정합니다.'], ['가격 조정', /가격\s*조정/, '경매영업사업부', '차량을 맡은 영업팀이 출품처에 희망가 조정을 요청합니다.']].filter(function (r) { return r[1].test(x); })[0];
      if (wh) return kp(wh[0] + ' 담당은 ' + wh[2] + '입니다', [['담당', wh[2], '', wh[0] + ' 판정 차량', 'nt']], wh[3]) + S; }
    var todo = /할\s*일|뭐\s*(?:를\s*)?(?:해야|하면|부터|해\s*돼|해\?|하지)|무엇을\s*(?:해야|하면)|해야\s*(?:돼|하|할|되)|맡은\s*(?:일|것)|해야\s*해/.test(x) && !/실적|낙찰|매출|목표|공부|배워/.test(x);
    if (!todo) return null;
    if (/경매\s*운영|운영\s*사업부/.test(x)) {
      m = F.match(/경매운영팀 ([\d,]+)대 차량 상태 확인 (?:기준 정한 뒤 배정 )?(?:출품취소 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대 )?[^›]{0,120}?([\d,]+)대 희망가 \d+% 초과\s*희망가 입력값 확인 (?:([\d,]+)대)?(?: · )?(?:완료 [\d,]+대)? ›\s*재협의 검토 ([\d,]+)대 · 반출 검토 ([\d,]+)대 · 기준 낙찰가 확인 ([\d,]+)대/); if (!m) return null;
      var h = kp('경매운영팀 할 일 · 차량 상태 확인 ' + m[1] + '대', [['차량 상태 확인', m[1] + '대', '', m[3] ? '출품취소 · 반출 ' + m[2] + '대를 빼면 남은 ' + m[3] + '대' : '', 'nt']].concat(/차량 상태 확인 기준 정한 뒤 배정/.test(F) ? [['배정', '아직 하지 않음', '', '확인 기준이 정해지면 배정', 'nt']] : []), cap + ' · 희망가 15% 초과 ' + m[4] + '대(재협의 검토 ' + m[6] + '대 · 반출 검토 ' + m[7] + '대 · 기준 낙찰가 확인 ' + m[8] + '대 · 희망가 입력값 확인 ' + m[5] + '대 포함)는 경매영업사업부가 봅니다.') + S;
      if (/사업부/.test(x)) { var mb = ansTodo('회원운영팀 할 일'); if (mb) h += mb; }
      return h;
    }
    if (/회원\s*운영/.test(x) && !/회원운영\S*.{0,8}(?:할\s*일|해야|맡은)/.test(x)) return ansTodo('회원운영팀 할 일');
    if (!ts.length && /(?:^|[^가-힣])(?:경매\s*)?영업\s*(?:팀|사업부)/.test(x)) {
      m = F.match(/경매영업사업부 ([\d,]+)대 희망가 조정 요청 (?:남은 대상 ([\d,]+)대 )?1대 평균 ([\d,]+만원)\(([\d.]+%)\) 인하/); var kd = F.match(/([\d,]+)종 공급 부족 차량 확보/), ov = qx_matchup_D('요약').match(/희망가 재협의, 반출 검토, 시세 확인 ([\d,]+)대/), seg = m ? F.slice(F.indexOf(m[0])) : ''; if (!m) return null;
      var c = [['희망가 조정 요청', m[1] + '대', '', (m[2] ? '남은 대상 ' + m[2] + '대 · ' : '') + '1대 평균 ' + m[3] + '(' + m[4] + ') 인하', 'nt']].concat(kd ? [['공급 부족 차량 확보', kd[1] + '종']] : []).concat(ov ? [['15% 초과 차량 검토', ov[1] + '대', '', '재협의 · 반출 · 기준 낙찰가', 'nt']] : []);
      ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'].forEach(function (n) { var g = seg.match(new RegExp(' ' + n.replace(/[()]/g, '\\$&') + ' ([\\d,]+)대')); if (g) c.push([n, g[1] + '대', '', '희망가 조정 요청', 'nt']); });
      return kp('경매영업사업부 5개 팀 할 일 · 희망가 조정 요청 ' + m[1] + '대', c, cap) + S;
    }
    return null;
  }

  /* 2026-12-28 13:41 점검: 유찰 재고 대책을 다르게 물은 말. 아는 낱말(QXW)과 팀 이름만으로 된 질문에만 답하고, 차종 · 유종 · 출품처 · 횟수 · 달처럼 다른 조건이 남으면 그 조건으로 답하는 기존 답에 넘김.
     차량별 할 일(표 '유찰 차량 할 일', 게시 화면에서 뽑음)을 팀 · 판정으로 나눠 셈 */
  var QXF = /시간\s*(?:되실|될|날|나실|나면|되면)\s*때?(?:에)?|잠시|결재\S*|올릴\S*|넣을\S*|적을\S*|때|출장\S*|중이라|어려운데|휴가\S*|가기|한눈에|kaa\s*bot|카봇|봇[아야]?(?=\s|$)|대표님|실장님|팀장님|(?:월|화|수|목|금|토|일)요일|주말|새벽\S*|아침\S*|오전\S*|오후\S*|저녁\S*|점심\S*|출근\S*|퇴근\S*|외근\S*|회의\S*|미팅\S*|팀장|보고\S*|부탁\S*|보내\S*|메신저\S*|슬랙\S*|단톡\S*|올릴게\S*|쓸게\S*|볼게\S*|바로|쉽게|짧게|간단\S*|한\s*줄\S*|한\s*번\s*더|표로|찾아\S*|체크\S*|짚어\S*|싶\S*|혹시|다시|빨리|급하게|급한데|정확히|저기|잠깐|하나만|물어볼\S*|답(?=\s|$)|설명\S*|알고|알려\S*|봐줘|줄\s*수|(?:수\s*)?있(?:어|나|니|지|을까)\S*|(?:^|\s)(?:해\s*)?(?:줘|주세요)|^\s*아(?=\s)|확인\S*|갑자기|생각나서|준비하\S*|자기(?=\s*전)|전에|끝나\S*|나가기|하면서|보는데|있는데|음(?=\s)/ig;   // 질문 앞뒤에 붙는 말(내용과 무관)
  var QXW = [/매칭\s*테이블|매치\s*-?\s*업|match\s*-?\s*up|프로젝트/ig, /출품\s*영업|출영|에프씨|법인\s*영업|법인|플랫폼\s*매입|플랫폼|플매|코오롱\s*인증\s*중고차(?:\s*\(시너지\))?|시너지|인증\s*중고차/g, /(^|[^a-z])fc(?![a-z])/ig, /회원\s*부족|가격\s*조정|희망가\s*조정|(?:차량\s*)?상태\s*확인|희망가\s*협[의이]|같은\s*트림\s*낙찰(?:이|차)?\s*없\S*|비교할\s*(?:낙찰\s*)?차(?:가|량이|량)?\s*없\S*|최근\s*낙찰\s*(?:뒤|후)(?:에)?/g, /(?:기준\s*낙찰가\s*(?:보다|대비)\s*)?(?:희망가(?:가)?\s*)?15\s*(?:%|프로|퍼센트)?\s*(?:초과|넘게\s*높은|넘는|넘은|넘게|넘)/g,
    /팀\s*별(?:로)?|팀마다|각\s*팀|할\s*일|안\s*해도|어떻게|무엇|뭐|뭘|처리|방법|대책|조치|대응|줄이\S*|낮추\S*|해야|하면|되면|되나|하지|할지|할까|돼|몇|대수|얼마나?|전체|모두|모든|남은|남았\S*|남아\S*|대상|목록|리스트|현황|이번|현재|지금|오늘|회차|오더|주에?(?=\s|$)|업는|없는|없음|있는|필요\S*|알려\S*|보여\S*|정리\S*|말해\S*|궁금\S*|유찰|재고|차량|차들/g, /예요|에요|인가요|인지|이야|합니까|하나요|그럼|그러면|그리고|근데|일단|좀|요청/g, /중에서|중에|에서|으로|한테|에게|누가|담당|(?:어느|어떤|무슨)\s*(?:팀|부서)|맡\S*|어디\S*|봐|보는|확인\S*/g, /[차팀대총다것거게된되될는은이가을를의에도로중만야임지죠요해할하한나안나니까뭔면\s?？.!~,·%]/g];
  // 앞에 붙은 형편 말('일요일인데 · 연말 정산하다가 · 참고로')과 뒤에 붙은 부탁 말('숫자만 · 정확한 숫자로 · 보고 라인에 공유할게')을 뗌. 팀 · 판정 이름 앞이 이어 주는 말로 끝나고 숫자가 없을 때만(2026-12-28 21:41 점검)
  function qx_matchup_cutTalk(x) {
    var m = String(x).match(/^(.*?)((?:출품\s*영업|출영|fc(?![a-z])|에프씨|법인|플랫폼|플매|코오롱\s*인증|시너지|인증\s*중고차|회원\s*부족|가격\s*조정|희망가|차량\s*상태|상태\s*확인|같은\s*트림|유찰|재고).*)$/i); if (!m) return x;
    var h = m[1], r = m[2]; if (h && (/\d/.test(h) || !/(?:인데|는데|하지만|앞두고|다가|면서|전에|나서|와서|끝나고|기준으로|짧게|이라|라서|참고로|때|전인데|봇아?|bot|음|저기|혹시|근데|그럼|다시|빨리|급하게|정확히|하나만|한\s*번\s*더|보고용으로|부탁인데|^\s*아)\s*$/i.test(h) || /공매|kai|라이브|수출|낙찰|출품\s*(?:대수|률)/i.test(h))) r = h + r;
    return r.replace(/(\S)\s*(?:정확한\s*)?숫자(?:만|로)\s*(?:\S+\s*(?:줘|주세요|줄래))?\s*[?？.!~]*$/, '$1').replace(/(\S)\s*(?:(?:보고\s*라인|메신저|메일|단톡|엑셀|장표|인수인계|발표\s*자료)(?:에|로)\s*\S+게(?:요)?|(?:종무식|경매|회의|퇴근|출근)\s*(?:끝나고|전에|때|하면|해서)\s*(?:다시\s*)?\S*게(?:요)?|(?:1월|새해|연초)\s*(?:초)?(?:에)?\s*(?:다시\s*)?볼게(?:요)?|주말이라\s*짧게|메모해\s*둘게(?:요)?|(?:보고서|표|자료)에\s*(?:붙일|넣을|쓸)게(?:요)?|답\s*(?:부탁\S*|주세요|줘))\s*[?？.!~]*$/, '$1');
  }
  function qx_matchup_plan(x) {
    var T = qx_matchup_T('유찰 차량 할 일'), J = KB.tables['유찰 재고 판정별']; x = qx_matchup_cutTalk(String(x || '')).replace(/어떻게\s*(?:하면\s*)?(?:좀\s*)?(?:팔아야|팔면|팔지|팔까|팔아)\S*(?:\s*(?:돼|되|될까|하나|하지|해)\S*)?/, '대책'); if (!T || !T.jobs || !J || x.length > 60) return null;
    if (/안내할\s*(?:회원|업체)/.test(x)) return /비활성|신규|휴면|탈퇴|공급|공매|kai|라이브|언제|기한|마감|연락|전화|번호|메일|주소|엑셀|파일|내려받|다운|출력|인쇄/i.test(x) ? null : ansBuy(x);
    if (/공매|온비드|캠코|kai|라이브|후상담|경매장|지난|직전|저번|작년|재작년|내년|수수료|무슨\s*뜻|의미|이행률|며칠|언제|기한|마감|\d\s*(?:\/|월)/i.test(x) || (/유찰\s*[률율]/.test(x) && !/낮추|줄이/.test(x)) || /누가|담당|(?:어느|어떤|무슨)\s*(?:팀|부서)/.test(x) && !/최근\s*낙찰\s*(?:뒤|후)|희망가\s*협[의이]/.test(x)) return null;
    if (/(?:얼마|몇\s*(?:만|대|프로|%|퍼센트)).{0,8}(?:낮추|내리|줄이|줄여)|(?:처리|완료|조치|확인)(?:된|한|했|됐)|끝난|끝낸|완료|요청.{0,6}(?:어떻게|방법)|어떻게\s*(?:돼|되|됐|봐|보)|확인\s*(?:하는\s*)?방법/.test(x)) return null;
    var who = /누가|담당|(?:어느|어떤|무슨)\s*(?:팀|부서)|맡/.test(x), y = x.replace(/유찰\s*[률율](?:을|를)?/g, '');
    // 차종 · 제조사 · 유종 · 출품처 조건: 표 '현재 유찰 재고 차량'과 출품번호로 이어 거름
    var V = KB.tables['현재 유찰 재고 차량'], NV = {}, cf = null, cl = '', xt = y.replace(QXW[1], ' ').replace(QXW[2], '$1'), vn = '', sf = stkSel(xt), fu = sf ? [] : FUEL.concat([[/수소\s*(?:전기)?\s*차?/, '수소']]).filter(function (f) { return f[0].test(xt); }), xc = fu.reduce(function (z, f) { return z.replace(new RegExp(f[0].source, 'gi'), ' '); }, xt), cr = sf ? null : qx_matchup_car(xc), mk = '', vl = '', sp0 = function (t) { return String(t).replace(/\s/g, '').toLowerCase(); };
    if (V) { var X0 = sp0(xt), X1 = qx_matchup_nz(xt), v2 = '';
      V.rows.forEach(function (r) { NV[r[0]] = r; var v = String(r[9] || ''), m = String(r[14] || ''), b = m.replace(/\(.*$/, ''); if (qx_matchup_nz(v).length >= 2) { if (X0.indexOf(sp0(v)) >= 0 && v.length > vn.length) vn = v; if (X1.indexOf(qx_matchup_nz(v)) >= 0 && (!v2 || qx_matchup_nz(v).length > qx_matchup_nz(v2).length || (qx_matchup_nz(v) === qx_matchup_nz(v2) && v.length < v2.length))) v2 = v; }
        if (b.length >= 2 && b !== 'nan' && X1.indexOf(sp0(b)) >= 0 && m.length > mk.length) mk = m;
        if (/법인/.test(v) && sp0(y).indexOf(sp0(v)) >= 0 && v.length > vl.length) vl = v; }); vn = vl || vn || v2; if (vl) { sf = null; fu = []; } }

    if (sf) { cl = sf.t; cf = function (r) { return NV[r[0]] && sf.f(NV[r[0]]); }; y = mkCut(y, mkHit(y)).replace(/kg|모빌리티/ig, ' '); FUEL.forEach(function (f) { y = y.replace(new RegExp(f[0].source, 'gi'), ' '); }); }
    else if (mk && !vn && (!cr || qx_matchup_nz(mk.replace(/\(.*$/, '')) === cr.k[0])) { cl = mk; cf = function (r) { return NV[r[0]] && NV[r[0]][14] === mk; }; cr = null; y = y.replace(new RegExp(mk.replace(/\(.*$/, '').split('').join('\\s*'), 'i'), ' '); }
    else if (vn) { cl = vn; cr = null; cf = function (r) { return NV[r[0]] && NV[r[0]][9] === vn; }; y = y.split(vn).join(' ').replace(new RegExp(qx_matchup_nz(vn).split('').map(function (h) { return h.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('[\\s\\-]*'), 'i'), ' ').replace(/출품처|\(주\)|㈜/g, ' '); }
    else if (cr) { cl = qx_matchup_lab(cr, x) + fu.map(function (f) { return ' ' + f[1]; }).join(''); cf = function (r) { return qx_matchup_is(r[1], cr) && (!fu.length || (NV[r[0]] && fu.some(function (f) { return f[1] === NV[r[0]][11]; }))); }; fu.forEach(function (f) { y = y.replace(new RegExp(f[0].source, 'gi'), ' '); }); y = qx_matchup_cut(y, cr).replace(/(?:20)?\d\d\s*년\s*식?/g, ' '); }
    else if (fu.length) { cl = fu.map(function (f) { return f[1]; }).join(' · '); cf = function (r) { return NV[r[0]] && fu.some(function (f) { return f[1] === NV[r[0]][11]; }); }; fu.forEach(function (f) { y = y.replace(new RegExp(f[0].source, 'gi'), ' '); }); }
    if (cf) y = y.replace(/\([^)]*\)/g, ' ');
    y = y.replace(QXW[3], ' ').replace(QXF, ' ');
    QXW.forEach(function (r) { y = y.replace(r, r.source.indexOf('(^|') === 0 ? '$1' : ' '); }); if (y.trim()) return null;
    var ts = qx_matchup_teams(vl ? x.split(vl).join(' ') : x), byT = /팀\s*별|팀마다|각\s*팀/.test(x), jb = T.jobs, S = src('MATCH-UP 프로젝트 유찰 재고 대책'), TM = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'];
    var A = T.rows.filter(function (r) { return (!ts.length || ts.indexOf(r[2]) >= 0) && (!cf || cf(r)); }).map(function (r) { var j = jb[r[3]]; return { no: r[0], nm: r[1], t: r[2], v: j[0], k: j[1], w: j[2], e: j[3] }; }), tn = ts.concat(cl ? [cl] : []).join(' · '); tn = tn ? tn + ' ' : ''; var nn = function (f) { return A.filter(f).length; }, bT = function (f) { return (ts.length ? ts : TM).map(function (t) { return [t, nn(function (a) { return a.t === t && f(a); })]; }); }, cap0 = T.last + ' 경매 기준';
    if (cf && !A.length) return null;
    if (/최근\s*낙찰\s*(?:뒤|후)/.test(x)) { if (cf && !cr) return null; var ex = function (a) { return a.v === '최근 낙찰 뒤 유찰'; }, L = A.filter(ex), dn = L.filter(function (a) { return !a.e; }); if (!/유찰/.test(x)) return null;
      return kp((who ? '최근 낙찰 뒤 유찰 담당은 출품 팀입니다 · ' : tn + '최근 낙찰 뒤 유찰 ') + n0(L.length) + '대', [[tn ? tn.trim() : '대수', n0(L.length) + '대', '', '유찰 재고 전체 ' + n0(T.rows.length) + '대 중 · 판정 대상에서는 제외', 'nt']].concat(dn.length ? [['할 일', n0(dn.length) + '대', '', dn[0].k + ' · ' + dn[0].w, 'nt']] : []), '최근 낙찰된 차가 다시 출품돼 ' + T.last + ' 경매에서 유찰된 차량') + (L.length ? table(['출품번호', '차종 · 연식', '출품 팀', '할 일'], L.map(function (a) { return [a.no, a.nm, a.t, a.k + (a.e ? '(할 일 없음)' : '')]; })) : '') + S; }
    if (/할\s*일(?:이|은)?\s*(?:없는|업는|없음)|할\s*일(?:을|은)?\s*안\s*해도/.test(x)) { if (/팀/.test(x) && !ts.length && !byT) return null; var Z = A.filter(function (a) { return a.e; }), G = {}; if (!/유찰|재고/.test(x)) return null;
      Z.forEach(function (a) { var k = a.k; G[k] = (G[k] || 0) + 1; });
      return '<p><b>' + esc(tn) + '할 일 없는 유찰 차량 ' + n0(Z.length) + ' / ' + n0(A.length) + '대</b> · ' + cap0 + '</p>' + table(['사유', '차량(대)'], Object.keys(G).sort(function (a, b) { return G[b] - G[a]; }).map(function (k) { return [k, G[k]]; })) + (byT ? table(['출품 팀', '할 일 없는 차량(대)'], bT(function (a) { return a.e; })) : '') + S; }
    var isN = function (a) { return a.v === '희망가 15% 초과' || a.v === '같은 트림 낙찰 없음'; }, act = /처리|방법|대책|조치|대응|어떻게|할\s*일|(?:뭐|뭘|무엇)\S*\s*(?:를\s*)?(?:해|하)|줄이|낮추/.test(x);
    if (/희망가\s*협[의이]/.test(x) && !/어떻게|방법/.test(x)) { var nA = nn(isN), nD = nn(function (a) { return isN(a) && !a.e; });
      return kp((who ? '희망가 협의 담당은 경매영업사업부입니다 · ' : tn + '희망가 협의 대상 ') + n0(nA) + '대', [['희망가 15% 초과', n0(nn(function (a) { return a.v === '희망가 15% 초과'; })) + '대'], ['같은 트림 낙찰 없음', n0(nn(function (a) { return a.v === '같은 트림 낙찰 없음'; })) + '대'], ['남은 협의 대상', n0(nD) + '대', '', nA > nD ? '출품취소 · 반출 · 희망가 내림 ' + n0(nA - nD) + '대 제외' : '', 'nt']], '경매영업사업부 담당 · ' + cap0) + (byT ? table(['출품 팀', '희망가 협의 대상(대)'], bT(isN)) : '') + S; }
    var F0 = qx_matchup_D('현재 유찰 재고'), rq = F0.match(/요청 대상 ?([\d,]+)대/), dd = F0.match(/요청 희망가까지 내림 ([\d,]+)대 · 출품취소 ([\d,]+)대 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대/);
    if (/희망가\s*조정|가격\s*조정/.test(x) && /남은|남았|남아/.test(x) && !act) { if (cf) { var pA = A.filter(function (a) { return a.v === '가격 조정'; }), pl = pA.filter(function (a) { return a.k === '희망가 조정 요청'; }); return pA.length ? kp(tn + '희망가 조정 남은 대상 ' + n0(pl.length) + '대', [['남은 대상', n0(pl.length) + '대', '', '가격 조정 ' + n0(pA.length) + '대 중 · 요청 희망가까지 내리지 않은 차량', 'nt']], cap0) + table(['출품번호', '차종 · 연식', '출품 팀', '진행'], pA.slice(0, 12).map(function (a) { return [a.no, a.nm, a.t, a.k === '희망가 조정 요청' ? '남은 대상' : a.k]; })) + S : null; }
      if (ts.length || byT || !rq || !dd) return null;
      return kp('희망가 조정 남은 대상 ' + dd[4] + ' / ' + rq[1] + '대', [['남은 대상', dd[4] + '대', '', '요청 희망가까지 내리지 않은 차량', 'nt'], ['요청 희망가까지 내림', dd[1] + '대'], ['출품취소', dd[2] + '대'], ['반출', dd[3] + '대']], '요청 회신 ' + qx_matchup_due({ due: '' }) + '까지') + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
    if (!act || !/유찰|재고|회원\s*부족|가격\s*조정|희망가|상태\s*확인|15\s*(?:%|프로|퍼센트)?\s*(?:초과|넘)|비교할|같은\s*트림/.test(x)) return null;
    var jd = /회원\s*부족/.test(x) ? ['회원 부족'] : /가격\s*조정|희망가\s*조정/.test(x) ? ['가격 조정'] : /상태\s*확인/.test(x) ? ['차량 상태 확인'] : /희망가\s*협[의이]/.test(x) ? ['희망가 15% 초과', '같은 트림 낙찰 없음'] : /15\s*(?:%|프로|퍼센트)?\s*(?:초과|넘)/.test(x) ? ['희망가 15% 초과'] : /비교할|같은\s*트림/.test(x) ? ['같은 트림 낙찰 없음'] : null;
    if (!jd && !/유찰|재고/.test(x)) return null; if (jd) A = A.filter(function (a) { return jd.indexOf(a.v) >= 0; });
    var M = {}, K = []; A.forEach(function (a) { var k = a.e ? '1|' + a.k : '0|' + a.v + '|' + a.k, z = M[k]; if (!z) { z = M[k] = { e: a.e, v: a.e ? '할 일 없음' : a.v, k: a.k, n: 0, t: {} }; K.push(z); } z.n++; if (a.w) z.t[a.w] = (z.t[a.w] || 0) + 1; });
    var O = J.rows.map(function (r) { return r[0]; }).concat(['최근 낙찰 뒤 유찰', '할 일 없음']), tot = A.length, todo = nn(function (a) { return !a.e; }), due = (qx_matchup_D('유찰 재고 대책').match(/기한 (\d+\/\d+\S* (?:\d+시|경매 전))/) || [])[1] || '';
    K.sort(function (a, b) { return a.e - b.e || O.indexOf(a.v) - O.indexOf(b.v) || b.n - a.n; });
    return '<p><b>' + esc(tn) + '유찰 재고 대책 · ' + (jd ? esc(jd.join(' · ')) + ' ' : '') + '할 일 있는 차량 ' + n0(todo) + ' / ' + n0(tot) + '대</b>' + (due ? '(기한 ' + esc(due) + ')' : '') + '</p>' + (jd && jd[0] === '차량 상태 확인' ? '<p>처리 방법 · 유찰 매칭 현황에서 차량 상태 확인을 고른 뒤 차마다 이상 없음 · 상태 문제 · 가격 문제 중 하나를 누름</p>' : '') + (jd && jd[0] === '가격 조정' && !ts.length && !cf && rq ? '<p>희망가 조정 요청 대상은 가격 조정 ' + n0(tot) + '대 중 ' + rq[1] + '대입니다.</p>' : '')
      + table(['판정 · 할 일', '담당 팀(대)', '차량(대)'], K.map(function (z) { return [z.v + ' · ' + z.k, Object.keys(z.t).sort(function (a, b) { return z.t[b] - z.t[a]; }).map(function (t, i, L0) { return t + (L0.length > 1 ? ' ' + n0(z.t[t]) : ''); }).join(' · ') || '담당 팀 없음', z.n]; })) + (byT && !ts.length ? table(['출품 팀', '할 일 있는 차량(대)', '전체(대)'], TM.map(function (t) { return [t, nn(function (a) { return a.t === t && !a.e; }), nn(function (a) { return a.t === t; })]; })) : '') + S;
  }
  function qx_matchup(x) {
    x = String(x || '').trim(); if (!KB || !KB.tables || x.length < 2 || x.length > 120) return null;
    var pn = qx_matchup_plan(x); if (pn) return qx_matchup_ok(x, pn);
    // 팀 이름만 이어 물으면 앞 질문의 팀을 바꿔 답함(예 'FC 이행률' 다음 '법인영업은?')
    var ts = qx_matchup_teams(x), cq = ST.ctx && ST.ctx.q ? String(ST.ctx.q) : '';
    if (ts.length === 1 && x.length <= 20 && /이행률|할\s*일|15\s*(?:%|퍼센트|프로)|희망가\s*협의|최근\s*낙찰\s*(?:뒤|후)|처리\s*방법|더\s*팔|(?:내린|내려서).*(?:낙찰|팔)|누적\s*유찰|공급\s*부족.*(?:몇\s*대|대수)/.test(cq) && /^(?:그럼|그러면|그리고|그건|근데)?\s*(?:출품\s*영업|출영|fc|에프씨|법인\s*영업|법인|플랫폼\s*매입|플랫폼|플매|코오롱\s*인증\s*중고차(?:\s*\(시너지\))?|시너지|인증\s*중고차)\s*(?:팀)?\s*(?:은|는|도|이|가|요|은요|는요|쪽은)?\s*(?:어때|어땠어|얼마야|몇이야)?\s*[?？.!]*$/i.test(x)) {
      var nq = ts[0].replace('코오롱인증중고차(시너지)', '시너지') + ' ' + cq.replace(/출품\s*영업|출영|(^|[^a-z])fc(?![a-z])|에프씨|법인\s*영업|법인|플랫폼\s*매입|플랫폼|플매|코오롱\s*인증\s*중고차(?:\s*\(시너지\))?|시너지|인증\s*중고차|팀별|각\s*팀|팀마다/ig, '$1').replace(/^\s*(?:은|는|팀은|팀)\s*/, '').replace(/순위/g, '').replace(/\s+/g, ' ').trim();
      var fr = qx_matchup(nq) || (/이행률/.test(nq) ? mtNew(nq) : null) || (/할\s*일/.test(nq) ? ansTodo(nq) : null); if (fr) { ST.ctx = { q: nq }; return fr; }
    }
    // '회원운영팀은?'처럼 운영팀만 이어 물으면 할 일로, 차종 · 출품번호만 이어 물으면 앞 질문의 차를 바꿔 답함
    var om = x.match(/^(?:그럼|그러면|그리고|근데)?\s*(회원|경매)\s*운영\s*(?:팀)?\s*(?:은|는|도|요|은요|는요|쪽은)?\s*(?:어때|뭐야|뭐\s*해)?\s*[?？.!]*$/);
    if (om && /할\s*일|해야|맡은/.test(cq)) { var on = om[1] + '운영팀 할 일', oh = qx_matchup_todo(on) || ansTodo(on); if (oh) { ST.ctx = { q: on }; return oh; } }
    if (x.length <= 30 && cq && (/유찰/.test(cq) && /몇\s*(?:번|회|차례)|횟수/.test(cq) || /(?:얼마|몇).*(?:내려|내리|내릴|낮춰|낮추|인하|깎)|(?:내려|낮춰|깎아)야|요청\s*희망가|연속\s*(?:으로\s*)?낙찰/.test(cq))) {
      var fx = x.replace(/^(?:그럼|그러면|그리고|근데)\s*/, ''), fn = fx.match(/^(?:출품\s*번호\s*)?(\d{4})\s*번?\s*(?:차)?\s*(?:은|는|도|요|은요|는요)?\s*[?？.!]*$/), fc1 = fn ? null : qx_matchup_car(fx), fr1 = fc1 && qx_matchup_cut(fx, fc1).replace(/더\s*뉴|올\s*뉴|신형|(?:20)?\d\d\s*년\s*식?/g, ' ').replace(/은요|는요|은|는|도|요|이|가|어때|얼마야|몇이야|[\s?？.!]/g, '');
      if (fn || (fc1 && !fr1)) {   // 이름 말고 남는 말이 없을 때만
        var oc = qx_matchup_car(cq), bq = (oc ? qx_matchup_cut(cq, oc) : cq).replace(/출품\s*번호\s*\d{4}|(?:^|\s)\d{4}\s*번?(?:\s*차)?(?=\s|$)/g, ' ').replace(/(?:20)?\d\d\s*년\s*식/g, ' ').replace(/^\s*(?:은|는|이|가)\s+/, ''), nk = ((fn ? '출품번호 ' + fn[1] : fx.replace(/\s*(?:은요|는요|은|는|도|요)?\s*[?？.!]*$/, '')) + ' ' + bq).replace(/\s+/g, ' ').trim();
        var kh = qx_matchup_price(nk) || qx_matchup_short(nk); if (kh) { ST.ctx = { q: nk }; return kh; }
      }
    }
    // 날짜만 이어 물으면 앞 질문의 회차를 바꿔 답함(예 'FC 이행률' 다음 '12/16은?')
    var dm = x.match(/^(?:그럼|그러면|그리고|근데)?\s*(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})\s*일?\s*(?:회차|경매|결과)?\s*(?:은|는|엔|에는|도|요|은요|는요)?\s*(?:어때|어땠어)?\s*[?？.!]*$/);
    if (dm && /이행률|오더\s*효과|더\s*팔|(?:내린|내려서).*(?:낙찰|팔)|공급\s*부족.*(?:몇\s*대|대수)|비활성.*(?:돌아|다시|재낙찰)/.test(cq)) {
      var nd = +dm[1] + '/' + +dm[2] + ' ' + cq.replace(/\d{1,2}\s*\/\s*\d{1,2}(?:에|의)?|\d{1,2}\s*월\s*\d{1,2}\s*일(?:에|의)?|(?:지난|이번|최근|직전)\s*(?:회차|경매|주|오더)(?:에|의)?/g, ' ').replace(/\s+/g, ' ').trim(), dr = qx_matchup(nd) || (/이행률/.test(nd) ? mtNew(nd) : null); if (dr) { ST.ctx = { q: nd }; return dr; }
    }
    var F = [qx_matchup_when, qx_matchup_nore, qx_matchup_left, qx_matchup_todo, qx_matchup_rate, qx_matchup_band, qx_matchup_mem, qx_matchup_grid, qx_matchup_short, qx_matchup_price, qx_matchup_most];
    for (var i = 0; i < F.length; i++) { var h = null; try { h = F[i](x); } catch (e) { h = null; } if (h) return qx_matchup_ok(x, h); }
    return null;
  }
  /* 2026-12-26 13:41 점검: reports */
  /* 일간 · 주간 · 월간보고 · 예측통계 세부 질문. 숫자는 모두 게시 화면 글자(kb.json docs)에서 읽고, 못 읽으면 null을 돌려 기존 답으로 넘어간다 */
  var qx_reports_KO = { '첫': 1, '둘': 2, '두': 2, '셋': 3, '세': 3, '넷': 4, '네': 4, '다섯': 5 };
  function qx_reports_date(a, b) { return a + '/' + b; }
  function qx_reports_jo(w, a, b) { var c = String(w).charCodeAt(String(w).length - 1), k = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : /[013678LMNR]$/.test(w) ? 1 : 0; return w + (k ? a : b); }   // 받침에 맞는 조사
  // 질문의 기간. 금액 · 비율(2.19억 · 3.5%)은 날짜로 읽지 않는다
  function qx_reports_when(x) {
    var s = String(x || '').replace(/\d[\d,]*\.\d+\s*(?:억\s*원?|만\s*원?|조|%\s*p?|프로|퍼센트|배|대|건)?/g, ' ').replace(/\s+/g, ''), R = rounds(), L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7), o = {}, m, na = nextAuc();
    o.yr = (m = s.match(/(20\d\d)년/)) ? +m[1] : /재작년/.test(s) ? LY - 2 : /작년|지난해|전년도/.test(s) ? LY - 1 : 0;
    var of = function (y, mo) { return R.filter(function (r) { return r[1] === y && r[2] === mo; }); };
    if ((m = s.match(/(?:^|\D)(1[0-2]|[1-9])월(?:의|제)?(?:([1-6])(?:주차|째주|번째주)|(첫|둘|두|셋|세|넷|네|다섯)(?:째|번째)?주(?!간|말))/))) {
      var k = +(m[2] || qx_reports_KO[m[3]]), ds = of(o.yr || LY, +m[1]); if (!ds.length && !o.yr && +m[1] > LM && !(na && na.mo === +m[1])) ds = of(LY - 1, +m[1]); o.wk = m[1] + '월 ' + k + '주차'; o.r = ds[k - 1] || null;
      if (!o.r && !o.yr && na && na.mo === +m[1] && k === ds.length + 1) o.up = true;
    } else if ((m = s.match(/(?:^|[^\d.\/])(1[0-2]|0?[1-9])\/(3[01]|[12]\d|0?[1-9])(?![\d\/])/)) || (m = s.match(/(?:^|\D)(1[0-2]|[1-9])월(3[01]|[12]\d|[1-9])일/))) {
      o.md = [+m[1], +m[2]];
      var c = R.filter(function (r) { return +r[0].slice(5, 7) === o.md[0] && +r[0].slice(8, 10) === o.md[1] && (o.yr ? r[1] === o.yr : r[1] === LY || (r[1] === LY - 1 && o.md[0] > LM)); });
      o.r = c[c.length - 1] || null; if (!o.r && !o.yr && na && na.mo === o.md[0] && na.dd === o.md[1]) o.up = true;
    } else if ((m = s.match(/(?:^|\D)(1[0-2]|[1-9])월/))) o.month = +m[1];
    else if (/이번달|당월|이달/.test(s)) o.month = LM;
    else if (/지난달|저번달|전월(?!대비)/.test(s)) o.month = LM === 1 ? 12 : LM - 1;
    else if (/(?:이번|금)주(?!인)|이번(?:경매|회차)|최근(?:경매|회차)(?!들)|마지막(?:경매|회차)/.test(s)) { if (/(?:이번|금)주/.test(s) && !thisWeekDone()) o.up = true; else { o.r = R[R.length - 1]; o.now = true; } }
    else if (/(?:지난|저번)주(?!보다|대비|이랑|하고|와|랑|에비해)|(?:지난번?|직전|저번)(?:경매|회차)(?!보다|대비|이랑|하고|와|랑|에비해|들)/.test(s)) { o.r = /(?:지난|저번)주/.test(s) && !thisWeekDone() ? R[R.length - 1] : R[R.length - 2]; o.prev = true; }
    if (!o.r && !o.up && !o.md && !o.wk && !o.month && /다음(?:번)?(?:주(?!말|차|문)|경매|회차)/.test(s)) { o.up = true; o.next = true; }
    o.any = !!(o.wk || o.md || o.month || o.now || o.prev || o.up || o.yr);
    return o;
  }
  function qx_reports_n(v) { return parseFloat(String(v).replace(/,/g, '').replace(/[−▼]/g, '-').replace(/[^\d.\-]/g, '')); }
  // 머리글 줄(re)부터 이어지는 표. 이름 안에 ' · '가 있으면 앞 칸을 합친다
  function qx_reports_tb(L, re, from) {
    for (var i = from || 0; i < L.length; i++) if (re.test(L[i])) {
      var h = cells(L[i]), rows = [], j = i + 1;
      for (; j < L.length; j++) { if (!/ · /.test(L[j])) break; var c = cells(L[j]); if (c.length < h.length - 1 || c[0] === h[0]) break; if (c.length > h.length) { var d = c.length - h.length + 1; c = [c.slice(0, d).join(' · ')].concat(c.slice(d)); } rows.push(c); }
      return { h: h, rows: rows, i: i, e: j };
    }
    return null;
  }
  function qx_reports_col(t, re) { for (var i = 0; i < t.h.length; i++) if (re.test(t.h[i])) return i; return -1; }
  function qx_reports_base() { var m = (docOf('일간보고') || { text: '' }).text.match(/기준일\s*\d{4}\.(\d{2})\.(\d{2})/); return m ? (+m[1]) + '/' + (+m[2]) : ''; }
  function qx_reports_wkday(L) { var h = L.slice(0, 8).join(' '), m = h.match(/(\d{1,2}월 \d주차) · 경매 (\d{1,2}\/\d{1,2})\(수\)/); return m ? { wk: m[1], d: m[2] } : null; }
  // 그 회차 주간보고(지금 게시본 또는 보관본)의 줄로 fn을 부른다. 보관본은 나중에 읽으므로 Promise
  function qx_reports_wiso() { var w = qx_reports_wkday(linesOf('주간보고')); if (!w) return ''; var a = w.d.split('/'), LY = +lastDate().slice(0, 4), LM = +lastDate().slice(5, 7); return (LY - (+a[0] > LM ? 1 : 0)) + '-' + ('0' + a[0]).slice(-2) + '-' + ('0' + a[1]).slice(-2); }   // 지금 게시본 주간보고의 경매일
  function qx_reports_newer(r) { var d = qx_reports_wiso(); return !!(r && d && r[0] > d); }
  function qx_reports_week(r, fn, what) {
    var L = linesOf('주간보고'), w = qx_reports_wkday(L); if (!w) return null;
    var d = r ? (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)) : w.d;
    if (!r || r[0] === qx_reports_wiso()) return fn(L, '주간보고 ' + w.wk + '(경매 ' + w.d + ')');
    if (qx_reports_newer(r)) { var h0 = fn(L, '주간보고 ' + w.wk + '(경매 ' + w.d + ')'); return h0 ? tk(md(r[0]) + ' 경매 주 주간보고는 아직 게시 전이라, 지금 게시본인 ' + w.wk + '(경매 ' + w.d + ') 값으로 답합니다.') + h0 : null; }
    var nm = weekOrd(r), lab = r[1] + '년 ' + nm + '(' + md(r[0]) + ' 경매)';
    return loadArc().then(function (A) {
      var a = A.docs.filter(function (x) { return /^주간보고 보관본/.test(x.name) && x.name.indexOf(' ' + nm) >= 0 && x.name.indexOf('보관본 ' + r[1]) >= 0; })[0];
      var h = a && fn(a.text.split('\n').map(function (l) { return l.trim(); }), '주간보고 보관본 ' + nm + '(경매 ' + d + ')');
      return h || tk(a ? lab + ' ' + qx_reports_jo(what, '은', '는') + ' 그 주 주간보고 보관본(' + a.name.replace(/^주간보고 보관본 (\S+).*/, '$1') + ' 작성)에서 찾지 못해 답하지 못합니다. 지금 게시본 ' + w.wk + '(경매 ' + w.d + ') 값은 "이번 주"로 물어봐 주세요.' : lab + ' 주간보고 보관본이 게시돼 있지 않아 ' + qx_reports_jo(what, '을', '를') + ' 답하지 못합니다. 보관본은 ' + qx_reports_first(A) + '부터 있습니다.');
    }, function () { return tk('보관본 자료를 불러오지 못했습니다. 잠시 뒤 다시 물어 주세요.'); });
  }
  function qx_reports_first(A) { var n = A.docs.map(function (x) { return x.name; }).filter(function (n) { return /^주간보고 보관본/.test(n); }).sort(); return n.length ? n[0].replace(/^주간보고 보관본 (\d{4})\S*\s*/, '$1년 ') : ''; }
  function qx_reports_head(t) { return '<p><b>' + esc(t) + '</b></p>'; }

  /* ---- 공매(일간보고 공매 탭) ---- */
  function qx_reports_pubSec(mo) {
    var L = linesOf('일간보고'), k = mo ? new RegExp('^공매 현황\\s*' + mo + '월 ') : /^공매 현황\s*전체 /, a = L.findIndex(function (l) { return k.test(l); }); if (a < 0) return null;
    var b = a + 1; while (b < L.length && !/^공매 현황\s*(?:전체|\d+월) |^재고 자산 현황/.test(L[b])) b++;
    var S = L.slice(a, b), m = (S[1] || '').match(/(\d+~\d+|\d+)회차/); return { L: S, lab: mo ? mo + '월' + (m ? ' ' + m[1] + '회차' : '') : (m ? m[1] + '회차 ' : '') + '누적', sp: m ? m[1] + '회차' : '' };
  }
  function qx_reports_vend(x, names) {
    var t = String(x).toLowerCase(), s = t.replace(/\s+/g, ''), PF = '(?:^|[^가-힣a-z0-9]|공매|회차|월|달|주차|올해|누적)';
    return names.filter(function (n) {
      var a = n.toLowerCase().replace(/\s+/g, ''); if (/^자사/.test(a)) return /(?:^|[^가-힣]|월|달|회차|주차)자사(?:매입|\(매입\)|차량|차|의|는|가)?(?:\s|공매|$)|공매\s*자사(?![용랑])/.test(t);
      var al = [a, a.replace(/\(.*?\)/g, '')], hd = a.split('(')[0]; if (hd !== a && hd.length >= 4) al.push(hd); if (/캐피탈$/.test(a) && a.length >= 6) al.push(a.replace(/캐피탈$/, '')); if (/^bnk/.test(a)) al.push('비엔케이'); if (/코리아$/.test(a) && a.length >= 6) al.push(a.replace(/코리아$/, ''));
      return al.some(function (v) { if (v.length < 2) return false; var re = new RegExp(PF + v.replace(/[()]/g, '\\$&')); return re.test(t) || re.test(s); });
    });
  }
  function qx_reports_vtb(S) { return qx_reports_tb(S.L, /^출품처 · 출품\s*\(대\) · 낙찰\s*\(대\) · 유찰\s*\(대\) · 낙찰률 · (?:진행|예정|수수료)/); }
  function qx_reports_vnm(t) { return t ? t.rows.map(function (r) { return r[0]; }).filter(function (n) { return n !== '합계'; }) : []; }
  function qx_reports_rds(S) {   // 공매 회차 표 → [{k 회차, d 기간, a [월, 일], b [월, 일], n 출품, w 낙찰, u 유찰, r 낙찰률 칸, f 수수료}]
    var t = qx_reports_tb(S.L, /^회차 · 기간 · 출품\s*\(대\).*낙찰가 합/); if (!t) return []; var f = qx_reports_col(t, /수수료/);
    return t.rows.filter(function (c) { return /^\d+회차$/.test(c[0]); }).map(function (c) { var d = c[1].match(/(\d+)\/(\d+) ~ (\d+)\/(\d+)/) || []; return { k: parseInt(c[0], 10), d: c[1], a: [+d[1], +d[2]], b: [+d[3], +d[4]], n: qx_reports_n(c[2]), w: qx_reports_n(c[3]), u: qx_reports_n(c[4]), r: c[5], f: c[f] }; });
  }
  function qx_reports_path(S) {   // 회차별 차량 경로 표 → {회차: {un 미낙찰 뒤 경매, back 낙찰 뒤 재출품, v {출품처: 대수}}}
    var i = S.L.findIndex(function (l) { return /^회차 · 출품\s*\(대\) · .*공매만\s*\(대\).*미낙찰 뒤 경매.*재출품.*출품처\(고객\)/.test(l); }), o = {}; if (i < 0) return o; var h = cells(S.L[i]), iu = -1, ib = -1, iv = -1; h.forEach(function (z, k) { if (/미낙찰 뒤 경매/.test(z)) iu = k; if (/낙찰 뒤 경매 재출품/.test(z)) ib = k; if (/^출품처/.test(z)) iv = k; }); if (iu < 0 || ib < 0 || iv < 0) return o;
    for (var j = i + 1; j < S.L.length; j++) { var c = cells(S.L[j]), m = c[0].match(/^(\d+)회차$/); if (!m) break; var q = { un: qx_reports_n(c[iu]), back: qx_reports_n(c[ib]), v: {} }; c.slice(iv).forEach(function (z) { var e = z.match(/^(.+) ([\d,]+)$/); if (e) q.v[e[1]] = qx_reports_n(e[2]); }); o[m[1]] = q; }
    return o;
  }
  function qx_reports_pubWk(RR, r) {   // 경매일이 든 주(월~일)에 시작한 공매 회차. 그 달에 시작한 회차를 먼저 봄
    var d = Date.parse(r[0] + 'T00:00:00Z'), h = RR.filter(function (z) { var t = Date.UTC(r[1], z.a[0] - 1, z.a[1]); return t >= d - 2 * 864e5 && t <= d + 4 * 864e5; }), m = h.filter(function (z) { return z.a[0] === r[2]; }); return m.length ? m : h;
  }
  function qx_reports_rate(w, u) { return w + u ? w / (w + u) * 100 : null; }
  function qx_reports_pubVR(v, zs, P, lab, sr, cum) {   // 회차(들) 안의 출품처 하나
    var hs = zs.filter(function (z) { return P[z.k] && P[z.k].v[v]; }), ks = zs.map(function (z) { return z.k + '회차'; }).join(' · ');
    if (!hs.length) { var vs = []; zs.forEach(function (z) { Object.keys((P[z.k] || { v: {} }).v).forEach(function (n) { if (vs.indexOf(n) < 0) vs.push(n); }); }); return qx_reports_head(lab + '에는 ' + v + ' 출품이 없습니다' + (vs.length ? '(출품처 ' + vs.join(' · ') + ')' : '') + '.') + (cum ? '<p>' + esc(cum) + '</p>' : '') + sr; }
    var n = 0, w = 0, u = 0, N = 0, one = true; hs.forEach(function (z) { n += P[z.k].v[v]; w += z.w; u += z.u; N += z.n; if (Object.keys(P[z.k].v).length !== 1) one = false; }); var p = qx_reports_rate(w, u), kk = hs.map(function (z) { return z.k + '회차(' + z.d.replace(/\s*~\s*/, '~') + ')'; }).join(' · ');
    if (one) return qx_reports_head(p === null ? v + ' ' + kk + ' 공매 출품은 ' + n0(n) + '대이며 아직 결과가 나오지 않았습니다.' : v + ' ' + kk + ' 공매는 출품 ' + n0(n) + '대 중 낙찰 ' + n0(w) + '대로 낙찰률은 ' + p1(p) + '입니다.') + kp(v + ' 공매 · ' + ks, [['출품', n0(n) + '대', '', '', 'nt'], ['낙찰', n0(w) + '대', '', p === null ? '결과 전' : '낙찰률 ' + p1(p), 'nt'], ['유찰', n0(u) + '대', '', '', 'nt']], '이 회차는 ' + v + ' 1개소만 출품') + (cum ? '<p>' + esc(cum) + '</p>' : '') + sr;
    return qx_reports_head(v + '의 ' + kk + ' 공매 출품은 ' + n0(n) + '대입니다. 출품처별 회차 낙찰 대수는 게시되지 않습니다.') + kp(hs.map(function (z) { return z.k + '회차'; }).join(' · ') + ' 전체(모든 출품처 합계)', [['출품', n0(N) + '대', '', v + ' ' + n0(n) + '대 포함', 'nt'], ['낙찰', n0(w) + '대', '', p === null ? '결과 전' : '낙찰률 ' + p1(p), 'nt'], ['유찰', n0(u) + '대', '', '', 'nt']], '낙찰 · 유찰은 ' + v + '만의 값이 아닌 회차 전체 값') + (cum ? '<p>' + esc(cum) + '</p>' : '') + sr;
  }
  function qx_reports_pub(x) {
    var s = String(x).replace(/\s+/g, ''), rc = s.match(/(?:^|\D)(\d{1,2})회차/), isV = /출품처|고객사|출품고객/.test(s);
    if (!/공매/.test(s) && !(rc && isV)) return null;
    if (/회원|응찰|입찰|연락|매칭|같은사양|시세|match|희망가|요율|기준|1대당|대당|비중|언제|일정|마감|이번공매|다음공매|왜|이유|원인|kai|카이(?!엔)|차종|목록|리스트|명단|어떤차|무슨차|뭐있|시작가|누가|누구|예상|예측/i.test(s)) return null;
    var w = qx_reports_when(x); if ((w.up && (w.md || w.wk || w.next)) || (w.yr && w.yr !== +lastDate().slice(0, 4))) return null; var cmpQ = /비교/.test(s);
    var base = qx_reports_base(), sr = src('일간보고 공매 탭(' + base + ' 기준)'), S0 = qx_reports_pubSec(0), T0 = S0 && qx_reports_vtb(S0), V0 = qx_reports_vend(x, qx_reports_vnm(T0)), mo = w.month || 0; if (!S0 || (cmpQ && V0.length < 2)) return null;
    var vc = function (t) { return t && { n: qx_reports_col(t, /^출품\s*\(대\)/), w: qx_reports_col(t, /^낙찰\s*\(대\)/), u: qx_reports_col(t, /^유찰/), g: qx_reports_col(t, /^(?:진행|예정)/), f: qx_reports_col(t, /수수료/) }; };
    var cumOf = function (v) { var c = vc(T0), r = T0.rows.filter(function (z) { return z[0] === v; })[0]; if (!r) return ''; var p = qx_reports_rate(qx_reports_n(r[c.w]), qx_reports_n(r[c.u])); return v + ' 누적(' + S0.sp + ')은 출품 ' + r[c.n] + '대 · 낙찰 ' + r[c.w] + '대' + (p === null ? '' : ' · 낙찰률 ' + p1(p)) + '입니다.'; };
    // 경매 전(월 · 화요일)의 '이번 주': 이번 주에 시작한 공매 회차가 게시돼 있으면 그 회차, 없으면 알리고 누적으로
    var wn = ''; if (w.up) { var nx = nextAuc(); if (V0.length !== 1 || !nx) return null; var ly = +lastDate().slice(0, 4) + (nx.mo < +lastDate().slice(5, 7) ? 1 : 0), zu = qx_reports_pubWk(qx_reports_rds(S0), [ly + '-' + ('0' + nx.mo).slice(-2) + '-' + ('0' + nx.dd).slice(-2), ly, nx.mo]); if (zu.length) return qx_reports_pubVR(V0[0], zu, qx_reports_path(S0), '이번 주 공매 ' + zu.map(function (z) { return z.k + '회차'; }).join(' · '), sr, cumOf(V0[0])); wn = tk('이번 주에 시작한 공매 회차는 아직 게시되지 않아 누적 값으로 답합니다.'); }
    // 주차 · 날짜 · 이번 주 / 지난주: 그때 진행한 공매 회차로
    if (!rc && (w.wk || w.md || w.now || w.prev)) {
      if (!w.wk && V0.length !== 1) return null; var RR = qx_reports_rds(S0), dn = w.md ? w.md[0] * 100 + w.md[1] : 0, zs = w.md ? RR.filter(function (z) { return z.a[0] * 100 + z.a[1] <= dn && z.b[0] * 100 + z.b[1] >= dn; }) : w.r ? qx_reports_pubWk(RR, w.r) : []; if (!zs.length) return null;
      var lb = w.wk ? w.wk : w.md ? w.md[0] + '/' + w.md[1] : w.now ? '이번 주' : '지난주', kl = zs.map(function (z) { return z.k + '회차(' + z.d.replace(/\s*~\s*/, '~') + ')'; }).join(' · ');
      if (V0.length === 1) return qx_reports_pubVR(V0[0], zs, qx_reports_path(S0), lb + ' 공매 ' + kl, sr, cumOf(V0[0])); if (V0.length || isV) return null;
      if (/최종|합치|합쳐|전환|유찰뒤|다시/.test(s)) { var hm = /최종|합치|합쳐/.test(s) ? qx_reports_pub(w.r[2] + '월 공매 최종 낙찰률') : null; return hm ? tk('공매 최종 낙찰률은 회차별로 게시되지 않아 ' + w.r[2] + '월 전체 값으로 답합니다(' + lb + ' 공매는 ' + kl + ').') + hm : null; }
      var N = 0, A = 0, B = 0; zs.forEach(function (z) { N += z.n; A += z.w; B += z.u; }); var p0 = qx_reports_rate(A, B);
      return qx_reports_head(lb + ' 공매는 ' + kl + '이며, ' + (p0 === null ? '출품 ' + n0(N) + '대이고 아직 결과가 나오지 않았습니다.' : '낙찰률은 ' + p1(p0) + '입니다(출품 ' + n0(N) + '대 · 낙찰 ' + n0(A) + '대 · 유찰 ' + n0(B) + '대).')) + (zs.length > 1 ? table(['회차', '기간', '출품(대)', '낙찰(대)', '유찰(대)', '낙찰률(%)'], zs.map(function (z) { var q = qx_reports_rate(z.w, z.u); return [z.k + '회차', z.d, z.n, z.w, z.u, q === null ? '결과 전' : q]; }), [0, 0, 0, 0, 0, 'p']) : kp('공매 ' + zs[0].k + '회차 · ' + zs[0].d, [['출품', n0(N) + '대', '', '', 'nt'], ['낙찰', n0(A) + '대', '', p0 === null ? '결과 전' : '낙찰률 ' + p1(p0), 'nt'], ['유찰', n0(B) + '대', '', '', 'nt']].concat(p0 === null ? [] : [['수수료', zs[0].f + '억원', '', '', 'nt']]))) + '<p class="cbkc">공매 회차는 그 주(월~일)에 시작한 회차 기준</p>' + sr;
    }
    var S = mo ? qx_reports_pubSec(mo) : S0; if (!S) return null;
    var tv = qx_reports_vtb(S), one = function (re) { for (var i = 0; i < S.L.length; i++) { var m = S.L[i].match(re); if (m) return m; } return null; };
    var rate = one(/^공매 낙찰률([\d.]+%)낙찰 ([\d,]+)대 \/ 종료 ([\d,]+)대(?: · 수수료 ([\d.]+)억원)?/), fin = one(/^최종 낙찰률\s*\(공매 \+ 경매\)([\d.]+%)최종 낙찰 ([\d,]+)대 \/ 종료 ([\d,]+)대/);
    // 회차 하나의 수수료 · 낙찰가 합 / 출품처
    if (rc) {
      if (V0.length === 1 && !isV) { var zr = qx_reports_rds(S0).filter(function (z) { return z.k === +rc[1]; }); return zr.length ? qx_reports_pubVR(V0[0], zr, qx_reports_path(S0), '공매 ' + rc[1] + '회차', sr, cumOf(V0[0])) : null; }
      if (/수수료|낙찰가(?:합|총|전체)|낙찰금액/.test(s)) { var t = qx_reports_tb(S.L, /^회차 · 기간 · 출품\s*\(대\).*낙찰가 합/), r = t && t.rows.filter(function (c) { return c[0] === rc[1] + '회차'; })[0]; if (!r) return null;
        var g = qx_reports_col(t, /낙찰가 합/), f = qx_reports_col(t, /수수료/); return qx_reports_head('공매 ' + rc[1] + '회차 낙찰가 합계는 ' + r[g] + '억원, 수수료는 ' + r[f] + '억원입니다.') + kp('공매 ' + rc[1] + '회차 · ' + r[1], [['낙찰가 합계', r[g] + '억원', '', '낙찰 ' + r[3] + '대', 'nt'], ['수수료', r[f] + '억원', '', '', 'nt'], ['낙찰', r[3] + '대', '', '출품 ' + r[2] + '대 · 낙찰률 ' + r[5], 'nt']], rate && rate[4] ? '누적(' + S.sp + ') 수수료 ' + rate[4] + '억원 중' : '') + sr; }
      if (isV) { var pt = qx_reports_path(S0)[rc[1]], vs = pt ? Object.keys(pt.v).map(function (n) { return [n, pt.v[n]]; }) : []; if (!vs.length) return null;
        return qx_reports_head('공매 ' + rc[1] + '회차 출품처는 ' + vs.length + '개소, 출품은 ' + n0(vs.reduce(function (a, v) { return a + v[1]; }, 0)) + '대입니다.') + table(['출품처', '출품(대)'], vs) + sr; }
      return null;
    }
    // 차량 경로
    var path = function (nm) { for (var i = 0; i < S.L.length - 1; i++) if (S.L[i].indexOf(nm) === 0 && /^[\d,]+대$/.test(S.L[i + 1])) return { n: S.L[i + 1], t: S.L[i].slice(nm.length).replace(/^경매 이력 없음 · /, '').replace(/(대)\d+$/, '$1') }; return null; };
    var auc = /경매/.test(s.replace(/공매/g, '')), back = /다시|재출품|재등록|또나|되나|돌아/.test(s), un = /공매(?:에서|에)?(?:유찰|미낙찰|안팔|못팔)/.test(s), won = /공매(?:에서|로|에)?(?:낙찰|팔린|산|사간|받은)/.test(s), join = auc && /합치|합쳐|합한|합하|합산|합계|통틀|통합|다해서/.test(s) && /낙찰|팔|률|율|프로|%|퍼센트/.test(s) && !un, vt = '';
    if (V0.length === 1 && (un || back || join || /최종/.test(s)) && (auc || /최종/.test(s))) {   // 출품처 하나의 경매 이력: 그 출품처만 나온 회차로만 이뤄졌을 때만 값이 있다
      var v1 = V0[0], PA = qx_reports_path(S), ks = Object.keys(PA).filter(function (k) { return PA[k].v[v1]; }), so = ks.length && ks.every(function (k) { return Object.keys(PA[k].v).length === 1; }), cv = vc(tv), rv = tv && tv.rows.filter(function (z) { return z[0] === v1; })[0], wv = rv ? qx_reports_n(rv[cv.w]) : 0;
      if (so && back && !un && !join && !/최종/.test(s)) { var bk = 0, uk = 0; ks.forEach(function (k) { bk += PA[k].back; uk += PA[k].un; });
        return qx_reports_head(v1 + ' 공매 낙찰 뒤 경매에 다시 출품된 차량은 ' + n0(bk) + '대입니다(' + S.lab + ', 공매 낙찰 ' + n0(wv) + '대 중).') + kp(v1 + ' 공매 뒤 경매 출품 · ' + S.lab, ks.map(function (k) { return [k + '회차', n0(PA[k].back) + '대', '', '출품 ' + n0(PA[k].v[v1]) + '대', 'nt']; }).concat([['공매 미낙찰 뒤 경매', n0(uk) + '대', '', '', 'nt']]), '차대번호로 경매 이력과 대조한 회차별 대수이며, ' + v1 + '만 출품한 회차라 출품처 값으로 볼 수 있음') + sr; }
      vt = tk(v1 + '만의 ' + (un ? '공매 유찰 뒤 경매 실적' : back ? '경매 재출품 대수' : '최종 낙찰률') + '은 게시되지 않습니다. 아래는 전 출품처 합계입니다.' + (rv ? ' ' + v1 + ' 공매 낙찰은 ' + n0(wv) + '대입니다(' + S.lab + ').' : '')).replace('대수은', '대수는');
    }
    if (back && auc && !un && (won || V0.length === 1)) { var p1a = path('공매 낙찰 뒤 경매 재출품'); if (!p1a) return null;
      return vt + qx_reports_head('공매 낙찰 뒤 경매에 다시 출품된 차량은 ' + (vt ? '전 출품처 합계 ' : '') + p1a.n + '입니다(' + S.lab + ').') + kp('공매 낙찰 뒤 경매 재출품 · ' + S.lab, [['재출품', p1a.n, '', rate ? '공매 낙찰 ' + rate[2] + '대 중' : '', 'nt']].concat(p1a.t.split(' · ').map(function (c) { var m = c.match(/^(.+?) ([\d,]+대)$/); return m ? [m[1], m[2], '', '', 'nt'] : null; }).filter(Boolean)), '차대번호로 경매 이력과 대조한 대수') + sr; }
    if (won && back && !un) return null;
    if (un && auc && /팔|낙찰|비율|률|%|프로|전환|다시|재출품/.test(s)) { var q2 = one(/^공매 유찰 뒤 경매 낙찰률([\d.]+%)낙찰 ([\d,]+)대 \/ 경매 출품 ([\d,]+)대/); if (!q2) return null;
      return vt + qx_reports_head('공매 유찰 뒤 경매에서 낙찰된 비율은 ' + q2[1] + '입니다(' + S.lab + ', 낙찰 ' + q2[2] + '대 / 경매 출품 ' + q2[3] + '대).') + kp('공매 유찰 뒤 경매 · ' + S.lab, [['경매 낙찰률', q2[1], '', rate ? '공매만의 낙찰률 ' + rate[1] : '', 'nt'], ['경매 낙찰', q2[2] + '대', '', '', 'nt'], ['경매 출품', q2[3] + '대', '', '', 'nt']], fin ? '공매와 경매를 합친 최종 낙찰률 ' + fin[1] + '(' + fin[2] + '대 / ' + fin[3] + '대)' : '') + sr; }
    if (/공매만(?:하고|나온|나오고|한차|거친|거치고|진행|끝)|공매(?:에서|로)(?:만)?끝/.test(s) && !won && !V0.length) { var p2 = path('공매만'), e2 = one(/^공매에서 끝난 차 ([\d,]+)대/); if (!p2) return null;
      return qx_reports_head('공매만 진행하고 경매 이력이 없는 차량은 ' + p2.n + '입니다(' + S.lab + ').') + kp('공매만 진행한 차량 · ' + S.lab, [['공매만', p2.n, '', '경매 이력 없음', 'nt']].concat(p2.t.split(' · ').map(function (c) { var m = c.match(/^(.+?) ([\d,]+대)$/); return m ? [m[1], m[2], '', '', 'nt'] : null; }).filter(Boolean)), e2 ? '공매에서 끝난 차량 전체는 ' + e2[1] + '대(진행 중 · 경매 유찰 뒤 공매 포함)' : '') + sr; }
    // 최종 낙찰률: 달을 집었거나, 공매와 경매를 합쳐 물었거나, 출품처를 붙인 질문
    if (fin && (join || (/최종/.test(s) && /낙찰/.test(s) && (mo || vt)))) return vt + qx_reports_head((mo ? mo + '월 ' : '') + '공매' + (join ? '와 경매를 합친' : '') + ' 최종 낙찰률은 ' + (vt ? '전 출품처 합계 ' : '') + fin[1] + '입니다(' + (mo ? '' : S.lab + ', ') + '최종 낙찰 ' + fin[2] + '대 / 종료 ' + fin[3] + '대).') + kp((mo ? mo + '월 ' : '') + '공매 최종 낙찰률' + (S.sp ? ' · ' + S.sp : ''), [['최종 낙찰률', fin[1], '', '공매 + 경매', 'nt'], ['최종 낙찰', fin[2] + '대', '', '종료 ' + fin[3] + '대 중', 'nt']].concat(rate ? [['공매만의 낙찰률', rate[1], '', '낙찰 ' + rate[2] + '대', 'nt']] : []), '최종 낙찰 = 공매 낙찰과 공매 유찰 뒤 경매 낙찰을 합친 대수') + sr;
    // 출품처 하나 · 여러 개 · 출품처별
    var ci = vc(tv), vs2 = tv ? qx_reports_vend(x, qx_reports_vnm(tv)) : [], vr = function (r) { return qx_reports_rate(qx_reports_n(r[ci.w]), qx_reports_n(r[ci.u])); };
    if (V0.length === 1 && !vs2.length && mo) { var vn = qx_reports_vnm(tv); return qx_reports_head(mo + '월에는 ' + V0[0] + ' 공매 출품이 없습니다' + (vn.length ? '(' + mo + '월 출품처 ' + vn.length + '개소: ' + vn.join(' · ') + ')' : '') + '.') + '<p>' + esc(cumOf(V0[0])) + '</p>' + sr; }
    if (vs2.length === 1) { var v = tv.rows.filter(function (r) { return r[0] === vs2[0]; })[0], vp = vr(v), don = qx_reports_n(v[ci.w]) + qx_reports_n(v[ci.u]), np = /낙찰가|낙찰금액/.test(s) ? tk('출품처별 공매 낙찰가는 게시되지 않아 대수와 낙찰률로 답합니다.') : '';
      return wn + np + qx_reports_head(/수수료/.test(s) ? v[0] + ' 공매 수수료는 ' + v[ci.f] + '억원입니다(' + S.lab + ', 낙찰 ' + v[ci.w] + '대).' : vp === null ? v[0] + ' 공매 출품은 ' + v[ci.n] + '대이며 아직 결과가 나오지 않았습니다(' + S.lab + ').' : /몇대|출품|나왔/.test(s) && !/낙찰|유찰|팔/.test(s) ? v[0] + ' 공매 출품은 ' + v[ci.n] + '대입니다(' + S.lab + ', 낙찰 ' + v[ci.w] + '대 · 유찰 ' + v[ci.u] + '대).' : v[0] + ' 공매 낙찰률은 ' + p1(vp) + '입니다(' + S.lab + ', 낙찰 ' + v[ci.w] + '대 / 결과가 나온 ' + n0(don) + '대).') +
        kp(v[0] + ' 공매 · ' + S.lab, [['출품', v[ci.n] + '대', '', '', 'nt'], ['낙찰', v[ci.w] + '대', '', vp === null ? '' : '낙찰률 ' + p1(vp), 'nt'], ['유찰', v[ci.u] + '대', '', '', 'nt']].concat(qx_reports_n(v[ci.g]) ? [[tv.h[ci.g].replace(/\s*\(대\)/, ''), v[ci.g] + '대', '', '낙찰률 계산에서 제외', 'nt']] : []), rate ? '공매 전체 낙찰률 ' + rate[1] + '(낙찰 ' + rate[2] + '대 / 종료 ' + rate[3] + '대)' : '') + qx_reports_vmon(v[0], mo, s) + sr; }
    if ((isV && vs2.length === 0 || vs2.length > 1) && tv && tv.rows.length) { var rs = tv.rows.filter(function (r) { return r[0] !== '합계' && (vs2.length < 2 || vs2.indexOf(r[0]) >= 0); }).map(function (r) { var z = vr(r); return [r[0], qx_reports_n(r[ci.n]), qx_reports_n(r[ci.w]), qx_reports_n(r[ci.u]), qx_reports_n(r[ci.g]) || 0, z === null ? '결과 전' : z]; }), low = /낮은|적은|저조|꼴찌/.test(s), byR = /낙찰률/.test(s) && (vs2.length > 1 || /제일|가장|높은|낮은|순|꼴찌/.test(s));
      if (byR) rs = rs.filter(function (r) { return typeof r[5] === 'number'; }).sort(function (a, b) { return low ? a[5] - b[5] : b[5] - a[5]; }); else rs.sort(function (a, b) { return low ? a[1] - b[1] : b[1] - a[1]; }); if (!rs.length) return null;
      return qx_reports_head(vs2.length > 1 ? '공매 낙찰률은 ' + rs.map(function (r) { return r[0] + ' ' + (typeof r[5] === 'number' ? p1(r[5]) : r[5]); }).join(', ') + '입니다(' + S.lab + ').' : '공매 ' + S.lab + ' 출품처는 ' + qx_reports_vnm(tv).length + '개소이며, ' + (byR ? '낙찰률이 가장 ' + (low ? '낮은' : '높은') + ' 출품처는 ' + rs[0][0] + '(' + p1(rs[0][5]) + ')입니다.' : '출품이 가장 ' + (low ? '적은' : '많은') + ' 출품처는 ' + rs[0][0] + '(' + n0(rs[0][1]) + '대)입니다.')) + table(['출품처', '출품(대)', '낙찰(대)', '유찰(대)', (ci.g >= 0 ? tv.h[ci.g].replace(/\s*\(대\)/, '') : '진행 중') + '(대)', '낙찰률(%)'], rs.slice(0, 10), [0, 0, 0, 0, 0, 'p']) + sr; }
    if (vs2.length) return null;
    // 수수료 합계
    if (/수수료/.test(s) && rate && rate[4] && !/후상담|경매수수료/.test(s)) { var tr = qx_reports_tb(S.L, /^회차 · 기간 · 출품\s*\(대\).*낙찰가 합/), tt = tr && tr.rows.filter(function (c) { return c[0] === '합계'; })[0];
      return qx_reports_head('공매 수수료는 ' + S.lab + ' ' + rate[4] + '억원입니다(낙찰 ' + rate[2] + '대).') + kp('공매 수수료 · ' + S.lab, [['수수료', rate[4] + '억원', '', '', 'nt'], ['낙찰', rate[2] + '대', '', '낙찰률 ' + rate[1], 'nt']].concat(tt ? [['낙찰가 합계', tt[qx_reports_col(tr, /낙찰가 합/)] + '억원', '', '', 'nt']] : [])) + sr; }
    if (/낙찰가(?:합|총|전체)|낙찰금액/.test(s)) { var t3 = qx_reports_tb(S.L, /^회차 · 기간 · 출품\s*\(대\).*낙찰가 합/), r3 = t3 && t3.rows.filter(function (c) { return c[0] === '합계'; })[0]; if (r3) return qx_reports_head('공매 낙찰가 합계는 ' + S.lab + ' ' + r3[qx_reports_col(t3, /낙찰가 합/)] + '억원입니다(낙찰 ' + r3[3] + '대).') + sr; }
    return null;
  }

  /* ---- 후상담: 'N월 N주차'를 그 주 경매일로 바꿔 기존 후상담 답으로 ---- */
  function qx_reports_vmon(v, mo, s) {   // 추이 · 월별을 물으면 월별 표를 덧붙임
    if (mo || !/추이|월별|달별|흐름|변화/.test(s)) return ''; var L = linesOf('일간보고'), ms = []; L.forEach(function (l) { var m = l.match(/^공매 현황\s*(\d+)월 /); if (m && ms.indexOf(+m[1]) < 0) ms.push(+m[1]); });
    var rs = ms.map(function (k) { var S = qx_reports_pubSec(k), t = S && qx_reports_vtb(S), r = t && t.rows.filter(function (z) { return z[0] === v; })[0]; if (!r) return [k + '월', 0, 0, 0, '출품 없음']; var c = [1, 2, 3].map(function (i) { return qx_reports_n(r[i]); }), p = qx_reports_rate(c[1], c[2]); return [k + '월', c[0], c[1], c[2], p === null ? '결과 전' : p]; });
    return rs.length > 1 ? table(['공매 시작 월', '출품(대)', '낙찰(대)', '유찰(대)', '낙찰률(%)'], rs, [0, 0, 0, 0, 'p']) : '';
  }
  function qx_reports_talk(x) {
    var s = String(x).replace(/\s+/g, ''); if (!/후상담/.test(s) || /공매/.test(s)) return null;
    var T = KB.tables['후상담 회차별'], w = qx_reports_when(x), m, sr = src('주간보고 후상담 탭'), LY = +lastDate().slice(0, 4), md0 = function (r) { return (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)); };
    if (T && w.yr && w.yr !== LY && !/수수료/.test(s)) return qx_reports_head(w.yr + '년 후상담 값은 게시 자료에 없습니다.') + '<p>' + esc('주간보고에는 최근 ' + T.rows.length + '개 회차(' + LY + '년 ' + T.rows[0][0] + '~' + T.rows[T.rows.length - 1][0] + ')가 있습니다.') + '</p>' + sr;
    var c = function (re) { for (var i = 0; i < T.cols.length; i++) if (re.test(T.cols[i])) return i; return -1; }, det = /차수|초회|재출품|희망가|가격|판매가|구간|업체|상사|\d회(?!차)/.test(s.replace(/최근\d{1,2}(?:개)?(?:회차|회|번|주)/, ''));
    if (T && (m = s.match(/최근(\d{1,2})(?:개)?(?:회차|회|번|주)/)) && /올렸|올린|올려|끌어|기여/.test(s) && !/팀|수수료/.test(s) && !det) {
      var a = c(/끌어올린/), b = c(/현장 낙찰률/), f = c(/최종/), t = c(/^후상담 낙찰/), p = c(/후상담 비중/); if (a < 0 || b < 0 || f < 0 || t < 0) return null;
      var rs = T.rows.slice(-Math.min(10, Math.max(2, +m[1]))), v = rs.map(function (r) { return r[a]; }), l = rs[rs.length - 1];
      return qx_reports_head('후상담으로 끌어올린 낙찰률은 ' + l[0] + ' 경매 +' + l[a].toFixed(1) + '%p, 최근 ' + rs.length + '개 회차는 +' + Math.min.apply(null, v).toFixed(1) + '~+' + Math.max.apply(null, v).toFixed(1) + '%p입니다.') +
        table(['경매일', '끌어올린 폭(%p)', '현장 낙찰률(%)', '최종 낙찰률(%)', '후상담 낙찰(대)'].concat(p >= 0 ? ['낙찰 중 후상담 비중(%)'] : []), rs.slice().reverse().map(function (r) { return [r[0], '+' + r[a].toFixed(1), r[b], r[f], r[t]].concat(p >= 0 ? [r[p]] : []); }), [0, 0, 'p', 'p', 0, 'p']) + src('주간보고 후상담 탭(최근 회차 ' + l[0] + ')');
    }
    if (/최근\d{1,2}(?:회(?!차|이상)|번)/.test(s)) { var h5 = ansTalk(String(x).replace(/최근\s*(\d{1,2})\s*(?:회(?!\s*차)|번)/, '최근 $1개 회차 추이')); if (h5) return h5; }   // '최근 5회'를 5회 이상 재출품 차량으로 읽지 않게
    // 팀 · 차수 값은 최근 회차 하나만 게시되므로, 지난 회차나 달을 물으면 먼저 알리고 최근 회차 값으로 답함
    var tm = teamsHit(x).length || /팀별|팀마다/.test(s), last = T && T.rows[T.rows.length - 1], old = T && ((w.r && md0(w.r) !== last[0]) || w.month) && !w.yr;
    if (T && old && (tm || det) && !/수수료/.test(s)) {
      var x2 = String(x).replace(/(?:20\d\d\s*년\s*)?(?:1[0-2]|[1-9])\s*월\s*(?:의|제)?\s*(?:[1-6]\s*(?:주차|째\s*주|번째\s*주)|(?:첫|둘|두|셋|세|넷|네|다섯)\s*(?:째|번째)?\s*주)|\d{1,2}\s*\/\s*\d{1,2}|(?:1[0-2]|[1-9])\s*월(?:\s*\d{1,2}\s*일)?|(?:지난|저번|이번)\s*(?:주|달)|(?:직전|지난|저번)\s*(?:회차|경매)|전월|이달|당월/g, ' ').replace(/\s+/g, ' ').trim(), h2 = ansTalk(x2), d0 = w.r && T.rows.filter(function (r) { return r[0] === md0(w.r); })[0], i4 = c(/^후상담 낙찰/), i5 = c(/후상담 비중/);
      var kind = tm ? '팀별' : /희망가|구간/.test(s) && !/차수|초회|재출품|\d회(?!차)/.test(s) ? '희망가별' : '차수별'; return h2 ? qx_reports_head((w.r ? md0(w.r) + ' 경매' : w.month + '월') + ' ' + kind + ' 후상담 값은 게시 자료에 없습니다. ' + kind + ' 값은 최근 회차(' + last[0] + ')만 게시됩니다.') + (d0 ? '<p>' + esc(d0[0] + ' 전사 후상담 낙찰은 ' + n0(d0[i4]) + '대(낙찰의 ' + p1(d0[i5]) + ')입니다. 아래는 ' + last[0] + ' 경매 값입니다.') + '</p>' : '<p>' + esc('아래는 ' + last[0] + ' 경매 값입니다.') + '</p>') + h2 : null;
    }
    // 달을 물으면 그 달 회차 합계
    if (T && w.month && (!w.yr || w.yr === LY) && !/수수료|성사|성공/.test(s)) {
      var k1 = c(/^낙찰/), k4 = c(/^후상담 낙찰/), k5 = c(/후상담 비중/), k7 = c(/끌어올린/), M = T.rows.filter(function (r) { return +r[0].split('/')[0] === w.month; }), al = rounds().filter(function (r) { return r[1] === LY && r[2] === w.month; }); if (k1 < 0 || k4 < 0 || k5 < 0 || k7 < 0) return null;
      if (!M.length) return al.length ? qx_reports_head(w.month + '월 후상담 값은 게시 자료에 없습니다.') + '<p>' + esc('주간보고에는 최근 ' + T.rows.length + '개 회차(' + T.rows[0][0] + '~' + last[0] + ')가 있습니다.') + '</p>' + sr : null;
      var A = M.reduce(function (z, r) { return z + r[k4]; }, 0), B = M.reduce(function (z, r) { return z + r[k1]; }, 0);
      return qx_reports_head(w.month + '월 후상담 낙찰은 ' + M.length + '개 회차(' + M[0][0] + (M.length > 1 ? '~' + M[M.length - 1][0] : '') + ') 합계 ' + n0(A) + '대로, 전체 낙찰 ' + n0(B) + '대의 ' + p1(A / B * 100) + '입니다.') + table(['경매일', '후상담 낙찰(대)', '낙찰 중 후상담 비중(%)', '끌어올린 폭(%p)'], M.slice().reverse().map(function (r) { return [r[0], r[k4], r[k5], '+' + r[k7].toFixed(1)]; }), [0, 0, 'p', 0]) + (M.length < al.length ? '<p class="cbkc">' + esc(w.month + '월 ' + al.length + '개 회차 중 게시된 회차만 더한 값') + '</p>' : '') + sr;
    }
    if (w.wk && w.r) { var d = md0(w.r), y = String(x).replace(/(?:20\d\d\s*년\s*)?(?:1[0-2]|[1-9])\s*월\s*(?:의|제)?\s*(?:[1-6]\s*(?:주차|째\s*주|번째\s*주)|(?:첫|둘|두|셋|세|넷|네|다섯)\s*(?:째|번째)?\s*주)/, d + ' '), h = ansTalk(y); return h || null; }
    if (w.wk && w.up) return tk(w.wk + '(' + nextAuc().t + ')는 아직 경매 전이라 후상담 실적이 없습니다. 최근 회차는 "이번 주 후상담"으로 물어봐 주세요.');
    return null;
  }

  /* ---- 화요일 예상과 실제(예측통계 정기점검) ---- */
  function qx_reports_predRow(ln) {   // 회차별 성적 한 줄 → {d, n, k, g: [예상, 실제], ek, eg, en}
    var c = cells(ln), pr = function (v) { var m = String(v || '').match(/([\d,.]+) \/ ([\d,.]+)/); return m ? [m[1], m[2]] : null; }, er = function (v) { return (String(v || '').match(/[+\-]?[\d.]+%/) || [''])[0]; };
    return { iso: ln.slice(0, 10), ex: /예측 제외/.test(c[0]), n: pr(c[1]), k: pr(c[3]), g: pr(c[6]), en: er(c[2]), ek: er(c[4]), eg: er(c[7]) };
  }
  function qx_reports_predAll() { return predL().filter(function (l) { return /^\d{4}-\d\d-\d\d\(\d\d-\d\d\)/.test(l); }).map(qx_reports_predRow); }
  function qx_reports_pred(x) {
    var s = String(x).replace(/\s+/g, ''); if (!/예상|예측|오차/.test(s)) return null;
    var cmp = /확정|실제|실적|오차|틀[렸리린]|맞[았았는]|맞췄|차이|비교|빗나|결과|대비/.test(s), was = /매출|이익|낙찰|출품|얼마|몇대|몇억/.test(s); if (!cmp && !was) return null;
    if (/재고|공매|후상담|수출|내수|최근\d|평균|추이|일보(?!다)|주보(?!다)|월보(?!다)|일간|주간|월간|오더|수수료|누적|국가|차종|경매장|시장/i.test(s)) return null;
    var w = qx_reports_when(x), LD = lastDate(), LY = +LD.slice(0, 4), sr = src('일간보고 예측통계 정기점검 회차별 성적(화요일 일간보고 예상 대비)'); if (w.up || w.month || (w.yr && w.yr !== LY)) return null;
    var tm = teamsHit(x).length || /팀별|팀마다/.test(s); if (!tm && /팀(?!장)/.test(s)) return null;
    var P = qx_reports_predAll(); if (!P.length) return null;
    // '지난 경매 매출이익 예상 대비 확정'처럼 상대 표현이면 끝난 두 회차를 함께
    if ((w.now || w.prev) && /이번|금주/.test(s) && /지난|저번|전주/.test(s)) return null;
    if (!w.md && !w.wk && (w.now || w.prev) && !(w.r && (w.prev || cmp || /였|었|했|봤/.test(s)) && !(cmp && !tm && /매출|이익/.test(s) && !/낙찰|출품/.test(s)))) {
      if (!cmp || tm || !/매출|이익/.test(s) || /낙찰|출품/.test(s)) return null; var D = P.filter(function (r) { return r.g && r.iso <= LD; }).slice(-2).reverse(); if (!D.length) return null; if (w.prev && D[1]) D.reverse();
      return qx_reports_head(D.map(function (r) { return md(r.iso) + ' 매출이익은 예상 ' + r.g[0] + '억원 · 재무 추정 ' + r.g[1] + '억원(오차 ' + r.eg + ')'; }).join(', ') + '입니다.') + table(['경매일', '매출이익 예상(억원)', '재무 추정(억원)', '오차'], D.map(function (r) { return [md(r.iso), r.g[0] + '억원', r.g[1] + '억원', r.eg]; })) + '<p class="cbkc">예상 = 경매 전날(화요일) 일간보고 · 목표 오차 3% 미만</p>' + sr;
    }
    if (!(w.md || w.wk || w.r)) return null; var note = '', day = w.r ? w.r[0] : '';
    if (!day && w.md) { var iso = LY + '-' + ('0' + w.md[0]).slice(-2) + '-' + ('0' + w.md[1]).slice(-2); if (iso > LD) return null; if (P.some(function (r) { return r.iso === iso; })) day = iso; else { var nr = null, bd = 4 * 864e5; rounds().forEach(function (r) { var z = Math.abs(Date.parse(r[0]) - Date.parse(iso)); if (z < bd) { bd = z; nr = r[0]; } }); if (!nr) return null; day = nr; note = tk(w.md[0] + '/' + w.md[1] + '은 경매일이 아니라 가장 가까운 ' + md(nr) + ' 경매로 답합니다.'); } }
    if (!day) return null; var o = P.filter(function (r) { return r.iso === day; })[0], first = P.map(function (r) { return r.iso; }).sort()[0];
    if (!o) return day < first ? note + tk(md(day) + ' 예상과 실제 비교는 게시 자료에 없습니다. 회차별 성적 표는 ' + md(first) + ' 회차부터 있습니다.') + sr : null;
    var n = o.n, k = o.k, g = o.g, ek = o.ek, eg = o.eg; if (!k && !g) return null; if (tm) note += tk('팀별 예상과 확정 비교는 게시 자료에 없어 전사 값으로 답합니다.');
    var dw = function (e) { return /^-/.test(e) ? '예상이 실제보다 낮음' : /^\+?0(?:\.0+)?%$/.test(e) ? '차이 없음' : '예상이 실제보다 높음'; }, onG = /매출|이익/.test(s) && !/낙찰/.test(s), onK = /낙찰/.test(s) && !/매출|이익/.test(s), d = md(day);
    var hg = g ? '매출이익 예상 ' + g[0] + '억원 · 재무 추정 ' + g[1] + '억원(오차 ' + eg + ')' : '매출이익은 재무 추정 전', hk = k ? '낙찰 예상 ' + k[0] + '대 · 실제 ' + k[1] + '대(오차 ' + ek + ')' : '';
    var cd = []; if (k) cd.push(['낙찰대수', k[0] + ' / ' + k[1] + '대', ek, dw(ek), 'nt']); if (g) cd.push(['매출이익', g[0] + ' / ' + g[1] + '억원', eg, dw(eg), 'nt']); if (n) cd.push(['출품대수', n[0] + ' / ' + n[1] + '대', o.en, '', 'nt']); if (onG && g) cd.unshift(cd.splice(k ? 1 : 0, 1)[0]);
    var cap = '예상 / 실제 순 · 목표 오차 3% 미만' + (o.ex ? ' · 예측 평가에서 제외한 회차' : ''), why = '';
    if (n && k) { var r0 = qx_reports_n(k[0]) / qx_reports_n(n[0]) * 100, r1 = qx_reports_n(k[1]) / qx_reports_n(n[1]) * 100; r0 = Math.round(r0 * 10) / 10; r1 = Math.round(r1 * 10) / 10; why = '낙찰률은 예상 ' + p1(r0) + ' · 실제 ' + p1(r1) + '(' + dP(r1, r0) + ')'; if (g) why += ', 낙찰 1대당 매출이익은 예상 ' + (qx_reports_n(g[0]) * 10000 / qx_reports_n(k[0])).toFixed(1) + '만원 · 확정 ' + (qx_reports_n(g[1]) * 10000 / qx_reports_n(k[1])).toFixed(1) + '만원'; }
    return note + qx_reports_head(d + ' ' + (onG ? hg : onK && hk ? hk : (hk ? hk + ', ' : '') + hg) + '입니다.') + kp(d + ' 경매 · 화요일 예상 대비', cd, cap) + (why && /왜|이유|원인|틀/.test(s) ? '<p>' + esc('차이가 난 항목: ' + why + '입니다.') + '</p>' : '') + sr;
  }

  /* ---- 예상 매출이익 산출 근거 ---- */
  function qx_reports_calc(x) {
    var s = String(x).replace(/\s+/g, ''), L = linesOf('일간보고'), i = L.findIndex(function (l) { return /^항목 · 금액\s*\(억원\) · 산출 근거/.test(l); }), X0 = i < 0 && (L.slice(0, 40).join('\n').match(/^매출이익 예상 \(전사 매출이익\) · 범위 ([\d.]+~[\d.]+)억원\s*([\d.]+) \/ ([\d.]+)억원/m) || null); if (i < 0 && !X0) return null;   /* 2026-12-30 일간보고에서 산출 근거 탭을 뺌(추이 탭으로 교체): 예상 · 범위 · 목표만 답함 */
    var how = /어떻게(?:계산|산출|나온|나왔|구한|구했|잡은|잡았|만든|된)|(?:계산|산출)(?:근거|방법|방식|식|내역|과정|했|한)|산식|뭘로계산|근거/.test(s), est = /예상|예측|잡[았은]|봤|뺐|빼[고는]|뺀|반영|넣[었은]|들어[갔간가]|포함/.test(s), ask = /얼마|금액|몇억|몇만|몇원/.test(s) || est, IT = null;
    var no = /기준|요율|1대당|대당|신청|방법|공매|후상담|성약|목표|누적|작년|올해|이번달|지난달|매출액|수수료매출|주보(?!다)|주간|월보(?!다)|월간|확정|실적|오더|업체별|매칭|회원/.test(s) || /\d월(?!말)/.test(s), sg = /상품(?:매출총)?이익/.test(s) && est;
    if (!no && sg) IT = /플랫폼/.test(s) ? /^플랫폼매입 상품/ : /법인/.test(s) ? /^법인영업 상품/ : null;
    if (!no && !teamsHit(x).length) IT = /성능점검/.test(s) && /수수료|비용|얼마|금액/.test(s) ? /성능점검/ : /매도비/.test(s) && ask ? /^매도비/ : /에누리/.test(s) && ask ? /에누리/ : /상품마진/.test(s) && ask ? /상품마진/ : /(?:연회비|진단비|잔가보장|탁송|치장)/.test(s) && est && /예상|매출이익|잡|봤|넣|반영/.test(s) ? /연회비|진단비/ : /수수료/.test(s) && est && /예상|예측|잡[았은]|봤/.test(s) && !/매출이익예상산출/.test(s) ? /^경매 수수료/ : null;
    if (!IT && !(how && /이익|억/.test(s))) return null;
    if (!IT && (/낙찰대수|낙찰예상|영업이익|누적|팀|fc|출품영업|법인영업|플랫폼|시너지|월말|재고|인센티브|주보(?!다)|주간|월보(?!다)|월간|수수료매출|공매|후상담|오더/i.test(s) || /\d월(?!말)/.test(s))) return null;
    var P = {}, it = []; for (var j = i + 1; j < L.length; j++) { var m = L[j].match(/^(.+?) · ([+−\-]?[\d.]+)(?: ·|$)\s*(.*)$/); if (!m || X0) break; var v = qx_reports_n(m[2].replace(/^\+/, '')); if (/^①/.test(m[1])) P.a = m[2]; else if (/^②/.test(m[1])) P.b = m[2]; else if (/^예상 전사/.test(m[1])) { P.t = m[2]; break; } else it.push([m[1], v, m[3]]); }
    if (X0) P.t = X0[2]; if (!P.t || (!X0 && !it.length)) return null;
    var na = L.slice(0, 6).join(' ').match(/경매일 (\d+\/\d+)/), day = na ? na[1] : '', base = qx_reports_base(), sr = src('일간보고 전사 매출이익 산출 근거(' + base + ' 기준)'), w = qx_reports_when(x);
    var x0a = X0 ? '<p>' + esc('예상 범위는 ' + X0[1] + '억원, 목표는 ' + X0[3] + '억원입니다. 항목별 산출 근거는 일간보고에 싣지 않습니다.') + '</p>' : ''; if (X0) sr = src('일간보고 매출이익 예상(' + base + ' 기준)');
    if (IT && X0) return (w.md && w.md.join('/') !== day) || ((w.wk || w.prev || w.now) && !w.up) ? null : qx_reports_head('매출이익 예상의 항목별 금액은 게시하지 않습니다.') + '<p>' + esc(day + ' 경매 예상 매출이익은 ' + P.t + '억원, 범위는 ' + X0[1] + '억원, 목표는 ' + X0[3] + '억원입니다.') + '</p>' + sr;
    if (IT) { if (w.md && w.md.join('/') !== day) return null; if ((w.wk || w.prev || w.now) && !w.up) return null; var g = it.filter(function (r) { return IT.test(r[0]); })[0]; if (!g) return null; var gn = (g[2].match(/출품 [\d,]+대/) || [''])[0], nm = g[0].replace(/\s*\([^)]*\)\s*/g, ''), am0 = (g[1] < 0 ? '▼' : '+') + Math.abs(g[1]).toFixed(3) + '억원';
      return qx_reports_head(day + ' 경매 매출이익 예상에 반영된 ' + qx_reports_jo(nm, '은', '는') + ' ' + am0 + '입니다' + (gn ? '(' + (/성능/.test(nm) ? '실시 ' : '') + gn + ' 기준)' : '') + '.') + '<p>' + esc((g[1] < 0 ? '매출이익에서 빼는 항목이며, ' : '매출이익에 더하는 항목이며, ') + '항목별 산식 합계는 ' + (P.a || P.t) + '억원, 예상 매출이익은 ' + P.t + '억원입니다.') + '</p>' + sr; }
    var amX = '', am = (s.match(/(\d+\.\d+)억/) || [])[1], byAm = !!am, dg = am ? am.split('.')[1].length : 0, near = function (v) { return Math.abs(+am - qx_reports_n(v)) < 0.004; }, rnd = function (v) { return dg === 1 && Math.abs(Math.round(qx_reports_n(v) * 10) / 10 - +am) < 0.004; };
    if (am && !near(P.t)) {
      var PR = qx_reports_predAll().filter(function (r) { return r.g && r.iso <= lastDate(); }).reverse(), nxt = /예상|예측|다음|이번(?:회차|경매|에)/.test(s), tail = X0 ? '항목별 금액은 게시하지 않습니다. 다음 경매(' + day + ') 예상은 ' + P.t + '억원입니다.' : '항목별 금액은 다음 경매(' + day + ') 예상 ' + P.t + '억원에 대해서만 게시돼 있습니다.';
      if (rnd(P.t) && (nxt || !PR.some(function (r) { return rnd(r.g[1]); }))) am = null;   // 2.2억 = 2.19억원을 반올림해 말한 경우
      else {
        var W = linesOf('주간보고'), wl = W.filter(function (l) { return /^\d+월 \d주차 매출이익 [\d.]+억원/.test(l); })[0], wm = wl && wl.match(/^(\d+월 \d주차) 매출이익 ([\d.]+)억원/), hit = PR.filter(function (r) { return near(r.g[1]); })[0], pre = !hit && PR.filter(function (r) { return near(r.g[0]); })[0], cu = null, ci = W.findIndex(function (l) { return /^\d+월 누적\s*\(실적/.test(l); }); if (!hit && !pre) hit = PR.filter(function (r) { return rnd(r.g[1]); })[0];
        if (ci >= 0) for (var z = ci + 1; z < Math.min(ci + 8, W.length); z++) { var cm = W[z].match(/^매출이익\s*\(재무 (?:확정|추정)\)([\d.]+) \/ ([\d.]+)억원/); if (cm) { cu = [W[ci].match(/^\d+월/)[0], cm[1], cm[2]]; break; } }
        if (wm && near(wm[2])) { var we = W.join(' ').match(/확정 전 예상 ([\d.]+)억원, 재무 (?:확정|추정)/); return qx_reports_head(am + '억원은 ' + wm[1] + ' 매출이익으로, 재무회계팀의 주간 추정 값입니다.') + '<p>' + esc((we ? '확정 전 예상은 ' + we[1] + '억원이었습니다. ' : '') + '' + tail) + '</p>' + src('주간보고 ' + wm[1]); }
        var wo = function (r) { var q = rounds().filter(function (z) { return z[0] === r.iso; })[0]; return q ? weekOrd(q) : ''; };
        if (hit) return qx_reports_head((near(hit.g[1]) ? am + '억원은 ' : am + '억원에 맞는 값은 ') + wo(hit) + '(' + md(hit.iso) + ' 경매) 매출이익' + (near(hit.g[1]) ? '으로' : ' ' + hit.g[1] + '억원으로') + ', 재무회계팀이 주간으로 확정한 값입니다.') + '<p>' + esc('경매 전날 예상은 ' + hit.g[0] + '억원이었습니다(오차 ' + hit.eg + '). ' + tail) + '</p>' + src('일간보고 예측통계 정기점검 회차별 성적(매출이익 예상 / 재무 추정)');
        if (pre) return qx_reports_head(am + '억원은 ' + md(pre.iso) + ' 경매의 매출이익 예상(경매 전날 일간보고)입니다. 재무 추정은 ' + pre.g[1] + '억원입니다.') + '<p>' + esc('' + tail) + '</p>' + src('일간보고 예측통계 정기점검 회차별 성적(매출이익 예상 / 재무 추정)');
        if (cu && near(cu[1])) return qx_reports_head(am + '억원은 ' + cu[0] + ' 누적 매출이익(재무 추정)으로, 월 목표 ' + cu[2] + '억원의 ' + p1(+cu[1] / +cu[2] * 100) + '입니다.') + '<p>' + esc('회차별 재무 주간 추정 매출이익을 더한 값입니다. ' + tail) + '</p>' + src('주간보고 월 누적');
        if (how && !w.md && !w.month && !w.wk && !/작년|재작년|20\d\d/.test(s)) { amX = am; am = null; } else return null;
      }
    }
    if (!byAm && !/예상|예측/.test(s)) return null;
    if ((w.md && w.md.join('/') !== day) || w.month || (w.wk && !w.up)) return null;
    if (X0) return (amX ? '<p>' + esc(amX + '억원은 지금 게시된 값에 없습니다.') + '</p>' : '') + qx_reports_head(day + ' 경매 예상 매출이익은 ' + P.t + '억원입니다.') + x0a + sr;
    var av = P.a && P.b && Math.abs((+P.a + +P.b) / 2 - +P.t) < 0.0061;
    return (amX ? '<p>' + esc(amX + '억원은 지금 게시된 값에 없습니다. 게시된 ' + day + ' 예상은 ' + P.t + '억원(' + base + ' 일간보고)이라 그 근거를 보여 드립니다.') + '</p>' : '') + qx_reports_head(day + ' 예상 전사 매출이익 ' + P.t + '억원은 ' + (P.a && P.b ? '① 항목별 산식 합계 ' + P.a + '억원과 ② 바텀업 회귀식 ' + P.b + '억원' + (av ? '의 평균입니다.' : '을 결합한 값입니다.') : '항목별 산식 합계입니다.')) +
      '<p>' + esc('항목별 산식 합계 ' + (P.a || P.t) + '억원의 내역입니다.') + '</p>' + table(['항목', '금액(억원)'], it.slice(0, 10).map(function (r) { return [r[0], (r[1] < 0 ? '▼' : '+') + Math.abs(r[1]).toFixed(3)]; })) + '<p class="cbkc">② 바텀업 회귀식 = 재무 확정 실적에 맞춘 통계식 · 항목별 계산 기준은 일간보고 산출 근거 표에 있습니다.</p>' + sr;
  }

  /* ---- 재고 자산: 날짜별 · 매입 구분별 · 기간별 ---- */
  function qx_reports_inv(doc) {
    var L = linesOf(doc), best = null;
    for (var i = 0; i < L.length; i++) if (/^매입 구분\s*\(억원\)/.test(L[i])) {
      var h = L[i], j = i + 1; while (j < L.length && j < i + 25 && !/^출품영업/.test(L[j])) h += ' ' + L[j++];
      var ds = h.match(/\d{1,2}\/\d{1,2}/g) || [], R = {}, n = null;
      for (; j < L.length; j++) { var c = cells(L[j]); if (c.length !== ds.length + 1) break; if (/^재고 대수/.test(c[0])) { n = c.slice(1); break; } R[c[0]] = c.slice(1); }
      if (n && R['합계'] && (!best || ds.length > best.ds.length)) best = { ds: ds, R: R, n: n };
    }
    return best;
  }
  function qx_reports_cat(x) { var s = String(x).replace(/\s+/g, ''); return /출품영업/.test(s) ? '출품영업' : /(^|[^a-z])fc([^a-z]|$)|에프씨/i.test(s) ? 'FC' : /플랫폼|플매/.test(s) ? '플랫폼매입' : /법인/.test(s) ? '법인영업' : /소매/.test(s) ? '소매판매' : ''; }
  function qx_reports_age(L, re) {   // 재고 기간별 표 → [이름, 대수, 원가, 비중, 아래, 위]
    var i = L.findIndex(function (l) { return re.test(l); }), t = i < 0 ? null : qx_reports_tb(L, /^재고 기간 · 재고\s*\(대\) · 원가\s*\(억원\)/, i); if (!t) return null;
    var rs = t.rows.filter(function (r) { return !/합계/.test(r[0]); }).map(function (r) { var m = r[0].match(/^(\d+)일 이하$/) || r[0].match(/^(\d+)~(\d+)일$/) || r[0].match(/^(\d+)일 초과$/); if (!m) return null; var lo = /이하/.test(r[0]) ? 0 : /초과/.test(r[0]) ? +m[1] + 1 : +m[1], hi = /이하/.test(r[0]) ? +m[1] : /초과/.test(r[0]) ? 9999 : +m[2]; return [r[0], qx_reports_n(r[1]), r[2], qx_reports_n(r[3]), lo, hi]; }).filter(Boolean);
    return rs.length >= 3 ? rs : null;
  }
  function qx_reports_days(s) {   // 재고 보유 기간 표현 → {a 아래 날, b 위 날, dir: '>' 초과 · '<' 이하 · '=' 구간}. '두 달 넘은' · '8~30일' · '90일 넘은'
    var KO = { '한': 1, '두': 2, '세': 3, '석': 3, '네': 4, '넉': 4, '다섯': 5, '여섯': 6 }, m;
    if ((m = s.match(/(?:^|[^월\d\/])(\d{1,3})일?(?:~|-|–|에서|부터)(\d{1,3})일/)) && +m[1] < +m[2]) return { a: +m[1], b: +m[2], dir: '=' };
    var up = '(?:이|을|도|가)?(?:넘|초과|이상|지난|지나|된|묵)', dn = '(?:이|을|도)?(?:이하|이내|안에|안된|안넘|미만)', get = function (t) { return (m = s.match(new RegExp('(?:^|[^월\\d\\/])(\\d{1,3})일' + t))) ? +m[1] : (m = s.match(new RegExp('(\\d{1,2}|한|두|세|석|네|넉|다섯|여섯)(?:개월|달)' + t))) ? (KO[m[1]] || +m[1]) * 30 : 0; }, d;
    if ((d = get(dn))) return { a: d, dir: '<' }; if ((d = get(up))) return { a: d, dir: '>' }; return null;
  }
  function qx_reports_ageAns(rs, when, s, sr) {
    var N = rs.reduce(function (a, r) { return a + r[1]; }, 0), W = rs.reduce(function (a, r) { return a + qx_reports_n(r[2]); }, 0), D = qx_reports_days(s), sum = function (f) { var a = rs.filter(f); return [a.reduce(function (z, r) { return z + r[1]; }, 0), a.reduce(function (z, r) { return z + qx_reports_n(r[2]); }, 0)]; }, h = '', note = '';
    var tb = table(['재고 기간', '재고(대)', '원가(억원)', '비중(%)'], rs.map(function (r) { return [r[0], r[1], r[2], r[3]]; }), [0, 0, 0, 'p']), ends = rs.map(function (r) { return r[5]; }).filter(function (v) { return v < 9999; }), say = function (nm, q) { return '매입 뒤 ' + nm + ' 재고는 ' + n0(q[0]) + '대 · ' + q[1].toFixed(2) + '억원입니다(' + when + ', 전체 ' + n0(N) + '대의 ' + p1(N ? q[0] / N * 100 : 0) + ').'; };
    if (D && D.dir === '=') { var A = rs.filter(function (r) { return r[4] >= D.a - 1 && r[5] <= D.b; }), ok1 = A.length && Math.abs(A[0][4] - D.a) <= 1 && A[A.length - 1][5] === D.b; if (ok1) h = say(A.length === 1 ? A[0][0] : A[0][4] + '~' + D.b + '일', sum(function (r) { return A.indexOf(r) >= 0; })); }
    else if (D && ends.indexOf(D.a) >= 0) { var dn = D.dir === '<'; h = say(D.a + '일' + (dn ? ' 이하인' : '을 넘은'), sum(dn ? function (r) { return r[5] <= D.a; } : function (r) { return r[4] > D.a; })); }
    if (D && !h) note = tk('재고 기간은 ' + ends.join(' · ') + '일을 경계로만 게시돼 ' + (D.dir === '=' ? D.a + '~' + D.b : D.a) + '일 기준 값은 없습니다. 게시된 구간으로 답합니다.');
    if (!h) { var a = sum(function (r) { return r[5] <= 30; }), b = sum(function (r) { return r[4] > 60; }); h = 'ERP 재고 ' + n0(N) + '대 · ' + W.toFixed(2) + '억원 중 매입 뒤 30일 이하가 ' + n0(a[0]) + '대(' + p1(a[0] / N * 100) + '), 60일을 넘은 차량이 ' + n0(b[0]) + '대입니다(' + when + ').'; }
    return note + qx_reports_head(h) + tb + sr;
  }
  function qx_reports_val(x) {   // 날짜를 집은 재무 재고 평가액(주간보고 재고 탭)
    var s = String(x).replace(/\s+/g, ''); if (!/평가액/.test(s) || /예상|예측|목표|월말|연말|왜|이유|차이/.test(s)) return null; var w = qx_reports_when(x); if (!w.r || w.yr) return null;
    var get = function (L) { for (var i = 0; i < L.length; i++) { var m = L[i].match(/^ERP 재고 (\d+\/\d+) ([\d,]+)대 · ([\d.]+)억원 \/ (\d+\/\d+) ([\d,]+)대 · ([\d.]+)억원.*재무 재고 평가액 ([\d.]+) \/ ([\d.]+)억원/); if (m) return m; } return null; };
    var out = function (d, v, d2, v2, e, nm) { return qx_reports_head(d + ' 재무 재고 평가액은 ' + v + '억원입니다(' + d2 + ' ' + v2 + '억원).') + kp('재무 재고 평가액 · ' + d, [['재무 재고 평가액', v + '억원', '', '', 'nt'], ['같은 날 ERP 재고', e + '억원', '', '매입원가', 'nt']]) + src(nm + ' 재고 탭'); };
    var c = get(linesOf('주간보고')), key = (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)); if (!c) return null; if (key === c[4]) return out(c[4], c[8], c[1], c[7], c[6], '주간보고 ' + qx_reports_wkday(linesOf('주간보고')).wk);
    return qx_reports_week(w.r, function (L, nm) { var m = get(L); return m ? out(m[1], m[7], m[4], m[8], m[3], nm) : null; }, '재무 재고 평가액');
  }
  function qx_reports_invAt(T, d) {   // 날짜 'M/D'의 재고가 있는 표(일간 → 주간 → 월간). 월간보고의 예측 칸은 쓰지 않음
    var h = null; ['일간보고', '주간보고', '월간보고'].forEach(function (n) { if (h) return; var t = n === '일간보고' ? T : qx_reports_inv(n), i = t ? t.ds.indexOf(d) : -1; if (i >= 0 && !(n === '월간보고' && !/\d/.test(t.n[i]))) h = { t: t, i: i, d: n, p: !/\d/.test(t.n[i]) }; }); return h;
  }
  function qx_reports_stock(x) {
    var s = String(x).replace(/\s+/g, ''); if (!/재고/.test(s) || /재고없|유찰|판정|가격조정|회원부족|가이드|희망가|기준낙찰가|kai|카이(?!엔)|라이브|코인중|오토셀카|공매|낙찰|재출품|초회|평가액|차종|모델|연식|등급|사고|매치업|match|매칭|오더|수출|내수|업체|상사|출품처|출품(?!영업|대행)|시너지|인증|일보(?!다)|주보(?!다)|월보(?!다)|보고|목표|줄여|줄이|평균|회전|매각/i.test(s)) return null;
    var w = qx_reports_when(x), LY = +lastDate().slice(0, 4), cat = qx_reports_cat(x), base = qx_reports_base(), xd0 = String(x), xd = xd0.replace(/\d{1,2}\s*[\/월]\s*\d{1,2}\s*일?(?:\s*에)?|\d{1,2}\s*월/g, ' '); if (w.yr && w.yr !== LY) return null; var na0 = nextAuc();
    if (w.month === +lastDate().slice(5, 7) && qx_reports_days(s)) w.month = 0;
    var T = qx_reports_inv('일간보고'); if (!T || !base) return null;
    try { var cz = xd.replace(/재고|기간별|자산|대수|원가|금액|매입|구분별|예측|예상|얼마\S*|현재|지금/g, ' '); if (!cat && carsHit(cz)) return null; } catch (e) {}
    // 기간별
    if (/기간별|기간대별|보유기간|며칠|날수|경과일/.test(s) || qx_reports_days(s)) {
      if (cat) return null;
      if (w.month) { var LM = linesOf('월간보고'), am = qx_reports_age(LM, new RegExp('^재고 기간별 ' + w.month + '\\/\\d+ 마감')), mm = LM.join(' ').match(/재고 기간별 (\d+\/\d+) 마감/); return am && mm ? qx_reports_ageAns(am, mm[1] + ' 월말 기준', s, src('월간보고 재고 탭(' + w.month + '월 마감)')) : null; }
      if (w.up && w.md) return null;
      if (w.md && !w.r) return null;
      if (w.r && (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)) !== base) return qx_reports_week(w.r, function (L, nm) { var k = L.join(' ').match(/재고 기간별 (\d+\/\d+) 마감/), a = k && qx_reports_age(L, /^재고 기간별 \d+\/\d+ 마감/); return a ? qx_reports_ageAns(a, k[1] + ' 경매일 마감 기준', s, src(nm + ' 재고 탭')) : null; }, '재고 기간별 값');
      var a0 = qx_reports_age(linesOf('일간보고'), /^재고 기간 · 재고\s*\(대\) · 원가/); return a0 ? qx_reports_ageAns(a0, base + ' 기준', s, src('일간보고 재고 자산 현황(' + base + ' 기준)')) : null;
    }
    var row = function (t) { for (var k in t.R) if (cat ? k.indexOf(cat) === 0 : k === '합계') return t.R[k]; return null; }, V = row(T); if (!V) return null;
    var lab = cat ? cat + ' 재고 원가' : 'ERP 재고', isP = function (t, i) { return !/\d/.test(t.n[i]); }, cur = -1; T.ds.forEach(function (d, i) { if (!isP(T, i)) cur = i; }); if (cur < 0) return null;
    // 두 날짜 비교
    var dd = [], dm, rg = /(?:^|[^\d.\/])(1[0-2]|0?[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|0?[1-9])(?![\d\/])/g; while ((dm = rg.exec(xd0))) { var k0 = (+dm[1]) + '/' + (+dm[2]); if (dd.indexOf(k0) < 0) dd.push(k0); rg.lastIndex = dm.index + dm[0].length; }
    if (dd.length === 2) {
      var v2 = dd.map(function (d) { var h = qx_reports_invAt(T, d); return h && row(h.t) ? [d, row(h.t)[h.i], h.t.n[h.i], h.p, h.d] : null; }), ms = dd.filter(function (d, i) { return !v2[i]; });
      if (ms.length === 2) return null; if (ms.length) { var ok2 = v2[0] || v2[1]; return tk(ms[0] + ' 재고는 게시 표에 없어 두 날짜를 비교하지 못합니다.') + qx_reports_head(ok2[0] + ' ' + lab + (ok2[3] ? ' 예측은 ' : '는 ') + (cat || ok2[3] ? '' : ok2[2] + '대 · ') + ok2[1] + '억원입니다(매입원가).') + src(ok2[4] + ' 재고 자산(매입 구분별 재고 원가)'); }
      var od = v2.slice().sort(function (a, b) { var p = a[0].split('/'), q = b[0].split('/'); return p[0] - q[0] || p[1] - q[1]; }), df0 = qx_reports_n(od[1][1]) - qx_reports_n(od[0][1]), dn0 = !cat && !od[0][3] && !od[1][3] ? qx_reports_n(od[1][2]) - qx_reports_n(od[0][2]) : null, tx = function (o) { return o[0] + (o[3] ? ' 예측 ' : ' ') + (cat || o[3] ? '' : o[2] + '대 · ') + o[1] + '억원'; };
      return qx_reports_head(lab + '는 ' + tx(od[0]) + ', ' + tx(od[1]) + '입니다(' + (df0 >= 0 ? '+' : '▼') + Math.abs(df0).toFixed(2) + '억원' + (dn0 === null ? '' : ', ' + (dn0 >= 0 ? '+' : '▼') + n0(Math.abs(dn0)) + '대') + ').') + kp((cat || '전체') + ' 재고 원가 비교(매입원가)', od.map(function (o) { return [o[0] + (o[3] ? ' 예측' : ''), o[1] + '억원', '', cat || o[3] ? '' : o[2] + '대', 'nt']; }), '재고는 경매 전날 높고 경매일 뒤 낮아지므로 같은 요일끼리 비교하는 편이 정확함') + src(od[0][4] + (od[0][4] === od[1][4] ? '' : ' · ' + od[1][4]) + ' 재고 자산(매입 구분별 재고 원가)');
    }
    if (dd.length > 2) return null;
    // 날짜를 집은 질문. '다음 경매 · 다음 주'는 다음 경매일 예측
    if ((w.md || (w.wk && (w.r || w.up)) || ((w.next || (w.up && !w.md && !w.wk && /예상|예측|될까|남[을아는]/.test(s))) && na0)) && !/늘|줄었|비교|대비|차이/.test(s)) {
      var na = nextAuc(), key = w.r ? (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)) : w.up && na ? na.mo + '/' + na.dd : w.md[0] + '/' + w.md[1], hit = null, near = '';
      ['일간보고', '주간보고', '월간보고'].forEach(function (d) { if (hit) return; var t = d === '일간보고' ? T : qx_reports_inv(d), i = t ? t.ds.indexOf(key) : -1; if (i >= 0 && row(t) && !(d === '월간보고' && isP(t, i))) hit = { t: t, i: i, d: d, v: row(t)[i] }; });
      var K = linesOf('주간보고').join(' '), wp = K.match(new RegExp(' ' + key.replace('/', '\\/') + '\\((?:경매|연말|월말)\\) ([\\d.]+)억원\\(범위 ([\\d.]+~[\\d.]+)\\)')), wb = K.match(/예측\(점선, (\d+\/\d+) 기준\)/), dp = linesOf('일간보고').join(' ').match(new RegExp('예측\\(점선\\): ' + key.replace('/', '\\/') + ' 월말 ([\\d.]+)억원\\(범위 ([\\d.]+~[\\d.]+)\\)'));
      if (hit && isP(hit.t, hit.i)) { var c2 = [[key + ' 예측', hit.v + '억원', '', hit.d + ' ' + (hit.d === '일간보고' ? base : wb ? wb[1] : '') + ' 기준' + (dp && !cat ? ' · 범위 ' + dp[2] + '억원' : ''), 'nt'], [T.ds[cur] + ' 현재', V[cur] + '억원', '', cat ? '' : T.n[cur] + '대', 'nt']]; if (wp && wb && !cat && hit.d === '일간보고') c2.push(['주간보고 예측', wp[1] + '억원', '', wb[1] + ' 기준 · 범위 ' + wp[2] + '억원', 'nt']);
        return qx_reports_head(key + ' ' + lab + ' 예측은 ' + hit.v + '억원입니다(매입원가, ' + (hit.d === '일간보고' ? base : wb ? wb[1] : '') + ' 기준).') + kp(key + ' 재고 자산 예측', c2, '예측은 금액만 게시되며 대수 예측은 없습니다.') + src(hit.d + ' 재고 자산(매입 구분별 일자별 재고 원가)'); }
      if (!hit && !w.r) { var pd = T.ds.filter(function (d, i) { var p = d.split('/'); return !isP(T, i) && (+p[0] < w.md[0] || (+p[0] === w.md[0] && +p[1] < w.md[1])); }).pop(), pp = pd && pd.split('/'); if (pd && !w.up && Math.abs(new Date(Date.UTC(LY, w.md[0] - 1, w.md[1])) - new Date(Date.UTC(LY, +pp[0] - 1, +pp[1]))) <= 4 * 864e5 && new Date(Date.UTC(LY, w.md[0] - 1, w.md[1])) <= new Date(Date.now() + 9 * 36e5)) { var ip = T.ds.indexOf(pd); near = key + ' 값은 게시돼 있지 않아 가장 가까운 앞 영업일 ' + pd + ' 값으로 답합니다.'; hit = { t: T, i: ip, d: '일간보고', v: V[ip] }; key = pd; } }
      if (hit) { var n1 = hit.t.n[hit.i]; return (near ? tk(near) : '') + qx_reports_head(key + ' ' + lab + '는 ' + (cat ? hit.v + '억원입니다(매입원가).' : n1 + '대 · ' + hit.v + '억원입니다(매입원가, 그날 마감 기준).')) + kp('재고 자산 · ' + key, (cat ? [] : [['재고 대수', n1 + '대', '', '', 'nt']]).concat([['재고 원가', hit.v + '억원', '', cat ? '전체 ' + hit.t.R['합계'][hit.i] + '억원 중' : '', 'nt']]).concat(key !== T.ds[cur] ? [[T.ds[cur] + ' 현재', V[cur] + '억원', '', cat ? '' : T.n[cur] + '대', 'nt']] : [])) + src(hit.d + ' 재고 자산(매입 구분별 재고 원가)'); }
      if (cat || w.up) return null;
      return loadArc().then(function (A) { var iso = LY + '-' + ('0' + key.split('/')[0]).slice(-2) + '-' + ('0' + key.split('/')[1]).slice(-2), a = A.docs.filter(function (d) { return d.name === '일간보고 보관본 ' + iso; })[0], m = a && a.text.match(/ERP 재고 ([\d,]+)대 · ([\d.]+)억원/), fs = (qx_reports_inv('월간보고') || T).ds[0];
        return m ? qx_reports_head(key + ' ERP 재고는 ' + m[1] + '대 · ' + m[2] + '억원입니다(매입원가).') + src('일간보고 보관본 ' + iso) : tk(key + ' 재고는 게시 자료에 없습니다. 날짜별 재고는 월간보고에 ' + fs + '부터 경매일과 월말 값이, 일간보고에 이번 달 영업일 값이 있습니다.'); }, function () { return null; });
    }
    if (w.month && !/늘|줄었|비교|대비|차이|예측|예상/.test(s)) {
      if (w.month === +lastDate().slice(5, 7)) return null; var M9 = linesOf('월간보고'), t9 = qx_reports_tb(M9, /^월 · 월말 재고\s*\(대\) · 월말 원가\s*\(억원\)/), r9 = t9 && t9.rows.filter(function (c) { return c[0] === w.month + '월'; })[0], i9 = qx_reports_inv('월간보고'), k9 = -1; if (i9 && r9) i9.ds.forEach(function (d, i) { if (d.indexOf(w.month + '/') === 0 && !isP(i9, i) && i9.R['합계'][i] === r9[2]) k9 = i; });   // 월별 재고 표의 월말 원가와 같은 날짜 칸만
      if (cat) return k9 >= 0 && row(i9) ? qx_reports_head(w.month + '월 말 ' + cat + ' 재고 원가는 ' + row(i9)[k9] + '억원입니다(전체 ' + i9.R['합계'][k9] + '억원).') + src('월간보고 재고 탭(매입 구분별 재고 원가)') : null;
      return r9 ? qx_reports_head(w.month + '월 말 ERP 재고는 ' + r9[1] + '대 · ' + r9[2] + '억원입니다(매입원가).') + kp('재고 자산 · ' + w.month + '월', [['월말 재고', r9[1] + '대', '', r9[2] + '억원', 'nt'], ['경매일 평균 원가', r9[3] + '억원', '', '경매 ' + r9[4] + '회', 'nt'], [T.ds[cur] + ' 현재', V[cur] + '억원', '', T.n[cur] + '대', 'nt']]) + src('월간보고 재고 탭(월별 재고)') : null;
    }
    if (w.month || w.wk || w.up) return null;
    // 지난 경매일과 비교
    if (/늘었|늘어|줄었|줄어|증가|감소|(?:지난주|전주|저번주|직전|지난경매|직전회차)(?:보다|대비|이랑|랑|하고|에비해|와)/.test(s)) {
      var au = T.ds.map(function (d, i) { return i; }).filter(function (i) { return !isP(T, i) && rounds().slice(-15).some(function (r) { return (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)) === T.ds[i]; }); }), i1 = au[au.length - 1], i0 = au[au.length - 2]; if (i0 === undefined) return null;
      var v1 = qx_reports_n(V[i1]), v0 = qx_reports_n(V[i0]), df = v1 - v0, dt = (df >= 0 ? '+' : '▼') + Math.abs(df).toFixed(2) + '억원';
      return qx_reports_head(lab + '는 ' + T.ds[i1] + ' 경매일 ' + V[i1] + '억원으로 ' + T.ds[i0] + ' 경매일 ' + V[i0] + '억원보다 ' + Math.abs(df).toFixed(2) + '억원 ' + (df >= 0 ? '늘었습니다.' : '줄었습니다.')) + kp((cat || '전체') + ' 재고 원가 · 경매일 마감 비교', [[T.ds[i1] + ' 경매일', V[i1] + '억원', dt, cat ? '' : T.n[i1] + '대', df >= 0 ? 'up' : 'dn'], [T.ds[i0] + ' 경매일', V[i0] + '억원', '', cat ? '' : T.n[i0] + '대', 'nt']].concat(cur !== i1 ? [[T.ds[cur] + ' 현재', V[cur] + '억원', '', cat ? '' : T.n[cur] + '대', 'nt']] : []), '재고는 경매 전날 높고 경매일 뒤 낮아지므로 같은 요일(경매일)끼리 비교') + src('일간보고 재고 자산 현황(' + base + ' 기준)');
    }
    // 매입 구분 하나의 지금 금액
    if (cat && /얼마|원가|금액|억|자산|매입가/.test(s)) { var i2 = T.ds.map(function (d, i) { return i; }).filter(function (i) { return i < cur && rounds().slice(-15).some(function (r) { return (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)) === T.ds[i]; }); }).pop();
      return qx_reports_head(cat + ' 재고 원가는 ' + V[cur] + '억원입니다(' + T.ds[cur] + ' 기준, 전체 ' + T.R['합계'][cur] + '억원의 ' + p1(qx_reports_n(V[cur]) / qx_reports_n(T.R['합계'][cur]) * 100) + ').') + kp(cat + ' 재고 원가(매입원가)', [[T.ds[cur] + ' 현재', V[cur] + '억원', '', '', 'nt']].concat(i2 !== undefined ? [[T.ds[i2] + ' 경매일', V[i2] + '억원', '', '', 'nt']] : []), '매입 구분별 재고 대수는 게시되지 않습니다.' + (cat === '소매판매' ? '' : ' 유찰 재고 대수는 "' + cat + ' 유찰 재고"로 물어봐 주세요.')) + src('일간보고 재고 자산 현황(매입 구분별 일자별 재고 원가)'); }
    return null;
  }

  /* ---- 초회 · 재출품 차수별 낙찰률(주간보고 초회 · 재출품 탭, 마감월은 월간보고) ---- */
  function qx_reports_ordTb() {   // 차수 → 표(줄 = 팀). 최근 회차만 낙찰 대수가 있다
    var L = linesOf('주간보고'), a = L.findIndex(function (l) { return /^팀별 전체$/.test(l); }); if (a < 0) return null;
    var nm = ['전체'], i = a + 1; while (i < L.length && /^(초회|\d회|\d회 이상)$/.test(L[i])) nm.push(L[i++]);
    var out = {}, ds = null;
    for (var k = 0; k < nm.length; k++) {
      while (i < L.length && !/^팀 · .*\d{1,2}\/\d{1,2}/.test(L[i])) { if (/^재고 자산/.test(L[i])) return null; i++; }
      if (i >= L.length) return null; var d = L[i].match(/\d{1,2}\/\d{1,2}/g), rows = {}, j = i + 2;
      for (; j < L.length; j++) { var c = cells(L[j]); if (c.length !== 2 * d.length + 2 || !/^[\d,]+$/.test(c[1])) break; rows[c[0]] = d.map(function (x, z) { return z < d.length - 1 ? { n: qx_reports_n(c[1 + 2 * z]), r: qx_reports_n(c[2 + 2 * z]) } : { n: qx_reports_n(c[1 + 2 * z]), w: qx_reports_n(c[2 + 2 * z]), r: qx_reports_n(c[3 + 2 * z]) }; }); }
      if (!rows['합계']) return null; out[nm[k]] = rows; ds = d; i = j;
    }
    return { ds: ds, nm: nm.slice(1), T: out };
  }
  function qx_reports_ordMon(M, tn) {   // 월간보고 월 누적 표에서 팀(빈 값 = 전사)의 차수별 [출품, 낙찰]
    var ti = M.findIndex(function (l) { return tn ? l.indexOf(tn + '초회 ') === 0 || l.indexOf(tn + '(시너지)초회 ') === 0 : /^재출품 구분 (?:—|· W1) /.test(l); }), t = ti < 0 ? null : qx_reports_tb(M, /^초회 · /, ti); if (!t) return null; var o = {}, n = 0, sb = 0;
    [t.h].concat(t.rows).forEach(function (c) { var v = qx_reports_n(c[c.length - 4]); if (/^소계/.test(c[0])) { if (!sb) sb = v; return; } if (sb || !/^(초회|\d회)/.test(c[0])) return; o[c[0] === '초회' ? 1 : parseInt(c[0], 10)] = [v, qx_reports_n(c[c.length - 3])]; n += v; });
    if (sb && sb !== n) o = { 1: o[1] };   // 보관본은 같은 줄이 빠져 있을 수 있어, 합이 소계와 다르면 초회만 믿음
    return o[1] ? o : null;
  }
  function qx_reports_ord(x) {
    var s = String(x).replace(/\s+/g, '').replace(/최근\d+(?:개)?(?:회차|회|번|주)(?!이상)/g, '최근'); if (!/낙찰[률율]|낙찰비율/.test(s) || !/초회|재출품|신규출품|첫출품|처음출품|[2-5]회(?!차)|차수별/.test(s)) return null;
    if (/공급부족|리스트|연속|공매|후상담|수출|내수|국가|나라|예상|예측|다음|유찰|재고|업체|출품처|차종|모델|상사|회원|경매장|시장|비중|기여|1대당|대당|오더|매칭|match|매치업|희망가|연식|년식|종합|상관|이상일때|올해|작년|연도|분기|상반기|하반기|주보(?!다)|월보(?!다)|일보(?!다)|보고|왜|이유|원인|목표|kai/i.test(s)) return null;
    var w = qx_reports_when(x), Ts = teamsHit(x).filter(function (t) { return TEAMS.slice(0, 5).some(function (z) { return z[0] === t[0]; }); }); if (w.up || w.yr || Ts.length !== teamsHit(x).length) return null;
    try { var cz = String(x).replace(/\d{1,2}\s*[\/월]\s*\d{0,2}\s*일?|초회|재출품|신규|출품|낙찰[률율]?|차수별|팀별|\d\s*회(?:\s*이상)?|최근|추이|이번|지난|비교|차이|제일|가장|높은|낮은|좋\S*|꼴찌|어느|팀|이랑|하고|알려\S*|얼마\S*|어때\S*|몇\s*프로\S*/g, ' '); if (!Ts.length && carsHit(cz)) return null; } catch (e) {}
    var m, g, up = false, fst = /초회|신규출품|첫출품|처음출품/.test(s), re2 = s.match(/([2-5])회(?!차)(이상)?/), both = false;
    if (/차수별/.test(s)) g = '*'; else if (fst && /재출품/.test(s) && !re2) { both = true; g = 1; } else if (fst && !/재출품/.test(s) && !re2) g = 1; else if (re2 && !fst) { g = +re2[1]; up = !!re2[2] || g === 5; } else if (/재출품/.test(s) && !fst) { g = 2; up = true; } else return null;
    var tn = Ts.length === 1 ? Ts[0][0] : '', key = tn || '합계', gl = g === '*' ? '차수별' : g === 1 ? '초회' : up ? (g === 2 ? '재출품(2회 이상)' : g + '회 이상 재출품') : g + '회 재출품', who = tn || '전사', many = Ts.length > 1, rk = /꼴찌|최하위|낮은|낮아|저조|나쁜|안좋/.test(s) ? 'lo' : 'hi', byT = !many && !tn && (/팀별|팀마다|팀순|(?:어느|무슨|어떤|각)팀|(?:제일|가장|젤|높은|낮은|좋은|나쁜|꼴찌|1등|1위)\S{0,4}팀|팀(?:이|은|중|중에)?\S{0,3}(?:제일|가장|높|낮|꼴찌)/.test(s));
    var pickM = function (o) { var n = 0, k = 0; Object.keys(o).forEach(function (d) { if (g === 1 ? +d === 1 : up ? +d >= g : +d === g && g < 4) { n += o[d][0]; k += o[d][1]; } }); return n ? { n: n, w: k, r: k / n * 100 } : null; }, re2M = function (o) { var n = 0, k = 0; Object.keys(o).forEach(function (d) { if (+d >= 2) { n += o[d][0]; k += o[d][1]; } }); return n ? { n: n, w: k, r: k / n * 100 } : null; };
    var O = qx_reports_ordTb(), D = O && O.ds, last = D && D.length - 1, curM = D && w.month && w.month === +D[last].split('/')[0];
    // 마감월(월간보고). 게시본에 없는 달은 월간보고 보관본에서 찾음
    var mon = function (M, tag) {
      if (g === '*') return null; var hi = M.findIndex(function (l) { return /^지표 · \d{4}년 \d+월 · \d{4}년 \d+월 · 증감/.test(l); }), hm = hi >= 0 && M[hi].match(/년 (\d+)월 · \d{4}년 (\d+)월/); if (!hm) return null;
      var sr0 = src('월간보고 ' + tag + hm[1] + '월 마감(' + (tn || byT || many || both ? '초회 · 재출품 탭' : '전사 지표') + ')');
      if (!tn && !byT && !many && !both) { var nm0 = g === 1 ? '초회 낙찰률' : g === 2 && !up ? '재출품 2회 낙찰률' : g === 3 && up ? '재출품 3회 이상 낙찰률' : '', ln = nm0 && M.slice(hi).filter(function (l) { return l.indexOf(nm0) === 0; })[0], c = ln && cells(ln), z = w.month === +hm[1] ? 1 : w.month === +hm[2] ? 2 : 0;
        if (c && z) return qx_reports_head(w.month + '월 ' + gl + ' 낙찰률은 ' + c[z] + '%입니다(' + (z === 1 ? hm[2] + '월 ' + c[2] + '%, ' + c[3] : hm[1] + '월 ' + c[1] + '%') + ').') + kp('전사 ' + gl + ' 낙찰률', [[hm[1] + '월', c[1] + '%', c[3]], [hm[2] + '월', c[2] + '%', '', '', 'nt']]) + sr0; if (z === 2) return null; }
      if (w.month !== +hm[1]) return null; var al = qx_reports_ordMon(M, ''), av = al && pickM(al); if (!av) return null;
      if (byT || many) { var ls = (many ? Ts : TEAMS.slice(0, 5)).map(function (t) { var o = qx_reports_ordMon(M, t[0]), v = o && pickM(o); return v ? [t[0], v.r, v.n, v.w] : null; }).filter(Boolean); if (ls.length < 2 || (!many && ls.length < 5)) return null; ls.sort(function (a, b) { return rk === 'lo' ? a[1] - b[1] : b[1] - a[1]; });
        return qx_reports_head(w.month + '월 ' + gl + ' 낙찰률은 ' + (many ? ls.map(function (r) { return r[0] + ' ' + p1(r[1]); }).join(', ') : ls[0][0] + ' ' + p1(ls[0][1]) + '로 가장 ' + (rk === 'lo' ? '낮고' : '높고') + ' 전사는 ' + p1(av.r)) + '입니다.') + table(['팀', '낙찰률(%)', '출품(대)', '낙찰(대)'], many ? ls : ls.concat([['전체', av.r, av.n, av.w]]), [0, 'p', 0, 0]) + sr0; }
      var o1 = qx_reports_ordMon(M, tn), a1 = o1 && pickM(o1); if (!a1) return null;
      if (both) { var b1 = re2M(o1); return b1 ? qx_reports_head(who + ' ' + w.month + '월 낙찰률은 초회 ' + p1(a1.r) + '(' + n0(a1.n) + '대 중 ' + n0(a1.w) + '대), 재출품 ' + p1(b1.r) + '(' + n0(b1.n) + '대 중 ' + n0(b1.w) + '대)입니다.') + kp('초회 · 재출품 낙찰률 · ' + w.month + '월', [['초회', p1(a1.r), '', '출품 ' + n0(a1.n) + '대', 'nt'], ['재출품(2회 이상)', p1(b1.r), dP(b1.r, a1.r), '초회 대비 · 출품 ' + n0(b1.n) + '대']]) + sr0 : null; }
      return qx_reports_head(who + ' ' + w.month + '월 ' + gl + ' 낙찰률은 ' + p1(a1.r) + '입니다(출품 ' + n0(a1.n) + '대 중 낙찰 ' + n0(a1.w) + '대).') + sr0;
    };
    if (w.month && !curM) {
      var c1 = mon(linesOf('월간보고'), ''); if (c1) return c1; if (g === '*' || w.month > +lastDate().slice(5, 7)) return null;
      return loadArc().then(function (A) { var LY = lastDate().slice(0, 4), h = null; [w.month, w.month + 1].forEach(function (k) { if (h) return; var d = A.docs.filter(function (z) { return z.name.indexOf('월간보고 보관본 ' + LY + '-' + ('0' + k).slice(-2)) === 0; })[0]; if (d) h = mon(d.text.split('\n').map(function (l) { return l.trim(); }), '보관본 '); });
        var pt = byT || tn || many, f1 = A.docs.map(function (z) { return (z.name.match(/^월간보고 보관본 (\d{4})-(\d\d)/) || []).slice(1); }).filter(function (z) { return z.length; }).sort()[0]; return h || tk(w.month + '월 ' + (byT ? '팀별 ' : many ? Ts.map(function (t) { return t[0]; }).join(' · ') + ' ' : tn ? tn + ' ' : '') + gl + ' 낙찰률은 ' + (pt ? '월간보고 보관본에서 찾지 못해 답하지 못합니다. 전사 값은 "' + w.month + '월 ' + (g === 1 ? '초회' : '재출품') + ' 낙찰률"로 물어봐 주세요.' : '게시 자료에 없습니다.' + (f1 ? ' 월간보고 보관본은 ' + f1[0] + '년 ' + (+f1[1]) + '월 마감부터 있습니다.' : ''))); }, function () { return null; });
    }
    if (!O) return null; var sr = src('주간보고 초회 · 재출품 탭(' + D[0] + '~' + D[last] + ' 경매, 경매 다음 날 집계)'), allP = O.nm, ord = function (n) { return n === '초회' ? 1 : parseInt(n, 10); }, pick = allP.filter(function (n) { var k = ord(n); return g === '*' || (g === 1 ? k === 1 : up ? k >= g : k === g); }), rp = allP.filter(function (n) { return ord(n) >= 2; }); if (!pick.length) return null;
    // 차수를 합친 값. 지난 회차의 낙찰 대수는 게시된 출품 대수 × 낙찰률로 되돌린 값
    var val = function (P, k, i) { var n = 0, v = 0, r = null, ok = true; P.forEach(function (p) { var q = O.T[p][k]; if (!q) { ok = false; return; } q = q[i]; n += q.n; v += q.w !== undefined ? q.w : Math.round(q.n * q.r / 100); if (P.length === 1) r = q.r; }); return ok ? { n: n, w: v, r: r === null ? (n ? v / n * 100 : 0) : r } : null; };
    var idx = last, late = ''; if (qx_reports_newer(w.r)) { late = tk(md(w.r[0]) + ' 경매 주 주간보고는 아직 게시 전이라, 게시된 가장 최근 회차(' + D[last] + ') 값으로 답합니다.'); w.r = null; }
    if (w.r) { var kd = (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)); idx = D.indexOf(kd);
      if (idx < 0) return tk(md(w.r[0]) + ' ' + gl + ' 낙찰률은 지금 게시된 주간보고에 없습니다(' + D[0] + '~' + D[last] + ' 회차만 있음). 지난 주간보고 보관본에서 찾으려면 "' + weekOrd(w.r) + ' 주보 ' + (g === 1 ? '초회' : gl) + ' 낙찰률"로 물어봐 주세요.') + sr; } else if (w.md) return null;
    // 이번 달: 회차별로 나눠 답함(월 합계는 마감 뒤 월간보고)
    if (curM) { var ix = D.map(function (d, i) { return i; }).filter(function (i) { return +D[i].split('/')[0] === w.month; }), nt = '<p class="cbkc">' + esc(w.month + '월 전체 값은 월 마감 뒤 월간보고에 실립니다.') + '</p>'; if (g === '*') return null;
      if (byT || many) { var tl = (many ? Ts.map(function (t) { return t[0]; }) : Object.keys(O.T[pick[0]]).filter(function (t) { return t !== '합계'; })).map(function (t) { return [t].concat(ix.map(function (i) { var v = val(pick, t, i); return v ? v.r : 0; })); }), tt = ['전체'].concat(ix.map(function (i) { return val(pick, '합계', i).r; })), lc = ix.length; tl.sort(function (a, b) { return rk === 'lo' ? a[lc] - b[lc] : b[lc] - a[lc]; });
        return qx_reports_head(w.month + '월 ' + gl + ' 낙찰률은 최근 회차(' + D[last] + ') 기준 ' + (many ? tl.map(function (r) { return r[0] + ' ' + p1(r[lc]); }).join(', ') : tl[0][0] + ' ' + p1(tl[0][lc]) + '로 가장 ' + (rk === 'lo' ? '낮고' : '높고') + ' 전사는 ' + p1(tt[lc])) + '입니다.') + table(['팀'].concat(ix.map(function (i) { return D[i] + '(%)'; })), many ? tl : tl.concat([tt]), [0].concat(ix.map(function () { return 'p'; }))) + nt + sr; }
      var vs = ix.map(function (i) { return [D[i], val(pick, key, i), both ? val(rp, key, i) : null]; }); if (vs.some(function (r) { return !r[1]; })) return null; var sn = 0, sw = 0; vs.forEach(function (r) { sn += r[1].n; sw += r[1].w; });
      if (both) return qx_reports_head(who + ' ' + w.month + '월 낙찰률은 최근 회차(' + D[last] + ') 기준 초회 ' + p1(vs[vs.length - 1][1].r) + ', 재출품 ' + p1(vs[vs.length - 1][2].r) + '입니다.') + table(['경매일', '초회 낙찰률(%)', '재출품 낙찰률(%)'], vs.slice().reverse().map(function (r) { return [r[0], r[1].r, r[2].r]; }), [0, 'p', 'p']) + nt + sr;
      return qx_reports_head(who + ' ' + w.month + '월 ' + gl + ' 낙찰률은 회차별로 ' + vs.map(function (r) { return r[0] + ' ' + p1(r[1].r); }).join(', ') + '입니다.') + table(['경매일', '낙찰률(%)', '출품(대)'], vs.slice().reverse().map(function (r) { return [r[0], r[1].r, r[1].n]; }), [0, 'p', 0]) + '<p>' + esc(ix.length + '개 회차를 합치면 약 ' + p1(sw / sn * 100) + '입니다(출품 ' + n0(sn) + '대).') + '</p>' + nt + sr; }
    if (g === '*') { if (byT || many) return null; return late + qx_reports_head(who + ' 차수별 낙찰률입니다(' + D[idx] + ' 경매).') + table(['차수', '낙찰률(%)', '출품(대)'], pick.map(function (n) { var v = O.T[n][key][idx]; return [n, v.r, v.n]; }), [0, 'p', 0]) + sr; }
    if (both) { var ks = many ? Ts.map(function (t) { return t[0]; }) : byT ? Object.keys(O.T[pick[0]]).filter(function (t) { return t !== '합계'; }) : [key], vv = ks.map(function (k) { return [k, val(pick, k, idx), val(rp, k, idx)]; }); if (vv.some(function (r) { return !r[1] || !r[2]; })) return null;
      if (ks.length > 1) return late + qx_reports_head(D[idx] + ' 경매 초회 / 재출품 낙찰률은 ' + vv.map(function (r) { return r[0] + ' ' + p1(r[1].r) + ' / ' + p1(r[2].r); }).join(', ') + '입니다.') + table(['팀', '초회 낙찰률(%)', '재출품 낙찰률(%)'], vv.map(function (r) { return [r[0], r[1].r, r[2].r]; }), [0, 'p', 'p']) + sr;
      var f1 = vv[0][1], r2 = vv[0][2]; return late + qx_reports_head(who + ' 낙찰률은 ' + D[idx] + ' 경매 초회 ' + p1(f1.r) + '(' + n0(f1.n) + '대 중 ' + n0(f1.w) + '대), 재출품 ' + p1(r2.r) + '(' + n0(r2.n) + '대 중 ' + n0(r2.w) + '대)입니다.') + kp('초회 · 재출품 낙찰률 · ' + D[idx], [['초회', p1(f1.r), '', '낙찰 ' + n0(f1.w) + '대 / 출품 ' + n0(f1.n) + '대', 'nt'], ['재출품(2회 이상)', p1(r2.r), dP(r2.r, f1.r), '초회 대비 · 낙찰 ' + n0(r2.w) + '대 / 출품 ' + n0(r2.n) + '대']]) + table(['차수', '낙찰률(%)', '출품(대)'], allP.map(function (n) { var v = O.T[n][key][idx]; return [n, v.r, v.n]; }), [0, 'p', 0]) + sr; }
    if (many) { var ml = Ts.map(function (t) { var v = val(pick, t[0], idx); return v ? [t[0], v.r, v.n, v.w] : null; }).filter(Boolean); if (ml.length < 2) return null; return late + qx_reports_head(gl + ' 낙찰률은 ' + ml.map(function (r) { return r[0] + ' ' + p1(r[1]); }).join(', ') + '입니다(' + D[idx] + ' 경매).') + table(['팀', '낙찰률(%)', '출품(대)', '낙찰(대)'], ml, [0, 'p', 0, 0]) + (ml.length === 2 ? '<p class="cbkc">' + esc(ml[0][0] + ' − ' + ml[1][0] + ' = ' + dP(ml[0][1], ml[1][1])) + '</p>' : '') + sr; }
    if (byT) { var rs = Object.keys(O.T[pick[0]]).filter(function (t) { return t !== '합계'; }).map(function (t) { var v = val(pick, t, idx); return [t, v.r, v.n]; }), tot = val(pick, '합계', idx); rs.sort(function (a, b) { return rk === 'lo' ? a[1] - b[1] : b[1] - a[1]; });
      return late + qx_reports_head(gl + ' 낙찰률은 ' + rs[0][0] + ' ' + p1(rs[0][1]) + '로 가장 ' + (rk === 'lo' ? '낮고' : '높고') + ' 전사는 ' + p1(tot.r) + '입니다(' + D[idx] + ' 경매).') + table(['팀', '낙찰률(%)', '출품(대)'], rs, [0, 'p', 0]) + sr; }
    if (pick.length === 1) { var V = O.T[pick[0]][key]; if (!V) return null; var v0 = V[idx], pv = V[idx - 1];
      return late + qx_reports_head(who + ' ' + gl + ' 낙찰률은 ' + D[idx] + ' 경매 ' + p1(v0.r) + '입니다(' + (v0.w !== undefined ? n0(v0.n) + '대 중 ' + n0(v0.w) + '대 낙찰' : '출품 ' + n0(v0.n) + '대') + (pv ? ', ' + D[idx - 1] + ' ' + p1(pv.r) + ' 대비 ' + dP(v0.r, pv.r) : '') + ').') + table(['경매일', '낙찰률(%)', '출품(대)'], D.map(function (d, i) { return [d, V[i].r, V[i].n]; }).reverse(), [0, 'p', 0]) + sr; }
    var W = linesOf('주간보고'), l3 = !tn && g === 3 && up ? W.filter(function (l) { return /^재출품 3회 이상 낙찰률\s*\(%\) · /.test(l); })[0] : null, c3 = l3 && cells(l3);
    if (idx === last - 1 && c3) return qx_reports_head('재출품 3회 이상 낙찰률은 ' + D[idx] + ' 경매 ' + c3[2] + '%입니다(' + D[last] + ' ' + c3[1] + '%).') + sr;
    var q0 = val(pick, key, idx), q1 = idx > 0 ? val(pick, key, idx - 1) : null; if (!q0 || !q0.n) return null;
    return late + qx_reports_head(who + ' ' + gl + ' 낙찰률은 ' + D[idx] + ' 경매 ' + p1(q0.r) + '입니다(' + n0(q0.n) + '대 중 ' + n0(q0.w) + '대 낙찰' + (c3 ? ', ' + D[last - 1] + ' ' + c3[2] + '% 대비 ' + c3[3] : q1 ? ', ' + D[idx - 1] + ' ' + p1(q1.r) + ' 대비 ' + dP(q0.r, q1.r) : '') + ').') + table(['차수', '낙찰률(%)', '출품(대)'], pick.map(function (p) { var q = O.T[p][key][idx]; return [p, q.r, q.n]; }), [0, 'p', 0]) + sr;
  }

  /* ---- 팀 주간 원인 · 액션(주간보고 팀 상세, 지난 주차는 보관본) ---- */
  function qx_reports_whyObj(L, team) {   // 팀 상세의 원인 · 액션과 숫자
    var key = team === '코오롱인증중고차(시너지)' ? '코오롱인증중고차' : team, i = L.findIndex(function (l) { return l.indexOf(key) === 0 && /매출이익 달성률 \d+%/.test(l); }), why = '', act = '', hd = i >= 0 ? L[i].match(/매출이익 달성률 (\d+)%\s*\(([\d.]+) \/ ([\d.]+)억원\)/) : null, st = i >= 0 ? L[i + 1] || '' : '';
    if (i >= 0) for (var j = i + 1, lab = ''; j < Math.min(i + 16, L.length); j++) { if (/매출이익 달성률/.test(L[j])) break; if (/^(원인|액션)$/.test(L[j])) { lab = L[j]; continue; } if (lab === '원인') why = L[j]; else if (lab === '액션') act = L[j]; if (lab && why && act) break; lab = ''; }
    if (!why || /^액션$/.test(why)) {   // 보관본은 같은 줄이 한 번만 남아 원인 · 액션이 팀 상세 순서(5개 팀)로만 있음
      var A = [], od = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)']; why = act = ''; L.forEach(function (l, z) { if (/^원인\D?.*낙찰률 [\d.]+%/.test(l)) A.push([l.replace(/^원인/, '').trim(), /^액션\S/.test(L[z + 1] || '') ? L[z + 1].replace(/^액션/, '').trim() : '']); });
      var rt = st.match(/낙찰률([\d.]+)%/), by = rt ? A.filter(function (a) { return a[0].indexOf('낙찰률 ' + rt[1] + '%') >= 0; }) : []; var pk = by.length === 1 ? by[0] : A.length === od.length ? A[od.indexOf(team)] : null; if (!pk) return null; why = pk[0]; act = pk[1];
    }
    var f = function (re) { return st.match(re); };
    return { why: why, act: act, hd: hd, st: st, n: f(/출품대수([\d,]+)대 \/ ([\d,]+)대/), k: f(/낙찰대수([\d,]+)대 \/ ([\d,]+)대/), r: f(/낙찰률([\d.]+%) \/ ([\d.]+%)/), g: f(/매출이익([\d.]+)억원 \/ ([\d.]+)억원/) };
  }
  function qx_reports_whyDoc(L, nm, team, act1) {
    var o = qx_reports_whyObj(L, team), w = qx_reports_wkday(L); if (!o) return null; if (act1 && !o.act) return null;
    var dl = function (nm1, u) { var m = o.st.match(new RegExp(nm1 + '[\\d.,]+' + u + ' \\/ [\\d.,]+' + u + '직전 회차\\(([\\d\\/]+)\\) 실적 대비 ([▲▼] ?[\\d.,]+(?:대|%p|억원))')); return m ? m[2].replace('▲ ', '+').replace('▲', '+').replace('▼ ', '▼') : ''; };
    var n = o.n, k = o.k, r = o.r, g = o.g, hd = o.hd, cd = [];
    if (g || hd) cd.push(['매출이익', (g ? g[1] : hd[2]) + '억원', dl('매출이익', '억원'), '주 목표 ' + (g ? g[2] : hd[3]) + '억원' + (hd ? ' · 달성률 ' + hd[1] + '%' : '')]); if (n) cd.push(['출품', n[1] + '대', dl('출품대수', '대'), '주 목표 ' + n[2] + '대']); if (k) cd.push(['낙찰', k[1] + '대', dl('낙찰대수', '대'), '주 목표 ' + k[2] + '대']); if (r) cd.push(['낙찰률', r[1], dl('낙찰률', '%'), '목표 ' + r[2]]);
    var it = [{ l: '원인 — ' + o.why, d: nm }]; if (o.act) it[act1 ? 'unshift' : 'push']({ l: '액션 — ' + o.act, d: nm });
    return qx_reports_head(team + ' · ' + (w ? w.wk + '(경매 ' + w.d + ') ' : '') + (act1 ? '액션과 실적 원인' : '실적 원인 · 액션')) + (act1 ? lst(it).replace(/<div class="cbs">[\s\S]*$/, '') : '') + (cd.length ? kp(hd ? '주 목표 대비 매출이익 달성률 ' + hd[1] + '%' : '', cd, cd.some(function (c) { return c[2]; }) ? '증감은 직전 회차 실적 대비' : '') : '') + (act1 ? src(nm + ' 팀 상세') : lst(it));
  }
  function qx_reports_whyMany(L, nm, ts, act1) {
    var w = qx_reports_wkday(L), R = ts.map(function (t) { return [t, qx_reports_whyObj(L, t)]; }).filter(function (r) { return r[1]; }); if (R.length < 2 || !w) return null;
    var it = R.map(function (r) { return { l: r[0] + ' — ' + (act1 && r[1].act ? r[1].act : r[1].why), d: nm + ' 팀 상세' }; }), rows = R.filter(function (r) { return r[1].r && r[1].k; }).map(function (r) { return [r[0], r[1].r[1], r[1].r[2], r[1].k[1] + ' / ' + r[1].k[2] + '대', r[1].hd ? r[1].hd[1] + '%' : '-']; });
    return qx_reports_head(w.wk + '(경매 ' + w.d + ') ' + (ts.length >= 5 ? '팀별' : ts.join(' · ')) + ' 실적 ' + (act1 ? '액션' : '원인')) + (rows.length ? table(['팀', '낙찰률', '목표 낙찰률', '낙찰 / 주 목표', '매출이익 달성률'], rows) : '') + lst(it);
  }
  function qx_reports_why(x) {
    var s = String(x).replace(/\s+/g, ''), MT = TEAMS.slice(0, 5).map(function (t) { return t[0]; }), Ts = teamsHit(x).map(function (t) { return t[0]; }), all = !Ts.length && /팀별|팀마다|각팀|팀들|전체팀|모든팀/.test(s), act1 = /액션|대책|조치/.test(s), ask = /원인|왜|이유/.test(s);
    if (!ask && !act1) return null; if (Ts.some(function (t) { return MT.indexOf(t) < 0; }) || (!Ts.length && !all)) return null;
    if (/예상|예측|재고|회원|공매|후상담|오더|요청|희망가|오차|틀[렸리린]|차종|시세|월보(?!다)|월간|일보(?!다)|일간|시스템|봇|수출|내수|업체/.test(s)) return null;
    var w = qx_reports_when(x), past = /떨어[졌진]|줄었|줄어들|못팔|안팔렸|덜팔|낮았|낮아졌|나빴|저조했|못했|못나왔|올랐|늘었|늘어났|좋았|잘됐|잘했|잘팔|못채[웠운]/.test(s); if (w.month || w.up || w.yr) return null;
    if (!w.r && w.md) return null; if (!w.r && !past && !act1 && !/주간보고|주보(?!다)/.test(s)) return null;
    if (qx_reports_newer(w.r)) return null;   // 주간보고 게시 전이면 일간보고의 팀별 미달 원인 답에 맡김
    return qx_reports_week(w.r, function (L, nm) { return Ts.length === 1 ? qx_reports_whyDoc(L, nm, Ts[0], act1 && !ask) : qx_reports_whyMany(L, nm, all ? MT : Ts, act1 && !ask); }, (Ts.length === 1 ? Ts[0] : '팀별') + ' 원인');
  }

  /* ---- 회차 평균 낙찰가(주간보고 전사 지표) ---- */
  function qx_reports_avg(x) {
    var s = String(x).replace(/\s+/g, ''); if (!/평균낙찰가(?!능)|낙찰가평균|평균낙찰가격|대당(?:평균)?낙찰가|낙찰(?:된|한|받은)?(?:차|차량)(?:의|들)?평균(?:가격|금액|값|단가|가)|(?:한대|1대|대)당(?:평균)?(?:얼마|몇만원|몇만)에?(?:씩)?(?:팔|낙찰)|평균(?:가격|금액|단가)?(?:얼마|몇만원|몇만)에?(?:씩)?(?:팔|낙찰)/.test(s) || /공매|후상담|수출|내수|국가|나라|회원|경매장|시장|차종|모델|연식|년식|트림|업체|상사|출품처|등급|재고|유찰|매칭|매치업|match|kai|기준낙찰가|중앙값|권역|그룹|팀별|출품규모|판매가|이익|수수료|디젤|가솔린|하이브리드|전기차|lpg/i.test(s) || teamsHit(x).length || qx_market_cars(x).length) return null;
    var w = qx_reports_when(x), yr = w.yr || /올해|금년|연평균|누적|연간/.test(s); if (w.up || (w.md && !w.r)) return null; try { if (carsHit(String(x).replace(/평균|낙찰\S*|차량|차(?=\s|$)|가격|금액|단가|한\s*대|1대|대당|팔\S*|이번|지난|저번|올해|작년|주차|주(?![가-힣])|\d{1,2}\s*[\/월]\s*\d{0,2}\s*일?|최근|회차|경매|얼마\S*|몇\S*|추이|알려\S*|어때\S*|달(?=\s|$)/g, ' ')) || countriesHit(x).length) return null; } catch (e) {}
    var get = function (L) { for (var i = 0; i < L.length; i++) { var m = L[i].match(/평균 낙찰가 ([\d,]+)만원에서 ([\d,]+)만원으로 ([\d,]+)만원 (감소|증가)/); if (m) return m; } return null; }, W = linesOf('주간보고'), wd = qx_reports_wkday(W), g = get(W); if (!wd || !g) return null;
    var pd = (W.slice(0, 40).join(' ') + W.join(' ')).match(/직전 회차\((\d+\/\d+)\)/), key = w.r ? (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)) : wd.d, tail = '전사 낙찰 차량 1대당 평균이며, 차종별 평균은 최근 회차만 게시하니 차종 이름과 함께 물어봐 주세요.';
    if (yr || w.month) {   // 월 · 연 평균은 게시되지 않으므로 먼저 밝히고 회차 값을 보여 줌
      var K = (pd ? [[pd[1], g[1]]] : []).concat([[wd.d, g[2]]]), mk = yr ? K : K.filter(function (k) { return +k[0].split('/')[0] === w.month; }), lb = yr ? (w.yr ? w.yr + '년' : '올해') : w.month + '월';
      return qx_reports_head(lb + ' ' + (yr ? '전체 평균' : '월평균') + ' 낙찰가는 게시 자료에 없습니다. ' + (mk.length ? '회차 값은 ' : '지금 게시된 회차 값은 ') + (mk.length ? mk : K).map(function (k) { return k[0] + ' ' + k[1] + '만원'; }).join(', ') + '입니다.') + kp('회차별 평균 낙찰가(주간보고)', K.map(function (k) { return [k[0] + ' 경매', k[1] + '만원', '', '', 'nt']; }), tail) + src('주간보고 전사 지표(' + wd.wk + ')');
    }
    if (pd && key === pd[1]) return qx_reports_head(key + ' 경매 평균 낙찰가는 ' + g[1] + '만원입니다(다음 회차 ' + wd.d + ' ' + g[2] + '만원).') + '<p>' + esc(tail) + '</p>' + src('주간보고 전사 지표(' + wd.wk + ')');
    return qx_reports_week(w.r || null, function (L, nm) { var m = get(L), d = qx_reports_wkday(L); if (!m || !d) return null; var dn = m[4] === '감소';
      return qx_reports_head(d.d + ' 경매 평균 낙찰가는 ' + m[2] + '만원입니다(직전 회차 ' + m[1] + '만원보다 ' + m[3] + '만원 ' + m[4] + ').') + kp('평균 낙찰가 · ' + d.wk + '(경매 ' + d.d + ')', [['평균 낙찰가', m[2] + '만원', (dn ? '▼' : '+') + m[3] + '만원', '직전 회차 ' + m[1] + '만원']], tail) + src(nm + ' 전사 지표'); }, '평균 낙찰가');
  }

  /* ---- 회원운영팀 주간 실적 · 회원 그룹 · 증감 상위 회원사(주간보고 회원 탭) ---- */
  function qx_reports_memRow(L, re) {
    var i = L.findIndex(function (l) { return /^구분 · .*(?:실적|평균) · .*실적 · .*대비 · 월 목표 · 주 목표/.test(l); }); if (i < 0) return null; var h0 = cells(L[i])[1] || '';
    for (var j = i + 1; j < Math.min(i + 45, L.length); j++) { var lj = L[j].replace(/^(부재자|후상담)만 참여/, '$1 only'); if (!re.test(lj)) continue; var c = cells(lj); if (c.length < 7) return null; var t = c.slice(-6), nl = function (s) { return s.replace(/\s*이내$/, ''); }; return { nm: c.slice(0, c.length - 6).join(' · '), p: t[0], pn: /평균/.test(h0) ? h0 : '직전 주차', v: t[1], d: t[2], mt: nl(t[3]), wt: nl(t[4]), ac: t[5] }; }
    return null;
  }
  function qx_reports_memWk(r, fn, what) {   // fn(줄, 출처 이름, 직전 주차 칸을 읽을지)
    var W = linesOf('주간보고'), pd = W.join(' ').match(/직전 회차\((\d+\/\d+)\)/), k = r ? (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)) : '';
    if (r && pd && r[0] < qx_reports_wiso() && new Date(qx_reports_wiso()) - new Date(r[0]) < 32 * 864e5 && k === pd[1]) return fn(W, '주간보고 ' + qx_reports_wkday(W).wk + ' 게시본의 ' + weekOrd(r), { wk: weekOrd(r), d: k });
    return qx_reports_week(r, function (L, nm) { return fn(L, nm, null); }, what);
  }
  function qx_reports_memOld(L, nm, k) {   // 이전 양식(주차마다 한 칸)의 회원운영 표에서 이름이 nm인 줄의 주차 값 k개. 억원 표기는 만원으로
    for (var i = 0; i < L.length; i++) { var c = cells(L[i]), j = -1; if (c.length < k + 3) continue; c.slice(0, 2).forEach(function (z, q) { if (j < 0 && z.indexOf(nm) === 0) j = q; }); if (j < 0 || !/\d주(?:차)? (?:합|평균|값)/.test(c[j + k + 1] || '')) continue; return c.slice(j + 1, j + 1 + k).map(function (v) { return /억원/.test(c[j]) ? String(Math.round(qx_reports_n(v) * 10000)) : v; }); } return null;
  }
  function qx_reports_memMon(mo, fn, old) {   // 그 달 회차마다 그 주 주간보고 줄로 fn(줄)을 부르고 [회차, 값] 목록을 돌려줌. 그 주에 없으면 다음 주 게시본의 직전 주차 칸
    var LY = +lastDate().slice(0, 4), R = rounds(), yy = R.some(function (r) { return r[1] === LY && r[2] === mo; }) || mo <= +lastDate().slice(5, 7) ? LY : LY - 1, rs = R.filter(function (r) { return r[1] === yy && r[2] === mo; }), W = linesOf('주간보고'), wi = qx_reports_wiso(); if (!rs.length || !wi) return null;
    return loadArc().then(function (A) {
      var of = function (r) { if (!r) return null; if (r[0] === wi) return W; if (r[0] > wi) return null; var nm = weekOrd(r), a = A.docs.filter(function (x) { return /^주간보고 보관본/.test(x.name) && x.name.indexOf(' ' + nm) >= 0 && x.name.indexOf('보관본 ' + r[1]) >= 0; })[0]; return a ? a.text.split('\n').map(function (l) { return l.trim(); }) : null; };
      var V = rs.map(function (r) { var L = of(r), v = L && fn(L, false); if (!v) { var N = of(R[R.indexOf(r) + 1]); v = N && fn(N, true); } return [r, v || null, L]; });
      if (old && V.every(function (r) { return !r[1]; })) { var L0 = V[V.length - 1][2], O = L0 && old.map(function (n) { return qx_reports_memOld(L0, n, V.length); }); if (O && O.every(Boolean)) V.forEach(function (r, i) { r[1] = O.map(function (o) { return o[i]; }); }); }
      return V;
    });
  }
  function qx_reports_member(x) {
    var s = String(x).replace(/\s+/g, ''), tk1 = /후상담(?:만|으로만|에만|에|으로)?참여(?:한|하는)?(?:회원|개소)/.test(s); if (tk1) s = s.replace(/후상담/g, '뒤상담'); if (/공매|후상담|유찰|재고|kai|카이(?!엔)|비활성|활성화|모집|매칭|매치업|match|명부|이행|국가|나라|권역|예상|예측|기준이|방법|절차|규정|내야|가입|신청|납부|환불|어떻게(?:하|해|되)/i.test(s)) return null;
    var w = qx_reports_when(x), W = linesOf('주간보고'), wd = qx_reports_wkday(W), LY = +lastDate().slice(0, 4), cm = wd && +wd.d.split('/')[0]; if (!wd) return null; if (w.yr === LY) w.yr = 0;
    // 낙찰취소: 게시 자료에 없는 범위(지난해 · 팀 · 회원사)를 먼저 알림
    if (/낙찰취소/.test(s) && !/반영|왜|이유|기준|방법/.test(s)) {
      var who = w.yr || /올해|금년|연간/.test(s) ? (w.yr ? w.yr + '년' : '올해 전체') + ' 낙찰취소' : teamsHit(x).length || /팀별|팀마다|어느팀/.test(s) ? '팀별 낙찰취소' : /회원사|회원별|상사|업체|누가|누구/.test(s) ? '회원사별 낙찰취소' : /차종|모델/.test(s) ? '차종별 낙찰취소' : '';
      if (who) { var a9 = qx_reports_memRow(W, /^낙찰취소 건수/), b9 = qx_reports_memRow(W, /^낙찰취소 수익/); return qx_reports_head(qx_reports_jo(who, '은', '는') + ' 게시 자료에 없습니다. 낙찰취소는 전사 주차별 건수와 수익만 주간보고에 실립니다.') + (a9 && b9 ? kp('전사 낙찰취소 · ' + wd.wk + '(경매 ' + wd.d + ')', [['낙찰취소 건수', a9.v + '건', '', a9.pn + ' ' + a9.p + '건', 'nt'], ['낙찰취소 수익', b9.v + '만원', '', b9.pn + ' ' + b9.p + '만원', 'nt']]) : '') + src('주간보고 회원운영팀 주간 실적(' + wd.wk + ')'); }
    }
    if (teamsHit(x).length || w.yr || w.up || (w.md && !w.r)) return null;
    var cur = w.r ? (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)) : wd.d, no = function (v) { return !v || /^[–\-]$/.test(v); }, card = function (r, u, k) { var goal = k === 'w' && !no(r.wt) ? '주 목표 ' + r.wt + u : !no(r.mt) ? '회차당 목표 ' + r.mt + u : ''; return [r.nm.replace(/\s*\([^)]*\)\s*$/, '').replace(' only', '만').replace('누적 참여 · 월', '이번 달 누적 참여'), r.v + u, no(r.d) ? '' : r.d + u, (no(r.p) ? (r.nx ? '다음 주차 ' + r.nx + u : '') : r.pn + ' ' + r.p + u) + (goal ? ' · ' + (/^누적 참여/.test(r.nm) ? '월 목표 ' + r.mt + u : goal) + (no(r.ac) ? '' : (/초과|이내/.test(r.ac) ? ' 이내 · ' : '의 ') + r.ac) : ''), 'nt']; };
    var pv = function (r, P) { return r && P ? { nm: r.nm, p: '', pn: r.pn, v: r.p, d: '', mt: r.mt, wt: r.wt, ac: '', nx: r.v } : r; };
    // 낙찰취소 · 위약금 · 위로금 · 연회비
    var cx = /낙찰취소/.test(s) && !/반영|왜|이유|차종|기준|업체/.test(s), pn = /위약금|위로금/.test(s) && !/기준|요율|%/.test(s), yf = /연회비/.test(s) && /수익|실적|매출|들어온|걷|목표/.test(s) && !/기준|1개소당/.test(s);
    if (cx || pn || yf) {
      if (w.month) {   // 달: 마지막 주차의 누적 문구 + 주차별 값
        if (!cx || pn) return null; var pj = qx_reports_memMon(w.month, function (L, prev) { var a = qx_reports_memRow(L, /^낙찰취소 건수/), b = qx_reports_memRow(L, /^낙찰취소 수익/); if (!a || !b || (prev && /평균/.test(a.pn))) return null; return prev ? [a.p, b.p] : [a.v, b.v]; }, ['낙찰취소 건수', '낙찰취소 수익']);
        return pj && pj.then(function (V) { var ok = V.filter(function (r) { return r[1]; }), l = V[V.length - 1], tx = ''; if (!ok.length) return tk(w.month + '월 낙찰취소 실적은 게시된 주간보고 보관본에 없습니다.'); V.forEach(function (r) { (r[2] || []).forEach(function (z) { var m = /^낙찰취소\d+건/.test(z) && z.match(/(\d+)월 누적 (\d+)건, 수익 ([\d,.]+)만원/); if (m && +m[1] === w.month) tx = m; }); });
          var n = ok.reduce(function (z, r) { return z + qx_reports_n(r[1][0]); }, 0); if (tx && +tx[2] !== n && ok.length === V.length) tx = ''; var last = ok[ok.length - 1][0];
          return qx_reports_head(w.month + '월 낙찰취소는 ' + (tx ? tx[2] : n0(n)) + '건' + ', 낙찰취소 수익은 ' + (tx ? tx[3] : n0(Math.round(ok.reduce(function (z, r) { return z + qx_reports_n(r[1][1]); }, 0)))) + '만원' + '입니다(' + weekOrd(ok[0][0]).replace(/^\d+월 /, '') + (ok.length > 1 ? '~' + weekOrd(last).replace(/^\d+월 /, '') : '') + ' 합계, 경매 ' + md(last[0]) + '까지).') + table(['주차', '낙찰취소(건)', '수익(만원)'], ok.map(function (r) { return [weekOrd(r[0]) + '(' + md(r[0][0]).replace(/\(.*/, '') + ')', qx_reports_n(r[1][0]), qx_reports_n(r[1][1]).toFixed(1)]; })) + '<p class="cbkc">낙찰취소 수익 = 수금 위약금 − 지급 위로금</p>' + src('주간보고 회원운영팀 주간 실적(' + w.month + '월 각 주차)'); }, function () { return tk('보관본 자료를 불러오지 못했습니다. 잠시 뒤 다시 물어 주세요.'); }); }
      return qx_reports_memWk(w.r, function (L, nm, P) {
        var d = P || qx_reports_wkday(L), G = function (re) { return pv(qx_reports_memRow(L, re), P); }, a = G(/^낙찰취소 건수/), b = G(/^낙찰취소 수익/), c = G(/^수금 위약금/), e = G(/^지급 위로금/), y = G(/^연회비 수익/); if (!d) return null; var sr = src(nm + ' 회원운영팀 주간 실적');
        if (yf) return y ? qx_reports_head(d.wk + ' 연회비 수익은 ' + y.v + '만원입니다(' + (y.p ? y.pn + ' ' + y.p : '다음 주차 ' + y.nx) + '만원' + (no(y.wt) || no(y.ac) ? '' : ', 주 목표 ' + y.wt + '만원의 ' + y.ac) + ').') + kp('연회비 수익 · ' + d.wk + '(경매 ' + d.d + ')', [card(y, '만원', 'w')]) + sr : null;
        if (!a || !b || !c || !e) return null; var f = pn && !cx ? (/위약금/.test(s) ? '수금 위약금은 ' + c.v + '만원' : '지급 위로금은 ' + e.v + '만원') + '이며, 위약금에서 위로금을 뺀 낙찰취소 수익은 ' + b.v + '만원입니다(' + d.wk + ', 낙찰취소 ' + a.v + '건).' : '낙찰취소는 ' + a.v + '건(' + (a.p ? a.pn + ' ' + a.p : '다음 주차 ' + a.nx) + '건), 낙찰취소 수익은 ' + b.v + '만원입니다(' + d.wk + ', 경매 ' + d.d + ').';
        return qx_reports_head(f) + kp('낙찰취소 · ' + d.wk + '(경매 ' + d.d + ')', [card(a, '건', 'w'), card(b, '만원', 'w'), card(c, '만원', 'w'), card(e, '만원', 'w')], '낙찰취소 수익 = 수금 위약금 − 지급 위로금') + sr; }, '낙찰취소 실적');
    }
    // 낙찰 회원사 수(회차를 집었을 때만). 기간이 없으면 기존 답에 맡김
    if (/낙찰(?:한|받은|된)?회원(?:사)?/.test(s) && /몇|개소|수(?:는|가|\?|$)|얼마나/.test(s) && !/수출|내수|그룹|많이|제일|가장|상위|1위|평균|비중|률|대수|몇대/.test(s) && (w.r || w.month)) {
      var bw = function (L) { for (var i = 0; i < L.length; i++) if (/^낙찰 회원사\s*\((?:개소|곳)\) · /.test(L[i])) return cells(L[i]); return null; };
      if (w.month) { var pk = qx_reports_memMon(w.month, function (L, prev) { var c = bw(L); return c && [c[prev ? 2 : 1]]; }); return pk && pk.then(function (V) { var ok = V.filter(function (r) { return r[1]; }); return ok.length ? qx_reports_head(w.month + '월 낙찰 회원사는 회차별로 ' + ok.map(function (r) { return md(r[0][0]).replace(/\(.*/, '') + ' ' + r[1][0] + '개소'; }).join(', ') + '입니다.') + '<p>' + esc('여러 회차에 낙찰한 회원사가 겹치므로 월 합계는 게시되지 않습니다.') + '</p>' + src('주간보고 전사 지표(' + w.month + '월 각 주차)') : null; }, function () { return null; }); }
      return qx_reports_memWk(w.r, function (L, nm, P) { var c = bw(L), d = P || qx_reports_wkday(L); if (!c || !d) return null; return qx_reports_head(d.d + ' 경매 낙찰 회원사는 ' + c[P ? 2 : 1] + '개소입니다(' + (P ? '다음 회차 ' + c[1] + '개소' : '직전 회차 ' + c[2] + '개소, ' + c[3].replace(/^([+▼0-9,.]+)\s*\(/, '$1개소(')) + ').') + src(nm + ' 전사 지표'); }, '낙찰 회원사 수');
    }
    // 경매 참여 회원
    var cnt = /회원|참여|개소|몇명|\d명|명이나/.test(s) && !/낙찰|차량|대수|몇대|접속|안내|점검|비율이/.test(s), kind = /실시간/.test(s) ? (/내수/.test(s) ? /^실시간 내수 회원/ : /수출/.test(s) ? /^실시간 수출 회원/ : /^실시간 참여/) : tk1 ? /^후상담 only/ : /부재자/.test(s) ? /^부재자 only/ : /누적참여|참여누적|누적(?:경매)?참여|누적으로참여/.test(s) ? /^누적 참여/ : /(?:경매)(?:에)?참여(?:한)?(?:회원|개소)|참여회원|경매참여(?:수|현황|몇)|(?:경매)에?(?:몇개소|몇명|몇곳)(?:이|가|이나|나)?(?:참여|참가|들어[왔온]|왔)|회원(?:사|수)?(?:는|은|가|이|도)?(?:총|모두|전체)?(?:몇개소|몇명|얼마나|몇곳|몇)(?:나|이|가|정도)?(?:경매에)?(?:참여|참가)|(?:경매)에?회원(?:사)?(?:는|은|가|이)?(?:몇개소|몇명|얼마나|몇곳)(?:나|이|가|정도)?(?:들어[왔온]|왔|참여|참가|응찰)/.test(s) ? /^참여 소계/ : null;
    if (cnt && kind && !(/내수|수출/.test(s) && !/실시간/.test(s)) && !/그룹|신규|탈퇴|총회원/.test(s)) {
      var kq = String(kind), u = '개소', lab = kq.indexOf('소계') > 0 ? '경매 참여 회원' : kq.indexOf('부재자') > 0 ? '부재자 입찰만 참여한 회원' : kq.indexOf('후상담') > 0 ? '후상담으로만 참여한 회원' : kq.indexOf('누적') > 0 ? '누적 경매 참여 회원' : kq.indexOf('내수') > 0 ? '실시간 참여 내수 회원' : kq.indexOf('수출') > 0 ? '실시간 참여 수출 회원' : '실시간 참여 회원', isC = kq.indexOf('누적') > 0;
      if (w.month && !(isC && w.month === cm)) {
        var pm0 = qx_reports_memMon(w.month, function (L, prev) { var r = qx_reports_memRow(L, kind); return r && !(prev && (/평균/.test(r.pn) || no(r.p))) ? [prev ? r.p : r.v, r.mt] : null; }, isC ? ['누적 참여'] : kq.indexOf('실시간 참여') > 0 ? ['실시간 참여'] : null);
        return pm0 && pm0.then(function (V) { var ok = V.filter(function (r) { return r[1]; }), l = ok[ok.length - 1]; if (!l) return tk(w.month + '월 ' + lab + ' 수는 게시된 주간보고 보관본에 없습니다.');
          return qx_reports_head(w.month + '월 ' + qx_reports_jo(lab, '은', '는') + (isC ? ' ' + l[1][0] + u + '입니다(' + weekOrd(l[0]) + ' 경매 ' + md(l[0][0]).replace(/\(.*/, '') + '까지' + (!l[1][1] || no(l[1][1]) ? '' : ', 월 목표 ' + l[1][1] + u) + ').' : ' 주차별로 ' + ok.map(function (r) { return r[1][0]; }).join(' · ') + u + '입니다.')) + table(['주차', lab + '(개소)'], ok.map(function (r) { return [weekOrd(r[0]) + '(' + md(r[0][0]).replace(/\(.*/, '') + ')', qx_reports_n(r[1][0])]; })) + (isC ? '' : '<p class="cbkc">같은 회원이 여러 주차에 참여하므로 주차 값을 더한 월 합계는 쓰지 않습니다. 중복을 뺀 월 값은 누적 참여입니다.</p>') + src('주간보고 회원운영팀 주간 실적(' + w.month + '월 각 주차)'); }, function () { return tk('보관본 자료를 불러오지 못했습니다. 잠시 뒤 다시 물어 주세요.'); });
      }
      return qx_reports_memWk(w.month ? null : w.r, function (L, nm, P) {
        var d = P || qx_reports_wkday(L), G = function (re) { return pv(qx_reports_memRow(L, re), P); }, r = G(kind), a = G(/^참여 소계/), b = G(/^실시간 참여/), c = G(/^부재자 only/), e = G(/^후상담 only/); if (!r || !d) return null;
        var cd = [r].concat([a, b, c, e].filter(function (z) { return z && z.nm !== r.nm; })).slice(0, 5), lb = isC ? d.d.split('/')[0] + '월 ' + lab : lab;
        return qx_reports_head(qx_reports_jo(lb, '은', '는') + ' ' + r.v + u + '입니다(' + (isC ? d.wk + '까지' : d.wk) + (no(r.p) ? (r.nx ? ', 다음 주차 ' + r.nx + u : '') : ', ' + r.pn + (isC ? '까지 ' : ' ') + r.p + u + (isC ? '' : ' 대비 ' + r.d + u)) + (no(r.mt) || no(r.ac) ? '' : ', ' + (isC ? '월 ' : '') + '목표 ' + r.mt + u + '의 ' + r.ac) + ').') + kp('경매 참여 회원 · ' + d.wk + '(경매 ' + d.d + ')', cd.map(function (z) { return card(z, u); }), '참여 소계 = 실시간 + 부재자만 + 후상담만') + src(nm + ' 회원운영팀 주간 실적'); }, '경매 참여 회원 수');
    }
    if (w.month) return null;
    // 회원 그룹 A · B · C · D
    var gs = [], gt = s.toUpperCase().match(/[ABCD](?=그룹|(?:이랑|랑|와|과|하고|,|·|대|VS)?[ABCD]그룹)/g) || []; gt.forEach(function (g) { if (gs.indexOf(g) < 0) gs.push(g); }); if (!gs.length && /회원그룹별|그룹별(?:낙찰|회원|현황|비교)/.test(s) && /낙찰|현황|비교|대수/.test(s)) gs = ['A', 'B', 'C', 'D'];
    var gx = function (L) { var d = qx_reports_wkday(L); if (!d) return null; var row = function (re) { var l = L.filter(function (z) { return re.test(z); })[0], c = l && cells(l); return c && c.length === 6 ? c : null; }, D = d.d.replace('/', '\\/'), oth = function (nm) { var l = L.filter(function (z) { return new RegExp('^\\d+\\/\\d+ ' + nm + ' · ').test(z) && z.indexOf(d.d + ' ') !== 0; })[0]; return l ? cells(l) : null; };
      return { d: d, m3: row(/^3개월 낙찰 회원사 · /), mn: row(new RegExp('^' + D + ' 낙찰 회원사 · ')), kn: row(new RegExp('^' + D + ' 낙찰대수 · ')), pc: oth('낙찰대수'), pm: oth('낙찰 회원사') }; };
    if (gs.length > 1 && !/내수|수출|구성|기준|올해|누적|평균|수요|유찰/.test(s)) return qx_reports_week(w.r, function (L, nm) {
      var o = gx(L); if (!o || !o.mn || !o.kn) return null; var pd = o.pc && o.pc[0].split(' ')[0], ix = function (g) { return 'ABCD'.indexOf(g) + 1; }, tot = qx_reports_n(o.kn[5]);
      return qx_reports_head(o.d.d + ' 경매 낙찰은 ' + gs.map(function (g) { return g + '그룹 ' + o.kn[ix(g)] + '대(' + p1(qx_reports_n(o.kn[ix(g)]) / tot * 100) + ')'; }).join(', ') + '입니다.') + table(['그룹', o.d.d + ' 낙찰(대)'].concat(pd ? [pd + ' 낙찰(대)'] : []).concat([o.d.d + ' 낙찰 회원사(개소)']).concat(o.m3 ? ['최근 3개월 낙찰 회원사(개소)'] : []), gs.map(function (g) { var i = ix(g); return [g + '그룹', qx_reports_n(o.kn[i])].concat(pd ? [qx_reports_n(o.pc[i])] : []).concat([qx_reports_n(o.mn[i])]).concat(o.m3 ? [qx_reports_n(o.m3[i])] : []); })) + '<p class="cbkc">그룹 = 최근 3개월 월평균 낙찰대수 기준(주간보고)</p>' + src(nm + ' 회원 그룹별 현황'); }, '회원 그룹 현황');
    var gm = s.match(/([abcd])그룹/i);
    if (gm && gs.length === 1 && !/내수|수출|구성|기준|올해|누적|비교|평균/.test(s) && /회원|개소|몇|대수|샀|낙찰|구매|매입/.test(s)) return qx_reports_week(w.r, function (L, nm) {
      var o = gx(L), gi = 'ABCD'.indexOf(gm[1].toUpperCase()) + 1; if (!o || !o.mn || !o.kn) return null; var d = o.d, m3 = o.m3, mn = o.mn, kn = o.kn, pc = o.pc, pmc = o.pm;
      var G = gm[1].toUpperCase() + '그룹', big = /몇대|대수|샀|낙찰대|구매|매입/.test(s) && !/회원.*개소|몇개소/.test(s), pd = pc && pc[0].split(' ')[0];
      return qx_reports_head(big ? G + ' 낙찰은 ' + d.d + ' 경매 ' + kn[gi] + '대입니다(' + (pc ? pd + ' ' + pc[gi] + '대, ' : '') + '전체 낙찰 ' + kn[5] + '대의 ' + p1(qx_reports_n(kn[gi]) / qx_reports_n(kn[5]) * 100) + ').' : G + ' 회원사는 ' + (m3 ? m3[gi] + '개소입니다(최근 3개월 낙찰 기준). 그중 ' + d.d + ' 경매에서 낙찰한 회원사는 ' + mn[gi] + '개소입니다.' : d.d + ' 경매 낙찰 기준 ' + mn[gi] + '개소입니다.')) +
        kp(G + ' · ' + d.wk + '(경매 ' + d.d + ')', (m3 ? [['최근 3개월 낙찰 회원사', m3[gi] + '개소', '', '전체 ' + m3[5] + '개소', 'nt']] : []).concat([[d.d + ' 낙찰 회원사', mn[gi] + '개소', '', pmc ? pmc[0].split(' ')[0] + ' ' + pmc[gi] + '개소' : '', 'nt'], [d.d + ' 낙찰대수', kn[gi] + '대', '', pc ? pd + ' ' + pc[gi] + '대' : '', 'nt']]), '그룹 = 최근 3개월 월평균 낙찰대수 기준(주간보고)') + src(nm + ' 회원 그룹별 현황'); }, '회원 그룹 현황');
    // 직전 회차보다 낙찰이 는 · 준 회원사
    var upq = /많이(?:는|늘|증가|오른)|늘어난|늘은|늘린|급증|상승|증가한/.test(s), dnq = /많이(?:준|줄|감소|빠진)|줄어든|줄은|줄인|급감|하락|감소한|빠진/.test(s);
    if ((upq || dnq) && !(upq && dnq) && /낙찰|구매|매입|샀|사간|사는/.test(s) && /회원사|회원|상사|업체|누구|어디/.test(s) && !/수출|내수|출품|팀|그룹|차종|올해|작년|개소나|몇개소/.test(s)) return qx_reports_week(w.r, function (L, nm) {
      var d = qx_reports_wkday(L), i = L.findIndex(function (l) { return l.indexOf('낙찰대수 ' + (upq ? '상승' : '하락') + ' 회원사') === 0; }), rows = []; if (i < 0 || !d) return null;
      for (var j = i + 1; j < L.length && rows.length < 10; j++) { if (/^# · 회원사/.test(L[j])) continue; if (!/^\d+ · /.test(L[j])) break; var c = cells(L[j]); if (c.length < 6) break; if (c.length > 7) c = [c[0], c.slice(1, c.length - 5).join(' · ')].concat(c.slice(-5)); rows.push(c); }   // 보관본은 같은 머리글이 한 번만 남아 있어 표 제목 바로 아래 줄만 읽음
      var pers = function (n) { return /○/.test(n) || (/^[A-Za-z .,'\-]+$/.test(n) && !/co\b|ltd|trad|motor|auto|car|global|inter|export|import|company|group|corp|inc/i.test(n)); }, rs = rows.filter(function (r) { return !pers(r[1]); }); if (!rs.length) return null;
      var bs = (L[i].match(/회원사 — (.+?) 대비/) || [])[1] || '직전 회차', hh = L[i + 1] && /^# · /.test(L[i + 1]) ? cells(L[i + 1]) : null, r1 = rounds().filter(function (r) { return (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)) === d.d; }).pop(), r0 = r1 && rounds()[rounds().indexOf(r1) - 1], h1 = hh ? hh[3].replace(/\s*\(대\)/, '') : /평균/.test(bs) || !r0 ? bs : (+r0[0].slice(5, 7)) + '/' + (+r0[0].slice(8, 10)), h2 = hh ? hh[4].replace(/\s*\(대\)/, '') : d.d;
      return qx_reports_head(d.d + ' 경매에서 낙찰이 가장 많이 ' + (upq ? '늘어난' : '줄어든') + ' 회원사는 ' + rs[0][1] + '입니다(' + h1 + ' ' + rs[0][3] + '대, ' + h2 + ' ' + rs[0][4] + '대, ' + rs[0][5] + '대).') + table(['회원사', '증감(대)', h1 + '(대)', h2 + '(대)'], rs.map(function (r) { return [r[1], r[5], r[3] + '대', r[4] + '대']; })) + src(nm + ' 낙찰대수 ' + (upq ? '상승' : '하락') + ' 회원사(' + bs + ' 대비 상위 10개소)'); }, '낙찰 증감 상위 회원사');
    return null;
  }

  /* ---- 이번 달 타 경매장 실적(일간보고 타 경매장 탭, 협회 주간 속보) ---- */
  function qx_reports_house(x, names) {
    var t = String(x), s = t.replace(/\s+/g, ''), K = [[/롯데(?!렌탈|렌터카|캐피탈|카드|동시)/, /롯데/], [/(?:^|[^a-z])sk(?!엔카|[a-z])/i, /^SK/], [/kg모빌리티|(?:^|[^a-z])kg(?![a-z])|k-?car|케이카/i, /^KG/i], [/오토플러스/, /오토플러스/], [/(?:^|[^가-힣])카옥션/, /^카옥션/], [/오토핸즈/, /오토핸즈/], [/글로비스/, /글로비스/], [/대구(?:경매장)/, /대구/]], hit = [];
    K.forEach(function (k) { var a = k[0].test(k[1].source === '^카옥션' ? t : s); if (a) names.forEach(function (n) { if (k[1].test(n) && hit.indexOf(n) < 0) hit.push(n); }); });
    if (!hit.length && /시장전체|전체시장|시장평균|시장낙찰률|국내(?:경매장)?시장|경매장전체|전체경매장|업계(?:전체|평균)|시장(?:은|의)?(?:낙찰|출품)|시장전년/.test(s)) hit = names.filter(function (n) { return n === '시장 전체'; });
    return hit;
  }
  function qx_reports_ser(L, yy, kind) {   // 월별 꺾은선 글자(당사 · 경매장 값 쌍) → {ms 월, own 당사 값, rows [경매장 값]}
    var i = L.findIndex(function (l) { return (kind === 'r' ? /^10%20%/ : /^05,000/).test(l) && new RegExp('(?:^|[%\\d])' + yy + '년 1월2월').test(l) && !new RegExp('\\d월' + yy + '년 1월').test(l); }); if (i < 0) return null;
    var hd = L[i].slice(L[i].indexOf(yy + '년 1월')), cut = hd.match(/^\d\d년 ((?:\d{1,2}월(?: ?\d(?:~\d)?주)?)+)/); if (!cut) return null; var ms = cut[1].match(/\d{1,2}(?=월)/g).map(Number), num = function (t) { return (t.match(kind === 'r' ? /\d{1,2}\.\d/g : /\d{1,3}(?:,\d{3})+|\d{1,3}(?!,)/g) || []).map(qx_reports_n); }, K = ms.length, A = [num(hd.slice(cut[0].length))], own = null, rows = [];
    for (var j = i + 1; j < Math.min(i + 13, L.length); j++) { if (!/^[\d.,]+$/.test(L[j])) break; A.push(num(L[j])); } A.forEach(function (a) { if (a.length === K && !own) own = a; }); if (!own) return null;
    A.forEach(function (a) { if (a.length === 2 * K && own.every(function (v, k) { return a[2 * k] === v; })) rows.push(own.map(function (v, k) { return a[2 * k + 1]; })); }); return rows.length ? { ms: ms, own: own, rows: rows } : null;
  }
  function qx_reports_past(L, yy, kind, R, me, mo) {   // 지난달 값: 마지막 달 값이 표의 이번 달 값과 같은 꺾은선이 그 경매장
    var S = qx_reports_ser(L, yy, kind), k = S ? S.ms.indexOf(mo) : -1, o = {}; if (k < 0 || k === S.ms.length - 1) return null;
    Object.keys(R).forEach(function (n) { var cur = qx_reports_n(R[n][4]); if (n === me) { if (S.own[S.own.length - 1] === cur) o[n] = S.own[k]; return; } var h = S.rows.filter(function (r) { return r[r.length - 1] === cur; }); if (h.length === 1) o[n] = h[0][k]; }); return o;
  }
  function qx_reports_mkt(x) {
    var s = String(x).replace(/\s+/g, ''); if (/주차|\d일주|주간|속보|4주|회원|수출|공매|재고|유찰|차종|뉴스|1대당|수수료|예상|예측|kai/i.test(s) || teamsHit(x).length) return null;
    var w = qx_reports_when(x), L = linesOf('일간보고'), LY = +lastDate().slice(0, 4), yy = String(LY).slice(2); if (w.md || w.wk || w.now || w.prev || w.up || (w.yr && w.yr !== LY)) return null;
    var rx = /^(\d{0,2}?)([^\d].*?)(\d{1,3}(?:,\d{3})*)(\d{2}\.\d)%(?:([▲▼][\d.]+%p)|([\d.]+%))?(?:([▲▼][\d.]+%p))?/, ry = /^(\d{0,2}?)([^\d].*?)(\d{1,3}(?:\.\d)?)%(\d{1,3}(?:,\d{3})*)(?:대)?(?:([▲▼][\d,]+대)([▲▼][\d,]+대)?|(\d{2}년.*))?›?$/;
    var sec = function (re, r) { var i = L.findIndex(function (l) { return re.test(l); }), o = {}; if (i < 0) return null; for (var j = i + 1; j < Math.min(i + 13, L.length); j++) { var m = L[j].match(r); if (!m) break; o[m[2]] = m; } return { lab: L[i], R: o }; };
    var sg = function (v) { return String(v || '').replace('▲', '+'); }, ed = (L.filter(function (l) { return /^\d{2}년 1월~\d+\/\d+낙찰\(대\)낙찰률/.test(l); })[0] || '').match(/1월~(\d+\/\d+)/), meRe = /코오롱(?!인증|모빌리티|글로|아우|mall|모터스)|당사|우리(?!은행|금융)|자사(?!매입|용|랑)/, mine = meRe.test(s);
    // 올해 누적 대수 · 'SK'만 쓴 낙찰률
    if (!w.month) {
      var skR = /(?:^|[^a-z])sk(?!렌|엔카|[a-z])/i.test(s) && /낙찰률/.test(s) && !/비교|차이|대비|순위/.test(s);
      if (!/올해|금년|누적/.test(s) || (!skR && (!/몇대|대수|팔았|팔린/.test(s) || /낙찰률|점유율/.test(s)))) return null; var ya = sec(/^\d{2}년 1월~\d+\/\d+낙찰\(대\)낙찰률/, rx), yb = sec(/^\d{2}년 1월~\d+\/\d+점유율출품\(대\)/, /^(\d{0,2}?)([^\d].*?)(\d{1,3}(?:\.\d)?)%(\d{1,3}(?:,\d{3})+)/); if (!ya || !ed) return null;
      var hy = qx_reports_house(x, Object.keys(ya.R)); if (hy.length !== 1 || (skR && !/^SK/.test(hy[0]))) return null; var a = ya.R[hy[0]], b = yb && yb.R[hy[0]], sell = /팔|낙찰/.test(s) || !/출품/.test(s); if (!sell && !b) return null;
      return qx_reports_head(hy[0] + ' ' + (skR ? '낙찰률은 올해 누적 ' + a[4] + '%입니다(1월~' + ed[1] + ', 낙찰 ' + a[3] + '대' + (a[6] ? ', 지난해 ' + a[6] : '') + ').' : (sell ? '낙찰은 올해 누적 ' + a[3] + '대입니다' : '출품은 올해 누적 ' + b[4] + '대입니다') + '(1월~' + ed[1] + ', 낙찰률 ' + a[4] + '%).')) + kp(hy[0] + ' · 20' + ya.lab.slice(0, 2) + '년 1월~' + ed[1], [['낙찰', a[3] + '대', '', '', 'nt'], ['낙찰률', a[4] + '%', sg(a[7]), a[6] ? '지난해 ' + a[6] : '']].concat(b ? [['출품', b[4] + '대', '', '점유율 ' + b[3] + '%', 'nt']] : [])) + src('일간보고 타 경매장 탭(협회 발표 기준, ' + ed[1] + '까지)');
    }
    var A = sec(/^\d{1,2}월 .*낙찰\(대\)낙찰률전월 대비전년 대비/, rx), B = sec(/^\d{1,2}월 .*점유율출품\(대\)전월 대비전년 대비/, ry); if (!A) return null; var lm = A.lab.match(/^(\d{1,2})월 (.*?)낙찰\(대\)/); if (!lm) return null; var N = Object.keys(A.R), me = N.filter(function (n) { return /^코오롱/.test(n); })[0], pastM = w.month !== +lm[1]; if (pastM && w.month > +lm[1]) return null;
    var h = qx_reports_house(x, N), share = /점유/.test(s) && !/낙찰/.test(s); if (me && mine && (h.length || share) && h.indexOf(me) < 0) h.push(me);
    var all = !h.length && (/경매장(?:별|마다|들|순위|비교)|(?:타|다른|어느|무슨|어떤)경매장|경매장(?:중|끼리)/.test(s) || (/경매장/.test(s) && /순위|제일|가장|젤|비교|꼴찌|최하위|1위|1등|많은|적은|높은|낮은|많이/.test(s)));
    if (!all && share && !h.length && me && !/순위|몇위|제일|가장|비교|팀|업체|차/.test(s)) h.push(me); if (!all && h.length < 2 && /순위|몇위|제일|가장|비교/.test(s)) return null;
    var tl = lm[1] + '월 ' + lm[2], per = tl + (ed ? '(' + ed[1] + '까지, 협회 주간 속보)' : '(협회 주간 속보)'), sr = src('일간보고 타 경매장 탭 · ' + tl + (ed ? ', ' + ed[1] + '까지' : '') + '(협회 주간 속보)'), low = /낮은|적은|저조|꼴찌|최하위|최저/.test(s), kn = /출품|점유/.test(s) && !/낙찰|팔|판/.test(s), kw = !kn && !/낙찰률|률|율/.test(s) && /낙찰대수|낙찰\S{0,4}많|많이(?:판|팔|낙찰)|많은|적은|몇대|팔/.test(s);
    // 지난달: 월별 꺾은선 값(낙찰률 · 출품대수)
    if (pastM) {
      if (kw || share) return null; if (!h.length && !all) return null; var V = qx_reports_past(L, yy, kn ? 'n' : 'r', kn ? (B ? B.R : {}) : A.R, me, w.month); if (!V) return null; var f = function (v) { return kn ? n0(v) + '대' : p1(v); }, nm = kn ? '출품' : '낙찰률', s2 = src('일간보고 타 경매장 탭 월별 ' + (kn ? '출품대수' : '낙찰률') + ' 그래프(협회 발표 기준)');
      if (all) { var hv = Object.keys(V).filter(function (n) { return n !== '시장 전체'; }); if (hv.length < 5) return null; hv.sort(function (a, b) { return low ? V[a] - V[b] : V[b] - V[a]; }); return qx_reports_head(w.month + '월 ' + nm + '이 가장 ' + (kn ? (low ? '적은' : '많은') : (low ? '낮은' : '높은')) + ' 경매장은 ' + hv[0] + '(' + f(V[hv[0]]) + ')입니다' + (V['시장 전체'] !== undefined ? '(시장 전체 ' + f(V['시장 전체']) + ').' : '.')) + table(['경매장', kn ? '출품(대)' : '낙찰률(%)'], hv.slice(0, 10).map(function (n) { return [n, V[n]]; }), kn ? [0, 0] : [0, 'p']) + s2; }
      if (!/낙찰률|출품|비교|차이|대비|얼마|어때|어땠|몇|실적|현황|월$|월[?？.]*$/.test(s) || h.some(function (n) { return V[n] === undefined; })) return null;
      if (h.length > 1) return qx_reports_head(w.month + '월 ' + nm + '은 ' + h.map(function (n) { return n + ' ' + f(V[n]); }).join(', ') + '입니다' + (h.length === 2 && !kn ? '(차이 ' + Math.abs(V[h[0]] - V[h[1]]).toFixed(1) + '%p).' : '.')) + s2;
      var free = !/낙찰률|률|율|출품/.test(s), V2 = free && B ? qx_reports_past(L, yy, 'n', B.R, me, w.month) : null, n2 = V2 && V2[h[0]]; if (free && !n2) return null;
      var cr = kn ? B.R[h[0]] : A.R[h[0]]; return qx_reports_head(h[0] + ' ' + w.month + '월 ' + (n2 ? '출품은 ' + n0(n2) + '대, ' : '') + nm + '은 ' + f(V[h[0]]) + '입니다(' + tl + ' ' + (n2 ? '낙찰률 ' : '') + (kn ? cr[4] + '대' : cr[4] + '%') + (V['시장 전체'] !== undefined && h[0] !== '시장 전체' ? ', ' + w.month + '월 시장 전체 ' + f(V['시장 전체']) : '') + ').') + s2;
    }
    if (all && /낙찰|출품|점유|실적|현황|순위|비교|어때|판|팔/.test(s)) {
      kn = kn && B; var hs = N.filter(function (n) { return n !== '시장 전체'; }), P = function (n) { return kn ? qx_reports_n((B.R[n] || [])[4]) || 0 : kw ? qx_reports_n(A.R[n][3]) : +A.R[n][4]; };
      hs.sort(function (a, b) { return low ? P(a) - P(b) : P(b) - P(a); }); var S0 = A.R['시장 전체'], SB = B && B.R['시장 전체'], V1 = function (n) { return kn || kw ? n0(P(n)) + '대' : p1(P(n)); };
      return qx_reports_head(tl + (ed ? '(' + ed[1] + '까지)' : '') + ' ' + (kn ? '출품이' : kw ? '낙찰이' : '낙찰률이') + ' 가장 ' + (kn || kw ? (low ? '적은' : '많은') : (low ? '낮은' : '높은')) + ' 경매장은 ' + hs[0] + '(' + V1(hs[0]) + ')입니다. 다음은 ' + hs[1] + '(' + V1(hs[1]) + ')이며 시장 전체는 ' + (kn ? (SB ? SB[4] : '') + '대' : S0 ? (kw ? S0[3] + '대' : S0[4] + '%') : '') + '입니다.') +
        table(kn ? ['경매장', '출품(대)', '출품 점유율(%)', '낙찰률(%)'] : kw ? ['경매장', '낙찰(대)', '낙찰률(%)', '전월 대비', '전년 대비'] : ['경매장', '낙찰률(%)', '낙찰(대)', '전월 대비', '전년 대비'], hs.slice(0, 10).map(function (n) { var a = A.R[n], b = B && B.R[n], k = qx_reports_n(a[3]); return kn ? [n, P(n), b ? +b[3] : '', +a[4]] : kw ? [n, k, +a[4], sg(a[5]), sg(a[7])] : [n, +a[4], k, sg(a[5]), sg(a[7])]; }), kn ? [0, 0, 'p', 'p'] : kw ? [0, 0, 'p'] : [0, 'p', 0]) + sr;
    }
    if (!h.length || !/낙찰|출품|점유|실적|현황|어때|어땠|얼마|몇|월$|월[?？.]*$|전년|전월|팔|차이|대비|비교/.test(s)) return null;
    if (h.length > 1) {   // 경매장끼리 비교
      var sh2 = share || kn, g = function (n) { return sh2 ? (B && B.R[n] ? +B.R[n][3] : NaN) : +A.R[n][4]; }; if (h.some(function (n) { return isNaN(g(n)); })) return null;
      var tb2 = table(['경매장', '낙찰률(%)', '낙찰(대)'].concat(B ? ['출품(대)', '출품 점유율(%)'] : []), h.map(function (n) { var a = A.R[n], b = B && B.R[n]; return [n, +a[4], qx_reports_n(a[3])].concat(B ? [b ? qx_reports_n(b[4]) : '', b ? +b[3] : ''] : []); }), [0, 'p', 0, 0, 'p']);
      return qx_reports_head(tl + ' ' + (kw ? '낙찰은 ' + h.map(function (n) { return n + ' ' + A.R[n][3] + '대'; }).join(', ') : sh2 ? '출품은 ' + h.map(function (n) { return n + ' ' + B.R[n][4] + '대(점유율 ' + B.R[n][3] + '%)'; }).join(', ') : '낙찰률은 ' + h.map(function (n) { return n + ' ' + A.R[n][4] + '%'; }).join(', ')) + '입니다' + (h.length === 2 && !kw && !sh2 ? '(차이 ' + Math.abs(g(h[0]) - g(h[1])).toFixed(1) + '%p).' : '.')) + tb2 + sr;
    }
    if (h[0] === me && !share) return null;   // 당사 월 실적은 기존 답에 맡김
    var p = A.R[h[0]], q = B && B.R[h[0]], T = A.R['시장 전체'], onN = kn && q, onK = !onN && /몇대|낙찰대수|팔/.test(s) && !/낙찰률/.test(s);
    return qx_reports_head(h[0] + ' ' + per + ' ' + (onN && /점유/.test(s) ? '출품 점유율은 ' + q[3] + '%입니다(출품 ' + q[4] + '대, 전월 대비 ' + sg(q[5]) + ').' : onN ? '출품은 ' + q[4] + '대입니다(전월 대비 ' + sg(q[5]) + ', 전년 대비 ' + sg(q[6]) + ').' : onK ? '낙찰은 ' + p[3] + '대, 낙찰률은 ' + p[4] + '%입니다.' : '낙찰률은 ' + p[4] + '%입니다(전월 대비 ' + sg(p[5]) + ', 전년 대비 ' + sg(p[7]) + ').')) +
      kp(h[0] + ' · ' + tl, [['낙찰률', p[4] + '%', sg(p[5]), '전월 대비 증감, 전년 대비 ' + sg(p[7]), /^▼/.test(p[5] || '') ? 'dn' : 'up'], ['낙찰', p[3] + '대', '', '', 'nt']].concat(q ? [['출품', q[4] + '대', sg(q[5]), '전월 대비 증감, 전년 대비 ' + sg(q[6]), /^▼/.test(q[5] || '') ? 'dn' : 'up']].concat(h[0] !== '시장 전체' ? [['출품 점유율', q[3] + '%', '', '', 'nt']] : []) : []), T && h[0] !== '시장 전체' ? '시장 전체 낙찰률 ' + T[4] + '%(낙찰 ' + T[3] + '대)' : '월 마감 전 속보라 협회 월간 발표 뒤 값이 바뀔 수 있습니다.') + sr;
  }

  function qx_reports_short(x) { return String(x).replace(/플매/g, '플랫폼매입').replace(/(^|[^가-힣])출영(?=팀|[^가-힣]|은|는|이|의|$)/g, '$1출품영업').replace(/(^|[^가-힣])법영(?=팀|[^가-힣]|은|는|이|의|$)/g, '$1법인영업'); }
  function qx_reports_run(x) {
    var F = [qx_reports_pub, qx_reports_talk, qx_reports_pred, qx_reports_calc, qx_reports_val, qx_reports_stock, qx_reports_ord, qx_reports_why, qx_reports_avg, qx_reports_member, qx_reports_mkt], h = null;
    for (var i = 0; i < F.length && !h; i++) { try { h = F[i](x); } catch (e) { h = null; } } return h;
  }
  function qx_reports_next(x) {
    var c = ST.ctx, q = c && c.rp && c.q ? String(c.q) : ''; if (!q) return null; var t = String(x).trim().replace(/[?？.~!\s]+$/, '').replace(/^(?:그럼|그러면|그렇다면|그리고|근데|아|음|혹시)\s+/, ''); if (!t || t.length > 34) return null;
    var per = '(?:20\\d\\d\\s*년\\s*)?(?:1[0-2]|[1-9])\\s*월\\s*(?:의|제)?\\s*(?:[1-6]\\s*주\\s*차|(?:첫|둘|두|셋|세|넷|네|다섯)\\s*(?:째|번째)?\\s*주)|(?:20\\d\\d\\s*년\\s*)?(?:1[0-2]|0?[1-9])\\s*(?:\\/|월)\\s*(?:3[01]|[12]\\d|0?[1-9])(?:\\s*일)?(?![\\d\\/])|(?:20\\d\\d\\s*년\\s*|작년\\s*)?(?:1[0-2]|[1-9])\\s*월(?:달)?(?!\\s*\\d)|(?:이번|지난번?|저번|다음|금)\\s*(?:주(?!차|문|요)|달|경매|회차)|(?:직전|최근|마지막)\\s*(?:경매|회차)|당월|전월';
    var P = new RegExp(per, 'g'), TM = /출품\s*영업(?:팀)?|에프씨|fc(?:팀)?|법인\s*(?:영업)?(?:팀)?|플랫폼\s*(?:매입)?(?:팀)?|코오롱\s*인증\s*중고차\s*(?:\(시너지\))?|인증\s*중고차|시너지(?:팀)?|소매\s*(?:판매)?(?:팀)?/gi, HS = /롯데(?:오토옥션)?|sk\s*(?:렌터카)?(?:오토옥션)?|kg\s*(?:모빌리티)?|(?:현대)?글로비스|오토플러스|오토핸즈|카옥션|대구\s*경매장|케이카|시장\s*전체/gi;
    var pubQ = /공매/.test(q), names = []; if (pubQ) { try { names = qx_reports_vnm(qx_reports_vtb(qx_reports_pubSec(0))); } catch (e) {} }
    var r = t, nw = q, ch = false, m, v = [];
    // 바꿀 자리마다: 새 말을 앞 질문의 같은 종류 말과 바꾸고, 없으면 앞에 붙임
    var swap = function (re, val) { var done = false; nw = nw.replace(new RegExp(re.source, re.flags.indexOf('g') < 0 ? re.flags + 'g' : re.flags), function () { if (done) return ' '; done = true; return val; }); if (!done) nw = val + ' ' + nw; ch = true; };
    if (/재고/.test(q) && !/기간|월\s*말/.test(t) && qx_reports_days(t.replace(/\s+/g, ''))) { var k2 = qx_reports_run('재고 ' + t); if (k2) { ST.ctx = { q: '재고 ' + t, rp: 1 }; return qx_reports_tag(k2, '재고 ' + t); } return null; }
    if (pubQ && names.length) { v = qx_reports_vend('공매 ' + t, names); if (v.length) { var o = qx_reports_vend(q, names); o.forEach(function (n) { nw = nw.replace(n, ' ').replace(n.split('(')[0], ' '); }); if (o.length && qx_reports_vend(nw, names).length) return null; nw = v.join(' ') + ' ' + nw; ch = true; v.forEach(function (n) { [n, n.replace(/\(.*$/, ''), n.replace(/캐피탈$/, ''), n.replace(/코리아$/, '')].forEach(function (z) { if (z.length > 1) r = r.replace(new RegExp(z.replace(/[()]/g, '\\$&'), 'i'), ' '); }); }); } }
    if ((m = r.match(P))) { if (m.length > 1) return null; r = r.replace(m[0], ' '); if (/^\s*(?:이번|지난|저번)\s*달/.test(m[0]) && /주차|\d\s*\/\s*\d/.test(q)) return null; swap(P, m[0].trim()); }
    else if ((m = r.match(/([1-6])\s*주\s*차/))) { var pm = q.match(/(?:20\d\d\s*년\s*)?(1[0-2]|[1-9])\s*월/) || q.match(/(1[0-2]|[1-9])\s*\/\s*\d/), mo = pm ? pm[1] : ''; if (!mo) return null; r = r.replace(m[0], ' '); swap(P, mo + '월 ' + m[1] + '주차'); }
    if ((m = r.match(TM))) { if (m.length > 2) return null; m.forEach(function (z) { r = r.replace(z, ' '); }); swap(new RegExp('(?:' + TM.source + ')|팀별|전사', 'gi'), m.join('이랑 ')); }
    if (qx_reports_house(q, ['롯데', 'SK', 'KG', '오토플러스', '카옥션', '오토핸즈', '글로비스', '대구', '시장 전체']).length && !pubQ) { if ((m = r.match(HS)) && m.length === 1) { r = r.replace(m[0], ' '); swap(HS, m[0]); } else if ((m = r.match(/코오롱\s*오토옥션|당사|우리(?:\s*회사)?/)) && !ch) { r = r.replace(m[0], ' '); nw = nw + ' 코오롱오토옥션 비교'; ch = true; } }
    if (/[abcd]\s*그룹/i.test(q) && (m = r.match(/[abcd]\s*그룹/gi)) && m.length === 1) { r = r.replace(m[0], ' '); swap(/[abcd]\s*그룹/gi, m[0]); }
    if (/초회|재출품|\d회/.test(q) && (m = r.match(/초회|재출품|[2-5]\s*회(?!\s*차)(?:\s*이상)?/g)) && m.length === 1) { r = r.replace(m[0], ' '); swap(/초회|재출품|[2-5]\s*회(?!\s*차)(?:\s*이상)?(?:\s*재출품)?/g, m[0]); }
    if (/참여/.test(q) && (m = r.match(/실시간|부재자(?:만)?|누적/g)) && m.length === 1) { r = r.replace(m[0], ' '); swap(/실시간|부재자(?:만)?|누적/g, m[0]); }
    if (!ch) return null;
    r = r.replace(/경매|회차|기준|때|건|것|거|쪽|팀/g, ' ').replace(/(?:은|는|도|의|만|에|에는|에서는|요|으로|로|이|가|랑|이랑|어때|어땠어|어떻게\s*돼|얼마야|얼마|얼마나|몇|대|알려줘|알려|보여줘|봐줘|궁금해|말해줘|야|나요|인가요?|이야)(?=\s|$)/g, ' ').replace(/(?:은|는|도|요)/g, ' ').replace(/\s+/g, ''); if (r) return null;
    nw = nw.replace(/\s+/g, ' ').trim(); var h = qx_reports_run(nw); if (!h) return null; ST.ctx = { q: nw, rp: 1 }; return qx_reports_tag(h, nw);
  }
  function qx_reports_tag(h, q) { var p = '<p class="cbm">이어서 이해한 질문: ' + esc(q) + '</p>'; return h.then ? h.then(function (z) { return p + z; }) : p + h; }
  function qx_reports(x0) {
    x0 = String(x0 || ''); if (!KB || x0.length > 160) return null;
    // 2026-12-26 합칠 때: 다른 묶음이 더 맞게 답하는 질문은 넘김(출품 구조 단가 · 경공매 · 경매장 주간 값 · 회차 조건 · 실시간 수출 내수 나눔)
    if (/출품대행.*상품\s*마진|경공매|\d\s*대\s*(?:이상|이하|초과|미만|넘|안\s*되|밑)[^?]*회차|실시간.*수출.*내수|실시간.*내수.*수출/.test(x0) || (/\d{1,2}\s*월\s*\d\s*주(?!\s*차)/.test(x0) && /롯데|글로비스|K\s*카|케이카|SK|에스케이|오토벨|셀카|경매장|KAA|오토허브/i.test(x0))) return null;
    if (/재출품/.test(x0) && /신규/.test(x0) && /비교|차이|이랑|하고|와|과|대비|vs/i.test(x0)) x0 = x0.replace(/신규(?:\s*출품)?/, '초회');
    var x = qx_reports_short(x0), h = qx_reports_run(x), i;
    if (!h) { try { var nx = qx_reports_next(x); if (nx) return nx; } catch (e) {} }
    if (!h) {   // 아직 열리지 않은 다음 경매 날짜가 재고 질문에 붙으면 날짜 숫자를 차종으로 읽지 않게 날짜를 떼고 다시 물음
      var na = nextAuc(), w = qx_reports_when(x); if (na && w.up && w.md && /유찰\s*재고|재고/.test(x) && !/예상|예측|공매/.test(x)) { var y = x.replace(new RegExp(na.mo + '\\s*(?:\\/|월)\\s*' + na.dd + '\\s*일?(?:\\s*(?:에|경매|회차|기준))*'), ' ').replace(/\s+/g, ' ').trim(); if (y !== x && y.length > 2) { var g = answer(y); if (typeof g === 'string') return tk(na.t + ' 경매는 아직 열리지 않아 지금 게시된 값으로 답합니다.') + g; } }
      if (w.up && !w.md && !w.wk && /(?:이번|금)\s*주/.test(x)) {   // 월 · 화요일의 '이번 주'는 경매 전이라 가장 최근 회차로 답하고 그 사실을 먼저 적음
        var y2 = x.replace(/(?:이번|금)\s*주(?:에|의|는)?/, '최근 회차 '), F2 = [qx_reports_ord, qx_reports_avg, qx_reports_member].concat(teamsHit(x).length === 1 ? [] : [qx_reports_why]); for (i = 0; i < F2.length && !h; i++) { try { h = F2[i](y2); } catch (e) { h = null; } }
        if (typeof h === 'string') { ST.ctx = { q: x, rp: 1 }; return tk('이번 주 경매' + (na ? '(' + na.t + ')' : '') + '는 아직 열리지 않아 가장 최근 회차로 답합니다.') + h; } }
      return null;
    }
    ST.ctx = { q: x, rp: 1 }; return h;
  }
  /* 2026-12-26 13:41 점검: kai */
  /* 묶음: KAI 라이브 옥션 · 출품 구조 분석 · 회원 명부. 숫자는 kb.json의 화면 글자와 '출품 구조 …' 표(kb_add.py)에서만 읽음. 못 읽으면 null */
  function qx_kai_has(re) { return linesOf('KAI 라이브 옥션').filter(function (l) { return re.test(l); })[0] || ''; }
  function qx_kai_i(v) { return +String(v).replace(/[^\d.]/g, ''); }
  function qx_kai_asof() { return ((linesOf('KAI 라이브 옥션')[1] || '').split(' · ')[0] || '').trim(); }   // 12/23 경매 종료 기준
  function qx_kai_word(z) { return /(^|[^a-z])kai(?=fc|[^a-z]|$)|라이브옥션/i.test(z) || /(^|[^스])카이(?!엔|로|런|사르|맨)/.test(z); }
  function qx_kai_out(x, tag, h, s) {   // 이어 묻기 기준과 출처를 남기고 답을 돌려줌
    var m = String(h).match(/\u0001([\s\S]*?)\u0002/); if (m) h = m[1] + String(h).replace(m[0], '');   // 물은 기간의 값이 없다는 안내는 답 맨 앞으로
    ST.ctx = { q: String(x), kai: tag }; ST.src = '출처 · ' + s; return h + src(s);
  }
  function qx_kai_b(t, sub) { return '<p><b>' + esc(t) + '</b>' + (sub ? esc(sub) : '') + '</p>'; }
  var QX_KAI_LEAD = /^(?:그럼|그러면|그중에서|그중에|그중|거기서|거기|근데|그런데|그건|그리고|혹시)+/;
  function qx_kai_ctx(tag) { return ST.ctx && ST.ctx.kai === tag ? String(ST.ctx.q || '') : ''; }

  /* ---- 회원 명부(수출 · 내수 회원 개소) ---- */
  function qx_kai_join(x, z) {   // 경매 참여 · 실시간 참여 회원의 수출 · 내수 구성(주간보고 회원 현황). 해당 없으면 undefined
    var c = qx_kai_ctx('join'), fm = c && z.replace(QX_KAI_LEAD, '').match(/^(수출|내수)(?:회원)?(?:만|은|는|쪽은|도)?(?:몇개소)?(?:야|요)?[?？.]*$/);
    if (!fm && !(/참여(?!기록)|실시간/.test(z) && /회원|업체|개소/.test(z) && /수출|내수/.test(z) && /몇|개소|나눠|나누|각각|따로|비중|비율|구성|얼마/.test(z))) return undefined;
    if (/미참여|불참|참여(?:안|하지|않|없|이력)|공매|매출|이익|차종|나라|국가|재고|매칭|매치|활성|이행|지난|작년|전주|목표|누적|\d월|\d\/\d|추이|kai/i.test(z)) return undefined;
    var L = linesOf('주간보고'), g = function (re) { for (var i = 0; i < L.length; i++) { var m = L[i].match(re); if (m) return m; } return null; };
    var D = g(/^실시간 내수 회원\s*\(개소\) · ([\d,]+) · ([\d,]+) · ([+▼][\d,]+) ·/), E = g(/^실시간 수출 회원\s*\(개소\) · ([\d,]+) · ([\d,]+) · ([+▼][\d,]+) ·/), A = g(/^경매 참여경매 참여 ([\d,]+)개소/), R = g(/실시간 참여 ([\d,]+)개소\(회차당 목표/), w = String((L.join('\n').match(/(\d{1,2}월 \d주차) · 경매 (\d{1,2}\/\d{1,2})/) || []).slice(1, 3).join(' · 경매 '));
    if (!D || !E || !R || qx_kai_i(D[2]) + qx_kai_i(E[2]) !== qx_kai_i(R[1])) return null;
    var V = { '내수': D, '수출': E }, ks = fm ? [fm[1]] : ['내수', '수출'].filter(function (k) { return z.indexOf(k) >= 0; }), all = qx_kai_i(R[1]), ct = function (k) { return ['실시간 참여 ' + k + ' 회원', V[k][2] + '개소', V[k][3] + '개소', '실시간 참여의 ' + p1(qx_kai_i(V[k][2]) / all * 100)]; };
    return qx_kai_out('실시간 참여 회원 수출 내수 몇 개소', 'join', qx_kai_b((A && !fm && !/실시간/.test(z) ? '경매 참여 회원 ' + A[1] + '개소 · 그중 ' : '') + '실시간 참여 회원 ' + ks.map(function (k) { return k + ' ' + V[k][2] + '개소'; }).join(' · '), '(실시간 참여 ' + R[1] + '개소 중' + (w ? ', ' + w : '') + ')') + kp('', ks.map(ct).concat(['내수', '수출'].filter(function (k) { return ks.indexOf(k) < 0; }).map(ct)).concat(A ? [['경매 참여 회원', A[1] + '개소', '', '실시간 + 부재자 + 후상담', 'nt']] : []), '증감은 직전 주 대비입니다. 수출 · 내수 구분은 실시간 참여 회원만 게시되고, 부재자 · 후상담까지 더한 경매 참여 회원은 합계만 게시됩니다'), '주간보고 회원 현황' + (w ? '(' + w + ')' : ''));
  }
  function qx_kai_mem(x, z) {
    z = z.replace(/내수출품/g, '내수_출품');   // 붙여 쓴 '내수 출품' 안의 '수출'
    var T = KB.tables['회원 명부 현황']; if (!T) return null;
    var row = function (k) { return T.rows.filter(function (r) { return r[0] === k; })[0]; }, A = row('전체'), E = row('수출'), D = row('내수'); if (!A || !E || !D) return null;
    var LB = [['비활성', 5, '비활성 회원'], ['활성', 4, '활성 회원'], ['참여기록', 6, '경매 참여 기록이 없는 회원'], ['가입신청', 7, '가입 신청 중인 회원'], ['낙찰회원', 2, '낙찰 회원'], ['출품회원', 3, '출품 회원']];
    var stOf = function (s) { var n = String(s).replace(/\s+/g, ''); return LB.filter(function (a) { return n.indexOf(a[0]) >= 0; })[0] || ['', 1, '회원']; };
    var tm = qx_kai_join(x, z); if (tm !== undefined) return tm;
    var bad = /참여(?!기록)|실시간|부재자|매출|이익|재고|차종|국가|나라|공매|후상담|매칭|매치|이행|연락|모집|대수|몇대|\d대|비중|비율|추이|늘었|늘어|늘고|줄었|줄어|줄고|증가|감소|대비|비교|지난|전주|작년|목표|신규|탈퇴|kai|\d월|\d\/\d/i;
    var c = ST.ctx ? String(ST.ctx.q || '') : '', cz = c.replace(/\s+/g, ''), st = null, ks = [];
    var fm = z.match(/^(?:그럼|그러면|그중에?|거기서|근데|그런데|그건)?(수출|내수)(?:회원)?(?:만|은|는|쪽은|쪽만|쪽|도|으로|으로는|기준|기준으로)?(?:따로)?(?:보면|볼때|몇개소|몇곳|몇명|얼마나|얼마|어때|몇이나)?(?:야|요|예요|이야|돼|되|인가요|인데)?[?？.]*$/);
    if (fm && /회원/.test(cz) && (/활성|참여기록|가입신청|명부|(?:낙찰|출품)회원(?!사)/.test(cz) || (!/회원사/.test(cz) && /몇|개소|회원수|현황/.test(cz))) && !/매출|이익|재고|차종|국가|나라|공매|후상담|이행|연락|모집|대수|몇대|비중|비율|신규|탈퇴/.test(cz)) { st = stOf(cz); ks = [fm[1]]; }
    else if (/회원(?!사)/.test(z) && !/회원사/.test(z) && /수출|내수/.test(z) && /몇(?:개소|명|곳|개|군데|이)|회원수|개소|각각|얼마나|따로/.test(z) && !bad.test(z.replace(/수출.{0,6}내수.{0,8}비교|비교해\S*$/g, '')) && !countriesHit(x).length) {
      st = stOf(z); ks = ['수출', '내수'].filter(function (k) { return z.indexOf(k) >= 0; }); if (st[0] && ks.length < 2) return null;   // 한쪽 + 활성 · 비활성은 이전부터 맞게 답함
    } else return null;
    var asof = (String(T.desc).match(/명부\s*(\d{4}\.\d{2}\.\d{2})/) || [])[1] || '', i = st[1], rs = ks.map(row), rest = A[1] - E[1] - D[1];
    var h = qx_kai_b(ks.map(function (k, j) { return k + ' ' + st[2] + ' ' + n0(rs[j][i]) + '개소'; }).join(' · '), asof ? '(회원 명부 ' + asof + ' 기준)' : '');
    var cs = ks.map(function (k, j) { var r = rs[j]; return [k + ' ' + st[2], n0(r[i]) + '개소', '', i === 1 ? '낙찰 회원 ' + n0(r[2]) + ' · 출품 회원 ' + n0(r[3]) + '개소' : k + ' 회원 ' + n0(r[1]) + '개소 중', 'nt']; });
    cs.push(['전체 ' + st[2], n0(A[i]) + '개소', '', i === 1 && rest > 0 ? '수출 · 내수 구분이 적히지 않은 회원 ' + n0(rest) + '개소 포함' : '', 'nt']);
    var ra = linesOf('회원사 분석').join('\n'), m1 = ra.match(/수출 회원사\s*([\d,]+)개소/), m2 = ra.match(/내수 회원사\s*([\d,]+)개소/);
    var cap = i === 1 && m1 && m2 ? '회원사 분석의 수출 회원사 ' + m1[1] + '개소 · 내수 회원사 ' + m2[1] + '개소는 올해 낙찰 자료로 센 값이라 기준이 다릅니다' : /활성/.test(st[0]) ? '활성 = 최근 3개월 경매 참여 또는 낙찰' : '';
    return qx_kai_out(ks.join(' · ') + ' ' + st[2] + ' 몇 개소', 'mem', h + kp('', cs, cap), '회원 명부 현황' + (asof ? '(' + asof + ' 기준)' : ''));
  }

  /* ---- KAI 수출업체별 조건 ---- */
  function qx_kai_coList() {   // [{n, a 조건 일치, b 확인 필요, c 일부 불일치, cars, cond}]
    var L = linesOf('KAI 라이브 옥션'), re = /^(.+?)(\d+)조건 일치(\d+)확인 필요(\d+)일부 불일치$/, R = [], cur = null, i, m;
    for (i = 0; i < L.length; i++) {
      if ((m = L[i].match(re))) { cur = { n: m[1], a: +m[2], b: +m[3], c: +m[4], cars: [], cond: '', k: 0 }; R.push(cur); continue; }
      if (!cur) continue; if (/^조건 일치 · 확인 필요 차량|^필터|^선택 ·/.test(L[i])) break;
      if ((m = L[i].match(/^(.+?) (\d{4})년 \d{2,3}[가-힣]\d{4}$/))) { cur.cars.push(m[1] + ' ' + m[2] + '년식'); continue; }
      if (/^조건이 모두 맞는 차 없음/.test(L[i])) continue;
      if (!cur.cond && L[i].length > 3) cur.cond = L[i].split(' · ').filter(function (t) { return !/○/.test(t); }).join(' · ').replace(/[「」]/g, '').replace(/\s*→\s*/g, ', ').replace(/(\S+) X(?= · |$)/g, '$1 제외');
    }
    return R;
  }
  function qx_kai_spot(x, t) {   // 빈칸을 무시하고 이름 t가 낱말 처음에서 시작하는 자리. '몇 프로 카니발'의 '프로카', '대한무역' 안의 '한무역'은 뺌
    var s = String(x).trim().toLowerCase(), z = '', at = [], i, q = -1; for (i = 0; i < s.length; i++) if (!/\s/.test(s.charAt(i))) { at.push(i); z += s.charAt(i); }
    var one = z.length === s.length;
    while ((q = z.indexOf(t, q + 1)) >= 0) {
      var bf = z.slice(0, q), af = z.slice(q + t.length), w = one ? bf : s.slice(0, at[q]).split(/\s/).pop();
      if (/^[a-z]/.test(t) && /[a-z]$/.test(bf) || /[a-z]$/.test(t) && /^[a-z]/.test(af)) continue;
      if (t === '프로카' && (/(?:몇|\d|퍼센트|율|률이?)$/.test(bf) || /^(?:니발|렌스|이엔|이맨|마로|이런|운티|스타|자흐|타르|메룬|이로|고|셰어)/.test(af))) continue;
      if (!w || !/[가-힣]$/.test(w) || /(?:^|[^가-힣])(?:주식회사|카이|그럼|그러면|근데|그런데|그리고|혹시|그중|그중에|이번에|지금|이번주)$/.test(w) || (one && /(?:에|에서|은|는|이|도|의|랑|중|면|데|업체|상사|회사|주)$/.test(w))) return { p: q, e: q + t.length, z: z };
    }
    return null;
  }
  function qx_kai_kor(t) {   // 영문 이름을 읽는 소리로(TG KOREA = 티지코리아, MIK = 엠아이케이)
    var K = { a: '에이', b: '비', c: '씨', d: '디', e: '이', f: '에프', g: '지', h: '에이치', i: '아이', j: '제이', k: '케이', l: '엘', m: '엠', n: '엔', o: '오', p: '피', q: '큐', r: '알', s: '에스', t: '티', u: '유', v: '브이', w: '더블유', x: '엑스', y: '와이', z: '제트' };
    return String(t).toLowerCase().replace(/korea/g, '코리아').replace(/[a-z]/g, function (c) { return K[c]; });
  }
  function qx_kai_coHit(x) {   // 업체 이름(괄호 안 다른 이름 포함)
    var H = qx_kai_coList().filter(function (r) { return r.n.toLowerCase().split(/[()]/).map(function (t) { return t.replace(/\s+/g, ''); }).filter(function (t) { return t.length >= 3; }).some(function (t) { return !!qx_kai_spot(x, t); }); });
    return H.sort(function (p, q) { return q.n.length - p.n.length; })[0] || null;
  }
  function qx_kai_coAlias(x) {   // 줄여 부른 이름(도이치중고차 · 벤투스 · TG코리아). 이름 앞부분과 같고 바로 뒤가 조사나 조건 낱말일 때만, 한 곳일 때만
    var y = qx_kai_kor(x), G = [];
    qx_kai_coList().forEach(function (r) {
      var N = qx_kai_kor(r.n.split('(')[0].replace(/\s+/g, '')), k, h;
      for (k = N.length; k >= 3; k--) { h = qx_kai_spot(y, N.slice(0, k)); if (h && /^(?:$|(?:은|는|이|가|의|도|에|랑|에서|한테|쪽|만)?(?:$|[?？.!]|조건|확인|일부|불일치|맞는|찾|어떤|무슨|원하|원해|선호|관심|어느|나라|몇대|어때))/.test(h.z.slice(h.e))) { G.push([r, k]); break; } }
    });
    G.sort(function (a, b) { return b[1] - a[1]; }); return G.length && (G.length === 1 || G[0][1] > G[1][1]) ? G[0][0] : null;
  }
  function qx_kai_coWant(r, all) {   // 차량별 판정 칸에서 그 업체가 찾는 나라 · 차종 묶음을 모음
    var L = linesOf('KAI 라이브 옥션'), V = all.map(function (a) { return a.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), J = '(?:조건 일치|확인 필요|일부 불일치)', me = r.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp(me + J + '(.+?)(?=(?:' + V + ')' + J + '|$)', 'g'), G = {}, out = [], i, m;
    var det = /^(?:주행거리|색상|스타팅|단순교환|골격판금|무사고|사고|인승|선호|트림|2WD|4WD|선루프|스마트키|평가|옵션|하이브리드(?:$|\s*\()|LPG(?:$|,|\s*\()|디젤\s*\(|디젤$|가솔린(?:$|,|\s*\()|[\d,.]+cc|\d{4}년식|\d+인승)/;
    for (i = 0; i < L.length; i++) { if (!/^· \d+ · /.test(L[i]) || !/조건 일치 \d+개소/.test(L[i]) || L[i].indexOf(r.n) < 0) continue;
      re.lastIndex = 0; while ((m = re.exec(L[i]))) { var s = m[1].split(' · '), k = 1; while (k < s.length && !det.test(s[k])) k++; var b = s.slice(0, k).join(' · ').replace(/[「」]/g, '').trim(); if (b && b.length < 90) G[b] = (G[b] || 0) + 1; } }
    out = Object.keys(G).sort(function (a, b) { return G[b] - G[a]; });
    return out.filter(function (b) { return !out.some(function (o) { return o !== b && b.indexOf(o + ' · ') === 0 && G[o] >= G[b]; }); });
  }
  var QX_KAI_RG = /^(?:키르기스|러시아|우크라이나|알바니아|코소보|카자흐|우즈베|타지키|몽골|캄보디아|가나|세네갈|칠레|알제리|수단|도미니카|사우디|중동|요르단|두바이|이라크|리비아|시리아|이집트|독일|프랑스|폴란드|CIS|중남미|아프리카|유럽|중앙아시아|동남아)/;
  function qx_kai_co(x, z) {
    var r = qx_kai_coHit(x), c = qx_kai_ctx('co') || qx_kai_ctx('cos'), f = false, KW = /조건(?:이|에)?(?:일치|맞는)|확인(?:이)?필요|일부불일치|맞는(?:차|거|게|재고)|찾(?:는|아|고|나|을|니)|(?:어떤|무슨)차|원하는|원해|선호/;
    if (!r && (KW.test(z) || c) && !/재고(?!차)|낙찰|출품|유찰|매출/.test(z)) r = qx_kai_coAlias(x);
    if (r && c) {   // 앞 답의 물음을 그대로 두고 업체만 바꿈('벤투스아우토는?')
      var rn = z.replace(QX_KAI_LEAD, ''), nm = [r.n].concat(r.n.split(/[()]/)).map(function (t) { return t.replace(/\s+/g, '').toLowerCase(); }).filter(function (t) { return t.length >= 3; }), i0, tl0 = null;
      for (i0 = 0; i0 < nm.length && tl0 === null; i0++) if (rn.toLowerCase().indexOf(nm[i0]) === 0) tl0 = rn.slice(nm[i0].length);
      if (tl0 === null && !KW.test(z) && rn.length <= 9) tl0 = '';
      if (tl0 !== null && /^(?:은|는|이|가|도|쪽은|쪽도|이요|요)?(?:어때|몇대|얼마)?(?:야|요|예요|이야)?[?？.!]*$/.test(tl0)) { var kw0 = (c.replace(/\s+/g, '').match(/확인(?:이)?필요|일부불일치|불일치|(?:어떤|무슨)차|찾는차|찾아|(?:어느|무슨)나라|나라|어디로|조건/) || ['조건일치'])[0]; f = true; x = r.n + ' ' + kw0; z = x.replace(/\s+/g, ''); }
    }
    if (!r && c && /^(?:그럼|그러면|그중에?|거기|근데)?(?:조건일치|확인필요|일부불일치|조건|찾는차|원하는차|(?:어떤|무슨)차(?:를|종을?)?(?:찾아|원해)|(?:어느|무슨)나라(?:로)?)(?:은|는|이|가)?(?:파는데|파는\S*|몇대|뭐|어때)?(?:야|요|예요|이야)?[?？.]*$/.test(z)) { r = qx_kai_coHit(c); f = !!r; if (r) x = r.n + ' ' + x; }
    if (!r && /조건(?:이)?(?:일치|맞는)/.test(z) && /업체|상사|회원사|수출사/.test(z) && /(?:제일|가장|젤)많|많은(?:순|업체|상사)|순위|1위/.test(z)) {   // 조건 일치 많은 업체 순위
      var RK = qx_kai_coList().slice().sort(function (p, q) { return q.a - p.a; }).slice(0, 10); if (RK.length < 3) return null;
      return qx_kai_out(x, 'cos', qx_kai_b('조건 일치 차가 가장 많은 업체 ' + RK[0].n + ' ' + n0(RK[0].a) + '대', '(확인 필요 ' + n0(RK[0].b) + '대 · 일부 불일치 ' + n0(RK[0].c) + '대)') + table(['업체', '조건 일치(대)', '확인 필요(대)', '일부 불일치(대)'], RK.map(function (r) { return [r.n, r.a, r.b, r.c]; })), 'KAI 라이브 옥션 재고 선별 · 수출업체별 맞는 차(' + qx_kai_asof() + ')');
    }
    if (!r) return null;
    if (!f && !/조건|일치|확인(?:이)?필요|맞는(?:차|거|게|재고)|찾(?:는|아|고|나|을|니)|(?:어떤|무슨)차|원하는|원해|선호|관심|나라|어디로|어디에(?:파|수출|보내)|어디(?:에)?수출|수출(?:국|업체|하는곳)|바이어/.test(z) && !qx_kai_word(z)) return null;
    if (/출품\d|\d{1,2}\/\d{1,2}|낙찰|매출|유찰률|출품(?:대수|몇)/.test(z)) return null;   // 업체 출품 · 낙찰 실적은 이전 답
    var all = qx_kai_coList(), W = qx_kai_coWant(r, all), nat = [], cards, h;
    W.forEach(function (w) { var s = w.split(' · '), i; for (i = 0; i < s.length && QX_KAI_RG.test(s[i]); i++) { var t = s[i].replace(/\s*\(가끔\)| 등$/g, ''); if (nat.indexOf(t) < 0) nat.push(t); } });
    var foc = /나라|어디로|어디에|어디수출|수출국/.test(z) ? 'n' : /불일치/.test(z) ? 'c' : /확인(?:이)?필요/.test(z) ? 'b' : /찾|(?:어떤|무슨)차|원하|원해|선호|관심/.test(z) ? 'w' : 'a';
    if (foc === 'n' && !nat.length && !r.cond) return null;
    cards = [['조건 일치', n0(r.a) + '대', '', r.a ? '업체가 말한 조건을 모두 맞춘 재고 차' : '조건이 모두 맞는 차 없음', 'nt'], ['확인 필요', n0(r.b) + '대', '', '자료가 없어 못 본 조건이 있음', 'nt'], ['일부 불일치', n0(r.c) + '대', '', '조건 하나 이상이 다름', 'nt']];
    if (foc === 'b') cards = [cards[1], cards[0], cards[2]]; if (foc === 'c') cards = [cards[2], cards[0], cards[1]];
    var tl = { a: ' 조건 일치 ' + n0(r.a) + '대', b: ' 확인 필요 ' + n0(r.b) + '대', c: ' 일부 불일치 ' + n0(r.c) + '대', w: ' 조건 일치 ' + n0(r.a) + '대', n: nat.length ? ' 수출 나라 ' + nat.join(' · ') : ' 조건 메모 ' + r.cond }[foc];
    var tail = { a: r.a ? '(확인 필요 ' + n0(r.b) + '대 · 일부 불일치 ' + n0(r.c) + '대)' : '(조건이 모두 맞는 차 없음)', b: '(조건 일치 ' + n0(r.a) + '대 · 일부 불일치 ' + n0(r.c) + '대)', c: '(조건 일치 ' + n0(r.a) + '대 · 확인 필요 ' + n0(r.b) + '대)', w: '(확인 필요 ' + n0(r.b) + '대 · 일부 불일치 ' + n0(r.c) + '대)', n: '' }[foc];
    h = qx_kai_b(r.n + tl, tail) + kp('KAI 라이브 옥션 · ' + r.n, cards, r.cond ? '조건 메모: ' + r.cond : '');
    if ((foc === 'w' || foc === 'n' || /조건/.test(z)) && W.length) h += '<p>찾는 나라 · 차종(이번 재고와 맞춰 본 조건)</p><ul class="cbl">' + W.slice(0, 6).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + (W.length > 6 ? '<li>외 ' + (W.length - 6) + '가지 조건은 KAI 라이브 옥션 화면에서 볼 수 있습니다</li>' : '') + '</ul>';
    if (r.cars.length && /뭐|어떤|무슨|목록|있어|찾/.test(z) && foc !== 'n') h += '<p>조건이 맞는 차 예: ' + esc(r.cars.filter(function (t, i, a) { return a.indexOf(t) === i; }).join(', ')) + '</p>';
    return qx_kai_out(x.replace(/\s+/g, '').toLowerCase().indexOf(r.n.replace(/\s+/g, '').toLowerCase()) >= 0 ? x : r.n + ' ' + x, 'co', h, 'KAI 라이브 옥션 재고 선별 · 수출업체별 맞는 차(' + qx_kai_asof() + ')');
  }

  function qx_kai_coNone(x, z) {   // KAI 조건 업체의 출품 · 낙찰 실적: 업체 표(ansVen)에 없을 때 화면 글자(차량 줄)를 늘어놓지 않고 없다고 답함
    var r = /실적|출품|낙찰|유찰|매출|판매/.test(z) && !/조건|일치|확인필요/.test(z) && qx_kai_coHit(x), VT = KB.tables['업체별 출품 · 낙찰'], k = r && qx_kai_vk(r.n); if (!r) return null;
    if (VT && VT.rows.some(function (a) { return qx_kai_vk(a[2]) === k; })) return qx_kai_ven0(r.n + ' 실적');   // 업체 표에 있으면 그 실적
    return qx_kai_out(x, 'co', qx_kai_b(r.n + '의 출품 · 낙찰 실적은 게시 자료에 없습니다.') + kp('KAI 라이브 옥션 조건 · ' + r.n, [['조건 일치', n0(r.a) + '대', '', '', 'nt'], ['확인 필요', n0(r.b) + '대', '', '', 'nt'], ['일부 불일치', n0(r.c) + '대', '', '', 'nt']], '게시 화면에는 이 업체가 찾는 차 조건과 이번 재고를 맞춰 본 결과만 있습니다'), 'KAI 라이브 옥션 재고 선별 · 수출업체별 맞는 차(' + qx_kai_asof() + ')');
  }

  /* ---- KAI 재고 탭 · 결과 분석 · 스타팅 프라이스 ---- */
  function qx_kai_live(x, z) {
    var L = linesOf('KAI 라이브 옥션'); if (!L.length) return null;
    var K = qx_kai_word(z), i, m, S = 'KAI 라이브 옥션 재고 선별', AS = qx_kai_asof(), lead = '^(?:그럼|그러면|그중에?|거기서|근데|그런데)?';
    // ① 자사 매입 유찰 재고 탭
    var c1 = qx_kai_ctx('buy'), f1 = c1 && z.match(new RegExp(lead + '(법인영업|법인|플랫폼매입|플랫폼|유찰3회이상|3회이상)(?:팀)?(?:은|는|이|만|거는|것은)?(?:몇대|얼마)?(?:야|요|예요|이야)?[?？.]*$'));
    if (((/자사매입(?:한|분|차량|차)?(?:의)?(?:유찰|남은|재고|차|물량)/.test(z) || (K && /자사매입/.test(z) && /재고|몇|유찰|남/.test(z))) && !/판매율|판매결과|팔린|팔렸|비중|비율|낙찰률|이익|원가|금액|스타팅|erp/i.test(z)) || f1) {
      for (i = 0; i < L.length; i++) if ((m = L[i].match(/^자사 매입 남은 재고([\d,]+)대$/))) break;
      if (m) { var P = [], w; for (var j = i + 1; j < i + 6 && (w = (L[j] || '').match(/^(플랫폼매입|법인영업|[가-힣A-Z() ]{2,12}|유찰 \d회 이상)([\d,]+)대$/)); j++) P.push([w[1], w[2]]);
        var k1 = f1 ? f1[1] : (z.match(/법인|플랫폼|3회/) || [''])[0], one = k1 && P.filter(function (p) { return p[0].replace(/\s+/g, '').indexOf(k1.replace(/이상|영업|매입/g, '')) >= 0; })[0], tm = P.filter(function (p) { return !/유찰/.test(p[0]); });
        var cs1 = [['자사 매입 남은 재고', m[1] + '대', '', '직접 사서 출품했으나 유찰 · 미실시로 남은 차', 'nt']].concat(P.map(function (p) { return [p[0], p[1] + '대', '', '', 'nt']; }));
        return qx_kai_out('KAI 자사 매입 유찰 재고 몇 대', 'buy', (one ? qx_kai_b('자사 매입 남은 재고 ' + one[0] + ' ' + one[1] + '대', '(전체 ' + m[1] + '대 중, ' + AS + ')') : qx_kai_b('자사 매입 남은 재고 ' + m[1] + '대', '(' + tm.map(function (p) { return p[0] + ' ' + p[1] + '대'; }).join(' · ') + ', ' + AS + ')')) + kp('', cs1, ''), S + ' · 자사 매입 유찰 재고(' + AS + ')'); }
    }
    // ② 유찰 보관 재고 탭
    var inc = /코인중/.test(z) && /셀카|유찰보관|보관재고|김포|bps/i.test(z) && /포함|들어가|들어있|들어간|겹치|겹쳐|중복|빠져|빠진|제외(?:된|한거|돼|됐)/.test(z);
    var ck2 = qx_kai_ctx('keep') || qx_kai_ctx('res'), dom = /국내(?:경매|옥션|에서)?\S{0,12}(?:낙찰|팔)|경매(?:에서|에|때)?(?:다시)?\S{0,8}낙찰|낙찰(?:돼|되어|되서|돼서)?(?:서)?(?:보관에서)?(?:빠|뺀|뺐)/.test(z) && /유찰|보관|국내|다시/.test(z);
    if (!inc && (/유찰보관|보관(?:중인|중|된|한|하는|하고있는|돼있는|되어있는)?(?:유찰)?(?:된|한)?(?:재고|차량|차(?![종례])|물량)|유찰(?:된|한|돼서|되어)?(?:재고|차량|차)?(?:중|을|를)?(?:에)?보관/.test(z) || (dom && (K || /라이브/.test(z) || ck2) && !/유찰재고|가격조정|회원부족|매칭|매치|후상담/.test(z))) && !/공매|보관(?:일|본|료|비)|지난보관|보고서|일보|주보|월보|\d주차/.test(z)) {
      for (i = 0, m = null; i < L.length; i++) if (/^유찰 보관 재고[\d,]+대$/.test(L[i]) && /^최근 라이브 옥션 .+ 종료/.test(L[i + 1] || '')) { m = L[i].match(/([\d,]+)대$/); break; }
      if (m) { var e2 = (L[i + 1].match(/최근 라이브 옥션 (.+?) 종료/) || [])[1], o2 = L.slice(i + 1, i + 6).map(function (l) { return l.match(/^(\d+\/\d+) 경매 낙찰 · 보관에서 뺌([\d,]+)대$/); }).filter(Boolean)[0], T2 = KB.tables['KAI 유찰 보관 재고'], k2 = T2 && T2.rows[0], tot = k2 && +k2[0] === qx_kai_i(m[1]) ? +k2[1] : 0;
        if (o2 && !tot) tot = qx_kai_i(m[1]) + qx_kai_i(o2[2]);
        if (dom && o2) { var j2 = L.findIndex(function (l) { return /^국내 경매에서 낙찰되어 보관에서 뺀 차 [\d,]+대$/.test(l); }), N2 = [], u2; for (var i2 = j2 + 1; j2 >= 0 && i2 < j2 + 60 && i2 < L.length && N2.length < qx_kai_i(o2[2]); i2++) if ((u2 = L[i2].match(/^(\d+) · ([^·]+)$/)) && +u2[1] === N2.length + 1) N2.push(u2[2].trim());
          return qx_kai_out(x, 'keep', qx_kai_b(o2[1] + ' 국내 경매 낙찰 ' + o2[2] + '대', '(' + (tot ? '라이브 옥션 유찰 ' + n0(tot) + '대 중, ' : '') + '남은 유찰 보관 재고 ' + m[1] + '대)') + kp('KAI 라이브 옥션 · 유찰 보관 재고', (tot ? [['라이브 옥션 유찰', n0(tot) + '대', '', e2 ? e2 + ' 종료' : '', 'nt']] : []).concat([['그 뒤 국내 경매 낙찰', o2[2] + '대', '', o2[1] + ' 경매', 'nt'], ['남은 보관 재고', m[1] + '대', '', '', 'nt']]), N2.length === qx_kai_i(o2[2]) ? '낙찰된 차: ' + N2.join(' · ') : ''), S + ' · 유찰 보관 재고(' + (e2 ? e2 + ' 종료 라이브 옥션' : AS) + ')'); }
        return qx_kai_out(x, 'keep', qx_kai_b('유찰 보관 재고 ' + m[1] + '대', o2 && tot ? '(라이브 옥션 유찰 ' + n0(tot) + '대 중 ' + o2[1] + ' 국내 경매 낙찰 ' + o2[2] + '대 제외)' : '') + kp('KAI 라이브 옥션 · 유찰 보관 재고', [['유찰 보관 재고', m[1] + '대', '', e2 ? e2 + ' 종료 라이브 옥션' : '', 'nt']].concat(tot ? [['라이브 옥션 유찰', n0(tot) + '대', '', '', 'nt']] : []).concat(o2 ? [['그 뒤 국내 경매 낙찰', o2[2] + '대', '', o2[1] + ' 경매', 'nt']] : []), '라이브 옥션에 올렸다가 유찰된 차 중 국내 경매에서 낙찰되지 않은 차. 다시 올릴 수 있게 따로 보관합니다'), S + ' · 유찰 보관 재고(' + (e2 ? e2 + ' 종료 라이브 옥션' : AS) + ')'); }
    }
    // ③ 셀카 재고(줄임말 · 코인중과 함께) · 코인중 재고 탭
    if (!inc && /셀카/.test(z) && (/코인중/.test(z) || !/오토셀카/.test(z)) && /재고/.test(z) && /몇|대수|얼마|현황|각각|비교/.test(z) && !/판매|팔|유찰|출품/.test(z)) {
      var sk = qx_kai_has(/^코오롱오토셀카 재고\s*\(사고 이력 제외\)[\d,]+대 \/ [\d,]+대$/).match(/([\d,]+)대 \/ ([\d,]+)대/), ck = /코인중/.test(z) ? qx_kai_has(/^코인중 재고\s*\(.+? 제외\)[\d,]+대$/).match(/\((.+?) 제외\)([\d,]+)대/) : null;
      if (sk && (ck || !/코인중/.test(z))) return qx_kai_out(x, 'sel', qx_kai_b((ck ? '코인중 재고 ' + ck[2] + '대 · ' : '') + '코오롱오토셀카 재고 ' + sk[1] + '대', '(' + AS + ')') + kp('KAI 라이브 옥션 · 재고', (ck ? [['코인중 재고', ck[2] + '대', '', ck[1] + ' 제외', 'nt']] : []).concat([['코오롱오토셀카 재고', sk[1] + '대', '', '사고 이력 제외', 'nt'], ['코오롱오토셀카 전체 목록', sk[2] + '대', '', '', 'nt']]), ck ? '두 목록에 함께 있는 차가 있어 더한 값은 전체 대수와 다릅니다' : ''), S + '(' + AS + ')');
    }
    var c3 = qx_kai_ctx('coin'), wr3 = /코인중/.test(z), hit3 = /재고|김포|bps|낙찰가능성|광고가/i.test(z) && !/유찰|매출|이익|이번달|\d월|\d\/\d|출품|팔린|팔렸|판매|면제|성약|후상담|스타팅/.test(z);
    if (inc || (wr3 && hit3 && (/몇|대수|얼마|빼|뺀|제외|전체|빠|현황|기준|포함|50/.test(z) || /^(?:KAI|카이)?(?:라이브옥션)?코인중재고[?？.]*$/i.test(z))) || (c3 && /^\S{0,40}$/.test(z) && /낙찰가능성|50%?이상|김포|bps|광고가|겹치|다른재고|중복|비교한차/i.test(z) && !/유찰|출품|매출/.test(z)) || (K && /낙찰가능성/.test(z) && /몇|50/.test(z))) {
      var h3 = qx_kai_has(/^코인중 재고\s*\(.+? 제외\)[\d,]+대$/), d3 = qx_kai_has(/^대상 = 코인중 .*?목록\(\d+\/\d+ 기준\)/);
      if (h3) { var n3 = h3.match(/([\d,]+)대$/)[1], ex = h3.match(/\((.+?) 제외\)/)[1], dm = d3.match(/목록\((\d+\/\d+) 기준\) ([\d,]+)줄 중 (.+?)를 뺀 전체/), dp = d3.match(/두 번 넘게 적힌 ([\d,]+)줄/), dv = d3.match(/다른 재고 목록에도 있는 ([\d,]+)대\((.+?)\)/), g3 = function (re) { var l = qx_kai_has(re); return l ? l.match(/([\d,]+)대$/)[1] : ''; }, p50 = g3(/^낙찰 가능성 50% 이상[\d,]+대$/), ad = g3(/^광고가가 있는 차[\d,]+대$/), cp = '';
        var base3 = dm ? dm[1] + ' 기준' : '', lines = dm ? '코인중 재고 목록 ' + dm[2] + '줄에서 ' + dm[3] + '를 뺀 대수입니다' + (dp ? '. 같은 차가 두 번 넘게 적힌 ' + dp[1] + '줄은 한 대로 셌습니다' : '') + (dv ? '. 다른 재고 목록에도 있는 ' + dv[1] + '대(' + dv[2] + ')는 포함한 값입니다' : '') : '';
        var pl = /김포/.test(z) ? '김포' : /bps/i.test(z) ? 'BPS' : '', pn = pl && dm ? (dm[3].match(new RegExp(pl + ' ([\\d,]+)대')) || [])[1] : '', head;
        var in3 = inc && !pl && dv ? dv[2].split(' · ').filter(function (t) { return /셀카/.test(z) ? /셀카/.test(t) : /보관/.test(t); })[0] : '';
        if (in3) head = qx_kai_b('포함되어 있습니다. 코인중 재고 ' + n3 + '대 중 ' + in3, '(' + base3 + ')') + '<p>다른 재고 목록에도 있는 차는 모두 ' + dv[1] + '대(' + esc(dv[2]) + ')이며 ' + n3 + '대 안에 들어 있습니다.</p>';
        else if (inc && pn) head = qx_kai_b('포함되지 않습니다. 코인중 재고 ' + n3 + '대는 ' + pl + ' 재고 ' + pn + '대를 뺀 대수', '(' + base3 + ')');
        else if (pn && !/(?:빼고|뺀|제외하고|제외한|제외하면|빼면|제외)(?!된|한거|한게)(?:코인중|재고|몇|나머지|얼마|하면|$)/.test(z)) head = qx_kai_b('코인중 재고 목록에서 뺀 ' + pl + ' 재고 ' + pn + '대', '(' + base3 + ')');
        else if (/낙찰가능성|50%?이상/.test(z) && p50) head = qx_kai_b('코인중 재고 중 낙찰 가능성 50% 이상 ' + p50 + '대', '(' + n3 + '대 중, ' + base3 + ')');
        else if (/광고가/.test(z) && ad) head = qx_kai_b('코인중 재고 중 광고가가 있는 차 ' + ad + '대', '(' + n3 + '대 중, ' + base3 + ')');
        else if (/겹치|다른재고|중복/.test(z) && dv) head = qx_kai_b('다른 재고 목록에도 있는 코인중 재고 ' + dv[1] + '대', '(' + dv[2] + ', ' + base3 + ')');
        else head = qx_kai_b('코인중 재고 ' + n3 + '대', '(' + ex + ' 제외' + (base3 ? ', ' + base3 : '') + ')');
        var c33 = [[ex + ' 제외', n3 + '대', '', base3, 'nt']]; if (dm) dm[3].split(' · ').forEach(function (t) { var a = t.match(/^(.+) ([\d,]+)대$/); if (a) c33.push(['뺀 ' + a[1] + ' 재고', a[2] + '대', '', '', 'nt']); }); if (p50) c33.push(['낙찰 가능성 50% 이상', p50 + '대', '', '수출 낙찰 이력과 비교한 차 중', 'nt']);
        return qx_kai_out('KAI 코인중 재고 몇 대', 'coin', head + kp('KAI 라이브 옥션 · 코인중 재고', c33, lines), S + ' · 코인중 재고(' + (base3 || AS) + ')'); }
    }
    // ④ 결과 분석 탭: 국산 · 수입별, 출처별, 판매된 차 · 유찰된 차 · 올린 차
    var c4 = qx_kai_ctx('res') || (ST.ctx && !ST.ctx.kai && /kai|카이(?!엔)|라이브\s*옥션/i.test(String(ST.ctx.q)) && /팔|판매|결과|유찰|올렸|올린/.test(String(ST.ctx.q)) && !/재고|보관/.test(String(ST.ctx.q)) ? String(ST.ctx.q) : '');
    var f4 = c4 && !/보관/.test(z) && !/재고(?!별)/.test(z.replace(/어디재고/, '')) && new RegExp(lead + '(?:(?:뭐가|무엇이|무슨차가|어떤차가|어떤차|무슨차|어떤게|차종은?)(?:팔\\S*|판매\\S*|유찰\\S*|안팔\\S*)|(?:팔린|판매된|판매한)(?:차|거|것|게|차종|차량)?\\S{0,12}|(?:판매|판매는|판매율은?|팔린건)(?:몇대|얼마)?\\S{0,4}|(?:유찰|안팔린|못팔린|안팔렸)(?:된|한)?(?:차|거|것|건|게|차종|차량)?\\S{0,12}|(?:올린|올렸던)(?:차|거|것|건|게|차종|차량)?\\S{0,10}|(?:어떤차|무슨차|차종|뭐|목록)(?:야|은|는|이야|였어|인데|보여줘|알려줘)?|(?:수입차?|국산차?)(?:랑|와|하고|·)?(?:수입차?|국산차?)?(?:은|는|만|도)?(?:몇대|판매율|어때|얼마)?\\S{0,6}|(?:출처별|재고별)\\S{0,10}|(?:왜|어디)(?:재고|출처)\\S{0,8})[?？.]*$').test(z);
    var un4 = /안팔|못팔|못판|팔리지(?:않|못|안)|팔린게아|미판매|판매(?:가)?안|판매(?:되|하)지(?:않|못)|유찰/.test(z), up4 = /올린|올렸|올라간|올라갔|올라와/.test(z);
    if (f4 && !un4 && !up4 && !/팔|판매|수입|국산|별/.test(z)) { un4 = /유찰|안팔/.test(c4); up4 = /올린|올렸/.test(c4); }   // '어떤 차야?'는 앞에서 물은 쪽으로
    if ((K && (/판매|팔린|팔렸|팔았|팔리|안팔|못팔|못판|낙찰된|결과/.test(z) || up4 || /유찰(?:된|한|됐|했|차|은|는|이|몇|대수)/.test(z)) && !/비포워드|조회|업체|조건|시뮬|유찰재고|재고\S{0,6}유찰|유찰\d|보관/.test(z)) || f4) {
      var cell = function (re) { return L.map(function (l) { return l.match(/^(.+?) · ([\d,]+)대 · ([\d,]+)대 · ([\d,]+)대 · ([\d.]+)% ·?$/); }).filter(function (a) { return a && re.test(a[1]); }); };
      var end = (qx_kai_has(/^\d+\/\d+\([월화수목금토일]\) 종료 라이브 옥션/).match(/^(\d+\/\d+\([월화수목금토일]\)) 종료/) || [])[1] || (qx_kai_has(/^라이브 옥션\d+\/\d+ 경매 \d+대/).match(/라이브 옥션(\d+\/\d+)/) || [])[1] || '';
      var es = end ? end + ' 종료 라이브 옥션' : '라이브 옥션', S4 = 'KAI 라이브 옥션 결과 분석(' + es + ')', K4 = KB.tables['KAI 결과'], R4 = K4 && K4.rows[0], rate = /판매율|비율|비중|몇%|퍼센트|프로/.test(z);
      var how = un4 ? 'u' : up4 ? 'n' : !rate && /몇대|대수|몇이나/.test(z) ? 's' : 'r', ask4 = 'KAI 라이브 옥션 ' + (un4 ? '유찰된 차' : up4 ? '올린 차' : '판매 결과');
      var cd = function (a) { return how === 'r' ? [a[1], a[5] + '%', '', '올린 ' + a[2] + '대 중 판매 ' + a[3] + '대 · 유찰 ' + a[4] + '대', 'nt'] : [a[1], { u: a[4], n: a[2], s: a[3] }[how] + '대', '', '올린 ' + a[2] + '대 · 판매 ' + a[3] + '대 · 유찰 ' + a[4] + '대 · 판매율 ' + a[5] + '%', 'nt']; };
      var hd4 = function (W) { return how === 'r' ? qx_kai_b(W.map(function (a) { return a[1] + ' 판매율 ' + a[5] + '%'; }).join(' · '), '(' + W.map(function (a) { return '올린 ' + a[2] + '대 중 판매 ' + a[3] + '대'; }).join(' · ') + ', ' + es + ')') : qx_kai_b(W.map(function (a) { return a[1].replace(/ 유찰$/, ' 유찰 재고') + ' ' + { u: '유찰 ' + a[4], n: '올린 차 ' + a[2], s: '판매 ' + a[3] }[how] + '대'; }).join(' · '), '(' + (W.length > 1 ? [] : W).map(function (a) { return how === 'n' ? '판매 ' + a[3] + '대 · 유찰 ' + a[4] + '대' : '올린 ' + a[2] + '대 중' + (how === 's' ? ', 판매율 ' + a[5] + '%' : ' 판매 ' + a[3] + '대'); }).join(' · ') + (how === 'n' && R4 && W.length === 1 ? ', 전체 올린 차 ' + n0(R4[0]) + '대 중' : '') + (W.length > 1 ? '' : ', ') + es + ')'); };
      var names = function (k) {   // 결과표의 '번호 · 판매 · 모델명' 줄과 그 아래 연식
        var o = [], a, y, j; for (i = 0; i < L.length; i++) { if (!(a = L[i].match(/^(\d+) · (판매|유찰) · ([^·]+)$/)) || (k && a[2] !== k)) continue; for (y = null, j = i + 1; j < i + 5 && j < L.length && !y; j++) y = L[j].match(/(?:^|\s)· (\d{4})년 · /); o.push(a[3].trim() + (y ? ' ' + y[1] + '년식' : '')); } return o; }, grp = function (a) { return a.filter(function (t, i) { return a.indexOf(t) === i; }).map(function (t) { var n = a.filter(function (u) { return u === t; }).length; return t + (n > 1 ? ' ' + n + '대' : ''); }).join(', '); };
      var wantL = /뭐|무엇|무슨|어떤|차종|모델|목록|이름|리스트/.test(z), sum4 = R4 ? kp('', [['올린 차량', n0(R4[0]) + '대', '', '', 'nt'], ['판매', n0(R4[1]) + '대', '', '', 'nt'], ['유찰', n0(R4[2]) + '대', '', '', 'nt'], ['판매율', p1(R4[0] ? R4[1] / R4[0] * 100 : 0), '', '', 'nt']], '') : '';
      if (/수입|국산/.test(z)) { var A4 = cell(/^(?:수입차|국산차)$/), want = A4.filter(function (a) { return z.indexOf(a[1].slice(0, 2)) >= 0; }); if (want.length) return qx_kai_out(ask4, 'res', hd4(want) + kp('', want.concat(A4.filter(function (a) { return want.indexOf(a) < 0; })).map(cd), A4.some(function (a) { return qx_kai_i(a[2]) < 30; }) ? '올린 대수가 적어 차이를 경향으로 보기는 이릅니다' : ''), S4); }
      if (/출처|재고별|탭별|어디(?:서|재고)|시너지|셀카|코인중|자사매입/.test(z)) { var B4 = cell(/재고$|유찰$/); if (B4.length >= 2) { var w4 = B4.filter(function (a) { return (/시너지|FC/i.test(z) && /시너지/.test(a[1])) || (/셀카/.test(z) && /셀카/.test(a[1])) || (/코인중/.test(z) && /코인중/.test(a[1])) || (/자사매입/.test(z) && /자사 매입/.test(a[1])); }), t4 = w4.length ? w4 : B4.filter(function (a) { return qx_kai_i(a[un4 ? 4 : up4 ? 2 : 3]) > 0; });
        return qx_kai_out(ask4, 'res', (how === 'u' || how === 'n') && t4.length ? hd4(t4) + kp('출처별 결과', t4.concat(B4.filter(function (a) { return t4.indexOf(a) < 0; })).map(cd), '') : qx_kai_b(t4.length ? t4.map(function (a) { return a[1] + ' ' + a[2] + '대 중 ' + a[3] + '대 판매(' + a[5] + '%)'; }).join(' · ') : '판매된 차가 없습니다', ' · ' + es) + kp('출처별 판매 결과', w4.concat(B4.filter(function (a) { return w4.indexOf(a) < 0; })).map(cd), ''), S4); } }
      if ((un4 || up4) && R4) {   // 유찰된 차 · 올린 차: 대수, 출처별, 물었으면 차종까지
        var tot4 = R4[un4 ? 2 : 0], N4 = names(un4 ? '유찰' : ''), src4 = cell(/재고$|유찰$/).filter(function (a) { return qx_kai_i(a[un4 ? 4 : 2]) > 0; }).sort(function (p, q) { return qx_kai_i(q[un4 ? 4 : 2]) - qx_kai_i(p[un4 ? 4 : 2]); }).map(function (a) { return a[1] + ' ' + a[un4 ? 4 : 2] + '대'; });
        return qx_kai_out(ask4, 'res', qx_kai_b('라이브 옥션 ' + (un4 ? '유찰 ' : '올린 차 ') + n0(tot4) + '대', '(' + (un4 ? '올린 ' + n0(R4[0]) + '대 중, 판매 ' + n0(R4[1]) + '대' : '판매 ' + n0(R4[1]) + '대 · 유찰 ' + n0(R4[2]) + '대') + ', ' + es + ')') + sum4 + (src4.length ? '<p>출처별: ' + esc(src4.join(' · ')) + '</p>' : '') + (wantL && N4.length === tot4 ? '<p>' + (un4 ? '유찰된 차: ' : '올린 차: ') + esc(grp(N4)) + '</p>' : ''), S4); }
      if (((wantL && !/뭐라/.test(z)) || /(?:팔린|판매된|판매한)(?:차|거|것|게)(?!량?(?:몇|수))/.test(z)) && !/몇대|판매율|대수/.test(z)) { var l4 = qx_kai_has(/^판매 \d+대: /), q4 = l4.match(/^판매 (\d+)대: (.+)$/); if (q4) { var it = q4[2].split(/ · (?=[^()]*(?:\(|$))/).map(function (t) { return t.trim(); }).filter(Boolean);
        return qx_kai_out('KAI 라이브 옥션 판매 결과', 'res', qx_kai_b('판매 ' + q4[1] + '대: ' + it.map(function (t) { return t.replace(/\((?:[^()]*(?:재고|유찰))\)$/, ''); }).join(' · '), ' · ' + es) + '<ul class="cbl">' + it.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' + (function () { var o = cell(/^(?:수입차|국산차)$/); return o.length ? '<p>' + o.map(function (a) { return a[1] + ' ' + a[2] + '대 중 ' + a[3] + '대 판매(' + a[5] + '%)'; }).join(' · ') + '</p>' : ''; })(), S4); }
        if (/^판매 ?0대/.test(qx_kai_has(/^판매 ?0대/))) return null; }
      if (f4 && R4 && /판매|팔/.test(z)) return qx_kai_out('KAI 라이브 옥션 판매 결과', 'res', qx_kai_b('라이브 옥션 판매 ' + n0(R4[1]) + '대', '(올린 ' + n0(R4[0]) + '대 중 ' + p1(R4[0] ? R4[1] / R4[0] * 100 : 0) + ', ' + es + ')') + sum4, S4);
    }
    // ⑤ 비포워드 가격 비교 탭
    if (/비포워드|be-?forward/i.test(z) && (K || /가격|비교|결과|몇|판매|대비|차이|얼마|현황/.test(z))) {
      var a5 = qx_kai_has(/^최근 저장한 선택 차량\(.+?\)[\d,]+대$/).match(/\((.+?)\)([\d,]+)대/), b5 = qx_kai_has(/^비포워드 같은 조건 판매가 있는 차[\d,]+대$/).match(/([\d,]+)대$/), d5 = qx_kai_has(/^비포워드 비교 자료\(.+?\)[\d,]+대$/).match(/\((.+?)\)([\d,]+)대/);
      if (a5 && b5) { var i5 = L.findIndex(function (l) { return /^순서 · 모델명 · 차량번호 .*비포워드 대수/.test(l); }), R5 = [], cur = '', nm = ''; for (i = i5 + 1; i5 >= 0 && i < L.length && !/^저장한 선택 차량이|^차량별 비포워드/.test(L[i]); i++) { var s5 = L[i].match(/^\d+ · (.+?) · \d{2,3}[가-힣]\d{4} · (\d{4}) · /); if (s5) nm = s5[1] + ' ' + s5[2] + '년식'; var r5 = L[i].match(/ · ([▼+][\d.]+)% · [A-Z가-힣]/); if (r5 && nm) { R5.push([nm, r5[1] + '%', (/▼/.test(r5[1]) ? -1 : 1) * qx_kai_i(r5[1])]); nm = ''; } }
        var ok5 = R5.length === qx_kai_i(b5[1]), hi = R5.filter(function (r) { return r[2] > 0; }).length, lo = R5.filter(function (r) { return r[2] < 0; }).length; R5.sort(function (p, q) { return q[2] - p[2]; });
        return qx_kai_out(x, 'bf', qx_kai_b('선택 차량 ' + a5[2] + '대 중 비포워드에 같은 조건 판매가 있는 차 ' + b5[1] + '대', ok5 ? '(비포워드 판매가가 스타팅 프라이스보다 높은 차 ' + hi + '대 · 낮은 차 ' + lo + '대)' : '') + kp('KAI 라이브 옥션 · 비포워드 가격 비교', [['비교한 선택 차량', a5[2] + '대', '', a5[1], 'nt'], ['같은 조건 판매가 있는 차', b5[1] + '대', '', '', 'nt']].concat(d5 ? [['비포워드 비교 자료', d5[2] + '대', '', d5[1], 'nt']] : []), '비포워드 판매금액 중앙값을 스타팅 프라이스와 비교한 값입니다') + (ok5 && R5.length >= 4 ? table(['차량', '비포워드 판매가 · 스타팅 프라이스 대비'], R5.slice(0, 3).concat(R5.slice(-3)).map(function (r) { return [r[0], r[1]]; })) + '<p class="cbm">차이가 큰 위쪽 3대와 아래쪽 3대</p>' : ''), S + ' · 비포워드 가격 비교'); }
    }
    // ⑥ 스타팅 프라이스 산정 방법
    var us = qx_kai_has(/^[\d,]+달러 = 제반비/).match(/^([\d,]+)달러 = (.+?)(?:\s*\((.+)\))?$/), usd = us ? us[1] : '';
    var am6 = z.match(/(\d[\d,]*(?:\.\d+)?)만원?(?!km|킬로)/), ch6 = z.match(/(\d)천(?:(\d)백)?만원?/), won = ch6 ? +ch6[1] * 1000 + (+ch6[2] || 0) * 100 : am6 ? qx_kai_i(am6[1]) : 0;
    var is6 = /스타팅프라이스|스타팅가|startingprice/i.test(z) || (/스타팅/.test(z) && (won > 0 || /얼마|계산|산정|기준|방법/.test(z))), isU = (usd && new RegExp('(^|\\D)' + usd + '(?:달러|불|usd)', 'i').test(z)) || /제반비/.test(z);
    if (us && (is6 || isU) && !/\d{4}년|년식|차량번호|출품번호|중앙값|비포워드|낮은|높은|순위|몇대/.test(z) && (isU || won > 0 || /산정|산출|계산|산식|공식|어떻게|뭐|무엇|무슨|뜻|기준|방법|얼마|구성|내역|환율|알려|설명|이란|란[?？]?$/.test(z) || /^(?:KAI|카이)?(?:라이브옥션)?스타팅프라이스[?？.]*$/i.test(z))) {
      var F6 = []; for (i = 0; i < L.length; i++) if (L[i] === '스타팅 프라이스 산정 방법') { var u6 = (L[i + 1] || '').match(/^(.+?) × (\d+)% \+ ([\d,]+)달러$/), t6 = ''; for (var b6 = i - 1; b6 > i - 14 && b6 >= 0; b6--) if ((m = L[b6].match(/^(.+? 재고)(?:\s*\(.+?\))?[\d,]+대/))) { t6 = m[1]; break; } if (u6 && !F6.some(function (a) { return a[1] === u6[1]; })) F6.push([t6 || u6[1], u6[1], u6[2]]); }
      var w6 = qx_kai_has(/^환율 [\d,.]+원 기준 [\d,]+달러 = [\d.]+만원$/).match(/^환율 ([\d,.]+)원 기준 [\d,]+달러 = ([\d.]+)만원$/);
      if (F6.length) { var same = F6.every(function (a) { return a[2] === F6[0][2]; }), hp = F6.filter(function (a) { return /희망가/.test(a[1]); })[0];
        if (won > 0 && is6 && w6) { var bs6 = /광고가/.test(z) ? '광고가' : /판매가|카모두/.test(z) ? '판매가' : /희망가/.test(z) ? '희망가' : '기준가', f6 = F6.filter(function (a) { return a[1].indexOf(bs6) >= 0; })[0] || F6[0], v6 = won * f6[2] / 100 + +w6[2];
          return qx_kai_out(x, 'sp', qx_kai_b(bs6 + ' ' + n0(won) + '만원이면 스타팅 프라이스 약 ' + n0(Math.round(v6)) + '만원', '(' + n0(won) + '만원 × ' + f6[2] + '% + ' + usd + '달러, ' + usd + '달러 = ' + w6[2] + '만원)') + kp('', [['기준가 × ' + f6[2] + '%', n0(Math.round(won * f6[2] / 10) / 10) + '만원', '', bs6 + ' ' + n0(won) + '만원', 'nt'], ['더하는 금액', w6[2] + '만원', '', usd + '달러 · 환율 ' + w6[1] + '원', 'nt'], ['스타팅 프라이스', '약 ' + n0(Math.round(v6)) + '만원', '', '', 'nt']], usd + '달러 = ' + us[2] + (us[3] ? '(' + us[3] + ')' : '') + '. 화면에 게시된 산정 방법으로 계산한 값입니다'), S + ' · 스타팅 프라이스 산정 방법(' + AS + ')'); }
        return qx_kai_out(x, 'sp', (isU && !/산정|계산|산식|공식/.test(z) ? qx_kai_b(usd + '달러 = ' + us[2], w6 ? '(환율 ' + w6[1] + '원 기준 ' + w6[2] + '만원)' : '') + '<p>KAI 라이브 옥션 스타팅 프라이스를 정할 때 기준가의 ' + F6[0][2] + '%에 더하는 금액입니다.</p>' : qx_kai_b('스타팅 프라이스 = 기준가 × ' + (same ? F6[0][2] + '%' : '재고별 비율') + ' + ' + usd + '달러', w6 ? '(' + usd + '달러 = ' + w6[2] + '만원, 환율 ' + w6[1] + '원 기준)' : '')) + kp('재고별 기준가', F6.map(function (a) { return [a[0], a[1], '', '× ' + a[2] + '% + ' + usd + '달러', 'nt']; }), usd + '달러 = ' + us[2] + (us[3] ? '(' + us[3] + ')' : '') + (w6 && hp ? '. 예: 희망가 1,000만원이면 ' + n0(Math.round(1000 * hp[2] / 100 + +w6[2])) + '만원' : '')), S + ' · 스타팅 프라이스 산정 방법(' + AS + ')'); }
    }
    // ⑦ FC · 시너지 유찰 재고 전체 목록 탭
    if (K && /유찰/.test(z) && /재고|몇대|몇대야/.test(z) && /3회|FC|시너지/i.test(z) && !/보관|자사|판매|팔|조건|선택|셀카|코인중재고/.test(z)) {
      for (i = 0, m = null; i < L.length; i++) if (/^유찰 재고\s*\(.+?\)[\d,]+대$/.test(L[i]) && L.slice(i + 1, i + 4).some(function (l) { return /^FC[\d,]+대$/.test(l); })) { m = L[i].match(/([\d,]+)대$/); break; }
      if (m) { var P7 = L.slice(i + 1, i + 4).map(function (l) { return l.match(/^(유찰 \d회 이상|FC|코오롱인증중고차\(시너지\))([\d,]+)대$/); }).filter(Boolean), o7 = P7.filter(function (p) { return (/3회/.test(z) && /3회/.test(p[1])) || (/FC/i.test(z) && p[1] === 'FC') || (/시너지/.test(z) && /시너지/.test(p[1])); });
        if (o7.length) return qx_kai_out(x, 'yu', qx_kai_b(o7.map(function (p) { return p[1] + ' ' + p[2] + '대'; }).join(' · '), '(FC · 시너지 유찰 재고 ' + m[1] + '대 중, ' + AS + ')') + kp('KAI 라이브 옥션 · 유찰 재고 전체 목록', [['유찰 재고', m[1] + '대', '', AS, 'nt']].concat(P7.map(function (p) { return [p[1], p[2] + '대', '', '', 'nt']; })), ''), S + ' · 유찰 재고 전체 목록(' + AS + ')'); }
    }
    return null;
  }

  /* ---- 출품 구조 분석(기간별 표: kb_add.py) ---- */
  function qx_kai_per(x) {   // 물은 기간 → { k 기간 번호, t 이름, d 날짜 범위, s 화면 설명, ask 표에 그대로 없는 기간, own 기간을 직접 말함 }
    var T = KB.tables['출품 구조 기간']; if (!T || !T.rows.length) return null;
    var W = T.rows.filter(function (r) { return r[0].charAt(0) === 'w'; }), last = W[W.length - 1], o = parse(String(x)), L = lastDate(), LY = +L.slice(0, 4), r = null, KM = function (y, m) { return 'm' + ((y - 2026) * 12 + m); }, KY = function (y) { return y === 2026 ? 'a' : 'a' + y; }, ask = '', md = '', ds = '', dy = String(x).match(/오늘(?!\s*(?:기준|까지))|어제|그저께|그제/), by = function (f) { return T.rows.filter(f)[0]; };
    if ((o.year && o.year > LY) || /내년|내후년/.test(x)) { ask = '#f'; md = '내년'; }
    else if (o.year && o.year !== LY || /작년|재작년|지난해|전년/.test(x)) { var yk = o.year && o.year !== LY ? o.year : /재작년/.test(x) ? LY - 2 : LY - 1; r = o.md || /분기|반기/.test(x) ? null : by(function (a) { return a[0] === (o.month ? KM(yk, o.month) : KY(yk)); }); if (!r) ask = '#y'; }
    else if (o.md || (dy && !o.month && !o.latest)) {
      if (!o.md) { var t0 = new Date(Date.now() + 9 * 36e5 - (dy[0] === '오늘' ? 0 : dy[0] === '어제' ? 1 : 2) * 864e5); LY = t0.getUTCFullYear(); o.md = [t0.getUTCMonth() + 1, t0.getUTCDate()]; }
      md = o.md[0] + '/' + o.md[1]; ds = LY + '-' + ('0' + o.md[0]).slice(-2) + '-' + ('0' + o.md[1]).slice(-2); r = by(function (a) { return a[1] === md + ' 회차'; });
      if (!r && ds > L) ask = '#f';
      else if (!r) { var v = o.md[0] * 100 + o.md[1]; r = W.filter(function (a) { var m = a[2].match(/(\d+)\/(\d+)~(\d+)\/(\d+)/), p, q; if (!m) return false; p = m[1] * 100 + +m[2]; q = m[3] * 100 + +m[4]; return p <= q ? v >= p && v <= q : v >= p || v <= q; })[0]; ask = r ? '#d' : '#o'; }
    }
    else if (/다음\s*(?:주|달|경매|회차)|다다음|내일|모레/.test(x)) { ask = '#f'; md = /달/.test(x) ? '다음 달' : '다음 경매'; }
    else if (o.latest === 'up') { ask = '#f'; md = '이번 주 경매'; }
    else if (o.month) { r = by(function (a) { return a[0] === KM(LY, o.month); }) || (o.month > +L.slice(5, 7) + 1 ? by(function (a) { return a[0] === KM(LY - 1, o.month); }) : null); if (!r) { ask = o.month > +L.slice(5, 7) ? '#f' : '#o'; md = o.month + '월'; } }
    else if (/분기|상반기|하반기/.test(x)) ask = '#q';
    else if (/올해|금년|연간|누적|전체\s*기간|20\d\d\s*년\s*전체/.test(x)) r = by(function (a) { return a[0] === KY(LY); });
    else if (o.latest === 2 && W.length > 1) r = W[W.length - 2];
    var p = r || last; return { k: p[0], t: p[1], d: p[2], s: p[3], ask: ask, md: md, ds: ds, own: !!(r && r !== last) || !!ask, last: last, n: W.length };
  }
  function qx_kai_front(P) {   // 물은 기간의 값이 없을 때 답 맨 앞에 두는 안내
    if (!P.ask) return '';
    var td = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), b = '', a = '아래는 ' + P.t + ' 값입니다.', end = '출품 구조 분석 화면은 ' + P.last[1] + '(매입일 ' + P.last[2] + ')까지입니다. ';
    if (P.ask === '#y') { b = '지난해 값은 없습니다.'; end = '출품 구조 분석 화면에는 올해(' + lastDate().slice(0, 4) + '년) 자료만 있습니다. '; }
    else if (P.ask === '#q') { b = '분기 · 반기 값은 게시되지 않습니다.'; end = '출품 구조 분석 화면에는 회차 · 월 · 올해 전체 값만 있습니다. '; }
    else if (P.ask === '#d') { b = P.md + '은 경매일이 아닙니다.'; end = ''; a = '아래는 그 날이 들어 있는 ' + P.d + ' 주간(' + P.t + ') 값입니다.'; }
    else if (P.ask === '#o') { b = P.md + (/월/.test(P.md) ? ' 값은 없습니다.' : ' 값은 바로 답할 수 없습니다.'); end = '회차별 값은 최근 ' + P.n + '개 회차만 답할 수 있고, 그 전 회차는 출품 구조 분석 화면에서 회차를 고르면 볼 수 있습니다. '; }
    else if (P.ds) b = P.md + (P.ds > td && new Date(P.ds + 'T00:00:00Z').getUTCDay() === 3 ? ' 경매는 아직 열리지 않아 값이 없습니다.' : ' 값은 아직 게시되지 않았습니다.');
    else { var na = P.md === '다음 경매' && nextAuc(); b = P.md + (na ? '(' + na.t + ')' : '') + (/경매/.test(P.md) ? '는 아직 열리지 않아 값이 없습니다.' : ' 값은 아직 없습니다.'); }
    return '<p><b>' + esc(b) + '</b> ' + esc(end + a) + '</p>';
  }
  function qx_kai_jo(t, a, b) { var c = String(t).replace(/\([^()]*\)$/, '').slice(-1).charCodeAt(0); return t + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b); }   // 받침에 맞는 조사
  function qx_kai_tail(P, nb) { return (P.ask ? '\u0001' + qx_kai_front(P) + '\u0002' : '') + (!nb && /출품구분 일부 추정/.test(P.s) ? '<p class="cbm">화면에 "출품구분 일부 추정"으로 표시된 기간입니다. ERP 출품구분 칸이 빈 차량은 추정한 구분이 섞여 있습니다.</p>' : ''); }
  function qx_kai_src(P, buy) { return '출품 구조 분석(' + P.t + (P.k.charAt(0) === 'w' && !buy ? '' : ', ' + P.d) + ')'; }
  function qx_kai_vk(n) { return String(n).replace(/\(.*?\)|주식회사|유한회사|㈜|[\s·]/g, '').toLowerCase(); }
  function qx_kai_pers(x) {   // 질문에 나온 기간 모두(표에 있는 것만)
    var o = []; String(x).replace(PERW, function (w) { var p = qx_kai_per(w); if (p && !p.ask && !o.some(function (a) { return a.k === p.k; })) o.push(p); return w; }); return o;
  }
  function qx_kai_two(x, z) {   // 두 기간 비교를 물은 때 [나중 기간, 앞 기간], 아니면 null
    var T = KB.tables['출품 구조 기간'].rows, W = T.filter(function (r) { return r[0].charAt(0) === 'w'; }), M = T.filter(function (r) { return r[0].charAt(0) === 'm'; }), at = function (r) { return { k: r[0], t: r[1], d: r[2], s: r[3], ask: '', own: true, last: W[W.length - 1], n: W.length }; }, S = qx_kai_pers(x), ix = function (p) { return W.concat(M).map(function (r) { return r[0]; }).indexOf(p.k); };
    var mv = /늘었|늘어|늘고|줄었|줄어|줄고|올랐|올라|떨어|내렸|증감|변화|달라/.test(z), cp = mv || /비교|대비|보다|차이|비해|비하면/.test(z);
    if (!cp || W.length < 2 || /하면|으면|다면|된다면/.test(z)) return null;
    if (S.length >= 2) { S = S.slice(0, 2); return S[0].k.charAt(0) === S[1].k.charAt(0) && S[0].k.charAt(0) !== 'a' ? S.sort(function (a, b) { return ix(b) - ix(a); }) : null; }
    if (S.length === 1) { var p = S[0], own = new RegExp('(?:주|회차|경매|월|달|\\d)\\s*(?:회차|경매|값|때)?\\s*(?:이랑|랑|하고|와|과|대비|보다|에\\s*비|비교)').test(x), i;
      if (p.k.charAt(0) === 'a' || !(own || mv)) return null;
      if (p.k.charAt(0) === 'w') return p.k === W[W.length - 1][0] ? [p, at(W[W.length - 2])] : [at(W[W.length - 1]), p];
      i = M.map(function (r) { return r[0]; }).indexOf(p.k); return i === M.length - 1 ? (i > 0 ? [p, at(M[i - 1])] : null) : [at(M[M.length - 1]), p]; }
    return mv && !qx_kai_per(x).ask ? [at(W[W.length - 1]), at(W[W.length - 2])] : null;
  }
  function qx_kai_gap(a, b, u, d) { var v = Math.round((a - b) * Math.pow(10, d)) / Math.pow(10, d); return v === 0 ? '변동 없음' : (v > 0 ? '+' : '▼') + (d ? Math.abs(v).toFixed(d) : n0(Math.abs(v))) + (u === '%' ? '%p' : u); }

  function qx_kai_vendor(x, z) {   // 업체 이름 + 출품대행 · 자사 · 유도 비중
    var T = KB.tables['출품 구조 업체 · 경로별'], P = qx_kai_per(x); if (!T || !P) return null;
    var c = qx_kai_ctx('ven'), kd = (z.match(/출품대행|매입대행|유도|자사(?!매입|랑|용)/) || [''])[0].replace('매입대행', '출품대행'), f = false;
    if (!kd && c && /^(?:그럼|그러면|근데)?[^\d?？]{2,16}(?:은|는|도)?[?？]*$/.test(z) && !/출품(?!대행)|낙찰|유찰|실적|몇|왜|이유/.test(z)) { kd = (c.match(/출품\s*대행|유도|자사/) || [''])[0].replace(/\s/g, ''); f = true; }
    if (!kd || (!f && !/비중|비율|몇%|몇프로|퍼센트|프로|몇대|대수|얼마|구성|어때|%/.test(z)) || /재고|이익|마진|수수료|성약|면제/.test(z)) return null;
    var nk = /낙찰|유찰/.test(z), two = nk ? null : qx_kai_two(x, z); if (two) P = two[0];
    if (!nk && /개인(?!정보|택시|회원|사업|적)/.test(z) && /(?:^|[^가-힣])개인/.test(x) && !/개인.{0,3}소개/.test(z)) {   // 개인: 출품전문점 탭의 개인 표기 + 출품전문인
      var pr = T.rows.filter(function (r) { return r[0] === P.k && ((r[1] === '출품전문점' && /^개인\(/.test(r[2])) || (r[1] === '업체 구분' && /^출품전문인/.test(r[2]))); }), jp = T.part['업체 구분'].indexOf(kd);
      if (pr.length) { var pn0 = function (r) { return r[1] === '업체 구분' ? r[2] : '출품전문점 탭의 개인 표기'; }, pp = function (r) { return p1(r[3] ? r[4][jp] / r[3] * 100 : 0); };
        return qx_kai_out(x, 'sup', qx_kai_b(kd + ' 비중 ' + pr.map(function (r) { return pn0(r) + ' ' + pp(r) + '(출품 ' + n0(r[3]) + '대 중 ' + n0(r[4][jp]) + '대)'; }).join(' · '), ' · ' + P.t) + kp('', pr.map(function (r) { return [pn0(r), pp(r), '', '출품 ' + n0(r[3]) + '대 · 출품대행 ' + n0(r[4][0]) + ' · 자사 ' + n0(r[4][1]) + ' · 유도 ' + n0(r[4][2]) + '대', 'nt']; }), '개인 출품자는 이름 없이 합계로만 게시됩니다') + qx_kai_tail(P), qx_kai_src(P)); }
    }
    var V = T.rows.filter(function (r) { return (r[1] === '출품전문점' || r[1] === 'FC') && !/^그 밖|^개인\(|업체 미기재|거래처 미기재|^기타(?: ·|$)/.test(r[2]); }), u = z.toLowerCase(), N = {}, hit = [];
    V.forEach(function (r) { N[r[2]] = qx_kai_vk(r[2]); });
    hit = Object.keys(N).filter(function (n) { return N[n].length >= 3 ? u.indexOf(N[n]) >= 0 : new RegExp('(^|그럼|그러면|근데)' + N[n] + '(?=출품|자사|유도|은|는|의|비중|도)').test(u); });
    var VT = KB.tables['업체별 출품 · 낙찰'], tk3 = x.split(/[\s,.?？!]+/).map(strip).filter(function (t) { return t.length >= 2 && !/^(출품|대행|출품대행|매입대행|자사|유도|비중|비율|전문점|출품전문점|업체|오토|주식회사|카)$/.test(t); });
    if (!hit.length) hit = Object.keys(N).filter(function (n) { return tk3.some(function (t) { t = t.toLowerCase(); return N[n].indexOf(t) === 0 && (t.length >= 3 || (VT && VT.rows.some(function (r) { return qx_kai_vk(r[2]) === t; }))); }); });
    if (!hit.length) {   // 게시 목록(출품 많은 10개소)에 없는 업체
      if (f || nk || !VT) return null; var un = {}; VT.rows.forEach(function (r) { un[r[2]] = 1; }); var ou = Object.keys(un).filter(function (n) { var k = qx_kai_vk(n); return k.length >= 3 && u.indexOf(k) >= 0 && !/^(?:출품|자사|유도|플랫폼|신규|법인|업체|기타|fc|코인|경공매|매입|개인)/.test(k); }).sort(function (a, b) { return b.length - a.length; })[0];
      if (!ou || qx_kai_acct(x)) return null;
      return qx_kai_out(x, 'ven', qx_kai_b(ou + ' ' + kd + ' 비중은 게시 화면에 따로 나오지 않습니다.') + '<p>업체별 비중은 출품전문점과 FC에서 출품이 많은 10개소씩만 게시됩니다. 출품 · 낙찰 실적은 "' + esc(ou) + ' 출품 몇 대"로 물어봐 주세요.</p>', qx_kai_src(P));
    }
    var pick = function (k) { return V.filter(function (r) { return r[0] === k && hit.indexOf(r[2]) >= 0; }); }, rs = pick(P.k), PT = KB.tables['출품 구조 기간'].rows, note = '';
    if (!rs.length) { var od = PT.filter(function (r) { return r[0].charAt(0) === 'w'; }).reverse().concat(PT.filter(function (r) { return r[0].charAt(0) === 'm'; }).reverse(), PT.filter(function (r) { return r[0].charAt(0) === 'a'; }).reverse()), np = od.filter(function (r) { return pick(r[0]).length; })[0]; if (!np) return null; note = '<p>' + esc(P.t) + '에는 출품 많은 10개소 목록에 없어, 목록에 있는 가장 가까운 기간 값입니다.</p>'; P = { k: np[0], t: np[1], d: np[2], s: np[3], ask: '', last: P.last }; rs = pick(P.k); two = null; }
    var ix = T.part[rs[0][1]].indexOf(kd), pct = function (r, j) { var sh = j === 0 && String(r[5]).match(/출품대행 ([\d.]+%)/); return sh ? sh[1] : p1(r[3] ? r[4][j] / r[3] * 100 : 0); }; if (ix < 0) return null;
    var mz = rs.concat(two && rs.length === 1 ? pick(two[1].k) : []).filter(function (r) { return /미집계/.test(String(r[5])); })[0];   // 2026-12-27: 자사 · 유도 출품의 업체 이름이 없는 기간(8월)은 업체별 비중을 100.0%로 답하지 않음
    if (mz && !nk) { var pm = PT.filter(function (r) { return r[0] === mz[0]; })[0], tm = mz[0] === P.k ? P.t : pm ? pm[1] : '', sm = KB.tables['출품 구조 구분별'].rows.filter(function (r) { return r[0] === mz[0] && r[1] === mz[1] && r[2] === '출품 구분' && r[3] === kd; })[0];
      return qx_kai_out(mz[2] + ' ' + kd + ' 비중', 'ven', qx_kai_b(mz[2] + '의 ' + kd + ' 비중은 ' + tm + ' 자료로 낼 수 없습니다.') + '<p>8월 자료에는 자사 · 유도 출품의 업체 이름이 없어 업체별로는 출품대행 ' + n0(mz[4][0]) + '대만 게시됩니다.' + (sm ? ' ' + esc(mz[1]) + ' 전체 ' + kd + ' 비중은 ' + sm[5].toFixed(1) + '%(' + n0(sm[4]) + '대)입니다.' : '') + '</p>' + qx_kai_tail(P), qx_kai_src(P)); }
    if (nk) return qx_kai_out(x, 'ven', qx_kai_b(rs[0][2] + '의 ' + kd + ' 낙찰 · 유찰은 게시 화면에 나누어 나오지 않습니다.') + '<p>업체별로는 출품 대수만 구분해 게시합니다. ' + esc(P.t + ' ' + rs[0][2] + ' 출품 ' + n0(rs[0][3]) + '대 = ' + T.part[rs[0][1]].map(function (n, j) { return n + ' ' + n0(rs[0][4][j]) + '대'; }).join(' · ')) + '. 업체 전체 낙찰은 "' + esc(rs[0][2]) + ' 낙찰 몇 대"로 물어봐 주세요.</p>' + qx_kai_tail(P), qx_kai_src(P));
    rs = rs.slice(0, 4); var S0 = KB.tables['출품 구조 구분별'].rows.filter(function (r) { return r[0] === P.k && r[1] === rs[0][1] && r[2] === '출품 구분' && r[3] === kd; })[0];
    if (two && rs.length === 1) { var r0 = pick(two[1].k)[0]; if (r0) { var a9 = qx_kai_i(pct(rs[0], ix)), b9 = qx_kai_i(pct(r0, ix)), g9 = qx_kai_gap(a9, b9, '%', 1); return qx_kai_out(rs[0][2] + ' ' + kd + ' 비중', 'ven', qx_kai_b(rs[0][2] + ' ' + kd + ' 비중 ' + two[0].t + ' ' + pct(rs[0], ix) + ' · ' + two[1].t + ' ' + pct(r0, ix), '(차이 ' + g9 + ')') + kp('', [[two[0].t, pct(rs[0], ix), g9, '출품 ' + n0(rs[0][3]) + '대 중 ' + n0(rs[0][4][ix]) + '대'], [two[1].t, pct(r0, ix), '', '출품 ' + n0(r0[3]) + '대 중 ' + n0(r0[4][ix]) + '대', 'nt']], ''), '출품 구조 분석(' + two[0].t + ' · ' + two[1].t + ')'); } }
    var h = qx_kai_b(rs.map(function (r) { return r[2] + ' ' + kd + ' 비중 ' + pct(r, ix) + '(출품 ' + n0(r[3]) + '대 중 ' + kd + ' ' + n0(r[4][ix]) + '대)'; }).join(' · '), ' · ' + P.t);
    h += rs.length === 1 ? kp('', T.part[rs[0][1]].map(function (n, j) { return [n, n0(rs[0][4][j]) + '대', '', pct(rs[0], j), 'nt']; }), S0 ? rs[0][1] + ' 전체 ' + kd + ' 비중은 ' + S0[5].toFixed(1) + '%(' + n0(S0[4]) + '대)입니다' : '') : table(['업체', '출품(대)', '출품대행(대)', '자사(대)', '유도(대)'], rs.map(function (r) { return [r[2], r[3], r[4][0], r[4][1], r[4][2]]; }));
    return qx_kai_out(rs[0][2] + ' ' + kd + ' 비중', 'ven', h + note + qx_kai_tail(P), qx_kai_src(P));
  }
  function qx_kai_acct(x) {   // 법인영업 거래처 이름
    var B = KB.tables['출품 구조 업체 · 경로별'], n = {}; if (!B) return ''; B.rows.forEach(function (r) { if (r[1] === '법인영업' && !/^그 밖|^법인협력점|업체 미기재|거래처 미기재|^기타(?: ·|$)/.test(r[2])) n[r[2]] = 1; });
    return Object.keys(n).filter(function (a) { var k = qx_kai_vk(a); return k.length >= 3 && qx_kai_spot(x, k); }).sort(function (a, b) { return b.length - a.length; })[0] || '';
  }
  function qx_kai_sup(x, z) {
    if (/출품처/.test(z) && /유찰/.test(z)) return null;   // 2026-12-27: '출품처 자사(법인)_영업 남은 유찰 차'를 출품 구분 질문으로 읽던 것
    var E = KB.tables['출품 구조 1대당 이익'], C = KB.tables['출품 구조 숫자 카드'], D = KB.tables['출품 구조 구분별'], B = KB.tables['출품 구조 업체 · 경로별'], F = KB.tables['출품 구조 성약수수료'];
    if (!E || !C || !D || !B || !F) return null;
    if (/유찰재고|가격조정|회원부족|매칭테이블|매치업|match|오더|후상담|희망가|경매장|시장|타사|경쟁|점유율|뉴스|소식|기사|광고가|라이브옥션|비포워드/i.test(z)) return null;
    // 이어 묻기: 앞 답의 구분 · 업체 구분 · 경로 · 기간 하나만 바꿔 물음('FC는?' '유도는?' '그중 엔카는?' '지난주는?'), 항목만 바꿔 물음('낙찰률은?')
    var c = qx_kai_ctx('sup'), fz = c && z.replace(QX_KAI_LEAD, '').replace(/(?:은|는|요|도|이|만)?[?？.]*$/, '');
    if (fz && fz.length <= 9) { var CT = [/출품\s*전문점|출품\s*전문인|FC/gi, /출품\s*대행|유도|자사/g, /헤이딜러|엔카|일반\s*법인|그\s*밖의\s*플랫폼/g, PERW], g = CT.filter(function (re) { re.lastIndex = 0; var t = fz.match(re); return t && t.join('') === fz; })[0]; if (g) { g.lastIndex = 0; var bq = c.replace(g, ' ').replace(/\s*(?:이?랑|와|과|하고)\s+/g, ' '); return qx_kai_sup(fz + ' ' + bq, (fz + bq).replace(/\s+/g, '')); } }
    if (fz && fz.length <= 14 && /^(?:경매)?(?:낙찰률|낙찰율|유찰률|낙찰|유찰|출품|판매|매입|비중|비율|(?:출품|낙찰|매입|판매)?(?:1|한)대당(?:매출)?(?:이익|마진)?|대당(?:매출)?이익|매출이익|이익|(?:경매)?수수료|몇대)(?:대수|된차|한차|된거|한거)?(?:은|는)?(?:몇대|몇개|얼마나?|몇%|몇프로|어때|돼|샀어|낙찰됐어|팔렸어|됐어)*(?:야|이야|예|인데)?$/.test(fz)) {
      var en = (c.match(/출품\s*전문점|출품\s*전문인|FC|출품\s*대행|유도|자사|헤이딜러|엔카|일반\s*법인|그\s*밖의\s*플랫폼|경매\s*위탁|위탁\s*판매|상품\s*매입|잔가\s*매입/gi) || []), pw = c.match(PERW) || [], tb = !en.length && /플랫폼\s*매입|플매/.test(c) && /샀|사왔|사온|산\s*차|매입한|매입\s*(?:대수|몇)|경유/.test(c) ? ['플랫폼매입팀이 매입한 차'] : [];
      if (en.length || tb.length) { var nq = en.concat(tb, pw).join(' ') + ' ' + fz; return qx_kai_sup(nq, nq.replace(/\s+/g, '')); }
    }
    var P = qx_kai_per(x); if (!P) return null;
    var kinds = [['출품대행', /출품대행|매입대행/], ['자사', /자사(?!매입|랑|용|에서산)/], ['유도', /유도(?!탄|심|리|신문)/]].filter(function (a) { return a[1].test(z); }).map(function (a) { return a[0]; });
    var segs = [['출품전문점', /출품전문점|전문점/], ['FC', /(^|[^a-z])fc([^a-z]|$)/i], ['출품전문인', /출품전문인/]].filter(function (a) { return a[1].test(z); }).map(function (a) { return a[0]; });
    if (!segs.length && kinds.length && /(?:^|[^가-힣])개인(?!정보|택시|회원|사업|적)/.test(x)) segs = ['출품전문인'];
    var routes = ['헤이딜러', '엔카', '일반법인', '그 밖의 플랫폼', '개인 · 소개', '오토인사이드'].filter(function (n) { return z.replace(/·/g, '').indexOf(n.replace(/[\s·]/g, '')) >= 0; }), rAll = /매입경로|경로별|플랫폼별/.test(z) || (/플랫폼매입|플매/.test(z) && /어디(?:서|에서|로)?(?:제일|가장|많이)*(?:샀|사왔|사오|매입)/.test(z)) || (/어디(?:서|에서)(?:산|사온|매입한)차/.test(z) && /남|이익|벌/.test(z));
    var svc = [['경매 위탁 출품', /경매위탁|위탁출품/], ['공매', /(?:^|[^경])공매/], ['상품매입(직매각)', /상품매입|직매각/], ['잔가매입', /잔가매입/], ['위탁 판매', /위탁판매/]].filter(function (a) { return a[1].test(z); }).map(function (a) { return a[0]; }), sAll = /서비스별/.test(z);
    var f1 = function (v) { return (v < 0 ? '▼' : '') + Math.abs(v).toFixed(1); }, cardK = function (k, s, n) { return C.rows.filter(function (r) { return r[0] === k && r[1] === s && r[2].indexOf(n) === 0; })[0]; }, card = function (s, n) { return cardK(P.k, s, n); }, tail = qx_kai_tail(P), tailB = qx_kai_tail(P, true);
    var scN = function (s) { return s === '전체' ? '출품전문점 · FC' : s; }, share = /비중|비율|몇%|퍼센트|프로|%|구성/.test(z);
    // 표 읽기: 구분 하나(출품 n · 낙찰 w), 업체 구분 하나, 매입 경로 하나
    var EX = function (k, s, n) { return E.rows.filter(function (r) { return r[0] === k && r[1] === s && r[2] === n; })[0]; };
    var kRow = function (k, s, kd) {
      if (s === '출품전문인') { var b = B.rows.filter(function (r) { return r[0] === k && r[1] === '업체 구분' && r[2].indexOf(s) === 0; })[0], fr = F.rows.filter(function (r) { return r[0] === k && r[1] === '전체' && r[2].indexOf(s) === 0; })[0], j = B.part['업체 구분'].indexOf(kd); if (!b) return null; var w0 = fr ? [fr[4], fr[7], fr[5]][j] : null; return { n: b[4][j], N: b[3], w: w0, W: fr ? fr[4] + fr[5] + fr[7] : null, sh: b[3] ? b[4][j] / b[3] * 100 : 0, rt: w0 != null && b[4][j] ? w0 / b[4][j] * 100 : null }; }
      var A = D.rows.filter(function (r) { return r[0] === k && r[1] === s && /출품 구분$/.test(r[2]); }), d = A.filter(function (r) { return r[3] === kd; })[0], e = EX(k, s, kd), t = EX(k, s, '합계'); if (!d) return null;
      return { n: d[4], N: A.reduce(function (q, r) { return q + r[4]; }, 0), w: e ? e[5] : null, W: t ? t[5] : null, sh: d[5], rt: d[6] };
    };
    var sRow = function (k, s) {
      if (s === '출품전문인') { var a = kRow(k, s, '출품대행'); return a && { n: a.N, w: a.W, rt: a.W != null && a.N ? a.W / a.N * 100 : null, sh: a.sh, e: null }; }
      var t = EX(k, s, '합계'), q = cardK(k, s, '낙찰률'), d = cardK(k, s, '출품대행 비중'), v = cardK(k, s, '업체'); return t && q ? { n: t[4], w: t[5], rt: qx_kai_i(q[3]), sh: d ? qx_kai_i(d[3]) : null, e: t[3], v: v ? v[3] : '' } : null;
    };
    var mode = /낙찰률|낙찰율|낙찰비율/.test(z) ? 'r' : /유찰률|유찰율|유찰비율/.test(z) ? 'ur' : /낙찰(?:된|한)?(?:차|차량|대수)?(?:중|에서|가운데)/.test(z) && share ? 'ws' : /낙찰/.test(z) ? (share ? 'r' : 'w') : /유찰/.test(z) ? (share ? 'ur' : 'u') : share ? 's' : 'n';
    var ML = { r: ' 낙찰률 ', ur: ' 유찰률 ', ws: ' 낙찰 중 비중 ', w: ' 낙찰 ', u: ' 유찰 ', s: ' 비중 ', n: ' 출품 ' }, MU = { r: '%', ur: '%', ws: '%', s: '%', w: '대', u: '대', n: '대' };
    var mv = function (a, m) { return m === 'r' ? a.rt : m === 'n' ? a.n : m === 's' ? a.sh : a.w == null ? null : m === 'w' ? a.w : m === 'u' ? a.n - a.w : m === 'ur' ? (a.n ? (a.n - a.w) / a.n * 100 : null) : a.W ? a.w / a.W * 100 : null; };
    var mt = function (v, m) { return MU[m] === '%' ? v.toFixed(1) + '%' : n0(v) + '대'; };

    // ⓪ 출품대행 · 자사 · 유도 구분이 게시되지 않는 팀 · 거래처 · 업체를 물은 때: 전체 값을 그 값처럼 답하지 않음
    var ot = teamsHit(x.replace(/법인\s*협력점|일반\s*법인|그\s*밖의\s*플랫폼|플랫폼\s*(?:경유|별)/g, ' ')).map(function (t) { return t[0].replace(/\(법인영업 소속 분류\)$/, ''); }).filter(function (n) { return n !== 'FC'; }); if (!ot.length && /플매/.test(z)) ot = ['플랫폼매입']; if (!ot.length && /출영/.test(z)) ot = ['출품영업'];
    if (kinds.length && !routes.length && !svc.length && !/성약|면제|청구|뜻|차이가?뭐|무슨뜻|이란|란뭐/.test(z) && /비중|비율|%|프로|퍼센트|몇|대수|얼마|구성|낙찰|유찰|이익|마진|수수료|남|비교/.test(z)) {
      var ac = qx_kai_acct(x), og = /코인중|경공매|법인협력점/.exec(z), uk = !ac && x.split(/[\s,.?？!]+/).map(strip).filter(function (t) { return t.length >= 4 && /(?:모터스|오토|캐피탈|카드|렌터카|렌트카|상사|무역|모빌리티|모빌|트레이딩|네트웍스|은행|보험|투어|컴퍼니|옥션)$/.test(t) && !/^(?:코오롱|라이브|에이치|kai)/i.test(t); })[0];
      var who = ot[0] || ac || (og && og[0]) || uk, KD = kinds[0], r0 = kRow(P.k, '전체', KD);
      if (who && r0) {
        var fo = og && !ot[0] && !ac ? F.rows.filter(function (r) { return r[0] === P.k && r[1] === '전체' && r[2].indexOf(og[0]) === 0; })[0] : null, nwo = fo && { '출품대행': fo[4], '유도': fo[5], '자사': fo[7] }[KD];
        if (fo && mode === 'w') return qx_kai_out(x, 'sup', qx_kai_b(og[0] + ' ' + KD + ' 낙찰 ' + n0(nwo) + '대', '(' + P.t + ')') + kp('', [['출품대행 낙찰', n0(fo[4]) + '대', '', '', 'nt'], ['자사 낙찰', n0(fo[7]) + '대', '', '', 'nt'], ['유도 낙찰', n0(fo[5]) + '대', '', '', 'nt']], qx_kai_jo(og[0], '은', '는') + ' 출품구분별 낙찰 대수만 게시되고 출품 대수 · 비중은 게시되지 않습니다') + tail, qx_kai_src(P));
        var ref = '참고로 ' + P.t + ' 출품전문점 · FC 전체 ' + KD + ' 비중은 ' + r0.sh.toFixed(1) + '%(출품 ' + n0(r0.N) + '대 중 ' + n0(r0.n) + '대)입니다.', more1 = '', eg = function (s, n) { return D.rows.filter(function (r) { return r[0] === P.k && r[1] === s && r[2] === n && r[4] > 0; }).sort(function (a, b) { return b[4] - a[4]; }).map(function (r) { return r[3] + ' ' + n0(r[4]) + '대'; }).join(' · '); };
        if (who === '플랫폼매입') more1 = '플랫폼매입은 매입 경로로 나뉘어 게시됩니다(' + eg('플랫폼매입', '매입 경로') + ', 매입일 ' + P.d.split(' · ')[0] + ').';
        else if (who === '법인영업' || who === '제휴') more1 = '법인영업은 서비스로 나뉘어 게시됩니다(' + eg('법인영업', '서비스 구성') + ', ' + P.d.split(' · ')[0] + ').';
        else if (who === '출품영업') { var r1 = kRow(P.k, '출품전문점', KD); if (r1) more1 = '출품영업팀이 맡는 출품전문점의 ' + KD + ' 비중은 ' + r1.sh.toFixed(1) + '%(출품 ' + n0(r1.N) + '대 중 ' + n0(r1.n) + '대)입니다.'; }
        else if (ac) { var ar = B.rows.filter(function (r) { return r[0] === P.k && r[1] === '법인영업' && r[2] === ac; })[0]; if (ar) more1 = ac + '의 차량 ' + n0(ar[3]) + '대는 ' + B.part['법인영업'].map(function (n, j) { return ar[4][j] ? n + ' ' + n0(ar[4][j]) + '대' : ''; }).filter(Boolean).join(' · ') + '로 게시됩니다(' + P.d.split(' · ')[0] + ').' + (ar[4].reduce(function (a, b) { return a + b; }, 0) > ar[3] ? ' 두 가지 이상 서비스를 거친 차는 서비스마다 셉니다.' : ''); }
        return qx_kai_out(x, 'sup', '<p><b>' + esc(uk && who === uk ? who : qx_kai_jo(who, '은', '는')) + (uk && who === uk ? '의 ' + KD + ' 값은 게시 화면에 없습니다.' : (ac && who === ac ? ' 법인영업 거래처라' : '') + ' 출품대행 · 자사 · 유도 구분이 게시되지 않습니다.') + '</b></p><p>이 구분은 출품전문점과 FC(업체별은 출품 많은 10개소씩)만 게시됩니다. ' + esc(more1) + '</p><p>' + esc(ref) + '</p>' + tail, qx_kai_src(P));
      }
    }
    // 성약수수료 낱말: '성약률' · '성약 몇 대'는 게시되지 않는 값
    var sy = (/성약(?:수수)?료/.test(z) && !/면제추정|면제금액/.test(z)) || /청구검토/.test(z);
    if (/성약/.test(z) && !sy && !/면제/.test(z)) {
      if (!/^\S{0,14}성약(?:률|율|대수|건수|비율|은몇|몇|된차|한차|얼마)/.test(z) || kinds.length || ot.length) return null;
      var R0 = rounds(), LR = findRound(parse(x)) || R0[R0.length - 1], nt0 = (+LR[0].slice(5, 7)) + '/' + (+LR[0].slice(8, 10)) + ' 회차';
      return qx_kai_out(x, 'sr', qx_kai_b((/률|율/.test(z) ? '성약률이라는' : '성약 대수라는') + ' 값은 게시 자료에 없습니다.') + '<p>경매에서 팔린 ' + (/률|율/.test(z) ? '비율은 낙찰률' : '대수는 낙찰대수') + '로 게시합니다.</p>' + kp(nt0, [['낙찰률', p1(LR[4] / LR[3] * 100), '', '', 'nt'], ['낙찰', n0(LR[4]) + '대', '', '출품 ' + n0(LR[3]) + '대 중', 'nt']], '받은 성약수수료 금액은 "성약수수료 받은 금액"으로 물어봐 주세요'), '출품 및 낙찰 추이(' + nt0 + ')');
    }
    var syCnt = (/청구/.test(z) && /몇|대수|대상|차/.test(z) && !/얼마|금액/.test(z)) || (/면제|미수취|못받|안받|받지않|받을수있|받아야/.test(z) && /몇대|대수|대상|몇건/.test(z)), syMore = /받으면|받았으면|받았다면|받는다면|받을경우|받게되면|부과하면|부과한다면|청구하면|청구한다면|매기면|더벌|더받|추가로|추가수익|추가수입|놓친|놓치|받을수있|받아야|못받|안받|미수취|받지않|면제/.test(z);

    // ② 준비: 1대당 이익 · 구분별 매출이익을 물었는지, 어느 화면의 어느 줄인지
    var per1 = /(?:1|한|하나)대(?:당|에|씩|팔)|대당/.test(z), gain = /이익|마진|수익|남(?:아|는|나|냐|지|을|겨|음)|버는|벌어/.test(z), more = /남(?:아|는|나|냐|지|을|겨|음)|이득|더벌|돈(?:이|도)?(?:더|많이)?되/.test(z) && !/남아있|남은|몇대/.test(z), G = null;
    var u2 = /(?:출품|매입|산차|차량)(?:1|한|하나)대당|출품대당|매입대당/.test(z);
    if (((per1 && (gain || (/얼마/.test(z) && (routes.length || kinds.length) && !/수수료|낙찰가|판매가|매입가|가격|상품마진/.test(z)))) || (more && (routes.length || rAll || kinds.length)) || (/매출이익|이익/.test(z) && (routes.length || rAll || sAll || kinds.indexOf('출품대행') >= 0 || kinds.indexOf('유도') >= 0 || /구분별|출품구분/.test(z)))) && !sy && !/성약|면제|목표|예상|예측|달성|판매가|평균낙찰가|팀별|\d주차|재고/.test(z)) {
      if (routes.length || rAll) G = { sc: ['플랫폼매입'], sel: routes };
      else if (svc.length || sAll) { if (/회차|누적|\d{1,2}회/.test(z) && svc.join() === '공매') return null; G = { sc: ['법인영업'], sel: svc }; }
      else if (kinds.length || /구분별|출품구분/.test(z)) { G = { sc: segs.filter(function (s) { return s !== '출품전문인'; }), sel: kinds }; if (!G.sc.length) G.sc = ['전체']; }
      else if (segs.indexOf('출품전문점') >= 0 || (segs.indexOf('FC') >= 0 && /출품(?:1|한|하나)대당|출품대당/.test(z))) G = { sc: segs.filter(function (s) { return s !== '출품전문인'; }), sel: ['합계'] };
      else if (/출품(?:1|한|하나)대당|출품대당/.test(z) && !ot.length && !/팀|공매/.test(z)) G = { sc: ['전체'], sel: ['합계'] };
      if (G) { G.buy = G.sc[0] === '플랫폼매입'; G.sv = G.sc[0] === '법인영업'; G.u2 = G.buy ? /매입(?:1|한|하나)대당|매입대당|산차(?:1|한)대당/.test(z) : G.sv ? /차량(?:1|한|하나)대당/.test(z) : /출품(?:1|한|하나)대당|출품대당/.test(z); if (/매출이익|이익/.test(z) && !per1 && !more) G.amt = true;
        if (!G.sel.length && (rAll || sAll || /구분별|출품구분/.test(z))) G.sel = E.rows.filter(function (r) { return r[0] === P.k && r[1] === G.sc[0] && r[2] !== '합계' && r[4] > 0; }).map(function (r) { return r[2]; });
        if (!G.sel.length) G.sel = ['합계'];
        G.pick = function (k) { var o = []; G.sc.forEach(function (s) { G.sel.forEach(function (n) { var r = EX(k, s, n); if (r) o.push([s, r]); }); }); return o; };
        G.nm = function (s, r) { return ((G.sc.length > 1 || (G.sc[0] !== '전체' && !G.buy && !G.sv) ? s + ' ' : '') + (r[2] !== '합계' ? r[2] : G.sc[0] === '전체' ? '출품전문점 · FC 합계' : G.buy ? '플랫폼매입 합계' : G.sv ? '법인영업 합계' : '')).trim(); };
        G.v = function (r) { return G.amt ? r[6] : G.u2 ? r[7] : r[3]; }; }
    }
    // ⑤ 준비: 플랫폼매입 매입 대수 · 경로별 결과
    var z5 = z.replace(/플랫폼매입(?:팀)?|플매(?:팀)?/g, '@'), pb = /@|플랫폼팀/.test(z5), bought = /샀|사왔|사들|사온|산차|산거|산게|매입한|매입했|매입(?:대수|차량|실적|현황|몇|량|건수|은몇)|몇대매입|구매한|구매했/.test(z5), via0 = /플랫폼경유/.test(z);
    var m5 = /낙찰률|낙찰율|낙찰비율/.test(z) ? 'r' : /낙찰/.test(z) ? (share ? 'r' : 'w') : /유찰|재출품/.test(z) ? 'u' : /출품(?!전)/.test(z) ? 'n' : /판매|팔린|팔렸|팔았/.test(z) ? 'v' : share ? 's' : 'b';
    var R5 = function (k) { return B.rows.filter(function (r) { return r[0] === k && r[1] === '플랫폼매입'; }); }, sum5 = function (k) { return R5(k).reduce(function (s, r) { return s + r[3]; }, 0); };
    var v5 = function (k, r) { var d, e; if (m5 === 's') { d = D.rows.filter(function (a) { return a[0] === k && a[1] === '플랫폼매입' && a[2] === '매입 경로' && a[3] === r[2]; })[0]; return d ? d[5] : r[3] / sum5(k) * 100; } if (m5 === 'v') { e = EX(k, '플랫폼매입', r[2]); return e ? e[5] : null; } return m5 === 'r' ? +(String(r[5]).match(/([\d.]+)%/) || [0, r[3] ? r[4][0] / r[3] * 100 : 0])[1] : m5 === 'w' ? r[4][0] : m5 === 'u' ? r[4][1] : m5 === 'n' ? r[4][0] + r[4][1] : r[3]; };
    var L5 = { r: ' 낙찰률 ', w: ' 경매 낙찰 ', u: ' 경매 유찰 · 재출품 대기 ', n: ' 경매 출품 ', v: ' 판매 ', s: ' 매입 비중 ', b: ' 매입 ' }, U5 = { r: '%', s: '%' }, on5 = (routes.length && (bought || /^(?:플랫폼매입|플매)?(?:헤이딜러|엔카|일반법인|그밖의플랫폼|오토인사이드|개인·?소개|이?랑|와|과|하고|·|,)+(?:매입|비교|실적|현황|추이|은|는|어때|알려줘?)*[?？]*$|추이|월별|회차별|주별|몇대|대수|비중|비율|몇%|프로|낙찰|경매결과|유찰|출품|판매|팔린|팔렸|팔았/.test(z))) || (rAll && /비중|별|몇|대수|결과|낙찰|어디/.test(z));
    var on5t = !routes.length && !rAll && (via0 || (pb && bought && /몇대|대수|얼마나|실적|현황|몇|건수|매입량|비중|낙찰|유찰/.test(z5) && !(/출품|낙찰/.test(z5) && !/매입한|산차|산거|산게|사온/.test(z5))));
    // ⑧ 준비: 업체 구분끼리(출품전문점 · FC · 출품전문인) 출품 · 낙찰 · 낙찰률
    var seg8 = !kinds.length && !routes.length && !svc.length && !ot.length && segs.length && (segs.length >= 2 || segs[0] !== 'FC') && !gain && !/업체별|업체순|업체중|업체는|(?:높은|많은|낮은|적은)업체|목표|달성|매출|수수료|재고|차종|수출|내수|신규|재출품|초회|부재자|에누리|인센티브|등급|계획|예상|예측|공매|응찰|입찰|회원|누구|뭐야|이란|뜻|팀별/.test(z);

    // ①-0 두 기간 비교 · 회차별 추이
    var vals = function (k) {   // 물은 항목의 그 기간 값 [[이름, 값, 단위, 소수 자리]]
      if (sy) { var a = cardK(k, '전체', '청구 검토 대상'), m = cardK(k, '전체', '면제 추정 금액'), t = F.rows.filter(function (r) { return r[0] === k && r[1] === '전체' && r[2] === '합계'; })[0]; return !a || !t ? [] : syCnt ? [['성약수수료 청구 검토 대상 낙찰', qx_kai_i(a[3]), '대', 0]] : syMore && m ? [['성약수수료 면제 추정 금액', qx_kai_i(m[3]), '억원', 2]] : [['받은 성약수수료', t[9], '억원', 2]]; }
      if (G) return G.pick(k).filter(function (p) { return p[1][5] || G.amt; }).map(function (p) { return [G.nm(p[0], p[1]), G.v(p[1]), G.amt ? '억원' : '만원', G.amt ? 2 : 1]; });
      if (gain || /매출|목표|달성|재고/.test(z)) return [];
      if (on5) return (routes.length ? R5(k).filter(function (r) { return routes.indexOf(r[2]) >= 0; }) : R5(k)).map(function (r) { return [r[2] + L5[m5].replace(/ $/, ''), v5(k, r), U5[m5] || '대', U5[m5] ? 1 : 0]; }).filter(function (a) { return a[1] != null; });
      if (on5t) { var q = cardK(k, '플랫폼매입', via0 ? '플랫폼 경유 비중' : /낙찰/.test(z5) ? '경매 낙찰' : '플랫폼매입팀 매입'); return q ? [[via0 ? '플랫폼 경유 비중' : /낙찰/.test(z5) ? '플랫폼매입팀 매입 차량 경매 낙찰' : '플랫폼매입팀 매입', qx_kai_i(q[3]), via0 ? '%' : '대', via0 ? 1 : 0]] : []; }
      if (/수수료/.test(z)) return [];
      if (kinds.length && !/업체별|업체순/.test(z)) { var o = [], m9 = mode === 'n' && !/몇대|대수|출품(?!대행|전문)/.test(z) ? 's' : mode; (segs.length ? segs : ['전체']).forEach(function (s) { kinds.forEach(function (kd) { var r = kRow(k, s, kd), v = r && mv(r, m9); if (v != null) o.push([(s === '전체' ? '' : s + ' ') + kd + ML[m9].replace(/ $/, ''), v, MU[m9], MU[m9] === '%' ? 1 : 0]); }); }); return o; }
      if (seg8 && (mode !== 'n' || /출품(?!전문)|대수|몇대/.test(z))) return segs.map(function (s) { var r = sRow(k, s), v = r && mv(r, mode); return v == null ? null : [s + ML[mode].replace(/ $/, ''), v, MU[mode], MU[mode] === '%' ? 1 : 0]; }).filter(Boolean);
      return [];
    };
    var two = qx_kai_two(x, z), tv = function (a) { return (a[1] < 0 ? '▼' : '') + (a[3] ? Math.abs(a[1]).toFixed(a[3]) : n0(Math.abs(a[1]))) + a[2]; }, buyQ = on5 || on5t || (G && (G.buy || G.sv));
    if (two) {
      var A2 = vals(two[0].k), B2 = vals(two[1].k), J2 = A2.map(function (a) { var b = B2.filter(function (q) { return q[0] === a[0]; })[0]; return b ? [a, b] : null; }).filter(Boolean).slice(0, 10), pre2 = G ? (G.amt ? '매출이익(추정) ' : (G.buy ? (G.u2 ? '매입' : '판매') : G.sv ? (G.u2 ? '차량' : '낙찰 · 판매') : G.u2 ? '출품' : '낙찰') + ' 1대당 매출이익(추정) ') : '';
      if (J2.length) { var gp = function (p) { return qx_kai_gap(+p[0][1].toFixed(p[0][3]), +p[1][1].toFixed(p[1][3]), p[0][2], p[0][3]); }, cap2 = (buyQ ? '매입 · 공매는 날짜 기준입니다(' + two[0].d + ' · ' + two[1].d + ')' : (kinds.length && !segs.length ? '출품전문점 · FC 출품 기준입니다' : '') + (two[0].k.charAt(0) === 'm' ? (kinds.length && !segs.length ? '. ' : '') + two[0].t + '은 ' + two[0].d + ' 기준입니다' : ''));
        return qx_kai_out(x, 'sup', J2.length === 1 ? qx_kai_b(pre2 + J2[0][0][0] + ' ' + two[0].t + ' ' + tv(J2[0][0]) + ' · ' + two[1].t + ' ' + tv(J2[0][1]), '(차이 ' + gp(J2[0]) + ')') + kp('', [[two[0].t, tv(J2[0][0]), gp(J2[0]), two[0].d], [two[1].t, tv(J2[0][1]), '', two[1].d, 'nt']], cap2)
          : qx_kai_b(pre2 + J2.map(function (p) { return p[0][0] + ' ' + tv(p[0]) + '(' + gp(p) + ')'; }).join(' · '), '(' + two[0].t + ', 괄호 안은 ' + two[1].t + ' 대비)') + table(['구분', two[0].t, two[1].t, '차이'], J2.map(function (p) { return [p[0][0], tv(p[0]), tv(p[1]), gp(p)]; })) + (cap2 ? '<p class="cbm">' + esc(cap2) + '</p>' : ''), '출품 구조 분석(' + two[0].t + ' · ' + two[1].t + ')'); }
    }
    if (/추이|흐름|회차별|주별|최근\d+개?회차|월별|달마다/.test(z) && !P.ask) {
      var mo9 = /월별|달마다/.test(z), PR = KB.tables['출품 구조 기간'].rows.filter(function (r) { return r[0].charAt(0) === (mo9 ? 'm' : 'w'); }).slice(-(mo9 ? 10 : 6)), Q9 = PR.map(function (r) { return [r[1], vals(r[0])]; }).filter(function (a) { return a[1].length; }), n9 = Q9.length ? Q9[Q9.length - 1][1].slice(0, 3) : [];
      if (Q9.length >= 3 && n9.length) { var f9 = Q9[0], l9 = Q9[Q9.length - 1]; return qx_kai_out(x, 'sup', qx_kai_b((G ? (G.amt ? '매출이익(추정) ' : '1대당 매출이익(추정) ') : '') + n9.map(function (a) { return a[0] + ' ' + l9[0] + ' ' + tv(a); }).join(' · '), n9.length === 1 && f9[1][0] ? '(' + f9[0] + ' ' + tv(f9[1][0]) + ' 대비 ' + qx_kai_gap(+l9[1][0][1].toFixed(n9[0][3]), +f9[1][0][1].toFixed(n9[0][3]), n9[0][2], n9[0][3]) + ')' : '') + table([mo9 ? '월' : '회차'].concat(n9.map(function (a) { return a[0] + '(' + a[2] + ')'; })), Q9.slice().reverse().map(function (q) { return [q[0]].concat(n9.map(function (a) { var b = q[1].filter(function (t) { return t[0] === a[0]; })[0]; return b ? (b[3] ? b[1].toFixed(b[3]) : b[1]) : '-'; })); })), '출품 구조 분석(' + f9[0] + ' ~ ' + l9[0] + ')'); }
    }
    // ① 성약수수료
    if (sy) {
      var FR = F.rows.filter(function (r) { return r[0] === P.k && r[1] === '전체'; }), tt = FR.filter(function (r) { return r[2] === '합계'; })[0], a1 = card('전체', '청구 검토 대상'), b1 = card('전체', '1대당 성약수수료'), m1 = card('전체', '면제 추정 금액');
      if (!tt || !a1) { if (!P.own) return null; var hv = KB.tables['출품 구조 기간'].rows.filter(function (r) { return r[0].charAt(0) === 'm' && F.rows.some(function (q) { return q[0] === r[0]; }); }).map(function (r) { return r[1]; });
        return qx_kai_out(x, 'sup', '<p><b>' + esc(P.t) + ' 성약수수료 현황은 게시 화면에 없습니다.</b></p>' + (hv.length ? '<p>성약수수료 현황이 게시된 달은 ' + esc(hv.join(' · ')) + '입니다.</p>' : ''), qx_kai_src(P)); }
      var un = function (r) { return r[2] === '코인중' ? r[5] - r[6] + r[7] - r[8] : /^(?:FC|출품전문점|법인협력점)$/.test(r[2]) ? r[7] - r[8] : 0; }, body = FR.filter(function (r) { return r !== tt; }), us = body.filter(function (r) { return un(r) > 0; }).sort(function (p, q) { return un(q) - un(p); }), sm = us.reduce(function (s, r) { return s + un(r); }, 0), okS = sm === qx_kai_i(a1[3]);
      var org = body.filter(function (r) { var n = r[2].replace(/\(.*/, ''); return n === 'FC' ? segs.indexOf('FC') >= 0 : n === '출품전문점' ? segs.indexOf(n) >= 0 : z.indexOf(n) >= 0; })[0], ST1 = 'VAT 별도';
      if (syCnt) {
        var hd = org && okS ? qx_kai_b(org[2] + ' 성약수수료 청구 검토 대상 낙찰 ' + n0(un(org)) + '대', '(전체 ' + a1[3] + ' 중, ' + P.t + ')') : qx_kai_b('성약수수료 청구 검토 대상 낙찰 ' + a1[3], '(' + (okS ? us.map(function (r) { return r[2] + ' ' + n0(un(r)) + '대'; }).join(' · ') + ', ' : '') + P.t + ')');
        return qx_kai_out(x, 'sup', hd + kp('', [['청구 검토 대상 낙찰', a1[3], '', '성약수수료를 받지 않은 차', 'nt'], ['1대당 성약수수료', b1 ? b1[3] : '-', '', '낙찰가 구간별 · ' + ST1, 'nt'], ['면제 추정 금액', m1 ? m1[3] : '-', '', m1 ? m1[4] : '', 'nt']], '대상 = FC · 출품전문점 · 법인협력점의 자사 낙찰과 코인중 낙찰 중 성약수수료를 받지 않은 차. 출품대행은 회사 명의로 매각해 청구할 수 없어 뺐습니다. 실제 청구 여부는 정해지지 않은 검토 대상입니다') + tail, qx_kai_src(P)); }
      if (syMore) { if (!m1 || !/얼마|금액|억|더벌|더받|수익|수입|몇원|추정|효과|현황/.test(z)) return null;
        return qx_kai_out(x, 'sup', (org && okS ? qx_kai_b(org[2] + '에서 받지 않은 성약수수료(면제 추정) ' + org[3].toFixed(2) + '억원', '(청구 검토 대상 ' + n0(un(org)) + '대, 전체 ' + m1[3] + ' 중, ' + P.t + ', ' + ST1 + ')') : qx_kai_b('받지 않은 성약수수료(면제 추정) ' + m1[3], '(청구 검토 대상 ' + a1[3] + (b1 ? ' × 1대당 ' + b1[3] : '') + ', ' + P.t + ', ' + ST1 + ')')) + kp('', [['면제 추정 금액', m1[3], '', m1[4], 'nt'], ['청구 검토 대상 낙찰', a1[3], '', '', 'nt'], ['1대당 성약수수료', b1 ? b1[3] : '-', '', '낙찰가 구간별', 'nt'], ['이미 받은 성약수수료', tt[9].toFixed(2) + '억원', '', '면제 추정과 다른 차량', 'nt']], '청구 검토 대상에게 모두 받는다고 가정한 추정값입니다. 실제 청구 여부는 정해지지 않았습니다') + tail, qx_kai_src(P)); }
      if (/1대당|한대당|대당|단가/.test(z)) { var U = ['전체', '출품전문점', 'FC'].map(function (s) { return [s, card(s, '1대당 성약수수료')]; }).filter(function (a) { return a[1]; }); if (U.length) { var s1 = segs.length ? U.filter(function (a) { return segs.indexOf(a[0]) >= 0; }) : U.slice(0, 1); if (!s1.length) s1 = U.slice(0, 1);
        return qx_kai_out(x, 'sup', qx_kai_b('1대당 성약수수료 ' + s1.map(function (a) { return (a[0] === '전체' ? '' : a[0] + ' ') + a[1][3]; }).join(' · '), '(' + P.t + ', ' + ST1 + ')') + kp('', U.map(function (a) { return [a[0] === '전체' ? '전체(FC · 출품전문점 · 코인중)' : a[0], a[1][3], '', '', 'nt']; }), '청구 검토 대상 차량을 낙찰가 구간별로 받은 유도 낙찰의 성약수수료에 맞춰 계산한 평균입니다') + tail, qx_kai_src(P)); } }
      if (/받은|받았|받는|실제|수취|걷|얼마|금액|현황|알려|몇/.test(z) && !/기준|뭐|무엇|뜻|퍼센트|몇%|규정|어떻게/.test(z)) {
        var rc = body.filter(function (r) { return r[9] > 0; }).sort(function (p, q) { return q[9] - p[9]; }), n1 = tt[6] + tt[8], cnt1 = /몇대|대수|몇건/.test(z);
        var h1 = cnt1 ? (org ? qx_kai_b(org[2] + '에서 성약수수료를 받은 낙찰 ' + n0(org[6] + org[8]) + '대', '(전체 ' + n0(n1) + '대 중, ' + P.t + ')') : qx_kai_b('성약수수료를 받은 낙찰 ' + n0(n1) + '대', '(유도 ' + n0(tt[6]) + ' · 자사 ' + n0(tt[8]) + '대, 받은 금액 ' + tt[9].toFixed(2) + '억원, ' + P.t + ')')) : org ? qx_kai_b(org[2] + '에서 받은 성약수수료 ' + org[9].toFixed(2) + '억원', '(전체 ' + tt[9].toFixed(2) + '억원 중, ' + P.t + ')') : qx_kai_b('받은 성약수수료 ' + tt[9].toFixed(2) + '억원', '(' + P.t + ', ' + rc.map(function (r) { return r[2] + ' ' + r[9].toFixed(2) + '억원'; }).join(' · ') + ')');
        return qx_kai_out(x, 'sup', h1 + kp('', [['받은 성약수수료', tt[9].toFixed(2) + '억원', '', '받은 낙찰 ' + n0(n1) + '대(유도 ' + n0(tt[6]) + ' · 자사 ' + n0(tt[8]) + ')', 'nt'], ['면제 추정 금액', m1 ? m1[3] : '-', '', '받지 않은 ' + a1[3], 'nt']], '받은 금액과 면제 추정 금액은 서로 다른 차량의 값입니다(' + ST1 + ')') + tail, qx_kai_src(P)); }
      return null;
    }
    // ② 1대당 이익 · 구분별 매출이익
    if (/상품마진/.test(z) && !/\d\s*월|이번\s*달|예상|산식/.test(z)) return qx_kai_out(x, 'sup', qx_kai_b('출품대행 1대당 상품마진은 재무 기준 단가라 카봇 자료에 없습니다', '') + '<p>1대당 이익은 "출품대행 1대당 이익"으로, 단가 확인은 재무회계팀에 문의해 주세요.</p>', qx_kai_src(P));
    if (G) {
      var pickR = G.pick(P.k), buy = G.buy, sv = G.sv, La = buy ? '판매' : sv ? '낙찰 · 판매' : '낙찰', Lb = buy ? '매입' : sv ? '차량' : '출품', L1 = (G.u2 ? Lb : La) + ' 1대당'; if (!pickR.length) return null;
      if (pickR.length > 1 && (more || /어디|뭐가|무엇이|누가|높은|제일|가장|중에/.test(z))) pickR.sort(function (p, q) { return G.v(q[1]) - G.v(p[1]); });
      var crd = function (s, r) { var a = r[5] ? f1(r[3]) + '만원' : '-', b = r[4] ? f1(r[7]) + '만원' : '-'; if (G.amt) return [G.nm(s, r), (r[6] < 0 ? '▼' : '') + Math.abs(r[6]).toFixed(2) + '억원', '', La + ' 1대당 ' + a + ' · ' + Lb + ' ' + n0(r[4]) + ' · ' + La + ' ' + n0(r[5]) + '대', 'nt']; return [G.nm(s, r), G.u2 ? b : a, '', (G.u2 ? La + ' 1대당 ' + a : Lb + ' 1대당 ' + b) + ' · ' + Lb + ' ' + n0(r[4]) + ' · ' + La + ' ' + n0(r[5]) + '대', 'nt']; };
      var oth = []; if (G.sc.length === 1) E.rows.filter(function (r) { return r[0] === P.k && r[1] === G.sc[0]; }).forEach(function (r) { if (!pickR.some(function (p) { return p[1] === r; }) && r[4] > 0) oth.push(crd(G.sc[0], r)); });
      var dl = buy ? '매입일 ' + P.d.split(' · ')[0] : P.t, dif = pickR.length === 2 && !G.amt && pickR[0][1][5] && pickR[1][1][5] ? '차이 ' + Math.abs(G.v(pickR[0][1]) - G.v(pickR[1][1])).toFixed(1) + '만원, ' : '', alt = G.u2 && pickR.length === 1 && pickR[0][1][5] ? La + ' 1대당은 ' + f1(pickR[0][1][3]) + '만원, ' : '';
      var h2 = G.amt ? qx_kai_b('매출이익(추정) ' + pickR.map(function (p) { return G.nm(p[0], p[1]) + ' ' + (p[1][6] < 0 ? '▼' : '') + Math.abs(p[1][6]).toFixed(2) + '억원'; }).join(' · '), '(' + dl + ')') : qx_kai_b(L1 + ' 매출이익(추정) ' + pickR.map(function (p) { return G.nm(p[0], p[1]) + ' ' + (p[1][G.u2 ? 4 : 5] ? f1(G.v(p[1])) + '만원' : '없음(' + (G.u2 ? Lb : La) + ' 0대)'); }).join(' · '), '(' + dif + alt + dl + ')');
      return qx_kai_out(x, 'sup', h2 + kp(G.amt ? '큰 숫자 = 매출이익(추정) 합계' : '큰 숫자 = ' + L1 + ' 매출이익(추정)', pickR.map(function (p) { return crd(p[0], p[1]); }).concat(oth), (E.note && E.note[G.sc[0]]) || '추정값입니다') + (buy || sv ? tailB : tail), qx_kai_src(P, buy || sv));
    }
    // ②-1 구분별 경매 수수료
    if (/수수료/.test(z) && !gain && !sy && (kinds.length || segs.indexOf('출품전문점') >= 0 || /구분별|출품구분/.test(z)) && !/성약|재활용|요율|수수료율|기준|규정|단가표|목표|달성|면제|위탁|공매|어떻게|뭐|팀별/.test(z)) {
      var s7 = segs.filter(function (s) { return s !== '출품전문인'; }); if (!s7.length) s7 = ['전체']; var k7 = kinds.length ? kinds : /구분별|출품구분/.test(z) ? ['출품대행', '자사', '유도'] : ['합계'], O7 = [];
      s7.forEach(function (s) { k7.forEach(function (n) { var r = EX(P.k, s, n); if (r && r[8] != null) O7.push([s, r]); }); });
      if (O7.length) { var n7 = function (s, r) { return (s === '전체' ? (r[2] === '합계' ? '출품전문점 · FC' : '') : s + (r[2] === '합계' ? '' : ' ')) + (r[2] === '합계' ? '' : r[2]); }, c7 = function (s, r) { return [n7(s, r), r[8].toFixed(2) + '억원', '', '출품 ' + n0(r[4]) + ' · 낙찰 ' + n0(r[5]) + '대', 'nt']; }, x7 = s7.length === 1 ? E.rows.filter(function (r) { return r[0] === P.k && r[1] === s7[0] && r[8] != null && !O7.some(function (o) { return o[1] === r; }); }).map(function (r) { return c7(s7[0], r); }) : [];
        return qx_kai_out(x, 'sup', qx_kai_b('경매 수수료 ' + O7.map(function (o) { return n7(o[0], o[1]) + ' ' + o[1][8].toFixed(2) + '억원'; }).join(' · '), '(VAT 별도, ' + P.t + (O7.length === 1 ? ' 출품 ' + n0(O7[0][1][4]) + ' · 낙찰 ' + n0(O7[0][1][5]) + '대' : '') + ')') + kp('', O7.map(function (o) { return c7(o[0], o[1]); }).concat(x7), '경매 수수료 = 출품료 · 낙찰료 · 성약료 합계입니다.' + (per1 ? ' 1대당 수수료는 따로 게시되지 않습니다.' : '')) + tail, qx_kai_src(P)); }
    }
    if (gain || /매출|수수료|목표|달성|재고/.test(z)) return null;
    // ③ 업체 구분끼리 비중 비교(출품전문점 · FC · 출품전문인)
    var kd = kinds[0] || '출품대행', RT = /비중|비율|몇%|퍼센트|프로|비교|각각|차이|얼마|어디가|더높/.test(z), sh3 = mode === 's' || (mode === 'n' && !/몇대|대수/.test(z));
    if (kinds.length && RT && sh3 && (segs.length >= 2 || (segs.length === 1 && (P.own || (kd !== '출품대행' && segs[0] !== '출품전문인'))) || /업체구분별/.test(z))) {
      var BR = B.rows.filter(function (r) { return r[0] === P.k && r[1] === '업체 구분'; }), g3 = (segs.length ? segs.map(function (s) { return BR.filter(function (r) { return r[2].indexOf(s) === 0; })[0]; }) : BR).filter(Boolean), j3 = B.part['업체 구분'].indexOf(kd);
      if (g3.length) { var pc3 = function (r) { var d = D.rows.filter(function (a) { return a[0] === P.k && a[1] === r[2] && a[2] === '출품 구분' && a[3] === kd; })[0]; return d ? d[5] : r[3] ? r[4][j3] / r[3] * 100 : 0; }, df = g3.length === 2 ? Math.abs(Math.round(pc3(g3[0]) * 10) / 10 - Math.round(pc3(g3[1]) * 10) / 10).toFixed(1) : '';
        return qx_kai_out(x, 'sup', qx_kai_b(kd + ' 비중 ' + g3.map(function (r) { return r[2] + ' ' + p1(pc3(r)); }).join(' · '), '(' + P.t + ')') + kp('', g3.map(function (r) { return [r[2], p1(pc3(r)), '', '출품 ' + n0(r[3]) + '대 중 ' + kd + ' ' + n0(r[4][j3]) + '대', 'nt']; }).concat(df ? [['차이', df + '%p', '', '', 'nt']] : []).concat(g3.length === 1 ? B.part['업체 구분'].map(function (n, j) { return j === j3 ? null : [g3[0][2] + ' ' + n, p1(g3[0][3] ? g3[0][4][j] / g3[0][3] * 100 : 0), '', n0(g3[0][4][j]) + '대', 'nt']; }).filter(Boolean) : []), '') + tail, qx_kai_src(P)); }
    }
    // ④ 업체별 비중 순위
    if (kinds.length && /업체별|업체순|(?:높은|많은|낮은|적은)업체|업체(?:가)?어디|어느업체|업체중/.test(z) && !/업체구분|낙찰|유찰/.test(z)) {
      var s4 = segs.filter(function (s) { return s !== '출품전문인'; }), V4 = B.rows.filter(function (r) { return r[0] === P.k && (s4.length ? s4.indexOf(r[1]) >= 0 : r[1] === '출품전문점' || r[1] === 'FC') && !/^그 밖|^개인\(|업체 미기재|거래처 미기재|^기타(?: ·|$)/.test(r[2]); }), j4 = B.part['FC'].indexOf(kd), lo4 = /낮은|적은/.test(z), cnt = /많은|대수/.test(z) && !/비중|비율/.test(z);
      V4 = V4.map(function (r) { return [r[2], r[1], r[4][j4], r[3], r[3] ? r[4][j4] / r[3] * 100 : 0]; }).filter(function (r) { return lo4 || r[2] > 0; }).sort(function (p, q) { return (lo4 ? -1 : 1) * (cnt ? q[2] - p[2] : q[4] - p[4] || q[2] - p[2]); }).slice(0, 10);
      if (V4.length) return qx_kai_out(x, 'sup', qx_kai_b(kd + (cnt ? ' 많은 업체 1위 ' + V4[0][0] + ' ' + n0(V4[0][2]) + '대' : ' 비중 ' + (lo4 ? '낮은' : '높은') + ' 업체 1위 ' + V4[0][0] + ' ' + p1(V4[0][4])), '(출품 ' + n0(V4[0][3]) + '대, ' + P.t + ')') + table(['업체', '구분', kd + ' 비중(%)', kd + '(대)', '출품(대)'], V4.map(function (r) { return [r[0], r[1], r[4], r[2], r[3]]; }), [0, 0, 'p', 0, 0]) + '<p class="cbm">출품전문점 · FC에서 출품이 많은 10개소씩 게시된 업체 안에서의 순위입니다.</p>' + tail, qx_kai_src(P));
    }
    // ⑤ 플랫폼매입 매입 대수 · 플랫폼 경유 비중 · 매입 경로별 매입 · 출품 · 낙찰 · 유찰 · 판매
    var dl5 = '매입일 ' + P.d.split(' · ')[0];
    if (on5) {
      var RA = R5(P.k), q5 = routes.length ? RA.filter(function (r) { return routes.indexOf(r[2]) >= 0; }) : RA.slice().sort(function (p, q) { return v5(P.k, q) - v5(P.k, p); }), all5 = sum5(P.k), t5 = function (r) { var v = v5(P.k, r); return v == null ? '-' : U5[m5] ? v.toFixed(1) + '%' : n0(v) + '대'; }, sh5 = function (r) { return (D.rows.filter(function (a) { return a[0] === P.k && a[1] === '플랫폼매입' && a[2] === '매입 경로' && a[3] === r[2]; })[0] || [0, 0, 0, 0, 0, r[3] / all5 * 100])[5].toFixed(1) + '%'; }, lr = function (r) { return (String(r[5]).match(/([\d.]+%)/) || ['', p1(r[4][0] / r[3] * 100)])[1]; };
      if (!q5.length) return routes.length ? qx_kai_out(x, 'sup', qx_kai_b(routes[0] + ' 매입은 ' + P.t + ' 목록에 없습니다.', '') + '<p>' + esc(dl5) + ' 매입 경로는 ' + esc(RA.map(function (r) { return r[2] + ' ' + n0(r[3]) + '대'; }).join(' · ')) + '로 나뉩니다.</p>' + tailB, qx_kai_src(P, true)) : null;
      var one5 = q5.length === 1 ? q5[0] : null, sub5 = !one5 ? '' : { b: '플랫폼매입팀 매입 ' + n0(all5) + '대의 ' + sh5(one5), s: '플랫폼매입팀 매입 ' + n0(all5) + '대 중 ' + n0(one5[3]) + '대', w: '매입 ' + n0(one5[3]) + '대의 ' + lr(one5), u: '매입 ' + n0(one5[3]) + '대 중, 경매 낙찰은 ' + n0(one5[4][0]) + '대', n: '낙찰 ' + n0(one5[4][0]) + '대 · 유찰 · 재출품 대기 ' + n0(one5[4][1]) + '대, 매입 ' + n0(one5[3]) + '대 중', v: '매출 등록 차량, 매입 ' + n0(one5[3]) + '대 중' }[m5] + ', ';
      var h5 = m5 === 'r' ? qx_kai_b('매입 차량 낙찰률 ' + q5.map(function (r) { return r[2] + ' ' + lr(r) + '(매입 ' + n0(r[3]) + '대 중 경매 낙찰 ' + n0(r[4][0]) + '대)'; }).join(' · '), ' · ' + dl5) : qx_kai_b(q5.map(function (r) { return r[2] + L5[m5] + t5(r); }).join(' · '), '(' + sub5 + dl5 + ')');
      h5 += one5 ? kp('', [['매입', n0(one5[3]) + '대', '', '전체 매입의 ' + sh5(one5), 'nt']].concat(B.part['플랫폼매입'].map(function (n, j) { return [n, n0(one5[4][j]) + '대', '', p1(one5[4][j] / one5[3] * 100), 'nt']; })), '비율은 매입 대수 대비입니다. 경매 낙찰은 가장 최근 회차까지 결과입니다') : table(['매입 경로', '매입(대)', '경매 낙찰(대)', '유찰 · 재출품 대기(대)', '출품 전 · 소매(대)', '낙찰률(매입 대비)'], q5.map(function (r) { return [r[2], r[3], r[4][0], r[4][1], r[4][2], lr(r)]; }));
      return qx_kai_out(x, 'sup', h5 + tailB, qx_kai_src(P, true)); }
    var a5 = card('플랫폼매입', '플랫폼매입팀 매입'), g5 = card('플랫폼매입', '플랫폼 경유 비중'), e5 = card('플랫폼매입', '경매 출품'), w5 = card('플랫폼매입', '경매 낙찰'), y5 = D.rows.filter(function (r) { return r[0] === P.k && r[1] === '플랫폼매입' && r[3] === '경매 유찰 · 재출품 대기'; })[0];
    if (a5 && g5 && on5t) {
      var via = (g5[4].match(/^([\d,]+대)/) || [])[1] || '', wq = !via0 && e5 && w5 ? (/낙찰/.test(z5) ? 'w' : /유찰/.test(z5) && y5 ? 'u' : /출품/.test(z5) ? 'n' : '') : '';
      return qx_kai_out(x, 'sup', (via0 ? qx_kai_b('플랫폼 경유 비중 ' + g5[3], '(플랫폼매입팀 매입 ' + a5[3] + ' 중 ' + via + ', ' + dl5 + ')') : wq ? qx_kai_b('플랫폼매입팀 매입 차량 ' + { w: '경매 낙찰 ' + w5[3], u: '경매 유찰 · 재출품 대기 ' + (y5 ? n0(y5[4]) + '대' : ''), n: '경매 출품 ' + e5[3] }[wq], '(매입 ' + a5[3] + ' 중, ' + (wq === 'w' ? '출품 차량의 ' + (w5[4].match(/[\d.]+%/) || [''])[0] + ', ' : '') + dl5 + ')') : qx_kai_b('플랫폼매입팀 매입 ' + a5[3], '(' + dl5 + ')')) + kp('', [['매입', a5[3], '', dl5, 'nt'], ['플랫폼 경유', via || g5[3], '', '매입의 ' + g5[3] + ' · 헤이딜러 · 엔카 등', 'nt'], ['그중 경매 출품', e5 ? e5[3] : '-', '', e5 ? e5[4] : '', 'nt'], ['그중 경매 낙찰', w5 ? w5[3] : '-', '', w5 ? w5[4] : '', 'nt']], '매입 대수는 이 기간에 산 차 기준이고, 회차별 출품 · 낙찰 대수와는 다른 값입니다') + tailB, qx_kai_src(P, true)); }
    // ⑤-1 법인영업 서비스별 차량 대수
    var sv5 = svc.filter(function (n) { return n !== '공매'; });
    if (sv5.length && !kinds.length && /몇대|대수|비중|비율|%|프로/.test(z) && !/낙찰|유찰|판매된|팔린|업체|거래처별/.test(z) && !qx_kai_acct(x)) {
      var S5 = D.rows.filter(function (r) { return r[0] === P.k && r[1] === '법인영업' && r[2] === '서비스 구성'; }), T5 = S5.reduce(function (q, r) { return q + r[4]; }, 0), of5 = function (n) { return S5.filter(function (r) { return r[3] === n; })[0] || [0, 0, 0, n, 0, 0]; };
      if (T5) return qx_kai_out(x, 'sup', qx_kai_b(sv5.map(function (n) { var r = of5(n); return n + ' ' + (share ? r[5].toFixed(1) + '%(' + n0(r[4]) + '대)' : n0(r[4]) + '대(' + r[5].toFixed(1) + '%)'); }).join(' · '), ' · 법인영업 거래처 차량 ' + n0(T5) + '대 중, ' + P.t) + kp('', sv5.map(of5).concat(S5.filter(function (r) { return sv5.indexOf(r[3]) < 0; })).map(function (r) { return [r[3], n0(r[4]) + '대', '', r[5].toFixed(1) + '%', 'nt']; }), '경매 위탁은 그 회차 경매, 공매 종료와 매입은 ' + P.d.split(' · ')[0] + ' 기준입니다') + tailB, qx_kai_src(P));
    }
    // ⑥ 출품 구분(출품대행 · 자사 · 유도)의 출품 · 낙찰 · 유찰 대수, 낙찰률, 비중
    if (/^출품구조(?:분석)?(?:은|는|이|가)?(?:요약|현황|결과|어때|알려|정리|핵심|한줄)/.test(z)) { z += '출품구분구성'; mode = 's'; }
    if ((kinds.length || /출품구분/.test(z)) && (/낙찰|유찰|비중|비율|몇대|대수|몇%|프로|퍼센트|구성/.test(z) || (kinds.length > 1 && /비교|많|적어|적은|적지|각각/.test(z))) && !routes.length && !svc.length && !/업체|거래처|법인/.test(z)) {
      var s6 = segs.length ? segs : ['전체']; if (s6.length === 1 && s6[0] !== '전체' && mode === 's' && !P.own) return null;   // 구분 하나의 비중은 이전부터 맞게 답함
      var X6 = []; s6.forEach(function (s) { ['출품대행', '자사', '유도'].forEach(function (n) { var r = kRow(P.k, s, n); if (r) X6.push([s, n, r, mv(r, mode)]); }); });
      var p6 = kinds.length ? X6.filter(function (a) { return kinds.indexOf(a[1]) >= 0; }) : X6; if (!p6.length || p6.some(function (a) { return a[3] == null; })) return null;
      var o6 = p6.length === 1 ? p6[0] : null, nm6 = function (a) { return (a[0] === '전체' ? '' : a[0] + ' ') + a[1]; }, sc6 = function (s) { return scN(s) + ' '; };
      var pr6 = !o6 ? (s6.length === 1 ? sc6(s6[0]) + '출품 ' + n0(p6[0][2].N) + '대, ' : '') : { r: nm6(o6) + ' 출품 ' + n0(o6[2].n) + '대 중 낙찰 ' + (o6[2].w == null ? '-' : n0(o6[2].w)) + '대, ', ur: nm6(o6) + ' 출품 ' + n0(o6[2].n) + '대 중 유찰 ' + n0(o6[2].n - (o6[2].w || 0)) + '대, ', w: nm6(o6) + ' 출품 ' + n0(o6[2].n) + '대 중' + (o6[2].rt != null ? ' ' + o6[2].rt.toFixed(1) + '%' : '') + ', ', u: nm6(o6) + ' 출품 ' + n0(o6[2].n) + '대 − 낙찰 ' + n0(o6[2].w || 0) + '대, ', ws: sc6(o6[0]) + '낙찰 ' + n0(o6[2].W || 0) + '대 중 ' + n0(o6[2].w || 0) + '대, ', s: sc6(o6[0]) + '출품 ' + n0(o6[2].N) + '대 중 ' + n0(o6[2].n) + '대, ', n: sc6(o6[0]) + '출품 ' + n0(o6[2].N) + '대 중 ' + o6[2].sh.toFixed(1) + '%, ' }[mode];
      var c6 = function (a) { var r = a[2], w = r.w != null ? ' · 낙찰 ' + n0(r.w) + '대' : '', t = r.rt != null ? ' · 낙찰률 ' + r.rt.toFixed(1) + '%' : ''; return [nm6(a), a[3] == null ? '-' : mt(a[3], mode), '', mode === 'n' ? '비중 ' + r.sh.toFixed(1) + '%' + w + t : mode === 's' ? n0(r.n) + '대' + t : '출품 ' + n0(r.n) + '대' + (mode === 'w' ? t : w), 'nt']; };
      return qx_kai_out(x, 'sup', qx_kai_b(p6.map(function (a) { return nm6(a) + ML[mode] + mt(a[3], mode); }).join(' · '), '(' + pr6 + P.t + ')') + kp('', p6.concat(s6.length === 1 ? X6.filter(function (a) { return p6.indexOf(a) < 0; }) : []).map(c6), '출품대행 = 당사 매입 차량 · 자사 = 업체 보유 차량 · 유도 = 고객 차량') + tail, qx_kai_src(P));
    }
    // ⑧ 업체 구분(출품전문점 · FC · 출품전문인)의 출품 · 낙찰 · 낙찰률 · 업체 수
    if (seg8 && /낙찰|유찰|출품(?!전문)|대수|몇대|업체(?:수|몇|가몇|는몇)|비교|각각|실적/.test(z)) {
      var S8 = segs.map(function (s) { return [s, sRow(P.k, s)]; }).filter(function (a) { return a[1]; }), ven8 = /업체(?:수|몇|가몇|는몇)/.test(z); if (S8.length !== segs.length) return null;
      var all8 = mode === 'n' && !ven8 && !/출품(?!전문)|대수|몇대/.test(z); if (S8.length === 1 && mode === 'n' && !ven8 && !all8 && !P.own && segs[0] === '출품전문점') return null;   // 출품전문점 출품 대수는 이전부터 맞게 답함
      if (ven8 && !S8.every(function (a) { return a[1].v; })) return null;
      var v8 = function (a) { return ven8 ? a[1].v : mv(a[1], mode); }; if (S8.some(function (a) { return v8(a) == null; })) return null;
      var l8 = ven8 ? ' 업체 ' : ML[mode], t8 = function (a) { return ven8 ? v8(a) : mt(v8(a), mode); }, d8 = S8.length === 2 && !ven8 ? '차이 ' + Math.abs(+v8(S8[0]).toFixed(1) - +v8(S8[1]).toFixed(1)).toFixed(MU[mode] === '%' ? 1 : 0) + (MU[mode] === '%' ? '%p' : '대') + ', ' : '';
      var h8 = all8 ? qx_kai_b(S8.map(function (a) { return a[0] + ' 출품 ' + n0(a[1].n) + '대 · 낙찰률 ' + (a[1].rt == null ? '-' : a[1].rt.toFixed(1) + '%'); }).join(' / '), '(' + P.t + ')') : qx_kai_b(S8.map(function (a) { return a[0] + l8 + t8(a); }).join(' · '), '(' + d8 + P.t + ')');
      return qx_kai_out(x, 'sup', h8 + table(['구분', '출품(대)', '낙찰(대)', '낙찰률', '출품대행 비중', '낙찰 1대당 매출이익 추정값'], S8.map(function (a) { var r = a[1]; return [a[0], r.n, r.w == null ? '-' : r.w, r.rt == null ? '-' : r.rt.toFixed(1) + '%', r.sh == null ? '-' : r.sh.toFixed(1) + '%', r.e == null ? '-' : f1(r.e) + '만원']; })) + tail, qx_kai_src(P));
    }
    return null;
  }

  /* 업체 이름이 들어간 질문은 업체 실적(ansVen)이 q1226보다 먼저 답하므로, KAI 조건 · 출품대행 비중을 물은 때만 여기서 먼저 답함 */
  var qx_kai_ven0 = ansVen;
  ansVen = function (q) {
    if (KB) { try { var s = String(q || '').trim(), z = s.replace(/\s+/g, ''), h = qx_kai_co(s, z) || qx_kai_vendor(s, z) || (/(?:출품대행|매입대행|유도|자사).{0,6}(?:높은|많은|낮은|적은)업체|업체별(?:출품대행|유도|자사)|(?:출품대행|유도|자사)비중업체/.test(z) ? qx_kai_sup(s, z) : null); if (h) return h; } catch (e) {} }
    return qx_kai_ven0(q);
  };
  function qx_kai(x) {
    if (!KB) return null; var s = String(x || '').trim(), z = s.replace(/\s+/g, ''); if (z.length < 2 || z.length > 90) return null;
    var fs = [qx_kai_mem, qx_kai_co, qx_kai_coNone, qx_kai_live, qx_kai_vendor, qx_kai_sup], i, h;
    for (i = 0; i < fs.length; i++) { h = null; try { h = fs[i](s, z); } catch (e) { h = null; } if (h) return h; }
    return null;
  }
  /* 2026-12-26 13:41 점검: market */
  /* ===== 시장 · 수출 · 회원사 · 추이 묶음(2026-12-26) =====
     환경모니터(규제 · 일정 · 한국 수출액) · 국내 경매장 시장(연도 · 주간) · 회원사 분석(회원사별 · 국가 월별 · 차종별) · 추이(출품 규모 · 신규 비중).
     숫자는 모두 kb.json의 표(kb_add.py)나 화면 글자에서 읽고, 못 읽으면 null */
  function qx_market_T(n) {
    var T = KB && KB.tables[n] || null; if (!T || n !== '국가별 월별 낙찰' && n !== '회원사별 낙찰') return T;
    var Mo = KB.tables['국가별 월별 낙찰']; if (!Mo || !((Mo.rn || []).length > 12 || String(Mo.last || '').slice(0, 4) !== String(Mo.year) || String(Mo.year) !== lastDate().slice(0, 4))) return T;
    return n === '국가별 월별 낙찰' && (T.ym || []).length === (T.rn || []).length ? qx_market_yv(T) : null;   // 2026-12-27: 월 칸이 두 해에 걸치면 국가별은 물은 해의 달만 잘라 쓰고, 회원사별은 누적 · 최근 회차 답으로 내려감
  }
  /* 새해 회차가 들어온 뒤의 국가별 월별 표: 물은 해(없으면 물은 달이 있는 가장 늦은 해, 달을 안 물으면 석 달 이상 쌓인 해)의 달만 담은 표 */
  function qx_market_yv(T) {
    var x = String(ST.xq || ''), Y = T.ym.map(function (z) { return z.slice(0, 4); }).filter(function (v, i, a) { return a.indexOf(v) === i; }), cn = function (y) { return T.ym.filter(function (z) { return z.slice(0, 4) === y; }).length; }, ly = Y[Y.length - 1], py = Y[Y.length - 2] || ly;
    var e = (x.match(/(20\d\d)\s*년/) || [])[1], ms = monthsIn(x), y = Y.indexOf(e) >= 0 ? e : ms.length ? (Math.max.apply(null, ms) > cn(ly) ? py : ly) : /이번\s*달|이달|당월/.test(x) || cn(ly) >= 3 ? ly : py;
    T.V = T.V || {}; if (T.V[y]) return T.V[y]; var ix = []; T.ym.forEach(function (z, i) { if (z.slice(0, 4) === y) ix.push(i); }); var sb = function (a) { return ix.map(function (i) { return a[i]; }); }, su = function (a) { return a.reduce(function (s, v) { return s + (+v || 0); }, 0); }, k = T.ym.length, V = {}; Object.keys(T).forEach(function (q) { if (q !== 'V') V[q] = T[q]; });
    V.year = +y; V.ym = sb(T.ym); V.rn = sb(T.rn); V.cols = T.cols.slice(0, 5).concat(V.ym.map(function (z) { return (+z.slice(5)) + '월(대)'; }), T.cols.slice(5 + k));
    V.rows = T.rows.map(function (r) { var m = sb(r.slice(5, 5 + k)); return [r[0], r[1], su(m), r[3], r[4]].concat(m, r.slice(5 + k)); }); var tm = sb(T.tot.slice(2, 2 + k)); V.tot = [su(tm), T.tot[1]].concat(tm);
    var ld = rounds().filter(function (r) { return r[0].slice(0, 4) === y && r[0] <= T.last; }).pop(); V.last = ld ? ld[0] : T.last; return (T.V[y] = V);
  }
  function qx_market_sq(s) { return String(s || '').replace(/\s+/g, ''); }
  function qx_market_nt(t) { return '<p class="cbm">' + t + '</p>'; }   // 답 앞의 안내 한 줄(대화형 글 cbtalk로 표시하면 AI 일반 답변으로 넘어가므로 따로 둠)
  function qx_market_rd(v) { return Math.floor(v + 0.5); }   // 회차당 평균 표시값(반올림)
  function qx_market_num(v) { return parseFloat(String(v).replace(/,/g, '')); }
  function qx_market_md(d) { return (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)); }
  /* 질문 속 가장 최근 회차 날짜(12/23 · 12월 23일 · 최근 · 지난 경매)인지, 다른 날짜면 'x' */
  function qx_market_last(x) {
    var L = lastDate(), m = x.match(/(1[0-2]|[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|0?[1-9])\s*일?/);
    if (m) return +m[1] === +L.slice(5, 7) && +m[2] === +L.slice(8, 10) ? 'y' : 'x';
    return /(?:최근|마지막|이번|저번|지난번?)\s*(?:경매|회차)/.test(x) && !/회차\s*당|\d\s*개\s*회차/.test(x) ? 'y' : '';
  }
  /* ---------- 나라 이름(앞뒤 글자까지 확인, 볼리비아 안의 리비아 · 오만원의 오만을 거름) ---------- */
  var qx_market_CA = [['러시아', /러시아|러샤|russia/i], ['두바이', /두바이|uae|아랍\s*에미리트|에미리트|아부다비/i], ['키르기스스탄', /키르기[스즈]|키르키[스즈]/], ['우즈베키스탄', /우즈벡|우즈베크|우즈베키스탄/], ['카자흐스탄', /카자흐|카작/], ['타지키스탄', /타지키스탄|타지크/], ['사우디', /사우디/], ['튀르키예', /튀르키예|터키/], ['볼리비아', /볼리비아/], ['벨라루스', /벨라루스/]];
  function qx_market_ctry(x) {
    var out = [], add = function (n) { if (out.indexOf(n) < 0) out.push(n); }, s = String(x || '');
    qx_market_CA.forEach(function (a) { if (a[1].test(s)) { add(a[0]); s = s.replace(a[0] === '볼리비아' ? /볼리비아/g : /(?!)/, ' '); } });
    s = s.replace(/볼리비아/g, ' ');
    var N = {}, T1 = qx_market_T('국가별 월별 낙찰'), T2 = qx_market_T('수출 국가별 회원사 · 낙찰'), T3 = qx_market_T('수출 규제 항목');
    [T1, T2, T3].forEach(function (T) { if (T) T.rows.forEach(function (r) { var n = String(r[0]).replace(/\(.*\)/, '').trim(); if (!/미확정|기타|한국|합계/.test(r[0]) && n.length >= 2) N[n] = 1; }); });
    Object.keys(N).forEach(function (n) {
      var e = n.split('').join('\\s*'), ok = n.length >= 3 ? new RegExp(e).test(s) : new RegExp('(?:^|[^가-힣])' + n + '(?=$|[^가-힣]|은|는|이|가|에|의|도|로|으로|랑|과|와|쪽|규제|수입|수출|낙찰|회원|평균|\\d)').test(s) && !(n === '오만' && /오만\s*원/.test(s)) && !(n === '이란' && /이란\s*(?:게|건|것|거|뭐|무엇|말|무슨)/.test(s));
      if (ok) add(n);
    });
    return out;
  }
  function qx_market_crow(n) { var T = qx_market_T('국가별 월별 낙찰'); return T ? T.rows.filter(function (r) { return String(r[0]).replace(/\(.*\)/, '').trim() === n; })[0] || null : null; }

  /* ---------- ① 회원사가 산 대수(회원사 분석 회원사별 낙찰) ---------- */
  var qx_market_PUR = /샀|사\s*갔|구매|구입|낙찰\s*(?:을\s*)?받|가져\s*[갔간]|사\s*들[인였]|(?:^|[^가-힣]|대|서|많이)\s*사\s*(?:간|가)(?![장입치])/;
  function qx_market_key(n) { return String(n).replace(/\([^)]*\)|\([^)]*$/g, '').replace(/주식회사|유한회사|㈜/g, '').replace(/^\s*주\s*\)/, '').replace(/[\s·_.,\/]/g, '').toLowerCase(); }
  function qx_market_find(x) {   // 이름이 맞는 회원사 줄(가장 긴 이름만). 앞 글자가 한글이면 다른 이름의 일부로 보고 뺌
    var T = qx_market_T('회원사별 낙찰'); if (!T) return null;
    var q = String(x).toLowerCase().replace(/주식회사|유한회사|\(주\)|㈜/g, ' ').replace(/([가-힣a-z0-9])\([^)]{1,30}\)/g, '$1'), sq = q.replace(/[\s·_.,\/]/g, ''), best = 0, hit = [], got = '';
    T.K = T.K || T.rows.map(function (r) { var k = qx_market_key(r[0]), a = /[a-z]{4,}/.test(k) ? k.replace(/[a-z0-9&]+/g, '') : ''; return a.length >= 3 && a !== k ? [k, a] : [k]; });   // '오토창원/AUTO CHANGWON'은 한글 이름으로도 찾음
    T.K.forEach(function (ks, i) { ks.some(function (k) {
      if (k.length < 2 || k.length < best || sq.indexOf(k) < 0 || /^(?:옥션|차차|수출|내수|경매|회원|회원사|오토|모터스|상사|자동차|중고차)$/.test(k) || /^(?:킹카|정상|로고|삼일|신카|즐거운|더새로운|원스타|안심카)$/.test(k) && !/주식회사|\(주\)|㈜/.test(x)) return false;
      var re = new RegExp('(^|[\\s\\S])' + k.split('').map(function (c) { return c.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&'); }).join('[\\s·_.,\\/]*') + '([\\s\\S]|$)', 'i'), m = q.match(re); if (!m) return false;
      var pre = q.slice(0, m.index + (m[1] || '').length), pc = m[1] || '';
      if (k.length <= 3 && /\s/.test(m[0].slice((m[1] || '').length, m[0].length - (m[2] || '').length)) && !/^\s*(?:낙찰|실적|누적|최근|몇|올해)/.test(q.slice(m.index + m[0].length - (m[2] || '').length))) return false;
      if (/[가-힣a-z0-9]/i.test(pc) && !(k.length >= 4 && /(?:[가-힣]데|길에|짧게|전에|끝나고|끝나고바로|먹고|퇴근하고|출근하고|깨서|와서|나서|이라서|급하게|다시|빨리|잠깐|일단|혹시|참고로|정확히|볼게|한번더|하나만|아침에|저녁에|새벽에|오전에|오후에|하다가|면서|중에|때|bot|카봇|봇아|부탁인데|용으로|^바로|^음|^아|^어|^저기)$/i.test(pre.replace(/\s/g, ''))) && !/(?:올해|작년|최근|회원사|내수|수출|\d\s*월|\d\s*일|개월|그럼|근데|에서|누적|업체|분기|반기)$/.test(pre)) return false;
      if (/[a-z0-9]$/i.test(k) && /[a-z0-9]/i.test(m[2] || '')) return false;
      if (k.length === 2 && !/^(?:$|[\s은는이가의]|올해|누적|최근|몇|\d)/.test(q.slice(m.index + m[0].length - (m[2] || '').length))) return false;
      if (k.length > best) { best = k.length; hit = []; }
      if (hit.indexOf(T.rows[i]) < 0) hit.push(T.rows[i]); got = (q.slice(0, pre.length) + ' ' + q.slice(m.index + m[0].length - (m[2] || '').length)).replace(/\s+/g, ' ').trim();
      return true;
    }); });
    return hit.length ? { k: best, rows: hit, T: T, rest: got } : null;   // rest = 이름을 뺀 나머지 글
  }
  function qx_market_venKey(x) {   // 같은 질문에 맞는 출품 업체 이름의 최대 길이(출품 업체 답과 겹치는지 보기)
    var V = qx_market_T('업체별 출품 · 낙찰'), s = qx_market_sq(x).toLowerCase().replace(/주식회사|유한회사|\(주\)|[·()_]/g, ''), b = 0; if (!V) return 0;
    V.NK = V.NK || (function () { var o = {}; V.rows.forEach(function (r) { o[String(r[2]).replace(/주식회사|유한회사|\(주\)|[\s·()_]/g, '').toLowerCase()] = 1; }); return Object.keys(o); })();
    V.NK.forEach(function (k) { if (k.length > b && k.length >= 2 && s.indexOf(k) >= 0) b = k.length; });
    return b;
  }
  /* 올해 안의 기간(3분기 · 상반기 · 1~3월 · 11월 · 이번 달)을 말한 차례대로. n = 값이 있는 마지막 달 */
  function qx_market_per(x, n) {
    var nowM = +lastDate().slice(5, 7), out = [], m, s = String(x), re = /([1-4])\s*(?:\/\s*4\s*)?분기|상반기|하반기|(1[0-2]|[1-9])\s*월?\s*(?:~|-|부터|에서)\s*(1[0-2]|[1-9])\s*월(?!\s*\d{1,2}\s*일)|(1[0-2]|[1-9])\s*월(?!\s*\d{1,2}\s*일)|이번\s*달|이달|당월|(?:지난|저번|직전)\s*달|전월/g;
    while ((m = re.exec(s))) {
      if (/\d/.test(m[0].charAt(0)) && /[\d\/.]/.test(s.charAt(m.index - 1))) continue;
      var a, b, l;
      if (m[1]) { a = (+m[1] - 1) * 3 + 1; b = a + 2; l = m[1] + '분기'; } else if (/상반기/.test(m[0])) { a = 1; b = 6; l = '상반기'; } else if (/하반기/.test(m[0])) { a = 7; b = 12; l = '하반기'; }
      else if (m[2]) { a = +m[2]; b = +m[3]; l = a + '~' + b + '월'; } else { a = b = m[4] ? +m[4] : /지난|저번|직전|전월/.test(m[0]) ? nowM - 1 : nowM; l = a + '월'; }
      if (a < 1 || a > b || a > n) continue; b = Math.min(b, n);
      if (!out.some(function (z) { return z.a === a && z.b === b; })) out.push({ a: a, b: b, l: l, t: m[0] });
    }
    if (out.length === 1 && out[0].a === nowM - 1 && out[0].b === out[0].a && /(?:전월|(?:지난|저번|직전)\s*달)\s*(?:대비|보다|이랑|랑|과|와|하고)/.test(s) && nowM <= n) out.push({ a: nowM, b: nowM, l: nowM + '월', t: '이번 달' });   // '전월 대비' = 이번 달과 견줌
    return out;
  }
  function qx_market_sm(v, rn, p) { var s = 0, c = 0; for (var i = p.a; i <= p.b; i++) { s += +v[i - 1] || 0; c += +rn[i - 1] || 0; } return { s: s, c: c, v: c ? qx_market_rd(s / c) : 0 }; }   // 기간 합계 · 회차 수 · 회차당 평균
  function qx_market_pl(p, n) { return p.l + (p.b === n && p.b > p.a && !/월$/.test(p.l) && (n < 12 || +lastDate().slice(5, 7) === 12) ? '(' + qx_market_md(lastDate()) + '까지)' : ''); }
  function qx_market_cmp(A, B, la, lb) { var d = B.s - A.s; return lb + ' 낙찰이 ' + la + '보다 ' + (d ? n0(Math.abs(d)) + '대 ' + (d > 0 ? '많음' : '적음') : '같음') + ' · 회차당 평균은 ' + la + ' ' + n0(A.v) + '대(' + A.c + '개 회차), ' + lb + ' ' + n0(B.v) + '대(' + B.c + '개 회차)'; }
  function qx_market_mem(x) {
    x = String(x || ''); var T = qx_market_T('회원사별 낙찰'); if (!T || !x) return null;
    var h = qx_market_find(x), xb = h && h.k >= 5 && /옥션/.test(h.rows[0][0]) && !/코오롱/.test(h.rows[0][0]) ? h.rest : x;   // 2026-12-27: '스토리카옥션(주)'처럼 이름에 옥션이 든 회원사
    if (/재고|공매|kai|카이(?!엔)|라이브|희망가|조건|매칭|매치|match|비활성|연락|모집|후상담|낙찰가|매출|수수료|이익|목표|예상|예측|경매장|옥션|점유율|차종|국가별|권역|가격|비교되|조회/i.test(xb)) return null;
    if (h && carNX()) { var hn = String(h.rows[0][0]).replace(/\([^)]*\)|주식회사|유한회사|㈜|\s|motors?|모터스?$/gi, ''); var xs = x.replace(/\s/g, ''); if (hn.length >= 3 && carNX().rows.some(function (r) { var c = r[0].replace(/\s/g, ''); return c.length > hn.length && c.indexOf(hn) >= 0 && xs.indexOf(c) >= 0; })) return null; }   // '콰트로포르테'(차종)를 회원사 '콰트로'로 읽던 것
    var pur = qx_market_PUR.test(x), S = src('회원사 분석(회원사별 낙찰, ' + T.year + '.01 ~ ' + T.last.replace(/-/g, '.') + ')');
    if (!h) {
      if (/유찰/.test(x)) return null;
      var rk = qx_market_rank(x, T, S); if (rk) return rk;
      var un = pur && /몇|얼마|대수/.test(x) && !qx_market_venKey(x) && x.match(/(?:주식회사|\(주\)|㈜)\s*[가-힣A-Za-z]{2,}|[가-힣A-Za-z]{2,}(?:모터스|상사|무역|트레이딩)(?![가-힣])/);
      return un ? '<p><b>게시된 회원사별 낙찰 목록에 없는 이름입니다: ' + esc(un[0]) + '</b></p><p>수출 회원사는 회원사 분석 화면의 상위 목록에 나오는 회원사만 답할 수 있습니다. 이름을 줄이지 말고 다시 물어봐 주세요.</p>' + S : null;
    }
    var rt = /낙찰\s*[률율]|성사율/.test(x), out = (/출품|유찰/.test(x) || rt) && !pur, trd = /월\s*별|매월|달마다|추이|추세|흐름/.test(x), cp = /비교|대비|보다|차이|늘었|줄었|늘어|줄어/.test(x);
    var R = h.rows.slice(), yr = +T.year, MN = +T.last.slice(5, 7), PQ = qx_market_per(x, MN), l1 = qx_market_last(x);
    var vk = qx_market_venKey(x), both = vk === h.k, nat = /(?:어느|어떤|무슨|어디)\s*(?:나라|국가)\s*(?:의\s*)?(?:회원|업체|상사|거래처|회사|쪽|야|예요|이야|인가|$|[?？])|국적/.test(x), full = /주식회사|\(주\)|㈜/.test(x) && h.k === 2 && h.rows.length === 1, lk = nat || /낙찰|몇|대수|누적|실적|얼마|어때|어땠/.test(x) || cp || trd, per = PQ.length || /누적|올해|3\s*개월|석\s*달/.test(x) && !/\d\s*[\/월]\s*\d/.test(x);
    if (vk > h.k || !(pur || lk || out) || out && vk >= h.k) return null;
    if (!pur && h.k === 2 && !full) return null;
    if (!pur && both && !per && !nat) return null;   // 출품 업체이기도 한 이름의 회차 낙찰은 업체별 답으로
    var py = /작년|재작년|전년|지난해|20(?:1\d|2[0-5])\s*년|(?:^|[^\d])2[0-5]\s*년/.test(x) && !/올해/.test(x);
    if (/내수/.test(x) && R.some(function (r) { return r[1] === '내수'; })) R = R.filter(function (r) { return r[1] === '내수'; });
    if (/수출/.test(x) && R.some(function (r) { return r[1] === '수출'; })) R = R.filter(function (r) { return r[1] === '수출'; });
    R.sort(function (a, b) { return b[4] - a[4]; });
    var r = R[0], mt = T.meta[r[1]], MM = r[7].split('/').map(Number), rn = (qx_market_T('국가별 월별 낙찰') || {}).rn || [], pp = /회차\s*당/.test(x), m3 = /3\s*개월|석\s*달|세\s*달/.test(x);
    var cA = [yr + '년 누적 낙찰', n0(r[4]) + '대', r[1] + ' ' + r[8] + '위', r[1] + ' 낙찰의 ' + p1(r[4] / mt[1] * 100), 'nt'], cB = ['최근 3개월 낙찰', n0(r[5]) + '대', '', qx_market_md(T.m3[0]) + ' ~ ' + qx_market_md(T.m3[1]) + ' · ' + T.m3[2] + '개 회차', 'nt'], cC = ['최근 회차(' + qx_market_md(T.last) + ') 낙찰', n0(r[6]) + '대', '', '', 'nt'], C, xc = '', tb = '';
    var pc = function (p) { var z = qx_market_sm(MM, rn, p); return [qx_market_pl(p, MN) + ' 낙찰', n0(z.s) + '대', '', (z.c ? '회차당 평균 ' + n0(z.v) + '대' : '') + (p.b > p.a && p.b - p.a < 6 ? ' · ' + MM.slice(p.a - 1, p.b).map(function (v, i) { return (p.a + i) + '월 ' + n0(v); }).join(' · ') + '대' : ''), 'nt']; };
    if (PQ.length >= 2) { C = PQ.slice(0, 6).map(pc); if (PQ.length < 4) C.push(cA); if (PQ.length === 2) { var o2 = PQ.slice().sort(function (a, b) { return a.a - b.a; }); xc = qx_market_cmp(qx_market_sm(MM, rn, o2[0]), qx_market_sm(MM, rn, o2[1]), qx_market_pl(o2[0], MN), qx_market_pl(o2[1], MN)); } }
    else if (PQ.length === 1) { var q1 = PQ[0], k1 = pc(q1); if (q1.a === q1.b && q1.a > 1) k1[3] = (pp && rn[q1.a - 1] ? k1[3] + ' · ' : '') + (q1.a - 1) + '월 ' + n0(MM[q1.a - 2]) + '대' + (pp && rn[q1.a - 2] ? '(회차당 ' + n0(qx_market_rd(MM[q1.a - 2] / rn[q1.a - 2])) + '대)' : ''); C = [k1, cA, cB]; }
    else if (/월\s*평균|한\s*달\s*(?:평균|에)|매달/.test(x) && !trd) C = [['월 평균 낙찰', n0(qx_market_rd(r[4] / MN)) + '대', '', yr + '년 누적 ' + n0(r[4]) + '대 ÷ ' + MN + '개월', 'nt'], cB, cA];
    else C = l1 === 'y' ? [cC, cA, cB] : m3 ? [cB, cA, cC] : [cA, cB, cC];
    if (trd && PQ.length < 2) tb = table0(['월', '낙찰(대)', '회차당 평균 낙찰(대)'], MM.slice(0, MN).map(function (v, i) { return [(i + 1) + '월', v, rn[i] ? qx_market_rd(v / rn[i]) : 0]; }));
    ST.ctx = { q: x }; ST.qxm = { c: ST.ctx, k: 'mem', x: x };
    var head = r[1] + ' 회원사 ' + r[0] + (r[1] === '수출' && r[3] ? '(' + r[3].split(' · ')[0] + ')' : ''), cap = '규모 그룹 ' + r[2] + (/^[A-D]$/.test(r[2]) ? ' 그룹' : '');
    var o3 = R.slice(1).filter(function (z) { return z[4] >= 1 && qx_market_key(z[0]) === qx_market_key(r[0]); }).map(function (z) { return '같은 이름의 ' + z[1] + ' 회원사 기록 누적 ' + n0(z[4]) + '대(최근 3개월 ' + n0(z[5]) + '대)는 따로 셈'; });
    var note = (nat ? qx_market_nt(r[1] === '수출' ? (r[3] && !/기타|미확정|미확인/.test(r[3]) ? '<b>' + esc(r[3].split(' · ')[0]) + ' 회원사입니다.</b>' : '회원 명단에 국가가 확인되지 않은 수출 회원사입니다.') : '내수 회원사라 국가 구분이 없습니다.') : '') + (py ? qx_market_nt('회원사별 낙찰은 ' + yr + '년 자료만 게시돼 있어 올해 값으로 답합니다.') : '') + (l1 === 'x' ? qx_market_nt('회원사별 낙찰은 회차마다 나눠 게시하지 않아(최근 회차 ' + qx_market_md(T.last) + '만 있음) 누적 값으로 답합니다.') : '') + (out ? qx_market_nt(esc(r[0]) + ': ' + (rt ? '낙찰받는 회원사라 출품 대비 낙찰률 값이 없습니다. 낙찰받은 대수로 답합니다.' : '최근 8개 회차 출품 업체 목록에 없는 이름이라, 회원사로서 낙찰받은 대수로 답합니다.')) : '');
    if (/왜|이유|원인/.test(x)) note += qx_market_nt('회원사별 낙찰이 늘거나 줄어든 원인은 게시돼 있지 않아 낙찰 대수로 답합니다.');
    var html = note + kp(head, C, [xc, cap].concat(o3).filter(Boolean).join(' · ')) + tb + S;
    if (!pur && both) { var vv = null, cx = ST.ctx; try { vv = qx_market_ven0(x); } catch (e) {} if (vv) html += '<p class="cbm">같은 이름의 출품 업체 실적은 아래와 같습니다.</p>' + vv; ST.ctx = cx; }
    return html;
  }
  function qx_market_rank(x, T, S) {   // 가장 많이 산 회원사 · N위 회원사 · 회원사 순위
    if (!/회원사|바이어|딜러|수출\s*업체/.test(x) || /나라|국가|출품|차량|개소|몇(?!\s*대)|비중|비율|그룹|팀|평균|규제|당\s|회원사당|끊긴|이탈|신규|탈퇴|헤이\s*딜러|늘|줄|증가|감소|많이\s*는\s|작년|전년|20(?:1\d|2[0-5])\s*년/.test(x)) return null;
    var nth = +((x.match(/(?:^|[^\d])(\d{1,2})\s*(?:위|등|번째)(?!\s*(?:까지|부터|이내|안|권|~|-))/) || [])[1] || 0); if (/까지|~/.test(x) || nth > 99) nth = 0;
    if (!(/순위|랭킹|top|상위/i.test(x) || nth || HI.test(x) && (qx_market_PUR.test(x) || /산\s|산\s*(?:곳|데|회원|바이어|업체|딜러)|낙찰/.test(x)))) return null;
    if (/순위|상위|랭킹/.test(x) && !/산\s|산(?:회원|곳)|구매|낙찰|내수|수출|바이어|딜러/.test(x)) return null;
    var C = qx_market_ctry(x), g = /내수|국내/.test(x) ? '내수' : /수출|바이어/.test(x) || C.length ? '수출' : '', one = nth || !/순위|상위|랭킹|top|\d+\s*개(?!월)|\d\s*위/i.test(x), nn = Math.min(10, +((x.match(/top\s*(\d+)|(\d+)\s*위\s*까지|상위\s*(\d+)/i) || []).slice(1).filter(Boolean)[0] || 0) || (nth ? Math.max(nth, 3) : one ? 5 : 10));
    if (nth === 1) nth = 0; var K = nth || 1, st = function (o) { ST.ctx = { q: x }; o.c = ST.ctx; o.k = 'rank'; o.x = x; o.g = g; ST.qxm = o; }, none = function (t) { st({}); return '<p><b>' + esc(t) + ' ' + K + '위 회원사는 게시돼 있지 않습니다.</b></p><p>상위 낙찰 회원사만 게시돼 있습니다.</p>' + S; };
    if (C.length) {
      var G = qx_market_T('국가별 월별 낙찰'), row = C.length === 1 && qx_market_crow(C[0]), tp = row && G.cols.indexOf('상위 낙찰 회원사') >= 0 ? row[G.cols.indexOf('상위 낙찰 회원사')] : ''; if (!tp) return null;
      var L = tp.split(' | ').map(function (z) { var m = z.match(/^(.*) (\d+)$/); return m ? [m[1], +m[2], +m[2] / row[2] * 100] : null; }).filter(Boolean); if (!L.length) return null; if (!L[K - 1]) return none(C[0]);
      st({ C: C[0] }); return '<p><b>' + esc(C[0]) + (nth ? ' 낙찰 ' + K + '위 회원사는 ' : '에서 가장 많이 산 회원사는 ') + esc(L[K - 1][0]) + '(' + n0(L[K - 1][1]) + '대)입니다.</b></p><p>' + esc(C[0]) + ' 수출 낙찰 ' + n0(row[2]) + '대 중 ' + p1(L[K - 1][2]) + ', ' + T.year + '년 ' + qx_market_md(T.last) + '까지 누적입니다.</p>' + table(['회원사', '누적 낙찰(대)', '국가 내 비중(%)'], L.slice(0, nn), [0, 0, 'p']) + S;
    }
    // 기간을 말하면 그 기간 대수로 순위를 냄
    var MN = +T.last.slice(5, 7), PQ = qx_market_per(x, MN), l1 = /이번\s*주/.test(x) ? 'y' : qx_market_last(x), pv = null, pn = ''; if (l1 === 'x' || PQ.length > 1) return null;
    if (l1 === 'y') { pv = function (r) { return r[6]; }; pn = '최근 회차(' + qx_market_md(T.last) + ')'; } else if (/3\s*개월|석\s*달/.test(x)) { pv = function (r) { return r[5]; }; pn = '최근 3개월(' + qx_market_md(T.m3[0]) + ' ~ ' + qx_market_md(T.m3[1]) + ')'; } else if (PQ.length) { pv = function (r) { var z = r[7].split('/'), s = 0; for (var i = PQ[0].a; i <= PQ[0].b; i++) s += +z[i - 1] || 0; return s; }; pn = T.year + '년 ' + qx_market_pl(PQ[0], MN); }
    if (pv) {
      var PR = T.rows.filter(function (r) { return (!g || r[1] === g) && pv(r) > 0; }).sort(function (a, b) { return pv(b) - pv(a) || b[4] - a[4]; }), w1 = PR[K - 1]; if (!w1) return null; st({ pn: pn });
      return '<p><b>' + pn + (nth ? ' ' + (g ? g + ' ' : '') + '회원사 낙찰 ' + K + '위는 ' : '에 가장 많이 산 ' + (g ? g + ' ' : '') + '회원사는 ') + esc(w1[0]) + '(' + (g ? '' : w1[1] + ', ') + n0(pv(w1)) + '대)입니다.</b></p>' + table(['회원사', '구분', '낙찰(대)', '올해 누적(대)'], PR.slice(0, nn).map(function (r) { return [r[0], r[1], pv(r), r[4]]; })) + S;
    }
    var R = T.rows.filter(function (r) { return !g || r[1] === g; }).slice().sort(function (a, b) { return b[4] - a[4]; }), w = g ? R.filter(function (r) { return r[8] === K; })[0] : R[K - 1]; if (!w) return none((g || '전체') + ' 회원사');
    // 수출은 화면에 나온 상위 목록 회원사만 있으므로 순위가 이어지는 데까지만 보여 줌
    var Z = [], cnt = {}; for (var i = 0; i < R.length && Z.length < 10; i++) { var r = R[i]; cnt[r[1]] = (cnt[r[1]] || 0) + 1; if (r[8] > cnt[r[1]] + 1 && r[1] === '수출') break; Z.push(g ? [r[8] + '위 ' + r[0], r[4], r[5], r[6]] : [r[0], r[1], r[4], r[5], r[6]]); }
    if (nth > 10) { Z = [g ? [w[8] + '위 ' + w[0], w[4], w[5], w[6]] : [w[0], w[1], w[4], w[5], w[6]]]; nn = 1; }
    st({});
    return '<p><b>' + (nth ? (g ? g + ' ' : '전체 ') + '회원사 낙찰 ' + K + '위는 ' : (g || '전체') + ' 회원사 중 가장 많이 산 회원사는 ') + esc(w[0]) + '(' + (g ? '' : w[1] + ', ') + '누적 ' + n0(w[4]) + '대)입니다.</b></p><p>' + T.year + '년 ' + qx_market_md(T.last) + '까지 누적 기준이며, 최근 3개월은 ' + n0(w[5]) + '대입니다.' + (g ? ' ' + g + ' 회원사 중 낙찰이 있는 ' + n0(T.meta[g][0]) + '개소의 낙찰은 모두 ' + n0(T.meta[g][1]) + '대입니다.' : '') + '</p>' + table(g ? ['회원사', '누적 낙찰(대)', '최근 3개월(대)', '최근 회차(대)'] : ['회원사', '구분', '누적 낙찰(대)', '최근 3개월(대)', '최근 회차(대)'], Z.slice(0, nn)) + S;
  }

  /* ---------- ② 국내 경매장 시장: 연도 · 주간(N월 N일 주) ---------- */
  function qx_market_house(x) {
    var s = x.replace(/코오롱\s*인증\S*|sk\s*(?:엔카|v1)\S*/gi, ' '), H = MKN.filter(function (m) { return m[0].test(s); }).map(function (m) { return m[1]; });
    if (H.indexOf('KG모빌리티') < 0 && /(^|[^a-z])kg(?![a-z])/i.test(s)) H.push('KG모빌리티');
    if (H.indexOf('SK렌터카오토옥션') < 0 && /(^|[^a-z])sk(?![a-z])/i.test(s)) H.push('SK렌터카오토옥션');
    return H;
  }
  function qx_market_wy(t) { var d = new Date(t); return t - Date.parse(lastDate() + 'T00:00:00Z') > 45 * 864e5 ? Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()) : t; }   // 1월에 '12/28 주'는 지난해 12월
  function qx_market_wkq(x) {   // 질문 속 주: '12/14 주' · '12월 14일 주' = 그날이 든 주, '12월 3주(차)' = 그 달 셋째 수요일(경매일)이 든 주. 월 표기는 '일'이 있을 때만 날짜로 읽음
    var y = +lastDate().slice(0, 4), m, no = '(?!보|간\\s*보고|식|문|요|말|차|년|행|유|로|최)';
    if ((m = x.match(new RegExp('(?:^|[^\\d.\\/])(1[0-2]|[1-9])\\s*(?:\\/\\s*(3[01]|[12]\\d|0?[1-9])\\s*일?|월\\s*(3[01]|[12]\\d|0?[1-9])\\s*일)\\s*(?:자\\s*)?주' + no)))) return { t: qx_market_wy(Date.UTC(y, +m[1] - 1, +(m[2] || m[3]))), s: (+m[1]) + '/' + (+(m[2] || m[3])) + ' 주', o: 0 };
    if ((m = x.match(new RegExp('(1[0-2]|[1-9])\\s*월\\s*(첫|둘|두|셋|세|넷|네|다섯|[1-5])\\s*(?:번\\s*째|째)?\\s*주(차)?' + no)))) {
      var k = { '첫': 1, '둘': 2, '두': 2, '셋': 3, '세': 3, '넷': 4, '네': 4, '다섯': 5 }[m[2]] || +m[2], y1 = new Date(qx_market_wy(Date.UTC(y, +m[1] - 1, 1))).getUTCFullYear(), f = new Date(Date.UTC(y1, +m[1] - 1, 1)), d = 1 + (3 - f.getUTCDay() + 7) % 7 + 7 * (k - 1), t = Date.UTC(y1, +m[1] - 1, d);
      return new Date(t).getUTCMonth() === +m[1] - 1 ? { t: t, s: (+m[1]) + '월 ' + k + '주' + (m[3] || ''), o: 1, cha: !!m[3], d: (+m[1]) + '/' + d } : null;
    }
    return null;
  }
  function qx_market_yr(x) {   // '2023 점유율' · '2023~2025년'처럼 '년'을 뺀 연도도 읽게 함
    return String(x).replace(/(20[12]\d)\s*년?\s*(?:~|-|부터)\s*(20[12]\d)(?:\s*년)?(?:\s*까지)?/g, function (z, a, b) { var o = []; for (var i = +a; i <= +b && o.length < 6; i++) o.push(i + '년'); return o.length ? o.join(' ') : z; }).replace(/(^|[^\d.\/])(20[12]\d)(?!\s*년|\s*대|\d|\s*[.\/\-]\s*\d)/g, '$1$2년 ');
  }
  function qx_market_mk(x0) {
    var x = qx_market_yr(x0), bare = x !== x0, z0 = qx_market_wkq(x);
    if (!z0 && !/낙찰\s*[률율]|점유\s*율|출품|낙찰|실적|추이|규모|순위/.test(x) || /직영점|유찰\s*재고|공매|수출|팀|업체|희망가|매출|이익|kai|라이브|예상|목표|\d\s*주\s*평균|주간\s*보고|주보|회원|요일|차종/i.test(x)) return null;
    var H = qx_market_house(x), all = !!z0 && /경매장/.test(x) && !H.length && /1\s*[등위]|일\s*등|제일|가장|순위/.test(x) || /경매장\s*별|경매장\s*(?:전체|모두|순위|들)|각\s*경매장|회원사\s*별/.test(x), D = mkData(), ix = function (rows, h) { return rows.filter(function (r) { return r[0].indexOf(h) === 0; })[0]; };
    var wm0 = !H.length && !all && /시장|협회/.test(x); if (wm0) H = ['시장']; if (!H.length && !all) return null;
    var ow = H.length === 1 && H[0] === '코오롱오토옥션', mq = /점유/.test(x) ? 1 : /낙찰\s*[률율]/.test(x) ? 2 : /낙찰/.test(x) && !/출품/.test(x) ? 3 : /출품/.test(x) ? 0 : 2, asof = (D.L.join(' ').match(/주간 속보 (20\d\d년 \d+월 \d+일 주까지)/) || [])[1] || '', nmo = function (h) { return h === '시장' ? '국내 경매장 시장 합계' : h; };
    /* 주간 속보 */
    var W = D.wkh || [], A = D.wk['출품대수'], B = D.wk['낙찰대수'], P = D.wk['낙찰률'], wk = -1, wS = src('국내 경매장 시장 주간 속보(한국자동차경매협회, ' + (asof || W[0]) + ' · 주 = 월요일 시작)');
    if (z0 && W.length && A && B && P && !/작년|재작년|전년/.test(x) && !(x.match(/20\d\d(?=\s*년)/g) || []).some(function (v) { return +v !== new Date(z0.t).getUTCFullYear(); })) {
      if (ow && z0.cha && !/점유|시장|경매장/.test(x)) return null;   // '12월 3주차 우리 낙찰률'은 주간보고 주차 답으로
      var y = +lastDate().slice(0, 4), t = z0.t, mon = t - (new Date(t).getUTCDay() + 6) % 7 * 864e5;
      W.forEach(function (h, i) { var m = h.match(/(\d+)\/(\d+)/); if (!m || wk >= 0) return; var a = qx_market_wy(Date.UTC(y, +m[1] - 1, +m[2])); a -= (new Date(a).getUTCDay() + 6) % 7 * 864e5; if (t >= a && t < a + 7 * 864e5) wk = i; });
      var rd = rounds().filter(function (r) { var a = Date.parse(r[0] + 'T00:00:00Z'); return a >= mon && a < mon + 7 * 864e5; })[0] || null, rt = rd ? qx_market_md(rd[0]) + ' 경매 공식 값(낙찰취소 반영)은 출품 ' + n0(rd[3]) + '대 · 낙찰 ' + n0(rd[4]) + '대 · 낙찰률 ' + p1(rd[5]) : '';
      if (wk < 0) {
        ST.ctx = { q: x0 }; if (ow && rd && !/점유|시장|경매장/.test(x)) return ansRound(rd, parse(qx_market_md(rd[0]) + ' 회차'));   // 협회 속보에 없는 주도 당사 회차 실적은 있음
        return '<p><b>국내 경매장 주간 속보에 ' + z0.s + (z0.o ? '(경매 ' + z0.d + ')' : '') + ' 값은 없습니다.</b></p><p>' + W[W.length - 1] + '부터 ' + W[0] + '까지 ' + W.length + '주만 게시돼 있습니다.' + (ow && rt ? ' 코오롱오토옥션 ' + rt + '입니다.' : '') + '</p>' + wS;
      }
      var tot = ix(A, '시장'), g = function (h, i) { var a = ix(A, h), b = ix(B, h), p = ix(P, h); return a && b && p && a[i + 1] != null ? { n: qx_market_num(a[i + 1]), w: qx_market_num(b[i + 1]), p: qx_market_num(p[i + 1]), s: tot ? qx_market_num(a[i + 1]) / qx_market_num(tot[i + 1]) * 100 : null } : null; }, wl = W[wk] + (z0.o ? '(' + z0.s + ', 수요일 ' + z0.d + ')' : '');
      ST.ctx = { q: x0 };
      if (all || H.length > 1) { var hs = all ? A.map(function (r) { return r[0]; }) : H, R = hs.map(function (h) { var v = g(h, wk); return v ? [h, v.n, v.w, v.p, v.s] : null; }).filter(Boolean), M = R.filter(function (r) { return /^시장/.test(r[0]); }), Q = R.filter(function (r) { return !/^시장/.test(r[0]); }), k = [1, 4, 3, 2][mq]; Q.sort(function (a, b) { return b[k] - a[k]; }); if (!Q.length) return null;
        return '<p><b>' + wl + ' ' + ['출품', '점유율', '낙찰률', '낙찰'][mq] + ' 1위는 ' + esc(Q[0][0]) + '(' + (mq === 1 || mq === 2 ? p1(Q[0][k]) : n0(Q[0][k]) + '대') + ')입니다.</b></p>' + table(['경매장', '출품(대)', '낙찰(대)', '낙찰률(%)', '점유율(%)'], Q.concat(M).slice(0, 11), [0, 0, 0, 'p', 'p']) + wS; }
      var v = g(H[0], wk), pv = wk + 1 < W.length ? g(H[0], wk + 1) : null, mk = g('시장', wk); if (!v) return null;
      var pt = pv ? '전주 ' : '', K = [['출품', n0(v.n) + '대', pv ? diffTxt(v.n, pv.n, '대') : '', pv ? pt + n0(pv.n) + '대' : ''], ['출품 점유율', p1(v.s), pv ? dP(v.s, pv.s) : '', pv ? pt + p1(pv.s) : ''], ['낙찰률', p1(v.p), pv ? dP(v.p, pv.p) : '', pv ? pt + p1(pv.p) : ''], ['낙찰', n0(v.w) + '대', pv ? diffTxt(v.w, pv.w, '대') : '', pv ? pt + n0(pv.w) + '대' : '']], od = [mq].concat([2, 0, 3, 1].filter(function (i) { return i !== mq; }));
      return kp(nmo(H[0]) + ' · ' + wl, od.filter(function (i) { return !(wm0 && i === 1); }).map(function (i) { return K[i]; }), [mk && !wm0 ? '같은 주 시장 합계 출품 ' + n0(mk.n) + '대 · 낙찰률 ' + p1(mk.p) : '', ow && rd && rd[4] !== v.w ? rt : ''].filter(Boolean).join(' · ')) + wS;
    }
    if (!wm0 && /(?:최근\s*)?8\s*주|주\s*별|주간\s*(?:추이|흐름|속보)/.test(x) && H.length === 1 && W.length && A && B && P) {
      var a1 = ix(A, H[0]), b1 = ix(B, H[0]), p2 = ix(P, H[0]); if (!a1 || !b1 || !p2) return null; ST.ctx = { q: x0 };
      var ff = W.length - 1; return '<p><b>' + esc(H[0]) + ' ' + W[0] + ' 낙찰률은 ' + p2[1] + '%, ' + W[ff] + '는 ' + p2[ff + 1] + '%입니다.</b></p>' + table0(['주', '출품(대)', '낙찰(대)', '낙찰률(%)'], W.map(function (h, i) { return [h, qx_market_num(a1[i + 1]), qx_market_num(b1[i + 1]), qx_market_num(p2[i + 1])]; }), [0, 0, 0, 'p']) + wS;
    }
    if (z0) return null;
    /* 연도: 2023년 · 2023 · 23년 · 연도별 */
    if (!D.yrs || !D.yr.length || /\d\s*월|분기|반기|\d\s*\/\s*\d/.test(x)) return null;
    var Y = [], byY = /연도\s*별|년도\s*별|해마다|매년|연간\s*추이|연도\s*추이/.test(x), s4, re = /(20\d\d|(?:^|[^\d\/.])2[0-9])\s*년(?!식)/g; while ((s4 = re.exec(x))) { var yv = +s4[1].replace(/[^\d]/g, ''); if (yv < 100) yv += 2000; if (Y.indexOf(yv) < 0) Y.push(yv); }
    var d2 = bare || /(?:^|[^\d\/.])2[0-9]\s*년(?!식)/.test(x), has = Y.filter(function (v) { return D.yrs.indexOf(v) >= 0; }), at = function (r, yy) { var i = D.yrs.indexOf(yy) * 3, f = function (v) { v = qx_market_num(v); return isNaN(v) ? null : v; }; return [f(r[i + 1]), f(r[i + 2]), f(r[i + 3])]; };
    var r1 = H.length === 1 ? ix(D.yr, H[0]) : null, gap = r1 && has.some(function (v) { return at(r1, v)[0] == null; });   // 협회 집계에 없는 해(표의 '-')
    if (!byY && !(has.length && (has.indexOf(D.yrs[0]) >= 0 || d2 || gap || wm0 || has.length > 1 && !ow || all && !H.length))) {   // 'KG 낙찰률 · SK 출품'처럼 줄인 이름은 기존 답이 읽는 이름(케이카 · SK렌터카)으로 바꿔 다시 물음
      if (H.length === 1 && !/점유\s*율|시장|경매장|케이카|k\s*-?\s*car|렌터카|에스케이/i.test(x) && /낙찰\s*[률율]|출품|낙찰/.test(x)) { var fx = x0.replace(/kg\s*(?:모빌리티)?\s*(?:플랫폼)?(?![a-z])/i, '케이카 ').replace(/sk(?![a-z])/i, 'SK렌터카 '); if (fx !== x0) return answer(fx); }
      return null;
    }
    if (ow && (!byY || !/점유|시장/.test(x)) && !d2) return null; if (ow && d2 && !/점유|시장|경매장/.test(x)) return bare && !byY ? answer(x) : null;
    var yS = src('국내 경매장 시장 경매장별 연간 추이(한국자동차경매협회)'), yt = D.ytd.filter(function (r) { return r[0].indexOf(H[0]) === 0; })[0], cy = Y.length > has.length && Y.every(function (v) { return has.indexOf(v) >= 0 || v === LYR(); }) && yt && D.yt;   // 올해를 함께 물으면 올해 누적 줄을 붙임
    if (Y.length > has.length && !cy) return null;
    ST.ctx = { q: x0 };
    var kk = [1, 2, 3, 3][mq], cell = function (v) { return v == null ? '-' : v; }, yrow = function (v) { var a = at(r1, v); return [v + '년', a[0], a[1], a[2]]; }, trow = yt && D.yt ? [D.yt, qx_market_num(yt[1]), qx_market_num(yt[2]), qx_market_num(yt[3])] : null, u = kk === 1 ? '대' : '%', vt = function (r) { return r[0] + ' ' + (kk === 1 ? n0(r[1]) : r[kk].toFixed(1)) + u; }, lbm = ['', '출품', '출품 점유율', '낙찰률'][kk];
    if (H.length === 1) {
      if (!r1) return null;
      var yy = byY ? D.yrs : has, TB = yy.map(yrow); if ((byY || cy) && trow) TB.push(trow);
      var no = TB.filter(function (r) { return r[1] == null; }).map(function (r) { return r[0]; }), ok = TB.filter(function (r) { return r[1] != null; }), nn = nmo(H[0]), cap9 = no.length ? no.join(' · ') + '은 협회 집계에 ' + nn + ' 값이 없습니다' : '';
      if (no.length && !byY && ok.length < TB.length) { var av = D.yrs.map(yrow).filter(function (r) { return r[1] != null; }); if (trow) av.push(trow); if (!av.length) return null;
        return '<p><b>' + esc(cap9) + '.</b></p><p>게시된 값은 ' + av[0][0] + '부터이며, ' + lbm + '은 ' + av.map(vt).join(', ') + '입니다.</p>' + table(['기간', '출품(대)', '점유율(%)', '낙찰률(%)'], av, [0, 0, 'p', 'p']) + yS; }
      if (TB.length > 1) return ok.length ? '<p><b>' + esc(nn) + ' ' + lbm + '은 ' + ok.map(vt).join(', ') + '입니다.</b></p>' + table(wm0 ? ['기간', '출품(대)', '낙찰률(%)'] : ['기간', '출품(대)', '점유율(%)', '낙찰률(%)'], ok.map(function (r) { return wm0 ? [r[0], r[1], r[3]] : r; }), wm0 ? [0, 0, 'p'] : [0, 0, 'p', 'p']) + (cap9 ? qx_market_nt(esc(cap9) + '.') : '') + yS : null;
    }
    var y1 = has[0]; if (!y1 || H.length > 1 && has.length > 1) { if (!y1) return null; }
    if (H.length !== 1) { var RR = (H.length ? H.map(function (h) { return ix(D.yr, h); }).filter(Boolean) : D.yr).map(function (r) { var a = at(r, y1); return [r[0], a[0], a[1], a[2]]; }).filter(function (r) { return r[1] > 0; }), MT = RR.filter(function (r) { return /^시장/.test(r[0]); }), QQ = RR.filter(function (r) { return !/^시장/.test(r[0]); }); QQ.sort(function (a, b) { return b[kk] - a[kk]; }); if (!QQ.length) return null;
      return '<p><b>' + y1 + '년 ' + lbm + ' 1위는 ' + esc(QQ[0][0]) + '(' + (kk === 1 ? n0(QQ[0][1]) + '대' : p1(QQ[0][kk])) + ')입니다.</b></p>' + table(['경매장', '출품(대)', '점유율(%)', '낙찰률(%)'], QQ.concat(MT).slice(0, 11), [0, 0, 'p', 'p']) + yS; }
    var mm = ix(D.yr, '시장'), v1 = at(r1, y1), nx = D.yrs.indexOf(y1 + 1) >= 0 ? at(r1, y1 + 1) : D.yrs.indexOf(y1 - 1) >= 0 ? at(r1, y1 - 1) : null, ny = D.yrs.indexOf(y1 + 1) >= 0 ? y1 + 1 : y1 - 1, m1 = mm && !wm0 ? at(mm, y1) : null; if (nx && nx[0] == null) nx = null;
    var KK = [['출품', n0(v1[0]) + '대', '', nx ? ny + '년 ' + n0(nx[0]) + '대' : '', 'nt'], ['출품 점유율', p1(v1[1]), '', nx ? ny + '년 ' + p1(nx[1]) : '', 'nt'], ['낙찰률', p1(v1[2]), '', nx ? ny + '년 ' + p1(nx[2]) : '', 'nt']], q1 = mq === 3 ? 2 : mq;
    return kp(nmo(H[0]) + ' · ' + y1 + '년', [KK[q1]].concat(KK.filter(function (z, i) { return i !== q1 && !(wm0 && i === 1); })), (m1 ? '시장 합계 출품 ' + n0(m1[0]) + '대 · 낙찰률 ' + p1(m1[2]) : '') + (mq === 3 ? ' · 연간 낙찰대수는 게시하지 않아 낙찰률로 답합니다' : '')) + yS;
  }

  /* ---------- ③ 수출 규제(나라 항목만, 시행일과 함께) ---------- */
  var qx_market_SEND = /보내(?:도|려|면|는\s*(?:데|게|거|건|것|조건|방법)|기|야)|보낼\s*(?:수|때)|수출\s*(?:하려|하면|해도|할\s*수|가능|되나|돼|허가|조건|요건|절차)|들어가(?:나|려면|도|요|\s*\?|$)|전시\s*용|침수|화재\s*차|손상\s*차|사고\s*차|허가\s*(?:필요|받|대상|있어야)|(?:조건|요건)\S*\s*(?:뭐|무엇|알려|정리|어떻게|있|[?？]|$)|(?:차|차량|식|cc|전기차|하이브리드|디젤|경유|가솔린|휘발유|우핸들)\S*\s*(?:되나|되냐|돼\s*[?？]*$|돼요|됩니까|가능)/i;
  var qx_market_TP = [
    [/수입\s*(?:이|은|을|는|도)?\s*(?:되|돼|됩|가능|할\s*수|안\s*[되돼]|못|해도|금지|막|허용|제한)|들어갈\s*수|들어가(?:나|려면|도|요)|금지\s*(?:됐|됬|된|했)|막혔|막았|보내(?:도|려|면|기|야)|보낼\s*수|수출\s*(?:하려|하면|해도|할\s*수|가능|되나|돼|조건|요건)|(?:조건|요건)\S*\s*(?:뭐|무엇|알려|정리|어떻게|있|[?？]|$)/, /수입[^.]{0,14}(?:금지|허용|할 수|제한)|통관·등록이 거부|이내[^.]{0,10}(?:수입|허용)|반입|들여올|상황허가가 필요/, '수입 가능 여부'],
    [/연식|몇\s*년|년\s*(?:이내|넘|지난|된|초과|이하)|오래된|년식/, /년\s*(?:이내|이하|초과|기준|넘|을 넘)|연식|20\d\d년 이전|년을 넘은/, '연식 제한'],
    [/세금|관세|부가세|세율|개별\s*소비세/, /관세(?!청|법)|부가세|세율|세금|개별소비세|과세/, '세금'],
    [/재활용/, /재활용|수수료는/, '재활용수수료'],
    [/인증|saber|유로\s*(?:\d|몇)|euro|배출/i, /인증|SABER|Euro/, '인증'],
    [/우핸들|오른쪽\s*핸들/, /우핸들/, '우핸들'],
    [/폐차/, /폐차/, '폐차'], [/우회\s*수출/, /우회수출|우회 여부/, '우회수출'],
    [/상황\s*허가|허가/, /상황허가/, '상황허가'], [/배기량|\d\s*cc/i, /배기량|\dcc/, '배기량'],
    [/재반출|밀반출|반출|자유\s*무역|zofri|이키케/i, /반출|자유무역지대|ZOFRI/, '재반출'],
    [/자유\s*구역|전시/, /자유구역|전시용/, '자유구역 전시'],
    [/침수|화재|손상|사고\s*차|salvage/i, /침수|손상|사고·화재|Salvage/i, '손상 차량'],
    [/호르무즈|위험\s*할증|선적|물류|항만|해협/, /호르무즈|위험할증|선적|항만/, '물류'],
    [/차체/, /차체/, '차체'], [/연세|연간\s*세금/, /연세|연간 세금/, '연세'], [/전기차|하이브리드/, /전기차|하이브리드/, '전기차 · 하이브리드'], [/면세|감세|면제/, /면세|면제|감면|무관세/, '면세']];
  function qx_market_sent(t) { return String(t).replace(/다\.\s+/g, '다.\n').split('\n'); }
  function qx_market_li(R) {
    return '<ul class="cbl">' + R.map(function (r) { return '<li><b>' + (r[6] ? esc(r[6]) + ' · ' : '') + esc(r[1]) + '</b><br>시행일 ' + esc(r[3] || '미정') + ' · 방향 ' + esc(r[4]) + '<br>' + esc(r[2]) + '</li>'; }).join('') + '</ul>';
  }
  function qx_market_ny(x) {   // 내년을 물었으면 그 연도(내후년은 아님)
    var n = kst().y + 1; return /내후년|후년/.test(x) ? 0 : /내년|새해|다음\s*해/.test(x) || new RegExp('(?:^|[^\\d])(?:' + n + '|' + String(n).slice(2) + '\\s*년(?!식))').test(x) ? n : 0;
  }
  function qx_market_nyr(r, n) { return r[3].indexOf(String(n)) === 0 || r[1].indexOf(n + '년') >= 0; }
  function qx_market_best(R, x, tp) {   // 질문과 가장 맞는 문장(주제 낱말 · 숫자 · 물은 연도)
    var b = null, nq = (x.match(/\d[\d,]*\s*(?:년|cc|마력|%)/g) || []).map(qx_market_sq), up = /올랐|올라|오르|인상|올린|오른/.test(x), Y = String(kst().y), ny = qx_market_ny(x), age = qx_market_TP[1][0].test(x) && !qx_market_TP[2][0].test(x);
    R.forEach(function (r, i) { qx_market_sent(r[2]).forEach(function (s) {
      var sc = 0, z = qx_market_sq(s); tp.forEach(function (t) { if (t[1].test(s)) sc += t[2] === '손상 차량' ? 5 : 2; }); nq.forEach(function (n) { if (z.indexOf(n) >= 0) sc += 3; }); if (up && /올랐|오른|오르|올렸|에서 [\d.,]+|인상(?!\s*규정)/.test(s)) sc += 2; if (up && /\d% (?:인상|오른|올랐|올라)|\d에서 [\d.,]+\D{0,4}로|루블로|텡게로|숨으로/.test(s)) sc += 3;
      if (ny && qx_market_nyr(r, ny)) sc += 8; if (!ny && /^\d{4}/.test(r[3]) && r[3].slice(0, 4) > Y) sc -= /^\d{4}-\d\d-\d\d$/.test(r[3]) && Date.parse(r[3]) - Date.now() < 31 * 864e5 ? 1 : 4;
      if (/유로|euro/i.test(x) && /Euro/.test(s)) sc += 3; if (/올해|금년/.test(x) && r[3].indexOf(Y) === 0) sc += 1; if (/관세|세율|몇\s*(?:프로|퍼센트|%)/.test(x) && !/재활용|부가세/.test(x) && /신고는|이하|관세/.test(s) && (s.match(/\d%/g) || []).length >= 2) sc += 4; if (qx_market_TP[0][0].test(x) && /금지|이내|거부/.test(s)) sc += 2; if (age) { if (/\d+년|\d+개 연식/.test(s.replace(/20\d\d년(?! 이전)/g, ''))) sc += 1; if (/관세|개별소비세|세율|가중계수|요율|수수료/.test(s)) sc -= 4; if (/이내|이하 차량만|이전에 제조|넘은 중고/.test(s)) sc += 1; }
      if (/반출/.test(x) && /반출/.test(s)) sc += 1; if (/세금|얼마|몇/.test(x) && !age) sc += /\d\s*(?:루블|달러|%|마나트|텡게|BRV|리알)/.test(s) ? 3 : /\d/.test(s) ? 1 : 0; if (/(?:^|[^가-힣])한국/.test(x) && /한국/.test(s)) sc += 1; if (/^미정/.test(r[3])) sc -= 1;
      sc -= i * 0.01; if (!b || sc > b.sc) b = { sc: sc, s: s, r: r };
    }); });
    return b;
  }
  function qx_market_own(c, R) {   // 그 나라 항목 + 한국 측 규제 중 그 나라가 적힌 줄(볼리비아 · 벨라루스는 다른 나라 항목에 적힌 줄)
    var tx = function (r) { return r[1] + ' ' + r[2]; }, own = R.filter(function (r) { return r[0] === c; }), by = c === '볼리비아' || c === '벨라루스';
    if (by || !own.length) own = R.filter(function (r) { return by && tx(r).indexOf(c) >= 0; });
    else if (c.length >= 3 && c !== '리비아') own = own.concat(R.filter(function (r) { return r[0] === '한국 측' && tx(r).indexOf(c) >= 0; }));
    return own.map(function (r) { return r.slice(0, 6).concat([r[0] === c ? '' : r[0] === '한국 측' ? '한국 측 규제' : r[0] + ' 항목']); });
  }
  function qx_market_trn(c) {   // 그 나라 회차당 평균 낙찰의 상반기 · 하반기 변화 한 문장
    var T = qx_market_T('국가별 월별 낙찰'), r = qx_market_crow(c); if (!r || !T) return null;
    var n = T.rn.length, mc = r.slice(5, 5 + n), h = n > 6, P = h ? [{ a: 1, b: 6, l: '상반기' }, { a: 7, b: n, l: '하반기(' + qx_market_md(T.last) + '까지)' }] : [{ a: 1, b: 1, l: '1월' }, { a: n, b: n, l: n + '월' }], A = qx_market_sm(mc, T.rn, P[0]), B = qx_market_sm(mc, T.rn, P[1]), L = qx_market_sm(mc, T.rn, { a: n, b: n });
    return { t: c + ' 회차당 평균 낙찰은 ' + P[0].l + ' ' + n0(A.v) + '대에서 ' + P[1].l + ' ' + n0(B.v) + '대로 ' + (B.v < A.v ? '줄었습니다' : B.v > A.v ? '늘었습니다' : '같습니다'), m: n + '월은 ' + n0(L.v) + '대, 누적 낙찰은 ' + n0(r[2]) + '대입니다.' };
  }
  function qx_market_rw(x) {   // 규제와 낙찰을 함께 물은 질문: 그 나라 낙찰 변화 + 그 나라 규제 항목
    if (!/규제|수입\s*(?:금지|제한)|관세|재활용|인증\s*(?:의무|강화)/.test(x) && !(/왜|이유|원인|때문/.test(x) && /줄|감소|떨어|늘|증가/.test(x)) || !/낙찰|몇\s*대|수출\s*(?:대수|물량|실적)/.test(x) || /회원사|차종|유찰|재고|출품|공매|팀|kai|주보|일보|월보|뉴스|기사/i.test(x)) return null;
    var T = qx_market_T('수출 규제 항목'), C = qx_market_ctry(x); if (!T || C.length !== 1) return null;
    var t = qx_market_trn(C[0]), own = qx_market_own(C[0], T.rows); if (!t) return null; ST.ctx = { q: x };
    return '<p><b>' + esc(t.t) + '.</b></p><p>' + esc(t.m) + ' 규제가 낙찰에 준 영향만 따로 계산한 값은 게시돼 있지 않아, ' + esc(C[0]) + (own.length ? ' 규제 항목과 시행일을 함께 보여 드립니다.' : ' 규제 항목도 정리돼 있지 않습니다.') + '</p>' + (own.length ? qx_market_li(own.slice(0, 5)) : '') + src('회원사 분석 국가별 탐색(' + qx_market_md(lastDate()) + '까지) · 수출시장 환경모니터 국가별 규제 현황(확인 기준일 ' + (T.asof || '화면 표기') + ')');
  }
  function qx_market_why(x) {   // 수출이 줄어든 원인(환경모니터에 원인이 적힌 항목)
    if (!/왜|이유|원인|까닭|때문/.test(x) || !/수출|선적/.test(x) || /낙찰|회원사|바이어|팀|매출|이익|목표|출품|유찰|재고|비중|공매|kai|금지|허가|규제|주보|일보|월보|차종|우리|당사|코오롱|신차|늘었|늘어|증가/i.test(x)) return null;
    var T = qx_market_T('수출 규제 항목'); if (!T) return null; var R = T.rows, C = qx_market_ctry(x), S = src('수출시장 환경모니터 국가별 규제 현황(확인 기준일 ' + (T.asof || '화면 표기') + ')'), CZ = /원인|차질|막혀|막혔|봉쇄|위축|멈췄|수출이 줄었/, P, lead, t = null;
    if (C.length > 1) return null; ST.ctx = { q: x };
    if (C.length === 1) {
      var own = qx_market_own(C[0], R); t = qx_market_trn(C[0]); P = own.filter(function (r) { return r[6] === '' && CZ.test(r[1] + r[2]); });
      if (P.length) lead = C[0] + ' · ' + P[0][2];
      else { P = own.filter(function (r) { return r[4] === '강화' || r[4] === '동향'; }); if (!P.length) P = own; if (!P.length && !t) return null; lead = C[0] + ' 수출이 줄어든 원인을 따로 적은 항목은 게시돼 있지 않습니다.'; }
      return '<p><b>' + esc(lead) + '</b></p>' + (P.length ? qx_market_li(P.slice(0, 4)) : '') + (t ? '<p>' + esc(t.t) + '(수출 회원사 낙찰 기준).</p>' : '') + S;
    }
    var rg = /중동/.test(x) ? /중동|호르무즈|홍해/ : /cis|중앙\s*아시아/i.test(x) ? /CIS|키르기스스탄 수출/ : null;
    if (rg) { P = R.filter(function (r) { return rg.test(r[1] + r[2]) && CZ.test(r[2]) && !/중고차 수출액/.test(rg.source.indexOf('CIS') >= 0 ? '' : r[1]); }).sort(function (a, b) { return (b[0] === '한국 측') - (a[0] === '한국 측'); }); if (!P.length) return null; lead = qx_market_sent(P[0][2]).filter(function (s) { return CZ.test(s); })[0] || P[0][2]; }
    else { P = R.filter(function (r) { return r[0] === '한국 측' && /원인/.test(r[2]); }); var P1 = P.filter(function (r) { return /수출액|수출 감소|수출이 줄/.test(r[1]); }); if (P1.length) P = P1; P = P.slice(-1).concat(R.filter(function (r) { return r[0] === '한국 측' && /물류 차질/.test(r[1]); })); if (!P.length) return null; lead = qx_market_sent(P[0][2]).filter(function (s) { return /원인/.test(s); })[0] || P[0][2]; }
    return '<p><b>' + esc(lead) + '</b></p>' + qx_market_li(P.slice(0, 4).map(function (r) { return r.slice(0, 6).concat([r[0]]); })) + qx_market_nt('한국 전체 중고차 수출 기준이며 코오롱오토옥션 수출 회원사 낙찰과 다른 값입니다.') + S;
  }
  function qx_market_reg(x0, force) {
    var T = qx_market_T('수출 규제 항목'); if (!T) return null;
    var S = src('수출시장 환경모니터 국가별 규제 현황(확인 기준일 ' + (T.asof || '화면 표기') + ')'), R = T.rows, tx = function (r) { return r[1] + ' ' + r[2]; };
    if (/뉴스|기사|소식|보도/.test(x0) || /일치|맞는\s*차|조건\s*(?:검색|등록)/.test(x0)) return null;
    var x = x0.replace(/수입\s*차(?!량|체|\s*(?:규제|금지|제한|관세|세금|연식|통관|인증))/g, ' ').replace(/코오롱\s*인증\S*/g, ' '), C = qx_market_ctry(x);   // '수입차'는 차 종류라 수입 규제로 읽지 않음
    if (!C.length) x = x.replace(/인증\s*중고차/g, ' ');
    x = x.replace(/방금|지금/g, ' ');
    var rq = !!force || /규제|규정|수입|연식\s*(?:제한|기준|조건)|몇\s*년\s*(?:이내|된|까지|넘|식\s*부터|식\s*까지)|년\s*(?:넘은|이내|된|지난|초과)\s*차|통관|관세|부가세|세금|세율|면세|개별\s*소비세|재활용\s*(?:수수|세|료|비)|인증|우핸들|폐차|상황\s*허가|밀반출|재반출|반출|금지|막혔|saber|유로\s*(?:\d|몇)|euro\s*\d|자동차\s*연세/i.test(x) || C.length > 0 && qx_market_SEND.test(x);
    if (!rq && !/호르무즈|위험\s*할증|할증료|전쟁\s*(?:위험\s*)?보험|우회\s*수출/.test(x)) return null;
    if (!force && /낙찰|회원사|순위|유찰|재고|출품|평균|공매|kai|라이브|수수료\s*(?:매출|수익)|매출|이익|몇\s*건/i.test(x)) return null;
    if (!force && /(?:몇\s*대|많이|얼마나|제일|가장)\s*(?:샀|사\s*[가간갔]|사(?:$|[?？\s])|산|팔|나갔|나가)/.test(x) && !/규제|금지|되나|돼|가능|보내|보낼|수입\s*(?:조건|규정|제한)/.test(x)) return null;   // 산 대수를 물은 질문은 낙찰로
    var tp = qx_market_TP.filter(function (t) { return t[0].test(x); });
    if (C.some(function (c) { return c === '러시아' || c === '벨라루스'; }) && /보내|보낼|수출|허가|되나|돼|가능/.test(x) && /배기량|\d\s*cc|대형|전기차|하이브리드|가솔린|휘발유|디젤|경유/i.test(x) && !/재활용|세금|관세/.test(x)) { var sh = qx_market_TP.filter(function (t) { return t[2] === '상황허가'; })[0]; tp = [sh]; }
    /* 나라 없이: 조건에 맞는 나라 목록 */
    if (!C.length && /규제|수입\s*(?:규정|조건|제한|금지)/.test(x) && !/나라|국가|어디|어느/.test(x)) { var ex = x.match(/(?:^|[^가-힣])(일본|미국|인도|태국|필리핀|케냐|나이지리아|레바논|이스라엘|호주|뉴질랜드|말레이시아|인도네시아|멕시코|페루|에티오피아|독일|유럽|영국|오만|카타르|쿠웨이트|바레인|레소토|잠비아|우간다|모잠비크|파키스탄|방글라데시|스리랑카|캄보디아|베트남|중국|아르메니아)(?=$|[^가-힣]|은|는|이|의|도|쪽|규제|수입)/); if (ex) C = [ex[1]]; }
    if (!C.length) {
      var ask = /나라|국가|어디|어느/.test(x), nm = {}, pick = null, h = '', lab = '';
      if (ask && /우핸들|오른쪽\s*핸들/.test(x)) { pick = R.filter(function (r) { return /우핸들[^.]{0,14}금지/.test(tx(r)); }); lab = '우핸들 차량 수입을 금지한 나라'; }
      else if (ask && /연식|몇\s*년/.test(x)) { pick = R.filter(function (r) { return (/연식|년 (?:초과|이전)/.test(r[1]) && !/소비세|세금|재활용/.test(r[1])) || /연식 차량만|이내(?:\([^)]*\))? ?(?:차량)?만/.test(r[2]); }); lab = '연식 제한이 있는 나라'; }
      else if (ask && /수입\s*(?:을|이)?\s*(?:금지|막)|금지/.test(x)) { pick = R.filter(function (r) { return /수입[^·]{0,8}금지/.test(r[1]); }); lab = '중고차(또는 차체) 수입 금지 항목이 있는 나라'; }
      else if (ask && /(?:강화|완화)/.test(x)) { var dr = /완화/.test(x) ? '완화' : '강화'; pick = R.filter(function (r) { return r[4] === dr && r[0] !== '한국 측'; }); lab = '규제 방향이 ' + dr + '인 나라'; }
      else if (ask && /전기차/.test(x)) { pick = R.filter(function (r) { return r[0] !== '한국 측' && /전기차/.test(tx(r)); }); lab = '전기차 조건이 적힌 나라'; }
      if (pick) {
        if (!pick.length) return null; var G = [], gi = {};
        pick.forEach(function (r) { var c = r[0] === '칠레' && /볼리비아/.test(tx(r)) && /볼리비아/.test(r[1]) && /이내/.test(r[2]) && /연식/.test(lab) ? '볼리비아(칠레 항목)' : r[0], e = /연식/.test(lab) ? (tx(r).match(/(?:상업용|개인용) \d+년|\d+년 (?:이내|이하|초과|기준|연식)|20\d\d년 이전|최근 \d+개 연식/g) || []).filter(function (v, i, a) { return a.indexOf(v) === i && !(/^\d+년 연식$/.test(v) && a.some(function (w) { return w !== v && w.indexOf(v.split(' ')[0]) >= 0; })); }).slice(0, 3).join(' · ') + (/근거 없음|확인 필요/.test(r[1]) ? '(공식 근거 확인 필요)' : '') : r[1]; if (gi[c]) { gi[c][1] += ' · ' + e; gi[c][2] += ' · ' + r[3]; } else { gi[c] = [c, e, r[3]]; G.push(gi[c]); } });
        ST.ctx = { q: x0 }; return '<p><b>' + lab + '는 ' + G.length + '개국입니다.</b></p><p>' + G.map(function (g) { return esc(g[0]); }).join(' · ') + '</p>' + table0(['국가', /연식/.test(lab) ? '연식 기준' : '항목', '시행일'], G.slice(0, 10)) + (G.length > 10 ? qx_market_nt('나머지 ' + (G.length - 10) + '개국의 항목은 나라 이름을 넣어 "' + esc(G[10][0]) + ' 규제"처럼 물어봐 주세요.') : '') + S;
      }
      if (/상황\s*허가|우회\s*수출|호르무즈|위험\s*할증|할증료|전쟁\s*(?:위험\s*)?보험|saber/i.test(x)) {
        var kw = /상황\s*허가/.test(x) ? /상황허가/ : /우회\s*수출/.test(x) ? /우회수출/ : /위험\s*할증|할증|보험료/.test(x) ? /위험할증|위험 보험료|할증료|더 (?:받|붙)는다/ : /saber/i.test(x) ? /SABER/ : /호르무즈/, P = R.filter(function (r) { return kw.test(tx(r)); }); if (!P.length) return null;
        if (/할증|보험료/.test(x)) P.sort(function (a, b) { var f = function (r) { return (/호르무즈/.test(x) && !/호르무즈/.test(tx(r)) ? 4 : 0) + (/제다|사우디|홍해/.test(x) && !/제다|홍해/.test(tx(r)) ? 4 : 0) + (/보험/.test(x) || /호르무즈/.test(x) ? (/보험료/.test(r[2]) ? 0 : 1) : 0); }; return f(a) - f(b); }); var b0 = null; P.forEach(function (r) { qx_market_sent(r[2]).forEach(function (s) { if (!b0 && kw.test(s) || b0 && !/\d/.test(b0) && kw.test(s) && /\d/.test(s)) b0 = s; }); }); ST.ctx = { q: x0 };
        return '<p><b>' + esc(b0 || P[0][1]) + '</b></p>' + qx_market_li(P.slice(0, 4).map(function (r) { return r.slice(0, 6).concat([r[0]]); })) + S;
      }
      return null;
    }
    if (C.length > 2) return null;
    if (/얼마나\s*(?:줄|감소|늘)|수출액|수출\s*(?:얼마|몇)/.test(x) && !tp.length && !/규제/.test(x)) return null;
    var out = [], O = [];
    C.forEach(function (c) {
      var own = qx_market_own(c, R);
      if (!own.length) { out.push('<p>' + esc(c) + ' 규제 항목은 수출시장 환경모니터에 정리돼 있지 않습니다. 정리된 나라: ' + R.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i && v !== '한국 측'; }).join(' · ') + '</p>'); return; }
      var t2 = tp.filter(function (t) { return own.some(function (r) { return t[1].test(tx(r)); }); }), sel = own;
      if (t2.length) { var mx = 0, sc = own.map(function (r) { var k = t2.filter(function (t) { return t[1].test(tx(r)); }).length; if (k > mx) mx = k; return k; }); sel = own.filter(function (r, i) { return sc[i] >= 1; }).slice(); sel.sort(function (a, b) { return sc[own.indexOf(b)] - sc[own.indexOf(a)]; }); if (/정리|전체|모두|다\s*알려|현황/.test(x)) sel = own; }
      var bt = t2.length ? qx_market_best(sel, x, t2) : null, lead; if (!bt && (c === '볼리비아' || c === '벨라루스')) own.some(function (r) { return qx_market_sent(r[2]).some(function (s) { if (s.indexOf(c) >= 0 && /\d/.test(s)) { bt = { s: s, r: r }; return true; } return false; }); });
      if (bt) { if (sel[0] !== bt.r) { sel = [bt.r].concat(sel.filter(function (r) { return r !== bt.r; })); } lead = c + ' · ' + bt.s; if (c === '볼리비아' && /볼리비아는 (.*)$/.test(bt.s)) lead = '볼리비아는 ' + bt.s.match(/볼리비아는 (.*)$/)[1]; var cv = bt.r[1].match(/\(([^)]*확인 전)\)/); if (cv) lead += ' (' + cv[1] + ')'; }
      else lead = c + ' 규제 · 동향 항목 ' + own.length + '건: ' + own.map(function (r) { return r[1] + '(' + r[3] + ')'; }).slice(0, 2).join(', ') + (own.length > 2 ? ' 등' : '');
      var no = tp.length && !t2.length ? '<p>' + esc(tp.map(function (t) { return t[2]; }).join(' · ')) + '에 해당하는 ' + esc(c) + ' 항목은 게시돼 있지 않아 정리된 항목을 모두 보여 드립니다.</p>' : '';
      var ny = qx_market_ny(x); if (ny && !sel.some(function (r) { return qx_market_nyr(r, ny); })) no += qx_market_nt(ny + '년에 시행되는 ' + esc(c) + ' 항목은 게시돼 있지 않아 지금 항목으로 답합니다.');
      out.push(no + '<p><b>' + esc(lead) + '</b></p>' + qx_market_li(sel.slice(0, C.length > 1 ? 3 : 6))); O.push(c);
    });
    if (!O.length && !qx_market_SEND.test(x) && !/규제|규정|수입\s*(?:금지|제한|조건|가능|되|돼)|연식/.test(x)) return null;
    ST.ctx = { q: x0 }; return out.join('') + S;
  }

  /* ---------- ④ 한국 중고차 수출액(산업통상부 · 무역협회 인천본부) ---------- */
  function qx_market_exp(x) {
    var T = qx_market_T('수출 규제 항목'); if (!T || !/수출/.test(x) || /회원사|낙찰|지수|비중|순위|규제|당사|코오롱|바이어|무역|조건|재고|유찰|kai|규모\s*그룹/i.test(x)) return null;
    var R = T.rows, S = src('수출시장 환경모니터 한국 측 규제 · 수출 동향(확인 기준일 ' + (T.asof || '화면 표기') + ')'), inc = /인천/.test(x), C = qx_market_ctry(x), it;
    if (inc && C.length === 1) { it = R.filter(function (r) { return r[0] === C[0] && /인천 기준/.test(r[2]); })[0]; if (!it) return null; var st = qx_market_sent(it[2]).filter(function (s) { return /인천 기준/.test(s); })[0]; ST.ctx = { q: x }; return '<p><b>' + esc(st) + '</b></p>' + qx_market_li([it]) + S; }
    if (C.length) return null;
    if (inc) { it = R.filter(function (r) { return /인천항?\s*중고차/.test(r[1]) && r[0] === '한국 측'; })[0]; if (!it) return null; ST.ctx = { q: x }; var im = !/~|부터|누계|누적/.test(x) && (x.match(/(1[0-2]|[1-9])\s*월/) || [])[1], ir = im && (it[2].match(new RegExp('(?:^|[^\\d~])' + im + '월 ([\\d.]+)%')) || it[2].match(new RegExp('(?:^|[^\\d~])' + im + '월 인천[^.]{0,60}? ([\\d.]+)% 감소'))); if (im) return (ir ? '<p><b>인천 중고차 수출 ' + im + '월 감소율은 ' + ir[1] + '%입니다.</b></p>' : '<p><b>인천 중고차 수출 ' + im + '월 값은 게시돼 있지 않습니다.</b></p>') + '<p>' + esc(it[2]) + '</p>' + S; return '<p><b>' + esc(qx_market_sent(it[2])[0]) + '</b></p><p>' + esc(qx_market_sent(it[2]).slice(1).join(' ')) + '</p>' + S; }
    var nw = /신차\s*수출/.test(x), us = /중고차\s*수출|수출액/.test(x) && !nw; if (!nw && !us) return null;
    if (nw) { var ns = null; R.forEach(function (r) { if (r[0] === '한국 측') qx_market_sent(r[2]).forEach(function (s) { if (/신차 수출/.test(s)) ns = [r, s]; }); }); if (!ns) { var nv = null; R.forEach(function (r) { qx_market_sent(r[2]).forEach(function (s) { if (/신차 포함/.test(s)) nv = [r, s]; }); }); ST.ctx = { q: x }; return '<p><b>한국 신차 수출액은 게시 자료에 없습니다.</b></p><p>수출시장 환경모니터에는 중고차 수출액이 실립니다' + (nv ? '. 신차가 들어간 값은 한 가지입니다. ' + esc(nv[1]) : '.') + '</p>' + S; } var nm = (ns[0][1].match(/(\d+)월/) || [])[1], qm = (x.match(/(1[0-2]|[1-9])\s*월/) || [])[1]; if (qm && +qm !== +nm) return null; ST.ctx = { q: x }; return '<p><b>' + esc(ns[1].replace(/^같은 달/, nm + '월')) + '</b></p>' + qx_market_li([ns[0]]) + S; }
    if (/나라|국가|어디|시장/.test(x) && !/\d\s*월|상반기/.test(x)) return null;
    var M = []; R.forEach(function (r) { var t = r[1].match(/^(20\d\d)년 (\d+)월.*중고차 수출액/); if (!t || r[0] !== '한국 측') return; var a = r[2].match(/\d+월 중고차 수출은 ([\d.]+)억달러로 (?:전년 동월(?:\(([\d.]+)억달러\))? 대비 )?([\d.]+)% (감소|증가)/), hf = r[2].match(/상반기 누계는 ([\d.,]+)억달러로 ([\d.]+)% (감소|증가)/); if (a) M.push({ y: +t[1], m: +t[2], v: a[1], pv: a[2] || '', d: a[3], s: a[4], r: r, h: hf }); else M = M.concat(qx_market_expm(r, t)); });
    M.sort(function (a, b) { return a.y - b.y || a.m - b.m; }); if (!M.length) return null;
    if (/이유|왜|원인/.test(x)) { var wy = null; M.forEach(function (z) { qx_market_sent(z.r[2]).forEach(function (s) { if (/원인/.test(s)) wy = [z, s]; }); }); if (!wy) return null; var wz = M[M.length - 1]; ST.ctx = { q: x }; return '<p><b>' + esc(wy[1]) + '</b></p><p>' + wz.y + '년 ' + wz.m + '월 한국 중고차 수출액은 ' + wz.v + '억달러로 전년 같은 달보다 ' + wz.d + '% ' + wz.s + '했습니다.</p>' + qx_market_li([wy[0].r]) + S; }
    var hs = M.filter(function (z) { return z.h; })[0]; if (/상반기/.test(x) && hs) { ST.ctx = { q: x }; return kp(hs.y + '년 상반기 한국 중고차 수출 누계', [['상반기 누계', hs.h[1] + '억달러', (hs.h[3] === '감소' ? '▼' : '+') + hs.h[2] + '%', '전년 같은 기간 대비'], [hs.m + '월', hs.v + '억달러', (hs.s === '감소' ? '▼' : '+') + hs.d + '%', '전년 같은 달 대비']], '한국 전체 중고차 수출 금액이며 코오롱오토옥션 수출 회원사 낙찰과 다른 값입니다') + S; }
    if (/상반기|하반기|분기|누계|누적|올해\s*(?:전체|총)/.test(x)) { ST.ctx = { q: x }; return '<p><b>한국 중고차 수출액의 ' + ((x.match(/상반기|하반기|\d\s*분기|분기/) || ['누계'])[0]) + (/상반기|하반기|분기/.test(x) ? ' 합계' : '') + ' 값은 게시 자료에 없습니다.</b></p><p>아래 달별 값만 있습니다.</p>' + qx_market_expt(M, row0) + S; }
    if (/작년|전년도|20(?:1\d|2[0-5])\s*년/.test(x)) return null;
    var mq = (x.match(/(1[0-2]|[1-9])\s*월/) || [])[1], row = row0;
    if (mq) { var z = M.filter(function (q) { return q.m === +mq; })[0]; ST.ctx = { q: x }; if (!z) return '<p><b>' + mq + '월 한국 중고차 수출액은 게시 자료에 없습니다.</b></p>' + qx_market_expt(M, row0) + S; return kp(z.y + '년 ' + z.m + '월 한국 중고차 수출', [['중고차 수출액', z.v + '억달러', (z.s === '감소' ? '▼' : '+') + z.d + '%', z.pv ? '전년 같은 달 ' + z.pv + '억달러' : '전년 같은 달 대비']], '전년 같은 달 대비 ' + z.d + '% ' + z.s + ' · 한국 전체 금액이며 코오롱오토옥션 수출 회원사 낙찰과 다른 값입니다') + '<p>' + esc(qx_market_sent(z.r[2]).slice(1).filter(function (s) { return !z.n || !/^월별로는/.test(s); }).join(' ')) + '</p>' + S; }
    if (!/얼마|줄었|감소|늘었|추이|월별|액|현황/.test(x)) return null; var l = M[M.length - 1]; ST.ctx = { q: x };
    return '<p><b>' + l.y + '년 ' + l.m + '월 한국 중고차 수출은 ' + l.v + '억달러로 전년 같은 달보다 ' + l.d + '% ' + l.s + '했습니다.</b></p>' + qx_market_expt(M, row) + S;
  }
  function row0(z) { return [z.m + '월', String(z.v), z.pv || '-', (z.s === '감소' ? '▼' : '+') + z.d + '%']; }
  function qx_market_expt(M, f) {
    var pv = M.filter(function (q) { return q.pv; }).length * 2 > M.length, H = ['월', '중고차 수출액(억달러)'].concat(pv ? ['전년 같은 달(억달러)'] : [], ['전년 같은 달 대비']);
    return table0(H, M.map(function (q) { var r = f(q); return pv ? r : [r[0], r[1], r[3]]; })) + '<p class="cbm">게시된 달만 표시했습니다. 한국 전체 금액이며 코오롱오토옥션 수출 회원사 낙찰과 다른 값입니다.</p>';
  }
  function qx_market_expm(r, t) {   // 2026-12-27: '2026년 11월 중고차 수출액 4억6,000만달러' + '월별로는 5월 5억5,000만달러(▼23.8%), …' 모양
    var amt = function (s) { var m = String(s).match(/(?:([\d,]+)억)?\s*(?:([\d,]+)만)?달러/); return m ? String(Math.round(((m[1] ? +m[1].replace(/,/g, '') : 0) + (m[2] ? +m[2].replace(/,/g, '') / 1e4 : 0)) * 10) / 10) : ''; }, O = [], y = +t[1], mo = +t[2];
    var v = r[1].match(/중고차 수출액 ((?:[\d,]+억)?(?:[\d,]+만)?달러)/), c = r[2].match(/전년 (?:동월|같은 달)\s*((?:[\d,]+억)?(?:[\d,]+만)?달러)?보다 ([\d.]+)% (적|많|감소|증가)/);
    if (v && c) O.push({ y: y, m: mo, v: amt(v[1]), pv: c[1] ? amt(c[1]) : '', d: c[2], s: /적|감소/.test(c[3]) ? '감소' : '증가', r: r, n: 1 });
    var L = qx_market_sent(r[2]).filter(function (s) { return /^월별로는/.test(s); })[0] || '', re = /(\d+)월 ((?:[\d,]+억)?(?:[\d,]+만)?달러)\(([▼+])([\d.]+)%\)/g, m;
    while ((m = re.exec(L))) O.push({ y: +m[1] > mo ? y - 1 : y, m: +m[1], v: amt(m[2]), pv: '', d: m[4], s: m[3] === '▼' ? '감소' : '증가', r: r, n: 1 });
    return O;
  }

  /* ---------- ⑤ 수출 관련 일정(라마단 · 이드 · 설 · 러시아 신년) ---------- */
  function qx_market_ev(x) {
    if (/내후년|후년/.test(x) || (x.match(/20\d\d/g) || []).some(function (y) { return +y > kst().y + 1; })) return null;   // 게시된 일정은 내년까지라 그 뒤는 넘김
    var T = qx_market_T('수출 관련 일정'); if (!T || /낙찰|출품|유찰|재고|실적|경매|몇\s*대|공매|작년|지난|였어|했어|잘\s*보내|계획|뭐\s*하|놀|여행/.test(x)) return null;
    var K = [[/라마단|라마잔/, /라마단/], [/(^|[^가-힣])이드(?=$|\s|연휴|알|가|는|은|언제|축제)/, /이드/], [/신정|(?:한국|국내|우리나라)\s*(?:신년|새해)\s*연휴/, /한국 신정/], [/설\s*(?:날|연휴)|구정|(^|[^가-힣])설\s*(?:은|이)?\s*언제/, /설 연휴/], [/러시아.*(?:신년|새해|연말|연휴)|(?:신년|새해)\s*연휴.*러시아/, /러시아 신년/]], hit = K.filter(function (k) { return k[0].test(x); });
    if (/이드\s*알\s*아드하|아드하/.test(x)) hit = [[0, /아드하/]]; if (/피트르/.test(x)) hit = [[0, /피트르/]];
    var all = /(?:다가오는|앞으로|예정된|남은|다음)\s*(?:수출|해외|수출국|수출\s*시장)\S*\s*(?:관련\s*)?(?:일정|이벤트|연휴)|수출\s*(?:관련\s*)?(?:일정|이벤트)/.test(x) && !hit.length;
    if (!hit.length && !all && /연휴|휴일|명절/.test(x) && /언제|기간|며칠|일정|알려/.test(x)) {   // '사우디 연휴 언제야' = 그 나라(또는 중동)가 적힌 일정
      var cq = qx_market_ctry(x), cr = cq.length === 1 ? qx_market_crow(cq[0]) : null, CR = !cq.length && /중동|이슬람/.test(x) ? T.rows.filter(function (r) { return /중동/.test(r[2]); }) : cq.length === 1 ? T.rows.filter(function (r) { return /연휴|라마단|이드/.test(r[1] + r[2]) && ((r[1] + r[2]).indexOf(cq[0]) >= 0 || cr && cr[1] === '중동' && /중동/.test(r[2])); }) : [];
      if (!CR.length) return null; hit = [[0, { test: function (n) { return CR.some(function (r) { return r[1] === n; }); } }]];
    }
    if (!hit.length && !all) return null;
    if (!all && !/언제|기간|며칠|날짜|일정|시작|부터|까지|알려|얼마|몇\s*일|연휴\s*[?？]*$|라마단\s*[?？]*$/.test(x) && !/^\s*(?:이드\s*(?:알\s*)?(?:아드하|알아드하|피트르|알피트르)|설\s*연휴)\s*[?？.]*$/.test(x)) return null;
    var R = all ? T.rows : T.rows.filter(function (r) { return hit.some(function (h) { return h[1].test(r[1]); }); }); if (!R.length) return null;
    if (all) { var kd = kst(), td = kd.y * 1e4 + kd.mo * 100 + kd.dd; R = R.filter(function (r) { var m = (r[0].match(/(\d\d)\.(\d\d)\.(\d\d)(?:\s*~\s*(\d\d)\.(\d\d))?/) || []), e = m[4] ? (2e3 + +m[1] + (+m[4] < +m[2] ? 1 : 0)) * 1e4 + +m[4] * 100 + +m[5] : m[1] ? (2e3 + +m[1]) * 1e4 + +m[2] * 100 + +m[3] : 1e9; return e >= td; }); if (!R.length) return null; }
    var full = function (d) { return d.replace(/(^|\s)(\d\d)\.(\d\d)\.(\d\d)/g, '$120$2.$3.$4'); }; ST.ctx = { q: x };
    if (all) return '<p><b>앞으로 예정된 수출 관련 일정은 ' + R.length + '건이고, 가장 가까운 것은 ' + esc(R[0].slice(0, 2).map(function (v, i) { return i ? v : full(v); }).join(' ')) + '입니다.</b></p>' + table0(['기간', '일정'], R.slice(0, 10).map(function (r) { return [full(r[0]), r[1]]; })) + src('수출시장 환경모니터 다가오는 일정');
    return '<p><b>' + R.map(function (r) { return esc(r[1]) + ' ' + esc(full(r[0])); }).join('<br>') + '</b></p><p>' + R.map(function (r) { return esc(r[2]); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('<br>') + '</p>' + src('수출시장 환경모니터 다가오는 일정');
  }

  /* ---------- ⑥ 국가 × 월 낙찰 · 회원사당 · 평균 낙찰가 ---------- */
  function qx_market_anycar(x) {   // 차종이 들어간 국가 질문은 기존 차종 × 국가 답에 맡김
    var T = qx_market_T('수출 차종 × 국가'); if (qx_market_car(x)) return true; if (!T) return false;
    T.NN = T.NN || T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i && !/미상|기타/.test(v) && String(v).length >= 2; });
    return T.NN.some(function (n) { return inNm(x, n); });
  }
  function qx_market_exptot(x) {   // 나라 없이 물은 기간별 수출 · 내수 낙찰(9월 수출 낙찰 대수 · 상반기 수출이랑 내수 낙찰)
    var T = qx_market_T('국가별 월별 낙찰'); if (!T || !/수출|내수/.test(x) || !/낙찰|몇\s*대|대수|실적|샀|사\s*[간갔]|팔/.test(x) || /나라|국가|권역|낙찰\s*가|평균\s*가|단가|금액|가격|낙찰\s*[률율]|회원사\s*(?:수|별|몇|순)|개소|차종|주차|\d\s*\/\s*\d|\d\s*월\s*\d+\s*일|재고|유찰|공매|신차|수출액|중고차\s*수출|출품|팀|업체|비중|비율|차\s*종|규제|목표|예상|예측|kai|주보|일보|월보|연비|제일|가장|순위|작년|재작년|전년|20(?:1\d|2[0-5])\s*년|(?:^|[^\d])2[0-5]\s*년/i.test(x)) return null;
    var n = T.rn.length, P = qx_market_per(x, n), v = T.tot.slice(2, 2 + n), Y = T.year; if (!P.length || !v.length || /수출/.test(x) && /내수/.test(x) && /이번\s*달|이달|당월/.test(x)) return null;   // 이번 달 수출 · 내수 구성은 일간보고 값으로 답함
    var all = function (p) { var s = 0; rounds().forEach(function (r) { if (r[1] === Y && r[2] >= p.a && r[2] <= p.b) s += r[4]; }); return s; }, ex = /수출/.test(x), dm = /내수/.test(x), S = src('회원사 분석(수출 회원사 낙찰, ' + Y + '.01 ~ ' + T.last.replace(/-/g, '.') + ') · 출품 및 낙찰 추이');
    var R = P.slice(0, 6).map(function (p) { var z = qx_market_sm(v, T.rn, p), w = all(p); return { l: qx_market_pl(p, n), e: z.s, c: z.c, w: w, d: w - z.s }; }); if (R.some(function (r) { return !r.c || r.d < 0; })) return null;
    var av = function (s, c) { return '회차당 평균 ' + n0(qx_market_rd(s / c)) + '대(' + c + '개 회차)'; }, sh = function (a, w) { return '전사 낙찰 ' + n0(w) + '대의 ' + p1(a / w * 100); }; ST.ctx = { q: x };
    if (R.length > 1) return kp(Y + '년 ' + (dm && !ex ? '내수' : '수출') + ' 회원사 낙찰 비교', R.map(function (r) { var a = dm && !ex ? r.d : r.e; return [r.l, n0(a) + '대', '', av(a, r.c) + ' · ' + sh(a, r.w), 'nt']; })) + S;
    var r = R[0], K = [['수출 회원사 낙찰', n0(r.e) + '대', '', sh(r.e, r.w), 'nt'], ['내수 회원사 낙찰', n0(r.d) + '대', '', sh(r.d, r.w), 'nt']]; if (dm && !ex) K.reverse();
    var a = dm && !ex ? r.d : r.e; return kp(Y + '년 ' + r.l + ' ' + (ex && dm ? '수출 · 내수' : dm ? '내수' : '수출') + ' 낙찰', K.concat([['회차당 평균 ' + (dm && !ex ? '내수' : '수출') + ' 낙찰', n0(qx_market_rd(a / r.c)) + '대', '', r.c + '개 회차', 'nt']])) + S;
  }
  function qx_market_mrank(x) {   // 어느 달(분기 · 반기)에 많이 산 나라
    var T = qx_market_T('국가별 월별 낙찰'); if (!T || !/나라|국가|어디로/.test(x) || !(/순위|랭킹|top|상위|나라별|국가별/i.test(x) || HI.test(x)) || !/샀|산|사\s*[간갔]|낙찰|수출|나갔|나간|팔|순위|많/.test(x) || /차종|모델|회원사|바이어|권역|개국|수출액|중고차\s*수출|인천|팀|업체|규제|관세|비중|비율|적게|적은|낮은|늘|줄|증가|감소|재고|유찰|출품|공매|kai|주보|월보|일보|평균\s*낙찰\s*가|비싸|비싼|\d\s*\/\s*\d|작년|재작년|전년|20(?:1\d|2[0-5])\s*년|회원/i.test(x)) return null;
    var n = T.rn.length, P = qx_market_per(x, n); if (P.length !== 1) return null; var p = P[0], c = 0; for (var i = p.a; i <= p.b; i++) c += T.rn[i - 1];
    var R = T.rows.filter(function (r) { return !/미확정|기타/.test(r[0]); }).map(function (r) { var z = qx_market_sm(r.slice(5, 5 + n), T.rn, p); return [String(r[0]).replace(/\(.*\)/, '').trim(), z.s, z.v, r[2]]; }).sort(function (a, b) { return b[1] - a[1]; }), k = Math.min(10, +((x.match(/top\s*(\d+)|(\d+)\s*위|상위\s*(\d+)|(\d+)\s*개국/i) || []).slice(1).filter(Boolean)[0] || 5)); if (!R.length || !R[0][1]) return null; ST.ctx = { q: x };
    return '<p><b>' + T.year + '년 ' + qx_market_pl(p, n) + '에 가장 많이 산 나라는 ' + esc(R[0][0]) + '(' + n0(R[0][1]) + '대)이고, ' + R.slice(1, 3).map(function (r) { return esc(r[0]) + ' ' + n0(r[1]) + '대'; }).join(', ') + ' 순입니다.</b></p>' + table(['국가', '낙찰(대)', '회차당 평균 낙찰(대)', '올해 누적(대)'], R.slice(0, k)) + src('회원사 분석 국가별 탐색(수출 회원사 낙찰, ' + c + '개 회차)');
  }
  function qx_market_rgm(x) {   // 권역의 달 · 분기 · 반기 낙찰(중동 11월 낙찰) · 수출 회원사당 낙찰
    var T = qx_market_T('국가별 월별 낙찰'); if (!T || /규제|수입|관세|수출액|인천|왜|이유|원인|줄|감소|늘|증가|차종|재고|유찰|출품|공매|작년|재작년|전년|20(?:1\d|2[0-5])\s*년|비중|비율|순위|낙찰\s*가|평균\s*가|kai|팀|뉴스|기사|\d\s*\/\s*\d|\d\s*월\s*\d+\s*일|나라|국가/i.test(x)) return null;
    var n = T.rn.length, P = qx_market_per(x, n), S = src('회원사 분석 국가별 탐색(수출 회원사 낙찰, ' + T.year + '.01 ~ ' + T.last.replace(/-/g, '.') + ')'), s = x.replace(/중앙\s*아시아/g, 'CIS');
    if (/수출\s*(?:회원사|바이어)\s*(?:하나|한\s*(?:곳|개소|명|업체)|1\s*(?:개소|곳|명))?\s*당/.test(x) && !P.length) { ST.ctx = { q: x }; return kp('수출 회원사당 낙찰', [['회원사당 낙찰', n0(qx_market_rd(T.tot[0] / T.act)) + '대', '', T.year + '년 ' + qx_market_md(T.last) + '까지 누적', 'nt'], ['누적 낙찰', n0(T.tot[0]) + '대', '', '', 'nt'], ['낙찰 회원사', n0(T.act) + '개소', '', '', 'nt']]) + S; }
    var G = [['CIS/중앙아시아', /cis/i], ['중동', /중동/], ['유럽', /유럽/], ['아프리카', /아프리카/], ['미주', /미주|남미|북미|중남미/], ['아시아', /아시아/]].filter(function (g) { return g[1].test(s); }).map(function (g) { return g[0]; });
    if (!G.length || !P.length || P.length > 6 || G.length > 1 && P.length > 1 || !/낙찰|몇\s*대|샀|사\s*[간갔]|나갔|나간|수출|대수|회차\s*당/.test(x)) return null;
    var gv = function (g, p) { var v = []; for (var i = 0; i < n; i++) v.push(T.rows.reduce(function (t, r) { return t + (r[1] === g ? r[5 + i] : 0); }, 0)); return qx_market_sm(v, T.rn, p); }, K = []; ST.ctx = { q: x };
    G.forEach(function (g) { P.forEach(function (p) { var z = gv(g, p); K.push([(G.length > 1 ? g + ' ' : '') + qx_market_pl(p, n) + ' 낙찰', n0(z.s) + '대', '', '회차당 평균 ' + n0(z.v) + '대 · ' + z.c + '개 회차', 'nt']); }); });
    return kp(G.join(' · ') + ' 권역 · ' + T.year + '년 수출 회원사 낙찰', K, G.length === 1 ? '나라별 ' + T.rows.filter(function (r) { return r[1] === G[0] && !/미확정|기타/.test(r[0]); }).map(function (r) { return [String(r[0]).replace(/\(.*\)/, '').trim(), qx_market_sm(r.slice(5, 5 + n), T.rn, P[P.length - 1]).s]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3).map(function (z) { return z[0] + ' ' + n0(z[1]) + '대'; }).join(' · ') + (P.length > 1 ? '(' + qx_market_pl(P[P.length - 1], n) + ')' : '') : '') + S;
  }
  function qx_market_rsd(x) {   // 나라 · 기간 · 군더더기를 뺀 나머지 글(비면 '두바이 1월' · '알바니아 10월 대비 11월'처럼 낙찰을 물은 것으로 봄)
    var s = String(x); qx_market_CA.forEach(function (a) { s = s.replace(new RegExp(a[1].source, 'gi'), ' '); }); var T = qx_market_T('국가별 월별 낙찰'); T.rows.forEach(function (r) { var n = String(r[0]).replace(/\(.*\)/, '').trim(); if (n.length >= 2) s = s.replace(new RegExp(n.split('').join('\\s*'), 'g'), ' '); });
    return s.replace(/([1-4])\s*(?:\/\s*4\s*)?분기|상반기|하반기|\d{1,2}\s*월?\s*(?:~|-|부터|에서)\s*\d{1,2}\s*월|\d{1,2}\s*월|이번\s*달|이달|당월|(?:지난|저번|직전)\s*달|전월/g, ' ').replace(/대비|합계|합쳐서|합해서|총|비교(?:해\s*(?:줘|줄래|주세요))?|보다|어때\S*|어땠\S*|얼마\S*|알려\s*(?:줘|주세요)|보여\s*(?:줘|주세요)|차이|증감|변화|올해|\d{4}년|(?:이랑|랑|하고|과|와|은|는|의|에|엔|에는|도|을|를|요|좀)(?=\s|$|[?？!.])/g, ' ').replace(/[\s?？!.,·]/g, '');
  }
  function qx_market_cm(x) {
    var T = qx_market_T('국가별 월별 낙찰'); if (!T) return null;
    var C = qx_market_ctry(x), S = src('회원사 분석 국가별 탐색(수출 회원사 낙찰, ' + T.year + '.01 ~ ' + T.last.replace(/-/g, '.') + ')');
    if (!C.length) return qx_market_mrank(x) || qx_market_rgm(x) || qx_market_exptot(x);
    var kd = (x.match(/수입\s*차|국산\s*차|외제\s*차|전기차|하이브리드|디젤|경유|가솔린|휘발유|lpg|\d+\s*년\s*(?:이내|이하|이상|넘은|지난|된)|연식|\d*\s*년식/i) || [])[0], kn = kd && (/입|산|제\s*차/.test(kd) && /차$/.test(kd) && !/전기/.test(kd) ? '수입차와 국산차로' : /년|연식/.test(kd) ? '연식별로' : '유종별로');
    if (C.length === 1 && kd && (kn === '수입차와 국산차로' || /몇\s*대|샀|사\s*[가간갔]|산|팔|나갔|나가|낙찰/.test(x)) && !qx_market_anycar(x) && !/규제|관세|세금|금지|제한|재고|유찰|출품|kai|뉴스|기사|보내|보낼|통관|허가|가능|되나|돼|까지/i.test(x)) {   // 수입차 · 국산차 구분 값은 없음을 먼저 알리고 그 나라 낙찰로 답함
      var cr = ctable().rows.filter(function (r) { return cname(r) === C[0]; }); if (cr.length) { ST.ctx = { q: x }; return qx_market_nt('나라별 낙찰을 ' + kn + ' 나눈 값은 게시돼 있지 않아, ' + esc(C[0]) + ' 전체 수출 낙찰로 답합니다.') + ansCountryOne(cr, x, {}, ''); }
    }
    if (C.length === 1 && /작년|재작년|전년(?!\s*(?:대비|비교))|지난해|20(?:1\d|2[0-5])\s*년(?!식)/.test(x) && /낙찰|몇\s*대|샀|사\s*[간갔]|나갔|회차\s*당/.test(x) && !/올해|비교|대비|보다|유찰|재고|규제|수입|출품|kai|회원사|차종|순위|비중|평균\s*낙찰\s*가|왜|이유|원인|인천|수출액|뉴스|기사/i.test(x) && !qx_market_anycar(x)) {
      var cy = ctable().rows.filter(function (r) { return cname(r) === C[0]; }); if (cy.length) { ST.ctx = { q: x }; return qx_market_nt('국가별 낙찰은 ' + T.year + '년 자료만 게시돼 있어 ' + T.year + '년 누적으로 답합니다.') + ansCountryOne(cy, x, {}, ''); }
    }
    if (/유찰|재고|규제|수입|출품|kai|라이브|조건|팀|목표|작년|재작년|전년|20(?:1\d|2[0-5])\s*년|비중|비율|순위|차종|매출|이익|예상|예측|인천|수출액|뉴스|기사|왜|이유|원인/i.test(x)) return null;
    if (C[0] === '볼리비아' && C.length === 1) { if (!/낙찰|몇\s*대|회원사|샀|사\s*[간갔]|수출|실적|대수/.test(x)) return null; ST.ctx = { q: x }; return '<p><b>볼리비아는 회원사 분석의 국가별 낙찰에 따로 집계된 값이 없습니다.</b></p><p>회원사의 주요 수출국 기준 ' + T.rows.filter(function (z) { return !/미확정|기타/.test(z[0]); }).length + '개국만 게시돼 있습니다. 볼리비아 수입 조건은 "볼리비아 규제"로 물어봐 주세요.</p>' + src('회원사 분석 국가별 탐색(' + T.last.replace(/-/g, '.') + '까지)'); }
    var n = T.rn.length, PQ = qx_market_per(x, n), rd = qx_market_rd, day = /\d\s*\/\s*\d|\d\s*월\s*\d+\s*일/.test(x) && !/\/\s*4\s*분기/.test(x), dt = /낙찰|몇\s*대|샀|사\s*[간갔]|나갔|나간|팔|수출|대수|얼마|비교|대비|회차\s*당/.test(x) && !/규제|연식|관세/.test(x);
    if (C.length === 1 && /전월|(?:지난|저번|직전|이번)\s*달|이달|당월/.test(x) && /대비|비교|증감|보다|차이/.test(x) && !/\d\s*월|분기|반기/.test(x)) return null;   // 이번 달과 지난달 비교는 기존 국가 카드(회차당 평균 증감 · 최근 회차)로
    if (C.length > 1) {   // 여러 나라를 한 기간으로 비교
      var RR = C.map(qx_market_crow).filter(Boolean); if (RR.length < 2 || RR.length !== C.length || PQ.length !== 1 || day || !dt || /회원사|평균\s*낙찰\s*가|낙찰\s*가/.test(x) || qx_market_anycar(x)) return null; var p0 = PQ[0]; ST.ctx = { q: x };
      var L0 = RR.map(function (r, i) { var z = qx_market_sm(r.slice(5, 5 + n), T.rn, p0); return [C[i], z.s, z.v, r[2]]; }).sort(function (a, b) { return b[1] - a[1]; });
      return '<p><b>' + T.year + '년 ' + qx_market_pl(p0, n) + ' 수출 회원사 낙찰은 ' + L0.map(function (r) { return esc(r[0]) + ' ' + n0(r[1]) + '대'; }).join(', ') + '입니다.</b></p>' + table(['국가', '낙찰(대)', '회차당 평균 낙찰(대)', '올해 누적(대)'], L0) + S;
    }
    var r = qx_market_crow(C[0]); if (!r) return null;
    var pr = ctable().rows.filter(function (z) { return cname(z) === C[0]; })[0], pub = {}; if (pr && +lastDate().slice(5, 7) === n && T.last === lastDate()) { pub[n - 2] = pr[5]; pub[n - 1] = pr[6]; }   // 직전 달과 이번 달 회차당 평균은 게시된 값을 그대로 씀(0.5 반올림 차이 방지)
    var sm = function (p) { var z = qx_market_sm(mc, T.rn, p); if (p.a === p.b && pub[p.a - 1] != null) z.v = pub[p.a - 1]; return z; };
    var mc = r.slice(5, 5 + n), act = r[3], nm = C[0], ky = T.year + '년 ' + qx_market_md(T.last) + '까지';
    if (/(?:회원사|바이어|업체|딜러)\s*(?:하나|한\s*(?:곳|개소|명|군데|회사|업체)|1\s*(?:개소|곳|명))?\s*(?:당|마다)|한\s*(?:회원사|개소|곳|명|업체|바이어)\s*(?:당|에|이|마다)|회원사\s*평균(?!\s*낙찰\s*가)/.test(x) && !PQ.length && !day) { if (!act) return null; ST.ctx = { q: x }; return kp(nm + ' 회원사당 낙찰', [['회원사당 낙찰', n0(rd(r[2] / act)) + '대', '', '수출 회원사 전체 평균 ' + n0(rd(T.tot[0] / T.act)) + '대', 'nt'], ['누적 낙찰', n0(r[2]) + '대', '', ky, 'nt'], ['낙찰 회원사', n0(act) + '개소', '', '', 'nt']]) + S; }
    if (/평균\s*(?:낙찰\s*)?(?:가(?!져)|가격|단가|금액)(?![가-힣]*률)|낙찰\s*가(?!능|져)|평균\s*얼마에|얼마짜리/.test(x) && !qx_market_anycar(x)) { ST.ctx = { q: x }; return (PQ.length || day ? qx_market_nt('국가별 평균 낙찰가는 달이나 회차로 나눠 게시하지 않아 ' + T.year + '년 누적 평균으로 답합니다.') : '') + kp(nm + ' 수출 회원사 평균 낙찰가', [['평균 낙찰가', n0(r[4]) + '만원', '', '수출 회원사 전체 ' + n0(T.tot[1]) + '만원', 'nt'], ['누적 낙찰', n0(r[2]) + '대', '', ky, 'nt']]) + S; }
    if (/회원사|회원\s*수|개소|바이어/.test(x) || qx_market_anycar(x) || day) return null;
    var best = /(?:제일|가장|최다|최고)[^가-힣]*(?:많이|많은|잘)[^?]*(?:달|몇\s*월|언제)|(?:몇\s*월|어느\s*달|언제)[^?]*(?:제일|가장)/.test(x) && /샀|산|사\s*[간갔]|낙찰|팔/.test(x), tr = /월\s*별|매월|달마다|추이|추세|흐름/.test(x), per = /회차\s*당|평균/.test(x), pv = function (i) { return pub[i] != null ? pub[i] : T.rn[i] ? rd(mc[i] / T.rn[i]) : 0; };
    if (PQ.length >= 2) {
      if (!dt && qx_market_rsd(x)) return null; ST.ctx = { q: x }; var Z = PQ.slice(0, 6).map(function (p) { return [qx_market_pl(p, n), sm(p), p]; }), od = Z.length === 2 && Z[0][2].a > Z[1][2].a ? [Z[1], Z[0]] : Z;
      return kp(nm + ' · ' + T.year + '년 수출 회원사 낙찰', Z.map(function (z) { return per ? [z[0] + ' 회차당 평균 낙찰', n0(z[1].v) + '대', '', '합계 ' + n0(z[1].s) + '대 · ' + z[1].c + '개 회차', 'nt'] : [z[0] + ' 낙찰', n0(z[1].s) + '대', '', '회차당 평균 ' + n0(z[1].v) + '대 · ' + z[1].c + '개 회차', 'nt']; }), Z.length === 2 ? qx_market_cmp(od[0][1], od[1][1], od[0][0], od[1][0]) : '누적 ' + n0(r[2]) + '대') + S;
    }
    if (PQ.length === 1 && PQ[0].b > PQ[0].a) { var a = PQ[0].a, b = PQ[0].b, z = sm(PQ[0]); if (!dt && !tr && qx_market_rsd(x)) return null; ST.ctx = { q: x };
      return kp(nm + ' · ' + T.year + '년 ' + qx_market_pl(PQ[0], n) + ' 수출 회원사 낙찰', [['낙찰', n0(z.s) + '대', '', a + '~' + b + '월 ' + z.c + '개 회차', 'nt'], ['회차당 평균 낙찰', n0(z.v) + '대', '', '', 'nt'], ['누적 낙찰 대비', p1(z.s / r[2] * 100), '', '누적 ' + n0(r[2]) + '대', 'nt']]) + table0(['월', '낙찰(대)', '회차당 평균 낙찰(대)'], mc.slice(a - 1, b).map(function (v, i) { return [(a + i) + '월', v, pv(a + i - 1)]; })) + S; }
    if ((tr || best) && !PQ.length) { if (!/낙찰|수출|샀|산|사\s*[간갔]|팔|추이|월\s*별/.test(x)) return null; var bi = 0; mc.forEach(function (v, i) { if ((per || !best ? v / T.rn[i] : v) > (per || !best ? mc[bi] / T.rn[bi] : mc[bi])) bi = i; }); ST.ctx = { q: x };
      return '<p><b>' + esc(nm) + (best ? '가 가장 많이 산 달은 ' + (bi + 1) + '월(' + n0(mc[bi]) + '대, 회차당 평균 ' + n0(pv(bi)) + '대)입니다.' : ' 월별 회차당 낙찰은 ' + (bi + 1) + '월 ' + n0(pv(bi)) + '대가 가장 많고, 최근 ' + n + '월은 ' + n0(pv(n - 1)) + '대입니다.') + '</b></p>' + table0(['월', '회차(개)', '낙찰(대)', '회차당 평균 낙찰(대)'], (function (z) { return best ? z.sort(function (a, b) { return per ? b[3] - a[3] : b[2] - a[2]; }).slice(0, 3) : z; })(mc.map(function (v, i) { return [(i + 1) + '월', T.rn[i], v, pv(i)]; }))) + S; }
    if (PQ.length !== 1 || !dt && qx_market_rsd(x)) return null;
    if (/최근\s*회차/.test(x)) return null; ST.ctx = { q: x };
    var o = PQ[0].a, c1 = ['회차당 평균 낙찰', n0(pv(o - 1)) + '대', '', T.rn[o - 1] + '개 회차', 'nt'], c2 = [o + '월 낙찰', n0(mc[o - 1]) + '대', '', '누적 ' + n0(r[2]) + '대', 'nt'], nb = [o - 1, o + 1].filter(function (v) { return v >= 1 && v <= n; }).map(function (v) { return v + '월 ' + n0(pv(v - 1)) + '대'; }).join(' · ');
    return kp(nm + ' · ' + T.year + '년 ' + o + '월 수출 회원사 낙찰', per ? [c1, c2] : [c2, c1], '회차당 평균 낙찰 ' + n0(pv(o - 1)) + '대' + (nb ? '(' + nb + ')' : '')) + S;
  }

  /* ---------- ⑦ 최근 회차 차종별 낙찰 · 평균 낙찰가 ---------- */
  function qx_market_cars(x, T0) {   // 질문에 나온 차종 줄 모두(긴 이름부터 찾고, 찾은 글자는 지워 짧은 이름이 겹치지 않게 함)
    var T = T0 || qx_market_T('차종별 최근 회차 낙찰'), s = String(x), out = []; if (!T) return out;
    T.SL = T.SL || T.rows.map(function (r) { return [String(r[0]).replace(/\s/g, ''), r]; }).filter(function (z) { return z[0].length >= 2 && !/^(?:기타|미상)/.test(z[0]); }).sort(function (a, b) { return b[0].length - a[0].length; });
    T.SL.forEach(function (z) {
      var n = z[0], m = s.match(new RegExp('(^|[\\s\\S])' + n.split('').map(function (c) { return c.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&'); }).join('\\s*') + '([\\s\\S]|$)', 'i')); if (!m) return;
      var i0 = m.index + (m[1] || '').length, pre = s.slice(0, i0), i1 = m.index + m[0].length - (m[2] || '').length;
      if (/[가-힣a-z0-9]/i.test(m[1] || '') && !/(?:일|에|은|는|랑|과|와|하고|경매|회차|최근|올해|지난|\d)$/.test(pre)) return; if (/^[a-z0-9]/i.test(n) && /[a-z0-9]/i.test(m[1] || '')) return;
      if (/\d$/.test(n) && /^\s*월/.test(s.slice(i1))) return;
      if (/[a-z0-9]$/i.test(n) && /[a-z0-9]/i.test(m[2] || '')) return; if (/^\d+$/.test(n) && (/^\s*(?:년|대|만|원|회|개|월|일|km|cc|%|위|등)/i.test(s.slice(i1)) || /[\/.,]$/.test(pre))) return;
      if (n.length === 2 && /^[가-힣]{2}$/.test(n) && !/^(?:$|[^가-힣]|은|는|이|가|의|도|평|낙|출|최근|몇|수|유|랑|하|와|과|결|어때|어땠)/.test(s.slice(i1))) return;
      out.push([i0, z[1]]); s = s.slice(0, i0) + new Array(i1 - i0 + 1).join(' ') + s.slice(i1);
    });
    return out.sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return z[1]; });
  }
  function qx_market_car(x) { return qx_market_cars(x)[0] || null; }
  function qx_market_price(x) {
    var ap = /평균\s*(?:낙찰\s*)?(?:가(?!입|동)|가격|단가|금액)|낙찰\s*가(?:격)?\s*평균|평균\s*얼마에/.test(x), L = lastDate(), d = qx_market_md(L), l1 = qx_market_last(x), CS = qx_market_cars(x), car = CS[0] || null, pn = ''; if (car && ap && !qx_market_ctry(x).length && !/나라|국가|순위|어디/.test(x) && (l1 === 'x' || /\d\s*월(?!\s*\d)|분기|반기|작년|20\d\d\s*년(?!식)|이번\s*달|지난\s*달|누적|올해/.test(x))) { l1 = 'y'; x = x.replace(/(?:20\d\d\s*년(?!식)|올해|작년|누적|이번\s*달|지난\s*달|\d+\s*월(?!\s*\d)|[1-4]\s*분기|(?:상|하)반기)/g, ' '); pn = qx_market_nt('차종별 평균 낙찰가는 최근 회차(' + d + ' 경매)만 게시돼 있어 그 값으로 답합니다.'); } if (car && !l1 && /요즘|얼마에\s*(?:팔|낙찰|나가|나갔)|시세(?!.*(?:내려|떨어|올랐|오른|올라|변화|추이|전망))/.test(x)) l1 = 'y'; var uv = car && /유찰/.test(x) && l1 && !/재고|횟수|\d\s*회(?!차)|판정/.test(x);
    if (/출품\s*번호|기준\s*낙찰가|희망가|재고|후상담|공매|초회|연속|공급\s*부족|팀|업체|kai|라이브|조건|매칭|경매장|신규|재출품|목표|예상|예측|회원\s*부족|후보|점유|출품\s*영업|법인|매입|시너지|fc/i.test(x) || !uv && /유찰/.test(x) || l1 !== 'y' && /년식/.test(x) && !(car && ap) || l1 === 'x' && ap) return null;
    var T = qx_market_T('차종별 최근 회차 낙찰'), ex = /수출|바이어/.test(x), dm = /내수|국내|그\s*외/.test(x); if (T && T.last !== L) d = qx_market_md(T.last); var S = src('회원사 분석 ' + d + ' 경매 차량 분석(차종별)');
    if (car && (qx_market_ctry(x).length || /\d\s*월(?!\s*\d)|분기|반기|작년|20\d\d\s*년(?!식)|이번\s*달|지난\s*달|누적|올해|나라|국가|순위|어디/.test(x))) return null;
    var cp = car && (ap || l1 === 'y' && /낙찰\s*가(?!능)|얼마에|얼마짜리|가격|금액|시세/.test(x)), nm = car && String(car[0]), fz = car && (x.match(/하이브리드|디젤|경유|가솔린|휘발유|lpg|전기차?|(?:20\d\d|\d\d)\s*년식|무사고|사고차|트림/i) || [])[0], fn = fz && CS.every(function (r) { return String(r[0]).indexOf(fz) < 0; }) ? qx_market_nt(esc(fz) + '만 따로 나눈 값은 게시돼 있지 않아, ' + CS.map(function (r) { return esc(r[0]); }).join(' · ') + ' 전체 값으로 답합니다.') : ''; fn = pn + fn;
    var lr = function (r) { return r[1] ? r[2] / r[1] * 100 : 0; };
    if (cp && CS.length > 1) {   // 차종 여럿의 평균 낙찰가
      if (CS.every(function (r) { return r[4] == null; })) return null; ST.ctx = { q: x };
      return fn + '<p><b>' + d + ' 경매 평균 낙찰가는 ' + CS.slice(0, 5).map(function (r) { return esc(r[0]) + ' ' + (r[4] == null ? '없음(낙찰 0대)' : n0(r[4]) + '만원'); }).join(', ') + '입니다.</b></p>' + table(['차종', '평균 낙찰가(만원)', '낙찰(대)', '수출 회원사 평균 낙찰가(만원)', '그 외 회원 평균 낙찰가(만원)'], CS.slice(0, 5).map(function (r) { return [r[0], r[4] == null ? '-' : r[4], r[2], r[5] == null ? '-' : r[5], r[6] == null ? '-' : r[6]]; })) + S;
    }
    if (cp) {
      if (car[2] < 1 || car[4] == null) { ST.ctx = { q: x }; return '<p><b>' + esc(nm) + '는 ' + d + ' 경매 낙찰이 0대라 평균 낙찰가가 없습니다(출품 ' + n0(car[1]) + '대).</b></p>' + S; } ST.ctx = { q: x };   // 2026-12-27: 낙찰 5대 미만이면 '자료 없음'으로 답하던 것(139종 중 92종) → 값과 대수를 함께 보여 줌
      var c0 = ['평균 낙찰가', n0(car[4]) + '만원', '', '낙찰 ' + n0(car[2]) + '대', 'nt'], c1 = car[5] != null ? ['수출 회원사', n0(car[5]) + '만원', '', '낙찰 ' + n0(car[3]) + '대', 'nt'] : null, c2 = car[6] != null ? ['그 외 회원(내수)', n0(car[6]) + '만원', '', '낙찰 ' + n0(car[2] - car[3]) + '대', 'nt'] : null;
      return fn + kp(car[0] + ' 평균 낙찰가 · ' + d + ' 경매', (ex || dm ? [c1, c2, c0] : [c0, c1, c2]).filter(Boolean), (car[2] < 5 ? '낙찰이 ' + n0(car[2]) + '대뿐이라 참고용입니다. ' : '') + '게시 자료에는 최근 회차 평균만 있고, 차량별 낙찰가와 차종별 연간 평균 · 시세는 없습니다') + S;
    }
    if (l1 === 'x' && !car) return null;
    if (!car && T && l1 === 'y' && /차종|모델/.test(x) && (HI.test(x) || /비싸|비싼/.test(x)) && !/나라|국가|수입차|국산/.test(x)) {
      var TT = T.rows.slice(), pk = ap || /비싸|비싼|낙찰\s*가/.test(x), kx, tt;
      if (pk) { TT = TT.filter(function (r) { return r[2] >= 5 && r[4] != null; }).sort(function (a, b) { return b[4] - a[4]; }); if (!TT.length) return null; ST.ctx = { q: x }; return '<p><b>' + d + ' 경매에서 평균 낙찰가가 가장 높은 차종은 ' + esc(TT[0][0]) + '(' + n0(TT[0][4]) + '만원)입니다.</b></p>' + table(['차종', '평균 낙찰가(만원)', '낙찰(대)'], TT.slice(0, 5).map(function (r) { return [r[0], r[4], r[2]]; })) + qx_market_nt('낙찰 5대 이상 차종만 비교했습니다.') + S; }
      if (/낙찰\s*[률율]/.test(x)) { TT = TT.filter(function (r) { return r[1] >= 10; }).sort(function (a, b) { return lr(b) - lr(a); }); if (!TT.length) return null; ST.ctx = { q: x }; return '<p><b>' + d + ' 경매에서 낙찰률이 가장 높은 차종은 ' + esc(TT[0][0]) + '(' + p1(lr(TT[0])) + ')입니다.</b></p>' + table(['차종', '낙찰률(%)', '출품(대)', '낙찰(대)'], TT.slice(0, 5).map(function (r) { return [r[0], lr(r), r[1], r[2]]; }), [0, 'p', 0, 0]) + qx_market_nt('출품 10대 이상 차종만 비교했습니다.') + S; }
      kx = ex ? 3 : /팔|낙찰|나간|나갔/.test(x) ? 2 : /나온|나왔|출품/.test(x) ? 1 : 0; if (!kx) return null; TT.sort(function (a, b) { return b[kx] - a[kx]; }); ST.ctx = { q: x };
      tt = kx === 1 ? '가장 많이 출품된 차종은 ' : (ex ? '수출 회원사가 ' : '') + '가장 많이 낙찰된 차종은 ';
      return '<p><b>' + d + ' 경매에서 ' + tt + esc(TT[0][0]) + '(' + n0(TT[0][kx]) + '대)입니다.</b></p>' + table(['차종', '출품(대)', '낙찰(대)', '수출 회원사 낙찰(대)'], TT.slice(0, 5).map(function (r) { return [r[0], r[1], r[2], r[3]]; })) + S;
    }
    var bareq = l1 && !x.replace(/(1[0-2]|[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|0?[1-9])\s*일?|(?:최근|마지막|이번|저번|지난번?)\s*(?:경매|회차)/g, ' ').replace(new RegExp(CS.map(function (r) { return String(r[0]).replace(/\s/g, '').split('').map(function (c) { return c.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&'); }).join('\\s*'); }).join('|') || '(?!)', 'gi'), ' ').replace(/(?:이랑|랑|하고|과|와|은|는|요|에|의|도)(?=\s|$|[?？!.])|[\s?？!.,·]/g, '');
    if (car && (l1 && (bareq || uv || /낙찰|출품|몇\s*대|팔|나와|나온|나왔|비중|실적|결과|성적|성사율|어때|어땠|대수|비교/.test(x)) || !l1 && /낙찰\s*[률율]/.test(x))) {
      ST.ctx = { q: x }; var nx = l1 === 'x' ? qx_market_nt('차종별 출품 · 낙찰은 최근 회차(' + d + ')만 게시돼 있어 그 값으로 답합니다.') : '';
      if (CS.length > 1) {   // 차종 여럿은 한 표로
        var kq = /낙찰\s*[률율]|성사율/.test(x) ? 3 : uv ? 5 : /출품|나와|나온|나왔/.test(x) && !/낙찰|팔/.test(x) ? 1 : 2, RW = CS.slice(0, 8).map(function (r) { return [r[0], r[1], r[2], lr(r), r[3], r[1] - r[2]]; }), lb = ['', '출품', '낙찰', '낙찰률', '', '유찰'][kq], ft = function (r) { return kq === 3 ? p1(r[3]) : n0(r[kq]) + '대'; }, tp = RW.slice().sort(function (a, b) { return b[kq] - a[kq]; });
        var od = [0, kq].concat([1, 2, 3, 4].filter(function (i) { return i !== kq; })), cl = ['차종', '출품(대)', '낙찰(대)', '낙찰률(%)', '수출 회원사 낙찰(대)', '유찰(대)'];
        return nx + fn + '<p><b>' + d + ' 경매 ' + lb + '은 ' + RW.map(function (r) { return esc(r[0]) + ' ' + ft(r); }).join(', ') + '입니다.' + (/더|뭐가|누가|어느|어떤|비교/.test(x) && tp[0][kq] !== tp[1][kq] ? ' ' + esc(tp[0][0]) + (kq === 3 ? '의 낙찰률이 더 높습니다.' : '가 더 많습니다.') : '') + '</b></p>' + table(od.map(function (i) { return cl[i]; }), RW.map(function (r) { return od.map(function (i) { return r[i]; }); }), od.map(function (i) { return i === 3 ? 'p' : 0; })) + S;
      }
      var K = [['출품', n0(car[1]) + '대', '', '', 'nt'], ['낙찰', n0(car[2]) + '대', '', '', 'nt'], ['낙찰률', p1(lr(car)), '', '', 'nt']]; if (/낙찰\s*[률율]|성사율/.test(x)) K = [K[2], K[0], K[1]]; else if (/팔|낙찰/.test(x) && !/출품|나와|나온|나왔/.test(x)) K = [K[1], K[0], K[2]]; if (uv) K.unshift(['유찰', n0(car[1] - car[2]) + '대', '', '', 'nt']);
      if (car[2]) K.push(ex && dm ? ['수출 회원사 · 그 외 회원 낙찰', n0(car[3]) + '대 · ' + n0(car[2] - car[3]) + '대', '', '수출 회원사 비중 ' + p1(car[3] / car[2] * 100), 'nt'] : ['수출 회원사 비중', p1(car[3] / car[2] * 100), '', '낙찰 ' + n0(car[3]) + '대', 'nt']); if (car[4] != null) K.push(['평균 낙찰가', n0(car[4]) + '만원', '', '', 'nt']);
      return nx + fn + kp(car[0] + ' · ' + d + ' 경매', K, (l1 ? '' : '최근 회차 기준') + (car[7] ? (l1 ? '' : ' · ') + '주요 구매국 ' + car[7].replace(/\(CIS\)/, '') + ' ' + n0(car[8]) + '대' : '')) + S;
    }
    var bz = !car && !ap && l1 === 'y' && !/낙찰\s*가|금액|가격|차종|모델|순위|비중|비율|종류/.test(x) && /낙찰|팔[리렸린]|출품|몇\s*대|나[온왔]/.test(x) && (x.match(/벤츠|bmw|아우디|폭스바겐|볼보|렉서스|도요타|토요타|혼다|테슬라|포르쉐|랜드로버|제네시스|쌍용|르노|쉐보레|전기차|하이브리드|디젤|경유|lpg|가솔린|휘발유|수입\s*차|국산\s*차/i) || [])[0], lr0 = bz && rounds()[rounds().length - 1];
    if (bz && !qx_market_ctry(x).length) { ST.ctx = { q: x }; return qx_market_nt(esc(bz) + '만 따로 나눈 값은 게시돼 있지 않아 그 회차 전체 실적으로 답합니다. 차종 이름(예: 쏘렌토)으로 물으면 그 차종 값을 보여 드립니다.') + ansRound(lr0, parse(qx_market_md(lr0[0]) + ' 회차')); }
    if (!ap || car || qx_market_ctry(x).length || !(ex || dm || l1 === 'y') || /차종|모델|나라|국가|차군|연식|수입차|국산|suv|경차|전기차|디젤|경유|가솔린|휘발유|하이브리드|lpg|화물|승합|대형|중형|소형|사고|등급|트럭|버스|브랜드|벤츠|bmw|현대|기아/i.test(x)) return null;
    var DL = linesOf('회원사 분석'), i = DL.findIndex(function (l) { return /^평균 낙찰가\s*\(수출 회원사\)$/.test(l); }), a = i >= 0 && (DL[i + 1] || '').match(/^([\d,]+)만원/), b = i >= 0 && (DL.slice(i + 1, i + 4).join(' ').match(/그 외 회원 ([\d,]+)만원/)), G = qx_market_T('국가별 월별 낙찰'), M = qx_market_T('회원사별 낙찰'), ca = G && G.tot[1], cb = M && M.meta['내수'][2], mo = (x.match(/(1[0-2]|[1-9])\s*월(?!\s*\d)/) || [])[1];
    if (mo && M && M.pm) { var pe = M.pm['수출'][mo - 1], pd = M.pm['내수'][mo - 1]; if (!pe || !pd) return null; ST.ctx = { q: x }; var z = [['수출 회원사', n0(pe) + '만원', '', '누적 평균 ' + n0(ca) + '만원', 'nt'], ['내수 회원사', n0(pd) + '만원', '', '누적 평균 ' + n0(cb) + '만원', 'nt']]; return kp(M.year + '년 ' + mo + '월 평균 낙찰가', dm && !ex ? [z[1], z[0]] : z) + src('회원사 분석 월별 평균 낙찰가(수출 · 내수 화면)'); }
    if (!a || !b || /분기|반기|작년|20\d\d\s*년/.test(x) && !/올해/.test(x)) return null; ST.ctx = { q: x };
    var cum = /누적|올해|평소|전체/.test(x) || !l1, kE = cum && ca ? ['수출 회원사', n0(ca) + '만원', '', d + ' 경매 ' + a[1] + '만원', 'nt'] : ['수출 회원사', a[1] + '만원', '', ca ? '올해 누적 ' + n0(ca) + '만원' : '', 'nt'], kD = cum && cb ? ['내수 회원사', n0(cb) + '만원', '', d + ' 경매 ' + b[1] + '만원', 'nt'] : ['그 외 회원(내수)', b[1] + '만원', '', cb ? '올해 누적 ' + n0(cb) + '만원' : '', 'nt'];
    return kp((cum ? lastDate().slice(0, 4) + '년 누적(' + d + '까지)' : d + ' 경매') + ' 평균 낙찰가', dm && !ex ? [kD, kE] : [kE, kD]) + src('회원사 분석 ' + d + ' 경매 차량 분석 · 수출 · 내수 회원사 전체 평균 낙찰가');
  }

  /* ---------- ⑧ 내수 회원사 규모 그룹 · 낙찰이 끊긴 회원사 ---------- */
  function qx_market_grp(x) {
    if (!/회원사|그룹|[A-D]\s*급/i.test(x) || /공매|매칭|매치|비활성|명부|신규|탈퇴|총\s*회원|나라|국가|권역|차종|재고|유찰|kai/i.test(x)) return null;
    var DL = linesOf('회원사 분석'), t = DL.join('\n'), S = src('회원사 분석 내수 화면 규모 그룹(최근 3개월 낙찰 기준)'), dm = /내수|국내/.test(x), ex = /수출|바이어/.test(x), off = /(?:끊|멈|이탈|안\s*(?:사|산)|미\s*낙찰|낙찰\s*(?:이|이력)?\s*없)/.test(x);
    var G = {}; DL.forEach(function (l) { var m = l.match(/^([A-D]) (\d+대 이상|\d+~\d+대) (월 \S+대(?: \S+)?) ([\d,]+) ([\d,]+) ([\d,]+)$/); if (m) G[m[1]] = [m[4], m[5], m[6], m[2], m[3]]; m = l.match(/^최근 3개월 미낙찰 0대 - ([\d,]+) 0 ([\d,]+)$/); if (m) G.X = [m[1], '0', m[2], '0대', '-']; });
    var tt = t.match(/^합계 ([\d,]+) ([\d,]+) ([\d,]+)$/m), pr = t.match(/최근 3개월\(([\d\/]+~[\d\/]+), (\d+)회차\)/), pt = pr ? pr[1].replace('~', ' ~ ') : '최근 3개월'; if (!G.A || !tt) return null;
    if (off && (dm || !ex) && /회원사/.test(x) && /몇|개소|얼마|곳/.test(x)) { if (!G.X || !dm && !/3\s*개월|끊|이탈/.test(x)) return null; ST.ctx = { q: x };
      return kp('최근 3개월 낙찰이 끊긴 내수 회원사', [['내수 회원사', G.X[0] + '개소', '', '전체 ' + tt[1] + '개소 중', 'nt'], ['올해 누적 낙찰', G.X[2] + '대', '', pt + ' 낙찰 0대', 'nt']], (t.match(/^최근 3개월 미낙찰은 .*$/m) || [''])[0]) + S; }
    var eg = ex && !dm && x.match(/([A-D])\s*(?:그룹|등급|급)/i), e0 = eg && t.match(/회원사 그룹 구성\s*\(([\d,]+)개소\)([\s\S]{0,220}?)미낙찰 [\d,]+/), e1 = e0 && e0[2].match(new RegExp('^' + eg[1].toUpperCase() + '(?: (월 [\\d~,]+대(?: 이상| 미만)?))? ([\\d,]+)(?:개소)?$', 'm'));   // 수출 회원사 그룹
    if (e1 && /몇|개소|회원사\s*수|얼마/.test(x)) { ST.ctx = { q: x }; return kp('수출 회원사 ' + eg[1].toUpperCase() + ' 그룹', [['수출 회원사', e1[2] + '개소', '', '수출 회원사 ' + e0[1] + '개소 중', 'nt']], '그룹 = 최근 3개월(13개 회차) 낙찰의 월평균 대수' + (e1[1] ? ' · ' + eg[1].toUpperCase() + ' = ' + e1[1] : '')) + src('회원사 분석 수출 화면 회원사 그룹 구성'); }
    if (!dm || ex) return null;
    var g = x.match(/([A-D])\s*(?:그룹|등급|급)/i), five = /월\s*5\s*대\s*이상/.test(x) && t.match(/월 5대 이상 회원사\n([\d,]+)개소\n내수 낙찰의 ([\d.]+)%/);
    if (five) { ST.ctx = { q: x }; return kp('월 5대 이상 사는 내수 회원사', [['내수 회원사', five[1] + '개소', '', '전체 ' + tt[1] + '개소 중', 'nt'], ['내수 낙찰 비중', five[2] + '%', '', '', 'nt']], 'A 그룹 ' + G.A[0] + '개소 + B 그룹 ' + G.B[0] + '개소') + S; }
    var mn = +((x.match(/월\s*(?:평균\s*)?(\d+)\s*대\s*(?:이상|넘)/) || [])[1] || 0); var gk = mn && ['A', 'B', 'C', 'D'].filter(function (z) { return G[z] && G[z][4].indexOf('월 ' + mn + '대 이상') === 0; })[0]; if (!g && gk) g = [0, gk];
    if (mn && !gk && !g) { ST.ctx = { q: x }; return '<p><b>내수 회원사를 월 ' + n0(mn) + '대 이상으로 나눈 값은 게시돼 있지 않습니다.</b></p><p>게시된 기준은 A 그룹(' + G.A[4] + ') ' + G.A[0] + '개소, B 그룹(' + G.B[4] + ') ' + G.B[0] + '개소, C 그룹(' + G.C[4] + ') ' + G.C[0] + '개소입니다.</p>' + S; }
    if (g) { var k = g[1].toUpperCase(), v = G[k]; if (!v) return null; ST.ctx = { q: x }; return kp('내수 회원사 ' + k + ' 그룹(' + v[4] + ')', [['회원사', v[0] + '개소', '', '내수 ' + tt[1] + '개소 중', 'nt'], ['올해 누적 낙찰', v[2] + '대', '', '내수 낙찰의 ' + p1(qx_market_num(v[2]) / qx_market_num(tt[3]) * 100), 'nt'], ['최근 3개월 낙찰', v[1] + '대', '', pt, 'nt']], '최근 3개월 낙찰 ' + v[3] + ' 회원사') + S; }
    if (/그룹\s*(?:별|구성|현황|나눠|분포)|규모\s*별/.test(x)) { ST.ctx = { q: x }; return '<p><b>내수 회원사 ' + tt[1] + '개소 중 월 20대 이상 사는 A 그룹은 ' + G.A[0] + '개소, 최근 3개월 낙찰이 없는 회원사는 ' + (G.X ? G.X[0] : '-') + '개소입니다.</b></p>' + table0(['그룹', '최근 3개월 낙찰', '회원사(개소)', '최근 3개월 낙찰 합계(대)', '올해 누적 낙찰(대)'], ['A', 'B', 'C', 'D', 'X'].filter(function (k) { return G[k]; }).map(function (k) { return [k === 'X' ? '최근 3개월 미낙찰' : k + '(' + G[k][4] + ')', G[k][3], qx_market_num(G[k][0]), qx_market_num(G[k][1]), qx_market_num(G[k][2])]; }).concat([['합계', '', qx_market_num(tt[1]), qx_market_num(tt[2]), qx_market_num(tt[3])]])) + S; }
    if (/회원사\s*당/.test(x)) { ST.ctx = { q: x }; var a = qx_market_num(tt[3]) / qx_market_num(tt[1]); return kp('내수 회원사당 낙찰', [['회원사당 낙찰', n0(Math.floor(a + 0.5)) + '대', '', '올해 누적', 'nt'], ['내수 회원사', tt[1] + '개소', '', '', 'nt'], ['누적 낙찰', tt[3] + '대', '', '', 'nt']]) + S; }
    return null;
  }

  /* ---------- ⑨ 추이: 출품 규모별 낙찰률 · 신규 출품 비중(연도별) · 신규 / 재출품 낙찰률 ---------- */
  /* 회차 조건(출품 · 낙찰 · 유찰 · 신규 출품 · 재출품 대수, 낙찰률)별 회차 수와 낙찰률. 숫자 바로 앞 낱말로 무엇의 조건인지 정함 */
  function qx_market_cond(x) {
    var N = '(\\d(?:\\.\\d)?\\s*천(?:\\s*\\d\\s*백)?|\\d{3,4})', s = x.replace(/(\d),(?=\d{3})/g, '$1'), re = new RegExp(N + '\\s*대?\\s*(이상|초과|넘|미만|이하|안\\s*되|못\\s*되|밑|아래|보다\\s*(?:많|적)|(?:~|에서|부터|-)\\s*' + N + '\\s*대?\\s*(미만|이하|사이)?)|(\\d{2}(?:\\.\\d)?)\\s*(?:%|프로|퍼센트)\\s*(이상|초과|넘|미만|이하|안\\s*되|못\\s*되|밑|아래)', 'g'), out = [], m, last = '', at = 0;
    var nv = function (t) { var z = t.replace(/\s/g, ''), a = z.match(/^([\d.]+)천(?:(\d)백)?$/); return a ? Math.round(+a[1] * 1000) + (a[2] ? +a[2] * 100 : 0) : +z; }, MT = /신규\s*(?:출품)?|재\s*출품|낙찰\s*[률율]|출품|낙찰|유찰|팔|나[오온왔]/g, key = function (t) { return /신규/.test(t) ? 'new' : /^재/.test(t) ? 're' : /[률율]$/.test(t) ? 'p' : /출품|나[오온왔]/.test(t) ? 'n' : /유찰/.test(t) ? 'u' : 'w'; };
    while ((m = re.exec(s))) {
      if (/\d/.test(s.charAt(m.index - 1))) continue;
      var pre = s.slice(at, m.index).match(MT) || [], aft = s.slice(m.index + m[0].length).match(/^\s*(?:은|는|으로|인|로)?\s*(신규|재\s*출품|출품|낙찰(?!\s*[률율])|유찰|팔|나[오온왔])/), k = pre.length ? key(pre[pre.length - 1]) : aft && !last ? key(aft[1]) : last; at = m.index + m[0].length;
      if (m[5]) { if (k !== 'p' && !out.some(function (c) { return c.k === 'p'; })) return null; k = 'p'; } else if (k === 'p') k = aft ? key(aft[1]) : /출품/.test(s) ? 'n' : ''; if (!k) return null; if (k !== 'p') last = k;
      var a = m[5] ? +m[5] : nv(m[1]), op = m[5] ? m[6] : m[2], b = m[3] ? nv(m[3]) : 0, un = m[5] ? '%' : '대', L = { n: '출품', w: '낙찰', u: '유찰', 'new': '신규 출품', re: '재출품', p: '낙찰률' }[k];
      if (!m[5] && (a < (k === 'n' ? 1000 : 300) || a > 3000)) return null;
      if (b) { if (b <= a) return null; var inc = m[4] === '미만' ? b - 1 : b; out.push({ k: k, lo: a, hi: inc, t: L + ' ' + n0(a) + '~' + n0(b) + un + (m[4] === '미만' ? ' 미만' : ''), f: (function (a, i) { return function (v) { return v >= a && v <= i; }; })(a, inc) }); }
      else if (/이상|초과|넘|많/.test(op)) { var gt = /초과|많/.test(op); out.push({ k: k, lo: a, hi: 1e9, t: L + ' ' + n0(a) + un + (gt ? ' 초과' : ' 이상'), f: (function (a, g) { return function (v) { return g ? v > a : v >= a; }; })(a, gt) }); }
      else { var le = /이하/.test(op); out.push({ k: k, lo: -1, hi: a, t: L + ' ' + n0(a) + un + (le ? ' 이하' : ' 미만'), f: (function (a, g) { return function (v) { return g ? v <= a : v < a; }; })(a, le) }); }
    }
    return out.length && out.length <= 3 ? out : null;
  }
  function qx_market_trend(x) {
    if (/년식|처음\s*출품|초회|팀|fc|시너지|법인|플랫폼|출품\s*영업|후상담|공매|매칭|재고|회원|차종|업체|목표|예상|예측|kai|경매장|매출|이익/i.test(x)) return null;
    var R = rounds(), rg = R[0][0].slice(0, 7).replace('-', '.') + ' ~ ' + R[R.length - 1][0].replace(/-/g, '.'), NW = qx_market_T('회차별 신규 출품 전 기간'), NM = {}; if (NW) NW.rows.forEach(function (r) { NM[r[0]] = r; });
    var CD = /낙찰|회차|경매|평균|몇\s*번|날|적\s*(?:이\s*)?(?:있|없)/.test(x) && !/\d\s*[\/월]\s*\d|다음|이번|지난(?!해)|오늘|내일|넘을까|될까|나라|국가|수출|내수|차량|희망가|기준\s*낙찰가/.test(x) ? qx_market_cond(x) : null;
    if (CD) {
      if (CD.some(function (c) { return c.k === 'new' || c.k === 're'; }) && !R.every(function (r) { return NM[r[0]]; })) return null;   // 회차별 신규 출품이 없으면 넘김
      var val = function (r, k) { return k === 'n' ? r[3] : k === 'w' ? r[4] : k === 'u' ? r[3] - r[4] : k === 'p' ? r[5] : k === 'new' ? NM[r[0]][3] : r[3] - NM[r[0]][3]; };
      var Y = /올해|금년/.test(x) ? LYR() : /재작년/.test(x) ? LYR() - 2 : /작년|지난해|전년/.test(x) ? LYR() - 1 : +((x.match(/(20\d\d)\s*년/) || [])[1] || 0), B = Y ? R.filter(function (r) { return +r[1] === Y; }) : R, pe = Y ? Y + '년' : rg; if (!B.length) return null;
      var sS = src('출품 및 낙찰 추이(회차별 실적, 낙찰취소 반영 공식 값)'), pick = function (cs) { return B.filter(function (r) { return cs.every(function (c) { return c.f(val(r, c.k)); }); }); };
      var opp = CD.length === 2 && CD[0].k === CD[1].k && (CD[0].lo >= CD[1].hi || CD[1].lo >= CD[0].hi || CD[0].lo > 0 && CD[1].lo > 0);   // 겹치지 않는 두 조건 = 두 묶음 비교
      ST.ctx = { q: x };
      if (opp) { var G = CD.map(function (c) { var s = sum(pick([c])); return [c.t, s.c, s.c ? s.p : 0, s.c ? Math.round(s.n / s.c) : 0, s.c ? Math.round(s.w / s.c) : 0]; }); return '<p><b>' + esc(pe) + ' 낙찰률은 ' + G.map(function (g) { return g[0] + ' 회차 ' + (g[1] ? p1(g[2]) + '(' + g[1] + '개 회차)' : '해당 없음'); }).join(', ') + '입니다.</b></p>' + table(['조건', '회차(개)', '낙찰률(%)', '평균 출품(대)', '평균 낙찰(대)'], G, [0, 0, 'p', 0, 0]) + sS; }
      var lb = CD.map(function (c, i) { return i && CD[i - 1].k === c.k ? c.t.replace(/^(?:신규 출품|재출품|출품|낙찰률|낙찰|유찰) /, '') : c.t; }).join(' '), PK = pick(CD), Q = B.filter(function (r) { return PK.indexOf(r) < 0; }), s1 = sum(PK), s2 = sum(Q);
      if (!s1.c) return '<p><b>' + esc(pe) + ' 회차 중 ' + esc(lb) + '인 회차는 없습니다.</b></p>' + sS;
      var k1 = ['낙찰률', p1(s1.p), '', s2.c ? '그 밖의 ' + s2.c + '개 회차 ' + p1(s2.p) : '', 'nt'], k2 = ['해당 회차', s1.c + '개 회차', '', '전체 ' + B.length + '개 회차 중', 'nt'], rest = [['평균 출품', n0(Math.round(s1.n / s1.c)) + '대', '', '', 'nt'], ['평균 낙찰', n0(Math.round(s1.w / s1.c)) + '대', '', s2.c ? '그 밖 ' + n0(Math.round(s2.w / s2.c)) + '대' : '', 'nt']], cnt = /몇\s*(?:번|회|개)|횟수|적\s*(?:이\s*)?(?:있|없)/.test(x) && !/낙찰\s*[률율](?!\s*\d)/.test(x) || CD.some(function (c) { return c.k === 'p'; }) || !/낙찰\s*[률율]|성사율|평균|회차\s*당/.test(x);
      return kp(lb + ' 회차 · ' + pe, (cnt ? [k2, k1] : [k1, k2]).concat(rest)) + (/언제|어느\s*(?:회차|날)|(?:넘은|넘는|이상인?|초과한?)\s*날|날짜|목록|보여|적\s*(?:이\s*)?있/.test(x) ? table0(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], PK.slice(-10).reverse().map(function (r) { return [r[0].replace(/-/g, '.'), r[3], r[4], r[5]]; }), [0, 0, 0, 'p']) + (PK.length > 10 ? qx_market_nt('최근 10개 회차만 표시했습니다.') : '') : '') + sS;
    }
    var DL = linesOf('출품 및 낙찰 추이'), t = DL.join('\n');
    if (/출품\S*\s*(?:대수\S*\s*)?(?:많|늘|커|적|줄)/.test(x) && /낙찰\s*[률율]\S*\s*(?:이|은|도|가)?\s*(?:떨어|낮|내려|높|올라|오르|좋|나빠|줄|영향|관계)|낙찰\s*[률율].*(?:관계|영향)|상관/.test(x) && !/왜|이유|원인|회차\s*(?:알려|보여)|\d\s*[\/월]|순위/.test(x) || /출품.*낙찰.*상관\s*관계|상관\s*(?:관계|계수)/.test(x) && /출품|낙찰/.test(x) || /출품\S*\s*(?:1|한)\s*대\S*\s*(?:더\s*)?(?:늘|증가|나오)/.test(x) && /낙찰/.test(x)) {
      var Z = t.match(/출품 [\d,~]+대 (?:미만|이상)?\s*\d+개 회차\n평균 출품 [\d,]+대\n평균 낙찰 [\d,]+대 · 낙찰률 [\d.]+%|출품 [\d,]+~[\d,]+대\s*\d+개 회차\n평균 출품 [\d,]+대\n평균 낙찰 [\d,]+대 · 낙찰률 [\d.]+%/g), co = (t.match(/^낙찰대수와의 상관계수는.*$/m) || [''])[0]; if (!Z || Z.length < 2) return null;
      var V = Z.map(function (z) { var q = z.match(/^출품 (.*?대(?: 미만| 이상)?)\s*(\d+)개 회차\n평균 출품 ([\d,]+)대\n평균 낙찰 ([\d,]+)대 · 낙찰률 ([\d.]+)%/); return q ? [q[1], +q[2], qx_market_num(q[3]), qx_market_num(q[4]), +q[5]] : null; }).filter(Boolean), v0 = V[0], v9 = V[V.length - 1]; if (V.length < 2) return null; ST.ctx = { q: x };
      if (co && /신규|재\s*출품|상관/.test(x)) return '<p><b>' + esc(co) + '</b></p>' + table0(['회차당 출품', '회차(개)', '평균 출품(대)', '평균 낙찰(대)', '낙찰률(%)'], V, [0, 0, 0, 0, 'p']) + src('출품 및 낙찰 추이(' + rg + ')');
      return '<p><b>출품이 많은 회차일수록 낙찰률은 ' + (v9[4] < v0[4] ? '낮고' : '높고') + ' 평균 낙찰대수는 ' + (v9[3] > v0[3] ? '많았습니다' : '적었습니다') + '. 회차당 출품 ' + v0[0] + '일 때 ' + p1(v0[4]) + ', ' + v9[0] + '일 때 ' + p1(v9[4]) + '입니다.</b></p>' + table0(['회차당 출품', '회차(개)', '평균 출품(대)', '평균 낙찰(대)', '낙찰률(%)'], V, [0, 0, 0, 0, 'p']) + (co ? '<p>' + esc(co) + '</p>' : '') + src('출품 및 낙찰 추이(' + rg + ')');
    }
    if (!/신규|재\s*출품/.test(x)) return null;
    /* 신규 · 재출품 낙찰률(전 기간) */
    if (/낙찰\s*[률율]/.test(x) && !/비중|비율|\d\s*[\/월]\s*|20\d\d|올해|작년|이번|지난|최근\s*(?:회차|경매)|\d\s*(?:회|차)|차수|주보|일보|월보|유찰|왜|이유/.test(x) && (/신규/.test(x) || /재\s*출품/.test(x) && /신규|비교|전체|기간|평균/.test(x))) {
      var A = t.match(/^신규 출품 · ([\d,]+) · ([\d,]+) · ([\d.]+)%/m), C = t.match(/^재출품 · ([\d,]+) · ([\d,]+) · ([\d.]+)%/m); if (!A || !C) return null; ST.ctx = { q: x };
      return kp('신규 출품 · 재출품 낙찰률(' + rg + ', ' + R.length + '개 회차)', [['신규 출품 낙찰률', A[3] + '%', '', '출품 ' + A[1] + ' · 낙찰 ' + A[2] + '대', 'nt'], ['재출품 낙찰률', C[3] + '%', '', '출품 ' + C[1] + ' · 낙찰 ' + C[2] + '대', 'nt']], '신규 출품이 ' + (qx_market_num(A[3]) - qx_market_num(C[3])).toFixed(1) + '%p 높음') + src('출품 및 낙찰 추이(신규 출품 · 재출품 낙찰률)');
    }
    /* 연도별 신규 출품 비중 */
    if (!/비중|비율|퍼센트|몇\s*프로|%/.test(x) || /낙찰\s*[률율]|\d\s*월|\d\s*\/\s*\d|분기|반기|이번\s*(?:주|달|경매|회차)|지난\s*(?:주|달|경매|회차)|최근|주보|일보|월보/.test(x)) return null;
    var yy = [], s4, re = /(20\d\d|(?:^|[^\d\/.])2[0-9])\s*년(?!식)/g; while ((s4 = re.exec(x))) { var yv = +s4[1].replace(/[^\d]/g, ''); if (yv < 100) yv += 2000; if (yy.indexOf(yv) < 0) yy.push(yv); }
    if (/올해|금년/.test(x) && yy.indexOf(LYR()) < 0) yy.push(LYR()); if (/재작년/.test(x)) yy.push(LYR() - 2); if (/(?:^|[^재])작년|전년|지난해/.test(x) && yy.indexOf(LYR() - 1) < 0) yy.push(LYR() - 1);
    var ev = /연도\s*별|년도\s*별|해마다|매년|연간/.test(x); if (!yy.length && !ev) return null;
    var h0 = DL.findIndex(function (l) { return /^연도 · 회차당 출품 · 회차당 낙찰 · 신규 출품 비중/.test(l); }); if (h0 < 0) return null;
    var tb = DL.slice(h0 + 1, h0 + 14).join(' '), re2 = /(20\d\d)년[^·]*·\s*([\d,]+)대[^·]*·\s*([\d,]+)대[^·]*·\s*([\d.]+)%/g, V2 = [], q2; while ((q2 = re2.exec(tb))) V2.push([+q2[1], +q2[4]]); if (V2.length < 2) return null;
    var rr = /재\s*출품/.test(x) && !/신규/.test(x), nmz = rr ? '재출품 비중' : '신규 출품 비중', val = function (v) { return rr ? 100 - v : v; }, yl = function (y) { return y + '년' + (y === LYR() ? '(' + qx_market_md(lastDate()) + '까지)' : ''); };
    if (yy.some(function (y) { return !V2.some(function (v) { return v[0] === y; }); })) return null; ST.ctx = { q: x };
    var sel = ev || !yy.length ? V2.map(function (v) { return v[0]; }) : yy.slice().sort(), ot = V2.filter(function (v) { return sel.indexOf(v[0]) < 0; });
    return kp((sel.length === 1 ? sel[0] + '년 ' : '연도별 ') + nmz, sel.map(function (y, i) { var v = V2.filter(function (z) { return z[0] === y; })[0], pv = V2.filter(function (z) { return z[0] === y - 1; })[0]; return [yl(y), p1(val(v[1])), pv ? dP(val(v[1]), val(pv[1])) : '', pv ? '전년 ' + p1(val(pv[1])) : '', 'nt']; }), (ot.length ? ot.map(function (v) { return yl(v[0]) + ' ' + p1(val(v[1])); }).join(' · ') + ' · ' : '') + '신규 출품 = 재출품 횟수 0회 차량') + src('출품 및 낙찰 추이 연도별 요약(' + rg + ')');
  }

  /* ---------- 이어 묻기: 회원사('싼카는?') · 경매장('글로비스는?') · 주('12월 7일 주는?') · 기간('올해 누적은?') · 순위('2위는?') · 차종('G70은?') ---------- */
  function qx_market_fu(q) {
    var c = ST.ctx, base = c && c.q ? String(c.q) : ''; if (!KB || !base || ST.qxb || /뉴스|기사(?!님)|소식|보도|kai|카이(?!엔)|라이브/i.test(String(q))) return null;
    var mc8 = qx_market_moncm(q), mr8 = mc8 ? qx_market_mon(mc8) : null; if (mr8) return qx_market_fut(mc8, mr8);
    var s = String(q).trim().replace(/[?？!.~\s]+$/, ''); if (s.length < 2 || s.length > 26) return null;
    var st = ST.qxm && ST.qxm.c === c ? ST.qxm : {}, b = s.replace(/^(?:그럼|그러면|그렇다면|그리고|근데|그런데|그건|또|혹시)[\s,]*/, ''), core = b.replace(/\s*(?:어때요?|어땠어|얼마(?:야|나|예요)?|몇\s*(?:대|프로|개소)(?:야|나)?|알려\s*줘|보여\s*줘)\s*$/, '').replace(/(\S)\s*(?:에는|엔|에선|에서는|에|은요|는요|은|는|도|이요|요)$/, '$1').trim(), comp = '', r = null; if (!core) return null;
    if (/이$/.test(core) && core.length > 2 && (core.charCodeAt(core.length - 2) - 44032) % 28 > 0 && /이는$|이는요$/.test(b)) core = core.slice(0, -1);   // '롯데렌탈이는' = 롯데렌탈
    var ptc = /^(?:은|는|도|이|가|의|요|이는|\s)*$/, PW = /(?:20\d\d\s*년|올해|금년|작년|재작년)|최근\s*(?:3\s*개월|석\s*달|세\s*달|회차|경매)|3\s*개월|석\s*달|[1-4]\s*(?:\/\s*4\s*)?분기|상반기|하반기|(?:1[0-2]|[1-9])\s*월?\s*(?:~|-|부터|에서)\s*(?:1[0-2]|[1-9])\s*월|(?:1[0-2]|[1-9])\s*(?:월|\/)\s*\d{1,2}\s*일?|(?:1[0-2]|[1-9])\s*월|이번\s*달|지난\s*달|누적|월\s*별(?:\s*추이)?/g, only = core.replace(PW, ' ').replace(/이랑|랑|하고|과|와|비교|대비|합계|전체|\s/g, '') === '' && core.replace(/\s/g, '').length > 1;
    if (st.k === 'mem') {
      var h0 = qx_market_find(st.x), h = qx_market_find(core); if (!h0) return null;
      if (h && ptc.test(h.rest.replace(/주식회사|\(주\)|㈜/g, ''))) comp = core + ' ' + h0.rest.replace(/^(?:은|는|이|가|의|도)\s+/, '');
      else if (!h && /^(?:주식회사\s*|\(주\)\s*)?[가-힣A-Za-z0-9]{2,12}(?:모터스|상사|무역|트레이딩)$/.test(core) && !qx_market_venKey(core)) comp = core + ' 올해 몇 대 샀어';
      else if (only) comp = h0.rows[0][0] + (/내수/.test(st.x) ? ' 내수' : '') + ' ' + core + ' 몇 대 샀어';
      else if (/^(?:출품(?:\s*대수)?|낙찰\s*[률율]|유찰)$/.test(core)) comp = h0.rows[0][0] + ' ' + (/^출품/.test(core) ? '출품 몇 대' : core);
      if (comp) r = qx_market_mem(comp);
    } else if (st.k === 'rank') {
      var gq = /^내수(?:\s*회원사)?$/.test(core) ? '내수' : /^수출(?:\s*회원사)?$/.test(core) ? '수출' : '', nq = (core.match(/^(\d{1,2})\s*(?:위|등)$/) || [])[1], cq = qx_market_ctry(core), g0 = st.g || '';
      if (nq) comp = (st.C || st.pn || '') + ' ' + g0 + ' 회원사 낙찰 ' + nq + '위'; else if (gq) comp = (st.pn || '') + ' ' + gq + ' 회원사 제일 많이 산 곳'; else if (cq.length === 1 && core.length <= 9) comp = cq[0] + ' 제일 많이 산 회원사'; else if (only) comp = core + ' ' + g0 + ' 회원사 제일 많이 산 곳';
      if (comp) { comp = comp.replace(/20\d\d년\s*/, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); r = qx_market_mem(comp); }
    } else if (st.k === 'price' && /^(?:수출|내수)(?:\s*회원사?)?$/.test(core) && /평균|낙찰\s*가(?!능)/.test(st.x) && !qx_market_cars(st.x).length) {
      comp = st.x.replace(/수출|내수|그\s*외/g, '').replace(/회원사?|바이어/g, '').replace(/얼마\S*|[?？!.]/g, '').replace(/\s+/g, ' ').trim() + ' ' + core.replace(/\s*회원사?$/, '') + ' 회원사'; r = qx_market_price(comp);
    } else if (st.k === 'price' || st.k === 'car') {
      var cs = qx_market_cars(core), b0 = qx_market_cars(st.x); if (cs.length && b0.length && core.replace(/\s/g, '').length <= cs.reduce(function (t, z) { return t + String(z[0]).replace(/\s/g, '').length; }, 0) + 2 * (cs.length - 1)) comp = (qx_market_last(st.x) === 'y' ? qx_market_md(lastDate()) + ' ' : '') + cs.map(function (z) { return z[0]; }).join('랑 ') + ' ' + (/평균|낙찰\s*가(?!능)/.test(st.x) ? '평균 낙찰가' : /낙찰\s*[률율]/.test(st.x) ? '낙찰률' : /유찰/.test(st.x) ? '유찰 대수' : '낙찰 대수');
      if (comp) r = qx_market_price(comp);
    } else if (st.k === 'trend' && /^[\d,.천백\s대~-]+(?:이상|미만|이하|초과|넘[는은]?|아래|밑)?$/.test(core) && /\d/.test(core)) { comp = (st.x.match(/신규\s*출품|재\s*출품|출품|낙찰(?!\s*[률율])|유찰/) || ['출품'])[0] + ' ' + core + ' 회차 낙찰률'; r = qx_market_trend(comp); }
    else if (st.k === 'ev' && /^(?:라마단|이드(?:\s*알\s*\S+)?|설(?:날|\s*연휴)?|러시아\s*(?:신년|새해)\s*연휴)$/.test(core)) { comp = core + ' 언제야'; r = qx_market_ev(comp); }
    if (r) { if (ST.ctx && (!ST.qxm || ST.qxm.c !== ST.ctx)) ST.qxm = { c: ST.ctx, k: st.k, x: comp }; return qx_market_fut(comp, r); }   // 이어 물은 답 뒤에도 이어 물을 수 있게
    /* 경매장: 앞 질문의 연도 · 주 · 지표를 이어 받음 */
    var bn = qx_market_yr(base), H0 = qx_market_house(bn), mk0 = H0.length === 1 ? H0[0] : !H0.length && /시장|협회/.test(bn) ? '시장' : ''; if (!mk0 || !/낙찰|점유|출품/.test(bn) && !qx_market_wkq(bn) || /수출|공매|직영점|유찰|재고|회원|업체|팀/.test(bn)) return null;
    var w0 = qx_market_wkq(bn), ys = (bn.match(/20\d\d\s*년|(?:^|[^\d\/.])2[0-9]\s*년(?!식)|재작년|작년|전년도|연도\s*별/g) || []).map(function (v) { return v.replace(/^[^\d가-힣]/, '').trim(); }), p0 = w0 ? w0.s : ys.length ? ys.join(' ') : /8\s*주/.test(bn) ? '최근 8주' : '', m0 = /점유/.test(bn) ? '점유율' : /낙찰\s*[률율]/.test(bn) ? '낙찰률' : /낙찰/.test(bn) && !/출품/.test(bn) ? '낙찰 대수' : /출품/.test(bn) ? '출품 대수' : '낙찰률';
    var cn = qx_market_yr(core).trim(), H1 = qx_market_house(cn), w1 = qx_market_wkq(/주$/.test(cn) ? cn : cn + ' '), m1 = /^(?:출품\s*)?점유\s*율$/.test(cn) ? '점유율' : /^낙찰\s*[률율]$/.test(cn) ? '낙찰률' : /^낙찰(?:\s*대수)?$/.test(cn) ? '낙찰 대수' : /^출품(?:\s*대수)?$/.test(cn) ? '출품 대수' : '', y1 = /^(?:(?:20\d\d|2\d)\s*년(?:도)?|재?작년|올해)$/.test(cn);
    if (H1.length === 1 && /^[가-힣a-z\s]{2,14}$/i.test(cn) && !/\s\S+\s\S+\s/.test(cn) && !/낙찰|출품|점유|회원|직영|재고|인증|출영|팀/.test(cn) && p0) comp = p0 + ' ' + H1[0] + ' ' + m0;
    else if (/^(?:시장|전체\s*시장|시장\s*전체|시장\s*평균)$/.test(cn) && p0 && mk0 !== '시장') comp = p0 + ' 시장 ' + m0;
    else if (w1 && cn.replace(/\s/g, '').length <= 9) comp = mk0 + ' ' + w1.s + ' ' + m0;
    else if (y1 && ys.length) comp = cn + ' ' + mk0 + ' ' + m0;
    else if (m1 && p0) comp = p0 + ' ' + mk0 + ' ' + m1;
    if (!comp) return null;
    if (mk0 === '코오롱오토옥션' && H1.length === 0 && !/시장|경매장|점유/.test(bn + comp) && !w1) return null;   // 당사 회차 · 연도 질문의 이어 묻기는 기존 답으로
    r = qx_market_mk(comp); if (!r) { ST.qxb = 1; try { r = answer(comp); } catch (e) {} ST.qxb = 0; if (typeof r !== 'string') return null; }
    ST.ctx = { q: comp }; return qx_market_fut(comp, r);
  }
  function qx_market_fut(comp, r) { return '<p class="cbm">이어서 이해한 질문: ' + esc(comp.replace(/\s+/g, ' ').trim()) + '</p>' + r; }

  function qx_market(x) {
    x = String(x || '').trim(); if (!KB || x.length < 3 || x.length > 160) return null;
    if (/비포워드.{0,12}(?:비교|판매가|같은\s*조건|가격)/.test(x)) return null;
    var F = [['ev', qx_market_ev], ['why', qx_market_why], ['rw', qx_market_rw], ['mem0', qx_market_mem], ['reg', qx_market_reg], ['exp', qx_market_exp], ['cm', qx_market_cm], ['price', qx_market_price], ['grp', qx_market_grp], ['mk', qx_market_mk], ['trend', qx_market_trend]], r;
    for (var i = 0; i < F.length; i++) { r = null; try { r = F[i][1](x); } catch (e) { if (window.__qxDebug) console.log('qx_market', F[i][0], e.message); } if (r) { if (ST.ctx && F[i][0] !== 'mem0') ST.qxm = { c: ST.ctx, k: F[i][0], x: x }; return r; } }
    return null;
  }
  // 회원사가 산 대수는 업체별(출품) 답보다 먼저 본다: 업체별 답이 이름 일부(디에스오토 안의 에스오토)만 보고 출품 실적으로 답하던 것
  var qx_market_ven0 = ansVen;
  ansVen = function (q0) {
    var r = null; if (KB) { try { r = qx_market_fu(q0); } catch (e) { ST.qxb = 0; if (window.__qxDebug) console.log('qx_market fu', e.message); } if (r) return r; try { r = /낙찰\s*취소|비포워드.{0,12}(?:비교|판매가|같은\s*조건|가격)/.test(String(q0)) ? null : qx_market_mem(q0); } catch (e) { if (window.__qxDebug) console.log('qx_market mem', e.message); } if (r) return r; }
    try { var h = KB && qx_market_find(q0), v = h ? qx_market_venKey(q0) : 0; if (h && v && v < h.k) return null; } catch (e) {}   // 더 긴 회원사 이름 안의 일부만 맞는 업체로 답하지 않게 함
    return qx_market_ven0(q0);
  };
  // 이어 묻기('요르단은?' · '11월은?')로 앞 질문을 이어 붙인 문장도 이 묶음의 질문이면 여기서 답함
  var qx_market_one0 = one0;
  one0 = function (q1) {
    try { if (KB && ST.ctx && ST.ctx.q && !/뉴스|기사(?!님)|소식|보도/.test(q1)) { ST.note = ''; var fq = follow(q1), nt = ST.note; ST.note = ''; if (nt && fq !== q1) { var r = qx_market_mon(m26(fq)) || qx_market(fq); if (r) return '<p class="cbm">이어서 이해한 질문: ' + esc(nt) + '</p>' + r; } } } catch (e) {}
    return qx_market_one0(q1);
  };
  // 기존 답들도 '볼리비아' 안의 '리비아'를 나라 이름으로 읽지 않게 함
  var qx_market_ch0 = countriesHit;
  countriesHit = function (q) { return qx_market_ch0(/볼리비아/.test(q) ? String(q).replace(/볼리비아/g, ' ') : q); };
  // 다른 길로 들어온 규제 질문도 그 나라 항목만 보여 줌(글에 나라 이름이 있는 다른 나라 규제가 섞이던 것)
  var qx_market_reg0 = regIntent;
  regIntent = function (q) { var r = null; try { if (KB && REGW.test(q) && !/라마단|연휴|일정|뉴스|기사/.test(q) && qx_market_ctry(q).length) r = qx_market_rw(q) || qx_market_reg(q, 1); } catch (e) {} return r || qx_market_reg0(q); };
  /* 타 경매장 한 달 실적 · 월별 추이(일간보고 타 경매장 탭 월별 그래프, 2023년부터) 2026-12-26 */
  function qx_market_mon(x0) {
    var T = qx_market_T('경매장 월별 실적'); if (!T) return null;
    var x = qx_market_yr(x0), z = qx_market_sq(x);
    if (/주차|\d\s*일(?!\s*반)|\d\s*\/\s*\d|주간|속보|\d\s*주(?![가-힣])|주\s*평균|회원|수출|공매|재고|유찰|차종|뉴스|1대당|수수료|예상|예측|매출|이익|목표|kai|라이브|후상담|희망가|업체|팀|분기|반기|누적|같은\s*달|동월|\d\s*월?\s*(?:~|부터)/i.test(x) || teamsHit(x).length) return null;
    if (!/낙찰|점유|출품|실적|추이|규모|팔|판|순위|1\s*[등위]|제일|가장|비교|어때|어땠|몇|얼마/.test(x) && !/월\s*(?:은|는)?\s*[?？.]*$/.test(x)) return null;
    var H = qx_market_house(x), all = !H.length && /경매장\s*(?:별|마다|들|중|가운데|전체|모두|순위|비교|끼리)|(?:타|다른|어느|무슨|어떤|각)\s*경매장|경매장\S*\s*(?:은|는|이|어디)|(?:제일|가장|순위|1\s*[등위])\S*.*경매장|경매장.*(?:제일|가장|순위|1\s*[등위])/.test(x);
    if (!H.length && !all) { if (/시장|협회|업계/.test(x)) H = [/점유/.test(x) ? '코오롱오토옥션' : '시장 전체']; else return null; }
    if (H.length === 1 && H[0] === '코오롱오토옥션' && !/점유|시장|경매장|협회/.test(x)) return null;   // 당사 월 실적은 공식 값(낙찰취소 반영)으로 답하는 기존 답에
    var k = kst(), E = T.rows[T.rows.length - 1], ly = E[0], lm = E[1], F = T.rows[0][0], y = 0, ms = [], m, re = /(1[0-2]|[1-9])\s*월(?!\s*(?:별|부터))/g, all12 = /월\s*별|매달|매월|달\s*마다|월\s*추이|(?:몇\s*월|어느\s*달|무슨\s*달)/.test(x) || /추이/.test(x) && !/연도|년도|연간|해마다|매년|20\d\d|주\s*별/.test(x) && !/\d\s*월/.test(x);
    if ((m = x.match(/(20\d\d)\s*년(?!식)/)) || (m = x.match(/(?:^|[^\d])(2[0-9])\s*년(?!식)/))) y = +m[1] < 100 ? 2000 + +m[1] : +m[1]; else if (/재작년/.test(x)) y = k.y - 2; else if (/(?:작년|지난\s*해|전년)(?!\s*(?:대비|보다|동기|비|이랑|하고|과|와))/.test(x)) y = k.y - 1;
    if (y && (x.match(/20\d\d\s*년(?!식)/g) || []).length > 1) return null;
    if (!all12) while ((m = re.exec(x))) if (ms.indexOf(+m[1]) < 0) ms.push(+m[1]);
    if (!ms.length && !all12) { if (/지난\s*달|저번\s*달|전월(?!\s*대비)|직전\s*달/.test(x) && !y) { ms = [k.mo === 1 ? 12 : k.mo - 1]; y = k.mo === 1 ? k.y - 1 : k.y; } else return null; }
    if (!y) { y = k.y; if (ms.length && ms.every(function (v) { return y * 12 + v > ly * 12 + lm; })) { if (ms[0] === k.mo) return null; y--; } else if (!ms.length && y > ly) y = ly; }
    if (y < F || y > ly || ms.some(function (v) { return y * 12 + v > ly * 12 + lm; })) return null;
    var HN = {}, nm = function (h) { if (!HN[h]) HN[h] = (T.rows.filter(function (r) { return r[2] === h || r[2].indexOf(h) === 0; })[0] || [0, 0, h])[2]; return HN[h]; }, g = function (h, yy, mm) { if (mm < 1) { yy--; mm += 12; } return T.rows.filter(function (r) { return r[0] === yy && r[1] === mm && r[2] === nm(h); })[0] || null; }, yl = function (yy) { return yy === k.y ? '' : yy + '년 '; };
    var mq = /점유/.test(x) ? 6 : /낙찰\s*[률율]/.test(x) ? 5 : /낙찰|팔|판/.test(x) && !/출품/.test(x) ? 4 : /출품|규모/.test(x) ? 3 : 5, nq = { 3: '출품', 4: '낙찰', 5: '낙찰률', 6: '출품 점유율' }[mq], fm = function (r, c) { return c > 4 ? p1(r[c]) : n0(r[c]) + '대'; }, low = /낮은|적은|저조|꼴찌|최하위|최저|안\s*팔/.test(x), S = src('일간보고 타 경매장 탭 월별 그래프(한국자동차경매협회 발표 기준)');
    var nt = function (yy, L) { return L.map(function (v) { return (T.note || {})[yy + '-' + v]; }).filter(Boolean).join(' · '); };
    if (all || H.length > 1) {   // 한 달의 경매장 비교
      if (ms.length !== 1) return null; var L = T.rows.filter(function (r) { return r[0] === y && r[1] === ms[0] && (all || H.some(function (h) { return nm(h) === r[2]; })); }), Q = L.filter(function (r) { return r[2] !== '시장 전체'; }).sort(function (a, b) { return low ? a[mq] - b[mq] : b[mq] - a[mq]; }), tt = g('시장 전체', y, ms[0]); if (Q.length < 2) return null; ST.ctx = { q: x0 };
      var hd = yl(y) + ms[0] + '월 '; return '<p><b>' + (all ? hd + nq + (/률|율$/.test(nq) ? '이' : '이') + ' 가장 ' + (mq > 4 ? (low ? '낮은' : '높은') : (low ? '적은' : '많은')) + ' 경매장은 ' + esc(Q[0][2]) + '(' + fm(Q[0], mq) + ')입니다.' : hd + nq + '은 ' + Q.map(function (r) { return esc(r[2]) + ' ' + fm(r, mq); }).join(', ') + '입니다' + (Q.length === 2 ? '(차이 ' + (mq > 4 ? Math.abs(Q[0][mq] - Q[1][mq]).toFixed(1) + '%p' : n0(Math.abs(Q[0][mq] - Q[1][mq])) + '대') + ').' : '.')) + '</b></p>' +
        table(['경매장', '출품(대)', '낙찰(대)', '낙찰률(%)', '점유율(%)'], Q.concat(tt ? [tt] : []).map(function (r) { return [r[2], r[3], r[4], r[5], r[6]]; }), [0, 0, 0, 'p', 'p']) + (nt(y, ms) ? qx_market_nt(esc(nt(y, ms)) + '입니다.') : '') + S;
    }
    var h = H[0], nn = nm(h);
    if (ms.length !== 1) {   // 월별 추이(또는 두 달 이상 비교)
      var MM = ms.length ? ms : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], RR = MM.map(function (v) { return g(h, y, v); }).filter(Boolean); if (!RR.length) { return '<p><b>' + esc(nn) + ' ' + y + '년 월별 값은 협회 발표에 없습니다.</b></p>' + S; }
      var mx = RR.slice().sort(function (a, b) { return low ? a[mq] - b[mq] : b[mq] - a[mq]; })[0]; ST.ctx = { q: x0 };
      return '<p><b>' + (ms.length ? esc(nn) + ' ' + yl(y) + nq + '은 ' + RR.map(function (r) { return r[1] + '월 ' + fm(r, mq); }).join(', ') + '입니다.' : esc(nn) + ' ' + y + '년 월별 ' + nq + '은 ' + mx[1] + '월(' + fm(mx, mq) + ')이 가장 ' + (mq > 4 ? (low ? '낮습니다.' : '높습니다.') : (low ? '적습니다.' : '많습니다.'))) + '</b></p>' + table(['월', '출품(대)', '낙찰(대)', '낙찰률(%)'].concat(h === '시장 전체' ? [] : ['점유율(%)']), RR.map(function (r) { return [r[1] + '월', r[3], r[4], r[5]].concat(h === '시장 전체' ? [] : [r[6]]); }), [0, 0, 0, 'p', 'p']) + (nt(y, MM) ? qx_market_nt(esc(nt(y, MM)) + '입니다.') : '') + S;
    }
    var r = g(h, y, ms[0]), a = g(h, y, ms[0] - 1), b = g(h, y - 1, ms[0]), t = g('시장 전체', y, ms[0]);
    if (!r) { var f0 = T.rows.filter(function (v) { return v[2] === nn; })[0]; return f0 ? '<p><b>' + esc(nn) + ' ' + y + '년 ' + ms[0] + '월 값은 협회 발표에 없습니다.</b></p><p>' + f0[0] + '년 ' + f0[1] + '월부터 있습니다.</p>' + S : null; }
    ST.ctx = { q: x0 }; ST.hm = { h: h, y: y, m: ms[0], n: nq };
    var C = [mq].concat([4, 5, 3, 6].filter(function (c) { return c !== mq; })).filter(function (c) { return !(c === 6 && h === '시장 전체'); }).map(function (c) { return [{ 3: '출품', 4: '낙찰', 5: '낙찰률', 6: '출품 점유율' }[c], fm(r, c), a && fm(r, c) !== fm(a, c) ? (c > 4 ? dP(r[c], a[c]) : diffTxt(r[c], a[c], '대')) : '', [a ? '전월 ' + fm(a, c) : '', b ? '전년 같은 달 ' + fm(b, c) : ''].filter(Boolean).join(' · ')]; });
    return kp(nn + ' · ' + y + '년 ' + ms[0] + '월', C, [h !== '시장 전체' && t ? '같은 달 시장 전체 출품 ' + n0(t[3]) + '대 · 낙찰률 ' + p1(t[5]) : '', nt(y, ms), h === '코오롱오토옥션' && y === 2023 ? '협회 발표 기준이라 낙찰취소를 반영한 공식 값과 조금 다를 수 있습니다' : ''].filter(Boolean).join(' · ')) + S;
  }

  function qx_split(x) {   // 붙여 쓴 '출근해서쏘렌토최근경매평균낙찰가' · '몽골11월수출낙찰'에서 차종 · 국가 이름을 떼어 읽음(2026-12-26 21:41)
    if (/\s/.test(String(x).trim())) return String(x).replace(/\S{8,}/g, function (w) { return /올해|작년|20\d\d년|\d월/.test(w) && /낙찰|출품|팔렸|팔린/.test(w) ? qx_split(w) : w; }); var i, n, L;   // 앞뒤에 말이 붙고 가운데만 붙여 쓴 '일요일인데 2025년11월e-마이티낙찰몇대 30일 …'(2026-12-28)
    if (/평균낙찰가/.test(x) && !/기준낙찰가|팀(?!장)|업체|경매장/.test(x)) { L = (qx_market_T('차종별 최근 회차 낙찰') || { rows: [] }).rows.map(function (r) { return String(r[0]).replace(/\s/g, ''); }).filter(function (v) { return v.length > 1 && !/^(?:기타|미상)/.test(v); }).sort(function (a, b) { return b.length - a.length; });
      for (i = 0; i < L.length; i++) { n = L[i]; var a = x.toLowerCase().indexOf(n.toLowerCase()); if (a >= 0 && /^(?:최근|이번|지난|평균|회사|수출|내수|\d+\/\d+)/.test(x.slice(a + n.length))) return x.slice(0, a) + ' ' + x.slice(a, a + n.length) + ' ' + x.slice(a + n.length); } }
    if (/올해|작년|20\d\d년|월/.test(x) && /낙찰|출품|팔렸|팔린/.test(x) && !/유찰|재고|가격|희망가|국가|나라|수출|회원|업체|공매|팀(?!장)/.test(x) && carNX()) { L = carNX().rows.map(function (r) { return String(r[0]).replace(/\s/g, ''); }).filter(function (v) { return v.length > 1 && !/^(?:기타|미상|\d+$)/.test(v); }).sort(function (a, b) { return b.length - a.length; });
      for (i = 0; i < L.length; i++) { n = L[i]; var a3 = x.toLowerCase().indexOf(n.toLowerCase()); if (a3 >= 0 && (/^(?:올해|작년|20\d\d년|(?:1[0-2]|[1-9])월(?!\d))/.test(x.slice(a3 + n.length)) || /(?:올해|작년|월)$/.test(x.slice(0, a3)) && /^(?:낙찰|출품|몇대)/.test(x.slice(a3 + n.length)))) return x.slice(0, a3).replace(/(올해|작년|(?:20\d\d년)?(?:1[0-2]|[1-9])월)$/, ' $1') + ' ' + n + ' ' + x.slice(a3 + n.length).replace(/^(올해|작년|20\d\d년(?:(?:1[0-2]|[1-9])월)?|(?:1[0-2]|[1-9])월)/, '$1 '); } }
    if (/\d월수출낙찰/.test(x)) { L = (qx_market_T('국가별 월별 낙찰') || { rows: [] }).rows.map(function (r) { return String(r[0]).replace(/\(.*\)/, '').replace(/\s/g, ''); }).filter(function (v) { return v.length > 1; }).sort(function (a, b) { return b.length - a.length; });
      for (i = 0; i < L.length; i++) { n = L[i]; var b = x.search(new RegExp(n + '(?:1[0-2]|[1-9])월수출낙찰')); if (b >= 0) return x.slice(0, b) + ' ' + n + ' ' + x.slice(b + n.length).replace('월수출낙찰', '월 수출 낙찰 '); } }
    return x;
  }
  function qx_market_monfu(q1) { var cm = qx_market_moncm(q1), r = cm ? qx_market_mon(cm) : null; return r ? '<p class="cbm">이어서 이해한 질문: ' + esc(cm) + '</p>' + r : null; }
  function qx_market_moncm(q1) {   // 이어 물은 말에 앞 질문의 경매장 · 달 · 항목을 채운 문장(아니면 빈 값)
    try {   // 타 경매장 한 달 실적을 물은 뒤 '롯데는?' · '10월은?' · '점유율은?'으로 이어 물으면 나머지 조건을 그대로 둠
      var cq = ST.ctx && ST.ctx.q ? String(ST.ctx.q) : '', c1 = String(q1).replace(/^(?:그럼|그러면|그리고|근데)\s*/, '').replace(/[?？!.\s]+$/, '').replace(/(?:은요|는요|은|는|이랑|요)$/, '').trim();
      if (KB && cq && c1.length >= 2 && c1.length <= 14 && !/뉴스|기사|소식|보도|kai|카이(?!엔)|라이브/i.test(c1)) {
        var hh = qx_market_house(c1), mo1 = c1.match(/^(?:(20\d\d)\s*년\s*|(작년)\s*)?(1[0-2]|[1-9])\s*월$/), mt = (c1.match(/^(낙찰\s*[률율]|점유\s*율|출품(?:\s*대수)?|낙찰(?:\s*대수)?)$/) || [])[1];
        if (hh.length === 1 && !/\d|낙찰|출품|점유|올해|누적|연도/.test(c1) || mo1 || mt) { var sc = ST.ctx; ST.hm = null; var o1 = qx_market_mon(m26(cq)), hm = ST.hm; ST.ctx = sc;
          if (o1 && hm) { var yv = mo1 && mo1[1] ? +mo1[1] : mo1 && mo1[2] ? kst().y - 1 : hm.y, cm = yv + '년 ' + (mo1 ? mo1[3] : hm.m) + '월 ' + (hh.length === 1 ? (hh[0] === '시장' ? '시장 전체' : hh[0]) : hm.h) + ' ' + (mt || hm.n), r1 = qx_market_mon(cm); ST.ctx = sc; if (r1) return cm; } } }
    } catch (e) {}
    return '';
  }
  /* 2026-12-28 06:41 점검: 회차별 신규 출품 전 기간 표(2024년부터)로 날짜 · 달 · 해 · 가장 많은 회차 · 최근 N개 회차를 답함. 전에는 해를 붙이면 최근 회차 구성으로 답했음 */
  function newRound(x) {
    x = String(x).replace(/^\s*다시\s*(?=\S)(?!나온|나오|나왔|출품|안)/, '');   // '다시 2025년 신규 출품 …'의 앞말
    if (!/신규\s*출품|재\s*출품/.test(x) || /신규\s*(?:회원|업체|모집)/.test(x)) return null;
    if (/차수|초회|\d\s*회(?!차)|팀|낙찰|유찰|재고|공매|후상담|주보|월보|일보|주간|월간|일간|마감|보관|주차|목표|예상|예측|안\s*(?:한|함|했|된|나)|않|못|다시|희망가|가격|오더|상관|매치|매칭|업체|상사|차종|모델|차량별|국가|수출|내수|다음|이번\s*(?:주|경매|회차)|회차당|평균|대비|비교|추이|추세|왜|이유|원인|뜻|정의|기준|상반기|하반기|분기|kai|라이브/i.test(x) || teamsHit(x).length) return null;
    var NW = qx_market_T('회차별 신규 출품 전 기간'); if (!NW) return null;
    var A = NW.rows, L = LYR(), LD = lastDate(), re = /재\s*출품/.test(x) && !/신규/.test(x), rt = /비중|비율|몇\s*(?:%|퍼|프로)/.test(x), nm = re ? '재출품' : '신규 출품', S = src('출품 및 낙찰 추이 회차별 신규 출품(' + A[0][0].slice(0, 7).replace('-', '.') + ' ~ ' + LD.replace(/-/g, '.') + ')');
    var nv = function (r) { return re ? r[1] - r[3] : r[3]; }, sm = function (R) { return R.reduce(function (a, r) { return [a[0] + r[1], a[1] + r[3]]; }, [0, 0]); }, dl = function (r) { return r[0].slice(0, 4) + '.' + r[0].slice(5, 7) + '.' + r[0].slice(8) + '(' + WD[new Date(r[0] + 'T00:00:00').getDay()] + ')'; };
    var cd = function (n, w) { var a = ['신규 출품', n0(w) + '대', p1(w / n * 100), '', 'nt'], b = ['재출품', n0(n - w) + '대', p1((n - w) / n * 100), '', 'nt']; return (re ? [b, a] : [a, b]).concat([['출품', n0(n) + '대', '', '', 'nt']]); };
    var hd = function (n, w) { var v = re ? n - w : w; return nm + ' ' + n0(v) + '대(' + p1(v / n * 100) + ')'; };
    var tb = function (R) { return table(['경매일', '출품(대)', '신규 출품(대)', '재출품(대)', '신규 출품 비중(%)'], R.map(function (r) { return [dl(r), r[1], r[3], r[1] - r[3], Math.round(r[3] / r[1] * 1000) / 10]; }), [0, 0, 0, 0, 'p']); };
    var fd = x.match(/(20\d\d)\s*[-.\/년]\s*(\d{1,2})\s*[-.\/월]\s*(\d{1,2})/), sd = !fd && x.match(/(?:^|[^\d.\/-])(1[0-2]|0?[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|0?[1-9])(?!\d|\s*(?:주|개|대|년|월))/), yy = (x.match(/(20\d\d)\s*년/) || [])[1];
    var Y = fd ? +fd[1] : yy ? +yy : /재작년/.test(x) ? L - 2 : /작년|지난\s*해|전년/.test(x) ? L - 1 : /올해|금년/.test(x) ? L : 0, mo = !fd && !sd && +((x.match(/(?:^|[^\d])(1[0-2]|[1-9])\s*월/) || [])[1] || 0);
    if (Y && (Y > L || Y < +A[0][0].slice(0, 4))) return null;
    if (fd || sd) {
      var d = (Y || L) + '-' + ('0' + +(fd ? fd[2] : sd[1])).slice(-2) + '-' + ('0' + +(fd ? fd[3] : sd[2])).slice(-2); if (d > LD || !Y && !sd) return null;
      var r = A.filter(function (z) { return z[0] === d; })[0]; ST.ctx = { q: x };
      if (r) return kp(dl(r) + ' ' + hd(r[1], r[3]), cd(r[1], r[3])) + S;
      if (isNaN(Date.parse(d))) return null;
      var nr = A.slice().sort(function (a, b) { return Math.abs(Date.parse(a[0]) - Date.parse(d)) - Math.abs(Date.parse(b[0]) - Date.parse(d)); })[0];
      return '<p><b>' + +d.slice(0, 4) + '.' + d.slice(5, 7) + '.' + d.slice(8) + '에는 경매가 없었습니다.</b> 가장 가까운 회차 값입니다.</p>' + kp(dl(nr) + ' ' + hd(nr[1], nr[3]), cd(nr[1], nr[3])) + S;
    }
    var B = A.filter(function (z) { return (!Y || +z[0].slice(0, 4) === Y) && (!mo || +z[0].slice(5, 7) === mo); });
    if (/제일|가장|최고|최대|최저|최소|톱|top/i.test(x)) {
      if (!B.length || mo) return null; var lo = /적|낮|최저|최소/.test(x), pe = Y ? Y + '년' : '2024년 이후'; ST.ctx = { q: x };
      if (/달(?!라)|월(?!요일)/.test(x)) { var G = {}, K = []; B.forEach(function (z) { var k = z[0].slice(0, 7); if (!G[k]) { G[k] = [k, 0, 0, 0]; K.push(G[k]); } G[k][1] += z[1]; G[k][3] += z[3]; G[k][2]++; });
        K.sort(function (a, b) { var f = function (z) { return rt ? nv(z) / z[1] : nv(z); }; return lo ? f(a) - f(b) : f(b) - f(a); }); var g = K[0], ml = function (z) { return +z[0].slice(0, 4) + '년 ' + +z[0].slice(5) + '월'; };
        return kp(pe + ' ' + nm + (rt ? ' 비중이' : '이') + ' 가장 ' + (rt ? (lo ? '낮은' : '높은') : (lo ? '적은' : '많은')) + ' 달은 ' + ml(g), cd(g[1], g[3])) + table(['달', '회차(개)', '출품(대)', nm + '(대)', nm + ' 비중(%)'], K.slice(0, 5).map(function (z) { return [ml(z), z[2], z[1], nv(z), Math.round(nv(z) / z[1] * 1000) / 10]; }), [0, 0, 0, 0, 'p']) + S; }
      var Q = B.slice().sort(function (a, b) { var f = function (z) { return rt ? nv(z) / z[1] : nv(z); }; return lo ? f(a) - f(b) : f(b) - f(a); }), t = Q[0];
      return kp(pe + ' ' + nm + (rt ? ' 비중이' : '이') + ' 가장 ' + (rt ? (lo ? '낮은' : '높은') : (lo ? '적은' : '많은')) + ' 회차는 ' + dl(t), cd(t[1], t[3])) + tb(Q.slice(0, 5)) + S;
    }
    var ln = x.match(/최근\s*(\d{1,2})\s*(?:개\s*)?(?:회차|번|주)/); if (ln && !Y && !mo) { var N = A.slice(-Math.min(20, Math.max(1, +ln[1]))), s2 = sm(N); ST.ctx = { q: x }; return kp('최근 ' + N.length + '개 회차 ' + hd(s2[0], s2[1]), cd(s2[0], s2[1])) + tb(N) + S; }
    var ed = x.match(/(첫|마지막)\s*(?:번째\s*)?(?:회차|경매|주)/); if (ed && (Y || mo)) { var F = mo && !Y ? B.filter(function (z) { return +z[0].slice(0, 4) === L; }) : B, e1 = ed[1] === '첫' ? F[0] : F[F.length - 1]; if (e1) { ST.ctx = { q: x }; return kp((Y || L) + '년 ' + (mo ? mo + '월 ' : '') + ed[1] + ' 회차 ' + dl(e1) + ' ' + hd(e1[1], e1[3]), cd(e1[1], e1[3])) + S; } }
    if (Y && mo || Y && !rt && !/월별|달별|매달|월\s*별/.test(x)) { if (!B.length) return null; var s1 = sm(B); ST.ctx = { q: x };
      return kp(Y + '년 ' + (mo ? mo + '월 ' : '') + hd(s1[0], s1[1]), cd(s1[0], s1[1]), B.length + '개 회차' + (Y === L && !mo ? '(' + md(LD) + '까지)' : '')) + (mo ? tb(B) : '') + S; }
    return null;
  }
  /* 2026-12-28 06:41 점검: 올해 · 다음 경매까지 남은 날, 적은 날짜가 쉬는 날인지. 휴일 목록은 아래 HO28(일보/run18/_설정/공휴일.csv와 같음, 점검은 qa/gen_big.py 89번) */
  function dayLeft(x) {
    x = String(x).replace(/\s+/g, ' ').trim().replace(/^(?:이번\s*|마지막\s*|다음\s*)?경매\s*(?:끝나기\s*|시작\s*|하기\s*)?전에\s*(?=(?:새해|연말|올해|내년|크리스마스|설|신정|휴가))/, ''); if (x.length > 40 || /낙찰|출품(?!일)|유찰|실적|매출|이익|재고|공매|kai|라이브|오더|요청|희망가|회신|마감|기한|입찰|일보|주보|월보|보고|보류|규제|환율/i.test(x)) return null;
    var K = new Date(Date.now() + 9 * 36e5), T0 = Date.UTC(K.getUTCFullYear(), K.getUTCMonth(), K.getUTCDate()), DY = 864e5, W7 = '일월화수목금토', nm = function (t) { var d = new Date(t); return (d.getUTCFullYear() !== K.getUTCFullYear() ? d.getUTCFullYear() + '.' : '') + (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '(' + W7[d.getUTCDay()] + ')'; }, key = function (t) { var d = new Date(t); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
    var left = /며칠\s*(?:이나\s*)?(?:남|뒤|후|있으면)|몇\s*일\s*(?:이나\s*)?(?:남|뒤|후)|얼마나?\s*남|디\s*데이|d\s*-?\s*day/i.test(x), wd0 = K.getUTCDay(), nx = T0 + ((3 - wd0 + 7) % 7) * DY, inD = function (n) { return n === 0 ? '오늘입니다' : n === 1 ? '내일입니다' : n + '일 뒤입니다'; };
    if (left && /(?:다음|이번|차주)?\s*(?:주\s*)?경매/.test(x) && !/\d|마지막|첫|몇\s*(?:번|회)|올해|내년/.test(x)) return tk('다음 경매는 ' + nm(nx) + '로 ' + inD((nx - T0) / DY) + '. 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.');
    if (left && /올해|연말|한\s*해|금년|새해|내년/.test(x) && !/경매/.test(x)) { var ye = Date.UTC(K.getUTCFullYear(), 11, 31), n = (ye - T0) / DY, c = 0, t; for (t = nx; t <= ye; t += 7 * DY) c++; return tk('올해는 오늘(' + nm(T0) + ')을 빼고 ' + n + '일 남았습니다. 남은 경매는 매주 수요일 일정 기준 ' + (c ? c + '번(' + (c > 4 ? nm(nx) + '부터' : Array.apply(null, Array(c)).map(function (_, i) { return nm(nx + i * 7 * DY); }).join(', ')) + ')' : '없습니다') + (c ? '입니다.' : '.')); }
    if (/쉬(?:어|나|니|냐|는|지|는가)|휴무|휴일|노는\s*날|노나|놀아|출근\s*(?:해|하|안)/.test(x) && !/경매/.test(x)) {
      var m = x.match(/(?:^|[^\d])(1[0-2]|[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|[1-9])\s*일?(?!\d)/), o = !m && x.match(/(?:^|[^\d\/월])(3[01]|[12]\d|[1-9])\s*일(?![가-힣]*\s*(?:동안|간))/), t1 = null; if (m) { t1 = Date.UTC(K.getUTCFullYear(), +m[1] - 1, +m[2]); if (new Date(t1).getUTCDate() !== +m[2]) return null; if (t1 < T0 - 60 * DY) t1 = Date.UTC(K.getUTCFullYear() + 1, +m[1] - 1, +m[2]); }
      else if (o) { t1 = Date.UTC(K.getUTCFullYear(), K.getUTCMonth(), +o[1]); if (t1 < T0) t1 = Date.UTC(K.getUTCFullYear(), K.getUTCMonth() + 1, +o[1]); if (new Date(t1).getUTCDate() !== +o[1]) return null; }
      else if (/내일\s*모레|모레/.test(x)) t1 = T0 + 2 * DY; else if (/내일/.test(x)) t1 = T0 + DY; else if (/오늘/.test(x)) t1 = T0; else return null;
      var h = (HO28.filter(function (z) { return +z[0].replace(/-/g, '') === key(t1); })[0] || [])[1], w = new Date(t1).getUTCDay(); return tk(nm(t1) + '은 ' + (h ? h + '로 공휴일입니다.' : w === 0 || w === 6 ? '주말입니다.' : '평일입니다. 회사 휴무 일정은 경영지원팀 공지를 확인해 주세요.'));
    }
    return null;
  }
  /* 2026-12-28 06:41 점검: 차종별 올해 · 작년 · 달별 출품과 낙찰(많이 팔린 순위, 차종 하나, 여럿 비교). 전에는 전체 실적이나 수출 국가 순위로 답했음 */
  function carNX() { var MT = qx_market_T('차종별 월별 출품 · 낙찰'); return MT ? MT.NX || (MT.NX = { rows: MT.rows.map(function (r) { return r[2]; }).filter(function (v, i, a) { return v !== '미상' && a.indexOf(v) === i; }).map(function (v) { return [v]; }) }) : null; }
  function carYear(x) {
    x = String(x).replace(/(\S)(20\d\d)\s*년/g, '$1 $2년').replace(/([A-Za-z]\d{1,3}?)((?:1[0-2]|[1-9])\s*월)/g, '$1 $2').replace(/([가-힣])(\d{2,3})(?=\s*월)/g, function (a, k, d) { var v = +d, e = d.length === 3 && +d.slice(1) >= 10 && +d.slice(1) <= 12 ? 1 : d.length - 1; return k === '년' || v <= 12 ? k + ' ' + d : k + d.slice(0, e) + ' ' + d.slice(e); });
    if (/수출/.test(x) && /가장|제일|많이|많은|순위/.test(x) && /(?:팔린|판|낙찰된|낙찰받은|나간|나가는)\s*(?:차(?![가-힣])|모델)/.test(x) && !/\d\s*(?:월|\/)|작년|재작년|20\d\d|나라|국가|회원|업체|kai|라이브|유찰|재고|이번|지난/i.test(x) && !countriesHit(x).length) return ansCarTop(x, { latest: 0 }); var MT = qx_market_T('차종별 월별 출품 · 낙찰'), LT = qx_market_T('차종별 최근 회차 낙찰'); if (!MT) return null;
    if (/유찰|재고|희망가|낙찰\s*가(?!능)|가격|시세|얼마에|평균|비싼|비싸|싼\s*차|저렴|공매|kai|라이브|회원|업체|상사|거래처|출품사|수수료|매출|이익|오더|이행|부족|공급|수요|초회|신규|재\s*출품|차수|조건|예상|예측|목표|경매장|글로비스|롯데|k\s*car|나라|국가|수출|내수|바이어|년\s*식|주행|디젤|경유|가솔린|휘발유|lpg|하이브리드|전기차|유종|트림|사고|제조사|브랜드|국산|수입|외제|차급|경차|등급|후상담|취소|부재자|왜|이유|원인|주보|월보|일보|보고서?에|뉴스|규제|마감|연속|조정|매칭|매치/i.test(x) || teamsHit(x).length || countriesHit(x).length) return null;
    var L = LYR(), LD = lastDate(), LM = +LD.slice(5, 7), Y0 = MT.rows[0][0], hiR = /낙찰\s*[률율]/.test(x) && /높은|높아|좋은/.test(x) && /차종|모델|(?:^|[\s은는한])차(?![가-힣])/.test(x) && !/회차|주차|차수/.test(x), cars = qx_market_cars(x, carNX()).map(function (r) { return r[0]; }).slice(0, 6), rk = /가장|제일|최다|많이|많은|순위|1\s*위|인기|상위|베스트|톱|top|잘\s*(?:팔|나가)/i.test(x) && (/차종|모델/.test(x) || /(?:팔린|팔리는|팔았던|판|낙찰된|낙찰되는|낙찰받은|나간|나가는|나온|나오는|출품된|출품한|인기(?:\s*(?:많은|있는))?)\s*차(?:량)?(?!\s*수|주)/.test(x)) && !/별로?\s*(?:회차|월|달)/.test(x);
    rk = rk || hiR; if (!cars.length && !rk) return null;
    var yy = (x.match(/(20\d\d)\s*년/) || x.match(/(20[2-9]\d)(?!\d)/) || [])[1], Y = yy ? +yy : /재작년/.test(x) ? L - 2 : /작년|지난\s*해|전년/.test(x) ? L - 1 : /올해|금년|이번\s*(?:년도|해)|누적|연간/.test(x) ? L : 0, note = '';
    var sd = x.match(/(?:^|[^\d.\/-])(1[0-2]|0?[1-9])\s*(?:\/|월\s*)(3[01]|[12]\d|0?[1-9])(?!\d|\s*(?:주|개|대|년|월))/), m1 = 0, m2 = 0, m, mby = /월\s*별|달\s*별|매달|매월/.test(x);
    if (/오늘|어제|내일|이번\s*(?:주|경매|회차)|지난\s*(?:주|경매|회차)|직전|다음|최근|주차/.test(x) && !Y) { if (cars.length || !/최근|이번|지난|직전/.test(x) || /다음|개월|\d\s*(?:개|회차|달)/.test(x)) return null; }
    if (sd) { var d = (Y || L) + '-' + ('0' + +sd[1]).slice(-2) + '-' + ('0' + +sd[2]).slice(-2); if (d !== LD) { m1 = m2 = +sd[1]; Y = Y || L; note = '차종별 값은 달 단위로 있어 ' + m1 + '월 전체로 답합니다. 회차 하나만 나눈 값은 ' + md(LD) + ' 경매만 있습니다.'; } else if (cars.length) return null; else Y = 0; }
    else if ((m = x.match(/(1[0-2]|[1-9])\s*월?\s*(?:~|-|부터)\s*(1[0-2]|[1-9])\s*월/)) && +m[1] < +m[2]) { m1 = +m[1]; m2 = +m[2]; Y = Y || L; }
    else if ((m = x.match(/(?:^|[^\d])(1[0-2]|[1-9])\s*월/))) { m1 = m2 = +m[1]; Y = Y || L; }
    else if (/이번\s*달|이달|금월/.test(x)) { m1 = m2 = LM; Y = L; }
    else if (/지난\s*달|전월|저번\s*달/.test(x)) { m1 = m2 = LM === 1 ? 12 : LM - 1; Y = LM === 1 ? L - 1 : L; }
    else if ((m = x.match(/([1-4])\s*분기/))) { m1 = m[1] * 3 - 2; m2 = m[1] * 3; Y = Y || L; }
    else if ((m = x.match(/(상|하)\s*반기/))) { m1 = m[1] === '상' ? 1 : 7; m2 = m1 + 5; Y = Y || L; }
    if (mby && !Y) Y = L;
    var out = /출품|나온|나오/.test(x) && !/낙찰|팔/.test(x), rt = /낙찰\s*률|낙찰\s*율/.test(x), S = src('경매 결과 차종별 집계(' + Y0 + '.01 ~ ' + LD.replace(/-/g, '.') + ')'), pc = function (n, w) { return n ? Math.round(w / n * 1000) / 10 : 0; };
    if (!Y) {   // 기간이 없으면 최근 회차. 차종 하나는 이미 있는 답(회원사 분석)으로 넘김
      if (cars.length || !LT || /차종/.test(x) && !sd) return null;
      var c = function (n) { return LT.cols.indexOf(n); }, V = LT.rows.map(function (r) { return [r[0], r[c('출품(대)')], r[c('낙찰(대)')]]; }).sort(function (a, b) { return out ? b[1] - a[1] : b[2] - a[2]; }).slice(0, 10); ST.ctx = { q: x };
      return '<p><b>' + md(LT.last || LD) + ' 경매에서 가장 많이 ' + (out ? '나온' : '낙찰된') + ' 차종은 ' + esc(V[0][0]) + ' ' + n0(V[0][out ? 1 : 2]) + '대입니다.</b></p>' + table(['차종', '낙찰(대)', '출품(대)', '낙찰률(%)'], V.map(function (r) { return [r[0], r[2], r[1], pc(r[1], r[2])]; }), [0, 0, 0, 'p']) + src('회원사 분석 최근 경매 차량 분석(차종별)');
    }
    if (Y > L || Y < Y0) { if (Y > L) return null; ST.ctx = { q: x }; return tk('차종별 출품 · 낙찰은 ' + Y0 + '년부터 있습니다. "' + (cars[0] || '가장 많이 팔린 차종') + ' ' + (L - 1) + '년" · "' + (cars[0] || '가장 많이 팔린 차종') + ' 올해"처럼 물어봐 주세요.') + S; }
    var A = MT.rows.filter(function (r) { return r[0] === Y && (!m1 || r[1] >= m1 && r[1] <= m2); }); if (!A.length) return null;
    var tot = A.reduce(function (a, r) { return [a[0] + r[3], a[1] + r[4]]; }, [0, 0]), G = {}, K = [], pe = Y + '년' + (m1 ? ' ' + (m1 === m2 ? m1 + '월' : m1 + '~' + m2 + '월') : ''), tail = Y === L && (!m1 || m2 >= LM) ? '(' + md(LD) + '까지)' : '';
    A.forEach(function (r) { var g = G[r[2]]; if (!g) { g = G[r[2]] = [r[2], 0, 0]; K.push(g); } g[1] += r[3]; g[2] += r[4]; }); note = note ? '<p class="cbm">' + note + '</p>' : '';
    if (cars.length) {
      var Q = cars.map(function (n) { return G[n] || [n, 0, 0]; }), W = K.slice().sort(function (a, b) { return b[2] - a[2]; }); ST.ctx = { q: x };
      if (Q.length > 1) { var P = Q.slice().sort(function (a, b) { return rt ? pc(b[1], b[2]) - pc(a[1], a[2]) : out ? b[1] - a[1] : b[2] - a[2]; }); return note + '<p><b>' + pe + ' ' + P.map(function (r) { return esc(r[0]) + ' ' + (rt ? pc(r[1], r[2]).toFixed(1) + '%' : n0(r[out ? 1 : 2]) + '대'); }).join(', ') + '입니다' + tail + '.</b></p>' + table(['차종', '낙찰(대)', '출품(대)', '낙찰률(%)'], P.map(function (r) { return [r[0], r[2], r[1], pc(r[1], r[2])]; }), [0, 0, 0, 'p']) + S; }
      var q = Q[0]; if (!q[1]) return note + tk(q[0] + '은(는) ' + pe + tail + ' 경매에 출품되지 않았습니다.') + S;
      var h = kp(q[0] + ' ' + pe + ' ' + (rt ? '낙찰률 ' + p1(pc(q[1], q[2])) : (out ? '출품 ' + n0(q[1]) : '낙찰 ' + n0(q[2])) + '대') + tail, [['낙찰', n0(q[2]) + '대', '전체 낙찰의 ' + p1(q[2] / tot[1] * 100), '낙찰 많은 순 ' + (W.indexOf(q) + 1) + '위', 'nt'], ['출품', n0(q[1]) + '대', '전체 출품의 ' + p1(q[1] / tot[0] * 100), '', 'nt'], ['낙찰률', p1(pc(q[1], q[2])), '', '전체 ' + p1(pc(tot[0], tot[1])), 'nt']]);
      if (m1 !== m2 || !m1) h += table(['월', '낙찰(대)', '출품(대)', '낙찰률(%)'], A.filter(function (r) { return r[2] === q[0]; }).map(function (r) { return [r[1] + '월', r[4], r[3], pc(r[3], r[4])]; }), [0, 0, 0, 'p']);
      return note + h + S;
    }
    var Z = K.filter(function (r) { return r[0] !== '미상' && !/^기타/.test(r[0]) && (!rt || r[1] >= (m1 && m1 === m2 ? 30 : 200)); }).sort(function (a, b) { return rt ? pc(b[1], b[2]) - pc(a[1], a[2]) : out ? b[1] - a[1] : b[2] - a[2]; }).slice(0, 10); if (Z.length < 3) return null; ST.ctx = { q: x };
    var vv = function (r) { return rt ? p1(pc(r[1], r[2])) : n0(r[out ? 1 : 2]) + '대'; }, sh = function (r) { return rt ? '낙찰 ' + n0(r[2]) + ' / ' + n0(r[1]) + '대' : '전체의 ' + p1(r[out ? 1 : 2] / tot[out ? 0 : 1] * 100); };
    return note + kp(pe + tail + (rt ? ' 낙찰률이 가장 높은 차종은 ' : ' 가장 많이 ' + (out ? '나온' : '낙찰된') + ' 차종은 ') + Z[0][0] + '(' + vv(Z[0]) + ')', Z.slice(0, 3).map(function (r, i) { return [(i + 1) + '위 ' + r[0], vv(r), sh(r), '', 'nt']; })) + table(['차종', '낙찰(대)', '출품(대)', '낙찰률(%)'], Z.map(function (r) { return [r[0], r[2], r[1], pc(r[1], r[2])]; }), [0, 0, 0, 'p']) + (rt ? '<p class="cbm">출품 ' + (m1 && m1 === m2 ? 30 : 200) + '대 이상 차종만 순위에 넣음</p>' : '') + S;
  }
  /* 2026-12-28 06:41 점검: 지난 회차의 팀별 초회 · 재출품 출품대수(주간보고 초회 · 재출품 탭). 전에는 날짜를 적어도 다음 경매 출품 구성으로 답했음 */
  function teamOrd(x) {
    var s = String(x).replace(/\s+/g, ''); if (!/초회|신규출품|첫출품|처음출품|재출품/.test(s) || /낙찰|유찰|재고|공매|후상담|안한|안나온|안된|않|못|희망가|가격|오더|매치|매칭|공급|업체|상사|차종|모델|회원|목표|예상|예측|다음|왜|이유|원인|뜻|추이|추세|주보|월보|일보|보고|kai|차수|[2-5]회(?!차)/i.test(s)) return null;
    var Ts = teamsHit(x).filter(function (t) { return TEAMS.slice(0, 5).some(function (z) { return z[0] === t[0]; }); }), byT = /팀별|팀마다|각팀|(?:어느|무슨|어떤)팀|(?:제일|가장)\S{0,6}팀/.test(s); if (!Ts.length && !byT || Ts.length !== teamsHit(x).length) return null;
    var w = qx_reports_when(x); if (!w.r || w.up || w.yr && +w.r[0].slice(0, 4) !== LYR()) return null; var O = qx_reports_ordTb(); if (!O) return null;
    var D = O.ds, kd = (+w.r[0].slice(5, 7)) + '/' + (+w.r[0].slice(8, 10)), i = D.indexOf(kd), sr = src('주간보고 초회 · 재출품 탭(' + D[0] + '~' + D[D.length - 1] + ' 경매)');
    if (i < 0) return qx_reports_newer(w.r) ? null : tk(md(w.r[0]) + ' 팀별 초회 · 재출품 출품대수는 지금 게시된 주간보고에 없습니다(' + D[0] + '~' + D[D.length - 1] + ' 회차만 있음). 전사 값은 "' + kd + ' 신규 출품 몇 대"로 물어봐 주세요.') + sr;
    var re = /재출품/.test(s) && !/초회|신규출품|첫출품|처음출품/.test(s), v = function (k) { var a = O.T['전체'][k], b = O.T['초회'] && O.T['초회'][k]; return a && b ? [a[i].n, b[i].n, a[i].n - b[i].n] : null; }, al = v('합계'); if (!al) return null; ST.ctx = { q: x };
    var nm = re ? '재출품' : '초회 출품', z = re ? 2 : 1;
    if (Ts.length === 1 && !byT) { var t = v(Ts[0][0]); if (!t || !t[0]) return null; var A = ['초회 출품', n0(t[1]) + '대', p1(t[1] / t[0] * 100), '', 'nt'], B = ['재출품', n0(t[2]) + '대', p1(t[2] / t[0] * 100), '', 'nt'];
      return kp(Ts[0][0] + ' ' + md(w.r[0]) + ' ' + nm + ' ' + n0(t[z]) + '대(' + p1(t[z] / t[0] * 100) + ')', (re ? [B, A] : [A, B]).concat([['출품', n0(t[0]) + '대', '', '', 'nt'], ['전사 ' + nm, n0(al[z]) + '대', p1(al[z] / al[0] * 100), '비교', 'nt']])) + sr; }
    var L = (Ts.length > 1 ? Ts.map(function (t) { return t[0]; }) : Object.keys(O.T['전체']).filter(function (k) { return k !== '합계'; })).map(function (k) { return [k, v(k)]; }).filter(function (r) { return r[1] && r[1][0]; }), rt = /비중|비율/.test(s); if (!L.length) return null;
    L.sort(function (a, b) { return rt ? b[1][z] / b[1][0] - a[1][z] / a[1][0] : b[1][z] - a[1][z]; });
    return '<p><b>' + esc(md(w.r[0]) + ' ' + nm + ' ' + n0(al[z]) + '대 · 출품 ' + n0(al[0]) + '대의 ' + p1(al[z] / al[0] * 100)) + '</b></p>' + table(['팀', '초회 출품(대)', '재출품(대)', '출품(대)', nm + ' 비중(%)'], L.concat(Ts.length > 1 ? [] : [['전체', al]]).map(function (r) { return [r[0], r[1][1], r[1][2], r[1][0], Math.round(r[1][z] / r[1][0] * 1000) / 10]; }), [0, 0, 0, 0, 'p']) + sr;
  }
  function q1226(x) {
    x = qx_split(String(x || '')); if (!KB) return null;
    var mf = qx_market_monfu(x); if (mf) return mf;
    if (/(?:월|화|목|금|토|일)요일|주말|휴일|공휴일/.test(x) && !/\d\s*[\/월년]|회차|(?:며칠|얼마나?)\s*(?:이나\s*)?남/.test(x) && /경매(?!운영|영업|지원|대수)/.test(x) && /열|하나|하니|하냐|해요|해\s*[?？]|있어|있나|있니|있냐|있습|쉬|안\s*해/.test(x) && !/일보|주보|보고|낙찰|출품|유찰|실적|결과|공매|예상|재고|kai|라이브/i.test(x)) { var na0 = nextAuc(); return tk('경매는 매주 수요일에 열립니다.' + (na0 ? ' 다음 경매는 ' + na0.t + '입니다.' : '') + ' 경매장 운영 시간과 휴무 일정은 경매지원팀 공지를 확인해 주세요.'); }
    try { var e_nr = newRound(m26(x)) || teamOrd(m26(x)) || carYear(m26(x)); if (e_nr) return e_nr; } catch (e) {}
    try { var e_matchup = qx_matchup(m26(x)); if (e_matchup) return e_matchup; } catch (e) {}
    if (/한\s*달|매달|매월|월\s*평균/.test(x) && /경매|회차/.test(x) && /몇\s*(?:번|회(?!차)|차례)|횟수/.test(x) && !/공매|유찰|출품|낙찰/.test(x)) return tk('경매는 매주 수요일에 한 번 열려 한 달에 4회 또는 5회입니다. 올해 달별 회차 수는 "11월 경매 몇 번 했어"처럼 물어봐 주세요.');
    if (/월\s*별|매달|달\s*마다/.test(x) && /낙찰|출품|실적|유찰/.test(x) && !/팀|업체|국가|나라|수출|내수|회원|공매|후상담|재고|차종|목표|매출|이익|시장|경매장|점유|신규|재출품|초회|예상|예측|희망가|kai|라이브|뉴스|주보|월보/i.test(x) && !teamsHit(x).length && !countriesHit(x).length && !qx_market_house(x).length && !qx_market_cars(x).length) {   // 당사 월별 실적(공식 값)
      var yy9 = (x.match(/(20\d\d)\s*년/) || [])[1], y9 = yy9 ? +yy9 : /재작년/.test(x) ? LYR() - 2 : /작년|지난\s*해/.test(x) ? LYR() - 1 : LYR(), M9 = []; rounds().forEach(function (r) { if (+r[1] !== y9) return; var a = M9[+r[2]] = M9[+r[2]] || [r[2] + '월', 0, 0, 0]; a[1]++; a[2] += r[3]; a[3] += r[4]; }); M9 = M9.filter(Boolean);
      if (M9.length > 1) { var c9 = /낙찰\s*[률율]|유찰\s*[률율]/.test(x) || !/출품|낙찰/.test(x) ? 4 : /낙찰/.test(x) && !/출품/.test(x) ? 3 : 2; M9.forEach(function (a) { a.push(Math.round(a[3] / a[2] * 1000) / 10); }); var b9 = M9.slice().sort(function (a, b) { return b[c9] - a[c9]; }); ST.ctx = { q: x };
        return '<p><b>' + y9 + '년 월별 ' + ['', '', '출품은', '낙찰은', '낙찰률은'][c9] + ' ' + b9[0][0] + '(' + (c9 === 4 ? p1(b9[0][4]) : n0(b9[0][c9]) + '대') + ')이 가장 ' + (c9 === 4 ? '높고 ' : '많고 ') + b9[b9.length - 1][0] + '(' + (c9 === 4 ? p1(b9[b9.length - 1][4]) : n0(b9[b9.length - 1][c9]) + '대') + ')이 가장 ' + (c9 === 4 ? '낮습니다.' : '적습니다.') + '</b></p>' + table(['월', '경매 회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], M9, [0, 0, 0, 0, 'p']) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값' + (y9 === LYR() ? ', ' + qx_market_md(lastDate()) + ' 회차까지' : '') + ')'); } }
    try { var e_mon = qx_market_mon(m26(x)); if (e_mon) return e_mon; } catch (e) {}
    try { var e_reports = qx_reports(m26(x)); if (e_reports) return e_reports; } catch (e) {}
    try { var e_kai = qx_kai(m26(x)); if (e_kai) return e_kai; } catch (e) {}
    try { var e_market = qx_market(m26(x)); if (e_market) return e_market; } catch (e) {}
    var work = /출품|낙찰|매출|이익|실적|수출|재고|공매|목표|회차|주가|주식|뉴스|기사|반도체/;
    if (!work.test(x) && (/(?:ai|에이\s*아이|인공\s*지능)\S*\s*(?:기반|모델|엔진|종류|뭐\s*(?:써|쓰|사용)|무엇을?\s*(?:써|쓰|사용))|(?:무슨|어떤)\s*(?:ai|인공\s*지능)/i.test(x) || (/제미나이|gemini|엔비디아|nvidia/i.test(x) && /너|네|봇|기반|써|쓰|이야|이니|인가|맞/.test(x)))) return ABOUT;
    if (/토요일|일요일|주말|휴일|공휴일/.test(x) && /일보|일간\s*보고/.test(x) && /나와|나오|올라|올려|올리|게시|쉬|발행/.test(x) && !/\d\s*[\/월]\s*\d/.test(x)) {
      var dd0 = KB.docs.filter(function (d) { return d.name === '일간보고'; })[0], bm = dd0 && dd0.text.match(/기준일\s*(\d{4}\.\d{2}\.\d{2}\s*\([월화수목금토일]\))/);
      return tk('일간보고는 영업일 저녁(18시 이후)에 올라가고, 토요일 · 일요일 · 공휴일에는 새로 올리지 않습니다.' + (bm ? ' 지금 최신본은 기준일 ' + bm[1] + ' 일간보고입니다.' : ''));
    }
    var na = nextAuc(), k = kst(), ld = lastDate(), nd = na ? new Date(Date.UTC(na.y || k.y + (na.mo < k.mo ? 1 : 0), na.mo - 1, na.dd)) : null, W = 7 * 864e5, f = function (d) { return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '(수)'; };
    var HOLI = ' 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.';
    // 2026-12-27 새벽 점검: 첫 경매는 그 해 첫 수요일로 셈(1월에 물으면 내년 첫 경매가 하루 어긋나던 것). 새해 · 신년은 1월에는 올해
    if (/첫(?!\s*회의)|처음/.test(x) && /경매|회차/.test(x) && !/출품|낙찰|목표|실적|매출|유찰|결과/.test(x)) { var yq = (x.match(/20\d\d/) || [])[0], ty = yq ? +yq : /내년/.test(x) ? k.y + 1 : /새해|신년/.test(x) ? (k.mo === 1 ? k.y : k.y + 1) : /올해|금년/.test(x) && k.y > +ld.slice(0, 4) ? k.y : 0;
      if (ty > +ld.slice(0, 4)) { var fw = dWed(ty, 1); return tk((ty === k.y + 1 ? '내년' : ty === k.y ? '올해' : ty + '년') + ' 첫 경매는 매주 수요일 일정 기준 ' + ty + '년 ' + md(fw) + (aucOver(fw) ? '였습니다.' : '입니다.' + HOLI)); } }
    var m = x.match(/(1[0-2]|[1-9])\s*[\/월]\s*(3[01]|[12]\d|[1-9])\s*일?/), isN = !!(m && na && +m[1] === na.mo && +m[2] === na.dd && nd.toISOString().slice(0, 10) > ld);
    if (isN && /마지막/.test(x)) { var z = new Date(nd.getTime()); while (new Date(z.getTime() + W).getUTCFullYear() === nd.getUTCFullYear()) z = new Date(z.getTime() + W); return tk(z.getTime() === nd.getTime() ? '네, ' + f(nd) + ' 경매가 매주 수요일 일정 기준 올해 마지막 경매입니다. 예상은 "다음 경매 예상"으로 물어봐 주세요.' + HOLI : '아니요. 매주 수요일 일정 기준 올해 마지막 경매는 ' + f(z) + '입니다.' + HOLI); }
    if (isN && /매출|이익/.test(x) && !/수수료|팀|영업이익|fc|시너지|매입|영업/i.test(x.replace(/매출\s*이익/g, ''))) return answer('다음 경매 매출이익 예상');
    if (m && !isN && /예상|예측/.test(x) && !/실제|오차|대비|일보|일간|비교/.test(x)) { var td = new Date(Date.UTC(k.y, k.mo - 1, k.dd)), t1 = new Date(Date.UTC(k.y + (+m[1] < k.mo ? 1 : 0), +m[1] - 1, +m[2])); if (nd && t1 > nd && (t1 - td) / 864e5 < 60) return tk((+m[1]) + '/' + (+m[2]) + ' 경매 예상은 아직 게시 자료에 없습니다. 일간보고는 바로 다음 회차만 예상하며, 지금은 ' + na.t + ' 경매 예상이 있습니다. "다음 경매 예상"으로 물어봐 주세요.'); }
    if (/회차\s*번호|(?:다음|이번|최근|지난|직전)\s*(?:주\s*)?(?:경매|회차)\S*\s*(?:몇\s*회차|몇\s*번째\s*(?:회차|경매))/.test(x) && !/공매|연속|유찰|출품번호/.test(x)) {
      var wd = KB.docs.filter(function (d) { return d.name === '주간보고'; })[0], wm = wd && wd.text.match(/경매\s*(\d{1,2})\/(\d{1,2})\(수\)\s*(\d{4})회차/);
      if (wm && nd) { var b = new Date(Date.UTC(k.y - (+wm[1] > k.mo ? 1 : 0), +wm[1] - 1, +wm[2])), L = new Date(ld + 'T00:00:00Z'), last = /최근|지난|직전/.test(x), wk1 = last || !/(?:이번|다음)\s*주/.test(x) ? '' : dAdd(dAdd(dToday(), 2 - (k.wd + 6) % 7), /다음\s*주/.test(x) ? 7 : 0), t = last ? L : wk1 ? new Date(wk1 + 'T00:00:00Z') : nd, no = +wm[3] + Math.round((t - b) / W); return '<p><b>' + (last ? '가장 최근 ' : wk1 ? (/다음\s*주/.test(x) ? '다음 주 ' : '이번 주 ') : '다음 ') + '경매 ' + f(t) + '은 ' + no + '회차입니다.</b></p><p>' + f(b) + ' ' + wm[3] + '회차(주간보고)부터 매주 한 회차씩 셉니다.</p>' + src('주간보고 머리 줄의 회차 번호'); }
    }
    // 팀 하나의 최근 8개 회차 희망가 내림(MATCH-UP 이행률 표 합)
    if (/희망가/.test(x) && /내린|내렸|내림|인하/.test(x) && /(?:최근|지난)\s*(?:8|여덟)\s*개?\s*회차/.test(x) && teamsHit(x).length === 1) { var IT = KB.tables['매칭테이블 이행률'], tn = teamsHit(x)[0], nm = String(tn.disp || tn.name || tn[0] || tn), ir = IT ? IT.rows.filter(function (r) { return r[1] !== '전체' && (r[1] === nm || r[1].indexOf(nm) === 0 || nm.indexOf(r[1]) === 0); }) : [];
      if (ir.length >= 2) { var q4 = sumBy(ir, 4), q5 = sumBy(ir, 5), q6 = sumBy(ir, 6); if (q5) return kp('MATCH-UP ' + ir[0][1] + ' · 최근 ' + ir.length + '개 회차(' + ir[0][0] + ' ~ ' + ir[ir.length - 1][0] + ') 희망가 내림', [['희망가 내림 비율', p1(q4 / q5 * 100), '', '가격 조정 대상 ' + n0(q5) + '대 중 ' + n0(q4) + '대', 'nt'], ['그중 낙찰', n0(q6) + '대', '']], '') + src('MATCH-UP 오더 성과(팀별 이행률)'); } }
    // 회차별 차종 순위는 게시 자료에 없어 최근 8개 회차 초회 낙찰 순위로 답하고 그렇게 밝힘
    if (/차종|모델|어떤\s*차|무슨\s*차/.test(x) && /(?:이번|지난|저번|최근)\s*(?:주|경매|회차)(?!\s*\d)|\d\s*\/\s*\d/.test(x) && !/최근\s*\d+\s*개/.test(x) && /제일|가장|많이|잘/.test(x) && /팔린|팔렸|낙찰/.test(x) && !/수출|국가|나라|유찰|재고|공매|라이브|KAI|후상담|팀/i.test(x) && !countriesHit(x).length) { var SP = KB.tables['공급 부족 차량 리스트'];
      if (SP) { var sr = SP.rows.slice().sort(function (a, b) { return b[2] - a[2]; }).slice(0, 5); return '<p><b>회차 하나만의 차종 순위는 게시 자료에 없습니다.</b> 최근 8개 회차에 처음 출품해 바로 낙찰된 차가 많은 차종은 ' + esc(sr[0][1]) + ' ' + n0(sr[0][2]) + '대가 1위입니다.</p>' + table(['차종 · 연식', '초회 낙찰(대)', '초회 출품(대)', '초회 낙찰률(%)'], sr.map(function (r) { return [r[1], r[2], r[3], r[4]]; }), [1, 2, 3]) + src('MATCH-UP 공급 부족 차량 리스트(최근 8개 회차, 30종 안에서의 순위)'); } }
    // 이번 달 목표까지 남은 값
    if (/목표/.test(x) && /남았|남은|모자라|부족한|더\s*(?:해야|팔아야|필요)/.test(x) && /이번\s*달|당월|\d+\s*월(?!\s*\d)/.test(x) && !/연|올해|주\s*목표|회원|공급\s*부족|내년/.test(x.replace(/연말/g, '')) && !teamsHit(x).length) { var WL = linesOf('주간보고'), w0 = -1; WL.some(function (l, i) { if (/^\d+월 누적\s*\(/.test(l)) { w0 = i; return true; } return false; });
      if (w0 >= 0) { var wt = WL.slice(w0, w0 + 24).join('\n'), mo = wt.match(/^(\d+)월/)[1], am = x.match(/(\d+)\s*월/); if (!am || am[1] === mo) { var G = [['출품대수', '대', /출품/], ['낙찰대수', '대', /낙찰(?!\s*률)|팔/], ['매출이익', '억원', /매출\s*이익/], ['영업이익', '억원', /영업\s*이익/]], want = G.filter(function (g) { return g[2].test(x); }); if (!want.length) want = G;
        var gc = want.map(function (g) { var gm = (wt.split('\n').filter(function (l) { return l.indexOf(g[0]) === 0; })[0] || '').match(/([\d,.]+)\s*\/\s*([\d,.]+)\s*(?:대|억원)/); if (!gm) return null; var a1 = +gm[1].replace(/,/g, ''), g1 = +gm[2].replace(/,/g, ''), df1 = Math.round((g1 - a1) * 100) / 100; return [g[0], df1 > 0 ? (g[1] === '대' ? n0(df1) : df1.toFixed(2)) + g[1] + ' 남음' : '목표 달성', '', '실적 ' + gm[1] + ' / 월 목표 ' + gm[2] + g[1], 'nt']; }).filter(Boolean);
        if (gc.length) return kp(mo + '월 목표까지 남은 값', gc, '지난 회차까지 누적 기준') + src('주간보고 ' + mo + '월 누적'); } } }
    if (/라이브\s*옥션|KAI(?!엔)/i.test(x) && /유찰/.test(x) && /국내\s*경매/.test(x)) return answer('KAI 유찰 보관 재고 몇 대');
    // 2026-12-26 13:41 점검: 최근 8개 회차 합 희망가 내린 차, 지난 주차 신규 · 탈퇴 회원
    if (/희망가/.test(x) && /내린|내렸|인하/.test(x) && /(?:최근|지난)\s*(?:8|여덟)\s*개?\s*회차/.test(x) && !/팀|출영|fc|법인|플랫폼|시너지|출품영업|율|률|비율|평균/i.test(x)) { var SM = KB.tables['매칭테이블 시뮬레이션'], s8 = SM && SM.rows.filter(function (r) { return /8개/.test(r[0]); })[0];
      if (s8) return kp('MATCH-UP ' + s8[0] + ' · 희망가 내린 차', [['희망가 내린 차', n0(s8[2]) + '대', '', '가격 조정 대상 ' + n0(s8[1]) + '대의 ' + p1(s8[2] / s8[1] * 100), 'nt'], ['그중 가격 조정 대상 낙찰', n0(s8[3]) + '대', ''], ['나머지도 모두 내렸다면', '+' + n0(s8[4]) + '대', '', '추가 낙찰 추정', 'nt']], '') + src('MATCH-UP 오더 시뮬레이션'); }
    var wq = x.match(/(1[0-2]|[1-9])\s*월\s*([1-5])\s*주차/); if (wq && /신규|탈퇴/.test(x) && /회원/.test(x) && !/출품/.test(x)) { var LW = KB.tables['회원 현황 지난 주차'], lz = LW && LW.rows[0];
      if (lz && String(lz[0]).replace(/\s+/g, '') === wq[1] + '월' + wq[2] + '주차') return kp('회원 현황 · ' + lz[0], [['신규 회원', n0(lz[5]) + '개소', ''], ['탈퇴 회원', n0(lz[6]) + '개소', ''], ['총회원', n0(lz[1]) + '개소', '', lz[2] + ' ' + n0(lz[3]) + '개소', 'nt']], '') + src('주간보고 보관본 회원 현황'); }
    if (/희망가/.test(x) && /유찰|재고|가격\s*조정|회원\s*부족/.test(x) && /비싼|비싸|높은|최고|낮은|싼|저렴/.test(x) && /제일|가장|순|차\b|차량|차\s*$|\d+\s*대/.test(x) && !/기준\s*낙찰가|보다|대비|%|프로|퍼센트|팀별|각\s*팀|팀마다|팀\s*순|어느\s*팀|후상담|공매|평균|erp|자산|내린|올린/i.test(x) && !teamsHit(x.replace(/팀장\S*/g, ' ')).length) {
      var VT = KB.tables['현재 유찰 재고 차량'], c = function (n) { return VT.cols.indexOf(n); }, hp = c('희망가(만원)'), lo = /낮은|저렴|(?:^|[^비])싼/.test(x), vj = /가격\s*조정/.test(x) ? '가격 조정' : /회원\s*부족/.test(x) ? '회원 부족' : '';
      var sf = stkSel(x), rk9 = function (VR, t) { return '<p><b>' + (t ? esc(t) + ' ' : '') + '유찰 재고 ' + n0(VR.length) + '대 중 희망가 ' + (lo ? '낮은' : '높은') + ' 순</b> · 1위 ' + esc(VR[0][c('차종 · 연식')]) + ' ' + n0(VR[0][hp]) + '만원</p>' + table(['출품번호', '차종 · 연식', '트림', '희망가(만원)', '기준 낙찰가(만원)', '유찰(회)', '출품 팀', '판정'], VR.slice(0, 10).map(function (r) { return [r[c('출품번호')], r[c('차종 · 연식')], r[c('트림')], +r[hp], +r[c('낙찰가 중앙값(만원)')] || '없음', +r[c('최근 기간 유찰(회)')], r[c('출품 팀')], r[c('판정')]]; }), [0, 0, 0, 0, 0, 0, 0, 0], [2, 5]) + src(VT.desc); };
      if (sf) { var V9 = VT.rows.filter(function (r) { return +r[hp] > 0 && (!vj || r[c('판정')] === vj) && sf.f(r); }).sort(function (p, q) { return lo ? p[hp] - q[hp] : q[hp] - p[hp]; }); if (V9.length) return rk9(V9, sf.t + (vj ? ' ' + vj : '')); }   // 2026-12-27: 제조사 · 유종만 있으면 그 안에서 순위
      // 차종 · 출품처 · 트림 · 유종이 들어 있으면 그 조건으로 찾는 답에 맡김(말투가 앞뒤에 붙어도 순위 답은 그대로)
      var cx = x.replace(/\s+/g, ''), tk2 = x.replace(/희망가|유찰|재고|가격\s*조정|회원\s*부족|차량|출품/g, ' ').split(/[\s,.?？!]+/).filter(function (w) { return w.length >= 2; }), cs2 = ['차종 · 연식', '출품처', '트림', '유종', '평가등급', '사고 구분'].map(c);
      var kn = /벤츠|BMW|아우디|현대|기아|제네시스|쌍용|르노|쉐보레|볼보|포르쉐|렉서스|토요타|혼다|테슬라|지프|랜드로버|푸조|폭스바겐|미니|\d{4}\s*년식/i.test(x) || FUEL.some(function (f) { return f[0].test(x); }) || VT.rows.some(function (r) { var mn = String(r[c('차종 · 연식')]).replace(/\s*\d{4}년식.*$/, '').replace(/\(.*?\)/g, '').replace(/^더\s*뉴|\s+/g, ''); return (mn.length >= 2 && cx.indexOf(mn) >= 0) || tk2.some(function (w) { return cs2.some(function (z) { return String(r[z] || '').indexOf(w) >= 0; }); }); });
      var cw = kn && tk2.filter(function (w) { return /^[가-힣A-Za-z0-9]{2,}$/.test(w) && VT.rows.some(function (r) { return String(r[c('차종 · 연식')]).replace(/\s+/g, '').indexOf(w) >= 0; }) && !cs2.slice(1).some(function (z) { return VT.rows.some(function (r) { return String(r[z] || '') === w; }); }); });   // 차종 하나면 그 차종 안에서 순위
      var car1 = cw && cw.length === 1 && /[가-힣]{2,}/.test(cw[0]) && !/\d{4}\s*년식|디젤|가솔린|휘발유|lpg|하이브리드|전기/i.test(x) && !teamsHit(x).length ? cw[0] : '';
      if (!kn || car1) { var VR = VT.rows.filter(function (r) { return +r[hp] > 0 && (!vj || r[c('판정')] === vj) && (!car1 || String(r[c('차종 · 연식')]).replace(/\s+/g, '').indexOf(car1) >= 0); }).sort(function (p, q) { return lo ? p[hp] - q[hp] : q[hp] - p[hp]; });
        if (VR.length) return '<p><b>' + (car1 ? esc(car1) + ' ' : '') + (vj ? vj + ' ' : stkFull() ? '' : '가격 조정 · 회원 부족 ') + '유찰 재고 ' + n0(VR.length) + '대 중 희망가 ' + (lo ? '낮은' : '높은') + ' 순</b> · 1위 ' + esc(VR[0][c('차종 · 연식')]) + ' ' + n0(VR[0][hp]) + '만원</p>' + table(['출품번호', '차종 · 연식', '트림', '희망가(만원)', '기준 낙찰가(만원)', '유찰(회)', '출품 팀', '판정'], VR.slice(0, 10).map(function (r) { return [r[c('출품번호')], r[c('차종 · 연식')], r[c('트림')], +r[hp], +r[c('낙찰가 중앙값(만원)')] || '없음', +r[c('최근 기간 유찰(회)')], r[c('출품 팀')], r[c('판정')]]; }), [0, 0, 0, 0, 0, 0, 0, 0], [2, 5]) + src('MATCH-UP 프로젝트 현재 유찰 재고'); }
    }
    if (/수출\s*(?:회원사\s*)?비중/.test(x) && !/내수|국가|나라|권역|팀|영업|매입|시너지|fc|작년|20\d\d|회차별|환경/i.test(x) && !countriesHit(x).length) {
      var ed = KB.docs.filter(function (d) { return d.name === '회원사 분석'; })[0], em = ed && ed.text.match(/(\d+)월 회차당 평균\n([\d,]+)대\n전사 비중 ([\d.]+)%\n(\d+)월 회차당 평균\n([\d,]+)대\n[^\n]*\n\d+월 전사 비중\n([\d.]+)%/);
      if (em) { var y = x.replace(/이번\s*달|이달|당월/g, em[4] + '월').replace(/지난\s*달|저번\s*달|직전\s*달|전월/g, em[1] + '월'), ms = (y.match(/(1[0-2]|[1-9])(?=\s*월)/g) || []).filter(function (v, i, a2) { return a2.indexOf(v) === i; }), ok = ms.length && ms.every(function (v) { return v === em[1] || v === em[4]; }) && (ms.indexOf(em[4]) >= 0) && !/\d\s*[\/월]\s*\d+\s*일?(?!\s*월)/.test(y.replace(/월\s*\d+\s*월/g, '월'));
        if (ok) { var df = Math.round((+em[6] - +em[3]) * 10) / 10; return kp('수출 비중(수출 회원사 낙찰 ÷ 전체 낙찰)', [[em[4] + '월', em[6] + '%', '', '회차당 수출 낙찰 ' + em[5] + '대', 'nt'], [em[1] + '월', em[3] + '%', '', '회차당 수출 낙찰 ' + em[2] + '대', 'nt'], ['차이', (df < 0 ? '▼' + (-df).toFixed(1) : '+' + df.toFixed(1)) + '%p', '', em[4] + '월 − ' + em[1] + '월', 'nt']], '') + src('회원사 분석(수출 회원사)'); } }
    }
    return null;
  }
  /* 2026-12-26 전체 점검: 새 규칙들이 채움말(명절 · 자사 · 만드는 …)과 붙여 쓴 글자를 질문 내용으로 읽던 것 → 규칙에 넘기기 전에 뗌 */
  function l26(q) {
    var x = String(q || '').trim().replace(/([가-힣a-z0-9])\s*(?:알려|보여|정리해)\s*주시면\s*감사(?:하겠습니다|합니다|해요|드려요)\s*[.!~]*$/i, '$1'), y = x.replace(/^(?:출근하자마자|출근해서|퇴근해서|명절\s*앞두고|회의\s*자료\s*만드는\s*중인데|보고서\s*쓰는\s*중인데|바쁘신데\s*죄송하지만|(?:월|화|수|목|금)요일\s*(?:아침|오전|오후)(?:에|이라|인데)|연말\s*보고\s*전에|연차\s*쓰기\s*전에|버스에서\s*보는데|(?:오늘|지금)\s*기준으로|(?:팀\s*)?회의\s*끝나고|거래처\s*미팅\s*전에|보고\s*준비\s*중인데|새해\s*계획\s*세우다가|연말\s*정산하다가|(?:대표님|실장님|팀장님)\s*보고\s*전인데|마지막\s*경매\s*준비하는데|월요일\s*첫\s*회의\s*전인데|연말이라\s*정신없는데|출근길\s*지하철인데)\s*(?=\S)/, '').replace(/(\S)\s*(?:(?:주간|월간|팀장|임원)\s*회의\s*(?:때|에|에서)\s*쓸게|(?:오늘|내일)\s*(?:미팅|회의)\s*때\s*볼게|종무\s*보고에\s*쓸게|(?:30일|수요일|마지막)\s*경매\s*전에\s*볼게|새해\s*(?:첫\s*)?회의\s*때\s*쓸게|1월\s*초에\s*다시\s*볼게|오늘\s*중으로\s*정리할게)\s*[.!~]*$/, '$1').replace(/(몇)\s*(프로|퍼센트)(?=체크)/, '$1 $2 ').trim();
    return y.length > 2 && /낙찰|출품|유찰|재고|수출|내수|회원|실적|매출|이익|목표|공매|오더|요청|희망가|경매|회차|팔린|팔려|팔렸|나갔|간\s*것|뉴스|기사|순위|몇\s*(?:대|개소|곳|프로)|얼마|차량|옥션|라이브|KAI|나라|\d/i.test(y) ? y : x;
  }
  function m26(q) { var x = l26(q), y = x.replace(/(\S)\s*근거도\s*같이\s*(?:알려|보여)\s*(?:줘|주세요)\S*$/, '$1').replace(/몇\s*(?:프로|퍼센트)(?=\s*체크)/, '얼마').replace(/어떻게\s*(?:돼|됐|되)\S*\s*[?？]*$/, '').trim(); return y.length > 2 ? y : x; }
  /* 2026-12-27 새벽 점검(calendar-2 · 9, planner-2): 올해 · 작년 · 이번 달 · 지난달과 이번 주 · 지난주 경매는 오늘 날짜 기준.
     안쪽 규칙은 마지막 회차의 연 · 월을 올해 · 이번 달로 보므로, 달이나 해가 바뀌고 새 회차가 아직 없을 때만 절대 표현(2026년 · 12월)으로 바꿔 넘기고
     자료가 없는 기간은 먼저 알린 뒤 지난 값을 함께 준다. 마지막 회차와 달이 같은 평소에는 질문을 바꾸지 않는다 */
  function pendAuc() {   // 끝났는데 결과가 아직 자료에 없는 경매일
    var s = lastDate(), t = dToday(), r = repAuc(), a = []; for (s = dAdd(s, 1); s <= t; s = dAdd(s, 1)) if (new Date(s + 'T00:00:00Z').getUTCDay() === 3 && aucOver(s) && !(r && r.iso === s && r.res)) a.push(s); return a;
  }
  function aucAsk(x) {   // 경매일 하나를 묻는 질문: 아직 예상도 없는 회차 · 끝났지만 결과가 없는 회차
    var X = fluff(String(x)).replace(/\s+/g, ' ');   // 2026-12-28(월): '… 다음 주에 볼게'를 다음 주 경매(1/6)를 묻는 말로 읽던 것
    if (!/출품|낙찰|유찰|결과|실적|성적|몇\s*대|예상|예측|매출|이익|달성|팀별|경매/.test(X) || /몇\s*(?:번\s*째\s*)?회차|공매|일정|언제|몇\s*시|요일|며칠|휴무|휴장|쉬|날씨|뉴스|기사|규제|연휴|재고|오더|기한|마감|요청|희망가|매치|match|매칭|kai|카이(?!엔)|라이브|보고서|일보|주보|월보|(?:일간|주간|월간)\s*보고|회원|환율|금리|보관|경매\s*(?:가|는|은|도)?\s*(?:있|하[나니는냐]|열|날|맞|여[나니는냐])/i.test(X)) return null;
    var L = lastDate(), LY = +L.slice(0, 4), t = dToday(), k = kst(), wk = dAdd(t, 2 - (k.wd + 6) % 7), r = repAuc(), R = rounds(), yq = (X.match(/(20\d\d)\s*년/) || X.match(/(?:^|[^\d])(2[4-9])\s*년(?!식)/) || [])[1], S = [], m, re = /(^|[^\d.\/])(1[0-2]|0?[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|0?[1-9])(\s*일)?(?![\d\/]|\s*(?:월|주|회차|번째|개|분기|차|~))/g;
    if (yq) yq = +yq < 100 ? 2000 + +yq : +yq;
    while ((m = re.exec(X))) { if (/월/.test(m[0]) && !m[4]) continue; var mo = +m[2], d = +m[3];
      if (yq) { S.push(dIso(yq, mo, d)); continue; } if (R.some(function (z) { return z[0] === dIso(LY, mo, d); })) { S.push(dIso(LY, mo, d)); continue; }
      [k.y - 1, k.y, k.y + 1].forEach(function (y) { var s = dIso(y, mo, d), g = (Date.parse(s) - Date.parse(t)) / 864e5; if (s > L && g >= -21 && g <= 60 && new Date(s + 'T00:00:00Z').getUTCDay() === 3) S.push(s); }); }
    var rel = 0; if (!S.length && !/\d\s*(?:\/|월)\s*\d/.test(X)) { rel = 1; var na = nextAuc();
      if (/오늘/.test(X) && k.wd === 3) S = [t]; else if (/오늘\s*(?:의\s*)?경매/.test(X) && pendAuc().length) S = [pendAuc()[0], 'w']; else if (/어제/.test(X) && k.wd === 4) S = [dAdd(t, -1)]; else if (/내일/.test(X) && k.wd === 2) S = [dAdd(t, 1)];
      else if (/이번\s*주|금주/.test(X)) S = [wk]; else if (/다음\s*주/.test(X)) S = [dAdd(wk, 7)]; else if (/다음\s*(?:번\s*)?(?:경매|회차)/.test(X) && na && !(r && r.res && !aucOver(dAdd(r.iso, 7)))) S = [na.iso];
      else if (/지난\s*주|저번\s*주/.test(X)) S = [dAdd(wk, -7), 'w']; else if (/(?:지난|직전|최근|마지막|저번)\s*(?:경매|회차)/.test(X)) S = [pendAuc()[0] || L, 'w']; else if (/(?:이번|금번)\s*(?:경매|회차)/.test(X) && /결과|실적|성적|낙찰률|출품|낙찰|유찰|매출|이익/.test(X) && !/예상|예측|목표|전망|될까|남은|남았/.test(X) && pendAuc().length) S = [pendAuc()[0], 'w']; }
    if (!S.length) return null;
    var back = S[1] === 'w', W = (back ? S.slice(0, 1) : S).filter(function (s) { return s > L && aucOver(s) && !(r && r.iso === s && r.res) && new Date(s + 'T00:00:00Z').getUTCDay() === 3; }), F = back ? [] : S.filter(function (s) { return s > L && !aucOver(s) && !(r && r.iso === s) && new Date(s + 'T00:00:00Z').getUTCDay() === 3; });
    if (W.length) { var P0 = pendAuc().map(md).join(' · ');
      if (back && /예상|예측|전망/.test(X) && r && r.iso === W[W.length - 1]) return { n: P0 + ' 경매 결과는 아직 ERP에 반영되지 않았습니다.', b: ' 아래는 경매 전에 낸 예상입니다.', w: 1, q: X.replace(/오늘\s*(?:의\s*)?(?=경매)/, '이번 ').replace(/지난\s*주(?:의|에)?|저번\s*주(?:의|에)?/, '이번 주 ') };
      if (back) return { n: P0 + ' 경매 결과는 아직 ERP에 반영되지 않았습니다.', b: ' 아래는 가장 최근에 반영된 ' + md(L) + ' 회차입니다.', q: X.replace(/오늘\s*(?:의\s*)?(?=경매)/, '최근 ').replace(/지난\s*주(?:의|에)?|저번\s*주(?:의|에)?/, '최근 회차 ') };
      var w0 = W[W.length - 1], n1 = md(w0) + ' 경매는 끝났고 결과는 아직 ERP에 반영되지 않았습니다.', T0 = teamsHit(X);
      if (r && r.iso === w0 && /매출|이익/.test(X) && !/원인|이유|왜|비교|대비|누적/.test(X)) { var B0 = board('일간보고'), h0 = B0 && B0.fc && (T0.length === 1 ? ansBoardTeam(T0[0], B0, X) : /팀별|각\s*팀|팀마다/.test(X) ? ansBoardAll(B0, X) : blockDoc('일간보고', /^\d+월 \d주차 · 경매일 \d/, 6, '경매 전에 낸 예상 · ' + r.t + ' · 예상 / 주 목표', /출품|낙찰|매출이익/)); if (h0) return { h: '<p><b>' + n1 + '</b> 매출이익 · 영업이익은 경매 다음 날 주간보고에 재무 추정 값으로 실립니다. 아래는 경매 전에 낸 예상입니다.</p>' + h0 }; } if (r && r.iso === w0) return { n: n1, b: ' 아래는 경매 전에 낸 예상입니다.', w: 1, q: rel ? X.replace(/오늘|어제|이번\s*주|금주/, '이번 주') : X };
      return { h: '<p><b>' + n1 + '</b></p><p>결과는 보통 경매일 저녁 일간보고에 올라옵니다. 가장 최근에 반영된 회차는 ' + md(L) + '입니다.</p>' }; }
    if (F.length) { var f0 = F[0], pv = dAdd(f0, -7), fh = '<p><b>' + md(f0) + ' 경매는 아직 열리지 않았고, 출품 등록 현황과 예상도 아직 게시 자료에 없습니다.</b></p><p>' + (r && !aucOver(r.iso) ? '지금은 ' + r.t + ' 경매 예상이 있습니다. ' : '') + '일간보고는 바로 다음 회차만 다루므로 ' + md(f0) + ' 회차는 ' + (aucOver(pv) && pv > L ? md(pv) + ' 경매 결과가 반영된 뒤' : '앞 경매(' + md(pv) + ') 다음 날') + ' 일간보고부터 나옵니다.</p>';
      return S.length > 1 ? { n: md(f0) + ' 경매는 아직 열리지 않았습니다.', b: '' } : { h: fh }; }
    return null;
  }
  function nowQ(s) {
    var k = kst(), L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7), dm = k.y * 12 + k.mo - LY * 12 - LM, q = fluff(String(s).replace(/^\s*(?:(?:월|화|수|목|금|토|일)요일\s*(?:인데|회의\s*준비\s*(?:하는데|중인데|하다가))|주말인데|연휴인데|보고서\s*쓰는\s*중인데|(?:새해|신년|내년)\s*계획\s*(?:세우다가|짜다가|세우는\s*중인데)|오늘\s*기준(?:으로)?(?!\s*경매))\s*(?=\S)/, '')), N = [], a = aucAsk(q), ch = 0;   // 2026-12-28: 앞말 · 끝말(요일 · 연휴 · 회의)이 붙으면 '결과 아직 반영 전 · 새해 첫 경매 전' 안내가 빠지던 것
   
    if (!a) { var y7 = q.match(/오늘|어제/), d7 = y7 ? dAdd(dToday(), y7[0] === '어제' ? -1 : 0) : ''; if (d7 && !rounds().some(function (r) { return r[0] === d7; }) && new Date(d7 + 'T00:00:00Z').getUTCDay() !== 3 && /출품|낙찰|유찰|경매\s*결과/.test(q) && !/공매|kai|라이브|오더|요청|희망가|일정|언제|뉴스|기사|환율|금리|날씨|예상|예측|전망|목표|재고|기준|등록|접수|회원|보고|일보|주보|월보|업데이트|갱신|반영|남은|다음|내일|이번|지난|최근|직전|\d\s*(?:월|\/)/i.test(q)) N.push([y7[0] + '(' + md(d7).replace('(', ' ').replace(')', '') + ')' + (y7[0] === '어제' ? '에는 경매가 없었습니다.' : '은 경매가 없는 날입니다.'), ' 아래는 가장 최근에 반영된 ' + md(L) + ' 회차입니다.']); }
    if (a && a.h) return a; if (a) { N.push([a.n, a.b, a.w]); if (a.q) q = a.q; }
    // 2026-12-28(월): 이번 주 경매 전에 '이번 주 법인영업 원인 · 액션 플랜 · 왜 떨어졌어'를 물으면 예상을 보여 주던 것 → 가장 최근 회차의 원인 · 액션
    var IW = /(?:이번|요번)\s*주(?:에|의|는|엔)?|금주(?:에|의|는|엔)?/, wk0 = dAdd(dToday(), 2 - (k.wd + 6) % 7), r0 = repAuc();
    if (!a && IW.test(q) && wk0 > L && !(aucOver(wk0) && r0 && r0.iso === wk0 && r0.res) && !/공매|kai|라이브|오더|요청|일정|언제|뉴스|환율|금리|날씨/i.test(q) && (/원인|이유|왜|액션|예상\s*대비\s*실제|예상이랑\s*실제/.test(q) || (/벌었|팔았|팔렸|팔린|샀|떨어졌|올랐|줄었|늘었|못\s*팔/.test(q) && !/예상|예측|전망/.test(q)))) {
      N.push([aucOver(wk0) ? md(wk0) + ' 경매 결과는 아직 ERP에 반영되지 않았습니다.' : md(wk0) + ' 경매는 아직 열리지 않았습니다.', ' 아래는 가장 최근에 반영된 ' + md(L) + ' 회차입니다.']); q = (/원인/.test(q) ? q.replace(/\s*(?:이랑|하고|과|와|랑)?\s*(?:할\s*일|해야\s*할\s*(?:일|것))/, ' ') : q); q = '최근 회차 ' + q.replace(IW, ' ').replace(/\s{2,}/g, ' ').trim(); ch = 1; }
    var data = /실적|성적|출품|낙찰|유찰|매출|이익|회차|경매|팀|수출|내수|대수|몇\s*대|점유율|비중|누적|달성|재출품|신규|업체|국가|나라|회원|수수료|순위|목표|평균|많이|팔린|팔렸|대비|비교/.test(q), skip = /일정|언제|며칠|요일|휴무|휴장|쉬는|연휴|날씨|뉴스|기사|소식|크리스마스|설날|추석|재고|자산|남은\s*경매|(?:올해|금년|새해|신년|내년)\s*첫|경매\s*(?:가|는|은)?\s*(?:몇\s*(?:번|회)\s*(?:더|남)|있[어나니]|열)/.test(q);
    var FUT = /목표|계획|예상|예측|전망|공매|시행|규제|예정/, eY = /20\d\d|(?:^|[^\d])2[3-9]\s*년(?!식)/.test(q), rY = /올해|금년|올\s*한\s*해|이번\s*해|작년|지난\s*해|전년|내년/.test(q), M = [], m, re = /(^|[^\d\/.~])(1[0-2]|[1-9])\s*월(?!\s*\d)/g; while ((m = re.exec(q))) M.push(+m[2]);
    var day = /(^|[^\d.\/])(1[0-2]|0?[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|0?[1-9])(?!\d)/.exec(q);
    if (data && !skip && dm > 0) {
      var D = dWed(k.y, k.mo), nw = k.y > LY, tg = /목표|계획/.test(q), pub = /공매/.test(q), why = function (t) { return tg ? t + ' 목표는 아직 게시 자료에 없습니다.' : pub ? t + ' 공매 회차는 아직 게시 자료에 없습니다.' : aucOver(D) ? t + ' 첫 경매(' + md(D) + ') 결과는 아직 ERP에 반영되지 않았습니다.' : t + ((t.charCodeAt(t.length - 1) - 0xAC00) % 28 > 0 ? '은' : '는') + ' 아직 경매 전입니다(첫 경매 ' + md(D) + ').'; }, ym = (nw ? k.y + '년 ' : '') + k.mo + '월', say = function (t, b) { ch = 1; if (!N.some(function (n) { return n[0] === why(t); })) N.push([why(t), ' 아래는 ' + b + '입니다.']); };
      var ex = M.length || day || /[1-4]\s*분기|상반기|하반기/.test(q), PM = LM === 1 ? 12 : LM - 1, HM = /이번\s*달|이달|당월|금월|요번\s*달/, LS = /지난\s*달|저번\s*달|직전\s*달|전월/;
      // 달: 이번 달 · 지난달
      if (HM.test(q) || LS.test(q)) {
        if (/(?:지난|저번|직전)\s*달\S*\s*(?:대비|보다|비교|이랑|랑|와|과|하고|보단)|전월\s*(?:대비|비|보다)|(?:이번|요번)\s*달.*(?:지난|저번)\s*달|(?:지난|저번)\s*달.*(?:이번|요번)\s*달/.test(q)) { if (!M.length) say(ym, LM + '월과 ' + PM + '월 비교'); }
        else { if (HM.test(q)) { say(ym, LM + '월 값'); q = q.replace(HM, LM + '월'); } if (LS.test(q) && dm === 1) { q = q.replace(LS, LM + '월'); ch = 1; } M.push(LM); ex = 1; }
      }
      // 분기 · 반기
      var cu = Math.ceil(k.mo / 3), cl = Math.ceil(LM / 3); if (cu !== cl || nw) { if (/(?:이번|현재|올)\s*분기/.test(q)) { say((nw ? k.y + '년 ' : '') + cu + '분기', cl + '분기 값'); q = q.replace(/(?:이번|현재|올)\s*분기/, cl + '분기'); ex = 1; } if (/(?:지난|전|직전|저번)\s*분기/.test(q)) { q = q.replace(/(?:지난|전|직전|저번)\s*분기/, cl + '분기'); ch = 1; ex = 1; } }
      // 해: 올해 · 작년(비교 말이면 자료가 있는 두 해로 두고 알림만)
      if (nw && rY) {
        var both = /(?:작년|지난\s*해|전년도?)\S*\s*(?:대비|보다|비교|이랑|랑|와|과|하고|보단|같은|동월|동기|이맘)/.test(q) || (/올해|금년/.test(q) && /작년|지난\s*해|전년/.test(q));
        if (/(?:작년|지난\s*해|전년)\s*(?:이맘때|같은\s*달|동월)(?!\s*(?:대비|보다|비교|이랑|랑|와|과|하고|경매|회차))/.test(q) && !ex) { q = q.replace(/(?:작년|지난\s*해|전년)\s*(?:이맘때|같은\s*달|동월)/, (k.y - 1) + '년 ' + k.mo + '월'); ch = 1; }
        else if (both) { if (!ex) say(k.y + '년', LY + '년과 ' + (LY - 1) + '년 비교'); }
        else {
          if (/올해|금년|올\s*한\s*해|이번\s*해/.test(q)) { var mo1 = M.length ? ' ' + M[0] + '월' : ''; say(k.y + '년' + (M[0] === k.mo ? mo1 : ''), LY + '년' + mo1 + ' 값'); }
          q = q.replace(/내년/g, (k.y + 1) + '년').replace(/재작년/g, (k.y - 2) + '년').replace(/작년도?|지난\s*해|전년도/g, ex && LY === k.y - 1 ? ' ' : (k.y - 1) + '년').replace(/올해|금년|올\s*한\s*해|이번\s*해/g, ex ? ' ' : LY + '년').replace(/\s{2,}/g, ' ').trim(); ch = 1; }
      } else if (!eY && !rY) {   // 연도 없는 'N월 · N분기'가 아직 경매가 없는 이번 달 · 이번 분기일 때
        if (M.indexOf(k.mo) >= 0 && !(M.length > 1)) { say(k.y + '년 ' + k.mo + '월', (k.y - 1) + '년 ' + k.mo + '월 값'); if (!nw) q = q.replace(new RegExp('(^|[^\\d\\/.~])' + k.mo + '\\s*월'), '$1' + (k.y - 1) + '년 ' + k.mo + '월'); }
        else if (nw && new RegExp('(^|\\D)' + cu + '\\s*분기').test(q)) say(k.y + '년 ' + cu + '분기', LY + '년 ' + cu + '분기 값'); else if (nw && k.mo <= 6 && /상반기/.test(q) && !/하반기/.test(q)) say(k.y + '년 상반기', LY + '년 상반기 값');
      }
    } else if (data && !skip && !eY && !rY && !FUT.test(q) && LY === k.y) {   // 새해 회차가 들어온 뒤: 오늘보다 뒤인 달 · 날짜는 지난해
      if (day && Date.parse(dIso(LY, +day[2], +day[3])) - Date.parse(dToday()) > 60 * 864e5) { q = q.slice(0, day.index + day[1].length) + (k.y - 1) + '년 ' + q.slice(day.index + day[1].length); ch = 1; }
      else if (!day && !M.length && ((m = /([1-4])\s*분기/.exec(q)) && +m[1] > Math.ceil(k.mo / 3) || (k.mo <= 6 && (m = /하반기/.exec(q)) && !/상반기/.test(q)))) { q = q.slice(0, m.index) + (k.y - 1) + '년 ' + q.slice(m.index); ch = 1; }
      else if (!day && M.length && Math.max.apply(null, M) > k.mo && !/매출|이익/.test(q)) { var mi = q.search(/(?:1[0-2]|[1-9])\s*월/); q = q.slice(0, mi) + (k.y - 1) + '년 ' + q.slice(mi); ch = 1; }
      else if (LM === 1 && /지난\s*달|저번\s*달/.test(q) && !/(?:지난|저번)\s*달\S*\s*(?:대비|보다|비교|이랑|랑|와|과|하고)|이번\s*달/.test(q)) { q = q.replace(/지난\s*달|저번\s*달/, (k.y - 1) + '년 12월'); ch = 1; }
    }
    // 이번 달 회차 가운데 결과가 아직 없는 경매일이 있으면 합계가 덜 찬 값임을 알림
    if (!a && data && !skip && !day && !FUT.test(q) && !/\d\s*주\s*차|회차(?!당)/.test(q) && !(eY && String(s).indexOf(String(LY).slice(2) + '년') < 0) && !(k.y > LY ? /재작년/ : /작년|지난\s*해|전년도/).test(s)) { var P1 = pendAuc().filter(function (z) { return +z.slice(0, 4) === LY && (M.indexOf(+z.slice(5, 7)) >= 0 || (dm <= 0 && /이번\s*달|당월|이달/.test(q))); }); if (P1.length) N.push([P1.map(md).join(' · ') + ' 경매 결과는 아직 반영되지 않았습니다.', '']); }
    return N.length || ch || a ? { q: q, N: N, sh: dm > 0, LY: LY, LM: LM, nw: k.y > LY } : null;
  }
  function relabelY(h, w) {   // 답 안의 '올해 · 지난해 · 이번 달' 이름표를 자료 기준 연 · 월로(뉴스 제목 · 단추 글자는 그대로)
    if (!w.sh || /<a\s/.test(h) || /cbtalk/.test(h)) return h; var pm = w.LM === 1 ? 12 : w.LM - 1;
    return h.split(/(<button[\s\S]*?<\/button>)/).map(function (z) { return /^<button/.test(z) ? z : z.replace(/>[^<]+/g, function (t) { t = t.replace(/이번\s*달/g, w.LM + '월').replace(/지난\s*달/g, pm + '월'); return w.nw ? t.replace(/올해/g, w.LY + '년').replace(/지난해|작년/g, (w.LY - 1) + '년') : t; }); }).join('');
  }
  /* 여는 괄호는 앞 글자에 붙임(화면 글자 규칙). 보고서 글자가 '매출이익 (재무)' · '매출이익(재무)' 어느 쪽이어도 답은 같은 모양. (주)처럼 이름 앞의 괄호는 그대로 */
  function pj(h) { return typeof h !== 'string' ? h : h.replace(/>[^<]+/g, function (t) { return t.indexOf(' (') < 0 ? t : t.replace(/([가-힣A-Za-z0-9%.])\s+\((?!(?:주|유|사|재)\)|\s)/g, '$1('); }); }
  /* 2026-12-27(검토 108): '1월 목표' · '올해 목표'(새해) · '내년 목표'에 2026년 목표를 그 해 것처럼 답하던 것 → 묻는 해를 오늘 날짜로 정하고, 확정된 표가 없는 해는 '확정 전'이라고 먼저 말한 뒤 2026년 같은 달 값을 참고로 붙임 */
  function goalYears() { return Object.keys(KB.tables).map(function (k) { return +((k.match(/^팀별 월 목표 (20\d\d)$/) || [])[1] || 0); }).filter(Boolean).sort(); }
  /* 2026-12-27 13:41 점검: 제조사로 묻는 최근 회차 출품 · 낙찰 · 유찰 재고. '기아 유찰 재고'가 이름에 '기아'가 든 차 10대만 세던 것 → 경매 결과의 제작사 기준 표로 답함.
     제조사 말고 다른 조건(차종 · 팀 · 월 · 국가 …)이 남으면 이전 규칙에 맡김 */
  var MKQ = [['현대', '현대'], ['기아', '기아'], ['메르세데스\\s*벤츠|벤츠|메르세데스', '벤츠'], ['제네시스', '제네시스'], ['bmw|비엠더블유|베엠베', 'BMW'], ['아우디', '아우디'], ['폭스바겐|폴크스바겐', '폭스바겐'], ['쉐보레', '쉐보레(대우)'], ['쌍용', 'KG모빌리티(쌍용)'], ['르노\\s*삼성|르노\\s*코리아|르노', '르노(삼성)'], ['렉서스', '렉서스'], ['포드', '포드'], ['랜드로버', '랜드로버'], ['도요타|토요타', '토요타'], ['혼다', '혼다'], ['볼보', '볼보'], ['포르쉐', '포르쉐'], ['테슬라', '테슬라']]
    .map(function (m) { return [new RegExp('(^|[^a-z])(?:' + m[0] + ')\\s*(?:자동차|차)?(?=$|[^가-힣a-z]|유찰|재고|낙찰|출품|가격|회원|최근|차종|몇|요즘|지금|현재|얼마|은|는|이|가|도|의|랑|하고|와|과)(?!\\s*(?:글로비스|캐피탈|오토|카드|커머셜|모비스|렌|인증|타이거즈|경매장|셀카))', 'gi'), m[1]]; });
  function mkHit(q) { return MKQ.filter(function (m) { m[0].lastIndex = 0; var h = m[0].test(q); m[0].lastIndex = 0; return h; }); }
  function mkCut(q, H) { return H.reduce(function (s, m) { m[0].lastIndex = 0; return s.replace(m[0], '$1 '); }, q).replace(/\s+/g, ' ').trim(); }
  /* 2026-12-27 13:41 점검: '요즘 잘 안 팔리는 차' · '오래 안 팔린 차' · '재고 제일 많은 팀'이 재고 목록에서 낱말을 찾다 실패하던 것 */
  /* 2026-12-27 21:41 점검: '반출 검토 차량이 제일 많은 팀'이 전체 합계로, '끊긴 수출 회원사 몇 개소'가 전체 회원사 수로 답하던 것 */
  function rp15(q0) {
    var x = m26(fluff(String(q0))), T = KB && KB.tables['매칭테이블 15% 초과 팀별'], m;
    if (T && (m = x.match(/(반출)\s*검토|(재협의)\s*검토|(기준\s*낙찰가)\s*확인|(희망가\s*입력)\s*값?\s*확인/)) && /(?:제일|가장)\s*많|많은\s*팀|어느\s*팀/.test(x) && !teamsHit(x).length) {
      var c = m[1] ? 2 : m[2] ? 1 : m[3] ? 3 : 4, nm = T.cols[c].replace(/\(대\)$/, ''), L = T.rows.filter(function (r) { return r[0] !== '전체'; }).sort(function (a, b) { return b[c] - a[c]; }), all = T.rows.filter(function (r) { return r[0] === '전체'; })[0]; ST.ctx = { q: String(q0) };
      return '<p><b>' + esc(nm) + ' 차량이 가장 많은 팀은 ' + esc(L[0][0]) + '(' + n0(L[0][c]) + '대)입니다.</b> 전체 ' + n0(all[c]) + '대, 희망가가 기준 낙찰가보다 15% 넘게 높은 차량 ' + n0(all[5]) + '대 중</p>' + table0(['팀', nm + '(대)', '15% 초과 합계(대)'], L.map(function (r) { return [r[0], r[c], r[5]]; })) + src('MATCH-UP 프로젝트 15% 초과 차량');
    }
    if (/수출|바이어/.test(x) && /회원|바이어|업체/.test(x) && /끊긴|끊겼|끊어진|이탈|안\s*사는/.test(x) && /몇|개소|얼마|곳/.test(x) && !/내수|국내/.test(x) && !qx_market_ctry(x).length) {
      var t = linesOf('회원사 분석').join('\n'), a = t.match(/수출 낙찰은 [^\n]*?최근 3개월\(([^)]*)\) 낙찰이 끊긴 ([\d,]+)개소/), b = t.match(/회원사 그룹 구성\s*\(([\d,]+)개소\)[\s\S]{0,260}?미낙찰 ([\d,]+)/); if (!a) return null; ST.ctx = { q: String(q0) };
      return kp('최근 3개월 낙찰이 끊긴 수출 회원사', [['끊긴 회원사', a[2] + '개소', '', '올해 낙찰이 있었으나 ' + a[1] + ' 낙찰 0대', 'nt']].concat(b ? [['최근 3개월 미낙찰 전체', b[2] + '개소', '', '수출 회원사 ' + b[1] + '개소 중 · 올해 낙찰이 없던 회원사 포함', 'nt']] : []), '') + src('회원사 분석 수출 화면 시사점 · 회원사 그룹 구성');
    }
    return null;
  }
  function rw27c(q) {
    var x = String(q), t = m26(fluff(x)), rp = t.match(/(반출|재협의)\s*검토|기준\s*낙찰가\s*확인|희망가\s*입력\s*값?\s*확인/), rt = rp && /(?:제일|가장)\s*많|많은\s*팀|어느\s*팀/.test(t) && !teamsHit(t).length && KB && KB.tables['매칭테이블 15% 초과 팀별'];
    if (rt) return x;   // 답은 rp15가 냄
    if (/^러시아\s*(?:말고|빼고|제외하고|외에)\s*(?:제일|가장)?\s*많이\s*(?:사는|산|가는|나가는)\s*(?:나라|국가)/.test(t)) return '수출 국가 순위';
    if (/회원\s*운영\s*팀?\S*\s*(?:연락할|전화할)\s*(?:데|곳|회원사?)/.test(t)) return '회원운영팀 할 일';
    var wm = t.match(/^(\S+?)(?:에서|는|은|이|에)?\s*(?:누가|어디가|어느\s*회원사가|어떤\s*회원사가)\s*(?:제일|가장)\s*많이\s*(?:사|산|사가|사는|샀)/); if (wm && qx_market_ctry(wm[1]).length === 1) return wm[1] + '에서 가장 많이 산 회원사';
    if (/공매|수출|국가|나라|후상담|회원|업체|출품처|엔카|다른\s*경매장|라이브|옥션|kai|카이(?!엔)|가격\s*조정|상태\s*확인|가이드|쌓[였인]|쌓여/i.test(t)) return q;
    if (/낙찰|출품/.test(t) && !qx_market_ctry(t).length && !/처음|초회|재출품|차수|년식|어디|나라|사\s*가|유찰|재고|희망가|낙찰\s*가(?!능)|평균|가격|누적|올해|작년|이번|지난|최근|경매|회차|\d\s*(?:월|\/)/.test(t) && FUEL.some(function (f) { return f[0].test(t); }) && carsHit(t.replace(/하이브리드|전기\s*차?|디젤|경유|가솔린|휘발유|lpg/gi, ' ')) && !mkHit(t).length) return '최근 회차 ' + t;
    if (/(?:잘\s*)?안\s*(?:팔리는|팔린|나가는)\s*(?:차종?|모델)(?=\s|$|이|가|는|은|뭐|\?)/.test(t) && /요즘|최근|제일|가장|뭐|무슨|어떤/.test(t) && !/오래|몇\s*대|팀/.test(t) && !(carsHit(t) || mkHit(t).length)) return '낙찰률 낮은 차종';
    if (/오래\s*(?:동안\s*)?(?:안|못)\s*(?:팔린|팔리는|나간|나가는)\s*(?:차|재고)/.test(t) && !(carsHit(t) || mkHit(t).length || teamsHit(t).length)) return '유찰 5회 이상 차 몇 대';
    if (/재고\S*\s*(?:제일|가장)\s*많(?:은|이\s*(?:남은|있는))\s*팀|(?:어느|무슨)\s*팀\S*\s*재고\S*\s*(?:제일|가장)?\s*많/.test(t)) return '팀별 유찰 재고';
    return q;
  }
  function stkSel(q) {   // 유찰 재고에서 제조사 · 유종만 걸린 질문의 조건(차종이 함께 있으면 이전 규칙에 맡김)
    var V = KB.tables['현재 유찰 재고 차량'], mk = V ? V.cols.indexOf('제조사') : -1, fi = V ? V.cols.indexOf('유종') : -1, H = mk > 0 ? mkHit(q) : [], F = FUEL.filter(function (f) { return f[0].test(q); }); if (!H.length && !F.length) return null;
    var y = F.reduce(function (z, f) { return z.replace(new RegExp(f[0].source, 'gi'), ' '); }, mkCut(q, H)).replace(/유찰|재고|희망가|기준\s*낙찰가|가격\s*조정|회원\s*부족|차량|순위/g, ' '); if (carsHit(y)) return null;
    return { t: H.map(function (m) { return m[1]; }).concat(F.map(function (f) { return f[1]; })).join(' · '), f: function (r) { return (!H.length || H.some(function (m) { return m[1] === r[mk]; })) && (!F.length || F.some(function (f) { return f[1] === r[fi]; })); } };
  }
  function brandQ(q0) {
    var T = KB.tables['제조사별 최근 회차'], TF = KB.tables['유종별 최근 회차']; if (!T || !TF) return null; var x = m26(fluff(String(q0))).replace(/kaa\s*bot(?:[아야](?=[\s,]|$))?,?/gi, ' ').replace(/(?:고객|회원사?|상사|출품사|공매)\s*(?:연락|통화|전화|미팅|상담)\s*(?:돌리기\s*전에|돌리다가|끝나고|마치고|받다가|하다가|하면서|하기\s*전에|중에|중인데)\s*/g, ' ').replace(/기(?=아이오닉)/g, '기 ').replace(/\s+/g, ' ').trim(), d = md(T.date), dd = d.replace(/\(.*/, '');
    if (mkHit(x).length && /주식회사|\(주\)|㈜|모터스|자동차|상사|무역|트레이딩/.test(x)) { var M9 = null; try { M9 = qx_market_find(x); } catch (e) {} if (M9 && M9.k >= 5 && !mkHit(M9.rest).length) return null; }   // 2026-12-27: '신한앤쌍용자동차 주식회사'처럼 제조사 이름이 든 회원사
    var all = /(?:제조사|제작사|브랜드|메이커)\s*별|어느\s*(?:제조사|브랜드|메이커)|(?:제조사|브랜드|메이커)\s*(?:순위|비교)/.test(x), H = mkHit(x), fa = /(?:유종|연료)\s*별|(?:유종|연료)\s*(?:순위|비교)/.test(x), FH = H.length || all ? [] : FUEL.filter(function (f) { return f[0].test(x) && !/전기\s*(?:요금|세|료)|기온|날씨|몇\s*도(?!\s*낙)|ev\s*\d/i.test(x); }), what = '제조사'; if (!all && !H.length && !fa && !FH.length) return null; if (fa || FH.length) { T = TF; what = '유종'; } if (!all && !fa && /유찰\s*재고|재고|남았|남은|유찰.*(?:많|제일|가장)/.test(x) && !/출품|낙찰\s*[률율]|비교(?!할)/.test(x)) return null;   // 유찰 재고는 재고 규칙이 목록까지 보여 줌(팀 · 판정 조건도 함께)
    if (!H.length && FH.length && carNX() && qx_market_cars(x, carNX()).some(function (r) { return FH.some(function (f) { return f[0].test(r[0]); }); })) return null;   // 'EV Z' · '캐스퍼 EV'처럼 이름에 EV가 든 차종
    var y = mkCut(x, H); FH.forEach(function (f) { y = y.replace(new RegExp(f[0].source, 'gi'), ' '); });
    y = y.replace(/(?:제조사|제작사|브랜드|메이커|유종|연료)\s*(?:별|순위|비교)?/g, ' ').replace(new RegExp(dd.replace('/', '\\s*(?:\\/|월)\\s*') + '\\s*일?(?!\\d)', 'g'), ' ');
    // 다른 조건(차종 · 팀 · 국가 · 회원 · 금액 · 다른 화면)이 있으면 이전 규칙에 맡김. 앞뒤에 붙은 말(회의 · 부탁 …)은 그대로 둠
    if (/뉴스|기사|소식|보도|규제|관세|할당|세금|보조금|개소세|개별소비세|수출|내수|국가|나라|어디|사\s*가|처음|년식|회원|고객|구매|누가|목표|달성|매출(?!품)|이익|수수료|시세|낙찰\s*가(?!능)|가격|희망가|평균|단가|금액|만\s*원|kai|카이(?!엔)|라이브|보관|공매|후상담|부재자|실시간|초회|재출품|신규|차수|이유|왜|전망|예상|예측|다음\s*(?:경매|회차|주)|글로비스|경매장|시장|점유|엔카|차종|모델|연식|년식|트림|등급|사고|주행|업체|출품처|출품사|상사|모터스|오더|요청|매칭|match|매치|부족|조정|상태|가이드|충전|배터리|차급|국산|수입/i.test(y)) return null;
    if (teamsHit(y).length || carsHit(y) || qx_market_ctry(y).length) return null;
    var pd9 = /20\d\d\s*년|올해|금년|작년|재작년|누적|이번\s*달|지난\s*달|연간|분기|반기|\d{1,2}\s*월(?!\s*요일)|\d{1,2}\s*\/\s*\d{1,2}/.test(y.replace(/연말|새해/g, ' ')); if (!/낙찰|출품|유찰|재고|팔|남았|남은|실적|몇\s*대|순위|비교|별/.test(x)) return null;
    var pn9 = pd9 ? qx_market_nt(what + '별 값은 최근 회차만 게시돼 있어 ' + dd + ' 경매 값으로 답합니다.') : ''; if (fa) all = true;
    var st = /재고|유찰|남았|남은/.test(x), S = src(T.desc), lr = function (r) { return r[1] ? Math.round(r[2] / r[1] * 1000 + 1e-9) / 10 : 0; }, tw = T.rows.reduce(function (a, r) { return a + r[3]; }, 0);
    var L = all ? T.rows.slice() : T.rows.filter(function (r) { return H.some(function (m) { return m[1] === r[0]; }) || FH.some(function (f) { return f[1] === r[0]; }); }); if (!L.length) return null;
    if (all || L.length > 1) { var kx = st ? 3 : /낙찰\s*[률율]/.test(x) ? 9 : /출품|들어/.test(x) && !/낙찰/.test(x) ? 1 : 2, v = function (r) { return kx === 9 ? lr(r) : r[kx]; }; if (all && kx === 9) L = L.filter(function (r) { return r[1] >= 10; }); L.sort(function (a, b) { return /적은|낮은/.test(x) ? v(a) - v(b) : v(b) - v(a); });
      return pn9 + '<p><b>' + what + '별 ' + (st ? '유찰 재고' : { 9: '낙찰률', 1: '출품', 2: '낙찰' }[kx]) + ' · ' + d + ' 경매' + (st ? ' 기준' : '') + ' · ' + L.slice(0, 3).map(function (r) { return esc(r[0]) + ' ' + (kx === 9 ? p1(v(r)) : n0(v(r)) + '대'); }).join(', ') + '</b></p>' + table([what, '출품(대)', '낙찰(대)', '낙찰률(%)', '유찰 재고(대)'], L.slice(0, 12).map(function (r) { return [r[0], r[1], r[2], lr(r), r[3]]; }), [0, 0, 0, 'p', 0]) + (all && kx === 9 ? '<p class="cbm">출품 10대 이상 ' + what + '만 비교했습니다.</p>' : '') + S; }
    var r = L[0], n = r[0] + (what === '유종' && r[0] !== 'LPG' ? '차' : ''); if (n === '디젤차' || n === '가솔린차') n = r[0] + ' 차량';
    if (st) return pn9 + kp(n + ' 유찰 재고 ' + n0(r[3]) + '대 · ' + d + ' 경매 기준', [['유찰 재고', n0(r[3]) + '대', '', '전체 ' + n0(tw) + '대 중 ' + p1(r[3] / tw * 100), 'nt'], ['가격 조정', n0(r[4]) + '대', '', '', 'nt'], ['회원 부족', n0(r[5]) + '대', '', '', 'nt']], '최근 회차 출품 ' + n0(r[1]) + '대 · 낙찰 ' + n0(r[2]) + '대(' + p1(lr(r)) + ')') + S;
    return pn9 + kp(n + ' · ' + d + ' 경매', [['출품', n0(r[1]) + '대', '', '', 'nt'], ['낙찰', n0(r[2]) + '대', '', '', 'nt'], ['낙찰률', p1(lr(r)), '', '', 'nt']], '유찰 재고 ' + n0(r[3]) + '대. ' + what + '별 값은 최근 회차만 게시됩니다.') + S;
  }
  function goalQ(q0) {
    var x = m26(fluff(String(q0))).replace(/출영/g, '출품영업').replace(/플매/g, '플랫폼매입').replace(/에프씨/g, 'FC'); if (!KB || !/목표|사업\s*계획|조정\s*계획/.test(x) || /공매|회원|수출|요청|오더|희망가|규제|주\s*목표|이번\s*주|금주|지난\s*주|다음\s*(?:주|경매|회차)|회차|주\s*차|예측|3\s*%|\d\s*\/\s*\d/.test(x)) return null;
    var k = kst(), GY = goalYears(), gl = GY[GY.length - 1] || 0, L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7), ms = monthsIn(x), y = 0, mo = ms.length === 1 ? ms[0] : 0, m, nx = 0; if (ms.length > 1) return null;
    if ((m = x.match(/(20\d\d)\s*년?/) || x.match(/(?:^|[^\d])(2[5-9])\s*년(?!식)/))) y = +m[1] < 100 ? 2000 + +m[1] : +m[1];
    else if (/내후년/.test(x)) y = k.y + 2; else if (/내년/.test(x)) y = k.y + 1; else if (/새해|신년/.test(x)) y = k.mo >= 7 ? k.y + 1 : k.y; else if (/재작년/.test(x)) y = k.y - 2; else if (/작년|지난\s*해|전년/.test(x)) y = k.y - 1;
    else if (/다음\s*달|내달/.test(x)) { mo = k.mo % 12 + 1; y = k.mo === 12 ? k.y + 1 : k.y; } else if (/이번\s*달|이달|당월|금월/.test(x)) { mo = k.mo; y = k.y; } else if (/지난\s*달|저번\s*달|전월/.test(x)) return null;
    else if (mo && k.mo >= 11 && mo <= 2) { y = k.y + 1; nx = 1; } else if (mo || /올해|금년|연간|올\s*한\s*해|이번\s*해/.test(x)) y = k.y; else return null;
    var fin = /매출|이익|영업이익|사업\s*계획|억/.test(x), T = teamsHit(x), Tm = T.length === 1 ? T[0] : null, ot = function (yy, mm, w) { if (fin || T.length > 1 || GY.indexOf(yy) < 0) return ''; var o = parse(yy + '년 ' + (mm ? mm + '월 ' : '') + (Tm ? Tm[0] + ' ' : '') + '출품 목표'); o.q = (mm ? mm + '월 ' : '') + (/낙찰(?!\s*[률율])/.test(x) ? '낙찰 ' : '') + '목표'; o.year = yy; o.month = mm || 0; return (w ? '<p class="cbm">아래는 참고로 ' + yy + '년 ' + (mm ? mm + '월 ' : '') + '목표와 실적입니다.</p>' : '') + (ansTarget(Tm, o) || ''); };
    if (y > gl) {
      if (y === LY && (!mo || mo === LM) && /달성|채우|채울|채워|대비|얼마나|실적/.test(x)) return null;   // 그 해 회차가 들어온 뒤의 달성률은 일간 · 주간보고 월 누적 칸 값으로
      return '<p><b>' + y + '년 ' + (mo ? mo + '월 ' : '') + (/사업\s*계획/.test(x) ? '사업계획은 카봇 자료에 없습니다.</b> ' : '목표는 아직 게시 자료에 없습니다.</b> ') + (y === gl + 1 ? y + '년 첫 회차 일간보고부터 목표 칸에 실리고 카봇(KAA BOT)도 그 값으로 답합니다.' : '일간 · 주간보고의 목표 칸에 실리면 그 값으로 답합니다.') + '</p>' + ot(nx || mo ? y - 1 : gl, mo, 1);
    }
    if (mo && !fin && GY.indexOf(y) >= 0 && !(y === LY && mo === LM) && T.length < 2 && !/달성|채우|채울|팀별|각\s*팀|팀마다|국가|왜|이유|원인|초과|미달/.test(x)) return ot(y, mo, 0) || null;   // 지난 달 목표: 화면 글자 조각 대신 목표 표로
    return null;
  }
  /* 2026-12-28 월요일 아침 점검: 요청을 처음 주고받는 팀이 묻는 말. h = 바로 답, q = 이미 바른 답이 있는 물음으로 바꿈 */
  function pre28(q) {
    var x = String(q || '').replace(/\s+/g, ' ').trim(), mu = /매치\s*업|매칭|match|오더|요청/i.test(x), S1 = src('MATCH-UP 프로젝트 요청 리스트 · 운영 기준'), P = function (b, s) { ST.ctx = { q: String(q) }; return { h: '<p><b>' + b + '</b></p>' + (s ? '<p>' + s + '</p>' : '') + S1 }; };
    if (/kai|카이(?!엔)|라이브|낙찰\s*취소|출품\s*취소/i.test(x)) return null;
    if (/요청/.test(x) && /절차|순서|단계|흐름/.test(x) && !/전화|연락|희망가|공매|건수|몇/.test(x)) x += ' 어떻게 처리해';
    if ((/오더/.test(x) && /배정|수락|누가\s*(?:보[내낼]|내[려릴])|(?:보[내낼]|내[려릴]|발행)\S*\s*(?:수\s*있|사람|권한)/.test(x) || /대표/.test(x) && /오더|요청/.test(x) && /보[내낼]|배정|내[려릴]|수\s*있/.test(x)) && !/몇\s*(?:대|건)|건수|언제|결과|이행|성과|실적|출품번호|희망가|대표\S*\s*(?:님\s*)?보고/.test(x)) return P('오더는 전략기획팀과 대표이사가 각 팀장에게 바로 배정합니다.', 'MATCH-UP 프로젝트의 요청 리스트에서 오더 배정을 열어 한 건씩 또는 모두 배정합니다. 받은 팀은 모두 수락 · 조정 제안 · 불가 가운데 하나로 회신하고 실제 진행 칸에 결과를 적습니다.');
    if (/오더/.test(x) && /배정/.test(x) && /몇\s*건|건수/.test(x)) x = x.replace(/오더/, '요청');
    /* 2026-12-30 사용자 답 "일괄요청은 전략기획과 대표이사만 가능하도록해" · 카드에서 바로 적기 */
    if (/재협의/.test(x) && /뭐|무슨|뜻|의미|란|어떤\s*차/.test(x) && !/몇\s*(?:대|건)/.test(x)) return P('재협의는 출품사와 희망가를 다시 협의할 차입니다.', '출품사가 희망가를 유지했지만 관심을 보인 회원사가 있거나, 가격 조정 대상 가운데 최근 8개 회차 유찰이 2회 이하인 차가 해당합니다. 유지하면서 관심 회원사가 없거나 유찰이 3회 이상이면 반출 검토로 제안합니다.');
    if (/조치\s*확정|재협의\s*(?:확정|는\s*누가)|반출\s*(?:확정|은\s*누가\s*(?:정|확정))/.test(x) && !/몇\s*(?:대|건)|건수/.test(x)) return P('조치 확정은 경매운영팀 · 전략기획팀 · 대표이사가 합니다.', '요청 리스트의 "조치 확정 열기"에서 가격 조정 회신과 회원 매칭 회신을 차마다 견주어 다음 조치를 제안하고, 재협의와 반출 검토 차만 확정합니다. 영업팀 화면에는 확정된 자기 팀 차만 나옵니다.');
    if (/요청/.test(x) && (/일괄|한꺼번에|전체\s*요청(?!.{0,6}(?:현황|목록|리스트))/.test(x) || /누가\s*(?:보[내낼]|내[려릴])/.test(x)) && !/희망가|공매|몇\s*(?:대|건)|건수|결과/.test(x)) return P('오더의 전체 요청은 전략기획팀과 대표이사만 보냅니다.', '매주 경매 결과가 반영되면 팀별 할 일을 한 번에 보내고, 받은 팀은 요청 리스트에서 처리합니다. 팀끼리 따로 부탁할 일은 새 요청 쓰기를 씁니다.');
    if (/진행\s*상황|실제\s*(?:로\s*)?(?:진행|한\s*(?:값|것))/.test(x) && /적|기입|입력|기록|쓰/.test(x) && !/몇|건수/.test(x)) return P('요청 리스트에서 내 팀 카드의 차량 표에 바로 적습니다.', '차마다 내림 · 일부만 · 거절 · 미연락을 누르면 바로 저장됩니다. 다른 요청은 실제 진행 적기에서 경매 전까지 협의한 결과를 적고, 끝나면 완료를 누릅니다. 실제 진행은 ' + dueT() + '까지 적습니다.');
    if (/조정\s*제안/.test(x) && !/몇|건수/.test(x)) return P('요청 리스트 맨 위의 조정 제안을 누르고 판정 기준이나 개별 차량을 고른 뒤 사유를 적어 보냅니다.', '판정 기준에 대한 의견은 전략기획팀으로, 차 한 대에 대한 의견은 경매운영팀으로 갑니다. 실제 진행은 ' + dueT() + '까지 적습니다.');
    if (/불가/.test(x) && /회신|답|요청|보내|누르|오더/.test(x) && !/몇|건수|수출|통관|말소/.test(x)) return P('불가를 고르고 사유를 적으면 받은 요청이 불가로 회신됩니다.', '판정 기준이 이유면 전략기획팀으로, 차 한 대가 이유면 경매운영팀으로 사유가 갑니다. 불가로 회신한 요청은 다음 조치를 정할 때까지 팀 이름과 함께 표시됩니다.');
    if (/요청/.test(x) && !/요청\s*(?:희망가|대상|기한|차량|제외)|희망가|몇\s*대|공매|메일|문자/.test(x)) {
      if (/몇\s*건|건수|대기|밀린|쌓인|남은\s*요청/.test(x)) return P('요청 건수는 요청 리스트에서 바로 확인됩니다.', '왼쪽 메뉴 요청 리스트에서 내 팀을 고르면 배정 · 진행 · 완료 건수가 나옵니다. 카봇은 실시간 요청 기록을 읽지 않아 건수를 답하지 않습니다.');
      if (/엑셀|내려\s*받|다운/.test(x)) return P('요청 리스트에서 요청을 열고 엑셀로 내려받기를 누르면 그 요청의 차량 목록이 저장됩니다.', '팀 전체 목록은 가격 조정 필요 재고 같은 각 목록 화면의 엑셀로 내려받기를 씁니다.');
      if (/거절/.test(x)) return P('할 수 없는 요청은 요청 리스트에서 불가를 고르고 사유를 적습니다.', '수락한 뒤 하지 못한 일은 미완료를 눌러 사유를 적습니다. 출품사가 희망가 조정을 거절한 차는 차마다 거절과 그 사유를 고릅니다.');
      if (/취소|철회|잘못\s*보/.test(x)) return P('보낸 요청은 보낸 팀이 요청 리스트에서 그 요청을 열어 요청 취소를 누릅니다.', '취소 사유를 꼭 적습니다. 받는 팀이 이미 시작한 뒤에는 받는 팀에 먼저 알리거나 전략기획팀에 취소를 부탁합니다.');
      if (/완료|끝내|끝나면|마무리/.test(x)) return P('완료는 받은 팀이 결과를 적은 뒤 누릅니다.', '희망가 조정은 차마다 내림 · 일부만 내림 · 거절 · 미연락을 고르면 결과 대수가 세어집니다. 다 하지 못했으면 미완료와 사유를 적습니다.');
      if (/수락|배정/.test(x)) return P('요청 리스트 맨 위의 모두 수락을 누르면 받은 요청이 한 번에 수락됩니다.', '오더는 전략기획팀이나 대표이사가 팀별로 보냅니다. 기준이나 대수가 맞지 않으면 조정 제안, 할 수 없으면 불가를 고르고 사유를 적습니다. 수락한 뒤에는 실제 진행 칸에 결과를 적고, 끝나면 완료를 누릅니다.');
      if (/누가|어떻게|방법|어디서|어디에|하는\s*법|받으면|왔는데|왔어/.test(x) && /보내|올리|받|처리|쓰|왔|하|확인|보|봐/.test(x)) return P('받은 요청은 요청 리스트에서 모두 수락 · 조정 제안 · 불가 가운데 하나로 회신하고 처리합니다.', '희망가 요청은 카드의 차량 표에서 차마다 내림 · 일부만 · 거절 · 미연락을 누르면 바로 저장됩니다. 다른 요청은 실제 진행 적기에서 경매 전까지 협의한 결과를 적고, 끝나면 완료를 누릅니다. 다 하지 못했으면 미완료와 사유를 적습니다. 실제 진행은 ' + dueT() + '까지 적습니다.');
    }
    if ((mu || /^\s*프로젝트\s*요약/.test(x)) && /사용\s*안내|안내\s*(?:화면|페이지)|프로젝트\s*요약(?!\s*(?:해|좀|부탁))|추진\s*현황/i.test(x) && !/요청.*안내|재출품/.test(x)) { var so = qx_matchup_D('요약'), sm = (so.match(/\d+\/\d+ 유찰 [\d,]+대 중 [\d,]+대 ?\([\d.]+%\)는 희망가가 기준 낙찰가 이하인데도 유찰/) || so.match(/\d+\/\d+ 유찰의 [\d.]+%는 회원 부족, [\d.]+%는 높은 희망가로 판정/)); return P('MATCH-UP 프로젝트 왼쪽 메뉴 맨 아래 운영 기준에 있습니다.', (sm ? sm[0] + '했습니다. ' : '') + '유찰 원인과 팀별 할 일, 희망가를 내린 폭별 낙찰률, 일정이 한 장에 있고 계산 기준과 용어는 그 화면 아래에서 펼쳐 봅니다.'); }   // 2026-12-29 사용 안내 → 프로젝트 요약
    if (mu && /사용\s*법|사용\s*방법|쓰는\s*법|어떻게\s*(?:써|쓰|사용)|어디서\s*(?:봐|보)|화면\s*어디/.test(x)) return P('포털 왼쪽 메뉴의 MATCH-UP 프로젝트에서 내 팀을 고르면 그 팀 할 일이 나옵니다.', '영업팀은 가격 조정 필요 재고, 회원운영팀은 비활동 회원 활성화 · 신규 회원 모집, 경매운영팀은 차량 상태 확인을 봅니다. 배정된 일은 요청 리스트에서 진행 · 완료 순서로 적습니다. 원인별 기준과 팀별 할 일은 운영 기준에 있습니다.');
    if (/판정/.test(x) && /기준/.test(x) && /언제|바뀌|바뀐|변경/.test(x) && !/몇\s*대/.test(x)) return P('판정 기준은 12/23 오더부터 바뀌었습니다.', '가장 비슷한 낙찰 차 한 대의 낙찰가에 조건 차이를 반영한 값을 기준 낙찰가로 쓰고, 위아래 15%로 나눕니다. 12/16 오더까지는 이전 기준입니다.');
    if ((mu || /판정/.test(x)) && /판정\s*(?:하는\s*)?기준|나누는\s*기준|구분\s*기준/.test(x) && !/언제|바뀐|변경|몇\s*대|낙찰률|일보|달성/.test(x)) { var g = docOf('매칭테이블 요약'), gt = g ? g.text : '', gn = function (k) { var m = gt.match(new RegExp('\\n\\s*' + k + '\\s[^\\n]*?\\s([\\d,]+)\\s+\\d+\\.\\d\\s')); return m ? m[1] + '대' : '-'; }, gu = (function (m) { return m ? m[1] + '대' : '-'; })(gt.match(/\n\s*같은 트림 낙찰 없음\s[^\n]*?\s([\d,]+)\s+\d+\.\d\s/)); if (/기준 낙찰가|판정 기준/.test(gt)) { ST.ctx = { q: String(q) }; return { h: '<p><b>희망가를 기준 낙찰가(가장 비슷한 낙찰 차)와 비교해 다섯 가지로 나눕니다.</b></p>' + table(['판정', '기준', '대수'], [['가격 조정', '기준 낙찰가보다 0~15% 높음', gn('가격 조정')], ['회원 부족', '대부분 기준 낙찰가와 같거나 낮음', gn('회원 부족')], ['차량 상태 확인', '최근 8개 회차 낙찰보다 15% 넘게 낮음', gn('차량 상태 확인')], ['희망가 15% 초과', '기준 낙찰가보다 15% 넘게 높음', gn('희망가 15% 초과')], ['같은 트림 낙찰 없음', '2026년에 같은 트림(앞뒤 1년 연식 포함) 낙찰이 없음 · 다른 트림 낙찰가 참고', gu]]) + src('MATCH-UP 프로젝트 운영 기준') }; } }
    if (mu && /부족한\s*차|모자란\s*차|부족\s*차종/.test(x) && !/회원\s*부족|몇\s*개소/.test(x)) return { q: '공급 부족 차량 알려줘' };
    if (/오더|요청\s*대상/.test(x) && /이번|금주|이번\s*주|현재|지금|12\s*\/\s*23/.test(x) && /몇\s*대/.test(x) && !/내린|내려|이행|효과|확보|공급|부족|들어|낙찰|지난|남은|팀|FC|영업|매입|시너지|비활성|신규|공매|부재자|상태|재\s*출품|안\s*(?:한|나온)|반출|유찰/i.test(x)) return { q: '이번 오더 요청 대상 몇 대야' };
    if (/오더/.test(x) && /확보/.test(x) && !/지난|12\s*\/\s*16/.test(x)) return P('이번 오더의 공급 부족 차량 확보 결과는 ' + mdY(nextAuc()) + ' 경매 뒤 집계됩니다.', '대상 차종은 "공급 부족 차량 알려줘"로 볼 수 있습니다.');
    if (mu && /요청\s*차량|할\s*일|맡은\s*차|요청\s*(?:알려|보여|뭐|내용|목록)/.test(x) && !/공매/.test(x)) { var T1 = teamsHit(x); if (T1.length === 1 && /출품영업|FC|법인영업|플랫폼매입|코오롱인증중고차/.test(T1[0][0])) return { q: T1[0][0] + ' 요청 대상 알려줘' }; }
    if (/공매/.test(x) && /법인\s*영업/.test(x) && !/매출|이익|후상담|팀별|비교|대비|비중|비율|경매운영|회원/.test(x)) return { q: x.replace(/법인\s*영업\s*(?:팀|부)?\s*(?:의|에서|은|는|이|가)?\s*/g, '').replace(/^공매\s*(?:몇\s*대야?|현황|상황)\S*$/, '공매 진행 중인 차 몇 대야').replace(/진행\s*상황/, '진행 중인 차 몇 대') };
    if (/(?:낙찰|구매|거래)\s*(?:이|가|한|을)?\s*(?:없는|없던|안\s*한)|안\s*산|끊긴|이탈/.test(x) && /회원/.test(x) && !/비활성|활성|국가|나라|팀|\d+\s*\/\s*\d+|번호|목록\s*엑셀/.test(x)) {
      if (/수출/.test(x) && !/내수/.test(x)) return { q: '끊긴 수출 회원사 몇 개소야' };
      if (!/수출|내수/.test(x) && (/끊긴|이탈/.test(x) || /3\s*개월/.test(x) && /낙찰/.test(x))) { var ha = answer('끊긴 수출 회원사 몇 개소야'), hb = answer('끊긴 내수 회원사 몇 개소야'); ST.ctx = { q: String(q) }; if (typeof ha === 'string' && typeof hb === 'string') return { h: ha + hb }; }
    }
    if (/(신규\s*회원|모집|후보\s*상사)/.test(x) && /전화|연락|통화/.test(x) && /어디|누구|먼저|부터|몇|순서/.test(x)) { var hn = answerB('신규 회원 모집 후보 몇 개소야'); ST.ctx = { q: String(q) }; if (typeof hn === 'string') return { h: hn + '<p>연락 순서는 신규 회원 모집 화면의 같은 재고 많은 순을 따르면 됩니다. 전화번호는 카봇이 다루지 않습니다.</p>' }; }
    if (/비활성/.test(x) && /전화/.test(x) && /어디|누구|먼저|부터|순서/.test(x)) return { q: '비활성 회원사 어디부터 연락해' };
    if (/남은|남았/.test(x) && /유찰\s*(?:재고|차)/.test(x) && /몇\s*대|대수|얼마/.test(x) && !teamsHit(x).length && !/공매|판정|가격|희망가|회원|상태|월|다음|수요일|자사|매입|장기|회\s*이상|수입|국산|출품처|업체|차종|kai|일반|12\s*\/\s*30|예상|예측/.test(x)) return { q: '유찰 재고 중 반출된 차 몇 대야' };
    if (/반출/.test(x) && mu && /몇\s*대|대수/.test(x) && !/공매|가격\s*조정|희망가|검토/.test(x)) return { q: '유찰 재고 중 반출된 차 몇 대야' };
    if (/월보|월간\s*보고/.test(x) && /언제|며칠/.test(x) && /나와|나오|올라|발행|게시|돼|되/.test(x)) { var mm = kst(), lm = (KB.tables['팀별 매출이익'] || { rows: [] }).rows.filter(function (r) { return r[0] === '월' && String(r[1]) < mm.y + '-' + ('0' + mm.mo).slice(-2); }).map(function (r) { return r[1]; }).sort().pop(); return { h: tk('월간보고는 월이 끝나고 재무 확정이 나온 뒤 올라갑니다.' + (lm ? ' 지금 게시된 마감본은 ' + lm.slice(0, 4) + '년 ' + (+lm.slice(5)) + '월입니다.' : '') + ' 마감 전 숫자는 "이번 달 누적 실적"으로 물어봐 주세요.') }; }
    { var ms = x.match(/(\d{1,2})\s*월/); if (ms && /점유율/.test(x) && /몇\s*(?:위|등)|순위|등수/.test(x) && !/누적|연도|20\d\d|올해|작년/.test(x)) { var h7 = answer(ms[1] + '월 경매장별 점유율'), tk7 = typeof h7 === 'string' ? h7.replace(/<[^>]+>/g, '|').split('|').map(function (z) { return z.trim(); }).filter(Boolean) : [], nm7 = tk7.map(function (z, i) { return /^출품/.test(tk7[i + 1] || '') && !/^(?:출품|낙찰|점유율)|전체|합계|[\d%]/.test(z) ? i : -1; }).filter(function (i) { return i >= 0; }), rk = nm7.map(function (i) { return tk7[i]; }).indexOf('코오롱오토옥션') + 1, rs = null; if (rk) { for (var i7 = nm7[rk - 1] + 1; i7 < (nm7[rk] || tk7.length); i7++) if (/^점유율/.test(tk7[i7]) && /%/.test(tk7[i7 + 1] || '')) { rs = tk7[i7 + 1]; break; } } ST.ctx = { q: String(q) }; if (typeof h7 === 'string') return { h: (rk && rs ? '<p><b>코오롱오토옥션 ' + ms[1] + '월 출품 점유율은 ' + rs + ', ' + n0(nm7.length) + '개 경매장 중 ' + rk + '위입니다.</b></p>' : '') + h7 }; } }
    var fm = x.match(/^(?:(20\d\d)\s*년\s*)?(\d{1,2})\s*월\s*(?:의\s*)?(?:첫|첫\s*번째|1\s*회차)\s*경매\s*(?:는|은|날짜|일|가)?\s*(?:언제|며칠|날짜|있)?\S*$/); if (fm && !/출품|낙찰|실적|결과|매출|유찰|목표|예상|성적|대비|어땠|몇\s*대/.test(x)) { var k8 = kst(), y8 = +(fm[1] || (+fm[2] < k8.mo && !/였|했|지난/.test(x) ? k8.y + 1 : k8.y)), m8 = +fm[2]; if (m8 >= 1 && m8 <= 12) { var d8 = new Date(y8, m8 - 1, 1); d8.setDate(1 + (3 - d8.getDay() + 7) % 7); return { h: tk(y8 + '년 ' + m8 + '월 첫 경매는 ' + m8 + '/' + d8.getDate() + '(수)입니다. 매주 수요일 일정 기준이며 휴무로 바뀌면 경매지원팀이 공지합니다.') }; } }
    if (/신정/.test(x) && /쉬|휴/.test(x)) x = x.replace(/신정\s*(?:에|때|은|날)?/, '1/1 ');
    if (/휴일|쉬는\s*날|쉬어|쉬나|쉬니|공휴일|빨간\s*날|휴무/.test(x) && !/카봇|너|연말|수출|러시아|키르기스|카자흐|몽골|베트남|나라|국가|연휴\s*일정/.test(x) && /이번\s*주|다음\s*주|언제|있|며칠|\d{1,2}\s*[\/월]\s*\d{1,2}|요일/.test(x) && !/출품|낙찰|실적|매출/.test(x)) { var hr = hol28(x); if (hr) return { h: hr }; }
    return null;
  }
  function eun28(w) { var s = String(w).replace(/[^가-힣A-Za-z0-9]/g, ''), c = s.slice(-1), k = c.charCodeAt(0); if (k >= 0xAC00 && k <= 0xD7A3) return (k - 0xAC00) % 28 ? '은' : '는'; if (/[0-9]/.test(c)) return /[013678]/.test(c) ? '은' : '는'; return /[lmnr]/i.test(c) ? '은' : '는'; }
  function dueT() { var d = docOf('매칭테이블 요약'), m = d && d.text.match(/(\d+\/\d+\([^)]\) (?:낮 12|18)시)/); return m ? m[1] : '경매 전날(화) 18시'; }
  /* 공휴일 = 일보/run18/_설정/공휴일.csv 와 같은 목록 */
  var HO28 = [['2026-12-25', '크리스마스'], ['2027-01-01', '신정'], ['2027-02-08', '설날 연휴'], ['2027-02-09', '대체공휴일(설날)'], ['2027-03-01', '삼일절'], ['2027-05-05', '어린이날'], ['2027-05-13', '부처님오신날'], ['2027-08-16', '대체공휴일(광복절)'], ['2027-09-14', '추석 연휴'], ['2027-09-15', '추석'], ['2027-09-16', '추석 연휴'], ['2027-10-04', '대체공휴일(개천절)'], ['2027-10-11', '대체공휴일(한글날)'], ['2027-12-27', '대체공휴일(크리스마스)']];
  function hol28(x) {
    var k = kst(), t0 = dIso(k.y, k.mo, k.dd), wd = (new Date(t0 + 'T00:00:00').getDay() + 6) % 7, f = function (h) { var d = new Date(h[0] + 'T00:00:00'); return (d.getFullYear() !== k.y ? d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2) : (d.getMonth() + 1) + '/' + d.getDate()) + '(' + '일월화수목금토'[d.getDay()] + ') ' + h[1]; }, na = nextAuc(), end = ' 다음 경매는 ' + mdY(na) + '입니다.';
    var m = x.match(/(\d{1,2})\s*[\/월]\s*(\d{1,2})/); if (m) { var y = k.y, iso = dIso(y, +m[1], +m[2]); if (iso < dAdd(t0, -60)) { y = k.y + 1; iso = dIso(y, +m[1], +m[2]); } var h = HO28.filter(function (z) { return z[0] === iso; })[0], w = new Date(iso + 'T00:00:00').getDay(); return tk((h ? f(h) + ' 공휴일입니다.' : (y !== k.y ? y + '년 ' : '') + (+m[1]) + '/' + (+m[2]) + '은 ' + '일월화수목금토'[w] + '요일이고 공휴일은 아닙니다.') + end); }
    if (/이번\s*주|다음\s*주/.test(x)) { var o = /다음\s*주/.test(x) ? 7 : 0, a = dAdd(t0, o - wd), b = dAdd(a, 6), L = HO28.filter(function (z) { return z[0] >= a && z[0] <= b; }); return tk((o ? '다음 주' : '이번 주') + ' 공휴일은 ' + (L.length ? L.map(f).join(', ') + '입니다.' : '없습니다.') + end); }
    var N = HO28.filter(function (z) { return z[0] >= t0; }).slice(0, 3); return N.length ? tk('다음 공휴일은 ' + N.map(f).join(', ') + '입니다.' + end) : null;
  }
  /* 2026-12-28 06:41 점검: 연말 말투(앞말 · 끝말)를 맨 처음에 뗌. 붙여 쓴 '…회차종무보고에쓸게'에서 '차종'을, '새해 첫 회의'에서 새해 첫 경매를 읽던 것 */
  function tail28(q) {
    var x = String(q == null ? '' : q), y = preTalk(x).replace(/([가-힣0-9])\s*(?:주말이라\s*)?(?:짧게|간단히)\s*$/, '$1').replace(/^\s*(?:(?:[월화수목금]요일\s*)?(?:주간\s*|팀\s*)?(?:발표|회의|보고)\s*준비\s*(?:하다가|중인데|하면서|하는데)|(?:대표님|실장님|팀장님)\s*보고\s*전인데|마지막\s*경매\s*준비하는데|월요일\s*첫\s*회의\s*전인데|연말이라\s*정신없는데|출근길\s*지하철인데)\s*(?=\S)/, '').replace(/(\S)\s*(?:(?:주간|월간|팀장|임원)\s*회의\s*(?:때|에|에서)\s*쓸게|(?:오늘|내일)\s*(?:미팅|회의)\s*때\s*볼게|종무\s*보고에\s*쓸게|(?:30일|수요일|마지막)\s*경매\s*전에\s*볼게|새해\s*(?:첫\s*)?회의\s*때\s*쓸게|1월\s*초에\s*다시\s*볼게|오늘\s*중으로\s*정리할게)(?:요)?\s*[.!~]*$/, '$1').trim();
    return y.length > 2 ? y : q;
  }
  function answer(q0) {
    if (!ST.inA && KB) q0 = tail28(q0);
    if (!ST.inA && KB) { var p28 = null; try { p28 = pre28(fluff(String(q0 || ''))); } catch (e) { if (window.__qxDebug) console.log('pre28', e.message); } if (p28 && p28.h) return pj(p28.h); if (p28 && p28.q) q0 = p28.q; }
    if (!ST.inA && KB) { var r27 = null; try { r27 = rp15(q0); } catch (e) { if (window.__qxDebug) console.log('rp15', e.message); } if (r27) return r27; }
    if (!ST.inA && KB) { try { q0 = rw27c(String(q0).replace(/(\S)\s*(?:알려|보여|정리해)\s*주시면\s*감사(?:하겠습니다|합니다|해요|드려요|드리겠습니다)\s*[.!~]*$/, '$1')); } catch (e) {} }
    if (ST.inA) return answerB(q0); var w = null; try { var gq = KB ? aucDays(q0) || goalQ(q0) || brandQ(q0) : null; if (gq) { ST.ctx = { q: String(q0) }; return pj(gq); } } catch (e) {} try { w = KB ? nowQ(q0) : null; } catch (e) { w = null; }
    if (w && w.h) { ST.ctx = { q: String(q0) }; return w.h; }
    var r; ST.inA = 1; try { r = answerB(w ? w.q : q0); } finally { ST.inA = 0; } if (!w) return r && r.then ? r.then(pj) : pj(r);
    var f = function (h) { return pj(f0(h)); }, f0 = function (h) { if (typeof h !== 'string') return h; h = relabelY(h, w); if (!w.N.length || /cbtalk/.test(h.slice(0, 60))) return h; var none = /찾지 못했습니다|게시 자료에 없습니다/.test(h.slice(0, 260)), t = w.N.map(function (n) { return h.indexOf('경매는 끝났고 결과는 아직') >= 0 && /끝났고/.test(n[0]) ? '' : n[0] + (none ? '' : n[2] && !/예상/.test(h) ? '' : n[1]); }).filter(Boolean).join(' '); return t ? '<p class="cbm">' + esc(t) + '</p>' + h : h; };
    return r && r.then ? r.then(f) : f(r);
  }
  /* ===== 2026-12-27 새벽 점검: 실무 담당자 시선으로 물어 틀리거나 비어 있던 답 ===== */
  function fNum(s) { return +String(s).replace(/,/g, ''); }
  /* 소매판매(field-1 · 13): 전사 경매 대수나 표 조각으로 답하던 것 → 월간보고 소매판매 칸(마감월 · 그 전달)만, 그 밖의 달은 게시 자료에 없다고 먼저 알림 */
  function ansRetail(q) {
    try { var hu = /용인\s*지점/.test(q) && !/소매/.test(q) && qx_market_find(q); if (hu && hu.k >= 6) return null; } catch (e) {}   // 2026-12-27: '(주)남안성폐차산업 용인지점'
    if (!/소매\s*(?:판매|팀)|용인\s*지점|소매\S{0,3}\s*(?:몇\s*대|실적|얼마나|팔|매출)/.test(q) || /재고|팀장|누구|담당|위탁|수수료|공매|할\s*일|요청|오더|보관|시세|연락|요청|출품\s*구조|매입\s*(?:대수|경로)|일보|kai|라이브/i.test(q)) return null;
    var L = linesOf('월간보고'), i = -1, k; for (k = 0; k < L.length && i < 0; k++) if (/소매판매.*\d+월 판매 [\d,]+대/.test(L[k])) i = k; if (i < 0) return null;
    var y0 = +(((L[1] || '').match(/(20\d\d)년/) || [])[1] || 0), me = +(((L[1] || '').match(/(\d+)월 마감/) || [])[1] || 0), H = null, S = null, G = null; if (!me) return null;
    for (k = i + 1; k < i + 7; k++) { var c = cells(L[k] || ''); if (/^항목$/.test(c[0])) H = c; if (/^판매\s*\(대\)/.test(c[0])) S = c; if (/^매출이익\s*\(억원\)/.test(c[0])) G = c; } if (!H || !S) return null;
    var M = []; H.forEach(function (h, j) { var m = h.match(/^(\d+)월$/); if (m) M.push({ mo: +m[1], n: S[j], g: G ? G[j] : '' }); }); M.sort(function (a, b) { return (b.mo > me ? b.mo - 12 : b.mo) - (a.mo > me ? a.mo - 12 : a.mo); }); if (!M.length) return null;
    var kd = kst(), ms = monthsIn(q), ny = kd.y, wt = 0; if (ms.length) wt = ms[0]; else if (/이번\s*달|이달|당월|금월/.test(q)) wt = kd.mo; else if (/지난\s*달|저번\s*달|전월/.test(q)) { wt = kd.mo === 1 ? 12 : kd.mo - 1; if (kd.mo === 1) ny--; }
    var yq = q.match(/(20\d\d)\s*년/); if (yq) ny = +yq[1]; else if (/작년|지난\s*해|전년/.test(q)) ny = kd.y - 1; else if (ms.length && wt > kd.mo) ny = kd.y - 1; else if (!wt) ny = 0;
    var yOf = function (m) { return m > me ? y0 - 1 : y0; }, hit = wt ? M.filter(function (r) { return r.mo === wt && (!ny || yOf(r.mo) === ny); })[0] : null, wk = /주\s*차|이번\s*주|지난\s*주|회차|\d\s*\/\s*\d|분기|올해|금년|연간|누적/.test(q) && !hit, A = hit || M[0], B = M.filter(function (r) { return r !== A; })[0];
    var cmp = function (a, b, u, f) { if (!b) return ''; var d = Math.round((fNum(a) - fNum(b)) * 100) / 100; return d ? (d > 0 ? '+' : '▼') + (f ? Math.abs(d).toFixed(2) : n0(Math.abs(d))) + u : ''; }, up = function (t) { return /^▼/.test(t) ? 'dn' : t ? 'up' : 'nt'; };
    var d1 = B && A.mo === me ? cmp(A.n, B.n, '대') : '', d2 = B && A.mo === me && A.g ? cmp(A.g, B.g, '억원', 1) : '', head = '';
    if (wt && !hit) head = (ny && ny !== kd.y ? ny + '년 ' : '') + wt + '월 소매판매 실적은 게시 자료에 없습니다.'; else if (wk) head = '소매판매는 월 단위로만 게시됩니다.';
    return (head ? '<p><b>' + head + '</b>' + (wt && !hit && (ny || kd.y) * 12 + wt > y0 * 12 + me ? ' 소매판매는 월간보고에만 실리므로 ' + wt + '월 값은 ' + wt + '월 마감 월간보고에 나옵니다.' : '') + ' 아래는 가장 최근 값입니다.</p>' : '') +
      kp(A.mo + '월 소매판매 실적', [['판매', A.n + '대', d1, B ? B.mo + '월 ' + B.n + '대' : '', up(d1)]].concat(A.g ? [['매출이익', A.g + '억원', d2, B && B.g ? B.mo + '월 ' + B.g + '억원' : '', up(d2)]] : []), '판매 = 용인지점 매도비 40만원 판매 건 · 매출이익 = 수수료를 포함한 매출총이익' + (/목표|달성/.test(q) ? ' · ' + me + '월 목표는 소매판매팀 자료 확인 중이라 게시 자료에 없음' : '')) + src('월간보고 ' + me + '월 마감 소매판매');
  }
  /* 윗분 보고용 요약(planner-22): '대표님께 보고할 핵심'을 임원 정보 질문으로 보고 거절하던 것 → 최근 경매 · 월 누적 · 다음 경매 예상 */
  function execSum() {
    var t3 = (linesOf('주간보고')[3] || '').replace(/\s*\(.*$/, ''), K1 = /^(?:출품대수|낙찰대수|낙찰률|매출이익|영업이익)/, nx = '', a = blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, '최근 경매 실적 · ' + t3 + ' · 실적 / 주 목표', K1), b = blockDoc('주간보고', /^\d+월 누적\s*\(/, 8, ((linesOf('주간보고').filter(function (l) { return /^\d+월 누적\s*\(/.test(l); })[0] || '').match(/^\d+월/) || [''])[0] + ' 누적 · 실적 / 월 목표', K1);
    var r = repAuc(); if (r && !r.res && !aucOver(r.iso)) nx = blockDoc('일간보고', /^\d+월 \d주차 · 경매일 \d/, 6, '다음 경매 예상 · ' + r.t + ' · 예상 / 주 목표', /출품|낙찰|매출이익/) || '';
    if (r && r.res && t3.indexOf(md(r.iso).replace(/\(.*$/, '')) < 0) { var a2 = blockDoc('일간보고', /^\d+월 \d주차 · 경매일 \d/, 6, '최근 경매 실적 · ' + r.t + ' · 실적 / 주 목표(매출이익은 예상)', K1), b2 = blockDoc('일간보고', new RegExp('^' + r.mo + '월 누적\\s*\\('), 6, r.mo + '월 누적 · 실적 / 목표', K1); if (a2 && b2) return a2.replace(/<div class="cbs">[\s\S]*?<\/div>\s*$/, '') + b2.replace(/<div class="cbs">[\s\S]*?<\/div>\s*$/, '') + src('일간보고 첫 화면'); }
    if (!a || !b) return null; var one = function (h) { return h.replace(/<div class="cbs">[\s\S]*?<\/div>\s*$/, ''); };
    var P9 = pendAuc(), hd9 = P9.length ? '<p class="cbm">' + P9.map(md).join(' · ') + ' 경매 결과는 아직 ERP에 반영되지 않았습니다.</p>' : '';
    return hd9 + (nx && !thisWeekDone() ? one(nx) + one(a) + one(b) : one(a) + one(b) + (nx ? one(nx) : '')) + src('주간보고' + (nx ? ' · 일간보고' : '') + ' 첫 화면');
  }
  var BOSS = '(?:(?<!국가)대표(?:이사)?|실장|(?<!회)사장|부사장|회장|본부장|상무|전무|임원(?:진)?|경영진)(?:님)?';
  function execAsk(q) {
    var x = String(q).replace(/몇\s*대\s*표로/g, '몇 대 · 표로'); if (!new RegExp(BOSS).test(x) || !/보고|드릴|드려|드리|말씀|요약|정리|핵심|브리핑/.test(x) || /누구|이름|성함|연락처|전화|번호|메일|취임|연봉|급여|경력|문구|말투|초안|써\s*줘|작성|보고서\S*\s*어디/.test(x)) return null;
    var r = x.replace(new RegExp('(?:(?:지금|오늘|내일|곧|이따)\\s*)?' + BOSS + '(?:께서|께|한테|에게|이|용)?\\s*(?:(?:보고|브리핑|말씀|회의)(?:드릴|드려야|드리려|할|용으로|용|하려|하게|때|자료용?|자료로|에|전에)?|드릴|드려야\\s*할|드리려고)?\\s*(?:건데|거라|하는데|하려는데|해야\\s*(?:하는데|돼)|것만|거만|때)?', 'g'), ' ').replace(/\s+/g, ' ').trim();
    if (/^(?:핵심|중요한|주요|이번\s*주|금주|전체|간단\S*|한\s*장|한\s*줄|현황|숫자|내용|것|거|만|을|를|으로|로|요약\S*|정리\S*|브리핑\S*|알려\S*|보여\S*|뽑아\S*|해|줘|주세요|좀|부탁\S*|[?？.!~\s])*$/.test(r)) return execSum();
    if (/요약|정리|핵심|브리핑|(?:보고|드릴)\s*(?:용|할|드릴|자료|내용|숫자|것|거)/.test(x) && !teamsHit(r).length && !/\d\s*[월일\/]|주\s*차|회차|유찰|재고|수출|내수|국가|나라|회원|공매|후상담|차종|경매장|시장|KAI|카이|라이브|매치|매칭|match|환율|금리|유가|운임|뉴스|기사|규제|목표|예상|예측|매출|이익|낙찰|출품|실적|성적|작년|올해|이번\s*달|지난|분기|반기|20\d\d|비교|소식|보도|수수료|면제|금액|추정|단가|가격|시세|업체|사\s*가|지표|엔카|케이카|글로비스|렌터카|오더|부족|희망가|조정|대행|비중|비율|언제|문의|화나|화내|혼나|혼났|몇|얼마|팔[렸린려]|대수|\d/i.test(r) && !countriesHit(r).length) return execSum();   // 2026-12-27: 앞말 · 끝말이 붙은 질문
    return r.length >= 3 && r !== x ? answerB(r) : null;
  }
  /* 2026-12-30 08:35: '몇 대로 끝날까'가 기간 · 지표에 바로 이어진 질문만. '회의 끝나기 전에 S90 12월 낙찰 몇 대'처럼 앞말의 '끝나'는 보지 않음. 기간 앞에는 앞말(…는데 · …전에 · …하고)만 올 수 있음 */
  function core30(q, y) {
    var P = y ? '(?:올해|금년|이번\\s*해|연말|(?:20)?26\\s*년)' : '(?:(?:올해|금년|(?:20)?26\\s*년)\\s*)?(?:이번\\s*달|이달|당월|\\d{1,2}\\s*월)', M = '(?:에|엔|은|는|말)?\\s*(?:까지\\s*)?(?:전체|총|최종|누적|연간|전사|우리|당사)?\\s*(?:최종\\s*)?' + (y ? '(?:출품|낙찰)' : '(?:출품|낙찰|매출\\s*이익|영업\\s*이익|매출|이익)') + '\\s*(?:률|율|대수)?\\s*(?:이|은|는)?\\s*',
      m = new RegExp(P + '\\s*' + M + '(?:(?:총\\s*)?(?:몇|얼마)\\s*(?:대|억\\s*원?|프로|퍼센트|%)?\\s*(?:정도)?\\s*(?:로|까지|에서|쯤)?\\s*(?:끝나|끝날|마무리|마감))').exec(q) || new RegExp(P + '\\s*(?:에|엔)?\\s*(?:최종|월말|연말)\\s*(?:출품|낙찰|매출\\s*이익|매출|이익)\\s*(?:률|율|대수)?\\s*(?:예상|전망|추정)').exec(q) || new RegExp(P + '\\s*' + M + '(?:최종|월말|연말)\\s*(?:예상|전망|추정)').exec(q);
    if (!m) return false; var b = q.slice(0, m.index).trim();
    return !b || /(?:에|데|서|다가|고|면서|면|이라|중|길|전|때|혹시|근데|음|그럼|저기|아|빨리|Bot|급하게|다시|번\s*더|정확히|(?:으로|참고로)|짧게|하게|하나만|게|잠깐|바로|직전|우리|당사|코오롱\s*오토\s*옥션)[\s,.]*$/i.test(b);
  }
  function end30(q) {   // 2026-12-30 06:41 점검: 월말 · 연말이 몇 대로 끝날지, 회의에서 말할 내용
    q = q.replace(/(?:회의|미팅|경매|퇴근|업무|보고|발표|점심|식사|출장|통화|외근|연휴|주말|휴가|송년회|종무식|일)\s*(?:이|가|도)?\s*(?:다\s*)?끝나(?:고|면|기|는)\s*(?:전에?|바로|나서)?/g, ' ').trim();   // '회의 끝나면 볼게' 같은 앞말 · 뒷말
    var y = yearEnd(q); if (y) return y;
    if (core30(q)) { var g = goalAble(q); if (g) { var gt = g.replace(/<[^>]+>/g, ''), gw = gt.match(/낙찰 월말 예상\s*([\d,]+)대/), gn = gt.match(/출품 월말 예상\s*([\d,]+)대/), gh = gt.match(/^\s*(\d+월) 매출이익은 (\S+) 경매 예상/); if (gw && gh && /낙찰|출품/.test(q) && !/매출|이익/.test(q)) g = '<p><b>' + gh[1] + '은 ' + gh[2] + ' 경매 예상을 더하면 ' + (gn ? '출품 ' + gn[1] + '대 · ' : '') + '낙찰 ' + gw[1] + '대로 끝날 것으로 보입니다.</b></p>' + g.replace(/^\s*<p>[\s\S]*?<\/p>/, ''); return g; } }
    if (/^(?:오늘|내일|이번\s*주|월요일)?\s*(?:아침|오전|오후)?\s*(?:팀장|임원|경영|주간)?\s*(?:회의|미팅)\s*(?:때는|때|에서는|에서|에|자리에서)?\s*(?:뭐라고|뭘|무슨\s*말|(?:말|얘기|보고|발표)할(?!\s*(?:게|께|거야|거예요|건데|거라)))/.test(q) && !/과제|안건|회원|공매|수출|유찰|오더/.test(q)) return execSum();
    return null;
  }
  /* 올해 출품 · 낙찰이 몇 대로 끝날지(2026-12-30): 공식 누적 + 다음 경매 예상. 올해 남은 경매가 다음 경매 한 번일 때만 */
  function yearEnd(q) {
    if (!core30(q, 1)) return null;
    var y = kst().y || +String(lastDate()).slice(0, 4), r = repAuc(), D = linesOf('일간보고'), pick = function (re) { for (var j = 3; j < 12; j++) { var m = (D[j] || '').match(re); if (m) return m; } return null; };
    if (!r || r.res || r.iso <= lastDate() || +r.iso.slice(0, 4) !== +String(lastDate()).slice(0, 4) || +dAdd(r.iso, 7).slice(0, 4) === +r.iso.slice(0, 4)) return null; y = +r.iso.slice(0, 4);
    var en = pick(/^출품대수[^\d(]*(?:\([^)]*\))?\s*([\d,]+) \/ [\d,]+대/), ew = pick(/^예상 낙찰대수 · 범위 ([\d,]+)~([\d,]+)대\s*([\d,]+) \//); if (!en || !ew) return null;
    var L = rounds().filter(function (a) { return a[1] === y; }), a = L.reduce(function (t, z) { return t + z[3]; }, 0), b = L.reduce(function (t, z) { return t + z[4]; }, 0), n = a + fNum(en[1]), w = b + fNum(ew[3]);
    return '<p><b>' + y + '년은 ' + r.t + ' 경매 예상을 더하면 출품 ' + n0(n) + '대 · 낙찰 ' + n0(w) + '대 · 낙찰률 ' + p1(w / n * 100) + '로 끝날 것으로 보입니다.</b></p>' + kp(y + '년 예상', [['출품대수', n0(n) + '대', '', '지난 ' + L.length + '개 회차 ' + n0(a) + ' + 등록 ' + en[1] + '대', 'nt'], ['낙찰대수', n0(w) + '대', '', '지난 ' + L.length + '개 회차 ' + n0(b) + ' + 예상 ' + ew[3] + '대', 'nt'], ['낙찰률', p1(w / n * 100), '', '지난 회차까지 ' + p1(b / a * 100), 'nt']], r.t + ' 예상 낙찰 범위 ' + ew[1] + '~' + ew[2] + '대') + src('출품 및 낙찰 추이 · 일간보고 ' + r.t + ' 경매 예상');
  }
  /* 이번 달 목표를 채울 수 있는지(exec-6): 누적 실적 + 다음 회차 예상으로 월말 예상 달성률 */
  function goalAble(q) {
    var me9 = core30(q) && !/공매|팀|기준|언제|\d+\s*일|작년|재작년|지난/.test(q);   // 2026-12-30
    if (!me9 && !/목표|달성/.test(q) || !me9 && !/채울|채우|채워|채운|달성\s*(?:할\s*수|가능|될까|되나|돼|되겠|하겠|할까|할\s*것)|가능|될까|맞출|맞추|넘길|넘을/.test(q) || /주\s*목표|회차\s*목표|이번\s*주|다음\s*(?:경매|회차)|팀별|어느\s*팀|회원|공매|연간|올해|연\s*목표|분기|내년|시뮬|오더|요청|이행/.test(q) || teamsHit(q).length) return null;
    var ra = repAuc(), dy = !!(ra && ra.res && linesOf('일간보고').slice(0, 40).some(function (l) { return new RegExp('^' + ra.mo + '월 누적\\s*\\(').test(l); }) && linesOf('주간보고').slice(0, 6).join(' ').indexOf(md(ra.iso).replace(/\(.*$/, '')) < 0), W = linesOf(dy ? '일간보고' : '주간보고'), i = -1, hm; for (var k = 0; k < 40 && i < 0; k++) { hm = (W[k] || '').match(/^(\d+)월 누적\s*\(/); if (hm) i = k; } if (i < 0) return null; var mo = +hm[1], ms = monthsIn(q); if (ms.length && ms[0] !== mo) return null; if (!ms.length && kst().mo !== mo) return null;
    var gv = function (re) { for (var j = i + 1; j < i + 8; j++) { var m = (W[j] || '').match(re); if (m) return [fNum(m[1]), fNum(m[2])]; } return null; }, n = gv(/^출품대수\s*([\d,]+) \/ ([\d,]+)대/), w = gv(/^낙찰대수\s*([\d,]+) \/ ([\d,]+)대/), g = gv(/^매출이익.*?([\d.]+) \/ ([\d.]+)억원/), o = gv(/^영업이익[^\d]*([\d.]+) \/ ([\d.]+)억원/); if (!w || !g) return null;
    var r = repAuc(), D = linesOf('일간보고'), pick = function (re) { for (var j = 3; j < 12; j++) { var m = (D[j] || '').match(re); if (m) return m; } return null; }, ok = r && !r.res && +r.iso.slice(5, 7) === mo && r.iso > lastDate(), en = ok && pick(/^출품대수[^\d(]*(?:\([^)]*\))?\s*([\d,]+) \/ [\d,]+대/), ew = ok && pick(/^예상 낙찰대수 · 범위 ([\d,]+)~([\d,]+)대\s*([\d,]+) \//), eg = ok && pick(/^매출이익 예상[^·]*· 범위 ([\d.]+)~([\d.]+)억원\s*([\d.]+) \//), left = 0;
    var d = lastDate(); for (d = dAdd(d, 7); +d.slice(5, 7) === mo; d = dAdd(d, 7)) left++;
    var f2 = function (v) { return v.toFixed(2); }, need = function (a, u) { var z = Math.round((a[1] - a[0]) * 100) / 100; return z > 0 ? (u === '대' ? n0(z) : f2(z)) + u + ' 남음' : '목표 달성'; }, C = [], S = src((dy ? '일간보고 ' : '주간보고 ') + mo + '월 누적' + (ew ? ' · 일간보고 ' + r.t + ' 경매 예상' : ''));
    if (!ew || !eg) { C = [['매출이익', p1(g[0] / g[1] * 100), need(g, '억원'), '누적 ' + f2(g[0]) + ' / 월 목표 ' + f2(g[1]) + '억원', g[0] >= g[1] ? 'up' : 'dn'], ['낙찰대수', p1(w[0] / w[1] * 100), need(w, '대'), '누적 ' + n0(w[0]) + ' / 월 목표 ' + n0(w[1]) + '대', w[0] >= w[1] ? 'up' : 'dn']]; return kp(mo + '월 목표 달성 현황 · ' + (left ? '남은 회차 ' + left + '회' : '남은 회차 없음'), C, left ? '다음 회차 예상은 아직 게시 자료에 없어 지금까지의 누적만 비교' : mo + '월 경매가 모두 끝난 값' + (dy ? '(' + ra.t + ' 당일 집계, 그 회차 매출이익은 예상)' : '')) + S; }
    var G = g[0] + +eg[3], WN = w[0] + fNum(ew[3]), NN = n && en ? n[0] + fNum(en[1]) : 0, ga = Math.round((g[1] - G) * 100) / 100, more = left > 1 ? ' · 남은 회차 ' + left + '회 중 다음 회차 예상만 더한 값' : '';
    C = [['매출이익 월말 예상', f2(G) + '억원', '예상 달성률 ' + p1(G / g[1] * 100), '월 목표 ' + f2(g[1]) + '억원 · 누적 ' + f2(g[0]) + ' + 예상 ' + eg[3] + '억원', G >= g[1] ? 'up' : 'dn'], ['낙찰 월말 예상', n0(WN) + '대', '예상 달성률 ' + p1(WN / w[1] * 100), '월 목표 ' + n0(w[1]) + '대 · 누적 ' + n0(w[0]) + ' + 예상 ' + ew[3] + '대', WN >= w[1] ? 'up' : 'dn']];
    if (NN) C.push(['출품 월말 예상', n0(NN) + '대', '예상 달성률 ' + p1(NN / n[1] * 100), '월 목표 ' + n0(n[1]) + '대 · 누적 ' + n0(n[0]) + ' + 등록 ' + en[1] + '대', NN >= n[1] ? 'up' : 'dn']);
    if (o) C.push(['영업이익(누적)', f2(o[0]) + '억원', '달성률 ' + p1(o[0] / o[1] * 100), '월 목표 ' + f2(o[1]) + '억원 · 다음 회차 예상은 게시되지 않음', o[0] >= o[1] ? 'up' : 'dn']);
    return '<p><b>' + mo + '월 매출이익은 ' + r.t + ' 경매 예상을 더하면 월 목표의 ' + p1(G / g[1] * 100) + (ga > 0 ? '로, ' + f2(ga) + '억원 모자랄 것으로 보입니다.' : '로, 목표를 넘을 것으로 보입니다.') + '</b></p>' + kp(mo + '월 목표 · 월말 예상', C, '지금까지 남은 값: 매출이익 ' + need(g, '억원').replace(' 남음', '') + ' · 낙찰 ' + need(w, '대').replace(' 남음', '') + ' · ' + r.t + ' 예상 범위 낙찰 ' + ew[1] + '~' + ew[2] + '대 · 매출이익 ' + eg[1] + '~' + eg[2] + '억원' + more) + S;
  }
  /* 전사 매출이익과 팀 합계의 차이(exec-8) */
  function gapWhy(q) {
    if (!/전사|재무|전체/.test(q) || !/팀\s*(?:별)?\s*(?:매출\s*이익\s*)?(?:합계|합|총합)|팀들?\s*(?:다\s*)?더(?:한|하면)/.test(q) || !/차이|달라|다른|다르|틀려|왜|이유|안\s*맞|안맞/.test(q)) return null;
    var W = board('주간보고'), wt = W && W.rows.filter(function (r) { return /^합계/.test(r.nm); })[0], wf = W && boardFin(W), M = monTeam(), mt = (docOf('일간보고') || { text: '' }).text.match(/전사 매출이익재무 (?:추정|확정)[^\n]*? · 팀 합계 ([\d.]+)억원 − 에누리[^\d]*([\d.]+)억원/), C = [];
    if (wt && wt.p && wf) C.push([W.t.replace(/^.*경매 /, '') + ' 경매 주', (wt.p[0] - parseFloat(wf[1])).toFixed(2) + '억원 차이', '', '팀 합계 ' + wt.p[0].toFixed(2) + ' · 전사 ' + parseFloat(wf[1]).toFixed(2) + '억원', 'nt']);
    var wk0 = 0; if (M) (KB.tables['팀별 매출이익'] || { rows: [] }).rows.forEach(function (r) { if (r[0] === '회차' && +String(r[1]).slice(5, 7) === M.mo && String(r[1]).slice(0, 4) === lastDate().slice(0, 4)) wk0 += r[3]; });
    if (mt && M && M.co && (!wk0 || Math.abs(wk0 - parseFloat(mt[1])) <= 0.5)) C.push([M.mo + '월 누적', mt[2] + '억원 차이', '', '팀 합계 ' + mt[1] + ' · 전사 ' + M.co.g[0].toFixed(2) + '억원', 'nt']);
    if (!C.length) return null;
    return '<p><b>전사 매출이익은 팀 합계에서 매출에누리(출품처 인센티브)와 성능점검 원가 등을 뺀 값입니다.</b> 팀 매출이익은 팀 KPI 기준이라 이 비용을 빼지 않고, 전사 매출이익은 재무회계팀 확정 값입니다.</p>' + kp('팀 합계와 전사 매출이익 차이', C) + src('주간보고 · 일간보고 월 누적 팀별 성적표');
  }
  /* 차량 상태 확인의 기한 · 진행 · 방법(field-15) */
  function ansCheck(q) {
    if (/유찰|재고|대상|몇\s*대/.test(q) || teamsHit(q).length || FUEL.some(function (f) { return f[0].test(q); })) q = q.replace(/어떻게\s*(?:돼|됐|되)\S*/g, ' ');
    if (!/상태\s*확인/.test(q) || !/언제|기한|마감|며칠|까지|어디까지|얼마나\s*(?:했|됐|진행)|진행|끝났|다\s*했|어떻게|방법|하는\s*법|누가|담당|어디서|어디에서/.test(q) || /몇\s*대\s*(?:야|있|인)|기준\s*(?:이|은)?\s*(?:뭐|무엇)|왜/.test(q)) return null;
    var g = (docOf('매칭테이블 요약') || { text: '' }).text.replace(/\s+/g, ' '), f = (docOf('매칭테이블 첫 화면') || { text: '' }).text.replace(/\s+/g, ' '), due = g.match(/(\d+\/\d+\([가-힣]\)) ((?:낮 )?\d+시|\d+:\d+) 요청 회신 마감/), n = f.match(/경매운영팀 ([\d,]+)대 차량 상태 확인 (?:기준 정한 뒤 배정 )?출품취소 · 반출 ([\d,]+)대 · 남은 ([\d,]+)대/), od = g.match(/(\d+\/\d+) 오더/); if (!due && !n && !/차량 상태 확인 기준 정한 뒤 배정/.test(f)) return null; if (/차량 상태 확인 기준 정한 뒤 배정/.test(f)) { var hn = f.match(/([\d,]+)대 차량 상태 확인/); return kp('차량 상태 확인' + (od ? ' · ' + od[1] + ' 오더' : '') + ' · 아직 배정하지 않음', (hn ? [['판정 대수', hn[1] + '대', '', '희망가가 기준 낙찰가보다 15% 넘게 낮은데 유찰된 차량', 'nt']] : []).concat([['담당', '경매운영팀', '', '확인 기준이 정해지면 배정', 'nt']])) + src('MATCH-UP 프로젝트 팀 관제'); }
    var how = /어떻게|방법|하는\s*법|어디서|어디에서/.test(q), st = /어디까지|얼마나|진행|끝났|다\s*했/.test(q), C = []; if (due) C.push(['기한', due[1] + ' ' + due[2], '', '이번 오더 요청 회신 마감', 'nt']); if (n) C.push(['확인할 차량', n[3] + '대', '', '판정 ' + n[1] + '대에서 출품취소 · 반출 ' + n[2] + '대 제외', 'nt']); C.push(['담당', '경매운영팀', '', '', 'nt']);
    var s1 = 'MATCH-UP 프로젝트의 유찰 매칭 현황에서 차량 상태 확인을 고른 뒤, 차마다 이상 없음 · 상태 문제 · 가격 문제 중 하나를 누릅니다.', s2 = '지금까지 확인한 대수는 실시간 기록이라 카봇 자료에 없습니다. 유찰 매칭 현황의 차량 상태 확인 목록 위쪽과 팀 관제에서 볼 수 있습니다.';
    return kp('차량 상태 확인' + (od ? ' · ' + od[1] + ' 오더' : ''), C) + '<p>' + (st ? s2 + ' ' + s1 : how ? s1 + ' ' + s2 : s1) + '</p>' + src('MATCH-UP 프로젝트 운영 기준 · 팀 관제');
  }
  /* 이번 오더에 맡은 일이 없는 팀(field-17) */
  function ansNoTodo(q) {
    if (!/할\s*일|뭐\s*(?:해야|하면|부터)|무엇을\s*해|해야\s*(?:할|하는)\s*(?:일|거)/.test(q) || teamsHit(q).length) return null;
    var m = q.match(/경매\s*지원|소매\s*판매|수출\s*사업|차세대\s*개발|경영\s*지원|재무\s*회계|전략\s*기획|공매\s*사업/); if (!m) return null; var nm = m[0].replace(/\s+/g, '') + (/공매/.test(m[0]) ? 'TF' : '팀'), f = (docOf('매칭테이블 첫 화면') || { text: '' }).text, o = f.match(/팀별 할 일 · (\d+\/\d+) 오더/); if (!o) return null;
    return '<p><b>' + o[1] + ' 오더에 ' + nm + '이 맡은 일은 없습니다.</b></p><p>이번 오더에 할 일이 있는 팀은 출품영업 · FC · 법인영업 · 플랫폼매입 · 코오롱인증중고차(시너지) · 회원운영팀 · 경매운영팀입니다. 다른 팀이 보낸 요청이 있는지는 MATCH-UP 프로젝트 요청 리스트에서 확인합니다.</p>' + src('MATCH-UP 프로젝트 팀 관제');
  }
  /* 2026-12-28 시장 · 다른 경매장의 'N월 a~b주' · 'N월 a주': 누적이나 1~3주 값으로 답하던 것 → 협회 주간 속보의 그 주들만 더함 */
  function mkSpan(q) {
    var m = q.match(/(1[0-2]|[1-9])\s*월\s*(?:제\s*)?([1-5])\s*(?:주\s*차?)?\s*(?:(?:~|-|–|∼|부터|에서)\s*(?:(?:1[0-2]|[1-9])\s*월\s*)?([1-5])\s*)?주/); if (!m || /20\d\d\s*년|작년|전년|재작년|공매|매출|이익|예상|목표|회원|차종|업체|경매장\s*별|순위|[1-9]\s*위|제일|가장/.test(q)) return null;
    var H = qx_market_house(q), mk0 = !H.length && /시장|협회/.test(q); if (mk0) H = ['시장']; if (H.length !== 1 || H[0] === '코오롱오토옥션' || !/낙찰|출품|점유|실적/.test(q)) return null;
    var a = +m[2], b = +(m[3] || m[2]), D = mkData(), W = D.wkh || [], O = D.wk && D.wk['출품대수'], N = D.wk && D.wk['낙찰대수']; if (b < a || !O || !N) return null;
    var L = W.map(function (h, i) { var z = h.match(/(\d+)\/(\d+)/); return z ? [+z[1], +z[2], i + 1, h] : null; }).filter(function (z) { return z && z[0] === +m[1]; }).sort(function (x, y) { return x[1] - y[1]; }), all = L.length && L[0][1] <= 7, S = all ? L.slice(a - 1, b) : [], row = function (R, h) { return R.filter(function (r) { return r[0].indexOf(h) === 0; })[0]; };
    if (a === 1 && b > 1 && all && b === L.length) return null;   // 1주부터 최근 주까지는 협회 누적 속보 값으로 답함
    var t = m[1] + '월 ' + a + (b > a ? '~' + b : '') + '주', nm = mk0 ? '국내 경매장 시장 합계' : H[0], sc = src('국내 경매장 시장 주간 속보(한국자동차경매협회)');
    if (S.length !== b - a + 1) return W.length ? '<p><b>국내 경매장 주간 속보에 ' + t + ' 값은 없습니다.</b></p><p>' + W[W.length - 1] + '부터 ' + W[0] + '까지 ' + W.length + '주만 게시돼 있습니다.</p>' + sc : null;
    var ro = row(O, H[0]), rn = row(N, H[0]), to = row(O, '시장'), sum = function (r) { return S.reduce(function (s, z) { return s + qx_market_num(r[z[2]]); }, 0); }; if (!ro || !rn || !to) return null; var o = sum(ro), n = sum(rn), tt = sum(to); if (!o || !n) return null;
    var C = [['낙찰률', p1(n / o * 100)], ['출품', n0(o) + '대'], ['낙찰', n0(n) + '대']]; if (!mk0) C.push(['출품 점유율', p1(o / tt * 100)]); if (/점유/.test(q) && !mk0) C.unshift(C.pop()); else if (/출품/.test(q) && !/낙찰/.test(q)) C.splice(0, 2, C[1], C[0]);
    return kp(nm + ' · ' + t, C.map(function (c) { return [c[0], c[1], '', '', 'nt']; }), S.map(function (z) { return z[3]; }).join(' · ') + (S.length > 1 ? '를 더한 값' : '')) + sc;
  }
  /* 2026-12-28 회원사당 낙찰대수: 회차 값(주간보고 전사 지표) · 달 값(월간보고)을 묻는데 수출 회원사의 연 누적 47대를 답하던 것 */
  function perMem(q) {
    var gd = function (n) { var d = KB.docs.filter(function (z) { return z.name === n; })[0]; return d ? d.text.replace(/\s+/g, ' ') : ''; }, rx = /낙찰 회원사 \(개소\) · ([\d,]+) · ([\d,]+)/, rp = /회원사당 낙찰대수 \(대\) · ([\d.]+) · ([\d.]+)/, R = rounds(), A = R[R.length - 1], P = R[R.length - 2], M = monthsIn(q), day = q.match(/(1[0-2]|[1-9])\s*(?:\/|월)\s*(3[01]|[12]\d|[1-9])(?!\s*주)/), wk = q.match(/(1[0-2]|[1-9])\s*월\s*(?:제\s*)?([1-5])\s*주/);
    var nx = '', no = function () { return tk('<b>회원사당 낙찰대수는 최근 두 회차와 최근 두 달 값만 게시되어 있습니다.</b> "12/23 회원사당 낙찰대수" · "11월 회원사당 낙찰대수"처럼 물어봐 주세요.'.replace('12/23', A ? (+A[0].slice(5, 7)) + '/' + (+A[0].slice(8, 10)) : '최근 회차')); };
    if (!A || !P) return null; var W = gd('주간보고'), w = W.match(rp), c = W.match(rx), fit = function (r) { return Math.abs(r[4] / +c[1].replace(/,/g, '') - +w[1]) <= .02; }; if (!w || !c) return null; if (!fit(A)) { if (!fit(P)) return null; nx = md(A[0]) + ' 값은 주간보고 게시 뒤 · '; A = P; P = R[R.length - 3]; if (!P) return null; }
    var ix = 0; if (day) { var s = [A, P].map(function (r) { return (+r[0].slice(5, 7)) + '/' + (+r[0].slice(8, 10)); }).indexOf(+day[1] + '/' + +day[2]); if (s < 0) return no(); ix = s; }
    else if (wk) { var L = R.filter(function (r) { return r[1] === A[1] && r[2] === +wk[1]; }), z = L[+wk[2] - 1]; if (!z) return no(); ix = z[0] === A[0] ? 0 : z[0] === P[0] ? 1 : -1; if (ix < 0) return no(); }
    else if (/지난\s*주|저번\s*주|직전\s*(?:주|회차)\s*(?:은|는)?/.test(q) && pendAuc().length === 0 && /직전\s*(?:주|회차)/.test(q)) ix = 1;
    else if (M.length) { var T = gd('월간보고'), mm = T.match(rp), mc = T.match(/회차당 낙찰 회원사 \(개소\) · ([\d,]+) · ([\d,]+)/), mt = T.match(/20\d\d년 (1[0-2]|[1-9])월/); if (!mm || !mt || M.length > 1) return null; if (M[0] === A[2] && M[0] !== +mt[1]) nx = M[0] + '월은 마감 전이라 최근 회차 값 · '; else if (M[0] !== +mt[1] && M[0] !== (+mt[1] + 10) % 12 + 1) return no(); if (!nx) { var i9 = M[0] === +mt[1] ? 1 : 2; return kp(M[0] + '월 회원사당 낙찰 ' + mm[i9] + '대', [['회원사당 낙찰대수', mm[i9] + '대', '', i9 === 1 ? '직전 달 ' + mm[2] + '대' : '다음 달 ' + mm[1] + '대', 'nt']].concat(mc ? [['회차당 낙찰 회원사', mc[i9] + '개소']] : []), '낙찰대수 ÷ 낙찰 회원사') + src('월간보고 전사 지표'); } }
    var r = [A, P][ix]; return kp(md(r[0]) + ' 회원사당 낙찰 ' + w[ix + 1] + '대', [['회원사당 낙찰대수', w[ix + 1] + '대', '', ix ? '다음 회차 ' + w[1] + '대' : '직전 회차 ' + w[2] + '대', 'nt'], ['낙찰 회원사', c[ix + 1] + '개소', '', ix ? '다음 회차 ' + c[1] + '개소' : '직전 회차 ' + c[2] + '개소', 'nt']], nx + '낙찰대수 ÷ 낙찰 회원사') + src('주간보고 전사 지표');
  }
  /* 'N월 a~b주'(field-17): 달 전체로 답하던 것 → 그 주들의 회차 합 */
  function weekSpan(q) {
    var m = q.match(/(?:(20\d\d)\s*년\s*|(작년)\s*)?(1[0-2]|[1-9])\s*월\s*(?:제\s*)?([1-5])\s*(?:주\s*차?|주째)?\s*(?:~|-|–|∼|부터|에서)\s*(?:(1[0-2]|[1-9])\s*월\s*)?([1-5])\s*주/); if (!m || (m[5] && m[5] !== m[3]) || +m[4] >= +m[6] || /공매|시장|경매장|협회|타\s*경매|회원|매출|이익|후상담|수출|내수|재출품|신규|재고|예상|목표|달성|글로비스|오토벨|롯데|케이카|k\s*-?\s*car|kg\s*모빌|케이지|렌터카|렌트카|카옥션|오토플러스|오토핸즈|엠파크|헤이딜러|대구/i.test(q)) return null; try { if (carHit(q) || qx_market_venKey(q)) return null; } catch (e) {}
    var LY = +lastDate().slice(0, 4), y = m[1] ? +m[1] : m[2] ? LY - 1 : LY, R = rounds().filter(function (r) { return r[1] === y && r[2] === +m[3]; }), S = R.slice(+m[4] - 1, +m[6]); if (S.length < 2) return null;
    var T = teamsHit(q); if (T.length > 1) return null; var lb = (y !== LY ? y + '년 ' : '') + m[3] + '월 ' + m[4] + '~' + m[6] + '주차', V = S.map(function (r) { if (!T.length) return [r[0], r[3], r[4]]; var a = [r[0], 0, 0]; teams().forEach(function (t) { if (t[0] === r[0] && T[0][2].indexOf(t[2]) >= 0) { a[1] += t[3]; a[2] += t[4]; } }); return a; }), n = 0, w = 0; V.forEach(function (v) { n += v[1]; w += v[2]; }); if (!n) return null;
    return kp((T.length ? '' : '코오롱오토옥션 ') + lb + (T.length ? ' · ' + T[0][0] : '') + ' · ' + V.length + '개 회차 합계', [['출품', n0(n) + '대', '', '회차당 ' + n0(Math.round(n / V.length)) + '대', 'nt'], ['낙찰', n0(w) + '대', '', '회차당 ' + n0(Math.round(w / V.length)) + '대', 'nt'], ['낙찰률', p1(w / n * 100), '', '', 'nt']], S.length < +m[6] - +m[4] + 1 ? '경매가 끝난 회차까지만 더한 값' : '') + table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], V.map(function (v) { return [md(v[0]), v[1], v[2], Math.round(v[2] / v[1] * 1000) / 10]; }), [0, 0, 0, 'p']) + src(T.length ? '일보 누적 실적(경매 다음 날 집계 기준)' : '출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  /* 앞으로 시행될 수출 규제 · 일정(member-33): 지난 항목부터 나오던 것 → 오늘 뒤 날짜만 이른 순으로 */
  function regNext(q) {
    var RK = kst(), yq = String(q).match(/(20\d\d)\s*년/), mq = monthsIn(String(q)), rm = 0, ry = yq ? +yq[1] : /내년/.test(q) ? RK.y + 1 : /올해|금년/.test(q) ? RK.y : 0;   // 물은 해 · 달(2026-12-27: '2027년 1월 규제' · '이번 달 시행되는 규제'에 자료가 없다고 하던 것)
    if (/이번\s*달|이달/.test(q)) { rm = RK.mo; ry = RK.y; } else if (/다음\s*달|내달/.test(q)) { rm = RK.mo % 12 + 1; ry = RK.y + (RK.mo === 12 ? 1 : 0); } else if (mq.length === 1 && !/\d{1,2}\s*월\s*\d{1,2}\s*일/.test(q)) { rm = mq[0]; if (!ry) ry = rm < RK.mo ? RK.y + 1 : RK.y; } if (ry && ry < RK.y) return null;
    var pr = !!(ry && (/시행|바뀌|변경|달라|다음\s*달|내달/.test(q) || (yq && ry > +lastDate().slice(0, 4))));
    if (!/규제|규정|재활용\s*수수료|수입\s*(?:제한|금지|조건)/.test(q) || !(pr || /다음|앞으로|향후|다가오|예정|곧\s|새로\s*시행|시행될|시행\s*예정|내년/.test(q)) || /낙찰|출품|뉴스|기사/.test(q) || (/재활용|관세|세금|세율|연식|핸들|인증|폐차|소비세|얼마나|몇\s*(?:퍼|%|프로)/.test(q) && !/일정/.test(q))) return null;
    var T = qx_market_T('수출 규제 항목'), V = qx_market_T('수출 관련 일정'); if (!T) return null; var t = dToday(), C = qx_market_ctry(q), ny = ry && (pr || /내년/.test(q)) ? String(ry) : '', nw = ny ? ny + (rm ? '-' + ('0' + rm).slice(-2) : '') : '', nl = ny ? ny + '년' + (rm ? ' ' + rm + '월' : '') : '', z = function (s) { return String(s).replace(/\s/g, ''); }, F = [], U = [];
    T.rows.forEach(function (r) { if (C.length && C.indexOf(r[0]) < 0) return; var d = (String(r[3]).match(/^(20\d\d-\d\d-\d\d)/) || [])[1]; if (d && (d > t || (nw && d.indexOf(nw) === 0)) && /^20\d\d-\d\d-\d\d$/.test(String(r[3]).trim())) F.push({ d: d, w: d, c: r[0], n: r[1], x: r[2] }); else if (/미정/.test(r[3])) U.push(r); });
    if (V) V.rows.forEach(function (r) { if (/^규제 · 제도 시행/.test(r[1])) return; var m = String(r[0]).match(/^(\d\d)\.(\d\d)\.(\d\d)(?:\s*~\s*(?:(\d\d)\.)?(\d\d)\.(\d\d))?/); if (!m) return; var s = '20' + m[1] + '-' + m[2] + '-' + m[3], e = m[6] ? (m[4] ? '20' + m[4] : m[5] < m[2] ? '20' + (+m[1] + 1) : '20' + m[1]) + '-' + m[5] + '-' + m[6] : s; if (e < t) return; if (C.length && !C.some(function (c) { return (r[1] + r[2]).indexOf(c) >= 0; })) return; if (F.some(function (f) { return z(r[1]).indexOf(z(f.n).slice(0, 12)) >= 0; })) return; F.push({ d: s, w: r[0], c: '', n: r[1], x: r[2] }); });
    if (ny) F = F.filter(function (f) { return f.d.indexOf(nw) === 0; }); F.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var dt = function (w) { return String(w).replace(/^(20\d\d)-(\d\d)-(\d\d)$/, '$1.$2.$3').replace(/^(\d\d)\.(\d\d)\.(\d\d)/, '20$1.$2.$3'); }, Rg = F.filter(function (f) { return f.c; }), Hd = F.filter(function (f) { return !f.c; }), nm = C.length ? C.join(' · ') + ' ' : '';
    var li = function (f) { return '<li><b>' + esc(dt(f.w)) + ' · ' + esc(!f.c || C.length || f.n.indexOf(f.c) >= 0 ? f.n : f.c + ' · ' + f.n) + '</b><br>' + esc(f.x) + '</li>'; };
    if (!F.length && !U.length && !C.length) return null;
    return '<p><b>' + (Rg.length ? esc(nm) + (ny ? nl : '앞으로') + ' 시행' + (ny && Rg[0].d <= t ? ' 규제 ' : '될 규제 ') + Rg.length + '건' + (Rg.length > 1 ? '</b> · 시행일이 이른 순' : '</b>') : (C.length ? esc(C.join(' · ')) + ((C[C.length - 1].charCodeAt(C[C.length - 1].length - 1) - 0xAC00) % 28 > 0 ? '은 ' : '는 ') : '') + (ny ? nl + '에 ' : '오늘 뒤로 ') + '시행일이 정해진 규제가 게시 자료에 없습니다.</b>') + '</p>' + (Rg.length ? '<ul class="cbl">' + Rg.slice(0, 6).map(li).join('') + '</ul>' : '') +
      (Hd.length ? '<p class="cbm">연휴 · 그 밖의 일정 ' + Hd.length + '건</p><ul class="cbl">' + Hd.slice(0, 6).map(li).join('') + '</ul>' : '') + (U.length ? '<p class="cbm">시행일이 정해지지 않은 항목 ' + U.length + '건: ' + U.slice(0, 5).map(function (r) { return (C.length ? '' : r[0] + ' ') + r[1]; }).map(esc).join(' · ') + (U.length > 5 ? ' 등' : '') + '</p>' : '') + src('수출시장 환경모니터 국가별 규제 현황 · 다가오는 일정');
  }
  /* 'N월 수출 비중': 최근 두 달 밖의 달은 화면 글자 조각이 나오던 것 → 그 달 수출 낙찰과 전사 비중 */
  function monExp(q) {
    var x = String(q), ms = monthsIn(x); if (!/(?:수출|내수)\s*(?:회원사\s*)?(?:낙찰\s*)?(?:비중|비율)/.test(x) || ms.length !== 1 || /국가|나라|권역|팀|차종|환경|재고|공매|회차별|\d\s*\/\s*\d|주\s*차/.test(x) || countriesHit(x).length || teamsHit(x).length) return null;
    var LM = +lastDate().slice(5, 7); var ed = docOf('회원사 분석'); if (ms[0] === LM && ed && new RegExp('(?:^|\\n)' + LM + '월 회차당 평균\\n').test(ed.text)) return null;   // 이번 달은 직전 달과 견준 답으로
    var h = answerB(x.replace(/(?:비중|비율)\S*/, '낙찰')); if (typeof h !== 'string' || !/수출 회원사 낙찰/.test(h)) return null;
    var MT = monFinT(), md0 = docOf('월간보고'), me = MT && MT.m === ms[0] && !/20\d\d|작년/.test(x) && md0 && md0.text.match(/낙찰 중 수출 비중\s*\(%\)\s*·\s*([\d.]+)/); if (!me) return h;
    var mv = /내수/.test(x) ? (100 - +me[1]).toFixed(1) : me[1]; return h.indexOf(mv + '%') >= 0 ? h : h + '<p class="cbm">월간보고 ' + ms[0] + '월 마감 화면의 ' + (/내수/.test(x) ? '내수' : '수출') + ' 비중은 ' + mv + '%입니다(마감 뒤 낙찰취소를 반영하기 전 값).</p>';
  }
  /* 'N월 매출이익': 월 매출이익은 월간보고가 있는 달과 이번 달 누적만 게시됨. '1월 매출이익'에 11월 월보 값이 나오던 것 → 없는 달이면 없다고 먼저 알림 */
  function monNoFin(q) {
    var x = String(q), ms = monthsIn(x); if (!/매출\s*이익|영업\s*이익|매출액/.test(x) || ms.length !== 1 || /목표|예상|대당|1\s*대|업체|공매|후상담|출품\s*구조|소매|수수료|비교|대비|보다|주\s*차|회차|\d\s*\/\s*\d|누적|분기|반기|kai|환율|구분|경로|대행|유도|자사|협력점|거래처|헤이딜러|플랫폼(?!\s*매입)/i.test(x)) return null;
    var L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7), yq = x.match(/(20\d\d)\s*년/), y = yq ? +yq[1] : /작년|지난\s*해|전년/.test(x) ? kst().y - 1 : ms[0] > LM ? LY - 1 : LY, key = y + '-' + ('0' + ms[0]).slice(-2), A = {};
    (KB.tables['팀별 매출이익'] || { rows: [] }).rows.forEach(function (r) { if (r[0] === '월') A[String(r[1]).slice(0, 7)] = 1; }); var MT = monFinT(); if (MT) { A[MT.y + '-' + ('0' + MT.m).slice(-2)] = 1; A[MT.py + '-' + ('0' + MT.p).slice(-2)] = 1; } A[L.slice(0, 7)] = 1;
    if (A[key]) return null; var K = Object.keys(A).sort(), nm = function (s) { return (s.slice(0, 4) !== L.slice(0, 4) ? s.slice(0, 4) + '년 ' : '') + (+s.slice(5, 7)) + '월'; };
    return '<p><b>' + (y !== LY || yq ? y + '년 ' : '') + ms[0] + '월 ' + (/영업\s*이익/.test(x) ? '영업이익은' : /매출액/.test(x) ? '매출액은' : '매출이익은') + ' 게시 자료에 없습니다.</b></p><p>월 매출이익 · 영업이익은 월간보고가 게시된 달과 이번 달 누적(주간보고)만 있습니다. 지금 답할 수 있는 달은 ' + K.map(nm).join(' · ') + '입니다.</p>' + src('월간보고 · 주간보고');
  }
  function supTeam30(q) {   // 2026-12-30: '출품영업이 가져온 공급 부족 차종' · '공매 1008번 얼마에 낙찰' · '활성 전환 몇 개소'(오더 성과 · 공매 회원 연락 화면과 같은 값)
    var x = String(q), T, t, R, g, y, m;
    if (/활성\s*(?:회원(?:사)?\s*)?(?:으로\s*)?(?:전환|바뀐|바꾼|된|화\s*(?:된|됐|했|한|몇|실적|결과))/.test(x) && /몇|개소|얼마|실적|결과|현황|비율|[률율]|알려|됐|했/.test(x) && !/방법|어떻게|기준|뜻|왜|명단|목록|월보|주보|주간/.test(x) && KB.tables['매칭테이블 회원운영 이행률']) return answerB('회원운영팀 이행률' + ((m = x.match(/\d{1,2}\s*\/\s*\d{1,2}/)) ? ' ' + m[0] : ''));
    if (/공매/.test(x) && /얼마|낙찰\s*가|가격|금액/.test(x) && !/희망가|시작가|중앙값|평균|총|합계|수수료|이익|시세|비교|차이|대비|추이|월|경매\s*(?:낙찰가|가격)/.test(x.replace(/공매/g, '')) && (T = KB.tables['매칭테이블 공매 낙찰가'])) {
      var no = (x.match(/(\d{3,4})\s*번/) || [])[1], rd = (x.match(/(\d{1,3})\s*회차/) || [])[1]; if (rd && T.rows.length && rd !== T.rows[0][0]) return null;
      R = T.rows.filter(function (r) { return no ? r[1] === no : true; }); var md0 = R.filter(function (r) { return x.replace(/\s/g, '').indexOf(r[2].replace(/\s*\d{4}년식/, '').replace(/\s/g, '')) >= 0; }); if (md0.length) R = md0; else if (!no && !rd && !/이번|최근|지난|마지막|끝난/.test(x) && x.replace(/공매|낙찰\s*가격?|가격|금액|얼마\S*|차량?|낙찰\S*|알려\s*줘|에|이|가|은|는|의|[\s?]/g, '').length > 1) return null;
      if (!R.length) return null; ST.ctx = { q: x }; return '<p><b>' + (R.length === 1 ? R[0][0] + '회차 공매 ' + R[0][1] + '번 ' + esc(R[0][2]) + '의 공매 낙찰가는 ' + n0(R[0][4]) + '만원입니다.' : R[0][0] + '회차 공매에서 낙찰된 차량 ' + R.length + '대의 공매 낙찰가입니다.') + '</b></p>' + table(['출품번호', '차종 · 연식', '트림', '공매 낙찰가(만원)'], R.map(function (r) { return [r[1] + '번', r[2], r[3], r[4]]; }), null) + src(T.desc); }
    if (!(T = KB.tables['매칭테이블 팀별 공급 부족 차종']) || !/차종|차량|차를|뭐|무엇|무슨|어떤/.test(x) || !/공급\s*부족|주\s*연속|(?:초회|신규).*(?:30\s*종)|30\s*종/.test(x) || !/출품|가져|확보|들어온|이행|했/.test(x) || /해야|할\s*일|앞으로|다음|요청|배정|목표|늘려|방법|어떻게/.test(x) || /몇\s*대|대수|얼마나/.test(x) && !/차종|뭐|무엇|무슨|어떤|주\s*연속/.test(x) /* 대수만 묻는 질문은 대수 답으로 */ || (t = teamsHit(x)).length !== 1) return null;
    if ((m = x.match(/(\d{1,2})\s*\/\s*(\d{1,2})/)) && (+m[1]) + '/' + (+m[2]) !== T.rows[0][0].replace(/^0?(\d+)\/0?(\d+)$/, '$1/$2')) return null;
    R = T.rows.filter(function (r) { return r[1] === t[0][0]; }); if (!R.length) return null; g = (m = x.match(/([2-8])(?:\s*~\s*[37])?\s*주/)) ? +m[1] >= 8 ? '8주 연속' : +m[1] >= 6 ? '6~7주 연속' : +m[1] >= 4 ? '4~5주 연속' : '2~3주 연속' : ''; if (g) R = R.filter(function (r) { return r[2] === g; });
    y = R.filter(function (r) { return r[4] > 0; }).sort(function (a, b) { return (b[4] - b[6]) - (a[4] - a[6]) || b[5] - a[5] || b[4] - a[4]; }); var up = y.filter(function (r) { return r[4] > r[6]; }).length; var z = R.filter(function (r) { return !r[4]; }), no1 = /안\s*(?:가져|출품)|못\s*(?:가져|출품)|없는|않은|빠진/.test(x); ST.ctx = { q: x };
    return '<p><b>' + esc(t[0][0]) + ' · ' + T.rows[0][0] + ' 결과 · 공급 부족 ' + (g ? g + ' ' : '') + '차종 ' + R.length + '종 중 8주 평균보다 더 출품한 차종은 ' + up + '종입니다(1대 이상 초회 출품 ' + y.length + '종).</b></p>' + (no1 || !y.length ? '' : table(['구간', '차종 · 연식', '초회 출품(대)', '8주 평균 초회 출품(대)', '낙찰(대)'], y.map(function (r) { return [r[2], r[3], r[4], r[6], r[5]]; }), null) + '<p class="cbm">8주 평균 = 그 팀이 직전 8개 회차에 낸 초회 출품의 회차당 평균</p>') + (z.length ? '<p>초회 출품이 없던 차종 ' + z.length + '종: ' + z.map(function (r) { return esc(r[3]); }).join(', ') + '</p>' : '') + src(T.desc);
  }
  function supRank(q) {   // 2026-12-27: '출품전문점 1위' · '법인 거래처 순위' = 출품 구조 분석의 업체 순위(전 팀 업체 순위나 화면 글자 찾기로 가던 것)
    var x = String(q), kd = /출품\s*전문점/.test(x) ? '출품전문점' : /법인(?:\s*영업)?\s*거래처/.test(x) ? '법인영업' : ''; if (!kd || !/\d\s*위|\d\s*등|순위|순서|순으로|업체\s*별|거래처\s*별|많은|많이|제일|가장|상위|top/i.test(x) || /낙찰|유찰|이익|수수료|비중|비율|대행|자사|유도|매입|차종|추이|회원|적은|적게|낮은|비교|대비/.test(x)) return null;
    var B = KB.tables['출품 구조 업체 · 경로별'], P = B && qx_kai_per(x); if (!P) return null;
    var R = B.rows.filter(function (r) { return r[0] === P.k && r[1] === kd && r[3] > 0 && !/^그 밖|^개인\(|^법인협력점|업체 미기재|거래처 미기재|^기타(?: ·|$)/.test(r[2]); }).sort(function (a, b) { return b[3] - a[3]; }); if (!R.length) return null;
    var H = B.part[kd], use = H.map(function (h, i) { return i; }).filter(function (i) { return R.slice(0, 10).some(function (r) { return r[4][i] > 0; }); }), nm = kd === '법인영업' ? '거래처' : '업체', un = kd === '법인영업' ? '차량' : '출품'; ST.ctx = { q: x };
    return qx_kai_front(P) + '<p><b>' + (kd === '법인영업' ? '법인영업 거래처' : kd) + ' ' + un + ' 1위는 ' + esc(R[0][2]) + ' ' + n0(R[0][3]) + '대입니다(' + esc(P.t) + ').</b></p>' + table([nm, un + '(대)'].concat(use.map(function (i) { return H[i] + '(대)'; })), R.slice(0, 10).map(function (r) { return [r[2], r[3]].concat(use.map(function (i) { return r[4][i]; })); })) + src(qx_kai_src(P));
  }
  function stkVen(q) {   // 2026-12-27: '유찰 많은 업체' · '출품처별 유찰'을 차종 이름으로 읽어 못 찾던 것 → 유찰 재고의 출품처 순위
    var x = String(q).replace(/출품\s*(?:사|업체)(?![가-힣]*업)/g, '출품처'); if (!/유찰/.test(x) || !/(?:업체|출품처)\s*별|(?:많은|많이|많고|제일|가장|상위|순위)[^\d]{0,10}(?:업체|출품처)|(?:업체|출품처)\s*(?:순위|\d\s*위|별|중에|어디)/.test(x) || /공매|회차|낙찰|유찰\s*률|유찰률|\d\s*[\/월]|경매장|후상담|kai|카이|라이브|차종/i.test(x)) return null;
    var T = KB.tables['현재 유찰 재고 차량'], c = function (n) { return T.cols.indexOf(n); }; if (!T || c('출품처') < 0) return null; var ts = teamsHit(x).map(function (t) { return t[0]; }), J = SVD, N = {}, R = T.rows.filter(function (r) { return !ts.length || ts.indexOf(r[c('출품 팀')]) >= 0; });
    R.forEach(function (r) { var v = r[c('출품처')]; if (!v || v === '-' || /미기재/.test(v)) return; var o = N[v] = N[v] || [v, r[c('출품 팀')], 0, 0, 0, 0, 0, 0]; o[2]++; var j = J.indexOf(r[c('판정')]); if (j >= 0) o[3 + j]++; });
    var L = Object.keys(N).map(function (k) { return N[k]; }).sort(function (a, b) { return b[2] - a[2]; }); if (!L.length) return null; ST.ctx = { q: x }; var ld = (KB.tables['유찰 재고 판정별'] || {}).last || '';
    return '<p><b>' + (ts.length ? esc(ts.join(' · ')) + ' ' : '') + '유찰 재고가 가장 많은 출품처는 ' + esc(L[0][0]) + '(' + n0(L[0][2]) + '대)입니다.</b></p>' + table(['출품처', '유찰 재고(대)'].concat(J.map(function (j) { return j + '(대)'; }), ['출품 팀']), L.slice(0, 10).map(function (o) { return [o[0]].concat(o.slice(2), [o[1]]); })) + '<p class="cbm">유찰 재고 ' + n0(R.length) + '대 · 출품처 ' + n0(L.length) + '개소 중 많은 순 10개소' + (ld ? ' · ' + esc(ld) + ' 경매 기준' : '') + '</p>' + src('MATCH-UP 프로젝트 유찰 매칭 현황');
  }
  function firstAuc(q) {   // 2026-12-27: '올해 첫 경매 언제였어'에 다음 경매일을 답하던 것
    var x = String(q), m = x.match(/(올해|금년|작년|지난\s*해|(20\d\d)\s*년)(?:의|에)?\s*(?:맨\s*)?(?:첫|처음)\s*(?:번째\s*)?(?:경매|회차)/); if (!m || !/언제|날짜|며칠|했|였/.test(x) || /출품|낙찰|실적|결과|목표/.test(x)) return null;
    var y = m[2] ? +m[2] : kst().y - (/작년|지난/.test(m[1]) ? 1 : 0), r = rounds().filter(function (z) { return z[0].slice(0, 4) === String(y); })[0]; if (!r) return null; ST.ctx = { q: x };
    return kp(y + '년 첫 경매', [['경매일', md(r[0]), '', '', 'nt'], ['출품', n0(r[3]) + '대'], ['낙찰', n0(r[4]) + '대', '', '낙찰률 ' + p1(r[5]), 'nt']]) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  function allTodo(q) {   // 2026-12-27: '이번 주 할 일' · '팀별 할 일' · '우리 팀 할 일'에 전사 회차 실적이나 화면 글자를 답하던 것 → 이번 오더의 팀별 할 일 모음
    var x = String(q); if (!/할\s*일|뭐\s*(?:해야|부터\s*해)|해야\s*(?:할|하는)\s*(?:일|거|것)|챙길\s*(?:거|것|일)/.test(x) || teamsHit(x).length || /경매\s*(?:지원|운영)|회원\s*(?:운영|부족)|소매|수출\s*사업|차세대|경영\s*지원|재무|전략\s*기획|공매|kai|카이|라이브|주말|퇴근|점심|저녁|아침|집에|휴가|연휴|심심/i.test(x)) return null;
    if (!/팀|이번\s*주|금주|오늘|내일|다음\s*주|월요일|화요일|이번\s*오더|오더|업무|일\s*목록|^\s*(?:지금\s*)?(?:할\s*일|뭐\s*(?:해야|부터))/.test(x)) return null;
    var t = (docOf('매칭테이블 첫 화면') || { text: '' }).text.replace(/\s+/g, ' '), o = t.match(/팀별 할 일 · (\d+\/\d+) 오더/), i = o ? t.indexOf(o[0]) : -1; if (i < 0) return null; var s = t.slice(i, i + 1500), R = [], m;
    ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'].forEach(function (n) { var z = s.match(new RegExp(n.replace(/[()]/g, '\\$&') + ' ([\\d,]+)대(?: 남은 ([\\d,]+)대)?')); if (z) R.push([n, '희망가 조정 요청 ' + z[1] + '대 중 남은 ' + (z[2] || z[1]) + '대']); });
    if (R.length < 4) return null; var s0 = s.match(/경매영업사업부 ([\d,]+)대 희망가 조정 요청(?: 남은 대상 ([\d,]+)대)?/); m = s.match(/([\d,]+)종 공급 부족 차량 확보/);
    if (s0 || m) R.unshift(['영업 다섯 팀', (s0 ? '희망가 조정 요청 ' + s0[1] + '대' + (s0[2] ? ' 중 남은 ' + s0[2] + '대' : '') : '') + (s0 && m ? ' · ' : '') + (m ? '공급 부족 차량 ' + m[1] + '종 확보(공통)' : '')]);
    var a = s.match(/([\d,]+)대 부재자 입찰 회원/), b = s.match(/비활성 회원사 ([\d,]+)개소 연락/), c = s.match(/신규 회원 모집 · 후보 상사 ([\d,]+)개소/), d = s.match(/([\d,]+)대 차량 상태 확인(?: 기준 정한 뒤 배정)?(?: 출품취소 · 반출 [\d,]+대 · 남은 ([\d,]+)대)?/), mm = [];
    if (a) mm.push('부재자 입찰 회원 안내 ' + a[1] + '대'); if (b) mm.push('비활성 회원사 ' + b[1] + '개소 연락'); if (c) mm.push('신규 회원 모집 후보 상사 ' + c[1] + '개소'); if (mm.length) R.push(['회원운영팀', mm.join(' · ')]); if (d) R.push(['경매운영팀', '차량 상태 확인 ' + d[1] + '대' + (d[2] ? ' 중 남은 ' + d[2] + '대' : '')]);
    ST.ctx = { q: x }; return '<p><b>' + o[1] + ' 오더 팀별 할 일</b></p>' + '<ul class="cbl">' + R.map(function (r) { return '<li><b>' + esc(r[0]) + '</b> ' + esc(r[1]) + '</li>'; }).join('') + '</ul>' + '<p class="cbm">팀 이름을 붙여 "FC 할 일"처럼 물으면 그 팀 것만 답합니다.</p>' + src('MATCH-UP 프로젝트 팀 관제');
  }
  function said27(q) {   // 2026-12-27: 팀에서 쓰는 말투로 물었을 때 다른 숫자를 답하던 것
    var x = String(q), z, h;
    if (/(?:어제|전날|전일|하루\s*전)\s*(?:보다|대비|에\s*비해)/.test(x) && /출품|등록/.test(x) && !/공매|환율|유가|후상담/.test(x)) { h = answerB('다음 경매 예상 출품'); return typeof h === 'string' && !/cbtalk/.test(h) ? '<p><b>하루 사이에 늘어난 출품 등록 대수는 게시 자료에 없습니다.</b> 아래는 지금 등록된 대수와 예상입니다.</p>' + h : null; }
    if (/(?:지금|현재|오늘|여태|이번\s*주)\S*\s*(?:까지\s*)?(?:출품\s*)?(?:몇\s*대\s*)?(?:출품\s*)?등록|등록\s*(?:된\s*)?(?:출품\s*)?(?:대수|몇\s*대|현황)/.test(x) && /몇|대수|현황|얼마/.test(x) && !/공매|재고|유찰|회원|업체|팀|출영|법인|플랫폼|fc|kai|라이브|매물|비율|비중|\d\s*[\/월]\s*\d|차량\s*등록|신차|시뮬/i.test(x) && !teamsHit(x).length) return answerB('다음 경매 예상 출품');
    if ((z = x.match(/(수출|내수)\s*(?:에서\s*)?(?:1\s*위|제일\s*많이\s*사\S*|가장\s*많이\s*사\S*|큰손)\s*(?:인\s*)?(?:업체|상사|업자|바이어|고객)/)) && !/kai|라이브|유찰|공매/i.test(x)) return answerB(z[1] + ' 1위 회원사');
    if (/신규/.test(x) && /회원/.test(x) && /수출|내수/.test(x) && /몇|개소|수\b|얼마|현황/.test(x) && !/출품|낙찰|모집|후보|재출품|비중|추이/.test(x)) { h = answerB('회원 현황'); return typeof h === 'string' ? '<p><b>신규 회원의 수출 · 내수 구분은 게시 자료에 없고, 합계만 있습니다.</b></p>' + h : null; }
    if ((z = x.match(/(롯데|글로비스|케이카|KG\s*모빌리티|SK\s*렌터카|현대\s*글로비스)\S{0,6}보다/i)) && /출품|낙찰|점유/.test(x) && !/공매|주\b|\d/.test(x)) return answerB(z[1] + ' 코오롱 비교');
    if (/(?:유종|차급|국산|수입차|외제차|경차|디젤|경유차|가솔린|휘발유|하이브리드|전기차|lpg)\S*/i.test(x) && /낙찰\s*[률율]|(?:출품|낙찰)\s*(?:대수|비중|비율|몇)|별\s*(?:출품|낙찰)|많이\s*(?:나온|낸|출품)/.test(x) && !/유찰|재고|희망가|판정|오더|나라|국가|수출|규제|kai|라이브|공매|평균|시세|가격|금액|뉴스|엔카|연식|년식|업체|회원|상사|초회|공급|부족/i.test(x) && !((KB.tables['차종별 최근 회차 낙찰'] || { rows: [] }).rows.some(function (r) { var k = String(r[0]).replace(/\s+/g, ''); return k.length >= 2 && x.replace(/\s+/g, '').indexOf(k) >= 0; }))) return '<p><b>유종 · 차급 · 국산과 수입별 출품 · 낙찰 집계는 게시 자료에 없습니다.</b></p><p>차종 하나의 최근 회차 낙찰은 "모닝 평균 낙찰가", 유종별 유찰 재고는 "디젤 유찰 재고"처럼 물으면 답합니다.</p>' + src('MATCH-UP 프로젝트 유찰 매칭 현황 · 회원사 분석');
    if (/기준\s*금리|fomc|금통위|금융통화위/i.test(x) && /언제|일정|발표|며칠/.test(x)) { h = answerB('기준금리'); return typeof h === 'string' && !/cbtalk/.test(h) ? '<p><b>기준금리 결정 회의 일정은 게시 자료에 없습니다.</b> 아래는 가장 최근 값입니다.</p>' + h : null; }
    if (/(?:연말|월말|월|회계)\s*마감\s*(?:일정|날짜|일)|마감\s*일정/.test(x) && !/공매|요청|오더|보고|실적|\d/.test(x)) return '<p><b>월 · 연말 회계 마감 일정은 게시 자료에 없습니다.</b></p><p>공매 마감은 "공매 마감", 희망가 요청 회신 기한은 "요청 기한"으로 물으면 답합니다. 월간보고는 월 마감 뒤에 실립니다.</p>';
    return null;
  }
  function pre27(q) { var w27 = word27(String(q)); if (w27) return w27;   // 2026-12-27: 묻는 기간 · 대상이 다른 답(올해 목표에 12월 누적, 모르는 업체에 전사 대수)을 하던 말투를 맞는 질문으로 바꿔 답함
    var x = String(q), T = teamsHit(x).map(function (t) { return t[0]; }), ms = monthsIn(x), lm = +lastDate().slice(5, 7), m, wk = /이번\s*주|금주|다음\s*(?:주|경매|회차)|\d\s*주차|\d\s*[\/월]\s*\d/.test(x), other = /회원|공매|매출|이익|수출|내수|kai|라이브|이행|오더|요청|점유율|유찰|후상담|소매|재고/i.test(x);
    if (/올해|연간|금년|연\s*목표/.test(x) && /목표/.test(x) && /달성|대비|몇\s*(?:%|프로|퍼센트)|부족|남았|남은|채웠/.test(x) && !ms.length && !wk && !other && !/팀별|각\s*팀|채울|될까|가능|분기|주\s*목표/.test(x)) return answerB((T.length ? T.join(' · ') + ' ' : '') + '올해 목표');
    if (/이번\s*주|금주/.test(x) && /목표/.test(x) && /출품|낙찰|부족|모자라/.test(x) && !T.length && !other && !/팀별|각\s*팀|채울|될까|가능/.test(x) && !ms.length) return answerB('이번 주 목표');
    if ((m = x.match(/(\d{1,2})\s*월\s*(\d)\s*주\s*차?/)) && /목표/.test(x) && !T.length && !/팀별|각\s*팀|회원|공매|수출|내수|오더/.test(x)) { var R = rounds(), S = R.filter(function (r) { return r[0].slice(0, 7) === lastDate().slice(0, 7); }); if (+m[1] === lm && S.length === +m[2]) return answerB('최근 회차 매출이익 목표 달성률'); }
    if (/(?:출품|낙찰)?\s*몇\s*대\s*(?:더|나\s*더)\s*(?:해야|필요|팔|가져|출품|낙찰|받아|있어야)|목표\s*까지\s*(?:몇\s*대|얼마)/.test(x) && !T.length && !other && !wk && !/올해|연간|내년|작년/.test(x) && (!ms.length || ms[0] === lm)) return answerB('이번 달 목표 얼마나 남았어');
    if (/(?:총|합계|전체|월말|최종|누적)/.test(x) && /예상|전망/.test(x) && /이번\s*달|이달|당월|\d\s*월/.test(x) && !T.length && !/회원|공매|수출|내수|재고|회차|주차|\d\s*[\/월]\s*\d|비용|이유|근거/.test(x) && ms.length <= 1 && (!ms.length || ms[0] === lm) && /출품|낙찰|매출|이익|실적/.test(x)) { m = goalAble(lm + '월 목표 채울 수 있어?'); if (m) return m; }
    if ((m = x.match(/유찰\s*(\d+)\s*(?:회|번)\s*(이상|초과|넘\S*)\s*$/))) return answerB('유찰 ' + m[1] + '회 ' + (m[2] === '초과' || /넘/.test(m[2]) ? '초과' : '이상') + ' 차');
    if (/^(?:이번\s*주|금주|요즘|지금|현재|최근)?\s*(?:우리\s*)?(?:제일\s*큰\s*|가장\s*큰\s*|주요\s*)?(?:리스크|위험\s*요인|문제점|문제|걱정거리)\s*(?:가|는|은|이)?\s*(?:뭐야|뭐|무엇|있어|알려\s*줘|정리\s*해?\s*줘)?\s*[?？]*$/.test(x)) return answerB('주간보고 시사점');
    if (monthsIn(x).length === 1 && /(?:당사|우리|코오롱\s*오토옥션|자사)/.test(x) && /순위|몇\s*위/.test(x) && !/팀|업체|국가|나라|회원|차종|거래처|출품처|전문점/.test(x)) { var yw = (x.match(/20\d\d\s*년|작년|재작년|지난\s*해|올해/) || [''])[0], mr = answerB((yw ? yw + ' ' : '') + monthsIn(x)[0] + '월 경매장 ' + (/낙찰/.test(x) ? '낙찰' : '출품') + ' 순위'); if (mr) { var mt = KB.tables['경매장 월별 실적'], my = +((String(mr).match(/(20\d\d)년/) || [])[1] || 0), wc = /낙찰/.test(x) ? 4 : 3, mm = monthsIn(x)[0]; if (mt && !my) my = Math.max.apply(null, mt.rows.map(function (r) { return +r[0]; })); var ml = mt ? mt.rows.filter(function (r) { return +r[0] === my && +r[1] === mm && !/전체|합계/.test(r[2]); }).sort(function (a, b) { return b[wc] - a[wc]; }) : [], mi = ml.findIndex(function (r) { return /코오롱/.test(r[2]); }); return (mi >= 0 ? '<p><b>코오롱오토옥션은 ' + my + '년 ' + mm + '월 ' + (wc === 4 ? '낙찰' : '출품') + ' ' + (mi + 1) + '위(' + n0(ml[mi][wc]) + '대)입니다. 협회 회원사 ' + ml.length + '개소 기준</b></p>' : '') + mr; } }
    if (/희망가/.test(x) && /(?:안|적게|덜|못)\s*(?:내린|낮춘|내렸)/.test(x) && /팀/.test(x) && !T.length && !/제일\s*적게|가장\s*적게/.test(x)) return answerB('희망가 제일 적게 내린 팀');
    if (/(?:더\s*(?:가져와|받아|확보|출품해|매입해)\S*|확보해야)\s*(?:할|되는|하는|돼)?\s*(?:차|차종|차량)/.test(x) && !T.length && !/공매|kai|라이브|회원/i.test(x)) return answerB('공급 부족 차종');
    if (/^(?:요즘|지금|이번\s*주)?\s*(?:제일\s*|가장\s*)?(?:부족한|모자란|모자라는)\s*(?:차|차종|차량)\S*\s*(?:뭐\S*|무엇\S*|알려\s*줘|리스트|목록)?\s*[?？]*$|(?:어떤|무슨)\s*(?:차|차종|차량)\S*\s*(?:더\s*)?(?:가져와야|가져오면|받아야|확보해야|확보하면|늘려야)/.test(x) && !T.length && !/공매|kai|라이브|회원/i.test(x)) return answerB('공급 부족 차종');
    if (/부족|모자/.test(x) && !/회원|조정|공매|kai|라이브|예산|국가|나라/i.test(x)) { var SH = KB.tables['공급 부족 차량 리스트'], CL = KB.tables['차종별 최근 회차 낙찰'], xq = x.replace(/\s+/g, ''), cw = CL && SH && CL.rows.map(function (r) { return String(r[0]).replace(/\s+/g, ''); }).filter(function (k) { return k.length >= 2 && xq.indexOf(k) >= 0; }).sort(function (a, b) { return b.length - a.length; })[0]; if (cw && !/\d{4}\s*년|\d{2}\s*년식|낙찰\s*률|초회|연속|몇\s*(?:주|회차)/.test(x)) { var SR = SH.rows.filter(function (r) { return String(r[1]).replace(/\s+/g, '').indexOf(cw) >= 0; }); ST.ctx = { q: x }; return SR.length ? '<p><b>공급 부족 차량 리스트의 ' + esc(cw) + ' ' + SR.length + '종</b></p>' + table(['차종 · 연식', '초회 낙찰(대)', '초회 출품(대)', '초회 낙찰률(%)', '연속 낙찰(회차)'], SR.map(function (r) { return [r[1], r[2], r[3], (+r[4]).toFixed(1), r[5]]; })) + src('MATCH-UP 프로젝트 공급 부족 차량 리스트(' + SH.rows.length + '종)') : '<p><b>' + esc(cw) + (/[가-힣]$/.test(cw) && (cw.charCodeAt(cw.length - 1) - 0xAC00) % 28 ? '은' : '는') + ' 공급 부족 차량 리스트 ' + SH.rows.length + '종에 없습니다.</b></p>' + (answerB(cw + ' 유찰 재고') || src('MATCH-UP 프로젝트 공급 부족 차량 리스트')); } }
    if (/희망가\s*조정|가격\s*조정/.test(x) && /리스트|목록|명단/.test(x) && T.length === 1 && !/공매|kai|라이브/i.test(x)) return answerB(x.replace(/희망가\s*조정|가격\s*조정/, '가격 조정').replace(/(?:차량\s*)?(?:리스트|목록|명단)/, '차량'));
    if (/희망가\S*\s*(?:를\s*)?(?:조정|내리|낮추)\S*면/.test(x) && /몇\s*대|효과/.test(x) && !T.length && !/만원|\d|률/.test(x)) return answerB('지난 오더 결과');
    if (/팀\s*별/.test(x) && (/오더\s*(?:결과|실적)/.test(x) || /희망가\s*(?:를\s*)?(?:내린|내림|낮춘)\s*(?:비율|비중|률)/.test(x))) return answerB('팀별 이행률');
    if (/회원/.test(x) && /왜|이유|원인/.test(x) && /줄|감소|빠졌|떨어/.test(x) && !T.length && countriesHit(x).length === 1) return answerB(x.replace(/회원사?/, '낙찰'));
    if (/(?:이란|중동|이스라엘|홍해)\S*\s*(?:전쟁|분쟁|사태|긴장|공습|봉쇄)/.test(x) && !/낙찰|대수|회원/.test(x)) return answerB('호르무즈 영향');
    if (/^(?:오늘|이번\s*주|금주|내일|월요일|팀장)?\s*(?:임원\s*|팀장\s*|주간\s*)?(?:회의|보고)\s*(?:자료|용)\s*(?:로|용)?\s*(?:핵심|숫자|요약)?\S{0,3}\s*(?:뽑아|정리|만들|요약|준비|보여|알려)?\S{0,4}\s*(?:줘|주세요)?\s*[?？]*$/.test(x)) return execSum();
    if ((m = x.match(/(?:최근\s*|지난\s*)?(\d{1,2})\s*주(?:간)?\s*(?:동안\s*)?(?:의\s*)?평균/)) && /출품|낙찰/.test(x) && !/시장|경매장|협회|타\s*경매|롯데|글로비스|오토플러스|오토허브|케이카|모빌|에스케이|sk|kg|옥션|회원|공매|수출|내수/i.test(x) && +m[1] >= 2) return answerB(x.replace(m[0], '최근 ' + m[1] + '개 회차 평균'));
    if ((m = x.match(/최근\s*(\d{1,2})\s*회차/)) && !/공매|kai/i.test(x)) return answerB(x.replace(m[0], '최근 ' + m[1] + '개 회차').replace(/(?:의\s*)?(?:추이|추세|흐름)/, '').trim());
    if (T.length === 1 && /회차별/.test(x) && /실적|출품|낙찰|추이|현황|알려|보여/.test(x) && !ms.length && !other && !/최근|\d/.test(x)) return answerB(T[0] + ' 최근 8개 회차');
    if (/팀별|각\s*팀|팀마다/.test(x) && /(출품|낙찰)(?!\s*[률율])/.test(x) && /목표|달성/.test(x) && !ms.length && !/매출|이익|예상|올해|연간|누적|이번\s*달|공매|회원|이행|\d/.test(x)) { var B = board('주간보고'); if (B && !B.fc && B.rows.length > 3) { var k = /낙찰/.test(x) && !/출품/.test(x) ? 'w' : 'n', kn = k === 'w' ? '낙찰' : '출품', V = B.rows.filter(function (r) { return !/^합계/.test(r.nm) && r[k] && r[k][1]; }).sort(function (a, b) { return b[k][0] / b[k][1] - a[k][0] / a[k][1]; }); if (V.length > 3) { ST.ctx = { q: x }; return '<p><b>' + esc(B.t) + ' 팀별 ' + kn + ' 달성률(' + B.unit + ' 대비) · 달성 ' + V.filter(function (r) { return r[k][0] >= r[k][1]; }).length + '개 팀</b></p>' + table(['팀', '달성률(%)', kn + '(대)', B.unit + '(대)'], V.map(function (r) { return [r.nm, (r[k][0] / r[k][1] * 100).toFixed(1), r[k][0], r[k][1]]; })) + src('주간보고 팀별 성적표'); } } }
    var VT = KB.tables['현재 유찰 재고 차량'], vc = function (n) { return VT ? VT.cols.indexOf(n) : -1; };
    if (VT && (m = x.match(/(?:^|[^\d,.\/])(\d{4})(?!\d|\s*(?:년|대|만|원|km|개|종|명|,\d))/)) && /(?:기준|시세|낙찰가|중앙값)\S*\s*(?:보다|대비|비교|에\s*비해)/.test(x) && /몇\s*(?:%|프로|퍼센트|퍼|배)|얼마나|높|비싸|비싼/.test(x) && !/공매|kai|카이|라이브|요청/i.test(x) && VT.rows.some(function (r) { return String(+r[vc('출품번호')]) === String(+m[1]); })) { ST.ctx = null; return answerB('출품번호 ' + m[1]); }   // 2026-12-27: '3150 기준보다 몇 프로 높아'
    if (VT && (m = x.match(/^(?:출품번호\s*)?(\d{3,4})\s*(번|호)?\s*(?:차|차량)?\s*(희망가|시세|유찰)?\s*(?:얼마|얼마야|뭐야|어때|알려\s*줘|보여\s*줘|정보|몇\s*번|몇\s*회)?\s*[?？]*$/)) && (m[2] || m[3]) && VT.rows.some(function (r) { return String(+r[vc('출품번호')]) === String(+m[1]); })) { ST.ctx = null; return answerB('출품번호 ' + m[1]); }   // 2026-12-27: 줄여 다시 물을 때 앞 질문(연속 낙찰 등)을 잇지 않음
    if (/희망가/.test(x) && /\d[\d,]*\s*(?:만\s*원?|천만\s*원?)\s*(?:이하|이상|미만|초과|대|~|부터|까지|아래|넘)/.test(x) && !/유찰|재고|공매|오더|요청|kai|라이브|출품번호|내린|내릴|인하|낮/i.test(x)) return answerB(x + ' 유찰 재고');
    if (VT && (m = x.match(/^(.{2,14}?)\s*희망가\s*(?:얼마|얼마야|얼마예요|알려\s*줘|보여\s*줘|는|가|현황|목록)?\s*[?？]*$/)) && !/평균|요청|오더|유찰|재고|조정|판정|업체|팀|번|\d{3,}/.test(m[1]) && !T.length) { var cn = m[1].replace(/\s+/g, '').toLowerCase(); if (cn.length >= 2 && VT.rows.some(function (r) { return String(r[vc('차종 · 연식')]).replace(/\s+/g, '').toLowerCase().indexOf(cn) >= 0; })) return answerB(m[1] + ' 유찰 재고 희망가'); }
    if (/엑셀|csv/i.test(x) && /유찰|재고|목록|리스트|희망가|차량|요청|매칭|매치|match/i.test(x) && /어디|어떻게|받|내려|다운/.test(x) && !/kai|라이브|일보|주보|월보|(?:일간|주간|월간)\s*보고|시세|회원사\s*분석/i.test(x)) return '<p><b>MATCH-UP 프로젝트의 목록 화면 위쪽 엑셀 단추로 내려받습니다.</b></p><p>유찰 매칭 현황 · 가격 조정 필요 재고 · 회원 부족 차량 · 공매 회원 매칭 · 요청 리스트에 있습니다. 카봇(KAA BOT)은 파일을 만들지 않습니다.</p>' + src('MATCH-UP 프로젝트');
    if (/탈퇴/.test(x) && ms.length && ms[0] === lm && /몇|개소|수\b|얼마|현황/.test(x)) return answerB('회원 현황');
    return noName(x);
  }
  function aucDays(q) { var x = String(q), m;
    if (/경매\s*(?:일(?!반)|날짜|일정|언제|며칠|있는\s*날)/.test(x) && !/공매|kai|라이브|결과|실적|출품|낙찰|목표|연휴|설|추석|첫|처음|마지막|몇\s*(?:번|회)|접수|마감/i.test(x) && ((m = x.match(/(다음\s*달|내달|담달|이번\s*달|지난\s*달)/)) || monthsIn(x).length === 1)) {   // 달을 물은 경매일: 지난 회차는 실제 경매일, 남은 날은 수요일
      var K = kst(), RL = rounds(), LR = RL[RL.length - 1][0], ym = m ? (function () { var o = /이번/.test(m[1]) ? 0 : /지난/.test(m[1]) ? -1 : 1, z = new Date(Date.UTC(K.y, K.mo - 1 + o, 1)); return [z.getUTCFullYear(), z.getUTCMonth() + 1]; })() : (function () { var v = monthsIn(x)[0], ye = x.match(/(20\d\d)\s*년/); return [ye ? +ye[1] : /내년/.test(x) ? K.y + 1 : /작년|지난\s*해/.test(x) ? K.y - 1 : v < K.mo && !/올해|금년/.test(x) && v <= 3 && K.mo >= 10 ? K.y + 1 : v >= 10 && K.mo <= 3 && !/올해|금년/.test(x) ? K.y - 1 : K.y, v]; })();
      var pm = ym[0] + '-' + ('0' + ym[1]).slice(-2), WE = RL.map(function (r) { return r[0]; }).filter(function (d) { return d.slice(0, 7) === pm; }), dn = WE.length; for (var dd = 1; dd <= 31; dd++) { var zd = new Date(Date.UTC(ym[0], ym[1] - 1, dd)); if (zd.getUTCMonth() !== ym[1] - 1 || zd.getUTCDay() !== 3) continue; var ds = zd.toISOString().slice(0, 10); if (ds > LR) WE.push(ds); }
      if (WE.length) return '<p><b>' + ym[0] + '년 ' + ym[1] + '월 경매일은 ' + WE.map(md).join(', ') + '로 ' + WE.length + '회입니다.</b></p>' + (dn < WE.length ? '<p>' + (dn ? md(LR) + ' 뒤의 날짜는' : '날짜는') + ' 매주 수요일 일정 기준이며, 휴무로 바뀌면 경매지원팀 공지로 안내됩니다.</p>' : '') + (dn ? src('출품 및 낙찰 추이(회차별 실적)') : ''); }
    return null;
  }
  function word27(x) {   // 2026-12-27: 낱말 뜻 · 차종 순위 · 수수료 금액을 물으면 전사 회차 실적이 나오던 것
    var m, T, c, s = x.replace(/\s+/g, ''), DF = [[/^낙찰률/, '낙찰률', '낙찰대수를 출품대수로 나눈 값입니다. 낙찰에는 경매 뒤 후상담으로 팔린 차가 들어가고, 지난 회차 실적에서는 낙찰취소를 뺍니다.'], [/^희망가/, '희망가', '출품처가 그 차를 팔고 싶어 하는 가장 낮은 금액으로, 출품할 때 ERP에 입력합니다.'], [/^기준낙찰가/, '기준 낙찰가', '유찰 차의 희망가와 견주는 값으로, 가장 비슷한 낙찰 차의 낙찰가입니다.'], [/^(?:초회|신규)출품/, '초회 출품', '처음 경매에 나온 차입니다. 유찰된 뒤 다시 나온 차는 재출품으로 셉니다.'], [/^재출품/, '재출품', '유찰된 뒤 다시 경매에 나온 차입니다. 처음 나온 차는 초회 출품(신규 출품)으로 셉니다.']], i;
    if ((m = s.match(/^(낙찰률|희망가|기준낙찰가|(?:초회|신규)출품|재출품)(?:이란|란|이라는게|라는게|의|이|가|은|는)?(?:뜻|의미|정의|무슨뜻|뭐야|뭐예요|뭔가요|뭐지|뭐임|무엇|무엇인가요|계산|계산방법|계산식|계산법|산식|공식|어떻게계산해|어떻게계산하는거야|어떻게구해|구하는법)(?:은|는|이|가|을|를)?(?:뭐야|무엇|알려줘|설명해줘|이야|야|요)?[?？.]*$/))) { for (i = 0; i < DF.length; i++) if (DF[i][0].test(m[1])) return '<p><b>' + DF[i][1] + '</b></p><p>' + DF[i][2] + '</p>' + (i === 0 ? (function () { var R = rounds(), r = R[R.length - 1]; return r ? '<p class="cbm">' + md(r[0]) + ' 경매는 출품 ' + n0(r[3]) + '대 중 ' + n0(r[4]) + '대가 낙찰돼 ' + p1(r[5]) + '입니다.</p>' : ''; })() : ''); }
    if (/수수료\s*(?:매출|수익|금액|합계|총액)|^(?:이번\s*(?:주|회차)|최근\s*회차|지난\s*경매)\s*(?:전체\s*)?수수료\s*(?:얼마\S*)?\s*[?？]*$/.test(x) && !/후상담|공매|재활용|인상|율|기준|kai|라이브/i.test(x) && !teamsHit(x).length) { var fd = docOf('주간보고'), fe = fd && fd.text.match(/후상담 수수료\s*([\d.]+)억원\s*전체 ([\d.]+)억원의 ([\d.]+)%/), F = KB.tables['후상담 회차별'], ld = F && F.rows[F.rows.length - 1][0]; if (fe && ld) { ST.ctx = { q: x }; return (monthsIn(x).length || /이번\s*달|누적|올해|작년|지난\s*달/.test(x) ? '<p><b>월 · 누적 수수료 매출은 게시 자료에 없고, 최근 회차 값만 있습니다.</b></p>' : '') + kp(ld + ' 경매 수수료', [['전체 수수료', fe[2] + '억원'], ['그중 후상담 낙찰', fe[1] + '억원', '', fe[3] + '%', 'nt']], 'VAT 별도') + src('주간보고 후상담 탭'); } }
    if (/차종/.test(x) && /별|많이|많은|순위|1\s*위|인기|상위|잘\s*(?:팔|나가)|높은|낮은/.test(x) && /낙찰|팔린|팔렸|팔리|출품|나온|인기|나가/.test(x) && !/수출|내수|국가|나라|유찰|재고|공급|수요|희망가|가격|낙찰가|월|주차|공매|kai|라이브|회원|업체|조건|이행|연속|부족|모자|초회|신규|재출품|\d\s*\/\s*\d|올해|작년|누적|20\d\d\s*년|이번\s*달|지난\s*달/i.test(x) && !teamsHit(x).length && !countriesHit(x).length && (T = KB.tables['차종별 최근 회차 낙찰'])) {
      c = function (n) { return T.cols.indexOf(n); }; var a = c('출품(대)'), b = c('낙찰(대)'), rt = /낙찰\s*률/.test(x), by = rt ? 'r' : /출품|나온/.test(x) && !/낙찰|팔/.test(x) ? 'n' : 'w', low = /낮은|적은/.test(x), V = T.rows.filter(function (r) { return !rt || r[a] >= 10; }).map(function (r) { return [r[0], by === 'n' ? r[a] : by === 'r' ? +(r[b] / r[a] * 100).toFixed(1) : r[b], r[a], r[b]]; }).sort(function (p, q) { return low ? p[1] - q[1] : q[1] - p[1]; }).slice(0, 10), kn = by === 'n' ? '출품대수(대)' : by === 'r' ? '낙찰률(%)' : '낙찰대수(대)';
      if (V.length > 4) { ST.ctx = { q: x }; return '<p><b>' + esc(T.last ? md(T.last) + ' 경매 ' : '최근 경매 ') + '차종별 ' + (by === 'n' ? '출품' : by === 'r' ? '낙찰률' : '낙찰') + (low ? ' 낮은' : ' 높은').replace('높은', by === 'r' ? '높은' : '많은').replace('낮은', by === 'r' ? '낮은' : '적은') + ' 순</b> · 1위 ' + esc(V[0][0]) + '(' + (by === 'r' ? V[0][1].toFixed(1) + '%' : n0(V[0][1]) + '대') + ')</p>' + table(by === 'r' ? ['차종', '낙찰률(%)', '출품(대)', '낙찰(대)'] : by === 'n' ? ['차종', '출품(대)', '낙찰(대)'] : ['차종', '낙찰(대)', '출품(대)'], V.map(function (r) { return by === 'r' ? [r[0], r[1].toFixed(1), r[2], r[3]] : by === 'n' ? [r[0], r[2], r[3]] : [r[0], r[3], r[2]]; })) + (rt ? '<p class="cbm">출품 10대 이상 차종만 순위에 넣음</p>' : '') + src('회원사 분석 최근 경매 차량 분석(차종별)'); } }
    if ((T = KB.tables['차종별 최근 회차 낙찰']) && (m = x.match(/^(.{2,10}?)\s*(?:몇\s*대\s*(?:팔렸|팔았|나갔|낙찰)\S*|낙찰\s*(?:대수|몇\s*대)\S*)\s*[?？]*$/))) { var cn = m[1].replace(/\s+/g, '').toLowerCase(); if (T.rows.some(function (r) { return String(r[0]).replace(/\s+/g, '').toLowerCase() === cn; })) return answerB(m[1] + ' 낙찰률'); }
    if (/^(?:유찰\s*(?:재고|차량?)\S*\s*(?:중에?서?\s*)?)?(?:(?:제일|가장)\s*(비싼|싼|저렴한)\s*(?:유찰\s*)?(?:차|차량|매물)(?!종)|희망가\S*\s*(?:제일|가장)\s*(?:높은|비싼|낮은|싼)|(?:제일|가장)\s*희망가\S*\s*(?:높은|낮은))/.test(x) && !/공매|kai|라이브|팀|내린|내릴|요청|낙찰/i.test(x)) return answerB('유찰 재고 희망가 ' + (/[^비]싼|저렴|낮은/.test(x) ? '낮은' : '높은') + ' 순');
    if (/^(?:월간|월|한\s*달|지난\s*달)?\s*매출액\s*(?:얼마\S*|은|알려\s*줘)?\s*[?？]*$/.test(x)) { var MT = monFinT(); if (MT) return answerB(MT.m + '월 매출액'); }
    if (/^(?:전사\s*)?(?:낙찰\s*)?(?:1\s*대\s*당|대\s*당)\s*매출\s*이익\s*(?:얼마\S*|은|알려\s*줘)?\s*[?？]*$/.test(x)) return answerB('팀별 1대당 매출이익');
    if (/^(?:(?:플랫폼\s*매입\s*(?:팀\s*)?|플매\s*)?이번\s*주\s*매입|(?:이번\s*주\s*)?매입)\s*(?:몇\s*대|대수|현황|얼마나)?\S{0,4}\s*[?？]*$/.test(x) && /몇|대수|현황|얼마나|이번\s*주/.test(x)) return answerB('플랫폼매입 매입 대수');
    if (/(?:국가|나라)\s*별/.test(x) && /평균\s*(?:낙찰가|단가|금액|가격)/.test(x) && (T = KB.tables['국가별 월별 낙찰'])) { c = T.cols.indexOf('평균 낙찰가(만원)'); var u = T.cols.indexOf('누적 낙찰(대)'), G = c > 0 && T.rows.filter(function (r) { return r[c] > 0 && r[u] >= 100; }).sort(function (p, q) { return q[c] - p[c]; }); if (G && G.length > 4) { ST.ctx = { q: x }; return '<p><b>국가별 수출 회원사 평균 낙찰가 · 1위 ' + esc(G[0][0]) + ' ' + n0(G[0][c]) + '만원</b></p>' + table(['국가', '평균 낙찰가(만원)', '누적 낙찰(대)'], G.slice(0, 12).map(function (r) { return [r[0], r[c], r[u]]; })) + '<p class="cbm">' + esc(T.per ? perLb(T) : '올해 누적') + ' · 누적 낙찰 100대 이상 국가 ' + G.length + '개국 중 높은 순</p>' + src('회원사 분석 국가별 탐색(수출 회원사 낙찰)'); } }
    if (/(?:이|그|저|방금)?\s*(?:숫자|값|자료|데이터|답|내용)\S*\s*(?:어디서|어디에서|출처)|^출처\S*\s*(?:뭐|어디|알려)/.test(x) && !/받|내려|엑셀|봐|볼/.test(x)) return tk('답 카드 맨 아래 "출처" 줄에 숫자를 가져온 화면 이름이 있습니다. 모두 ERP에 게시된 일간 · 주간 · 월간보고와 분석 화면의 값이며, 그 화면을 열면 같은 숫자를 볼 수 있습니다.');
    if (/(?:월\s*별|추이|추세|흐름|(?:제일|가장)\s*(?:좋|높|많|나쁘|낮|적)\S*\s*달)/.test(x) && /매출\s*이익|영업\s*이익|매출액|손익/.test(x) && !/팀|1\s*대\s*당|대당|목표|예상|예측|소매|공매|kai|라이브|주차|주간/i.test(x) && !teamsHit(x).length && !monthsIn(x).length) { var MF = monFinT(); if (MF) { var fr = answerB(MF.m + '월 매출액'); if (fr) return '<p><b>월별 재무 실적은 월간보고의 최근 두 달 값만 게시됩니다.</b></p>' + fr; } }
    if (/수출/.test(x) && /내수/.test(x) && /비율|비중|구성|몇\s*(?:대\s*몇|%|프로|퍼센트)/.test(x) && !/회원\s*(?:수|몇)|개소|유찰|재고|예상|월|\d\s*\/\s*\d|차종/.test(x) && !teamsHit(x).length && !countriesHit(x).length) return answerB('수출 비중');
    if (/회원/.test(x) && /(?:최근\s*)?3\s*개월/.test(x) && /안\s*(?:산|사는|낙찰|온|들어온)|낙찰\s*없는|참여\s*(?:없는|안)/.test(x)) return answerB('비활성 회원');
    if (/^(?:내년\s*)?1월(?:에|부터)?\s*(?:뭐가|무엇이|뭐)?\s*(?:바뀌|달라지)\S*\s*[?？]*$/.test(x) && (kst().mo === 12 || kst().mo === 1)) return answerB(kst().y + (kst().mo === 12 ? 1 : 0) + '년 1월 시행 규제');
    if (/(?:일간\s*보고|일보)\S*\s*몇\s*시/.test(x)) return answerB('일간보고 언제 나와');
    return null;
  }
  var KBTX = '';
  function noName(x) {   // 게시 자료 어디에도 없는 업체 이름을 넣어 물으면 전사 대수를 그 업체 값처럼 답하던 것
    if (!/출품|낙찰|유찰|실적|몇\s*대|대수|매출/.test(x) || /조건|맞는|맞춘|kai|카이|라이브|회원|샀|구매|낙찰\s*(?:받|한\s*차)|매입|바이어/i.test(x) || !KB || !KB.docs) return null; var W = x.replace(/[?？!.,~]/g, ' ').split(/\s+/), i, w, m;
    for (i = 0; i < W.length; i++) { w = W[i].replace(/(?:은|는|이|가|의|에서|에|도|랑|이랑|하고)$/, ''); m = w.match(/^(?:주식회사|\(주\))?([가-힣A-Za-z0-9]{1,12}(?:모터스|모빌리티|오토모빌|오토|상사|캐피탈|렌터카|렌트카|솔루션|네트웍스|네트워크|컴퍼니|트레이딩|글로벌|코리아|리스|카))$/); if (!m || m[1].length < 3) continue; w = m[1];
      if (/^(?:국산|수입|외제|중고|신|경|전기|수소|디젤|가솔린|렌트|렌터|리스|영업용|자가용|상품|출품|낙찰|유찰|경매|공매|매입|재고|스포츠|올드|슈퍼|클래식|세단|승용|화물|상용|인증중고|법인|개인|무사고|사고|침수)(?:카|차)$|^(?:매매상사|경기상사|중고차상사|매매|모집상사|후보상사|어느상사|어떤상사|무슨상사|코리아|글로벌|네트워크|솔루션|모빌리티|캐피탈|렌터카|렌트카|플랫폼|오토|KAI|MATCH)/i.test(w) || /(?:상사)$/.test(w) && w.length < 4) continue;
      if (!KBTX) KBTX = (KB.docs.map(function (d) { return d.text; }).join('\n') + JSON.stringify(KB.tables)).replace(/[\s·()]/g, '').toLowerCase();
      if (KBTX.indexOf(w.toLowerCase()) >= 0) continue; if (countriesHit(x).length) return null;
      return '<p><b>"' + esc(w) + '" 이름은 게시 자료에 없습니다.</b></p><p>업체별 출품 · 낙찰은 최근 회차에 출품한 업체만 실립니다. 이름이 조금 다를 수 있으니 "업체별 출품 순위"나 "출품전문점 순위"로 확인해 주세요.</p>' + src('일간보고 · 출품 구조 분석'); }
    return null;
  }
  function mem27(q) {   // 2026-12-27: '가입 신청 회원 몇 개소' · '승인 회원 몇 개소'(기존 회원 활성화 리스트의 '빼면 승인 N개소'와 같은 값) · 요청 리스트의 '다시 협의할 차량'
    var x = String(q), T = KB.tables['회원 명부 현황'], r = T && T.rows.filter(function (z) { return z[0] === '전체'; })[0];
    if (/다시\s*협의(?:할|해야)/.test(x) && /차|몇|대수/.test(x)) return '<p><b>다시 협의할 차량은 팀 회신에 따라 바로 바뀌는 값이라 카봇(KAA BOT) 자료에 없습니다.</b></p><p>MATCH-UP 프로젝트의 요청 리스트에서 팀을 고르면 대수와 차량 목록을 볼 수 있습니다.</p>' + src('MATCH-UP 프로젝트 요청 리스트');
    if (!r || !/회원|업체|상사|신청|개소/.test(x) || /주간|주차|목표|신규\s*(?:회원\s*)?(?:가입\s*)?(?:몇|수|실적|추이)|지난|절차|방법|어떻게|서류|조건|문의|언제|공매|모집|후보|통화|수출|내수/.test(x)) return null;
    if (!/가입\s*신청|(?:가입\s*)?승인\s*(?:대기|회원|된|받은|완료|가능)/.test(x) || !/몇|개소|얼마|비중|비율|대기|현황|알려|[?？]\s*$|신청\s*(?:중인?\s*)?(?:회원\s*)?(?:수)?\s*$/.test(x)) return null; ST.ctx = { q: x };
    var ap = r[1] - r[7], sd = docOf('매칭테이블 기존 회원 활성화 리스트'), sp = sd && sd.text.match(/가입 신청 중인 회원\s*[\d,]+개소\s*([\d.]+)%/); return kp('가입 신청 중인 회원 · 승인 회원', [['가입 신청 중', n0(r[7]) + '개소', '', sp ? '낙찰 회원 ' + n0(r[2]) + '개소의 ' + sp[1] + '%' : '회원사 ' + n0(r[1]) + '개소 중', 'nt'], ['승인 회원', n0(ap) + '개소', '', '회원사 ' + n0(r[1]) + '개소에서 가입 신청 중을 뺀 수', 'nt']], '승인 여부는 회원운영팀이 정하며 개소별 승인 판단은 게시되지 않습니다. 주간보고 총회원은 회원운영팀 집계라 기준일이 다를 수 있습니다') + src('MATCH-UP 프로젝트 기존 회원 활성화 리스트');
  }
  function ans27(q) {
    var x = String(q), h;
    if (/소매/.test(x) && /재고/.test(x) && !/유찰|원가|시세|KAI|카이|라이브/i.test(x) && /몇|얼마|현황|대수/.test(x)) x = '소매판매 재고 원가'; else if ((h = ansRetail(x))) return h;
    if (/신규\s*가입(?!\s*신청)/.test(x) && !/회원|업체|상사/.test(x)) x = x.replace(/신규\s*가입(?:\s*(?:수|자))?/, '신규 회원');
    if (x !== q) return answerB(x);
    if (/(?:지난|이전|옛|예전|저번|과거|보관)\S*\s*(?:일간|주간|월간|일일)?\s*(?:보고서|보고|일보|주보|월보)|(?:보고서|일보|주보|월보)\s*보관/.test(x) && /어디|어떻게\s*(?:봐|보|찾|열)|보는\s*(?:법|방법|곳)|찾는\s*법|볼\s*수\s*있|링크|경로|메뉴/.test(x)) return tk('지난 보고서는 ERP 왼쪽 메뉴에서 일간보고 · 주간보고 · 월간보고를 연 뒤 위쪽 "지난 보고서" 탭에서 날짜를 골라 봅니다. 여기서는 "12/3 일보 총평" · "11월 4주차 주보" · "11월 마감 월보"처럼 날짜나 주차를 넣어 물으면 그 보고서 내용으로 답합니다.');
    if (/match|매치\s*-?\s*업|매칭\s*테이블/i.test(x) && /좋아(?:졌|진|지)|나아(?:졌|진)|효과|성과|도움|개선|달라(?:졌|진)|바뀐\s*(?:게|것|점)|얼마나\s*(?:늘|올)/.test(x) && !/팀별|각\s*팀|팀마다|회원|공매|어느|공급|시뮬|뜻|어디|언제|집계|기준|어떻게\s*봐|\d+\s*\/\s*\d+/.test(x.replace(/(?:지금|오늘|현재)\s*기준(?:으로)?|회의\s*전에\S*/g, ' ')) && !teamsHit(x).length) { var e1 = answerB('오더 효과'), e2 = answerB('지난 오더 효과'); if (typeof e1 === 'string' && typeof e2 === 'string' && /이행/.test(e1) && /내린/.test(e2)) return e1.replace(/<div class="cbs">[\s\S]*?<\/div>\s*$/, '') + e2.replace(/<div class="cbs">[\s\S]*?<\/div>\s*$/, '') + src('MATCH-UP 프로젝트 오더 성과 · 팀 관제'); }
    return pre27(x) || monExp(x) || monNoFin(x) || gapWhy(x) || goalAble(x) || ansCheck(x) || ansNoTodo(x) || mkSpan(x) || weekSpan(x) || regNext(x) || supTeam30(x) || supRank(x) || stkVen(x) || firstAuc(x) || mem27(x) || allTodo(x) || said27(x) || execAsk(x);
  }
  function yoyQ(q) {   // 2026-12-27: '12월 작년 대비' · '작년보다 12월 낙찰 늘었어'가 작년 12월 값만 답하던 것 → 올해 그 달과 전년 같은 달 비교로(전사 출품 · 낙찰 질문만)
    var x = String(q).replace(/^\s*(작년|지난\s*해|전년)\s*(1[0-2]|[1-9])\s*월\s*(보다|대비|이랑\s*비교|과\s*비교)/, '$1 $3 $2월'), y = x.match(/(?:작년|지난\s*해|전년)\s*(?:이랑|랑|과|와|하고)?\s*(?:대비|보다|비교)/), m = x.match(/(?:올해\s*)?(1[0-2]|[1-9])\s*월(?!\s*\d)/g); if (!y || !m || m.length !== 1 || /20\d\d/.test(x)) return q;
    var r = x.replace(y[0], ' ').replace(m[0], ' '); if (/^(?:출품|낙찰\s*[률율]?|실적|대수|유찰|성적|결과|늘었\S*|줄었\S*|올랐\S*|떨어졌\S*|어때\S*|어땠\S*|얼마나?|어떻게|됐\S*|돼|은|는|이|가|도|좀|알려\s*줘|보여\s*줘|해\s*줘|[?？.!~\s])*$/.test(r)) return '올해 ' + m[0].replace(/올해\s*|\s/g, '') + ' 전년 같은 달 대비 ' + (/낙찰\s*[률율]/.test(r) ? '낙찰률' : /낙찰/.test(r) ? '낙찰' : '출품'); return q;
  }
  function moQ(q) {   // 2026-12-27: '10월보다 11월이 더 팔렸어?' · '11월이 10월보다 나아?'가 한 달 보고서 첫 화면으로 가던 것 → 두 달 비교로(출품 · 낙찰 질문, 매출이익은 앞 달 대비 재무 답)
    var x = String(q), D = '((?:20\\d\\d\\s*년\\s*)?(?:1[0-2]|[1-9])\\s*월)', a, b, mt = '', m = x.match(new RegExp(D + '\\s*(?:달\\s*)?보다\\s*는?\\s*' + D + '(?!\\s*\\d)')); if (m) { a = m[1]; b = m[2]; } else if ((m = x.match(new RegExp(D + '\\s*(?:이|은|에|엔|에는|에서)?\\s*((?:출품|낙찰\\s*[률율]?|실적|매출\\s*이익)\\s*(?:대수|수)?\\s*(?:이|은|는|가|도)?)?\\s*' + D + '\\s*보다')))) { a = m[3]; b = m[1]; mt = (m[2] || '').replace(/(?:이|은|는|가|도)?\\s*$/, ''); } else return q;
    if (/수출|내수|국가|나라|경매장|옥션|공매|재고|후상담|회원|차종|환율|유가|글로비스|점유/.test(x)) return q;
    var sp = function (t) { return t.replace(/\s+/g, '').replace(/년(?=\d)/, '년 '); }, r = x.replace(m[0], ' ' + mt + ' ').replace(/^\s*(?:이|은|에|엔|에는|에서|는|가)(?=\s)/, ' ');
    var w = r.replace(/(?:더|좀|훨씬|많이|잘|왜|그럼|혹시)(?=\s|$)|(?:팔[렸린려]|늘[었어고]|줄[었어고]|많[아았은]|적[어었은]|나[아은]|좋[아은]|나빠|올[랐라]|떨어|높[아았은]|낮[아았은]|괜찮)\S*|어때\S*|어땠\S*|얼마나|비교\S*|[?？.!~]/g, ' ').replace(/\s+/g, ' ').trim();
    if (w.length > 16) return q; if (/매출|이익/.test(w)) return /영업이익|매출액/.test(w) ? q : sp(b) + ' ' + w + ' 전월 대비';
    return (w + ' ' + sp(a) + '이랑 ' + sp(b) + ' 비교').trim();
  }
  /* 2026-12-29 06:41 점검: 화면 글자 조각이나 다른 값으로 가던 질문(접속한 사람 · 일보 위치 · 라이브 옥션 일정 · 해마다 마지막 경매 비교 · 미낙찰 회원사와 규모별 회원사를 수출 · 내수로 · 수출 회원사 상위) */
  function plus29(q) {
    var x = String(q || '').trim(), m; if (!KB || x.length > 44) return null;
    if (/출근\s*(?:하기)?\s*(?:도|가|는|은|이)?\s*(?:정말|너무|진짜|아주)?\s*(?:싫|귀찮)/.test(x) && /내일|모레|오늘/.test(x)) return answerB('출근하기 싫다');
    if (/접속\s*(?:한|했|하신|중인)/.test(x) && /몇|누구|수|얼마/.test(x) && !/공매|입찰|경매|해외/.test(x)) return answerB('접속 기록 어디서 봐');
    if ((m = x.match(/^(?:오늘|최신|이번\s*주?)?\s*(일보|주보|월보)\s*(?:는|은|을|를)?\s*(?:어디|링크|주소|보려면)/))) return answerB({ '일보': '일간보고', '주보': '주간보고', '월보': '월간보고' }[m[1]] + ' 어디서 봐');
    if (/라이브\s*옥션/.test(x) && /언제|일정|며칠|날짜|무슨\s*요일/.test(x) && !/갱신|업데이트|기준|선별|결과|낙찰|팔/.test(x)) return tk('KAI 라이브 옥션을 여는 날짜는 게시 자료에 없습니다. 재고 선별 화면은 매주 수요일 경매 뒤 갱신하며, 지금 화면은 ' + md(lastDate()) + ' 경매 기준입니다. 추천 차량은 "KAI 추천 차량 몇 대"로 물어봐 주세요.');
    if (/마지막\s*(?:경매|회차)/.test(x) && /작년|지난해|전년|재작년|해마다|매년|연도별/.test(x) && /비교|대비|차이|이랑|하고|보다|해마다|매년|연도별|vs/i.test(x) && !/공매|팀|수출|내수|차종|매출|이익/.test(x)) {
      var n = nextAuc(), Y = {}; rounds().forEach(function (r) { Y[+r[1]] = r; }); var ys = Object.keys(Y).map(Number).sort(), cy = kst().y, open = n && n.y === cy; if (open) ys = ys.filter(function (y) { return y < cy; }); if (!ys.length) return null;
      var W = ys.map(function (y) { return Y[y]; }), a = W[W.length - 1], tb = '<p><b>' + a[1] + '년 마지막 경매 ' + md(a[0]) + ' 출품 ' + n0(a[3]) + '대 · 낙찰 ' + n0(a[4]) + '대 · 낙찰률 ' + p1(a[4] / a[3] * 100) + '</b></p>' + table(['마지막 경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], W.slice().reverse().map(function (r) { return [String(r[0]).replace(/-/g, '.'), r[3], r[4], r[4] / r[3] * 100]; }), [0, 0, 0, 'p']) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
      ST.ctx = { q: x }; return tb + (open ? '<p>' + cy + '년 마지막 경매는 매주 수요일 일정 기준 ' + (function () { var z = n.iso; while (dAdd(z, 7).slice(0, 4) === String(cy)) z = dAdd(z, 7); return md(z); })() + '입니다. 아래는 다음 경매 예상입니다.</p>' + answerB('다음 경매 예상') : '');
    }
    if ((m = x.match(/(수출|내수)\s*회원(?:사)?\s*(?:낙찰\s*)?(?:상위|톱|top)\s*\d*\s*(?:개소|개사|곳|개|위)?|상위\s*\d*\s*(?:개소|개사|곳|개|위)?\s*(수출|내수)\s*회원(?:사)?/i)) && !/국가|나라|비중|월|그룹|주소|연락/.test(x)) return answerB((m[1] || m[2]) + ' 회원사 순위');
    if (!/수출|내수|공매|매칭|부족|유찰|참여/.test(x) && /회원/.test(x)) {
      var two = function (a, b) { var h = answerB(a), g = answerB(b); ST.ctx = { q: x }; return h && g ? h + g : null; };
      if (/미낙찰\s*회원|회원\S*\s*미낙찰|낙찰(?:이)?\s*(?:끊긴|없는)\s*회원/.test(x) && /몇|얼마|개소|수/.test(x) && !/목록|명단|누구|\d\s*(?:\/|월)/.test(x)) return two('수출 미낙찰 회원사 몇 개소', '내수 미낙찰 회원사 몇 개소');
      if (/(?:규모|그룹)\s*별/.test(x) && !/신규|비활성|지역|국가|낙찰|현황|실적|추이/.test(x)) return two('수출 회원사 그룹 구성', '내수 규모별 회원사');
    }
    return null;
  }
  // 2026-12-29 21:41 점검: 화면 글자 조각이나 다른 값으로 가던 말투를 답이 있는 표현으로 바꿈(진행 중인 오더 · 올해 마지막 경매 · 오토허브옥션 = 협회 표기의 코오롱오토옥션 · 회의 내용)
  // 2026-12-30 21:41 점검: 오토허브 Complex 재고(KAI 화면)와 '산식대로 했으면' 낙찰 오차. 숫자는 게시 화면 글자에서만 읽음
  function ans30(q) {
    var x = String(q || ''), d, t, m, i;
    if (/처리율/.test(x) && /뭐|무엇|뜻|의미|기준|어떻게\s*(?:계산|구)|란\s*[?？]?$/.test(x)) return '<p><b>처리율은 가격 조정을 요청한 차 가운데 처리를 마친 차의 비율입니다.</b> 희망가를 3% 넘게 인하했거나 반출 · 출품취소한 차를 처리한 차로 셉니다.</p><p>인하한 뒤에도 희망가가 기준 낙찰가보다 15% 넘게 높으면 세지 않습니다. 70% 이상이면 정상, 40~69%는 주의, 40% 미만은 지연으로 표시합니다.</p>' + src('MATCH-UP 프로젝트 팀 관제 · 팀별 요청 · 진행 · 결과');
    // 처리율 값(전사 · 팀별 · 회차별): 표 '매칭테이블 처리율' = 팀 관제가 읽는 값
    var PT = KB.tables['매칭테이블 처리율'];
    if (/처리율|처리한\s*(?:비율|대수)|미\s*처리/.test(x) && PT && !/공매|후상담/.test(x)) {
      var pd = x.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/), pu = pd && (+pd[1] + '/' + +pd[2]), PR = PT.rows.filter(function (r) { return r[0] === (pu || PT.last); }), pt = qx_matchup_teams(x), nw9 = (KB.tables['매칭테이블 가격 조정 차량'] || {}).next, S9 = src(PT.desc);
      var hd9 = (!pd && /이번|지금|현재|새\s*오더|진행/.test(x) || pu === nw9) && nw9 && nw9 !== PT.last ? '<p><b>' + nw9 + ' 회차 오더의 처리율은 ' + nw9 + ' 경매 등록 자료가 들어온 뒤부터 셉니다.</b> 아래는 가장 최근에 끝난 ' + PT.last + ' 회차 오더입니다.</p>' : ''; if (hd9) PR = PT.rows.filter(function (r) { return r[0] === PT.last; });
      if (!PR.length) return '<p><b>' + esc(pu) + ' 회차 오더의 처리율은 게시 자료에 없습니다.</b> 처리율은 ' + PT.rows[0][0] + ' 회차 오더부터 있습니다.</p>' + S9;
      ST.ctx = { q: x }; var pv9 = function (r) { return p1(r[3] / r[2] * 100); }, sg9 = function (r) { var v = Math.round(r[3] / r[2] * 100); return v >= 70 ? '정상' : v >= 40 ? '주의' : '지연'; }, A9 = PR.filter(function (r) { return r[1] === '전체'; })[0], T9 = PR.filter(function (r) { return r[1] !== '전체'; }).sort(function (a, b) { return b[3] / b[2] - a[3] / a[2]; }), O9 = pt.length === 1 && T9.filter(function (r) { return r[1] === pt[0]; })[0];
      if (O9) return hd9 + kp(O9[0] + ' 회차 오더 · ' + O9[1] + ' 처리율 ' + pv9(O9), [['처리', n0(O9[3]) + '대', sg9(O9), '요청 ' + n0(O9[2]) + '대 중', O9[3] / O9[2] >= .7 ? 'up' : 'dn'], ['3% 초과 인하', n0(O9[4]) + '대', '', '', 'nt'], ['반출 · 출품취소', n0(O9[5]) + '대', '', '', 'nt'], ['미처리', n0(O9[2] - O9[3]) + '대', '', [['등록 전', O9[6]], ['희망가 그대로', O9[7]], ['3% 이하 인하', O9[8]], ['기준 낙찰가 15% 초과', O9[9]]].filter(function (z) { return z[1]; }).map(function (z) { return z[0] + ' ' + n0(z[1]) + '대'; }).join(' · '), 'nt']], '전체 ' + pv9(A9) + '(' + n0(A9[3]) + ' / ' + n0(A9[2]) + '대)') + S9;
      return hd9 + kp(A9[0] + ' 회차 오더 처리율 ' + pv9(A9), [['처리', n0(A9[3]) + '대', sg9(A9), '요청 ' + n0(A9[2]) + '대 중', A9[3] / A9[2] >= .7 ? 'up' : 'dn'], ['가장 높은 팀', T9[0][1], pv9(T9[0]), n0(T9[0][3]) + ' / ' + n0(T9[0][2]) + '대', 'nt'], ['가장 낮은 팀', T9[T9.length - 1][1], pv9(T9[T9.length - 1]), n0(T9[T9.length - 1][3]) + ' / ' + n0(T9[T9.length - 1][2]) + '대', 'nt']], '처리 = 희망가 3% 초과 인하 · 반출 · 출품취소') + table(['팀', '처리율(%)', '처리 / 요청(대)', '미처리(대)', '신호'], T9.map(function (r) { return [r[1], (r[3] / r[2] * 100).toFixed(1), n0(r[3]) + ' / ' + n0(r[2]), n0(r[2] - r[3]), sg9(r)]; }), null, [3]) + S9;
    }
    var R0 = rounds(), LD = R0[R0.length - 1][0], ld = md(LD).replace(/\(.*$/, '');
    if (/^\s*(?:오늘|금일)\s*(?:의\s*)?경매\s*(?:는|은|가)?\s*(?:어땠|어때|어떻게\s*(?:됐|나왔|끝났)|잘\s*(?:됐|나왔|끝났)|몇\s*대)/.test(x) && LD === dToday()) return answer(ld + ' 회차 결과');
    if ((m = x.match(/(\d{1,2}\/\d{1,2})/) || (/오늘|이번\s*(?:주|경매|회차)/.test(x) && LD === dToday() ? [0, ld] : null)) && m[1] === ld && /왜|이유|원인/.test(x) && /나왔|나온|좋|높|잘|낮|나쁘|떨어|올랐|오른|결과|낙찰/.test(x) && !/팀|수출|공매|희망가|오더|매출|목표/.test(x) && linesOf('주간보고').slice(0, 40).join(' ').indexOf(ld) < 0) return Promise.resolve(answer(ld + ' 회차 결과')).then(function (h) { return '<p><b>' + ld + ' 회차의 원인 분석은 아직 게시 보고서에 없습니다.</b> 그 주 주간보고의 결론 · 시사점에 실립니다. 확정된 숫자는 아래와 같습니다.</p>' + h; });
    if (LD === dToday() && /^\s*(?:오늘|금일)\s*경매\s*(?:는|은|가)?\s*(?:있|하(?:나|니|냐|는|지)|해\s*[?？]?$|열)/.test(x)) { var n1 = nextAuc(); return tk('오늘(' + ld + ') 경매는 끝났습니다.' + (n1 ? ' 다음 경매는 ' + mdY(n1) + '입니다.' : '') + ' 결과는 "오늘 경매 결과"로 물어보시면 바로 보여 드립니다.'); }
    var V9 = KB.tables['현재 유찰 재고 차량'];
    if (V9 && (m = x.match(/^\s*(\d{4})(?=\s*(?:번\s*)?(?:차\s*)?(?:은|는|이)?\s*(?:유찰|희망가|얼마\s*(?:내|낮)|판정))/)) && !(+m[1] >= 1990 && +m[1] <= 2035) && !V9.rows.some(function (r) { return String(r[0]) === m[1]; })) return answer('출품번호 ' + m[1] + ' 희망가');
    if (/유찰\s*(?:재고|차)/.test(x) && (m = x.match(/(\d{1,2}\/\d{1,2})\s*(?:경매\s*)?(?:의\s*|기준\s*)?/)) && m[1] === ld) return answer(x.replace(m[0], '').trim());
    if (/^\s*(?:그럼\s*)?경매\s*(?:는|은)?\s*다음(?:에|엔|은|번은|번엔)?\s*(?:언제|며칠)/.test(x)) return answer('다음 경매 언제야');
    if (/오토\s*허브/.test(x) && /컴플렉스|콤플렉스|complex|단지/i.test(x) && !/출품|낙찰률|점유율/.test(x)) {
      d = docOf('KAI 라이브 옥션'); t = d ? d.text : ''; i = t.indexOf('\n오토허브 단지 상사'); if (i < 0) return null; t = t.slice(i, i + 900);
      var a = t.match(/오토허브 단지 상사([\d,]+)개소/), b = t.match(/판매 중 재고([\d,]+)대/), c = t.match(/같은 트림 수출 낙찰이 있는 재고([\d,]+)대/), k = t.match(/보유 차종([\d,]+)종/);
      if (!a || !b) return null;
      var dl = (t.split('\n').filter(function (l) { return /나머지 [\d,]+개소 보기/.test(l); })[0] || '').replace(/나머지.*$/, ''), R = [], r, re = /(.+?)([\d,]+)대/g; while ((r = re.exec(dl)) && R.length < 5) R.push([r[1], r[2]]);
      return kp('KAI 라이브 옥션 · 오토허브 Complex', [['오토허브 단지 상사', a[1] + '개소', ''], ['판매 중 재고', b[1] + '대', '']].concat(c ? [['같은 트림 수출 낙찰이 있는 재고', c[1] + '대', '', b[1] + '대 중', 'nt']] : []).concat(k ? [['보유 차종', k[1] + '종', '']] : []), '') + (R.length ? table(['재고가 많은 상사', '재고(대)'], R, { cls: 't2' }) : '') + (/몇\s*개소|몇\s*개|상사(?:는|가|들)?\s*[?？]?$/.test(x) ? '' : '<p class="cbm">차종 · 트림별 재고와 보유 상사는 그 화면에서 이름으로 찾습니다.</p>') + src('KAI 라이브 옥션 재고 선별 오토허브 Complex');
    }
    if (/산식|보정\s*(?:안|없이|하지)/.test(x) && /오차|맞|틀|차이|몇\s*대|어땠|얼마/.test(x) && /낙찰|예상|예측|산식/.test(x) && !/뭐|무엇|설명|방법|어떻게\s*(?:계산|만)|스타팅|시너지|셀카|KAI/i.test(x)) {
      d = docOf('일간보고 예측통계 정기점검'); t = d ? d.text : ''; if (!/혼합 오차 · 산식 오차/.test(t)) return null;
      var av4 = (t.match(/산식 낙찰대수 평균 오차\(최근 4개 회차\)\s*([\d.]+%)/) || [])[1];
      var L = t.split('\n').map(function (l) { var p = l.replace(/\s*·\s*$/, '').split(' · ').map(function (z) { return z.trim(); }); return /^\d+\/\d+$/.test(p[0]) && /^\d+\/\d+$/.test(p[1] || '') && p.length >= 10 ? [p[0], (p[4] || '').replace(/\s*\(잠정\)|\(잠정\)/, ''), (p[5] || '').replace(/\s*(초과|이내)$/, ''), p[9]] : null; }).filter(function (p) { return p && /%/.test(p[3]); });
      if (!L.length) return null;
      var n = Math.min(4, L.length), av = L.slice(0, n).reduce(function (s, p) { return s + Math.abs(+p[3].replace('−', '-').replace(/[+%]/g, '')); }, 0) / n;
      return kp('낙찰대수 예상 · 산식 값과 게시 값의 오차', [['산식 값 오차', L[0][3], '', L[0][0] + ' 회차', 'nt'], ['게시한 예상의 오차', L[0][2], '', L[0][0] + ' 회차 · 예상 / 실제 ' + L[0][1] + '대', 'nt'], ['산식 값 평균 오차', av4 || p1(av), '', '최근 ' + n + '개 회차 · 목표 3% 미만', 'nt']], '+는 실제보다 높게, −는 낮게 예상') + table(['경매일', '게시한 예상의 오차', '산식 값의 오차'], L.map(function (p) { return [p[0], p[2], p[3]]; }), { cls: 't3' }) + src('일간보고 예측통계 정기점검 · 회차별 성적');
    }
    return null;
  }
  function say29(q) {
    var x = String(q || '').trim(), T = KB && KB.tables && KB.tables['매칭테이블 가격 조정 차량'], tm = (qx_matchup_teams(x).length === 1 ? qx_matchup_teams(x)[0] + ' ' : '');
    if (/(?:회의|미팅)\S*\s*(?:에서|때)?\s*(?:나온|나왔던|정한|결정된|했던)\s*(?:과제|얘기|이야기|내용|말|안건)|회의록|회의\s*내용/.test(x) && !/출품|낙찰|실적|매출/.test(x)) return '@회의';
    if (T && T.next && !/지난|직전|저번|공매|KAI|라이브|차종|공급|업체|회원|상사/.test(x)) {
      if (/오더/.test(x) && !/이번|지금|현재/.test(x) && /안\s*(?:지킨|지키는|한|내린)\s*팀|못\s*지킨\s*팀/.test(x)) return '오더 이행 꼴찌 팀';
      if (/오더/.test(x) && /(?:지킨|지키는|내린)\s*팀/.test(x) && /제일|가장|잘|많이/.test(x) && !/이번|지금|현재/.test(x)) return '오더 이행 1위 팀';
      if (/^(?:오늘|어제|요즘|지금)?\s*희망가\s*(?:많이|얼마나|좀|다)\s*(?:내렸|내린|낮췄)/.test(x)) return '이번 오더 희망가 내림';
      if (/등록(?:된|한)\s*차\S*\s*(?:중|가운데)\S*\s*희망가\s*(?:내린|낮춘)/.test(x)) return tm + '이번 오더 희망가 내린 차';
      if (/오더/.test(x) && !/이행|남은|남았/.test(x) && /몇\s*(?:퍼센트|퍼|%|프로)|잘\s*(?:하고|되고|돼|되)\s*(?:있|가)|어디까지\s*(?:했|됐|왔)|얼마나\s*(?:했|됐|지켰)/.test(x)) return tm + '이번 오더 이행률';
      if (tm && /아직\s*(?:도\s*)?안\s*(?:내린|낮춘)\s*차/.test(x)) return tm + '이번 오더 남은 차';
    }
    if (/(?:지난|직전|저번)\s*오더/.test(x) && /(?:제일|가장)?\s*(잘|못)\s*(?:한|했|지킨)\S*\s*팀/.test(x)) return /못\s*(?:한|했|지킨)/.test(x) ? '오더 이행 꼴찌 팀' : '오더 이행 1위 팀';
    if (/^(?:올해|금년|이번\s*해)\s*마지막\s*경매\s*(?:목표|예상|출품\s*예상|낙찰\s*예상)/.test(x) && T && T.next) { var z = new Date(Date.now() + 9 * 36e5), y = z.getUTCFullYear(), n = T.next.split('/'); if (+n[0] === 12 && new Date(Date.UTC(y, 11, +n[1] + 7)).getUTCFullYear() > y) return '다음 경매 ' + (/목표/.test(x) ? '목표' : '예상'); }
    if (/(?:^|\s)오토\s*허브(?:\s*옥션)?(?=\s|$|[은는이가의])/.test(x)/* 이름에 오토허브가 든 회원사는 그대로 */ && /지난\s*주|이번\s*주|최근|직전/.test(x) && /출품|낙찰/.test(x) && !/점유율|경매장|비교|순위/.test(x) && !(function () { try { var h = qx_market_find(x); return h && h.rows.some(function (r) { return /오토허브/.test(r[0]); }); } catch (e) { return 0; } })()) return x.replace(/오토\s*허브\s*(?:옥션)?/, '코오롱오토옥션');
    return q;
  }
  function answerB(q0) { ST.xq = String(q0); try { var e30 = end30(String(q0 || '')); if (e30) return e30; } catch (e) {}   // 2026-12-16: 앞쪽 규칙에서 바로 답한 질문도 이어 묻기('근거는' 등) 기준으로 남김
    q0 = say29(nextQ(moQ(yoyQ(l26(fluff(q0)))))); { var h30 = ans30(q0); if (h30) return h30; } if (/^@회의$/.test(q0)) return tk('회의 내용은 카봇 자료에 없습니다. 출품 · 낙찰 · 매출이익 같은 숫자와 MATCH-UP 오더 이행은 바로 알려 드립니다.'); if (/오더/.test(q0) && /이번|지금|현재|진행\s*중/.test(q0) || /희망가/.test(q0) && /내(?:린|렸|림|려|리)|낮(?:춘|췄|추|춰)/.test(q0)) { var o30 = null; try { o30 = ordNow9(q0); } catch (e) {} if (o30) { ST.ctx = { q: String(q0) }; return o30; } } if (ST.ctx && /\d\s*[\/월]\s*\d/.test(q0) && /(?:회차|경매)\s*(?:는|결과\s*)?\s*어땠|실시간(?:으로)?\s*(?:팔린|낙찰)/.test(q0)) ST.ctx = null; { var p28 = null; try { p28 = KB && qx_matchup_plan(m26(q0)); } catch (e) {} if (p28) { ST.ctx = { q: String(q0) }; return p28; } } { var p29 = null; try { p29 = plus29(q0); } catch (e) { p29 = null; } if (p29) return p29; } { var a27 = null; try { a27 = ans27(q0); } catch (e) { a27 = null; } if (a27) { if (!/cbtalk/.test(String(a27).slice(0, 40))) ST.ctx = { q: String(q0) }; return a27; } } { var vq = null; try { vq = ansVen(q0); } catch (e) {} if (vq) return vq; } try { var n26 = q1226(q0); if (n26) return n26; } catch (e) {} if ((/연말\s*재고\s*(?:목표|예측|얼마|몇)/.test(q0) || (/연말|월말/.test(q0) && /재고/.test(q0) && /줄여|줄이|줄일/.test(q0))) && !/유찰/.test(q0)) q0 = '월말 재고 예측'; if (/신규\s*회원/.test(q0) && /낙찰\s*(?:을\s*)?시작/.test(q0) && !/이행/.test(q0)) q0 = '회원운영팀 신규 회원 이행률';
    // 2026-12-23 00:41 점검: 비활성 회원사 연락 대수 · 'N월 넷째 주' · 크리스마스 경매 여부
    if (/비활성/.test(q0) && /연락/.test(q0) && /몇|개소|얼마|해야/.test(q0)) q0 = '연락할 비활성 회원사';
    if (/공매/.test(q0) && /매칭/.test(q0) && /몇|개소|얼마/.test(q0) && !/차량|대수|경매|유찰/.test(q0)) q0 = '이번 공매 연락 대상';   // 2026-12-23
    if (/작년|재작년|20\d\d\s*년/.test(q0)) q0 = q0.replace(/(\d{1,2})\s*월\s*(첫|둘|셋|넷|다섯)째?\s*주(?!\s*(?:간|말))/g, function (x, m, k) { return m + '월 ' + ({ '첫': 1, '둘': 2, '셋': 3, '넷': 4, '다섯': 5 })[k] + '주차'; });
    if (/(오늘|내일)\s*(?:은|이|도)?\s*(?:쉬는\s*날|공휴일|휴일|빨간\s*날|출근)/.test(q0) && !/낙찰|출품|실적|결과|매출/.test(q0)) { var hd = new Date(Date.now() + 9 * 36e5 + (/내일/.test(q0) ? 864e5 : 0)), hk = (hd.getUTCMonth() + 1) + '/' + hd.getUTCDate(), hn = { '12/25': '크리스마스', '1/1': '새해 첫날' }[hk], hw = hd.getUTCDay(); return tk((/내일/.test(q0) ? '내일' : '오늘') + '(' + hk + ')은 ' + (hn ? hn + '로 공휴일입니다.' : hw === 0 || hw === 6 ? '주말입니다.' : '평일입니다. 회사 휴무 일정은 경영지원팀 공지를 확인해 주세요.')); }
    if (/(?:크리스마스|성탄절)(?!\s*(?:인데|라서|이라))/.test(q0) && /경매/.test(q0) && !/\d\s*[\/월]\s*\d/.test(String(q0).replace(/12\s*[\/월]\s*25/g, '')) && !/작년|재작년|20\d\d/.test(q0) && !/낙찰|출품|실적|결과|몇\s*대/.test(q0)) return tk('경매는 매주 수요일에 열립니다. 올해 크리스마스(12/25)는 ' + '일월화수목금토'[new Date(new Date().getFullYear(), 11, 25).getDay()] + '요일입니다. 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.');
    if (/(경매|공매)\s*(에서)?만\s*낙찰/.test(q0) && /회원|개소|몇/.test(q0)) { var pc = docOf('매칭테이블 공매 · 경매 같은 사양 비교'), pt = pc ? pc.text : '', p1m = pt.match(/경매만 낙찰 회원사\s*([\d,]+)개소/), p2m = pt.match(/공매 · 경매 둘 다\s*([\d,]+)개소/), p3m = pt.match(/공매만 낙찰 회원사\s*([\d,]+)개소/); if (p1m && p3m) { ST.ctx = { q: String(q0) }; return kp('공매 · 경매 같은 사양을 낙찰받은 회원사', [['경매만 낙찰', p1m[1] + '개소', '', '공매 안내 대상', 'nt'], ['공매 · 경매 둘 다', (p2m ? p2m[1] : '-') + '개소'], ['공매만 낙찰', p3m[1] + '개소']], '2026년 경매와 공매에 나온 같은 사양 기준') + src('MATCH-UP 프로젝트 공매 · 경매 같은 사양 비교'); } }
    try { var dl9 = dayLeft(q0) || dayLeft(m26(q0).replace(/^.{0,20}?(?:인데|하다가|하는데|에|면서|보는데|깨서|안\s*와서|짧게)\s+(?=(?:올해|연말|새해|다음|경매|\d))/, '').replace(/\s*(?:보고\s*(?:싶어|라인에|서에)|궁금해|알려\s*[줘줄주]\S*|좀\s*봐\s*줘).*$/, '')); if (dl9) return dl9; } catch (e) {}
    var fd0 = String(q0).match(/^\s*(\d{1,2})\s*[\/월]\s*(\d{1,2})\s*일?\s*(?:에|은|는)?\s*경매\s*(?:있|하|열|날|맞)/), nw7 = /다음\s*주\s*경매\s*(날짜|언제|며칠|일정|있)/.test(q0);
    if (fd0 || nw7) { var td0 = new Date(), dd0 = fd0 ? new Date(td0.getFullYear(), +fd0[1] - 1, +fd0[2]) : new Date(td0.getFullYear(), td0.getMonth(), td0.getDate() + (10 - (td0.getDay() || 7))); if (nw7 || dd0 >= new Date(td0.getFullYear(), td0.getMonth(), td0.getDate())) return tk('경매는 매주 수요일에 열립니다. ' + (dd0.getMonth() + 1) + '/' + dd0.getDate() + '은 ' + '일월화수목금토'[dd0.getDay()] + '요일' + (dd0.getDay() === 3 ? '이라 경매일입니다.' : '이라 정기 경매일이 아닙니다.') + ' 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.'); }
    // 2026-12-24 13:41 점검: 이번 오더의 팀별 할 일(요청 대상 · 인하 폭 · 회원 부족 나눔 · 모집 후보 상사 · 부재자 입찰 · 확정 시점). 숫자는 MATCH-UP 첫 화면 글에서 읽음
    if (/^\s*(?:다음|이번|올해|내년)?\s*(?:연휴|휴일)\s*일정\S*(?:\s*(?:알려|보여|좀|뭐|있)\S*)*\s*$/.test(q0)) q0 = '수출국 연휴 일정';
    { var ch9 = ansChan(String(q0)); if (ch9) { ST.ctx = { q: String(q0) }; return ch9; } }
    { var ht9 = ansTalk(String(q0)); if (ht9) { ST.ctx = { q: String(q0) }; return ht9; } }
    { var ob9 = ansOrdBand(String(q0)); if (ob9) { ST.ctx = { q: String(q0) }; return ob9; } }
    { var td9 = ansTodo(String(q0)); if (td9) { ST.ctx = { q: String(q0) }; return td9; } }
    // 2026-12-23 사용자 확정: 요청 기한(경매 전날 화요일 낮) · 재출품 확인 전 보류. 대수는 유찰 재고 화면 글에서 읽음
    if ((/요청\s*기한|희망가\S*.{0,12}(?:언제|며칠)\s*까지|언제\s*까지\s*(?:내려|낮춰|낮추|내리|답|회신)/.test(q0) || /보류/.test(q0) && /재출품|가격\s*조정|차량|차\s|대수|몇|요청/.test(q0)) && !/공매|KAI|카이(?!엔)|라이브/i.test(q0)) { var d5 = docOf('매칭테이블 현재 유찰 재고'), t5 = d5 ? d5.text : '', u5 = t5.match(/다음 경매 (\d+\/\d+) · 요청 기한 (\d+\/\d+)\(화\) (?:낮|18시)/), h5 = t5.match(/보류 ([\d,]+)대\(([^()]*?) 재출품 확인 전\)/);
      if (/보류/.test(q0)) { ST.ctx = { q: String(q0) }; return (h5 ? kp('MATCH-UP 재출품 확인 전 보류 차량', [['보류', h5[1] + '대', '', h5[2], 'nt']], '출품 팀이 다음 경매 재출품 여부를 확인하면 요청 희망가가 정해지고 요청 대상에 들어갑니다') : '<p><b>지금 게시된 오더에는 재출품 확인 전 보류 차량이 없습니다.</b></p>') + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
      ST.ctx = { q: String(q0) }; return '<p><b>요청 기한은 ' + (u5 ? u5[2] + '(화) 18시입니다(' + u5[1] + ' 경매 전날).' : '다음 경매 전날(화) 18시입니다.') + '</b></p><p>그때까지 답이나 결과가 없으면 요청 리스트에 기한 지남으로 표시됩니다.</p>' + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
    // 2026-12-28: 경매 고지(침수 · 택시 · 검사 불가 …)가 있는 유찰 차량
    var gz8 = qx_matchup_notice(q0); if (gz8) { ST.ctx = { q: String(q0) }; return gz8; }
    // 2026-12-24: 연락할 비활성 회원사(오더 연락 대상)
    if (/비활성/.test(q0) && /(연락|통화|전화|안내할)/.test(q0.replace(/(?:고객|거래처)?\s*(?:통화|전화)\s*(?:끝나고|하다가|돌리기\s*전에|중인데)/, '')) && !/공매/.test(q0)) { var oq = docOf('매칭테이블 기존 회원 활성화 리스트'), ot = (oq ? oq.text : '').replace(/\s+/g, ' '), o1 = ot.match(/연락할 비활성 회원사 ([\d,]+)개소/), o2 = ot.match(/안내할 차량 ([\d,]+)대/) || ot.match(/비활성 회원사 매칭 재고 ([\d,]+)대/); if (o1) { ST.ctx = { q: String(q0) }; return kp('MATCH-UP 연락할 비활성 회원사', [['연락할 비활성 회원사', o1[1] + '개소']].concat(o2 ? [['안내할 유찰 차량', o2[1] + '대']] : []), '최근 3개월 참여 · 낙찰이 없는 회원 중 회원 부족 차량과 차종 · 연식 · 트림 · 유종이 같은 차를 낙찰받았던 회원사') + qx_matchup_call(oq, q0) + src('MATCH-UP 프로젝트 기존 회원 활성화 리스트'); } }
    // 2026-12-23 저녁: 오더 결과 · 효과(이행하지 않았을 때 → 실제 → 모두 이행했을 때)
    if (/(오더|매치\s*업|match-?up|매칭\s*테이블|희망가\s*조정)\S*\s*(?:의\s*)?(?:결과|효과|성과)|12\s*\/\s*16\s*오더\S*.*(?:내린|낮춘|내림)|(?:지난|직전)\s*오더|남은\s*여지|(?:모두|전부|다|100\s*%)\s*이행(?:했|하면|시)|이행\s*(?:안|하지\s*않)[^?]*몇/i.test(q0) && !/이행률|팀별|시뮬|공매|회원|KPI/i.test(q0)) { var h27 = qx_matchup_past(q0); if (h27) { ST.ctx = { q: String(q0) }; return h27; } var sq = docOf('매칭테이블 오더 시뮬레이션'), sx = (sq ? sq.text : '').replace(/\s+/g, ' ').replace(/(?:내려서 낙찰|가격 조정|더 내릴 차) ?[\d,]+대 › ?/g, '')/* 숫자 카드에 목록 단추가 붙은 표기(2026-12-28) */, s1 = sx.match(/(\d+\/\d+) 오더 · \d+\/\d+ 결과/) || sx.match(/\d+\/\d+ 결과\((\d+\/\d+) 오더\)/), s0 = sx.match(/이행하지 않았을 때 추정 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)%/), s2 = sx.match(/실제 경매 결과 출품 ([\d,]+)대 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)% 대상 ([\d,]+)대 중 ([\d,]+)대 내림(?: · 요청 희망가까지 ([\d,]+)대)?/), s3 = sx.match(/모두 이행했을 때 추정 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)%/), s4 = sx.match(/(?:이행 효과|희망가 내린 효과) \+?([▼\d,]+)대/), s5 = sx.match(/남은 여지 \+?([▼\d,]+)대/);
      if (!s2) { var s9 = sx.match(/실제 경매 결과 출품 ([\d,]+)대 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)% 희망가 내림 [\d.]+%\(([\d,]+) \/ ([\d,]+)대\)/); if (s9) s2 = [s9[0], s9[1], s9[2], s9[3], s9[5], s9[4], '']; }   /* 2026-12-24 화면 문구가 한 줄로 바뀜 */
      if (s1 && s0 && s2 && s3) { ST.ctx = { q: String(q0) }; return kp('MATCH-UP ' + s1[1] + ' 오더 결과', [['이행하지 않았을 때', s0[1] + '대', s0[2] + '%', '추정', 'nt'], ['실제 낙찰', s2[2] + '대', s2[3] + '%', s4 ? '이행 효과 +' + s4[1] + '대' : '', 'nt'], ['모두 이행했을 때', s3[1] + '대', s3[2] + '%', s5 ? '추정 · 남은 여지 +' + s5[1] + '대' : '추정', 'nt']], '가격 조정 대상 ' + s2[4] + '대 중 ' + s2[5] + '대가 희망가를 내림' + (s2[6] ? ' · 요청 희망가까지 ' + s2[6] + '대' : '')) + src('MATCH-UP 프로젝트 오더 성과 · 팀별 실행과 결과'); } }
    // 2026-12-23 02:41 점검: MATCH-UP 다음 경매 등록 현황(이미 내림 · 남은 조정 · 출품취소 · 반출)
    if (/희망가\S*\s*(?:더\s*|오히려\s*)?올린|(?:이미|벌써)\s*(?:희망가\S*\s*)?내린|이미\s*내림|남은\s*조정|희망가\s*내림\s*(?:몇|대수|현황)|^(?!.*(?:회차|이행|\d\s*\/\s*\d|\d월)).*희망가\S*\s*(?:내린|낮춘)\s*(?:차|차량)\S*\s*(?:몇|대수)|오더\s*(?:진행|등록)\s*(?:상황|현황|몇)|(?:출품\s*취소|반출)\S*\s*(?:차|차량|재고|대수)?\s*(?:몇|대수|얼마|있)/.test(q0) && !/공매|회차별|낙찰\s*취소/.test(q0)) { var rd = docOf('매칭테이블 현재 유찰 재고'), rt = (rd ? rd.text : '').replace(/유찰 차량\s*([\d,]+)대\s*· (\S+) 기준 남은\s*[\d,]+대\s*\(반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 제외\)/g, '유찰 재고 $1대($2 기준 반출 $3대 · 출품취소 $4대 포함)'), r1 = rt.match(/이미 내림 ([\d,]+)대 · (?:남은 조정|요청 희망가 초과) ([\d,]+)대(?:\(희망가 올림 ([\d,]+)대\))?(?: · (\S+) 출품취소 ([\d,]+)대)?(?: · 반출 [\d,]+대)?(?: · 기준 낙찰가 \+5% 이내 ([\d,]+)대\(요청 없음\))?\s*(?:\S+ 경매 전 · )?(\d+\/\d+ \d+:\d+) 등록(?: 자료)? 기준/), r2 = rt.match(/유찰 재고 ([\d,]+)대\((\S+) 기준 반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 포함\)/), rc = rt.match(/전체 가격 조정 (?:(?:차량|오더) )?([\d,]+)대/), rq5 = rt.match(/요청 대상 ([\d,]+)대 · 남은 ([\d,]+)대/) || rt.replace(/\s+/g, ' ').match(/요청 대상 ([\d,]+)대 · .{0,60}?제외.{0,220}?남은 ([\d,]+)대/);
      // 2026-12-23 오더 고정: 오더 대수는 그대로 두고 진행만 따로(화면 글 '희망가 내림 N대 · 출품취소 N대 · 반출 N대 · 남은 조정 N대')
      var sk5 = (rt.match(/요청 제외 ([\d,]+)대/) || [])[1], rn = rt.match(/희망가(?:까지)? 내림 ([\d,]+)대 · 출품취소 ([\d,]+)대 · 반출 ([\d,]+)대(?: · 요청 제외 [\d,]+대(?:\(그중 희망가 올림 [\d,]+대\))?)? · 남은(?: 조정)? ([\d,]+)대(?:\(그중 (?:일부만 내림 [\d,]+대)?(?: · )?(?:희망가 올림 ([\d,]+)대)?\))?\s*(\d+\/\d+) 경매 · (\d+\/\d+ \d+:\d+) 등록(?: 자료)? 기준/), ro = rt.match(/(\d+\/\d+) (?:경매 (?:기준 )?)?오더(?:\((?:당일 집계|진행 중)\))? · (\d+\/\d+) (?:경매까지 고정|결과로 집계)/);
      // 2026-12-23 저녁: 새 오더가 막 나와 다음 경매 등록 자료가 없을 때 = 새 오더 대상 + 직전 오더 결과
      var rw = !rn && rt.match(/(\d+\/\d+) 경매 등록 자료가 들어오면/); if (rw) { var kq = docOf('매칭테이블 오더 차량 KPI'), kt = (kq ? kq.text : '').replace(/\s+/g, ' '), k1 = kt.match(/(\d+\/\d+) 오더 · (\d+\/\d+) 결과/) || (function (z) { return z && [z[0], z[2], z[1]]; })(kt.match(/(\d+\/\d+) 결과\((\d+\/\d+) 오더\)/)), k2 = kt.match(/대상 ([\d,]+)대 중 ([\d,]+)대 내림(?:.{0,80}?재출품 안 함(?:\(출품취소 · 반출\))? ([\d,]+)대)?/), k3 = (function () { var re = /요청 희망가까지 ([\d,]+)대\(([\d.]+)%\)/g, z; while (k2 && (z = re.exec(kt))) if (Math.abs(fNum(z[1]) / fNum(k2[1]) * 100 - +z[2]) < 0.06) return z; return null; })(), tg = (rt.match(/요청 대상 ([\d,]+)대/) || [])[1]; ST.ctx = { q: String(q0) };
        return kp('MATCH-UP ' + (ro ? ro[1] + ' 오더' : '새 오더') + ' · 아직 ' + rw[1] + ' 경매 등록 자료 없음', [['요청 대상', (tg || '-') + '대', '', '희망가 조정 요청', 'nt']].concat(k2 && k1 ? [[k1[1] + ' 오더에서 내림', k2[2] + '대', '', '대상 ' + k2[1] + '대 중', 'nt']] : []).concat(k3 && k1 ? [['요청 희망가까지', k3[1] + '대', k3[2] + '%', k1[2] + ' 결과', 'nt']] : []).concat(k2 && k2[3] && k1 ? [['재출품 안 함', k2[3] + '대', '', '출품취소 · 반출', 'nt']] : []), rw[1] + ' 경매 등록 자료가 들어오면 새 오더에서 내린 차량 · 출품취소 · 반출 대수를 셉니다') + src('MATCH-UP 프로젝트 가격 조정 필요 재고 · 오더 성과'); }
      if (rn) { ST.ctx = { q: String(q0) }; return kp('MATCH-UP ' + (ro ? ro[1] + ' 오더 · ' : '') + '가격 조정 ' + (rc ? rc[1] + '대' : '') + (rq5 ? ' · 요청 대상 ' + rq5[1] + '대 · 남은 ' + rq5[2] + '대' : '') + ' · ' + rn[6] + ' 경매 등록 현황', [['희망가 내림', rn[1] + '대', '', '요청 희망가 이하로 등록', 'nt'], ['남은 조정', rn[4] + '대', '', rn[5] ? '그중 희망가 올림 ' + rn[5] + '대' : '더 내려야 하는 차량', 'nt'], ['출품취소', rn[2] + '대', '', rn[6] + ' 경매', 'nt'], ['반출', rn[3] + '대', '', '', 'nt']].concat(sk5 ? [['요청 제외', sk5 + '대', '', '요청에서 뺀 차량', 'nt']] : []), (ro ? '오더 대수는 ' + ro[2] + ' 경매까지 고정 · ' : '') + rn[7] + ' 등록 기준') + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
      if (r1 || r2) { var kc = []; if (r1) { kc.push(['이미 내림', r1[1] + '대', '', '요청 희망가 이하로 등록', 'nt'], ['남은 조정', r1[2] + '대', '', (r1[3] ? '그중 희망가 올림 ' + r1[3] + '대' : '더 내려야 하는 차량'), 'nt']); if (r1[5]) kc.push(['출품취소', r1[5] + '대', '', r1[4] + ' 경매', 'nt']); if (r1[6]) kc.push(['요청 없음', r1[6] + '대', '', '희망가가 기준 낙찰가 +5% 이내', 'nt']); } if (r2) kc.push(['반출(유찰 매칭 현황)', r2[3] + '대', '', '유찰 재고 ' + r2[1] + '대 중 · 출품취소는 ' + r2[4] + '대', 'nt']); ST.ctx = { q: String(q0) }; return kp('MATCH-UP 가격 조정 ' + (rc ? rc[1] + '대' : '') + ' · 다음 경매 등록 현황', kc, (r1 ? r1[7] + ' 등록 기준' : r2[2] + ' 기준')) + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); } }
    var qs = String(q0 || '').trim();
    // 2026-12-16 KAA Bot 점검: 코인중 재고 대수(김포점 제외) · 원본 대수
    if (/코인중/.test(qs) && /재고|김포/.test(qs) && (/몇|대수|얼마|빼고|제외|전체/.test(qs) || /^\s*(KAI|카이(?!엔))?\s*(라이브\s*옥션)?\s*코인중\s*재고\s*[?？.]*\s*$/i.test(qs)) && !/유찰/.test(qs)) { var d0 = docOf('KAI 라이브 옥션'), L0 = d0 ? d0.text.split('\n').map(function (l) { return l.trim(); }) : [], lc = L0.filter(function (l) { return /^코인중 재고\s*\([^()]+ 제외\)[\d,]+대$/.test(l); })[0]; if (lc) { var nc = +lc.replace(/^.*\)/, '').replace(/\D/g, ''), ex = lc.match(/\(([^()]+) 제외\)/)[1], dt = ((d0.text.match(/코인중 어드민 재고 목록\((\d+\/\d+) 기준\)/) || [])[1]) || ''; { var rr = kp('KAI 라이브 옥션 · 코인중 재고', [[ex + ' 제외', n0(nc) + '대']], (dt ? dt + ' 기준 ' : '') + '코인중 재고 목록에서 ' + ex + ' 재고와 다른 재고 탭에 이미 있는 차를 뺀 대수') + src('KAI 라이브 옥션 코인중 재고 탭'); ST.ctx = { q: qs }; return rr; } } }
    var c0 = ST.ctx, r = answerX(q0); if (typeof r === 'string' && /유찰 재고|가격 조정|희망가/.test(r)) r = r.replace(/낙찰가 중앙값/g, '기준 낙찰가').replace(/중앙값 대비/g, '기준 낙찰가 대비');   // 2026-12-22 판정 기준 변경(비슷한 차 1대)
    // 2026-12-16 KAA Bot 점검: 경매가 끝난 날(일보가 경매일 판)에 '다음 경매 예상'을 물으면 끝난 회차 결과임을 먼저 알림
    try { if (/다음\s*(경매|회차)|다음\s*주/.test(qs) && /예상|예측|전망|출품|몇\s*대/.test(qs) && !/가격\s*조정|오더|공매|희망가|재고/.test(qs)) { var DL = linesOf('일간보고'), hd = DL.filter(function (l) { return /경매일 \d+\/\d+/.test(l); })[0] || '';
      if (DL.some(function (l) { return /확정\(경매일\)|낙찰대수\s*\(경매일\)/.test(l); }) && hd) { var m = hd.match(/경매일 (\d+)\/(\d+)/), ra0 = repAuc(), dt = new Date(Date.UTC(ra0 ? ra0.y : kst().y, +m[1] - 1, +m[2] + 7));
        r = tk(m[1] + '/' + m[2] + ' 경매는 이미 끝났습니다. 아래는 그 회차 결과이고, 다음 경매(' + (dt.getUTCMonth() + 1) + '/' + dt.getUTCDate() + ') 출품 등록 현황과 예상은 다음 날 일간보고부터 나옵니다.') + r; } } } catch (e) {}
    try { if (ST.ctx === c0 && qs.length >= 2 && !BASQ.test(qs) && !/^(안녕|하이|hi|hello)/i.test(qs)) ST.ctx = { q: qs }; } catch (e) {}
    return r;
  }
  // 2026-12-16 08시 점검: KAI 라이브 옥션 수출업체별 조건 일치 · 확인 필요 · 일부 불일치 대수
  function kaiCo(q) {
    var d = docOf('KAI 라이브 옥션'); if (!d) return null;
    var L0 = d.text.split('\n').map(function (l) { return l.trim(); });
    if (/kai|라이브\s*옥션|오토셀카|카모두/i.test(q)) {
      // 2026-12-17 KAA Bot 점검: KAI 유찰 보관 재고 · 경매 후 선택 차량 남은 재고
      if (/유찰\s*보관|보관\s*(?:중인\s*)?재고|유찰.{0,14}국내\s*경매/.test(q)) { var kk = KB.tables['KAI 유찰 보관 재고'], k0 = kk && kk.rows[0]; if (k0) return kp('KAI 라이브 옥션 · 유찰 보관 재고', [['유찰 보관 재고', n0(k0[0]) + '대'], ['라이브 옥션 유찰', n0(k0[1]) + '대'], ['그 뒤 국내 경매 낙찰', n0(k0[2]) + '대', '', k0[3] ? (+k0[3].slice(5, 7)) + '/' + (+k0[3].slice(8, 10)) + ' 경매' : '', 'nt']], '라이브 옥션에 올렸다가 유찰된 차 중 국내 경매에서 낙찰되지 않은 차') + src('KAI 라이브 옥션 재고 선별 · 유찰 보관 재고'); if (d.text.indexOf('유찰 보관 재고가 없습니다') >= 0) return kp('KAI 라이브 옥션 · 유찰 보관 재고', [['유찰 보관 재고', '0대']], '선택 · 저장한 차를 KAI 라이브 옥션(수출)에 올린 뒤 매주 월요일 결과에서 유찰된 차가 여기에 모입니다') + src('KAI 라이브 옥션 재고 선별'); }
      if (/경매\s*후|남은\s*재고/.test(q)) { var la = L0.filter(function (l) { return /^\d{1,2}\/\d{1,2} 저장 선택 차량[\d,]+대$|^\d{1,2}\/\d{1,2} 경매 낙찰\(후상담 포함\)[\d,]+대$|^라이브 옥션 판매[\d,]+대$|^남은 재고\((?:판매 · )?낙찰 · 반출 제외\)[\d,]+대$|^그중 \d{1,2}\/\d{1,2} 유찰[\d,]+대$/.test(l); });
        if (la.length >= 3) return kp('KAI 라이브 옥션 · 경매 후 선택 차량', la.map(function (l) { var m = l.match(/^(.*?)([\d,]+대)$/); return [m[1], m[2]]; }), '저장한 선택 차량 중 라이브 옥션 판매 · 경매 낙찰 · 반출된 차를 뺀 남은 재고') + src('KAI 라이브 옥션 재고 선별 · 경매 후 선택 차량'); }
      if (/선택\s*(한\s*)?차/.test(q)) { var ls = L0.filter(function (l) { return /^선택 차량\d+$/.test(l); })[0]; if (ls) return kp('KAI 라이브 옥션 · 선택 차량', [['선택 차량', n0(+ls.replace(/\D/g, '')) + '대']], '수출팀이 체크한 차(링크를 연 모든 사람이 함께 봄)') + src('KAI 라이브 옥션 재고 선별'); }
      if (/오토셀카|카모두/.test(q) && /몇|대수|재고|얼마/.test(q)) { var lo = L0.filter(function (l) { return /^코오롱오토셀카 재고\s*\(사고 이력 제외\)[\d,]+대 \/ [\d,]+대$/.test(l); })[0]; if (lo) { var mo = lo.match(/([\d,]+)대 \/ ([\d,]+)대/); return kp('KAI 라이브 옥션 · 코오롱오토셀카 재고', [['사고 이력 제외', mo[1] + '대'], ['전체 목록', mo[2] + '대']], '카모두 오토허브 매물 · 골격판금 차는 뺌') + src('KAI 라이브 옥션 재고 선별'); } }
      if (/통합\s*선별|순위/.test(q) && /1\s*위|일\s*위|1등|맨\s*위/.test(q)) { var l1 = L0.filter(function (l) { return /^1위\S/.test(l); })[0]; if (l1) return '<p><b>KAI 통합 선별 순위 1위</b></p>' + lst([{ l: l1.replace(/^1위/, '1위 · ').replace(/스타팅 프라이스/, ' · 스타팅 프라이스 '), d: 'KAI 라이브 옥션 재고 선별' }]); }
    }
    var R = []; L0.forEach(function (l) { var m = l.match(/^(.+?)(\d+)조건 일치(\d+)확인 필요(\d+)일부 불일치$/); if (m) R.push([m[1], +m[2], +m[3], +m[4]]); });
    if (!R.length) return null;
    var qn = q.replace(/\s/g, ''), hit = R.filter(function (r) { return qn.indexOf(r[0].replace(/\s/g, '')) >= 0; })[0];
    if (hit) return kp('KAI 라이브 옥션 · ' + hit[0], [['조건 일치', n0(hit[1]) + '대'], ['확인 필요', n0(hit[2]) + '대'], ['일부 불일치', n0(hit[3]) + '대']], '조건 일치 = 업체가 말한 조건을 모두 맞춘 유찰 재고 차') + src('KAI 라이브 옥션 재고 선별 · 수출업체별 맞는 차');
    if (/kai|라이브\s*옥션/i.test(q) && /업체별|수출\s*업체|바이어별/.test(q) && /조건|일치|맞는/.test(q)) return '<p><b>KAI 라이브 옥션 · 수출업체별 맞는 차</b></p>' + table(['수출업체', '조건 일치 (대)', '확인 필요 (대)', '일부 불일치 (대)'], R.slice().sort(function (a, b) { return b[1] - a[1]; }), null) + src('KAI 라이브 옥션 재고 선별');
    return null;
  }
  // 2026-12-29: 진행 중인 오더의 이행(지난 오더 결과로 답하던 것) · 일부만 내린 차 · 팀별 등록 전 차
  function ordNow9(q) {
    var T = KB && KB.tables && KB.tables['매칭테이블 가격 조정 차량']; if (!T || !T.next) return null;
    q = String(q).replace(/\s*어떻게\s*(?:되었|됐|되|돼|된)[가-힣]*(?=\s|[?？.!]|$)/g, '');   // 2026-12-30 끝에 붙는 '어떻게 됐어 · 어떻게 돼'
    var hn9 = /희망가/.test(q) && /내(?:린|렸|림|려|리)|낮(?:춘|췄|추|춰)/.test(q) && /이번|오늘|지금|현재|어제/.test(q) && !/얼마나?\s*(?:내려야|낮춰야)|내려야|낮춰야|내리면|낮추면/.test(q), hw9 = /희망가/.test(q) && /안\s*(?:내(?:려|린|리|렸)|낮(?:춘|춰|추|췄))/.test(q) && qx_matchup_teams(q).length === 1, hq9 = /요청\s*희망가까지/.test(q) && /비율|몇|얼마|퍼센트|프로|%/.test(q);   // 2026-12-30 06:41 점검
    if (/공매|KAI|카이(?!엔)|라이브|지난|직전|저번|이전\s*오더|12\s*\/\s*16|차종|공급|확보|회원|상사|출품번호|회차별|추이|시뮬|효과|업체|목표|낙찰|팔|뜻|의미|기준이?\s*(?:뭐|무엇)|어떻게|왜/i.test(hw9 ? q.replace(/왜/g, '') : q)) return null;
    var od = String(T.last).split('/'), dt = q.match(/(\d{1,2})\s*[\/월]\s*(\d{1,2})/); if (dt && (+dt[1] !== +od[0] || +dt[2] !== +od[1])) return null;
    var al = /(?:가격|희망가)\s*조정/.test(q) && /이미\s*(?:내린|내렸|낮춘)|(?:내린|내렸)\S*\s*(?:차|차량)?\S*\s*몇\s*대/.test(q), now = al || hn9 || hw9 || hq9 || /이번|지금|현재|진행\s*중/.test(q) || !!dt, od9 = al || hn9 || hw9 || hq9 || /오더/.test(q), TL = qx_matchup_teams(q), one = TL.length === 1 ? TL[0] : '';
    var pt = /일부만?\s*(?:내린|내림|내렸)|조금만?\s*(?:내린|내렸)|덜\s*내린/.test(q), rg = one && /등록\s*전|등록\s*안\s*(?:된|한)|미등록/.test(q), im = now && od9 && /이행|요약|현황|진행\s*(?:상황|중)|(?:진척|달성)|희망가\s*내림|내림\s*비율|(?:희망가\S*\s*)?(?:내린|내렸|낮춘|낮췄)/.test(q) || hw9 || hq9 || hn9, lf = now && !hw9 && od9 && /남은|남았|안\s*내린/.test(q); if (lf && /안\s*(?:내린|낮춘)/.test(q) && !/팀(?!장)/.test(q)) im = false;
    if (!(pt || rg || im || lf)) return null;
    if (!T.at) {   // 2026-12-30: 경매일 저녁부터 다음 등록 자료가 들어오기 전. 이행 대신 새 오더의 대상 대수를 답함
      var t0 = qx_matchup_D('첫 화면'), h0 = t0.match(/이번 오더\((\d+\/\d+)\)/); if (!h0 || h0[1] !== T.last) return null;
      if (hn9 || pt || im || lf) { var h9 = answer('이번 오더 ' + (one ? one + ' ' : '팀별 ') + '몇 대'); if (typeof h9 === 'string' && /희망가 조정 요청 대상/.test(h9)) return '<p><b>' + T.next + ' 경매 등록 자료가 아직 없어 ' + (pt ? '일부만 내린' : '내린') + ' 차는 셀 수 없습니다.</b> 등록 자료가 들어오면 차마다 셉니다. 지금 요청한 대수는 아래와 같습니다.</p>' + h9; }
      var N0 = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'].map(function (n) { return [n, T.rows.filter(function (r) { return r[3] === n; }).length]; }).filter(function (r) { return r[1] && (!one || r[0] === one); }), n9 = N0.reduce(function (a, r) { return a + r[1]; }, 0), v0 = function (re) { var m = t0.match(re); return m ? m[1] : ''; }, sf = v0(/공급 부족 ([\d,]+)종/), mb0 = v0(/회원 부족 ([\d,]+)대/), st0 = v0(/차량 상태 확인 ([\d,]+)대/), du0 = v0(/(\d+\/\d+\([월화수목금토일]\) \d+시)까지/); if (!n9) return null;
      return kp((one ? one + ' · ' : '') + T.last + ' 오더 희망가 조정 요청 대상 ' + n0(n9) + '대', [['희망가 조정 요청 대상', n0(n9) + '대', '', T.next + ' 경매 등록 자료가 들어온 뒤부터 내린 대수를 셈', 'nt']].concat(sf ? [['공급 부족 차량 확보', sf + '종', '', '영업팀 공통', 'nt']] : [], !one && mb0 ? [['회원 부족', mb0 + '대', '', '회원운영팀', 'nt']] : [], !one && st0 ? [['차량 상태 확인', st0 + '대', '', '경매운영팀', 'nt']] : []), du0 ? '요청 기한 ' + du0 + ' · ' + T.next + ' 경매 뒤 결과 집계' : T.next + ' 경매 뒤 결과 집계') + (one ? '' : table(['팀', '희망가 조정 요청 대상(대)'], N0)) + src('MATCH-UP 프로젝트 팀 관제 · 가격 조정 필요 재고'); }
    var tx = qx_matchup_D('첫 화면'), sg = tx.slice(Math.max(0, tx.indexOf('희망가 조정 요청'))), TN = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'].map(function (n) {
      var R = T.rows.filter(function (r) { return r[3] === n; }), L = R.filter(function (r) { return r[10] === '남은 대상'; }), D = R.filter(function (r) { return r[10] === '요청 희망가까지 내림'; }), P = L.filter(function (r) { return r[9] != null && r[9] !== '' && r[9] < r[5]; }), B = L.filter(function (r) { return r[9] == null || r[9] === ''; });
      var m = sg.match(new RegExp(n.replace(/[()]/g, '\\$&') + ' ([\\d,]+)대 남은 ([\\d,]+)대')); return { n: n, q: m ? qx_matchup_n(m[1]) : 0, l: L.length, d: D.length, p: P.length, b: B.length, w: L.reduce(function (a, r) { return a + (+r[7] || 0); }, 0) }; });
    if (TN.some(function (t) { return !t.q; })) return null;
    var su = function (k, A) { return A.reduce(function (a, t) { return a + t[k]; }, 0); }, A = one ? TN.filter(function (t) { return t.n === one; }) : TN; if (!A.length) return null;
    var Q = su('q', A), S9 = src('MATCH-UP 프로젝트 팀 관제 · 가격 조정 필요 재고'), cap = T.last + ' 오더 · ' + T.at + ' 등록 자료 기준 · ' + T.next + ' 경매 뒤 결과 집계', hd = one ? one + ' · ' : '', p9 = function (a) { return p1(a / Q * 100); };
    var tb = one ? '' : table(['팀', '요청 대상(대)', '요청 희망가까지 내림(대)', '일부만 내림(대)', '등록 전(대)', '남은 대상(대)'], TN.map(function (t) { return [t.n, t.q, t.d, t.p, t.b, t.l]; }));
    if (pt) return kp(hd + '일부만 내린 차량 ' + n0(su('p', A)) + '대', [['일부만 내림', n0(su('p', A)) + '대', '', '희망가를 내렸지만 요청 희망가보다 높은 차량', 'nt'], ['남은 대상', n0(su('l', A)) + '대', '', '일부만 내린 차량 포함', 'nt'], ['요청 희망가까지 내림', n0(su('d', A)) + ' / ' + n0(Q) + '대']], cap) + tb + S9;
    if (rg) return kp(one + ' · 등록 전 ' + n0(su('b', A)) + '대', [['등록 전', n0(su('b', A)) + '대', '', '희망가 조정 요청 대상 중 ' + T.next + ' 경매에 아직 등록되지 않은 차량', 'nt'], ['남은 대상', n0(su('l', A)) + '대', '', '요청 대상 ' + n0(Q) + '대 중', 'nt']], cap) + S9;
    if (lf && !im) return kp(hd + T.last + ' 오더 남은 대상 ' + n0(su('l', A)) + '대', [['남은 대상', n0(su('l', A)) + '대', '', '요청 대상 ' + n0(Q) + '대 중', 'nt'], ['그중 일부만 내림', n0(su('p', A)) + '대'], ['그중 등록 전', n0(su('b', A)) + '대'], ['요청 희망가까지 내림', n0(su('d', A)) + '대']], cap) + tb + S9;
    if (!one && /팀/.test(q) && /제일|가장|잘|많이|높은|1\s*위|어느|어떤|꼴찌|낮은|못|적게|안\s*내린/.test(q)) { var W9 = TN.slice().sort(function (a, b) { return (b.d + b.p) / b.q - (a.d + a.p) / a.q; }), lo9 = /꼴찌|낮은|못|적게|안\s*내린/.test(q), t9 = lo9 ? W9[W9.length - 1] : W9[0]; return kp(T.last + ' 오더 희망가 내림 비율이 가장 ' + (lo9 ? '낮은' : '높은') + ' 팀 · ' + t9.n + ' ' + p1((t9.d + t9.p) / t9.q * 100), [['희망가 내림', p1((t9.d + t9.p) / t9.q * 100), n0(t9.d + t9.p) + ' / ' + n0(t9.q) + '대', '조금이라도 내린 차량', 'nt'], ['요청 희망가까지 내림', p1(t9.d / t9.q * 100), n0(t9.d) + ' / ' + n0(t9.q) + '대'], ['5개 팀 합계', p9(su('d', A) + su('p', A)), n0(su('d', A) + su('p', A)) + ' / ' + n0(Q) + '대']], cap) + tb + S9; }
    return kp(hd + T.last + ' 오더 이행(진행 중)', [['희망가 내림', p9(su('d', A) + su('p', A)), n0(su('d', A) + su('p', A)) + ' / ' + n0(Q) + '대', '조금이라도 내린 차량', 'nt'], ['요청 희망가까지 내림', p9(su('d', A)), n0(su('d', A)) + ' / ' + n0(Q) + '대', '', 'nt'], ['남은 대상', n0(su('l', A)) + '대', '', '일부만 내림 ' + n0(su('p', A)) + '대 · 등록 전 ' + n0(su('b', A)) + '대', 'nt']], cap) + tb + S9;
  }
  // 2026-12-22 점검: 매칭테이블 이행률 · 시뮬레이션, KAI 판매 결과 · 조회 국가
  function mtNew(q) {
    if (!KB || !KB.tables) return null; var T, R, pc = function (a, b) { return b ? p1(a / b * 100) : '-'; };
    if (/(kai|카이(?!엔)|라이브\s*옥션)/i.test(q)) {
      if (/조회|본\s*사람/.test(q) && (T = KB.tables['KAI 조회 국가'])) { var kr = T.rows.filter(function (r) { return q.indexOf(r[0]) >= 0; })[0]; if (kr) return kp('KAI 라이브 옥션 · ' + kr[0] + ' 조회', [['조회 사용자', n0(kr[1]) + '명', '', '', 'nt'], ['조회 차량', n0(kr[2]) + '대', '', '', 'nt']], '') + src(T.desc); }   // 2026-12-22 22:41 나라 하나를 집으면 그 나라만
      if (/조회|나라|국가|본\s*사람/.test(q) && !/업체/.test(q) && (T = KB.tables['KAI 조회 국가'])) return '<p><b>KAI 라이브 옥션 · 조회 국가 ' + T.rows.length + '개국 · 해외 활성 사용자 ' + n0(T.rows.reduce(function (a, r) { return a + r[1]; }, 0)) + '명</b></p>' + table(['국가', '조회 사용자 (명)', '조회 차량 (대)'], T.rows, null) + src(T.desc);
      if (/팔렸|팔린|팔았|판매|결과|유찰/.test(q) && !/유찰\s*(보관|재고)|업체|조건/.test(q) && (T = KB.tables['KAI 결과'])) { R = T.rows[0]; return kp('KAI 라이브 옥션 · 결과', [['올린 차량', n0(R[0]) + '대'], ['판매', n0(R[1]) + '대'], ['유찰', n0(R[2]) + '대'], ['판매율', pc(R[1], R[0])]]) + src(T.desc); }
    }
    if (/오더\s*대로|오더\s*시뮬|시뮬레이션|모두\s*(내렸|따랐)/.test(q) && (T = KB.tables['매칭테이블 시뮬레이션'])) return '<p><b>MATCH-UP 시뮬레이션 · 가격 조정 대상이 모두 희망가를 내렸다면</b></p>' + table(['구분', '추가 낙찰 추정 (대)', '가격 조정 대상 (대)', '희망가 내림 (대)', '실제 낙찰 (대)'], T.rows.map(function (r) { return [r[0], '+' + n0(r[4]), n0(r[1]), n0(r[2]), n0(r[3])]; }), null) + src(T.desc);
    if (((/이행\s*(률|율)|이행\s*(했|실적|결과|몇)/.test(q) && /회원/.test(q)) || /회원\s*(활성화|신규)?\s*이행|(기존|비활성)\s*회원사?\s*(다시|재)\s*(낙찰|활성)|활성화\s*(률|율|실적)/.test(q)) && (T = KB.tables['매칭테이블 회원운영 이행률'])) {
      var Z = T.rows, mz = q.match(/(\d{1,2})\s*[\/월]\s*(\d{1,2})/), zd = mz ? (+mz[1]) + '/' + (+mz[2]) : Z[Z.length - 1][0], z = Z.filter(function (r) { return r[0] === zd; })[0]; if (!z) return '<p><b>' + esc(zd) + ' 회차 회원운영팀 이행률은 게시 자료에 없습니다.</b></p>' + src(T.desc);
      return kp('회원운영팀 이행률 · ' + z[0] + ' 회차', [['비활성 회원사 활성 전환', pc(z[2], z[1]), z[2] + ' / ' + z[1] + '개소', '낙찰 ' + n0(z[3]) + '대', 'nt'], ['신규 회원', pc(z[5], z[4]), z[5] + ' / ' + z[4] + '개소', '낙찰 시작 · 이번 회차 ' + n0(z[6]) + '대', 'nt']]) + table(['회차', '활성 전환 (%)', '낙찰 / 비활성 (개소)', '신규 이행률 (%)', '낙찰 시작 / 등록 (개소)'], Z.slice().reverse().map(function (r) { return [r[0], pc(r[2], r[1]).replace('%', ''), r[2] + ' / ' + r[1], pc(r[5], r[4]).replace('%', ''), r[5] + ' / ' + r[4]]; }), null) + src(T.desc); }
    if (/이행\s*(률|율)|이행\s*(했|실적|결과|몇)|오더\s*이행|희망가\s*내림\s*비율/.test(q) && !/출품\s*구조/.test(q) && (T = KB.tables['매칭테이블 이행률'])) {
      var L = T.rows[T.rows.length - 1][0], m = q.match(/(\d{1,2})\s*[\/월]\s*(\d{1,2})/), d = m ? (+m[1]) + '/' + (+m[2]) : L, RS9 = T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }), od9 = m && new RegExp('^\\s*일?\\s*(?:경매\\s*)?오더').test(q.slice(m.index + m[0].length)); if (!m && RS9.length > 1 && /(?:지난|직전)\s*오더/.test(q)) d = L; if (od9) { var i9 = RS9.indexOf(d); if (i9 >= 0 && i9 < RS9.length - 1) d = RS9[i9 + 1]; else if (i9 === RS9.length - 1) return '<p><b>' + esc(d) + ' 오더는 진행 중입니다.</b></p><p>이행률은 다음 경매가 끝난 뒤 집계합니다. 직전 오더 결과는 "지난 오더 이행률"로 물어보세요.</p>' + src(T.desc); } var po9 = RS9[RS9.indexOf(d) - 1]; R = T.rows.filter(function (r) { return r[0] === d; }); if (!R.length) return '<p><b>' + esc(d) + ' 회차 이행률은 게시 자료에 없습니다.</b></p><p>최근 8개 회차(' + esc(T.rows[0][0]) + '~' + esc(L) + ')만 있습니다.</p>' + src(T.desc);
      if (/회차별|추이|최근\s*\d+/.test(q)) return '<p><b>MATCH-UP 회차별 이행률(전체)</b></p>' + table(['회차', '공급 부족 이행률 (%)', '8주 평균보다 더 출품 (종)', '희망가 내림 비율 (%)', '희망가 내림 / 대상 (대)'], T.rows.filter(function (r) { return r[1] === '전체'; }).reverse().map(function (r) { return [r[0], p1(r[2] / r[3] * 100).replace('%', ''), r[2] + ' / ' + r[3], r[5] ? p1(r[4] / r[5] * 100).replace('%', '') : '-', r[4] + ' / ' + r[5]]; }), null) + src(T.desc);
      var tm = teamsHit(norm(q)), nm = tm.length === 1 ? tm[0][0] : '', one = nm && R.filter(function (r) { return r[1].indexOf(nm) >= 0 || nm.indexOf(r[1]) >= 0 || (/시너지|인증/.test(nm) && /시너지/.test(r[1])); })[0], g = one || R[0];
      return kp('MATCH-UP ' + (po9 ? po9 + ' 오더 이행률(' + d + ' 결과)' : d + ' 회차 이행률') + (one ? ' · ' + one[1] : ' · 전체'), [['공급 부족 이행률', pc(g[2], g[3]), g[2] + ' / ' + g[3] + '종', '8주 평균(직전 8개 회차)보다 1대 이상 더 초회로 출품한 차종', 'nt'], ['희망가 내림 비율', pc(g[4], g[5]), g[4] + ' / ' + g[5] + '대', '희망가를 내려 다시 출품한 차', 'nt']]) + (one ? '' : table(['팀', '공급 부족 이행률 (%)', '8주 평균보다 더 출품 (종)', '희망가 내림 비율 (%)', '희망가 내림 / 대상 (대)'], R.slice(1).map(function (r) { return [r[1], p1(r[2] / r[3] * 100).replace('%', ''), r[2] + ' / ' + r[3], r[5] ? p1(r[4] / r[5] * 100).replace('%', '') : '-', r[4] + ' / ' + r[5]]; }), null)) + src(T.desc);
    }
    if (/매칭\s*테이블/.test(q) && /최근\s*8?\s*개?\s*회차/.test(q) && /출품|낙찰/.test(q) && !/재고|부족|조정|팀/.test(q)) { var L8 = rounds().slice(-8), B8 = sum(L8); return kp('최근 8개 회차 출품 · 낙찰', [['출품', n0(B8.n) + '대'], ['낙찰', n0(B8.w) + '대'], ['낙찰률', p1(B8.p)]]) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값, 매칭테이블 기본 기간)'); }
    // 분기 · 반기 유찰 대수 · 유찰률(회차 합)
    if (/유찰/.test(q) && /[1-4]\s*분기|상반기|하반기/.test(q) && !teamsHit(norm(q)).length && !/재고|판정|차종|공매|팀별|팀\s*순위|비교|대비|회원|(?:분기|반기).*(?:분기|반기)/.test(q)) {
      var ym = q.match(/(20\d\d)\s*년/), yy = ym ? +ym[1] : /작년|전년|지난해/.test(q) ? +lastDate().slice(0, 4) - 1 : 0, sp = span(q, { year: yy }), rs = sp && !sp.rs ? spanRows(sp) : []; if (rs.length) { var A = sum(rs); return kp(sp.t + ' 유찰 · ' + rs.length + '개 회차', [['유찰', n0(A.n - A.w) + '대'], ['유찰률', p1((A.n - A.w) / A.n * 100)], ['출품', n0(A.n) + '대'], ['낙찰', n0(A.w) + '대']]) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값, 유찰 = 출품 − 낙찰)'); }
    }
    return null;
  }
  function answerX(q0) {
    q0 = String(q0 || '').replace(/^\s*발표\s*준비\s*(?:하다가|중인데|하면서)\s*/, '').replace(/\s*발표\s*자료에\s*(?:넣을게|쓸게|붙일게)(?:요)?\s*[?？.!]*\s*$/, '');
    try { var on9 = ordNow9(String(q0 || '')); if (on9) return on9; } catch (e) {}
    try { var mn0 = mtNew(String(q0 || '')); if (mn0) return mn0; } catch (e) {}
    q0 = String(q0 || '').replace(/^\s*공매\s*연락\s*돌리기\s*전에?\s*/, '');   // 2026-12-21 말투 앞말
    var kc0 = /조건|일치|맞는\s*차|확인\s*필요|불일치|업체별|kai|라이브\s*옥션|오토셀카|카모두/i.test(String(q0 || '')) ? kaiCo(String(q0 || '')) : null; if (kc0) return kc0;
    if (/(예측|예상).{0,10}(틀려|틀리|틀린|틀렸|빗나|안\s*맞)/.test(String(q0 || '')) && !/팀|회차별|\d{1,2}\s*\/\s*\d{1,2}/.test(String(q0 || ''))) q0 = String(q0).replace(/^.*?(매출\s*이익|낙찰)?.*$/, function (m, a) { return (a || '') + ' 예측 정확도 오차'; });   // 2026-12-16 04시 점검
    q0 = String(q0 || '').replace(/\s*(?:단톡방?|카톡방?|팀방)에\s*(?:올릴게|공유할게|보낼게)(?:요)?\s*[?？.!]*\s*$/, '').replace(/(\d{1,2}\s*\/\s*\d{1,2}[^가-힣]*(?:회차|경매)?\s*(?:출품|낙찰률|낙찰율|낙찰|유찰|결과)(?:\s*대수)?)\s*(?:은|는|이|가)?\s*(?:전주|지난\s*주|직전\s*회차|직전|전\s*회차)\s*(?:대비|보다|랑\s*비교|와\s*비교|비교)/, '$1');   // 2026-12-17: 회차 답이 직전 회차 증감을 함께 보여 줌
    q0 = fluff(q0);
    q0 = String(q0 || '').replace(/(FC|출품\s*전문점|출품\s*전문인)\s*(?:은|는|의)?\s*(출품\s*대행|자사)\s*(?:이|가)?\s*(비중|비율)/gi, '$1 $2 $3').replace(/^\s*보고\s*준비\s*중인데\s*/, '').replace(/^\s*(?:팀\s*)?(?:회의|미팅)\s*(?:끝나고|끝나서|마치고|끝난\s*뒤에?)\s*/, '').replace(/^\s*(?:휴가|연차|퇴근)\s*(?:가기|하기|내기)?\s*전에\s*/, '').replace(/\s*정확한\s*숫자로\s*(?:알려\s*줘|알려\s*주세요)?\s*$/, '').replace(/^\s*운전\s*중(?:이라|인데)?\s*(?:짧게)?\s*/, '').replace(/^\s*(?:거래처|고객사?|업체|상사|딜러)\s*(?:미팅|방문|만나기|상담)\s*(?:전에|전인데|가기\s*전에|중인데|중이라)\s*/, '').replace(/^\s*(?:아침|오전|오후)\s*회의\s*(?:전에|전인데|가기\s*전에)\s*/, '').replace(/^\s*(?:아침|점심|저녁)\s*(?:밥\s*)?(?:먹으면서|먹다가|먹고\s*나서|먹고\s*와서|먹고\s*왔는데|먹는\s*중에)\s*/, '').replace(/^\s*(?:출장|외근|회의)\s*중(?:이라|인데)\s*(?:확인이\s*어려운데|화면을\s*못\s*봐서|잘\s*못\s*보는데)?\s*/, '');   // 2026-12-16 02시 점검: 앞말 떼기
    try { if (carHit(q0) && !(countriesHit(q0) || []).length && /몇\s*대|대수/.test(q0) && /팔렸|팔린|팔았|낙찰|판매/.test(q0) && !/재고|유찰|수출|국가|나라|회원|공매|출품|회차|\d+\s*\/\s*\d+|\d+\s*월/.test(q0)) q0 = q0 + ' 수출';   // 2026-12-17 04:41: 차종 전체 낙찰 대수는 게시 자료에 없어 수출 회원사 낙찰 기준으로 답
    } catch (e) {}
    q0 = String(q0 || '').replace(/^.*(?:연락할|연락\s*대상|재접촉)\s*비활성\s*회원사?\S*.*$/, '기존 회원 활성화 리스트 몇 개소');   // 2026-12-16 02시
    if (/공매/.test(q0) && /유찰/.test(q0) && /남|현재|지금|그대로/.test(q0) && !/회차|월/.test(q0)) q0 = '공매 회원 매칭 공매 유찰 차량';   // 2026-12-16: 남은 공매 유찰 차 = 공매 회원 매칭 대상(반출 차 제외)
    if (/공매\s*(?:회원\s*)?매칭/.test(q0)) { try { var pd = answerB('이번 공매 연락할 회원사 몇 곳'); if (pd && /회차 공매|연락할 회원사 없음/.test(pd)) return pd; } catch (e) {} }
    try { var bq0 = String(q0 || '').trim(); if (BASQ.test(bq0) && ST.ctx && ST.ctx.q && bq0.length <= 24) return basis(ST.ctx.q); } catch (e) {}   // 2026-12-16: '근거는'이 일상 대화 답보다 먼저
    q0 = String(q0 || '').replace(/^\s*(?:월요일\s*아침(?:이라|에|인데)?|명절\s*앞두고|연말\s*정산\s*하다가|새해\s*계획\s*(?:세우다가|짜다가|세우는\s*중인데)|주말인데|일요일인데|토요일인데|고객\s*통화\s*끝나고|연말\s*보고\s*(?:전에|하기\s*전에|준비\s*중인데)|공매\s*연락\s*돌리기\s*전에?)\s*/, '').replace(/\s*(?:메일에\s*(?:쓸게|넣을게|붙일게)(?:요)?|주말이라\s*짧게|나중에\s*다시\s*(?:볼게|볼게요|확인할게)|보고\s*라인에\s*공유할게요?|출근\s*하면\s*(?:볼게|볼게요|확인할게)|빨리\s*(?:알려|보여)\s*(?:줘|주세요|줄래)|(?:월요일|다음\s*주|출근해서)\s*에?\s*(?:볼게|볼게요|확인할게|볼래)|(?:팀장님?|실장님?|대표님?)\s*(?:께|에게|한테)\s*(?:보고|공유|전달)\s*할게요?)\s*[?？.!]*\s*$/, '') || q0;   // 2026-12-20: 앞말 '주말인데 · 고객 통화 끝나고', 끝말 '메일에 쓸게 · 주말이라 짧게'
    try { var cs0 = casual(String(q0 || ''), true); if (cs0) return cs0; } catch (e) {}   // 2026-12-15: 분류가 분명한 일상 대화(원문 기준)
    var LA = KB && ansLong(String(q0 || '')); if (LA) return LA;
    q0 = String(q0 || '').replace(/^\s*(?:아침\s*보고\s*준비\s*하다가|연차\s*쓰기\s*전에)\s*/, '').replace(/\s*(?:결재\s*(?:올릴\s*때|올리면서)\s*(?:쓸게|넣을게|붙일게)(?:요)?|출근\s*(?:해서|하면)\s*(?:다시\s*)?볼게(?:요)?|다음\s*주에\s*(?:다시\s*)?볼게(?:요)?)\s*[?？.!]*\s*$/, '');   // 2026-12-22 붙여 쓴 말투를 띄우기 전에 떼기(대수출근 → 수출 오판 방지)
    try { q0 = despace(String(q0 || '')); } catch (e) {}
    q0 = String(q0 || '').replace(/실적은/g, '실적 ').replace(/회차수/g, '회차 수').replace(/(낙찰|달성|출품|성장|증가|감소)\s*율/g, '$1률');   // 2026-12-14 100만 개 점검: '낙찰율' 맞춤법
    // 2026-12-14 50만 개 점검: 질문 앞뒤 채움말(팀장님이 물어보시는데 · 실장님 보고용으로 · 참고로 · 오늘 기준으로 · 숫자만 · 간단히) 떼기
    if (/매출\s*이익/.test(q0)) q0 = q0.replace(/\s*대수만/, ' '); for (var fz = 0; fz < 3; fz++) q0 = q0.replace(/^\s*(?:(?:팀장|실장|대표|본부장|사업부장|부장|상무|전무)\s*님?\s*(?:이|께서)?\s*(?:물어\s*보시는데|물어\s*보셔서|궁금해\s*하시는데|궁금하시대|찾으시는데|보고\s*용으로|보고\s*하시려고)|(?:실장|팀장|대표|본부장)\s*님?\s*(?:께\s*)?보고\s*(?:용으로|전에|하기\s*전에|드리려고|하려고)|부탁인데|참고로|(?:잠시\s*|잠깐\s*)?시간\s*(?:되실|될|나실|날|있을)\s*때|바쁘신데\s*죄송하지만|(?:점심|밥|커피)\s*(?:먹고|마시고|먹으면서|마시면서)\s*(?:보려는데|보려고\s*하는데|볼\s*건데|나서)|회의\s*들어가기\s*전에|(?:점심|저녁|퇴근|회의)\s*시간\s*(?:전에|되기\s*전에)|경매\s*(?:끝나기|시작하기|열리기)\s*전에|오늘\s*기준(?:으로)?|지금\s*기준(?:으로)?)\s*/, '');
    q0 = q0.replace(/\s*(?:결재\s*(?:올릴\s*때|올리면서|서류에)\s*(?:쓸게|쓸게요|넣을게|붙일게)|출근\s*(?:해서|하면)\s*(?:다시\s*)?볼게요?|숫자로\s*(?:알려|보여|말해)\s*(?:줘|주세요|줄래)?|숫자만|간단히|간단하게|짧게|요약해서|한\s*눈에\s*보여\s*(?:줘|주세요|줄래)?|(?:알려|보여|정리해)\s*주시면\s*감사하겠습니다|(?:내일\s*|오늘\s*)?보고(?:서)?에\s*쓸게(?:요)?|메모해\s*둘게(?:요)?|(?:내일\s*|오늘\s*)?회의(?:에|때)\s*(?:쓸게|쓸게요|볼게|볼게요|보여줄게)|엑셀(?:에|로)\s*(?:옮길게|옮겨\s*둘게|정리할게|붙일게|적을게)(?:요)?|표에\s*(?:넣을게|넣어\s*둘게|붙일게|적을게)(?:요)?|(?:팀에\s*|단톡에\s*)?공유(?:할게|해\s*둘게|하려고)(?:요)?|(?:단톡방?|카톡방?|팀방)에\s*(?:올릴게|공유할게|보낼게)(?:요)?|(?:대시보드|보드|장표|자료)에\s*(?:넣을게|넣어\s*둘게|올릴게|쓸게)(?:요)?)\s*[?？.!]*\s*$/, '') || q0;   // 2026-12-17 00:41: 끝말 '내일 보고에 쓸게'의 '내일'을 내일 경매로 읽던 것
    if (/바이브|클로드|claude|chat\s*gpt|챗\s*gpt|gpt|누가\s*만들|누가\s*관리|관리\s*(는|하는|자)|어떻게\s*만들|만든\s*(사람|곳|팀)|개발자|너\s*(는\s*)?(누구|뭐야|정체)|(봇|kaa\s*bot)\s*(은|는|이|가)?\s*(뭐|무엇)|인공\s*지능|(너|네|봇)\s*(의\s*)?이름|ai\s*(야|니|냐|인가|맞)/i.test(String(q0 || '')) && !/출품|낙찰|매출|실적|회차|수출|재고|공매|목표|경매장/.test(String(q0 || ''))) return ABOUT;
    // 2026-12-23 08:41 점검: '오늘 경매 끝나면 언제 결과 나와' · '내일 결과 볼 수 있어' = 결과 나오는 때 안내, '어제 일보 핵심만' = 일간보고 첫 화면
    if (/결과/.test(q0) && (/(언제|몇\s*시)[^\d]*(나와|나오|볼\s*수|올라|뜨)/.test(q0) || /^\s*(오늘|내일)\s*(경매\s*)?결과\S*\s*볼\s*수/.test(q0)) && !/\d{1,2}\s*[\/월]|공매|수출|팀/.test(q0)) q0 = '경매 결과 언제 나와';
    else if (/^\s*(어제|오늘|최신)\s*(일보|일간\s*보고)\s*(내용\s*)?(핵심|요약|정리)\S*(\s*\S{1,6})?\s*$/.test(q0)) q0 = '다음 경매 낙찰 예상';
    try { var tlk = talk(q0); if (tlk) return tlk; } catch (e) {}
    // 2026-12-16 01시 점검: 끝말 '근거도 같이 알려줘'는 본 질문에 답(답마다 출처 줄이 붙음), 'N월 출품 · 낙찰 목표 몇 대'는 목표 표로
    q0 = String(q0 || '').replace(/\s*(?:그리고|,)?\s*(?:근거|출처)\s*(?:도|랑|와|까지)?\s*(?:같이|함께)?\s*(?:알려|보여|말해)\s*(?:줘|주세요|줄래|주시면)?\S*\s*$/, '').trim() || q0;
    if (/(1[0-2]|[1-9])\s*월\s*(출품|낙찰)\s*목표/.test(q0) && !/매출|영업|수수료|달성률|팀별|각\s*팀|20(2[45])\s*년|작년|전년/.test(q0)) { try { var T0 = teamsHit(norm(q0)), mt = q0.match(/(1[0-2]|[1-9])\s*월/); if (T0.length <= 1) { var tg0 = ansTarget(T0[0] || null, { month: +mt[1], q: q0 }); if (tg0) return tg0; } } catch (e) {} }
    // 2026-12-15 19시 점검: 경매 전날 '내일 경매 몇 대' = 이번 회차 예상(지난 회차로 답하던 것), '작년 · YYYY년 N월 M주차' = 그 해 그 달 M번째 회차(보관본으로 가던 것)
    try {   // 2026-12-16 04시 점검: 경매일(수) 결과 전 '오늘 경매' · 새벽(6시 전) '내일 경매' = 이번 회차 예상
      var kn = new Date(Date.now() + 9 * 3600e3), ktd = kn.toISOString().slice(0, 10);
      if (kn.getUTCDay() === 3 && lastDate() < ktd && (/오늘/.test(q0) || (/내일/.test(q0) && kn.getUTCHours() < 6)) && /경매|출품|낙찰|몇\s*대/.test(q0) && !/예상|예측|일정|몇\s*시|휴무|날씨|뉴스/.test(q0)) q0 = q0.replace(/오늘|내일/, '이번 주') + ' 예상';
      else if ((lastDate() === ktd || kn.getUTCDay() !== 3) && /오늘/.test(q0) && /경매|출품|낙찰|유찰|몇\s*대|결과|실적/.test(q0) && !/예상|예측|일정|몇\s*시|휴무|날씨|뉴스|질문/.test(q0)) q0 = q0.replace(/오늘/, '최근 회차');   // 2026-12-16 19시 점검: 경매가 끝난 날 '오늘 경매' = 그 회차 결과
    } catch (e) {}
    try { var kd = new Date(Date.now() + 9 * 3600e3 + 864e5); if (kd.getUTCDay() === 3 && /내일/.test(q0) && /경매|출품|낙찰|몇\s*대/.test(q0) && !/예상|예측|일정|몇\s*시|휴무/.test(q0)) q0 = q0.replace(/내일/, '이번 주') + ' 예상'; } catch (e) {}
    if (/(다음|이번)\s*(경매|회차|주)|예상|예측/.test(q0) && /팀별|각\s*팀|팀마다|(많은|큰|높은|제일|어느|무슨)\s*팀|팀\s*(순위|별)/.test(q0) && (/다음|예상|예측/.test(q0) || (/이번\s*주|금주/.test(q0) && !thisWeekDone())) && !/매출|이익|수수료|달성|미달|원인|이유|왜|오차|실제|유찰|재고|공매|지난|직전|최근|\d{1,2}\s*월|수출|1\s*대당/.test(q0)) { try { var nt0 = ansNextTeams(q0); if (nt0) return nt0; } catch (e) {} }
    q0 = q0.replace(/(작년|전년|지난해|재작년|20\d\d\s*년)\s*(1[0-2]|[1-9])\s*월\s*([1-5])\s*주\s*차/, '$1 $2월 $3회차');
    // 2026-12-15 KAA Bot 점검: '12/9 유찰 몇 대' = 그 회차 유찰(출품 − 낙찰), 유찰 재고(지금 남은 차)와 구분
    /* 2026-12-18 10:41 점검: '팀 + N월 · 이번 달 · 지난달 + 유찰' = 그 팀 그 달 회차 합(출품 분류 기준) */
    if (/유찰/.test(q0) && /(이번\s*달|지난\s*달|당월|전월|\d{1,2}\s*월)/.test(q0) && !/재고|판정|차종|공매|매칭|회원\s*부족|가격\s*조정|희망가|장기|\d{1,2}\s*\/\s*\d{1,2}|회차/.test(q0)) { try { var tmU = null; for (var ti = 0; ti < TEAMS.length - 1; ti++) if (TEAMS[ti][1].test(q0)) { tmU = TEAMS[ti]; break; } if (tmU) { var ldT = lastDate(), yT = +ldT.slice(0, 4), mT = +ldT.slice(5, 7), mmT = q0.match(/(\d{1,2})\s*월/); if (/지난\s*달|전월/.test(q0)) { mT -= 1; if (!mT) { mT = 12; yT -= 1; } } else if (mmT) { mT = +mmT[1]; var ymT = q0.match(/(20\d\d)\s*년/); if (ymT) yT = +ymT[1]; else if (/작년|전년/.test(q0)) yT -= 1; else if (mT > +ldT.slice(5, 7)) yT -= 1; } var rT = teams().filter(function (x) { return +String(x[0]).slice(0, 4) === yT && +x[1] === mT && tmU[2].indexOf(x[2]) >= 0; }); if (rT.length) { var byD = {}; rT.forEach(function (x) { var a = byD[x[0]] || (byD[x[0]] = [0, 0]); a[0] += x[3]; a[1] += x[4]; }); var dsT = Object.keys(byD).sort(), eT = 0, wT = 0; dsT.forEach(function (d) { eT += byD[d][0]; wT += byD[d][1]; }); var uT = eT - wT; return kp(tmU[0] + ' ' + yT + '년 ' + mT + '월 유찰 · ' + dsT.length + '개 회차', [['유찰', n0(uT) + '대', '', '유찰률 ' + (eT ? uT / eT * 100 : 0).toFixed(1) + '%', 'nt'], ['출품', n0(eT) + '대', '', '', 'nt'], ['낙찰', n0(wT) + '대', '', '낙찰률 ' + (eT ? wT / eT * 100 : 0).toFixed(1) + '%', 'nt']], '유찰 = 출품 − 낙찰') + table(['경매일', '출품(대)', '낙찰(대)', '유찰(대)'], dsT.map(function (d) { return [md(d), n0(byD[d][0]), n0(byD[d][1]), n0(byD[d][0] - byD[d][1])]; })) + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)'); } } } catch (e) {} }
    /* 2026-12-18 08:41 점검: '이번 달 · 지난달 · N월 유찰 몇 대' = 그 달 회차 합 출품 − 낙찰 */
    if (/유찰/.test(q0) && /(이번\s*달|지난\s*달|당월|전월|\d{1,2}\s*월)/.test(q0) && !/재고|판정|차종|공매|매칭|회원\s*부족|가격\s*조정|팀|희망가|장기|\d{1,2}\s*\/\s*\d{1,2}|회차/.test(q0)) { try { var rsU = rounds(), ldU = lastDate(), yU = +ldU.slice(0, 4), mU = +ldU.slice(5, 7), mm = q0.match(/(\d{1,2})\s*월/); if (/지난\s*달|전월/.test(q0)) { mU -= 1; if (!mU) { mU = 12; yU -= 1; } } else if (mm) { mU = +mm[1]; var ym = q0.match(/(20\d\d)\s*년/); if (ym) yU = +ym[1]; else if (/작년|전년/.test(q0)) yU -= 1; else if (mU > +ldU.slice(5, 7)) yU -= 1; } var rU = rsU.filter(function (r) { return +r[1] === yU && +r[2] === mU; }); if (rU.length) { var eU = 0, wU = 0; rU.forEach(function (r) { eU += +r[3]; wU += +r[4]; }); var uU = eU - wU; return kp(yU + '년 ' + mU + '월 유찰 · ' + rU.length + '개 회차', [['유찰', n0(uU) + '대', '', '유찰률 ' + (uU / eU * 100).toFixed(1) + '%', 'nt'], ['출품', n0(eU) + '대', '', '', 'nt'], ['낙찰', n0(wU) + '대', '', '낙찰률 ' + (wU / eU * 100).toFixed(1) + '%', 'nt']], '유찰 = 출품 − 낙찰') + table(['경매일', '출품(대)', '낙찰(대)', '유찰(대)'], rU.map(function (r) { return [md(r[0]), n0(r[3]), n0(r[4]), n0(r[3] - r[4])]; })) + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)'); } } catch (e) {} }
    /* 2026-12-18 06:41 점검: '지난주 · 이번 주 · 최근 · 직전 경매 유찰 몇 대' = 그 회차 결과(유찰 = 출품 − 낙찰) */
    if (/유찰/.test(q0) && /(지난\s*주|이번\s*주|최근|직전|지난)\s*(경매|회차)/.test(q0) && !/재고|판정|차종|공매|매칭|회원\s*부족|가격\s*조정|팀|희망가|장기/.test(q0)) { try { var pl = parse(q0), rl = pl ? findRound(pl) : null; if (rl) return ansRound(rl, {}); } catch (e) {} }
    try { var n26b = q1226(q0); if (n26b) return n26b; } catch (e) {}
    /* 2026-12-25 21:41 점검: 회차 + 팀 하나 유찰 · 차종 N년식 초회 낙찰률 · 연속 낙찰 · 경매 준비 단계 · 비싸게 팔린 차 */
    if (/유찰/.test(q0) && !/재고|판정|차종|공매|매칭|회원\s*부족|가격\s*조정|희망가|장기|팀별|횟수|\d\s*회(?!차)/.test(q0)) { try { var th = teamsHit(q0), pu = th.length === 1 ? parse(q0) : null, ru = pu && (pu.md || pu.latest) ? findRound(pu) : null; if (ru) { var rw = teams().filter(function (x) { return x[0] === ru[0]; }); if (rw.length) { var g1 = agg(rw, th[0]); if (g1.n) return kp(md(ru[0]) + ' ' + th[0][0] + ' 유찰', [['유찰', n0(g1.n - g1.w) + '대', p1((g1.n - g1.w) / g1.n * 100), '유찰률', 'nt'], ['출품', n0(g1.n) + '대'], ['낙찰', n0(g1.w) + '대', p1(g1.p), '낙찰률', 'nt']]) + src('일보 누적 실적(출품 분류 기준, 유찰 = 출품 − 낙찰, 경매 다음 날 집계)'); } } } catch (e) {} }
    if (/\d{4}\s*년식/.test(q0) && /초회|처음\s*출품|연속\s*(?:으로\s*)?낙찰|공급\s*부족/.test(q0) && !/유찰|재고|희망가|후상담/.test(q0)) { try { var kn = q0.replace(/\s+/g, ''), LT = KB.tables['공급 부족 차량 리스트']; if (LT.rows.some(function (r) { return kn.indexOf(String(r[1]).replace(/\s+/g, '')) >= 0; })) return topIntent('공급 부족 차량 ' + q0); } catch (e) {} }
    if (/경매\s*준비/.test(q0) && /어디까지|단계|상황|진행|됐|되고|현황/.test(q0)) return tk('다음 경매 준비 단계(원천 받기 · 일간보고 · 예측 점검 · 경매 결과 · 주간보고)는 ERP 관리 > 작업 관제 · 점검 프로그램 화면 오른쪽 "경매 준비" 칸에서 볼 수 있습니다. 출품대수와 예상은 "다음 경매 예상"으로 물어봐 주세요.');
    if (/(?:비싸게|비싼|최고가|고가)\S*\s*(?:로\s*)?(?:팔린|낙찰된|낙찰|판매된)/.test(q0) && !/유찰|재고|희망가|기준\s*낙찰가/.test(q0)) return tk('차량 한 대씩의 낙찰가는 게시 자료에 없습니다. 유찰 재고의 희망가와 기준 낙찰가는 MATCH-UP 프로젝트 화면에서, 후상담 판매가 평균은 "후상담 판매가"로 물어보시면 됩니다.');
    /* 2026-12-18 04:41 점검: 회차 + 팀별 유찰 · 유찰 많이 된 팀 = 출품 분류 기준 팀별 출품 − 낙찰 */
    if (/유찰/.test(q0) && /팀/.test(q0) && !/재고|판정|차종|공매|매칭|회원\s*부족|가격\s*조정|희망가|장기/.test(q0)) { try { var pt = parse(q0), rt = pt && pt.md ? findRound(pt) : null; if (rt) { var tr = teams().filter(function (x) { return x[0] === rt[0]; }); if (tr.length) { var ag = {}; tr.forEach(function (x) { var t = teamOf(x[2]), a = ag[t] || (ag[t] = [0, 0]); a[0] += x[3]; a[1] += x[4]; }); var ou = Object.keys(ag).map(function (k) { return [k, ag[k][0], ag[k][1], ag[k][0] - ag[k][1], ag[k][0] ? (ag[k][0] - ag[k][1]) / ag[k][0] * 100 : 0]; }).sort(function (a, b) { return b[3] - a[3]; }); var sn = 0, sw = 0; ou.forEach(function (r) { sn += r[1]; sw += r[2]; }); return kp(md(rt[0]) + ' 회차 팀별 유찰 · 유찰 많은 순', [['유찰 1위', ou[0][0], n0(ou[0][3]) + '대'], ['전사 유찰', n0(sn - sw) + '대']]) + table(['팀', '출품(대)', '낙찰(대)', '유찰(대)', '유찰률(%)'], ou.concat([['합계', sn, sw, sn - sw, sn ? (sn - sw) / sn * 100 : 0]]), [0, 0, 0, 0, 'p']) + src('일보 누적 실적(출품 분류 기준, 유찰 = 출품 − 낙찰, 경매 다음 날 집계)'); } } } catch (e) {} }
    if (/유찰/.test(q0) && !/재고|판정|차종|공매|매칭|회원\s*부족|가격\s*조정|팀|남은|순위|많은|희망가|장기/.test(q0)) { try { var po = parse(q0); if (po && po.md) { var rr = findRound(po); if (rr) return ansRound(rr, {}); } } catch (e) {} }
    try { var tpi = topIntent(q0); if (tpi) return tpi; } catch (e) {}
    try { var rsi = rosterIntent(q0); if (rsi) return rsi; } catch (e) {}
    if (/회원\s*수|회원\s*현황|총\s*회원|회원\s*몇|회원이\s*몇/.test(q0) && !/회원사|국가|권역|그룹|공매|응찰|\d{1,2}\s*\/\s*\d{1,2}/.test(q0)) { try { var mm0 = memIntent(q0.replace(/회원\s*수/, '회원 수')); if (mm0) return mm0; } catch (e) {} }
    if (NEWSW.test(String(q0 || '')) && !/공매|유찰\s*재고|매칭|회원\s*현황/.test(String(q0 || ''))) { try { var nwa = ansNews(q0); if (nwa) return nwa; } catch (e) {} }
    try {   // 2026-12-14: 이번 달 누적 팀별 실적 · 매출이익
      var qm = String(q0 || ''), qn0 = qm; try { qn0 = norm(qm); } catch (e) {}
      var MT = monTeam(), mo = MT && MT.mo, mExp = qm.match(/(1[0-2]|[1-9])\s*월/), yr = qm.match(/(20\d\d)\s*년/);
      var okM = MT && ((mExp && +mExp[1] === mo) || /이번\s*달|이달|당월|월\s*누적|누적/.test(qm)) && !(yr && +yr[1] !== +lastDate().slice(0, 4));
      var bad = /\d{1,2}\s*\/\s*\d{1,2}|\d{1,2}\s*일|회차|주차|이번\s*주|지난\s*주|직전|예상|공매|유찰|수출|국가|전년|작년|비교|대비|순위|목표\s*대수|올해|연간/.test(qm);
      if (okM && !bad) {
        var tms = teamsHit(qn0), multi = /팀별|팀\s*실적|각\s*팀|팀들|모든\s*팀|팀\s*매출/.test(qm);
        if (multi && /매출\s*이익|이익|실적|성적|달성/.test(qm)) { var mt0 = ansMonTeam(qm); if (mt0) return mt0; }
        else if (tms.length === 1 && /매출\s*이익|이익|달성|성적|실적/.test(qm)) { var mt1 = ansMonTeam(qm, tms[0][0]); if (mt1) return mt1; }
      }
    } catch (e) {}
    try {   // 2026-12-15 11시 점검: 팀 하나 + 지난달 · 회차 + 매출이익 = 월보 · 주보 팀별 표(이번 달 누적은 위에서 처리)
      var qg = String(q0 || '');
      if (/매출\s*이익/.test(qg) && !/팀별|각\s*팀|팀들|비교|대비|순위|예상|전년|작년|지난해|목표\s*대수|1\s*대당|대당/.test(qg.replace(/목표\s*(?:대비|비교)/g, ''))) {
        var tg = teamsHit(norm(qg));
        if (tg.length === 1) {
          var LYg = +lastDate().slice(0, 4), mg = qg.match(/(1[0-2]|[1-9])\s*월/), dg = qg.match(/(1[0-2]|[1-9])\s*\/\s*([0-3]?\d)/), gg = null, tl = '', P2 = function (x) { x = +x; return (x < 10 ? '0' : '') + x; };
          var YM = function (m) { return +m > +lastDate().slice(5, 7) ? LYg - 1 : LYg; };   // 2026-12-27: 새해에 묻는 12월은 지난해
          if (dg) { gg = teamGP('r', YM(dg[1]), YM(dg[1]) + '-' + P2(dg[1]) + '-' + P2(dg[2])); tl = (+dg[1]) + '/' + (+dg[2]) + ' 회차'; }
          else if (mg) { gg = teamGP('m', YM(mg[1]), +mg[1]); tl = (+mg[1]) + '월'; }
          var ms2 = (qg.match(/(1[0-2]|[1-9])\s*월/g) || []).map(function (x) { return +x.replace(/\D/g, ''); });
          if (!dg && ms2.length > 1) {   // 두 달 이상: 달마다 한 줄
            var rws = []; ms2.forEach(function (m2) { var g2 = teamGP('m', YM(m2), m2), v2 = g2 && g2.m && g2.m[tg[0][0]]; if (v2) rws.push([m2 + '월', (+v2[0]).toFixed(2), (+v2[1]).toFixed(2), v2[2] + '%']); });
            if (rws.length > 1) return table(['월', '매출이익(억원)', '목표(억원)', '달성률(%)'], rws, [0, 0, 0, 0]) + src('월간보고 · 일간보고 팀별 표 · ' + tg[0][0]);
          }
          var vg = gg && gg.m && gg.m[tg[0][0]];
          if (vg) return kp(tg[0][0] + ' · ' + tl + ' 매출이익', [['매출이익', (+vg[0]).toFixed(2) + '억원'], ['목표', (+vg[1]).toFixed(2) + '억원'], ['달성률', vg[2] + '%']]) + src(gg.s);
        }
      }
    } catch (e) {}
    q0 = String(q0 || '').replace(/(?:올해\s*)?(1[0-2]|[1-9])\s*월\s*(?:작년|전년|지난해)\s*같은\s*달\S*?\s*(?:이랑|과|와|하고)?\s*(?:대비|비교)\S*/, '올해 $1월 전년 같은 달 대비');   // 2026-12-14 11시: norm 전에 바꿈(월보로 가던 것)
    q0 = q0.replace(/낙찰률\s*(?:은|는)?\s*(올해|2026년|금년)\s*(?:몇\s*(?:프로|퍼센트|%)|얼마\S*|어때\S*)\S*/, '$1 낙찰률');   // 2026-12-14 13시: norm 전에 바꿈(목표 답으로 가던 것)
    try { var qq0 = ansQQ(q0); if (qq0) return qq0; } catch (e) {}
    if (!/팀|출영|플매|법인|FC|fc|시너지|코인중|공매|수출|국가|경매장|이번\s*달|지난\s*달/.test(q0) && !(function () { try { return countriesHit(q0).length || regionsHit(q0).length; } catch (e) { return 0; } })() && (/월\s*평균|한\s*달\s*평균|달\s*평균/.test(q0) || (/회차당/.test(q0) && /달/.test(q0) && /많|높|적|낮/.test(q0)))) { try { var ma = ansMonthAvg(q0); if (ma) return ma; } catch (e) {} }   // 2026-12-14 19시
    if (/4\s*주/.test(q0) && /타\s*경매장|다른\s*경매장|경매장|글로비스|오토벨|케이카|k\s*car|롯데|오토핸즈|sk\s*렌터카|카옥션|오토플러스|대구경매장/i.test(q0)) { try { var w4 = ans4w(q0); if (w4) return w4; } catch (e) {} }   // 2026-12-14 17시: 경매장 이름 + 4주 평균은 먼저
    var qn = norm(q0), two = null;
    try { two = splitTwo(qn); } catch (e) { two = null; }
    if (!two) return one(qn);
    var a = one(two[0]), b = one(two[1]);
    if (typeof a === 'string' && typeof b === 'string') return a + '<div style="height:12px"></div>' + b;
    return Promise.all([a, b]).then(function (x) { return x[0] + '<div style="height:12px"></div>' + x[1]; });
  }
  function answer0(q) {
    var o = parse(q), hh = docHint(q), res = resid(q), da, fd = focusDoc(q, o);
    if (/^(안녕|하이|hi|hello|ㅎㅇ)|누구|뭐\s*할\s*수|무엇을\s*할|뭘\s*할|도움말|사용법|어떻게\s*써|뭐\s*(물어|질문)|무엇을\s*(물어|질문)|어떤\s*질문/i.test(q) && res.length <= 2) return HELP;
    if (fd && !/공매|보관|지난\s*(주보|월보)/.test(q)) { da = ansDocs(q, fd) || summ(fd[0], fd[0].name + ' 첫 화면 핵심 내용입니다.'); if (da) return da; }
    if (arcWant(q, o)) { da = docAnswer(q, o); if (da) return da; }
    /* 2026-12-21 이번 공매 연락 대상(매칭테이블 새 화면): 공매 차량 → 가장 비슷한 경매 낙찰 차 → 낙찰 회원사 */
    if (/공매/.test(q) && /이번|연락|매칭\S*\s*(?:몇|개소)|안내\s*대상|낙찰\s*회원사|비슷한\s*차/.test(q) && !/누적|낙찰률|응찰|입찰|유찰|재고|출품처|\d+\s*회차|월|\d{1,2}\s*\/\s*\d{1,2}|경매\s*(출품|낙찰|결과)/.test(q)) { var pd = docOf('매칭테이블 이번 공매 연락 대상'); if (pd) { var tx = pd.text.replace(/\s+/g, ' '), g = function (r) { var m = tx.match(r); return m ? m[1] : '-'; };
      var rn = g(/(안성 \d{4}[\/.]\d{1,2}[\/.]\d{1,2} \d+회차 공매)/), n = g(/(?:(?:이번 )?공매 출품(?: 차량)?|이번 공매 진행 차량)\s*([\d,]+)\s*대/), nr = tx.match(/등록 ([\d,]+)대 중 반출 ([\d,]+)대 제외/), n1 = g(/선루프 연결\s*([\d,]+)\s*대/), n2 = g(/(?:연식|유종)만 연결\s*([\d,]+)\s*대/), n0 = g(/연결 없음\s*([\d,]+)\s*대/), mm = g(/(?:매칭 회원사|연락할 회원사\s*(?:\(유찰 차량\))?)\s*([\d,]+)\s*개소/), endx = tx.match(/지금 연락할 회원사 없음\s*(\d+회차) 출품 자료가 들어오면 [^(]{0,30}\((\d+\/\d+) 시작 예상/), en2 = tx.match(/아래는 (\d+회차) 지난 기록\s*· (\d+\/\d+) 종료 · (.{2,60}?대)\s*\1 공매/), fin = tx.match(/공매는 (\d+\/\d+)에 끝났고 결과는 ([^.]{3,60}?)입니다/) || tx.match(/회차는 (\d+\/\d+) 종료, ([^·]{2,20} · [^·]{2,20} · [^·]{2,30}?) ·/);
      /* 2026-12-28 끝난 회차: 화면 첫 문장이 '지금 연락할 회원사 없음'이면 그대로 답하고, 지난 회차 숫자는 기록으로만 보여 줌 */
      if (endx) return '<p><b>지금 연락할 회원사 없음</b></p>' + '<p>' + esc(endx[1]) + ' 출품 자료가 들어오면 연락할 회원사를 표시합니다(' + esc(endx[2]) + ' 시작 예상).</p>' + lst([rn + ' 차량 ' + n + '대' + (en2 ? ' · ' + en2[2] + ' 종료 · ' + en2[3] : '')].concat(nr ? ['등록 ' + nr[1] + '대 중 반출 ' + nr[2] + '대 제외'] : []).concat(['같은 트림 · 연식 · 유종 · 선루프로 연결된 차 ' + n1 + '대', '차종 · 연식 · 유종만 맞는 차 ' + n2 + '대', '지난 회차 매칭 회원사 ' + mm + '개소']).map(function (l) { return { l: l, d: pd.name }; }));
      return '<p><b>' + esc(rn) + ' · 공매 차량 ' + n + '대 · 연락할 회원사 ' + mm + '개소</b></p>' + (fin ? '<p>' + esc(fin[1]) + '에 끝난 공매입니다(' + esc(fin[2]) + '). 다음 공매 회차 출품 자료가 들어오면 그 회차로 바뀝니다.</p>' : '') + lst((nr ? ['등록 ' + nr[1] + '대 중 반출 ' + nr[2] + '대 제외'] : []).concat(['같은 트림 · 연식 · 유종 · 선루프로 연결된 차 ' + n1 + '대', '차종 · 연식 · 유종만 맞는 차 ' + n2 + '대', '비슷한 경매 낙찰 차가 없는 차 ' + n0 + '대', '차마다 가장 비슷한 경매 낙찰 차 1대의 낙찰 회원사가 연락 대상(개인 낙찰자 제외)', '차량별 · 회원사별로 보고, 줄마다 회원운영팀에 요청을 보냄']).map(function (l) { return { l: l, d: pd.name }; })); } }
    if (/공매/.test(q)) { if (!/경매\s*(전환|진행|출품|낙찰)|경로|서비스|법인/.test(q)) { da = ansPub(o); if (da) return da; } da = docAnswer(q, o); if (da) return da; }
    var isStock = /유찰\s*재고|판정|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가|표본\s*부족|관찰\s*(?:판정|차|대상)/.test(q) || (/재고/.test(q) && !/재고\s*(자산|평가|기간|원가|금액|추이)|평가액|kai|라이브|매입/i.test(q));
    if (isStock && !/kai|라이브|매칭/i.test(q)) return ansStock(o);
    if (/두바이유|유가|환율|달러|루블|엔화|운임|scfi|국고채|금리|국제\s*동향|수출\s*금액/i.test(q)) { da = ansIntl(q); if (da) return da; }
    if (/4\s*주/.test(q) && /타\s*경매장|다른\s*경매장|경매장|글로비스|오토벨|케이카|k\s*car|롯데|오토핸즈|sk\s*렌터카|카옥션|오토플러스|대구경매장/i.test(q)) { da = ans4w(q); if (da) return da; }
    if (/타\s*경매장|다른\s*경매장|경매장별|협회|점유율|글로비스|오토벨|케이카|k\s*car|롯데\s*오토|롯데옥션|오토핸즈|sk\s*렌터카\s*오토|카옥션|오토플러스|대구경매장/i.test(q) && !/월간|연간|년/.test(q)) { da = ansMarket(q); if (da) return da; }
    if (/목표/.test(q) && !/매출\s*이익|영업\s*이익|매출액|수수료|달성률\s*(어때|얼마)?$/.test(q) && (teamHit(q) || /연간|올해|년|대수|전사|몇\s*대/.test(q)) && !/주\s*목표|이번\s*주|주보|누적/.test(q)) { da = ansTarget(teamHit(q), o); if (da) return da; }
    var sp0 = hh.some(function (h) { return /월간|환경|국내|KAI|출품 구조|예측|매칭|회원사/.test(h); });
    if (/재출품|신규/.test(q) && !/공매|차수|\d\s*회|초회|유찰|가격|희망가|지난|직전|작년|누적|이번\s*달|\d\s*월/.test(q)) { var tr = teamRe(q); if (tr) return tr; }
    if (/(초회|재출품|차수)/.test(q) && !/공매/.test(q) && !sp0) { da = blockOf(/^팀별 재출품 차수 비중/, 11, '팀별 재출품 차수 비중(이번 회차 출품 기준)'); if (da) return da; }
    if ((/예상|확정\s*(출품|대수)|출품\s*확정|다음\s*(경매|회차)|화요일|주\s*목표/.test(q) || o.latest === 'up') && !/오차|정확|재고|공매|주보|주간/.test(q) && !sp0) { da = blockOf(/^\d+월 \d주차 · 경매일/, 7); if (da) return da; }
    if ((/누적|목표|달성/.test(q) || (/매출\s*이익/.test(q) && o.month)) && !/주보|주간|주차|월보|월간|마감|팀|영업\s*이익|매출액/.test(q) && !teamHit(q) && !sp0 && !(o.month && o.month !== +lastDate().slice(5, 7)) && !(o.year && o.year !== +lastDate().slice(0, 4))) { da = blockOf(/^\d+월 누적\s*\(/, 8); if (da) return da; }
    var cars = (/수출|국가|나라|어디|많이\s*(나가|팔|사)/.test(q) && !isStock) ? carHit(q) : null;
    if (cars) return ansCarCountry(cars, o);
    var C = KB.tables['수출 국가별 회원사 · 낙찰'].rows, cHit = C.some(function (r) { var nm = r[0].replace(/\(.*\)/, '').trim(); return nm.length >= 2 && !/미확정/.test(r[0]) && q.indexOf(nm) >= 0; });
    if (hh.indexOf('수출시장 환경모니터') >= 0) cHit = false;
    if (cHit || (/국가|나라|권역|개국|중앙\s*아시아|중동|아프리카|유럽|미주/.test(q) && !/비중|규제|인증|관세|재활용/.test(q))) { o.country = true; return ansCountry(o); }
    var special = hh.filter(function (h) { return /월간|환경|국내|KAI|출품 구조|예측|매칭|회원사/.test(h); });
    if (special.length || res.length) {
      var ds = pick(KB.docs, hh.length ? hh : []);
      da = ansDocs(q, ds, null, res.length ? res : null) || (hh.length ? null : null);
      if (!da && res.length && hh.length) da = ansDocs(q, KB.docs, null, res);
      if (!da && special.length && (!res.length || (hh.indexOf('KAI 라이브 옥션') >= 0 && res.every(function (t) { return /^(재고|선별|차량|목록|현황)$/.test(t); })))) da = summ(ds[0], ds[0].name + ' 첫 화면 핵심 내용입니다.');
      if (!da && special.length) da = summ(ds[0], ds[0].name + '에서 맞는 줄이 없어 첫 화면 핵심 내용을 보여 드립니다.');
      if (da) return da;
    }
    var T = teamHit(q); if (T) return ansTeam(T, o);
    var r;
    if ((r = findRound(o))) return ansRound(r, o);
    if (o.md) return '<p>' + o.md[0] + '/' + o.md[1] + '은 경매 회차가 아닙니다. 경매는 매주 수요일이며 가장 최근 회차는 ' + md(lastDate()) + '입니다.</p>';
    if (o.month) return ansMonth(o.year || +lastDate().slice(0, 4), o.month, o);
    if (o.year) return ansYear(o.year, o);
    if (/출품|낙찰|실적|회차|경매/.test(o.q)) return ansRound(rounds()[rounds().length - 1], o);
    da = docAnswer(q, o); if (da) return da;
    return '<p>게시된 자료에서 맞는 답을 찾지 못했습니다. 회차(예 12/9) · 월 · 연도 · 팀 · 수출 국가 · 유찰 재고 · 공매 · 매출이익 같은 낱말을 넣어 다시 물어 주세요.</p>';
  }


  /* 문장 AI에 넘길 조회 결과 글: 답 화면의 글자(표는 칸을 ' · '로, 줄을 줄바꿈으로). 도움말 · 못 찾음 · 안내 답은 넘기지 않는다 */
  function llmCtx(h) {
    if (typeof h !== 'string' || /찾지 못했습니다|게시 자료에 없습니다|더 필요한 숫자|불러오지 못했습니다|오류가 났습니다/.test(h) || h === HELP || /cbtalk/.test(h)) return '';
    var d = document.createElement('div'); d.innerHTML = h;
    d.querySelectorAll('button,.chq,script,style').forEach(function (x) { x.remove(); });
    d.querySelectorAll('tr').forEach(function (tr) { tr.textContent = '\n' + [].map.call(tr.children, function (c) { return c.textContent.trim(); }).join(' · '); });
    d.querySelectorAll('span,b,small,i,em,strong,td,th').forEach(function (x) { x.insertAdjacentText('beforeend', ' '); });
    d.querySelectorAll('p,li,div,h4,h5,br').forEach(function (x) { x.insertAdjacentText('beforeend', '\n'); });
    var t = d.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();
    if (t.length < 12 || !/\d/.test(t)) return '';
    return t.length > 1800 ? t.slice(0, 1800) : t;
  }
  /* ---------- 화면 ---------- */
  // 2026-12-15 사용자 지시("답 아래에 다음 이어질 질문을 표시"): 앞 질문의 팀 · 기간 · 주제에 맞춘 질문 3개(마지막 답 아래에만)
  function nextQs(q) {
    var x = /^(안녕|하이|hi|hello)/i.test(String(q)) ? '' : String((ST.ctx && ST.ctx.q) || q || ''), out = [], T = [], per = (x.match(PERW) || [])[0] || '', mon = (x.match(/(1[0-2]|[1-9])\s*월/) || [])[0], day = (x.match(/(1[0-2]|[1-9])\s*\/\s*([12]?\d|3[01])/) || [])[0], C = [];
    try { T = teamsHit(x); } catch (e) {} try { C = countriesHit(x) || []; } catch (e) {}
    var tn = T.length === 1 ? T[0][0] : '', pp = (day ? day.replace(/\s/g, '') + ' 회차' : mon ? mon.replace(/\s/g, '') : per || '').trim();
    if (/공매/.test(x)) out = ['공매 누적 낙찰률', '공매 응찰 회원 · 입찰', '공매 유찰 제일 많은 회차'];
    else if (/유찰\s*재고|가격\s*조정|회원\s*부족|장기\s*재고/.test(x)) out = ['유찰 재고 팀별', '가격 조정 필요 재고', '장기 재고 팀별'];
    else if (C.length) { var cn = cname(C[0]); out = [cn + ' 많이 팔린 차종', cn + ' 수출 규제', '수출 국가 순위']; }
    else if (/수출|국가|권역/.test(x)) out = ['수출 국가 순위', '수출 비중', '수출 규제 바뀐 나라'];
    else if (/환율|달러|루블|금리|유가|운임|국제/.test(x)) out = [/달러/.test(x) ? '두바이유' : '원/달러 환율', /금리/.test(x) ? 'SCFI 운임' : '기준금리', '최근 중고차 뉴스'];
    else if (/뉴스|기사/.test(x)) out = ['러시아 수출 관련 기사', '수출 규제 바뀐 나라', '원/달러 환율'];
    else if (/경매장|오토허브|글로비스|롯데|시장/.test(x)) out = ['타 경매장 4주 평균', '국내 경매장 낙찰률 순위', '최근 회차 출품 낙찰'];
    else if (/예측|예상|오차|정확/.test(x)) out = ['다음 경매 예상 낙찰', '예측 오차', '이번 달 팀별 실적'];
    else if (/회원/.test(x)) out = ['회원 현황', '비활성 회원 몇 개소', '수출 국가 순위'];
    else if (tn && pp) out = [(/원인|이유|왜/.test(x) ? pp + ' ' + tn + ' 매출이익' : pp + ' ' + tn + ' 실적 원인'), pp + ' 팀별 실적', tn + ' 올해 누적 실적'];
    else if (tn) out = ['이번 달 ' + tn + ' 실적', tn + ' 올해 누적 실적', tn + ' 유찰 재고'];
    else if (day) { var d2 = day.replace(/\s/g, ''); out = [d2 + ' 회차 팀별 실적', d2 + ' 수출 낙찰', '직전 회차와 비교']; }
    else if (mon) { var m2 = mon.replace(/\s/g, ''); out = [m2 + ' 팀별 실적', m2 + ' 작년 같은 달 비교', m2 + ' 낙찰 제일 많은 회차']; }
    else if (/올해|작년|20\d\d\s*년|누적/.test(x)) out = ['올해 팀별 실적', '작년이랑 올해 비교', '올해 낙찰 제일 많은 달'];
    else out = ['최근 회차 출품 낙찰', '이번 달 팀별 실적', '수출 국가 순위'];
    var nz = function (t) { return String(t).replace(/\s+/g, ''); }, seen = {}; seen[nz(q)] = 1; seen[nz(x)] = 1;
    return out.filter(function (t) { var k = nz(t); if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 3);
  }
  function nxHtml(m) {
    if (!m.nx || !m.nx.length || ST.msgs[ST.msgs.length - 1] !== m || ST.busy) return '';
    return '<div class="cbnx"><span>이어서 물어보기</span>' + m.nx.map(function (t) { return '<button type="button" data-q="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
  }
  function msgHtml(m) {
    if (m.who === 'u') return '<div class="cbu"><div>' + esc(m.t) + '</div></div>';
    var why = (!m.aiw && !m.ai && !m.aif && m.aiwhy) ? '<p class="cbm cbsrc">AI 문장 요약은 받지 못함 · 이유: ' + esc(m.aiwhy) + '</p>' : '', low = '';
    if (why && /cbtalk/.test(m.h || '')) { low = /자료 밖|아는 범위|자료가 없|어렵|어려|잘 몰|모르지만|아는 게 없|알 수 없|드릴 수 없|답하지 못|전문이 아니|특기가 아니|잘 못하지만|자료에(는)? 없|이어서 답하지/.test(m.h) ? '<p class="cbm cbsrc">AI 답변을 받지 못함 · ' + esc(m.aiwhy) + ' · 잠시 뒤 다시 물어봐 주세요</p>' : ''; why = ''; } else { low = why; why = ''; }   // 2026-12-24 사용자 화면: 일상 말은 기본 답으로 충분하므로 실패 글을 띄우지 않고, 답을 못 한 때만 아래에 이유를 적음
    var top = m.aiw ? '<p class="cbai w">' + (m.cas ? '답을 생각하는 중입니다' : 'AI가 답을 정리하는 중입니다') + '<span class="cbd"><i></i><i></i><i></i></span></p>'
      : m.ai ? '<p class="cbai">' + esc(m.ai) + '</p><p class="cbm cbsrc">근거 자료</p>'
      : m.aif ? '<div class="cbai cbaf"><span class="cbfl">' + (m.aio === 4 ? 'AI 해석 · 최신 국제 동향 지표 기준 · 전망은 참고용' : m.aio === 3 ? 'AI 답변 · 참고용' : m.aio === 2 ? 'AI 정리 · 숫자는 아래 근거 자료 확인' : m.aio ? 'AI 해석 · 전망은 참고용' : 'AI 일반 답변 · ERP 자료 아님') + '</span>' + esc(m.aif).replace(/\n/g, '<br>') + '</div>' + (/<button/.test(m.h) ? '<p class="cbm cbsrc">카봇(KAA BOT) 기본 답</p>' : '') : '';
    var base = (m.cas && m.aiw) || (m.aif && (!m.aio || m.aio === 4) && !/<button/.test(m.h)) ? '' : m.h;   /* 2026-12-19: 해석 답(aio)은 근거 카드를 남김 */ //   // 일반 답변이 붙으면 '자료가 없네요' 같은 기본 답은 감춘다(고를 단추가 있는 답은 남김)
    return '<div class="cba"><span class="chd"></span><div>' + why + top + base + low + nxHtml(m) + '</div></div>';
  }
  function render(sec) {
    var head = '<div class="chh"><b><span class="chd"></span>카봇(KAA BOT)</b><small><span class="chl">게시된 ERP 전 화면과 지난 보관본으로 바로 답합니다</span><span class="chs">게시된 ERP 화면으로 바로 답합니다</span></small></div>';
    var chips = '<div class="chq">' + QS.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>';
    if (!ST.open) {   // 2026-12-18 사용자 지시: 일보 · 주보 · 월보 떠 있는 창도 안내 카드(대화 시작하기)부터, '대화 시작'을 누르면 대화 화면
      sec.innerHTML = head + '<div class="chc"><i style="position:absolute;top:14px;right:16px;z-index:2;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,#A8D4FF,#CDBBFF);color:#0A1F44;box-shadow:0 0 0 1px rgba(255,255,255,.4);font-style:normal;font-weight:800;font-size:12.5px;line-height:1.3;white-space:nowrap">AI</i><i style="position:absolute;top:14px;left:16px;right:auto;width:auto;display:inline-block;z-index:2;padding:3px 10px;border-radius:999px;background:rgba(120,170,255,.16);color:#BBD6FF;box-shadow:0 0 0 1px rgba(120,170,255,.55);font-style:normal;font-weight:800;font-size:12.5px;letter-spacing:.06em;line-height:1.3;white-space:nowrap" title="문장 답변 AI = Google Gemini">Gemini</i><canvas class="chglobe" width="440" height="440" aria-hidden="true"></canvas>' +
        '<h4><span class="chd"></span>카봇(KAA BOT)과 대화 시작하기</h4><p>출품 · 낙찰 · 팀 실적 · 수출 국가 · 유찰 재고에 환율 · 국제 동향 · 날씨까지 물어보세요</p>' +
        '<button type="button" class="chgo" data-act="open">대화 시작</button>' + chips + '</div>';
    } else {
      sec.innerHTML = head + '<div class="chc on"><div class="cbh"><canvas class="chglobe sm" width="120" height="120" data-r="0.44" data-k="2" aria-hidden="true"></canvas><b>카봇(KAA BOT)</b>' +
        '<span class="cbx"><i style="align-self:center;margin-right:8px;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,#A8D4FF,#CDBBFF);color:#0A1F44;box-shadow:0 0 0 1px rgba(255,255,255,.4);font-style:normal;font-weight:800;font-size:12.5px;line-height:1.3;white-space:nowrap">AI</i>' + aiPill() + '<button type="button" data-act="reset">처음으로</button></span></div>' +
        '<div class="cbw" role="log" aria-live="polite">' + (ST.msgs.length ? ST.msgs.map(function (m) { var h = msgHtml(m); return m.who === 'a' ? tmOut(h) : h; }).join('') : '<div class="cba"><span class="chd"></span><div><p class="cbi">' + introTxt() + '</p></div></div>') +
        (ST.busy ? '<div class="cba"><span class="chd"></span><div class="cbd"><i></i><i></i><i></i></div></div>' : '') + '</div>' +
        '<form class="cbf"><input type="text" maxlength="120" placeholder="예 11월 팀별 실적" aria-label="질문 입력" value="' + esc(ST.draft) + '"><button type="submit">보내기</button></form>' + chips + '</div>';
      var w = sec.querySelector('.cbw'); if (w) { var la = w.querySelectorAll('.cba'), lu = w.querySelectorAll('.cbu'), last = la[la.length - 1], q = lu[lu.length - 1]; var tgt = (!ST.busy && q && last && last.offsetTop > q.offsetTop) ? q : null; w.scrollTop = tgt ? Math.max(0, tgt.offsetTop - w.offsetTop - 8) : w.scrollHeight; }
    }
    sec.querySelectorAll('canvas.chglobe').forEach(globe);
    if (ST.open && !ST.msgs.length) introType();
  }
  /* 2026-12-13 사용자 지시: 대화를 열면 첫 안내 문구가 타이핑하듯 한 글자씩 나온다(동작 줄이기 설정이면 바로 전체) */
  // 2026-12-14 사용자 지시: 들어올 때 인사(타이핑)
  var INTRO = '안녕하세요. 코오롱오토옥션 AI 봇이에요.\n회차 · 팀 · 수출 · 유찰 재고 등 실적은 물론 환율 · 날씨 · 맛집처럼 업무 밖 이야기도 편하게 물어보세요.', itT = null;
  if (ST.ti == null) ST.ti = 0;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ST.ti = INTRO.length;
  function introTxt() { var br = function (x) { return esc(x).replace(/\n/g, '<br>'); }; return ST.ti >= INTRO.length ? br(INTRO) : br(INTRO.slice(0, ST.ti)) + '<span class="cbcur"></span>'; }
  function introType() {
    if (itT || ST.ti >= INTRO.length) return;
    itT = setInterval(function () {
      ST.ti++; var h = introTxt();
      document.querySelectorAll('p.cbi').forEach(function (e) { e.innerHTML = h; });
      if (ST.ti >= INTRO.length || ST.msgs.length) { clearInterval(itT); itT = null; ST.ti = INTRO.length; }
    }, 28);
  }

  /* 2026-12-18 사용자 질문("날씨도 물어볼 수 있나"): 날씨 질문은 Open-Meteo 무료 예보(가입 · 키 없음)로 답한다. 기본 지역 = 안성(경매장) */
  var WXQ = /날씨|비\s*(와|오|올|내|소식)|눈\s*(와|오|올|내|소식)|기온|우산|미세\s*먼지|초미세|덥|춥|영하|강수|일기\s*예보|예보/;
  var WXB = /낙찰|출품|유찰|실적|매출|목표|재고|회차|회원|공매|수출|예측|예상\s*낙찰|금리|환율/;
  var WXC = [['안성', 37.008, 127.280], ['서울', 37.566, 126.978], ['수원', 37.263, 127.029], ['평택', 36.992, 127.113], ['용인', 37.241, 127.178], ['천안', 36.815, 127.114], ['인천', 37.456, 126.705], ['성남', 37.420, 127.127], ['화성', 37.199, 126.831], ['부산', 35.180, 129.076], ['대구', 35.871, 128.602], ['대전', 36.351, 127.385], ['광주', 35.160, 126.852], ['울산', 35.539, 129.311], ['세종', 36.480, 127.289], ['제주', 33.500, 126.531], ['청주', 36.642, 127.489], ['춘천', 37.881, 127.730], ['강릉', 37.752, 128.876], ['전주', 35.825, 127.148]];
  function wxName(c) { return c === 0 ? '맑음' : c <= 2 ? '구름 조금' : c === 3 ? '흐림' : c <= 48 ? '안개' : c <= 57 ? '이슬비' : c <= 67 ? '비' : c <= 77 ? '눈' : c <= 82 ? '소나기' : c <= 86 ? '눈 소나기' : '뇌우'; }
  /* 2026-12-19 사용자 지적("날씨를 묻고 '여기 서울이야'라고 하니 말이 안 이어짐"): 날씨 답 뒤에 지역 · 날짜만 말하면 날씨로 이어서 답함 */
  function wxFollow(q) {
    if (!ST.wx || WXQ.test(q) || WXB.test(q) || q.replace(/\s/g, '').length > 30) return q;
    var city = WXC.filter(function (x) { return q.indexOf(x[0]) >= 0; })[0], dt = q.match(/모레|내일|오늘|지금|이번\s*주|주말|일주일/), air = /미세\s*먼지|초미세|공기/.test(q);
    if (!city && !dt && !air) return q;
    return (city ? city[0] : ST.wx.c) + ' ' + (dt ? dt[0] : ST.wx.w) + ' 날씨' + (air || (ST.wx.a && !dt) ? ' 미세먼지' : '');
  }
  function wxAsk(q) {
    if (!WXQ.test(q) || WXB.test(q) || !window.fetch) return null;
    var c = WXC.filter(function (x) { return q.indexOf(x[0]) >= 0; })[0] || WXC[0], dd = /모레/.test(q) ? 2 : /내일/.test(q) ? 1 : 0, wk = /이번\s*주|주말|일주일|며칠/.test(q), air = /미세\s*먼지|초미세|공기/.test(q);
    ST.wx = { c: c[0], w: dd === 2 ? '모레' : dd === 1 ? '내일' : wk ? '이번 주' : '오늘', a: air };
    var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + c[1] + '&longitude=' + c[2] + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=Asia%2FSeoul&forecast_days=7';
    var ua = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + c[1] + '&longitude=' + c[2] + '&current=pm10,pm2_5&timezone=Asia%2FSeoul';
    function gj(x) { return fetch(x).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
    return Promise.all([gj(u), air ? gj(ua).catch(function () { return null; }) : null]).then(function (R) {
      var j = R[0], d = j.daily, a = R[1], f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1) + '℃'; };
      var day = function (i) { var t = d.time[i]; return md(t); };
      var cards = [];
      if (dd === 0 && j.current) cards.push(['지금 기온', f1(j.current.temperature_2m), '', '체감 ' + f1(j.current.apparent_temperature) + ' · ' + wxName(j.current.weather_code), 'nt']);
      cards.push(['최고 / 최저 기온', Math.round(d.temperature_2m_max[dd]) + ' / ' + Math.round(d.temperature_2m_min[dd]) + '℃', '', wxName(d.weather_code[dd]), 'nt']);
      cards.push(['비 · 눈 올 확률', (d.precipitation_probability_max[dd] == null ? '-' : d.precipitation_probability_max[dd] + '%'), '', '예상 강수량 ' + (d.precipitation_sum[dd] || 0) + 'mm', 'nt']);
      if (a && a.current) { var p10 = a.current.pm10, p25 = a.current.pm2_5, g10 = p10 <= 30 ? '좋음' : p10 <= 80 ? '보통' : p10 <= 150 ? '나쁨' : '매우 나쁨', g25 = p25 <= 15 ? '좋음' : p25 <= 35 ? '보통' : p25 <= 75 ? '나쁨' : '매우 나쁨';
        cards.push(['미세먼지(PM10)', Math.round(p10) + '㎍/㎥', '', g10, 'nt']); cards.push(['초미세먼지(PM2.5)', Math.round(p25) + '㎍/㎥', '', g25, 'nt']); }
      var pr = d.precipitation_probability_max[dd], tip = pr >= 60 ? '우산을 챙기세요.' : pr >= 30 ? '비 · 눈 소식이 있을 수 있어 작은 우산을 권합니다.' : '';
      var h = kp(c[0] + (c[0] === '안성' ? '(경매장)' : '') + ' 날씨 · ' + (dd === 0 ? '오늘' : dd === 1 ? '내일' : '모레') + ' ' + day(dd), cards, tip || null);
      if (wk) h += table(['날짜', '날씨', '최고 / 최저', '비 · 눈 확률'], d.time.map(function (t, i) { return [md(t), wxName(d.weather_code[i]), Math.round(d.temperature_2m_max[i]) + ' / ' + Math.round(d.temperature_2m_min[i]) + '℃', d.precipitation_probability_max[i] == null ? '-' : d.precipitation_probability_max[i] + '%']; }));
      return h + src('Open-Meteo 무료 날씨 예보(' + c[0] + ' 기준, 다른 지역은 지역 이름을 넣어 물어보세요)' + (air ? ' · 미세먼지는 같은 곳 대기질 예보, 등급은 환경부 기준' : ''));
    });
  }
  /* 2026-12-25: 편한 대화가 이어지는 중이면 짧은 말("경기 쪽은 좀 그런가")도 앞 대화에 이어 답함. 회차 · 날짜 · 실적 · 팀 이름이 나오면 업무 답으로 돌아감 */
  function chatCont(q) {
    var a = ST.msgs[ST.msgs.length - 1]; if (!a || a.who !== 'a' || !(a.cas || a.cv)) return null;
    if (/\d{1,2}\s*\/\s*\d|\d{1,2}\s*월|\d{4}\s*년|회차/.test(q) || BIZX.test(q)) return null;
    try { if (teamHit(q)) return null; } catch (e) {}
    var c = null; try { c = casual(q); } catch (e) {}
    if (c && !/cbcas/.test(c)) return c;
    return c || tkc('앞 이야기를 이어서 답하지 못했습니다. 조금 더 자세히 적어 주세요.');
  }
  var CHAT = '[대화 방식] 업무가 아닌 편한 대화다. 업무 · 실적 이야기로 돌리지 말고 묻는 말에 바로 답한다. 추천을 바라면 널리 알려진 실제 이름이나 종류를 3가지쯤 들고 한마디씩 이유를 붙인다. 앞 대화가 있으면 이어지는 말로 알아듣는다. 이름이 확실하지 않은 곳 · 작품은 들지 않는다. 친근한 존댓말(~요)로 1~5문장, 되묻기는 꼭 필요할 때만 한다. 영업 시간 · 가격처럼 바뀌는 것은 확인해 보라고 하고, 최신 영화 · 뉴스 · 신제품은 최근 것을 모를 수 있다고 먼저 말한다. 회사 내부 사정은 모른다고만 하고 어디에 있다고 추측하지 않는다. 투자 · 의료 · 법률은 상식 수준으로만 말한다.';
  function chatQ(q) {
    var d = kst(), h = [], i = ST.msgs.length - 1, n = 0, W = '일월화수목금토';
    while (i >= 0 && !(ST.msgs[i].who === 'u' && (ST.msgs[i].b || ST.msgs[i].t) === q)) i--;
    for (i = i - 1; i > 0 && n < 3; i -= 2) {
      var a = ST.msgs[i], u = ST.msgs[i - 1]; if (!a || !u || a.who !== 'a' || u.who !== 'u' || !(a.cas || (a.aif && !a.aio))) break;
      var t = String(a.aif || (a.h || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); h.unshift('나: ' + u.t.slice(0, 80) + '\n카봇: ' + (t.length > 190 ? t.slice(0, 190) + '…' : t)); n++;
    }
    var head = CHAT + ' 날짜는 필요할 때만 참고한다. 오늘은 ' + d.y + '년 ' + d.mo + '월 ' + d.dd + '일(' + W[d.wd] + ').', tail = '\n[지금 말] ' + q.slice(0, 260);
    while (h.length && (head + h.join('\n') + tail).length > 1070) h.shift();
    return head + (h.length ? '\n[앞 대화]\n' + h.join('\n') : '') + tail;
  }
  /* 2026-12-30 실장 지시서(MATCH-UP 용어 14가지, 사용자 "즉시적용해"): 카봇은 이전 말로 읽고 계산하고, 보일 때만 새 말로 바꿈(규칙 원본 매칭테이블/tools/mt_term.py). 질문은 새 말로 물어도 이전 말로 맞춰 찾음 */
  var TMA = [["최근(?:[ \\u00a0]|&nbsp;)낙찰(?:[ \\u00a0]|&nbsp;)뒤(?:[ \\u00a0]|&nbsp;)(?:다시(?:[ \\u00a0]|&nbsp;))?유찰", "낙찰취소 확인"], ["같은(?:[ \\u00a0]|&nbsp;)트림(?:[ \\u00a0]|&nbsp;)낙찰이(?:[ \\u00a0]|&nbsp;)없음|같은(?:[ \\u00a0]|&nbsp;)트림(?:[ \\u00a0]|&nbsp;)낙찰(?:[ \\u00a0]|&nbsp;)없음|비교할(?:[ \\u00a0]|&nbsp;)낙찰(?:[ \\u00a0]|&nbsp;)차(?:[ \\u00a0]|&nbsp;)없음|비교할(?:[ \\u00a0]|&nbsp;)낙찰(?:[ \\u00a0]|&nbsp;)없음|비교할(?:[ \\u00a0]|&nbsp;)차(?:[ \\u00a0]|&nbsp;)없음", "낙찰 이력 없음"], ["회원(?:[ \\u00a0]|&nbsp;)부족", "회원 매칭"], ["공급(?:[ \\u00a0]|&nbsp;)부족(?:[ \\u00a0]|&nbsp;)차량|공급(?:[ \\u00a0]|&nbsp;)부족(?:[ \\u00a0]|&nbsp;)차종", "공급 필요 차종"], ["공급(?:[ \\u00a0]|&nbsp;)부족(?:[ \\u00a0]|&nbsp;)(이행|리스트|초회|확보|직전)", "공급 필요 차종 $1"], ["공급(?:[ \\u00a0]|&nbsp;)부족", "공급 필요"], ["요청(?:[ \\u00a0]|&nbsp;)희망가", "권장 희망가"], ["요청가까지", "권장 희망가까지"], ["출품처", "출품사"], ["희망가(?:[ \\u00a0]|&nbsp;)조정(?:[ \\u00a0]|&nbsp;)(?=<b>|\\$\\{f\\(OD\\.n\\)|[\\d,]+대|\\(\\[\\\\d)", "가격 조정 요청 "], ["희망가(?:[ \\u00a0]|&nbsp;)조정", "가격 조정"], ["희망가(?:[ \\u00a0]|&nbsp;)내리기", "출품사와 희망가 협의"], ["희망가를(?:[ \\u00a0]|&nbsp;)내려(?!받)", "희망가를 인하해"], ["만원으로(?:[ \\u00a0]|&nbsp;)내려", "만원으로 인하해"], ["희망가를(?:[ \\u00a0]|&nbsp;)낮춰", "희망가를 인하해"], ["이하로(?:[ \\u00a0]|&nbsp;)낮춰", "이하로 인하해"], ["기존(?:[ \\u00a0]|&nbsp;)회원(?:[ \\u00a0]|&nbsp;)활성화(?:[ \\u00a0]|&nbsp;)리스트", "비활동 회원 활성화"], ["기존(?:[ \\u00a0]|&nbsp;)회원(?:[ \\u00a0]|&nbsp;)활성화", "비활동 회원 활성화"], ["비활성(?:[ \\u00a0]|&nbsp;)회원사?가(?![가-힣])", "비활동 회원이"], ["비활성(?:[ \\u00a0]|&nbsp;)회원사?는(?![가-힣])", "비활동 회원은"], ["비활성(?:[ \\u00a0]|&nbsp;)회원사?를(?![가-힣])", "비활동 회원을"], ["비활성(?:[ \\u00a0]|&nbsp;)회원사?와(?![가-힣])", "비활동 회원과"], ["비활성(?:[ \\u00a0]|&nbsp;)회원사?로(?![가-힣])", "비활동 회원으로"], ["비활성(?:[ \\u00a0]|&nbsp;)회원사?", "비활동 회원"], ["비활성", "비활동"], ["활성(?:[ \\u00a0]|&nbsp;)전환", "활동 전환"], ["활성(?:[ \\u00a0]|&nbsp;)회원사가(?![가-힣])", "활동회원이"], ["활성(?:[ \\u00a0]|&nbsp;)회원사?", "활동회원"], ["(?:승인된(?:[ \\u00a0]|&nbsp;))?구매(?:[ \\u00a0]|&nbsp;)회원만(?![가-힣])", "승인된 회원사만"], ["구매(?:[ \\u00a0]|&nbsp;)회원사", "회원사"], ["구매(?:[ \\u00a0]|&nbsp;)회원이(?![가-힣])", "회원사가"], ["구매(?:[ \\u00a0]|&nbsp;)회원은(?![가-힣])", "회원사는"], ["구매(?:[ \\u00a0]|&nbsp;)회원을(?![가-힣])", "회원사를"], ["구매(?:[ \\u00a0]|&nbsp;)회원과(?![가-힣])", "회원사와"], ["구매(?:[ \\u00a0]|&nbsp;)회원", "회원사"], ["신규(?:[ \\u00a0]|&nbsp;)회원(?:[ \\u00a0]|&nbsp;)모집(?:[ \\u00a0]|&nbsp;)후보(?:[ \\u00a0]|&nbsp;)상사|신규(?:[ \\u00a0]|&nbsp;)모집(?:[ \\u00a0]|&nbsp;)후보(?:[ \\u00a0]|&nbsp;)상사|신규(?:[ \\u00a0]|&nbsp;)모집(?:[ \\u00a0]|&nbsp;)후보|모집(?:[ \\u00a0]|&nbsp;)후보(?:[ \\u00a0]|&nbsp;)상사|모집(?:[ \\u00a0]|&nbsp;)후보|후보(?:[ \\u00a0]|&nbsp;)상사", "신규 회원 후보"], ["(^|[^가-힣])활성(?= ?=)", "$1활동"]], TMB = [["(?:희망가(?:[ \\u00a0]|&nbsp;))?15%(?:[ \\u00a0]|&nbsp;)초과(?:[ \\u00a0]|&nbsp;)차량(?:[ \\u00a0]|&nbsp;)추적","희망가 15% 초과"],["공급(?:[ \\u00a0]|&nbsp;)(?:필요|부족)(?:[ \\u00a0]|&nbsp;)차(?:종|량)(?:[ \\u00a0]|&nbsp;)리스트","공급 필요 차종"],["(?:기존|비활동|비활성)(?:[ \\u00a0]|&nbsp;)회원(?:[ \\u00a0]|&nbsp;)활성화(?:[ \\u00a0]|&nbsp;)리스트","비활동 회원 활성화"],["신규(?:[ \\u00a0]|&nbsp;)회원(?:[ \\u00a0]|&nbsp;)모집(?:[ \\u00a0]|&nbsp;)리스트","신규 회원 모집"],["회원(?:[ \\u00a0]|&nbsp;)(?:매칭|부족)(?:[ \\u00a0]|&nbsp;)차량(?:[ \\u00a0]|&nbsp;)리스트","회원 매칭 차량"],["내려 달라", "인하해 달라"], ["주(?:[ \\u00a0]|&nbsp;)연속(?:[ \\u00a0]|&nbsp;)낙찰(?:[ \\u00a0]|&nbsp;)차종|주(?:[ \\u00a0]|&nbsp;)연속(?:[ \\u00a0]|&nbsp;)차종", "회 연속 낙찰 차종"], ["주(?:[ \\u00a0]|&nbsp;)연속", "회 연속"], ["8주(?:[ \\u00a0]|&nbsp;)평균", "8회차 평균"], ["내린(?:[ \\u00a0]|&nbsp;)폭별", "인하 폭별"], ["내린(?:[ \\u00a0]|&nbsp;)뒤", "인하 뒤"], ["내린(?:[ \\u00a0]|&nbsp;)효과", "인하 효과"], ["내림은", "인하는"], ["내림이", "인하가"], ["내림을", "인하를"], ["내림과", "인하와"], ["내림으로", "인하로"], ["내림(?!차순)", "인하"], ["내릴", "인하할"], ["내린", "인하한"], ["내렸", "인하했"], ["배정된(?:[ \\u00a0]|&nbsp;)요청", "보낸 요청"], ["배정된(?:[ \\u00a0]|&nbsp;)일", "요청받은 일"], ["오더(?:[ \\u00a0]|&nbsp;)배정", "오더 요청"], ["배정", "요청"]];
  [TMA, TMB].forEach(function (L) { L.forEach(function (z) { z[0] = new RegExp(z[0], 'g'); }); });
  function tmOut(h) { h = String(h || ''); if (!h) return h; var N = KB && KB.mtN || {};
    TMA.forEach(function (z) { h = h.replace(z[0], z[1]); });
    if (/MATCH-?UP|매치업|매칭테이블|오더|권장 희망가|가격 조정|요청 리스트|회원 매칭/.test(h) && !/쿼터|TRQ/.test(h)) TMB.forEach(function (z) { h = h.replace(z[0], z[1]); });
    return h.replace(/(\d{1,2}\/\d{1,2}) 오더\(진행 중\)(?: · \d+\/\d+ [^<·]{0,12}집계)?/g, '$1 오더').replace(/(\d{1,2}\/\d{1,2}) 오더/g, function (m, d) { return N[d] ? N[d] + ' 회차 오더' : m; }); }
  function tmIn(q) { q = String(q || ''); var N = KB && KB.mtN || {}, V = {}; for (var k in N) V[N[k]] = k;
    [[/유찰\s*매칭\s*현황/g, '유찰 재고 전체'], [/((?:매치업|MATCH-?UP|매칭테이블)(?:\s*프로젝트)?(?:의)?)\s*운영\s*기준/gi, '$1 프로젝트 요약'], [/공급\s*필요\s*차종(?!\s*(?:리스트|목록))/g, '공급 부족 차량'], [/공급\s*필요\s*차종/g, '공급 부족 차량'], [/공급\s*필요/g, '공급 부족'], [/회원\s*매칭/g, '회원 부족'], [/낙찰\s*이력\s*없음/g, '같은 트림 낙찰 없음'], [/낙찰취소\s*확인\s*(?=차|대상|몇|$)/g, '최근 낙찰 뒤 유찰 '], [/권장\s*희망가/g, '요청 희망가'], [/비활동\s*회원/g, '비활성 회원'], [/활동\s*회원/g, '활성 회원'], [/활동\s*전환/g, '활성 전환'], [/신규\s*회원\s*후보/g, '모집 후보 상사'], [/8회차\s*평균/g, '8주 평균'], [/(\d)회\s*연속\s*낙찰/g, '$1주 연속']].forEach(function (z) { q = q.replace(z[0], z[1]); });
    var T0 = KB && KB.tables && KB.tables['매칭테이블 가격 조정 차량'], nx = T0 && T0.last ? N[T0.last] : '';   // 진행 중인 오더로 준비하는 경매일(화면 이름)
    q = q.replace(/(\d{1,2})\s*월\s*(\d{1,2})\s*일?\s*(회차\s*)?오더/g, function (m, a, b, c) { return +a + '/' + +b + ' ' + (c ? '회차 ' : '') + '오더'; });
    return q.replace(/(\d{1,2}\/\d{1,2})\s*(회차\s*)?오더/g, function (m, d, c) { return V[d] && (c || d === nx) ? V[d] + ' 오더' : m; }); }
  function ask(q, sec) {
    q = String(q || '').trim(); if (!q || ST.busy) return; var qR = q; q = tmIn(q); var cont = chatCont(q);
    try { if (window.__kaaBotQ) window.__kaaBotQ(qR); } catch (e) {}   // 2026-12-14: 봇 질문 수 + 질문 글(암호문만, 실사용 질문 축적용)
    ST.open = true; aiLoad(true); ST.draft = ''; ST.msgs.push({ who: 'u', t: qR, b: q }); ST.busy = true; renderAll(true);
    load().then(function () {
      var ER = '<p>답을 만드는 중 오류가 났습니다. 다른 표현으로 다시 물어 주세요.</p>';
      Promise.resolve().then(function () { var w = null, qw = q; try { qw = wxFollow(q); w = wxAsk(qw); } catch (e) {} if (!w) ST.wx = null; if (!w && cont) return cont; return w ? w.catch(function () { return answer(q); }) : answer(q); }).catch(function () { return ER; }).then(function (h) {
        setTimeout(function () {
          if (h === HELP && !BIZX.test(q) && !/사용|도움|뭘|뭐\s*(물|할|해|를|가)|무엇|기능|예시|어떻게|메뉴얼|매뉴얼/.test(q)) h = tkc('그 질문은 ERP 자료 밖이라 제가 답하기 어려워요.');   // 2026-12-25: 인물 · 상식을 물으면 사용 안내 대신 AI가 답함
          ST.busy = false; var m = { who: 'a', h: h || ER }; try { m.nx = nextQs(q); } catch (e) { m.nx = []; } if (/cbcas/.test(m.h)) { m.cas = 1; m.nx = /추천|뭐\s*먹|코스|갈\s*만|볼\s*만|맛집/.test(q) ? ['다른 걸로 추천해 줘', '조금 더 자세히 알려 줘'] : []; } ST.msgs.push(m); if (ST.msgs.length > 40) ST.msgs.splice(0, ST.msgs.length - 40);
          var ctx = llmCtx(m.h), tries = 0;
          /* 2026-12-25: 업무 밖 대화는 AI가 답함(앞 대화를 함께 보냄). 인사 · 감사는 바로 답하고, 게시 자료로 만든 안내 답(cbtalk만 있는 글: 경매 일정 · 자료 갱신 시각 등)은 그대로 둠 */
          var talkOnly = /cbtalk/.test(m.h || ''), goes = m.cas && !/cbh/.test(m.h) && (cont || !/cbk/.test(m.h));
          if (talkOnly && !goes) { renderAll(true); return; }
          if (goes) m.aiw = 1;
          var runAI = function () { var L = window.__kaaLLM;   /* 2026-12-19: AI가 아직 준비 전이면 6초까지 기다렸다 부르고, 끝내 못 부르면 이유를 적는다 */
            if (!L || L.state !== 'ready') { if (tries++ < 20 && !(L && L.state === 'fail')) { setTimeout(runAI, 300); return; } m.aiw = 0; m.aiwhy = !L ? 'AI 연결 파일을 불러오지 못함' : L.state === 'fail' ? '자동 점검 화면에서는 AI를 부르지 않음' : 'AI 연결 준비 전'; renderAll(); return; }
          var mc = (!ctx && !m.cas && ECQ.test(q) && L.free) ? macroCtx() : '';
          if (mc) {   /* 2026-12-19 사용자 지적("한국 경제는 어떻게 될까"에 막연한 답): 경제 · 시장 질문은 최신 국제 동향 지표를 붙여 근거 있는 해석으로 */
            m.aiw = 1; m.aio = 4;
            L.free(q + ' — 최신 지표로 근거 들어 3~5문장 전망, 중고차 수출·경매 영향 한 줄, 단정 금지. 지표: ' + mc).then(function (t) { m.aiw = 0; if (t) m.aif = t; else aiNo(m); renderAll(); }, function () { aiNo(m); renderAll(); });
          } else if (ctx && L.free && OPQ.test(q)) {
            /* 2026-12-19 사용자 지적("금리상승확률 같은 건 답을 못 하네"): 전망 · 확률 · 이유 · 영향을 묻는 질문은 숫자 검사 문장(write)이 걸러져 비므로, 게시 지표를 붙여 일반 답변으로 해석한다(표시 'AI 해석 · 전망은 참고') */
            m.aiw = 1; m.aio = 1;
            L.free(q + ' — 아래 지표와 일반 경제 지식으로 앞으로 방향과 가능성을 해석해 줘(단정하지 말고 근거와 함께). 지표: ' + ctx.replace(/\n/g, ' · ')).then(function (t) { m.aiw = 0; if (t) m.aif = t; else aiNo(m); renderAll(); }, function () { aiNo(m); renderAll(); });
          } else if (ctx && L && L.state === 'ready') {
            m.aiw = 1;
            /* 2026-12-19 사용자 지시("카봇은 엔비디아를 최대한 활용"): 숫자 검사를 통과한 문장이 없으면 게시 값을 붙여 일반 답변으로 한 번 더 받아 빈 답을 남기지 않는다 */
            var fb = function () { if (!L.free) { m.aiw = 0; renderAll(); return; } L.free(q + ' — 아래 ERP 게시 값으로 질문에 맞게 2~3문장으로 정리해 줘(값에 없는 숫자는 쓰지 말 것). 값: ' + ctx.replace(/\n/g, ' · ')).then(function (t2) { m.aiw = 0; if (t2) { m.aif = t2; m.aio = 2; } else aiNo(m); renderAll(); }, function () { aiNo(m); renderAll(); }); };
            L.write(q, ctx).then(function (t) { if (t) { m.aiw = 0; m.ai = t; renderAll(); } else fb(); }, fb);
          } else if (!ctx && L.free && typeof m.h === 'string' && (m.cas || q.length >= 2) && m.h !== HELP && (m.cas || !/사용법|도움말|뭘 물어|뭐 물어|무엇을 물어|카봇.{0,6}(뭐|누구|소개)/.test(q))) {   /* 2026-12-19: 숫자 없는 답도 AI 답을 붙임(못 찾은 답 · 대화는 기본 답을 감추고, 그 밖은 기본 답을 남김) */
            if (!FREEQ.test(m.h)) m.aio = 3; else if (!BIZX.test(q)) m.cv = 1;   // 안내 · 표 같은 기본 답은 남기고 그 내용을 AI에 넘김(못 찾은 답 · 대화 답은 감춤)
            /* 2026-12-15: 게시 자료에서 답을 못 찾았거나 업무 외 대화면 AI 일반 답변을 위에 붙인다('AI 일반 답변' 표시) */
            m.aiw = 1;
            L.free(m.aio === 3 ? q + ' — 참고(ERP 기본 답): ' + m.h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150) : m.cas || !BIZX.test(q) ? chatQ(q) : q).then(function (t) { m.aiw = 0; if (t) m.aif = t; else aiNo(m); renderAll(); }, function () { aiNo(m); renderAll(); });
          }
            else m.aiw = 0;
            renderAll(); };
          runAI();
          renderAll(true);
        }, 350);
      });
    }, function () { ST.busy = false; ST.msgs.push({ who: 'a', h: '<p>자료를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>' }); renderAll(true); });
  }
  function renderAll(focus) {
    if (ST.open) aiLoad(true);   // 대화가 열려 있으면 PC · 휴대폰 모두 AI를 자동으로 켠다
    document.querySelectorAll('section.chb').forEach(function (s) { render(s); if (focus) { var i = s.querySelector('.cbf input'); if (i && matchMedia('(hover:hover)').matches) i.focus(); } });
  }

  /* 점 지구. 2026-12-27: 화면이 바뀔 때마다(초당 60번) 그리던 것을 초당 20번으로 줄이고, 닫힌 대화 창 · 화면 밖 · 가려진 지구는 보일 때까지 멈춤(가만히 둔 화면이 쉬지 않고 CPU를 쓰던 것).
     도는 각도는 흐른 시간으로 정해(초당 0.36) 빠르기는 그대로이고 여러 지구가 같은 모양으로 돎 */
  function globe(c) {
    if (c.__on) return; c.__on = 1;
    var x = c.getContext('2d'), W = c.width, R = W * (+c.getAttribute('data-r') || 0.36), KZ = +c.getAttribute('data-k') || 1, P = [], red = matchMedia('(prefers-reduced-motion: reduce)').matches, N = W > 200 ? 2200 : 700;
    for (var i = 0; i < N; i++) { var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, lat = Math.asin(y), lon = a % (Math.PI * 2); P.push([Math.cos(a) * r, y, Math.sin(a) * r, (Math.sin(lon * 2.3 + .4) * Math.cos(lat * 2.6) + .45 * Math.sin(lon * 5 + lat * 3)) > .35]); }
    var C1 = [], C0 = []; for (i = 0; i < 256; i++) { C1.push('rgba(150,205,255,' + (.45 + .55 * i / 255) + ')'); C0.push('rgba(90,150,230,' + (.1 + .22 * i / 255) + ')'); }
    var g = x.createRadialGradient(W / 2, W / 2, R * .2, W / 2, W / 2, R * 1.4); g.addColorStop(0, 'rgba(78,161,255,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    function draw() {
      var now = performance.now(), t = red ? 0 : (now - (window.__kaaGlobe0 || (window.__kaaGlobe0 = now))) * .00036;
      x.clearRect(0, 0, W, W); x.fillStyle = g; x.fillRect(0, 0, W, W);
      var s = Math.sin(t), k = Math.cos(t), f = Math.max(W / 440, .55);
      for (var i = 0; i < N; i++) { var p = P[i], Z = p[0] * s + p[2] * k; if (Z < -.15) continue; var X = p[0] * k - p[2] * s, d = (Z + 1) / 2; x.fillStyle = (p[3] ? C1 : C0)[Math.round(d * 255)]; var sz = (p[3] ? 3.2 : 1.8) * (.55 + .7 * d) * f * KZ; x.fillRect(W / 2 + X * R - sz / 2, W / 2 - p[1] * R - sz / 2, sz, sz); }
    }
    draw(); if (red) return;
    var on = true, wait = 0, io = window.IntersectionObserver ? new IntersectionObserver(function (es) { on = es[es.length - 1].isIntersecting; if (!document.body.contains(c)) io.disconnect(); else if (on) next(0); }) : null;
    function next(ms) { if (!wait) wait = setTimeout(function () { requestAnimationFrame(step); }, ms); }
    function step() {
      wait = 0;
      if (!document.body.contains(c)) { if (io) io.disconnect(); return; }
      if (io ? !on : !c.getClientRects().length) { if (!io) next(500); return; }   // 다시 보이면 io가 깨움
      if (getComputedStyle(c).visibility === 'hidden') { next(100); return; }   // 대화 창이 열려 단추가 숨은 동안(닫으면 바로 이어 돌게 0.1초마다 봄)
      draw(); next(34);
    }
    if (io) io.observe(c); next(34);
  }

  window.__kaaGlobe = globe;   // 떠 있는 창(float.js) 단추 구가 같은 그림을 씀

  /* 이벤트(카드가 다시 그려져도 동작) */
  document.addEventListener('click', function (e) {
    var t = e.target, sec = t.closest && t.closest('section.chb'); if (!sec) return;
    var b = t.closest('button');
    if (b && b.dataset.q) { ask(b.dataset.q, sec); return; }
    if (b && b.dataset.act === 'ai') { aiLoad(true); return; }
    if (b && b.dataset.act === 'open') { ST.open = true; aiLoad(true); renderAll(true); load().catch(function () {}); return; }
    if (b && b.dataset.act === 'reset') { ST.ti = 0; ST.open = false; ST.ctx = null; ST.msgs = []; ST.draft = ''; renderAll(); return; }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.classList || !f.classList.contains('cbf')) return;
    e.preventDefault(); var i = f.querySelector('input'); ask(i.value, f.closest('section.chb'));
  });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.cbf')) ST.draft = e.target.value; });
  /* 2026-12-14 사용자 지시(화면 부품 시안 ③ 자동 완성): 질문을 치는 중에 답이 확인된 질문 후보 3개. 누르거나 ↑↓ · Enter로 보냄 */
  var SUG = ['최근 중고차 뉴스', '러시아 수출 관련 기사', '다음 경매 언제야', "최근 회차 출품 낙찰", "지난주 경매 결과", "12월 누적 실적", "11월 팀별 실적", "11월 대비 12월 회차당 출품", "2026년 출품 낙찰 실적", "작년 대비 올해 실적", "팀별 낙찰률 순위", "출품영업 11월 실적", "FC 11월 실적", "법인영업 11월 실적", "플랫폼매입 11월 실적", "코오롱인증중고차 11월 실적", "팀별 11월 목표", "이번주 출품 예상", "이번주 매출이익", "지난주 매출이익", "12월 누적 매출이익", "11월 마감 월보 요약", "주간보고 결론", "수출 국가 순위", "러시아 수출 낙찰", "중앙아시아 수출", "수출 비중", "내수 낙찰 대수", "카니발 수출 국가", "현재 유찰 재고 판정별", "가격 조정 유찰 재고", "회원 부족 유찰 재고", "팀별 유찰 재고", "공매 11월 낙찰률", "공매 응찰 회원 입찰", "공매 뒤 경매에 나온 차", "ERP 재고 자산", "재고 평가액", "원달러 환율", "기준금리", "두바이유", "타 경매장 낙찰률", "국내 경매장 시장 점유율", "회원 현황", "신규 출품 재출품 비율", "예측 정확도", "KAI 라이브 옥션 재고", "낙찰률 제일 낮은 회차", "최근 3개 회차 출품 평균"];
  (function () { if (document.getElementById('kaabotac')) return; var st = document.createElement('style'); st.id = 'kaabotac';
    st.textContent = '.cbac{margin:6px 0 0;border:1px solid #47689C;border-radius:14px;background:#0B1E3D;overflow:hidden}.cbac button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.08);color:#DCE6F7;font:500 14px "Pretendard Variable",sans-serif;padding:9px 14px;cursor:pointer}.cbac button:last-child{border:0}.cbac button:hover,.cbac button.on{background:#1B3A6B;color:#fff}.cbac em{font-style:normal;color:#8FC2FF;font-weight:800}';
    document.head.appendChild(st); })();
  function sugHide(f) { var b = f && f.parentNode && f.parentNode.querySelector('.cbac'); if (b) b.remove(); }
  function sugShow(inp) {
    var f = inp.closest('.cbf'); sugHide(f); var v = inp.value.trim(); if (v.length < 1) return;
    var tk = v.split(/\s+/).map(function (t) { return t.replace(/[?？.]/g, ''); }).filter(Boolean);
    var hit = SUG.map(tmOut).filter(function (q) { var z = q.replace(/\s/g, ''); return q !== v && tk.every(function (t) { return z.indexOf(t) >= 0; }); }).slice(0, 3);
    if (!hit.length) return;
    var box = document.createElement('div'); box.className = 'cbac'; box.setAttribute('role', 'listbox');
    box.innerHTML = hit.map(function (q) { var h = esc(q); tk.forEach(function (t) { var i = h.indexOf(esc(t)); if (i >= 0) h = h.slice(0, i) + '<em>' + esc(t) + '</em>' + h.slice(i + esc(t).length); }); return '<button type="button" role="option" data-sug="' + esc(q) + '">' + h + '</button>'; }).join('');
    f.parentNode.insertBefore(box, f.nextSibling);
  }
  document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('.cbf'); if (f) sugShow(e.target); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-sug]'); if (!b) return; e.preventDefault(); var sec = b.closest('section.chb'); ask(b.getAttribute('data-sug'), sec); });
  document.addEventListener('keydown', function (e) {
    var f = e.target.closest && e.target.closest('.cbf'); if (!f) return; var box = f.parentNode.querySelector('.cbac'); if (!box) return;
    var bs = [].slice.call(box.querySelectorAll('button')), i = bs.findIndex(function (x) { return x.classList.contains('on'); });
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (i >= 0) bs[i].classList.remove('on'); i = e.key === 'ArrowDown' ? (i + 1) % bs.length : (i <= 0 ? bs.length - 1 : i - 1); bs[i].classList.add('on'); }
    else if (e.key === 'Enter' && i >= 0) { e.preventDefault(); ask(bs[i].getAttribute('data-sug'), f.closest('section.chb')); }
    else if (e.key === 'Escape') sugHide(f);
  });

  function mount() { document.querySelectorAll('section.chb:not([data-on])').forEach(function (s) { s.setAttribute('data-on', '1'); render(s); }); }
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', mount);
  /* 2026-12-14: PC는 화면을 연 뒤 한가할 때 자료(kb.json)와 AI 모델을 미리 받아 둠(봇을 열 때 이미 준비). 휴대폰 · 데이터 절약 · 자동 점검 브라우저는 제외 */
  (function () {
    var nav = navigator, mob = /Mobi|Android|iPhone|iPad/i.test(nav.userAgent) || (nav.connection && nav.connection.saveData) || nav.webdriver;
    var go = function () { try { load(); } catch (e) {} if (!mob) { try { aiLoad(true); } catch (e) {} } };
    setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(go); }, 2500);
  })();
  window.__kaaBotNorm = norm; window.__kaaBotSplit = splitTwo;
  window.__kaaBotOut = tmOut; window.__kaaBotIn = tmIn;
  window.__kaaBotReset = function () { ST.ctx = null; };
  window.__kaaBotCtx = llmCtx;   // 점검용: 문장 AI에 넘기는 조회 결과 글
  window.__kaaBotLive = function (q) { return load().then(function () { return answer(tmIn(q)); }).then(tmOut); }; window.__kaaBotAnswer = function (q) { return load().then(function () { return answer(q); }); }; // 점검용(답이 Promise일 수 있음)
  window.__kaaBotAsk = function (q) { return load().then(function () { var w = null; try { w = wxAsk(wxFollow(q)); } catch (e) {} if (!w) ST.wx = null; return w ? w.catch(function () { return answer(q); }) : answer(q); }); }; // 점검용: 날씨 이어 묻기까지 실제 질문과 같은 길
})();
