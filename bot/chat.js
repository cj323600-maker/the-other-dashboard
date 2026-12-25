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
    if (!KBP) KBP = fetch(BASE + 'kb.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { KB = j; return j; });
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
      'section.chb .cba ul.cbl{list-style:none;padding:0!important;margin:8px 0 0!important;display:grid;gap:7px}section.chb .cba ul.cbl li{background:rgba(255,255,255,.05);border:1px solid rgba(140,180,240,.22);border-radius:12px;padding:9px 12px;margin:0!important;line-height:1.55}section.chb .cba b.cbn{color:#fff!important;font-size:1.06em;font-weight:800}',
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
    if ((m = Q.match(/(\d{1,2})\s*[\/.]\s*(\d{1,2})(?!\d)/)) || (m = Q.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/))) {
      o.md = [+m[1], +m[2]];
    } else if ((m = Q.match(/(\d{1,2})\s*월/))) o.month = +m[1];
    else if (/지난\s*달|전월|저번\s*달/.test(Q)) { o.month = LM === 1 ? 12 : LM - 1; if (LM === 1 && !o.year) o.year = LY - 1; }
    else if (/이번\s*달|당월|이달/.test(Q)) o.month = LM;
    // 2026-12-12 사용자 지시: 이번 · 최근 경매 = 가장 최근에 끝난 회차, 지난 · 직전 경매 = 그 전 회차
    if (!o.md && /(최근|지난|이번|직전|마지막|전)\s*(회차|경매)/.test(Q)) o.latest = /직전|지난|전\s*(회차|경매)/.test(Q) && !/최근|이번|마지막/.test(Q) ? 2 : 1;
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
  function src(s) { return '<div class="cbs">출처 · ' + esc(s) + '</div>'; }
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
  var TEAMS = [['출품영업', /출품\s*영업/, ['출품영업']], ['FC', /(^|[^a-z])fc([^a-z]|$)|에프씨/i, ['FC']], ['법인영업', /법인/, ['제휴', '법인(협력점 포함)']],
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
    if (!sc.length) return '<p>' + esc(T[0]) + ' ' + esc(ttl) + ' 자료가 없습니다. 팀별 자료는 2026년 회차만 있습니다.</p>';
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
      h += '<p class="cbm">이 회차의 출품 분류별 자료는 2026년 회차만 있습니다.</p>';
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
    }
    h += table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], rs.map(function (r) { return [md(r[0]), r[3], r[4], r[5]]; }), [0, 0, 0, 'p']);
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  function ansYear(y) {
    var R = rounds(), rs = R.filter(function (r) { return r[1] === y; });
    if (!rs.length) return '<p>' + y + '년 자료가 없습니다. 자료 범위는 2024 ~ ' + lastDate().slice(0, 4) + '년입니다.</p>';
    var s = sum(rs), last = rs[rs.length - 1][0], mmdd = last.slice(5);
    var py = R.filter(function (r) { return r[1] === y - 1 && r[0].slice(5) <= mmdd; }), t = py.length ? sum(py) : null;
    var h = kp(y + '년 · ' + s.c + '개 회차(~' + md(last) + ')', [['출품', n0(s.n) + '대', t ? diffTxt(s.n, t.n, '대') : ''], ['낙찰', n0(s.w) + '대', t ? diffTxt(s.w, t.w, '대') : ''], ['낙찰률', p1(s.p), t ? dP(s.p, t.p) : '']],
      t ? '증감 = 전년 같은 기간(' + t.c + '개 회차, 출품 ' + n0(t.n) + ' · 낙찰 ' + n0(t.w) + '대 · ' + p1(t.p) + ') 대비' : '');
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
    var ttl = nm + ' 수출 국가 순위 · ' + (latest ? md(T.last) + ' 회차' : '2026년 누적');
    return kp(ttl, L.slice(0, 3).map(function (a, i) { return [(i + 1) + '위 ' + a[0], n0(a[idx]) + '대', p1(a[idx] / base * 100), a[1]]; }), nm + ' 수출 회원사 낙찰 ' + n0(base) + '대 · 비중 = 이 차종 수출 낙찰 중') +
      (L.length > 3 ? table(['순위(위)', '국가', '낙찰(대)', '비중(%)'], L.slice(3, 10).map(function (a, i) { return [i + 4, a[0], a[idx], a[idx] / base * 100]; }), [0, 0, 0, 'p']) : '') + src(T.desc);
  }
  // 목표 대수(26년 조정계획, 일보 목표 설정). 2026-12-12 사용자 지적("26년도 출품영업팀 목표 대수")
  function ansTarget(Tm, o) {
    var G = KB.tables['팀별 월 목표 2026']; if (!G) return null;
    var nm = Tm ? Tm[0] : '전사 합계', row = G.rows.filter(function (r) { return r[0] === nm; })[0]; if (!row) return null;
    var ex = row.slice(1, 13), wn = row.slice(13, 25), L = lastDate(), LM = +L.slice(5, 7), mo = o.month || 0;
    var keys = Tm ? Tm[2] : null, act = {}; teams().forEach(function (x) { if (+x[0].slice(0, 4) !== 2026 || (keys && keys.indexOf(x[2]) < 0)) return; var a = act[x[1]] || (act[x[1]] = [0, 0]); a[0] += x[3]; a[1] += x[4]; });
    if (!Tm) { act = {}; rounds().forEach(function (r) { if (r[1] !== 2026) return; var a = act[r[2]] || (act[r[2]] = [0, 0]); a[0] += r[3]; a[1] += r[4]; }); }
    var sum = function (a, n) { var t = 0; for (var i = 0; i < n; i++) t += a[i] || 0; return t; }, hw = wn[0] != null;
    var ya = 0, yw = 0; for (var m = 1; m <= 12; m++) if (act[m]) { ya += act[m][0]; yw += act[m][1]; }
    var c = [['2026년 출품 목표', n0(Math.round(sum(ex, 12))) + '대', '', '월 평균 ' + n0(Math.round(sum(ex, 12) / 12)) + '대'], ['출품 실적(~' + md(L) + ')', n0(ya) + '대', '연 목표의 ' + p1(ya / sum(ex, 12) * 100), '', 'nt']];
    if (hw) c.push(['2026년 낙찰 목표', n0(Math.round(sum(wn, 12))) + '대', '', '낙찰 실적 ' + n0(yw) + '대(' + p1(yw / sum(wn, 12) * 100) + ')']);
    var mm = mo || LM, ma = act[mm] || [0, 0];
    c.push([mm + '월 출품 목표', n0(Math.round(ex[mm - 1])) + '대', ma[0] ? '실적 ' + n0(ma[0]) + '대' + (ex[mm - 1] ? ' · ' + p1(ma[0] / ex[mm - 1] * 100) : '') : '', G.days ? '경매 ' + G.days[mm - 1] + '회 · 주 목표 ' + n0(Math.round(ex[mm - 1] / G.days[mm - 1])) + '대' : '', ma[0] >= ex[mm - 1] ? 'up' : 'dn']);
    if (hw && /낙찰/.test(o.q || '') && !/낙찰률/.test(o.q || '')) c.push([mm + '월 낙찰 목표', n0(Math.round(wn[mm - 1])) + '대', ma[1] ? '실적 ' + n0(ma[1]) + '대' + (wn[mm - 1] ? ' · ' + p1(ma[1] / wn[mm - 1] * 100) : '') : '', G.days ? '경매 ' + G.days[mm - 1] + '회 · 주 목표 ' + n0(Math.round(wn[mm - 1] / G.days[mm - 1])) + '대' : '', ma[1] >= wn[mm - 1] ? 'up' : 'dn']);  // 2026-12-16 점검: 낙찰 목표를 물으면 그 달 낙찰 목표를 앞에
    if (o.month || /이번\s*달|당월/.test(o.q || '')) { var mc = c.pop(); c.unshift(mc); }  // 2026-12-15: 달을 물으면 그 달 목표를 맨 앞에
    var h = kp(nm + ' ' + ((o.month || /이번\s*달|당월/.test(o.q || '')) ? mm + '월 목표 대수' : '2026년 목표 대수'), c, mm === LM ? mm + '월 실적은 경매가 지난 회차까지 · 목표는 월 전체' : '');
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
    var yr = lastDate().slice(0, 4) + '년 누적';
    var h = reg.length ? kp(reg.join(' · ') + ' 권역 · ' + yr, [['권역 수출 낙찰', n0(rsum) + '대', p1(rsum / tot * 100), '수출 누적 ' + n0(tot) + '대 중'], ['국가', rs.length + '개국'], ['수출 회원사', n0(rs.reduce(function (s2, r) { return s2 + r[2]; }, 0)) + '개소', '', '낙찰 회원사 ' + n0(rcnt) + '개소', 'nt']]) :
      kp(yr + ' 수출 낙찰 순위', rs.slice(0, Math.min(3, N)).map(function (r, i) { return [(i + 1) + '위 ' + r[0], n0(r[4]) + '대', p1(r[4] / tot * 100), '최근 회차 ' + n0(r[7]) + '대']; }), '수출 회원사 누적 낙찰 ' + n0(tot) + '대 · 비중 = 수출 누적 중');
    h += table(['순위(위)', '국가', '누적 낙찰(대)', '비중(%)', '최근 회차(대)'], rs.slice(reg.length ? 0 : 3, N).map(function (r, i) { return [i + (reg.length ? 1 : 4), r[0], r[4], r[4] / tot * 100, r[7]]; }), [0, 0, 0, 'p', 0], [4]);
    return h + src(T.desc);
  }


  /* 공매(2026-12-12 사용자 지적 "공매 물어봤는데 엉뚱한 소리"): 일보 공매 탭과 같은 원천, 낙찰률 = 낙찰 ÷ (낙찰 + 유찰) */
  function ansPub(o) {
    var T = KB.tables['공매 회차별']; if (!T) return null;
    var R = T.rows, m, sel, ttl, L = lastDate(), LY = +L.slice(0, 4);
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
    else if (o.latest || /최근|마지막|직전/.test(o.q)) { var dn = R.filter(function (r) { return r[4] + r[5] > 0; }); sel = dn.slice(-1); ttl = '최근 종료 공매 ' + (sel[0] ? sel[0][0] + '회차' : ''); }
    if (sel && !sel.length) return '<p>' + esc(ttl) + ' 자료가 없습니다. 공매 자료는 ' + R[0][0] + '회차(' + md(R[0][1]) + ' 시작)부터 있습니다.</p>' + src(T.desc);
    var all = sum(R), h = '';
    if (!sel) {  // 기본: 누적 + 이번 달
      var mm = R[R.length - 1][1].slice(0, 7), cur = R.filter(function (r) { return r[1].slice(0, 7) === mm; }), c = sum(cur);
      h += '<p><b>공매 누적(' + R[0][0] + '~' + R[R.length - 1][0] + '회차) 출품 ' + n0(all.n) + '대 · 낙찰 ' + n0(all.w) + '대 · 유찰 ' + n0(all.l) + '대 · 낙찰률 ' + rt(all.w, all.l) + '</b>(종료분 기준, 진행 중 · 예정 ' + n0(all.rp) + '대 제외)</p>';
      h += '<p>' + (+mm.slice(5)) + '월(시작일 기준) 출품 ' + n0(c.n) + '대 · 낙찰 ' + n0(c.w) + '대 · 유찰 ' + n0(c.l) + '대 · 낙찰률 ' + rt(c.w, c.l) + (c.rp ? ' · 진행 중 · 예정 ' + n0(c.rp) + '대' : '') + '</p>';
      sel = R.slice(-6); ttl = '최근 6개 회차';
    } else {
      var a = sum(sel);
      h += '<p><b>' + esc(ttl) + ' 출품 ' + n0(a.n) + '대 · 낙찰 ' + n0(a.w) + '대 · 유찰 ' + n0(a.l) + '대 · 낙찰률 ' + rt(a.w, a.l) + '</b>' + (a.rp ? '(진행 중 · 예정 ' + n0(a.rp) + '대 제외)' : '') + '</p>';
    }
    if (sel.length === 1) h += '<p>기간 ' + md(sel[0][1]) + ' ~ ' + md(sel[0][2]) + '(시작 ~ 종료)</p>';   // 2026-12-16 02시 점검: 회차 기간
    h += table(['회차', '기간(시작 ~ 종료)', '출품(대)', '낙찰(대)', '유찰(대)', '진행 · 예정(대)', '낙찰률(%)', '응찰 회원(명)', '입찰(건)'],
      sel.map(function (r) { return [r[0] + '회차', md(r[1]) + ' ~ ' + md(r[2]), r[3], r[4], r[5], r[6] + r[7], rt(r[4], r[5]), r[8] == null ? '-' : r[8], r[9] == null ? '-' : r[9]]; }), null, [5, 7, 8]);
    return h + src(T.desc + ' · 공매 유찰 뒤 경매 전환은 일간보고 공매 탭');
  }

  function ansStock(o) {
    var J = KB.tables['유찰 재고 판정별'], V = KB.tables['현재 유찰 재고 차량'];
    var toks = o.q.replace(/[^\w가-힣 ]/g, ' ').split(' ').filter(function (t) { return t.length >= 2 && !/재고|유찰|판정|차량|알려|정리|목록|현황|얼마|있는|대수|가격|조정|회원|부족|출품|몇|현재|지금|남은|전체|모든|총/.test(t) && !STOP.test(t) && !/^(대상|물어|궁금|부탁|확인|보여|해줘|해주세요|있을까|줄래|얼마야)/.test(t); });
    var cars = [];
    if (toks.length) cars = V.rows.filter(function (r) { var s = r[1] + ' ' + r[2] + ' ' + r[11]; return toks.some(function (t) { return inNm(s, t); }); });
    if (cars.length) {
      var h = '<p><b>' + esc(toks.join(' · ')) + ' 유찰 재고 ' + n0(cars.length) + '대</b>(가격 조정 · 회원 부족 판정 차량 기준)</p>';
      h += table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '판정'], cars.slice(0, 12).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[13]]; }), null, [0, 2]);
      if (cars.length > 12) h += '<p class="cbm">12대까지 표시. 나머지는 매칭테이블 현재 유찰 재고 화면에서 확인합니다.</p>';
      return h + src(V.desc);
    }
    var tmh = teamHit(o.q);
    if (tmh) { var tr = V.rows.filter(function (r) { return r[10] === tmh[0]; }), tp = tr.filter(function (r) { return r[13] === '가격 조정'; }).length;
      return '<p><b>' + esc(tmh[0]) + ' 유찰 재고 ' + n0(tr.length) + '대</b>(가격 조정 ' + n0(tp) + ' · 회원 부족 ' + n0(tr.length - tp) + '대, ' + esc(J.last) + ' 경매 기준)</p>' + table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '판정'], tr.slice().sort(function (a, b) { return b[5] - a[5]; }).slice(0, 10).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[13]]; }), null, [0, 2]) + '<p class="cbm">유찰 많은 10대까지 표시.</p>' + src(V.desc); }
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
      var ag = {}; V.rows.forEach(function (r) { var a = ag[r[10]] || (ag[r[10]] = { p: 0, m: 0 }); a[r[13] === '가격 조정' ? 'p' : 'm']++; });
      var ks = Object.keys(ag).sort(function (a, b) { return (ag[b].p + ag[b].m) - (ag[a].p + ag[a].m); });
      return '<p><b>출품 팀별 유찰 재고</b>(가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대)</p>' + table(['출품 팀', '가격 조정(대)', '회원 부족(대)', '합계(대)'], ks.map(function (k) { return [k, ag[k].p, ag[k].m, ag[k].p + ag[k].m]; })) + src(V.desc);
    }
    var tot = J.total || J.rows.reduce(function (s, r) { return s + r[1]; }, 0);
    return kp('현재 유찰 재고 ' + n0(tot) + '대 · ' + J.last + ' 경매 기준', J.rows.map(function (r) { return [r[0], n0(r[1]) + '대', p1(r[1] / tot * 100)]; })) + src(J.desc);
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
    var SYN = { '환율': ['원/달러', '원/루블', '원/100엔'], '원달러': ['원/달러'], '달러': ['원/달러'], '루블': ['원/루블'], '엔화': ['원/100엔'], '유가': ['두바이유'], '금리': ['기준금리', '국고채'], '글로비스': ['현대글로비스'], '케이카': ['KG모빌리티플랫폼', 'K-car'], '오토벨': ['현대글로비스'], '정확도': ['평균 오차'], '오차': ['평균 오차'] };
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
    return '<ul class="cbl">' + items.map(function (x) { return '<li>' + hn(esc(tidy(x.l))) + (one ? '' : '<span>' + esc(x.d) + '</span>') + '</li>'; }).join('') + '</ul>' + (one ? src(items[0].d) : '');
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
    return '<p><b>국제 동향 지표</b>(일간보고 국제 동향 탭)</p>' + table(['지표', '값', '날짜 · 주기', '전년 대비', '전주 · 전월 대비'], rows, null, [2]) + src('일간보고 국제 동향');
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
  function nextAuc() {
    var d = KB && KB.docs.filter(function (x) { return x.name === '일간보고'; })[0], m = d && d.text.match(/경매일\s*(\d{1,2})\/(\d{1,2})\(([월화수목금토일])\)/);
    var r = m ? { t: m[1] + '/' + m[2] + '(' + m[3] + ')', mo: +m[1], dd: +m[2] } : null;
    try {   // 2026-12-16 22:41 점검: 일보 경매일이 이미 지났거나 오늘 끝났으면 오늘 뒤 첫 수요일
      var n = new Date(Date.now() + 9 * 3600e3), y = n.getUTCFullYear(), td = n.toISOString().slice(0, 10);
      var rd = r ? y + '-' + String(r.mo).padStart(2, '0') + '-' + String(r.dd).padStart(2, '0') : '';
      if (!r || rd < td || (rd === td && lastDate() >= td)) {
        var k = 1; while ((n.getUTCDay() + k) % 7 !== 3) k++;
        var w = new Date(Date.UTC(y, n.getUTCMonth(), n.getUTCDate()) + k * 864e5);
        r = { t: (w.getUTCMonth() + 1) + '/' + w.getUTCDate() + '(수)', mo: w.getUTCMonth() + 1, dd: w.getUTCDate() };
      }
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
    [/연애|결혼|여자\s*친구|남자\s*친구|애인|소개팅|(?<!업)데이트|사랑|좋아하는\s*사람|가족|(?<![가-힣])아이(?!오닉|패드|폰|템|디|콘)|육아/, ['그런 고민은 제가 답을 드리기 어렵네요. 대신 업무 자료 찾는 일은 확실히 도와 드릴게요.', '개인적인 이야기는 제가 잘 모르지만, 좋은 일만 있으시길 바랍니다.']],
    [/(너|넌|당신|봇)\s*(는|은|도)?\s*(뭐\s*)?(몇\s*살|나이|성별|남자|여자|사람|인간|살아\s*있|감정|기분|꿈|좋아하|좋아해|싫어하|싫어해|잠|밥|먹어|쉬어|피곤|힘들)|너\s*(이름|정체)|사람\s*이야|로봇\s*이야/, ['저는 사람이 아니라 ERP 자료를 찾아 답하는 AI 봇이에요. 나이도 기분도 없지만, 언제든 질문에 답할 준비는 되어 있습니다.', '저는 전략기획팀이 만든 AI 봇이라 쉬거나 먹지 않아요. 대신 24시간 자료를 찾아 드릴 수 있습니다.']],
    [/농담|웃겨|웃긴|재밌는\s*(얘기|이야기)|재미있는\s*이야기|심심|놀아|장난|(?<!부탁)드립(?!니다|니까|게요|겠)/, ['재미있는 이야기는 서툴지만, 낙찰률이 오르는 날은 저도 웃음이 납니다. 궁금한 숫자가 있으면 물어봐 주세요.', '농담은 제 특기가 아니에요. 대신 숫자는 정확하게 찾아 드릴게요.']],
    [/우주|고양이|강아지|반려|운동|헬스|다이어트|잠이\s*안|불면|머리\s*아파|감기|병원|아파|이사|차\s*사고\s*싶|이직|자격증|공부|운전\s*연습|취미|산책/, ['그건 제가 도와 드리기 어려운 이야기네요. 대신 경매 · 실적 숫자가 필요하면 언제든 찾아 드릴게요.', '저는 ERP 자료만 알고 있어서 그 이야기는 잘 몰라요. 업무 숫자라면 바로 도와 드릴게요.']],
    [/수도|번역|영어로|계산해|코딩|프로그래밍|파이썬|엑셀\s*함수|vlookup|xlookup|함수|수식|피벗|단축키|맞춤법|사전|뜻이\s*뭐|백과|역사|과학|수학/, ['일반 지식 질문에는 제가 답하지 못해요. 저는 ERP에 게시된 경매 · 실적 자료로만 답하는 봇입니다.', '그 질문은 제 자료 밖이에요. ERP 보고서 숫자라면 바로 찾아 드릴 수 있습니다.']],
    [/연봉|월급|급여|보너스|성과급|인사\s*발령|승진|휴가\s*(규정|며칠)|복지|출근\s*시간|근무\s*시간/, ['인사 · 급여 관련 내용은 제가 다루지 않아요. 경영지원 담당 부서에 문의해 주세요.', '그 부분은 회사 규정이라 담당 부서에 확인하시는 게 정확합니다. 저는 실적 자료를 찾아 드려요.'], 2],
    [/정치|대통령|선거|국회|종교|교회|절|성당/, ['정치 · 종교 이야기는 제가 답하지 않습니다. 업무 자료가 필요하시면 말씀해 주세요.'], 2],
    [/도와\s*줘|도움|살려|어떻게\s*써|사용법|사용\s*방법|뭘\s*물어|뭐\s*물어/, ['이렇게 물어보시면 됩니다. "12/9 회차 결과", "11월 팀별 매출이익", "수출 국가별 낙찰 순위", "다음 경매 낙찰 예상", "유찰 재고 판정별 대수". 날짜 · 팀 · 지표를 넣을수록 정확해집니다.'], 2]
  ];
  /* 2026-12-25: 글쓰기 부탁(메일 문구 · 보고서 제목 등)과 중고차 상식은 AI 일반 답변으로. 실적 숫자가 필요한 글은 제외 */
  var WRT = /(메일|이메일|문자|카톡|문구|제목|인사말|초안|멘트|공지|안내문|문장|축사|건배사|자기소개)\S*\s*.{0,14}(써|다듬|추천|만들|작성|고쳐|고치|바꿔|지어|번역|알려)|감가\S*\s*(심|큰|적|작|없|많)|중고차\s*(살\s*때|고르는|고를\s*때|사는\s*법|구매\s*(팁|요령))/, WRX = /출품|낙찰|매출|이익|실적|회차|재고|공매|수출|\d+\s*월|주간\s*보고|일간\s*보고|월간\s*보고|주보|일보|월보|요청\s*리스트|기사|뉴스|전화|번호/;
  function casual(q, early) {
    var x = fluff(q); if (WRT.test(x) && !WRX.test(x)) return tkc('글쓰기나 일반 상식은 AI가 답하는데, 지금은 AI 답을 받기 어렵습니다.'); if (early && /바이브|클로드|claude|gpt|누가\s*만들|누가\s*관리|만든\s*(사람|곳|팀)|개발자|이름이?\s*(뭐|머)|정체|누구야|너\s*누구/i.test(x)) return null; x = x.replace(/^\s*(점심|저녁|커피|밥)\s*(먹고|마시고)\s*(보려는데|보려고|볼\s*건데|확인하려는데)\s*/, ''); x = x.replace(/^\s*(?:(?:점심|저녁|퇴근|회의)\s*시간\s*(?:전에|되기\s*전에)|경매\s*(?:끝나기|시작하기|열리기)\s*전에)\s*/, ''); var xt = x.replace(/어제|엊그제|그저께|그제|이따가|아까|방금|오늘|내일|지금/g, ' '); if (early && syn(xt) !== xt) return null; var xg = xt.replace(/(새해|신년|인생|개인|다이어트|운동|공부|올해의?)\s*(목표|계획|다짐)/g, ' '); var ps = PERS.test(xg); if (!x || BIZX.test(ps ? xg.replace(/나라|국가/g, ' ') : xg)) return null;
    try { if (teamHit(xg) || (!ps && (countriesHit(xg) || []).length) || docHint(xg).length || carHit(xg)) return null; } catch (e) {}
    try { var tk1 = talk(x); if (tk1) return tk1; } catch (e) {}   // 업무 낱말이 없을 때는 기존 안내 답(talk)을 먼저
    for (var i = 0; i < CAS.length; i++) if (CAS[i][0].test(x)) {
      if (!CAS[i][1]) { var d = new Date(Date.now() + 9 * 36e5), wd = '일월화수목금토'[d.getUTCDay()]; return tkc('오늘은 ' + d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일(' + wd + '), 지금은 ' + d.getUTCHours() + '시 ' + d.getUTCMinutes() + '분입니다(한국 시각). 다음 경매는 ' + (function () { var n = new Date(d.getTime() + ((3 - d.getUTCDay() + 7) % 7) * 864e5); return (n.getUTCMonth() + 1) + '/' + n.getUTCDate(); })() + '(수)입니다.', 2); }
      return tkc(pickv(CAS[i][1], x), CAS[i][2]);
    }
    if (early) return null;
    /* 2026-12-24: 묻는 말이 아닌 짧은 혼잣말("집 도착", "보고 끝났다")에는 '자료 밖' 안내 대신 짧게 받음 */
    if (x.length <= 14 && !/[?？]|뭐|무엇|어디|언제|누구|왜|어떻게|얼마|몇|알려|보여|추천|뜻|설명|해\s*줘|있나|있어|되나|가능|까\s*$|니\s*$|냐\s*$/.test(x)) return tkc(pickv(['그러셨군요. 궁금한 실적이 있으면 언제든 편하게 물어봐 주세요.', '네, 잘 들었습니다. 필요한 숫자가 생기면 바로 찾아 드리겠습니다.', '그렇군요. 오늘도 고생 많으셨습니다. 확인할 숫자가 있으면 불러 주세요.'], x));
    return tkc(pickv(['그 질문은 ERP 자료 밖이라 제가 답하기 어려워요. 경매 · 실적 · 수출 · 유찰 재고처럼 ERP에 있는 내용을 물어봐 주세요.', '죄송하지만 그건 제가 아는 범위가 아니에요. 저는 ERP에 게시된 숫자로만 답합니다. 예를 들어 "12/9 회차 결과"처럼 물어봐 주세요.', '제가 답할 수 있는 자료가 없네요. 출품 · 낙찰 · 팀 실적 · 매출이익 같은 업무 질문이라면 바로 찾아 드릴게요.'], x));
  }
  function talk(q) {
    if (/(너|카봇|봇)\s*(는|도|은)?\s*(쉬는\s*날|쉬어|쉬니|휴가|퇴근|잠\s*(자|은))/.test(String(q || ''))) return '<p class="cbtalk">카봇(KAA BOT)은 쉬는 날 없이 언제든 답합니다. 경매 · 실적 · 수출이 궁금하면 물어봐 주세요.</p>';   // 2026-12-20
    if (/반출/.test(q) && /공매/.test(q)) return tk('반출증이 나간 공매 유찰 차는 경매장을 나간 차라 공매 회원 연락 대상에서 뺍니다. 공매 뒤 경매에 다시 나와 유찰된 차는 경매장 재고라 그대로 둡니다. 남은 대수는 "공매 유찰 차량 몇 대 남았어"로 물어보세요.');
    var x = String(q || '').trim(), na, k;
    if (/^(ㅋ|ㅎ|ㅇ|ㄴ|\.|\?|!|~)+$|^(테스트|test|ㅌㅅㅌ|있어\??|하이|안녕\S*)\s*[?!.~]*$/i.test(x)) return tk('네, 질문을 기다리고 있습니다. 출품 · 낙찰 · 팀 실적 · 수출 · 유찰 재고 · 공매를 물어봐 주세요.<br>' + EX);
    if (/접속\s*(기록|몇|건|수|자|현황)|방문자?\s*(수|몇|기록)|몇\s*명\s*(들어|접속|봤)/.test(x) && !/공매|입찰|응찰|경매\s*참여/.test(x)) return tk('ERP 접속 기록은 카봇(KAA BOT)이 다루지 않습니다. 왼쪽 메뉴 관리 > 접속 기록 화면에서 일자 · 화면별 접속 수를 확인해 주세요. 카봇(KAA BOT)이 받은 질문 수는 "카봇(KAA BOT) 질문 몇 건"으로 물어보시면 됩니다.');
    var SCOPE = /(자료|데이터|숫자|실적|erp)\s*(관련|관련된|에\s*대한)?\s*(것|거|질문)?\s*만\s*(질문|물어|답|대답|가능)|(무엇|뭐|어디)\s*까지\s*(물어|질문|답|대답)|(다른|일반|아무|업무\s*외|일상)\s*(것|거|질문|얘기|이야기)\s*(도|은|는)?\s*(돼|되나|가능|할\s*수|답|대답)|질문\s*(범위|가능\s*범위)/i, WHYQ = /(왜|무슨\s*이유로?|어째서|어떻게)\s*(이런|저런|그런|이|저|그)?\s*(답|대답)|(답|대답)\s*(을|를)?\s*(준|한|낸)\s*(이유|근거)|(엉뚱|이상|틀린|잘못된)\s*(한\s*)?(답|대답)|질문\s*(이랑|과|하고)\s*(답|대답)\s*(이|가)?\s*(다르|안\s*맞|안맞)|동문서답/, MSC = '업무 숫자는 ERP에 게시된 자료로만 답합니다. 일간 · 주간 · 월간보고, 회원사 분석, 출품 및 낙찰 추이, 출품 구조 분석, 매칭테이블, KAI 라이브 옥션, 수출시장 환경모니터, 국내 경매장 시장, 예측통계 정기점검의 숫자와 문구를 찾아 보여 드립니다. 맛집 · 여행 · 상식처럼 업무와 상관없는 이야기도 편하게 물어보셔도 됩니다. 이때는 AI가 일반 지식으로 답하고 \'ERP 자료 아님\' 표시를 붙입니다. 예: "12/9 회차 출품 · 낙찰", "11월 팀별 매출이익", "수출 국가별 낙찰 순위", "다음 경매 낙찰 예상"', MWHY = '카봇(KAA BOT)은 질문의 낱말(회차 날짜 · 팀 · 지표 · 화면 이름)로 게시된 화면에서 가장 가까운 줄을 찾아 보여 줍니다. 맞는 낱말을 찾지 못하면 비슷한 낱말이 들어간 다른 화면의 줄이 나올 수 있습니다. 정확한 답을 받으려면 날짜(12/9) · 팀(출품영업) · 지표(낙찰 · 매출이익) · 화면 이름(주간보고)을 함께 넣어 물어 주세요. 엉뚱한 답이 나온 질문은 정기 점검 때 모아 고칩니다.', xb = x.replace(/자료|데이터|숫자|실적|erp/gi, '');
    if ((SCOPE.test(x) || WHYQ.test(x)) && !BIZW.test(xb)) return tk((WHYQ.test(x) ? MWHY + (SCOPE.test(x) ? ' ' : '') : '') + (SCOPE.test(x) ? MSC : ''));
    if (/(질문|물어\s*본|사용|이용|대화)\s*(을|를|은|는)?\s*(얼마나|몇\s*(번|개|건|명)|횟수|건수|수)|(몇|얼마나)\s*(번|개|건|명)?\s*(물어|질문|사용|이용)|몇\s*명이?\s*(써|쓰|사용|물어)/.test(x) && /(너|kaa|봇|bot|여기|지금까지|오늘|이번\s*주)/i.test(x) && !/(공매|입찰|응찰|경매|회원사|출품|낙찰)/.test(x)) {
      if (!BQ) return tk('카봇(KAA BOT) 사용 기록을 불러오는 중입니다. 잠시 뒤 다시 물어봐 주세요.');
      var pgs = Object.keys(BQ.pg).sort(function (a, b) { return BQ.pg[b] - BQ.pg[a]; }).map(function (k) { return k + ' ' + n0(BQ.pg[k]) + '건'; }).join(' · ');
      return kp('카봇(KAA BOT) 질문 ' + n0(BQ.tot) + '건' + (BQ.first ? ' · ' + BQ.first + '부터' : ''), [['오늘', n0(BQ.td) + '건', ''], ['최근 7일', n0(BQ.w7) + '건', ''], ['물어본 기기', n0(BQ.dev) + '대', '']], '화면별 ' + pgs + ' · 질문 글은 잠긴 채 보관(내용은 표시하지 않음) · 전략기획팀 기기 제외' + (BQ.up ? ' · ' + BQ.up + ' 기준' : '')) + src('보고서 점검 프로그램 KAA Bot 사용 기록');
    }
    /* 2026-12-21 점검(새 화면 · 기능 질문): 작업 관제 · 팀 관제 사무실 · 요청 리스트 · 일보 게시 · 오더 이행 · 경매장 주차 */
    if (/작업\s*관제|점검\s*프로그램|관제\s*(?:화면|센터|실(?:은|이|\s|$))/.test(x) && !/팀\s*관제|매치|매칭/.test(x) && /뭐|무엇|란|이야|어디|설명|소개|어떻게/.test(x) && !/오류|몇\s*건/.test(x)) return tk('작업 관제 · 점검 프로그램은 ERP 관리 메뉴 화면입니다. 3D 사무실에서 보고서 · 분석 · 시장 정보 · 예측 · MATCH-UP · KAI 수출 · 출품 구조 · 카봇 방의 상태와 숫자를 한눈에 보고, 오른쪽에 다음 경매 예상 · 점검 5가지 · 경매 준비 단계가 나옵니다. 오른쪽 위 "점검 상세"를 누르면 보고서 점검 화면이 열립니다.');
    if (/관제\s*사무실|팀\s*사무실/.test(x) && /뭐|무엇|어디|설명|소개|어떻게|보|들어/.test(x)) return tk('팀 관제 사무실은 MATCH-UP 프로젝트 첫 화면(왼쪽 메뉴 맨 위)입니다. 직전 경매 결과 → 남은 유찰 차량 판정(가격 조정 · 회원 부족 · 차량 상태 확인) → 팀별 할 일 → 이행률을 한 장의 흐름도로 보여 주고, 상자를 누르면 해당 목록으로 이동합니다.');
    if (/요청\s*리스트|요청\s*(몇|건수)|받은\s*요청/.test(x) && /몇|건|얼마|현황|있어/.test(x) && !/공매|입찰|응찰/.test(x)) return tk('요청 리스트는 팀끼리 실시간으로 주고받는 장부라 카봇(KAA BOT) 자료에는 들어 있지 않습니다. MATCH-UP 프로젝트의 요청 리스트에서 팀별 요청 · 진행 · 완료 건수를 바로 볼 수 있습니다.');
    if (/주차\s*(돼|되|가능|할\s*수|공간|장|요금|비)/.test(x) && !/\d\s*주차/.test(x)) return tk('경매장 주차 · 출입 안내는 게시 자료에 없습니다. 경매지원팀에 문의해 주세요.');
    if (/일보|일간\s*보고/.test(x) && /나왔|올라|게시|언제|기준일|최신/.test(x) && !/매출|낙찰|출품|예상/.test(x)) { var dd = docOf('일간보고'), m1 = dd && dd.text.match(/기준일\s*(\d{4})\.(\d{2})\.(\d{2})\s*\(([^)]+)\)/); if (m1) return tk('최신 일간보고는 기준일 ' + (+m1[2]) + '/' + (+m1[3]) + '(' + m1[4] + ') 판입니다. 일간보고는 평일 18시가 조금 지나 그날 원천으로 만들어 올립니다.'); }
    if (/오더/.test(x) && /이행|따랐|지켰|내린|내렸/.test(x) && !/시뮬|했다면/.test(x)) { var kd = docOf('매칭테이블 오더 차량 KPI'), TM = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)'], tq = TM.filter(function (t) { return x.indexOf(t.replace('(시너지)', '')) >= 0 || (t === '코오롱인증중고차(시너지)' && /시너지/.test(x)); })[0];
      if (kd) { var T0 = kd.text, i0 = tq ? T0.indexOf(tq, T0.indexOf('위')) : T0.indexOf('② 가격 조정 필요 재고'), seg = i0 >= 0 ? T0.slice(i0) : '', m2 = seg.match(/희망가 내린 차\s*\n?\s*([\d.]+)%\s*\n?\s*([\d,]+)대 중 ([\d,]+)대 낙찰/);
        if (m2) return tk((tq || '전체') + ' · 12/9 가격 조정 오더 뒤 희망가를 내린 차 ' + m2[2] + '대 중 ' + m2[3] + '대 낙찰(' + m2[1] + '%)입니다. 팀별 오더 이행률(오더 차 중 희망가를 내린 비율)과 차량별 잘한 것 · 못한 것은 팀 관제 사무실의 팀 방을 누르면 나옵니다.'); } }
    // 2026-12-23 04:41 점검: MATCH-UP 낱말 뜻(뜻을 묻는 질문만, 대수 질문은 이전 답)
    if (/(?:무슨|어떤)\s*뜻|뜻이|의미|(?:가|이|은|는|란)?\s*(?:뭐야|뭐지|뭔가요|뭐예요|무엇|뭐임)|기준이\s*(?:뭐|어떻)|(?:기준\s*낙찰가|요청\s*희망가|희망가|오더)\S*\s*(?:어떻게|무슨\s*수로)\s*(?:정|계산|나|구|만)/.test(x) && !/몇|대수|얼마|차종|순위|목록|제일|가장|\d\s*위/.test(x)) {
      var DF = [[/기준\s*낙찰가/, '기준 낙찰가는 최근 6개월(없으면 2026년 전체)에 낙찰된 같은 차종 · 트림 · 연식 · 유종 차량 가운데 사고 구분 · 선루프 · 평가등급 · 주행거리가 가장 비슷한 1대의 낙찰가에 조건 차이를 반영한 값입니다(주행거리 1만 km 2% · 평가등급 한 단계 2.5% · 선루프 8% · 골격판금 6% · 사고 등급 B 이하 15%, 5만원 단위). 예를 들어 그 차보다 주행거리가 2만 km 많으면 4% 낮춰 봅니다. 희망가가 이 값보다 얼마나 높고 낮은지로 유찰 재고를 구분합니다.'],
        [/요청\s*희망가/, '요청 희망가는 기준 낙찰가 +5% 이하(5만원 단위)이고 적어도 4%는 내려 달라고 요청합니다. 희망가가 기준 낙찰가보다 0~15% 높은 차량에만 요청하므로 내려 달라는 폭은 대체로 4~9%입니다.'],
        [/가격\s*가이드\s*(?:없|어려)/, '가격 가이드 어려움은 비교할 낙찰 차량이 최근 6개월(없으면 2026년 전체)에 없거나 희망가가 기준 낙찰가보다 15% 넘게 높아 이번에는 요청하지 않는 차량입니다. 출품사가 희망가를 내려 15% 안에 들어오면 다음 오더에서 요청합니다.'],
        [/회원\s*부족/, '회원 부족은 희망가가 기준 낙찰가 이하(−15%까지)라 희망가 조정을 요청하지 않는 차량입니다. 비슷한 다른 낙찰 차가 모두 희망가 이상에 팔린 차와 최근 8개 회차에 낙찰이 한 대도 없는 차종도 여기에 넣습니다. 회원운영팀은 이 가운데 부재자 입찰이 있던 차량의 입찰 회원과 같은 차를 낙찰받았던 비활성 회원사에 연락합니다.'],
        [/차량\s*상태\s*확인/, '차량 상태 확인은 희망가가 기준 낙찰가보다 15% 넘게 낮은데도 유찰된 차량입니다. 값이 싼데 안 팔린 이유(사고 · 상태)를 경매운영팀이 확인합니다. 비교한 낙찰 차와의 조건 차이는 기준 낙찰가에 이미 들어 있습니다(12/23 오더부터).'],
        [/보류/, '재출품 확인 전 보류는 요청을 받고도 재출품이 없었던 출품처의 가격 조정 차량입니다. 출품 팀이 다음 경매 재출품 여부를 확인할 때까지 요청 희망가를 비워 두고 요청하지 않으며, 확인되면 요청 대상에 들어갑니다(12/23 오더부터).'],
        [/요청\s*제외/, '요청 제외는 가격 조정 오더에는 들어 있지만 요청을 보내지 않기로 한 차량입니다. 오더 대수는 그대로 두고 남은 요청 대수에서만 뺍니다.'],
        [/부재자/, '부재자 입찰이 있던 유찰 차량은 경매에서 부재자 입찰이 들어왔지만 유찰된 회원 부족 차량입니다. 회원운영팀이 입찰했던 회원에게 다음 경매 재출품을 안내하며, 입찰 회원은 ERP 부재자 입찰 내역에서 확인합니다(12/23 오더부터).'],
        [/요청\s*기한/, '요청 기한은 다음 경매 전날(화) 낮 12시입니다. 그때까지 답이나 결과가 없으면 요청 리스트에 기한 지남으로 표시됩니다.'],
        [/가격\s*조정/, '가격 조정은 희망가가 기준 낙찰가보다 0~15% 높아 유찰된 차량입니다. 출품 팀이 희망가를 기준 낙찰가 +5%(5만원 단위) 이하로, 적어도 4%는 낮추도록 협의합니다. 재출품 확인 전 보류 차량은 요청하지 않습니다. 요청 기한은 경매 전날(화) 낮 12시입니다.'],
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
      if (today) { try { var ymd = k.y + '-' + String(k.mo).padStart(2, '0') + '-' + String(k.dd).padStart(2, '0'); if (lastDate() >= ymd) { var nd = new Date(Date.UTC(k.y, k.mo - 1, k.dd) + 7 * 864e5); return tk('경매는 매주 수요일에 열립니다. 오늘(' + na.t + ') 경매는 끝났고, 다음 경매는 ' + (nd.getUTCMonth() + 1) + '/' + nd.getUTCDate() + '(수)입니다. 오늘 결과는 "오늘 경매 결과"로, 다음 회차 예상은 다음 날 일간보고부터 "다음 경매 예상 낙찰"로 물어봐 주세요.'); } } catch (e) {} }
      var rest = ''; if (na && /남(은|았|아)|일정|까지|마지막/.test(x)) { var dd = [], y0 = k.y, d0 = new Date(Date.UTC(y0, na.mo - 1, na.dd)); for (var w = 0; w < 6; w++) { var dw = new Date(d0.getTime() + w * 7 * 864e5); if (dw.getUTCMonth() + 1 !== na.mo) break; dd.push((dw.getUTCMonth() + 1) + '/' + dw.getUTCDate() + '(수)'); } rest = ' ' + na.mo + '월 남은 경매는 수요일 기준 ' + dd.length + '회(' + dd.join(' · ') + ')이며, 휴무 일정은 경매지원팀 공지를 확인해 주세요.'; }
      return tk('경매는 매주 수요일에 열립니다.' + (na ? (today ? ' 오늘(' + na.t + ') 경매가 있습니다.' : ' 다음 경매는 ' + na.t + '입니다.') : '') + rest + (/휴무|쉬|안\s*하/.test(x) ? ' 연말 · 명절 휴무 일정은 게시 자료에 없어 경매지원팀 공지를 확인해 주세요.' : '') + ' 경매 결과는 경매 당일 저녁 일간보고에, 재무 확정 매출이익은 다음 날 주간보고에 반영됩니다.<br>예상 숫자는 "다음 경매 예상 낙찰"처럼 물어봐 주세요.');
    }
    if (/(경매장|경매)\s*(은|는)?\s*(위치|어디(야|에|서|있)|주소|오시는\s*길)/.test(x) && !/타\s*경매장|다른|순위|비교/.test(x)) return tk('경매는 경기도 안성 경매장에서 열립니다. 자세한 주소 · 오시는 길은 게시 자료에 없어 경매지원팀에 문의해 주세요.');
    if (!/가입\s*신청\s*중|신청\s*중인?\s*회원|(몇|수)\s*(개소|곳|명)?\s*$|몇\s*개소/.test(x) && /가입\s*(방법|하려면|어떻게|절차|신청|하는\s*법)|어떻게\s*가입|출품\s*(하려면|방법|절차|신청)|수수료\s*(율|기준|얼마|몇)|이용\s*방법/.test(x)) return tk('게시된 보고서에는 회원 가입 · 출품 절차 · 수수료 기준 안내가 없습니다. 회원 가입은 회원운영팀, 출품은 출품영업팀, 수수료 기준은 경매지원팀에 문의해 주세요.<br>수수료 매출 실적은 "12월 수수료 매출"처럼 물어봐 주세요.');
    if (/대표|사장|회장|ceo|임원|조직도|담당자|연락처|전화|이메일|메일/i.test(x)) return tk('임원 · 담당자 · 연락처 정보는 카봇(KAA BOT)이 다루지 않습니다. 경매 · 실적 숫자를 물어봐 주세요.<br>' + EX);
    if (/무료|유료|요금|비용|돈\s*(드|들|내)/.test(x) && (/카봇|봇|bot|너|이거|여기|erp|사용|이용/i.test(x) || x.length <= 9)) return tk('카봇(KAA BOT)은 ERP 화면 안에서 동작해 별도 이용 요금이 없습니다.');
    if (/보안|개인\s*정보|기록\s*(돼|되|남)|저장\s*(돼|되)|누가\s*(봐|보)|감시/.test(x)) return tk('서비스 개선을 위해 질문 수와 질문 글을 기록합니다. 질문 글은 잠근(암호화) 상태로 보관해 전략기획팀만 볼 수 있고, 전화번호 · 메일 같은 개인정보는 보내기 전에 가립니다. 답에는 개인정보 · 원가 자료를 쓰지 않습니다.');
    if (/^(erp|이알피|포털)\s*(가|이|는|은)?\s*(뭐|무엇|뭔)/i.test(x) || /erp\s*(뭐야|가\s*뭐|란)/i.test(x)) return tk('ERP(전략기획 ERP 포털)는 일간 · 주간 · 월간보고, 회원사 분석, 출품 및 낙찰 추이, 매칭테이블 등 전략기획팀 보고서를 한곳에 모은 화면입니다. 왼쪽 메뉴에서 각 보고서를 열 수 있습니다.');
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
    var i = t.lastIndexOf('순위 · 팀 · 확정 출품대수 · 낙찰대수 · 매출이익'); if (i < 0) return null;
    var b = t.slice(i, i + 4000), rows = [], m, re = /\d · ([^\n·]+?) · ([\d,]+) · ([\d,]+) · (\d+)% · ([\d.]+)%\s*\n기준 [\d.]+ · ([\d,]+) · ([\d,]+) · ([\d.]+)% · ([\d.]+) · ([\d.]+) · [▲▼]?\s*[\d.]+ ·\s*\n(\d+)%/g;
    var num = function (s) { return +String(s).replace(/,/g, ''); };
    while ((m = re.exec(b))) { var nm = TMN.filter(function (x) { return m[1].indexOf(x) === 0; })[0] || m[1]; rows.push({ t: nm, n: [num(m[3]), num(m[2])], nr: num(m[4]), w: [num(m[7]), num(m[6])], r: +m[8], g: [+m[10], +m[9]], gr: +m[11] }); }
    var s = b.match(/· 합계 · ([\d,]+) · ([\d,]+) · (\d+)% · [\d.]+% · ([\d,]+) · ([\d,]+) · ([\d.]+)% · ([\d.]+) · ([\d.]+) · [▲▼]?\s*[\d.]+ ·\s*\n(\d+)%/);
    var c = b.match(/전사 매출이익재무 확정[^\n]*? · ([\d.]+) · ([\d.]+) · [▲▼]?\s*[\d.]+ ·\s*\n(\d+)%/);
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
    if (M.co) cards.push(['전사 매출이익(재무 확정)', M.co.g[0].toFixed(2) + '억원', '달성률 ' + M.co.gr + '%', '목표 ' + M.co.g[1].toFixed(2) + '억원', M.co.gr >= 100 ? 'up' : 'dn']);
    var rs = M.rows.slice().sort(function (a, b) { return b.g[0] - a.g[0]; });
    return kp(ttl, cards, '목표 = 지난 회차까지의 목표 합 · 팀 매출이익 = 팀 KPI 기준(VAT 별도) · 전사 = 팀 합계 − 에누리 · 성능점검 원가 등') +
      table(['팀', '출품(대)', '출품 목표(대)', '낙찰(대)', '낙찰률(%)', '매출이익(억원)', '매출이익 목표(억원)', '달성률(%)'], rs.map(function (r) { return [r.t, r.n[0], r.n[1], r.w[0], r.r, r.g[0].toFixed(2), r.g[1].toFixed(2), r.gr]; }), [0, 0, 0, 0, 'p', 0, 0, 0]) +
      src('일간보고 ' + M.mo + '월 누적 팀별 성적표(경매 다음 날 집계 · 재무 확정)');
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
    [/카이(?=\s|$)/g, 'KAI'], [/재고자산/g, '재고 자산'], [/판단불가/g, '가격 가이드 어려움'], [/가격가이드(?:없음|어려움)/g, '가격 가이드 어려움'], [/가격가이드/g, '가격 가이드'], [/공매\s*연락\s*돌리기\s*전에?\s*/g, ' '], [/요즘\s*(?=안\s*나가|안\s*팔|못\s*판)/g, ''], [/가격\s*가이드\s*(?:없(?:음|는)|어려(?:움|운))\s*(?:차량|차)?/g, '유찰 재고 가격 가이드 어려움 차량'], [/유찰재고/g, '유찰 재고'],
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
    s = s.replace(/전\s*달(?!하|받|드|해|됐|된|이\s*안)/g, '지난달').replace(/yoy/gi, '전년 대비').replace(/mom|전월\s*비(?!교)/gi, '지난달 이번달 비교');
    s = s.replace(/올\s*한\s*해|연초\s*부터|올해\s*들어(서)?|금년\s*들어(서)?|올\s*들어/g, '올해 ').replace(/(\d{1,2}\s*월|하반기|상반기|분기)\s*들어(서)?/g, '$1 ').replace(/누계/g, '누적').replace(/지금\s*까지|현재\s*까지|여태(까지)?/g, ' ');
    /* 2026-12-14 03시 점검: 같은 분기 · 이번 분기, 분기 질문의 '비교'는 분기 답(전년 같은 기간 대비 포함)으로 */
    try { var cq = Math.ceil(+lastDate().slice(5, 7) / 3); s = s.replace(/(작년|전년도?|지난해)\s*(같은|동)\s*분기/g, '올해 ' + cq + '분기 ').replace(/(이번|올|금|같은|현재|이)\s*분기/g, cq + '분기 '); } catch (e) {}
    if (/[1-4]\s*분기|상반기|하반기/.test(s)) s = s.replace(/(이?랑|와|과|하고)?\s*비교(해\s*줘|해\s*봐|하면|해|좀)?/g, ' ');
    s = s.replace(/(최근|지난)\s*(한|1)\s*(달|개월)/g, '최근 4주 ');
    s = s.replace(/여름(철)?(에)?/g, '6~8월 ').replace(/연말(에)?/g, '12월 ').replace(/연초(에)?/g, '1월 ');
    if (LY === 2026) s = s.replace(/추석\s*(주간|주|연휴|때)?(\s*(경매|회차))?/g, '9/22 회차 ');
    // 지지난주 · N주 전 · 지난 수요일
    s = s.replace(/지지난\s*주|전전\s*주|저저번\s*주/g, function () { return mdOf(R[R.length - (done ? 3 : 2)]) + ' 회차 '; });
    s = s.replace(/(\d|한|두|세|네)\s*주\s*전/g, function (x, n) { n = { '한': 1, '두': 2, '세': 3, '네': 4 }[n] || +n; return mdOf(R[R.length - (done ? 1 : 0) - n]) + ' 회차 '; });
    s = s.replace(/지난\s*주\s*수요일/g, '지난주 ').replace(/(지난|저번|이번)\s*수요일(\s*(경매|회차))?/g, '최근 경매 ').replace(/수요일\s*(경매|회차)/g, '최근 경매 ');
    // 2026-12-15 09:41: 작년 같은 주 · 작년 이번 주 · 작년 같은 회차 → 1년 전 가장 가까운 회차
    if ((m = s.match(/(작년|전년|지난해)\s*(같은\s*주|이번\s*주|같은\s*회차|이맘때\s*회차|이맘때\s*경매)/))) { var lt = Date.parse(R[R.length - 1][0]) - 364 * 864e5, bb = null; R.forEach(function (r) { if (r[1] !== LY - 1) return; var dd = Math.abs(Date.parse(r[0]) - lt); if (!bb || dd < bb[0]) bb = [dd, r]; }); if (bb) s = s.replace(m[0], (LY - 1) + '년 ' + mdOf(bb[1]) + ' 회차 '); }
    // 작년 이맘때 · 전년 동월
    if ((m = s.match(/(작년|전년|지난해)\s*(이맘때|같은\s*달|같은\s*기간|동월|동기)(\s*(대비|보다|이랑|랑|하고|와|과))?/))) s = s.replace(m[0], /\d{1,2}\s*월/.test(s.replace(m[0], '')) ? ' 전년 대비 ' : (LY - 1) + '년 ' + LM + '월 ');
    if (/지난\s*달/.test(s) && /이번\s*달|당월/.test(s)) s = s.replace(/지난\s*달/, (LM === 1 ? 12 : LM - 1) + '월 ').replace(/이번\s*달|당월/, LM + '월 ');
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
    if (!sc.rs.length) return '<p>' + esc(sc.t) + ' 팀별 자료가 없습니다. 팀별 자료는 2026년 회차만 있습니다.</p>';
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
    if (!sc.rs.length) return '<p>' + esc(sc.t) + ' 팀별 자료가 없습니다. 팀별 자료는 2026년 회차만 있습니다.</p>';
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
      return kp(nm + ' · ' + B.t + ' 회차당 평균(' + A.t + ' 대비)', [['회차당 출품', n0(bn) + '대', diffTxt(bn, an, '대'), A.t + ' ' + n0(an) + '대'], ['회차당 낙찰', n0(bw) + '대', diffTxt(bw, aw, '대'), A.t + ' ' + n0(aw) + '대'], ['낙찰률', p1(b.p), dP(b.p, a.p), A.t + ' ' + p1(a.p)]], A.t + ' ' + a.c + '개 · ' + B.t + ' ' + b.c + '개 회차') +
        table(['기간', '회차(개)', '출품(대)', '낙찰(대)', '회차당 출품(대)', '회차당 낙찰(대)', '낙찰률(%)'], [[A.t, a.c, a.n, a.w, an, aw, a.p], [B.t, b.c, b.n, b.w, bn, bw, b.p]], [0, 0, 0, 0, 0, 0, 'p']) + src(T ? '일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)' : '출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
    }
    var h = kp(nm + ' · ' + B.t + '(' + A.t + ' 대비)', [['출품', n0(b.n) + '대', diffTxt(b.n, a.n, '대'), A.t + ' ' + n0(a.n) + '대'], ['낙찰', n0(b.w) + '대', diffTxt(b.w, a.w, '대'), A.t + ' ' + n0(a.w) + '대'], ['낙찰률', p1(b.p), dP(b.p, a.p), A.t + ' ' + p1(a.p)]],
      (a.c && b.c && a.c !== b.c ? '회차 수가 다름(' + A.t + ' ' + a.c + '개 · ' + B.t + ' ' + b.c + '개 회차) · 회차당 출품 ' + n0(Math.round(a.n / a.c)) + ' → ' + n0(Math.round(b.n / b.c)) + '대, 낙찰 ' + n0(Math.round(a.w / a.c)) + ' → ' + n0(Math.round(b.w / b.c)) + '대' : ''));
    h += table(['기간', '출품(대)', '낙찰(대)', '낙찰률(%)'], [[A.t, a.n, a.w, a.p], [B.t, b.n, b.w, b.p]], [0, 0, 0, 'p']);
    return h + src(T ? '일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)' : '출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }
  /* 팀 월별 추이 */
  function ansTeamTrend(T, o) {
    var y = o.year || +lastDate().slice(0, 4), by = {}; teams().forEach(function (x) { if (+x[0].slice(0, 4) !== y || T[2].indexOf(x[2]) < 0) return; var a = by[x[1]] || (by[x[1]] = [0, 0, {}]); a[0] += x[3]; a[1] += x[4]; a[2][x[0]] = 1; });
    var ks = Object.keys(by).map(Number).sort(function (a, b) { return a - b; }); if (!ks.length) return '<p>' + esc(T[0]) + ' ' + y + '년 자료가 없습니다. 팀별 자료는 2026년 회차만 있습니다.</p>';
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
      var c = L[j].split(' · ').map(function (x) { return x.trim(); }); if (c.length < 5) { if (rows.length) break; continue; }
      var nm = c[0], n = pr(c[cN]), w = pr(c[cW]); if (!n) { if (rows.length) break; continue; }
      rows.push({ nm: nm, n: n, w: w, r: c[cR], nw: cNew >= 0 ? (c[cNew] || '').replace(/(\d%)(신규)/, '$1 · $2') : '', p: cP >= 0 ? pr(c[cP]) : null, a: cA >= 0 ? c[cA] : '', one: c1 >= 0 && /^[\d.]+$/.test(c[c1] || '') ? +c[c1] : per1[nm], why: cY >= 0 ? (c[cY] || '').replace(/(억원)(?=[가-힣])/g, '$1 · ') : '' });
      if (/^합계/.test(nm)) break;
    }
    var ttl = (L[3] || '').replace(/\s*\(.*$/, ''), fc = name === '일간보고';
    return (d.BD = { rows: rows, t: ttl, fc: fc, name: name, unit: name === '월간보고' ? '월 목표' : '주 목표', head: L[1] || '' });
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
      [f + '낙찰', n0(r.w[0]) + '대', r.w[1] ? '달성률 ' + pct(r.w[0], r.w[1]) : '', (r.w[1] ? B.unit + ' ' + n0(r.w[1]) + '대 · ' : '') + '낙찰률 ' + r.r, r.w[1] && r.w[0] >= r.w[1] ? 'up' : 'dn']];
    if (r.p) c.push([f + '매출이익', r.p[0].toFixed(2) + '억원', r.a ? '달성률 ' + r.a : '', r.p[1] != null ? B.unit + ' ' + r.p[1].toFixed(2) + '억원' : '', parseFloat(r.a) >= 100 ? 'up' : 'dn']);
    if (r.one != null) c.push(['낙찰 1대당 매출이익', r.one.toFixed(1) + '만원', '', '', 'nt']);
    var cap = (r.nw ? '신규 출품 비중 ' + r.nw : '') + (r.why ? (r.nw ? ' · ' : '') + '미달 원인: ' + r.why : (/원인|왜|이유/.test(q) && parseFloat(r.a) >= 100 ? ' · 매출이익 목표를 달성해 미달 원인이 없습니다' : ''));
    return kp(T[0] + ' · ' + B.t + (B.fc ? ' 예상' : ' 실적'), c, cap) + src(B.name + ' 팀별 성적표' + (B.fc ? '(경매 전 예상, 달성률 = ' + B.unit + ' 대비)' : '(달성률 = ' + B.unit + ' 대비)'));
  }
  function ansBoardAll(B, q) {
    var rows = B.rows.filter(function (r) { return !/^합계/.test(r.nm); }), tot = B.rows.filter(function (r) { return /^합계/.test(r.nm); })[0];
    var one = /1\s*대당|대당/.test(q), want = /못|미달|부진|안\s*좋|낮은|꼴찌/.test(q) ? 'lo' : /달성한|달성\s*팀|채운|넘긴|잘\s*한|높은|1\s*등|제일/.test(q) ? 'hi' : '';
    var key = one ? function (r) { return r.one == null ? -1 : r.one; } : function (r) { return parseFloat(r.a) || 0; };
    var S = rows.slice().sort(function (a, b) { return key(b) - key(a); }); if (want === 'lo') S.reverse();
    var ok = rows.filter(function (r) { return parseFloat(r.a) >= 100; }), ng = rows.filter(function (r) { return r.a && parseFloat(r.a) < 100; });
    var f = B.fc ? '예상 ' : '';
    var h = one ? kp(B.t + ' 팀별 낙찰 1대당 매출이익' + (B.fc ? '(예상)' : ''), S.slice(0, 3).map(function (r, i) { return [(want === 'lo' ? '낮은 순 ' : '') + (i + 1) + '위 ' + r.nm, r.one != null ? r.one.toFixed(1) + '만원' : '-', '', '낙찰 ' + n0(r.w[0]) + '대', 'nt']; })) :
      kp(B.t + ' 팀별 ' + f + '매출이익 달성률(' + B.unit + ' 대비)', [['목표 달성', ok.length + '개 팀', '', ok.map(function (r) { return r.nm + ' ' + r.a; }).join(' · ') || '없음', 'up'], ['목표 미달', ng.length + '개 팀', '', ng.map(function (r) { return r.nm + ' ' + r.a; }).join(' · ') || '없음', 'dn']].concat(tot && tot.p ? [['합계 ' + f + '매출이익', tot.p[0].toFixed(2) + '억원', tot.a ? '달성률 ' + tot.a : '', tot.p[1] != null ? '목표 ' + tot.p[1].toFixed(2) + '억원' : '', parseFloat(tot.a) >= 100 ? 'up' : 'dn']] : []));
    var fr = function (v) { return v ? n0(v[0]) + ' / ' + (v[1] == null ? '-' : n0(v[1])) : '-'; }, fp = function (v) { return v ? v[0].toFixed(2) + ' / ' + (v[1] == null ? '-' : v[1].toFixed(2)) : '-'; };
    h += table(['팀', '출품 / 목표(대)', f + '낙찰 / 목표(대)', '낙찰률(%)', f + '매출이익 / 목표(억원)', '달성률(%)', '낙찰 1대당(만원)'], S.concat(tot ? [tot] : []).map(function (r) { return [r.nm, fr(r.n), fr(r.w), r.r, fp(r.p), r.a || '-', r.one != null ? r.one.toFixed(1) : '-']; }), null, [3]);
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
  var NODATA = [[/(팀|부서|회사|직원|팀별)\s*인원|인원\s*(수|몇)|직원\s*수|임직원|퇴사|채용/, '인원 · 인사 자료', /응찰|입찰|공매|회원|참여/], [/인센티브|성과급|연봉|급여|월급|보너스/, '인센티브 · 급여 자료'], [/날씨|주가|주식(?!\s*회사)|코스피|비트코인|맛집|점심|나스닥/, '그 내용'], [/수수료율|수수료\s*(체계|요율)/, '수수료율 · 수수료 기준'], [/직원\s*(이|은|수)?\s*몇\s*명|몇\s*명\s*(이야|일해|근무)/, '인원 · 인사 자료', /응찰|입찰|공매|회원|참여|바이어|수출/], [/연락처|전화\s*번호|핸드폰|휴대폰|이메일|사업자\s*번호|대표자/, '연락처 · 차대번호 같은 개인정보'], [/^(?!.*(유찰|재고|매칭)).*(평균\s*낙찰가|낙찰\s*단가|시세\s*(얼마|알려))/, '차종별 평균 낙찰가 · 시세'], [/엠파크|aj\s*셀카|오토허브\s*셀카/i, '그 경매장 자료(국내 경매장 시장은 한국자동차경매협회 회원사 9개 기준)'], [/유로|위안|wti|브렌트/i, '그 지표(국제 동향에는 원/달러 · 원/루블 · 원/100엔 · 기준금리 · 국고채 3년 · 두바이유 · SCFI · 수출금액지수가 있습니다)']];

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
      h += kp(r[0] + ' · ' + L.slice(0, 4) + '년 누적(~' + md(L) + ')', [['누적 낙찰', n0(r[4]) + '대', '수출의 ' + p1(r[4] / tot * 100), '수출 국가 ' + rankOf(r) + '위 · ' + r[1], 'nt'], ['최근 회차(' + md(L) + ')', n0(r[7]) + '대', t7 ? '그 회차 수출의 ' + p1(r[7] / t7 * 100) : '', '', 'nt'],
        [LM + '월 회차당 평균', n0(r[6]) + '대', (d >= 0 ? '+' : '▼') + n0(Math.abs(d)) + '대' + (r[5] ? '(' + (d >= 0 ? '+' : '▼') + Math.abs(d / r[5] * 100).toFixed(1) + '%)' : ''), PM + '월 회차당 ' + n0(r[5]) + '대 대비'], ['수출 회원사', n0(r[2]) + '개소', '', '낙찰 회원사 ' + n0(r[3]) + '개소', 'nt']]);
    } else h += table(['국가', '권역', '순위(위)', '누적 낙찰(대)', '수출 비중(%)', PM + '월 회차당(대)', LM + '월 회차당(대)', '최근 회차(대)', '수출 회원사(개소)'], hits.map(function (r) { return [r[0], r[1], rankOf(r), r[4], r[4] / tot * 100, r[5], r[6], r[7], r[2]]; }), [0, 0, 0, 0, 'p', 0, 0, 0, 0], [1, 8]);
    return h + src(T.desc);
  }
  function ansCountryCars(hits, q) {   // 국가 → 많이 사는 차종
    var X = KB.tables['수출 차종 × 국가'], nm = hits.map(function (r) { return r[0]; }), rs = X.rows.filter(function (r) { return nm.indexOf(r[1]) >= 0 && r[0] !== '미상'; }), ag = {};
    rs.forEach(function (r) { var a = ag[r[0]] || (ag[r[0]] = [r[0], 0, 0]); a[1] += r[3]; a[2] += r[4]; });
    var L = Object.keys(ag).map(function (k) { return ag[k]; }).sort(function (a, b) { return b[1] - a[1]; }), tot = L.reduce(function (s, a) { return s + a[1]; }, 0); if (!L.length) return null;
    return kp(nm.join(' · ') + ' 회원사가 많이 낙찰한 차종 · 2026년 누적', L.slice(0, 3).map(function (a, i) { return [(i + 1) + '위 ' + a[0], n0(a[1]) + '대', p1(a[1] / tot * 100), '최근 회차 ' + n0(a[2]) + '대', 'nt']; }), '차종이 확인된 낙찰 ' + n0(tot) + '대 중 비중') +
      table(['순위(위)', '차종', '2026년 낙찰(대)', '비중(%)', '최근 회차(대)'], L.slice(3, 12).map(function (a, i) { return [i + 4, a[0], a[1], a[1] / tot * 100, a[2]]; }), [0, 0, 0, 'p', 0], [4]) + src(X.desc);
  }
  function ansCarTop(q, o) {   // 수출 차종 순위
    var X = KB.tables['수출 차종 × 국가'], ag = {}, lt = o.latest === 1;
    X.rows.forEach(function (r) { if (r[0] === '미상') return; var a = ag[r[0]] || (ag[r[0]] = [r[0], 0, 0]); a[1] += r[3]; a[2] += r[4]; });
    var ix = lt ? 2 : 1, L = Object.keys(ag).map(function (k) { return ag[k]; }).sort(function (a, b) { return b[ix] - a[ix]; }), tot = L.reduce(function (s, a) { return s + a[ix]; }, 0), N = o.topN || 10;
    return kp('수출 회원사가 많이 낙찰한 차종 · ' + (lt ? md(X.last) + ' 회차' : '2026년 누적'), L.slice(0, 3).map(function (a, i) { return [(i + 1) + '위 ' + a[0], n0(a[ix]) + '대', p1(a[ix] / tot * 100), '', 'nt']; }), '차종이 확인된 수출 낙찰 ' + n0(tot) + '대 중 비중') +
      table(['순위(위)', '차종', '낙찰(대)', '비중(%)'], L.slice(3, Math.max(N, 4)).map(function (a, i) { return [i + 4, a[0], a[ix], a[ix] / tot * 100]; }), [0, 0, 0, 'p']) + src(X.desc);
  }
  function ansCarCell(cars, hits) {   // 차종 × 국가 칸 값
    var X = KB.tables['수출 차종 × 국가'], nm = hits.map(function (r) { return r[0]; }), rs = X.rows.filter(function (r) { return cars.names.indexOf(r[0]) >= 0; }), mine = rs.filter(function (r) { return nm.indexOf(r[1]) >= 0; });
    var a = mine.reduce(function (s, r) { return s + r[3]; }, 0), b = mine.reduce(function (s, r) { return s + r[4]; }, 0), all = rs.reduce(function (s, r) { return s + r[3]; }, 0);
    return kp(cars.label + ' × ' + nm.join(' · ') + ' · 2026년 누적', [['낙찰', n0(a) + '대', all ? cars.label + ' 수출의 ' + p1(a / all * 100) : '', cars.label + ' 수출 낙찰 ' + n0(all) + '대 중', 'nt'], ['최근 회차(' + md(X.last) + ')', n0(b) + '대']]) +
      (mine.length > 1 ? table(['차종', '국가', '2026년 낙찰(대)', '최근 회차(대)'], mine.sort(function (x, y) { return y[3] - x[3]; }).slice(0, 10).map(function (r) { return [r[0], r[1], r[3], r[4]]; })) : '') + src(X.desc);
  }
  function ansRegionAll(regs, q) {
    var T = ctable(), by = {}, tot = 0; T.rows.forEach(function (r) { var a = by[r[1]] || (by[r[1]] = [r[1], 0, 0, 0, 0, 0]); a[1] += r[4]; a[2] += r[2]; a[3] += r[3]; a[4] += r[7] || 0; if (!/미확정|^기타$/.test(r[0])) a[5]++; tot += r[4]; });
    var L = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return (a[0] === '기타') - (b[0] === '기타') || b[1] - a[1]; });
    if (regs && regs.length) L = L.filter(function (a) { return regs.indexOf(a[0]) >= 0; });
    var nC = T.rows.filter(function (r) { return !/미확정|^기타$/.test(r[0]); }).length;
    return kp((regs && regs.length ? regs.join(' · ') + ' 권역' : '권역별 수출 낙찰') + ' · ' + lastDate().slice(0, 4) + '년 누적', L.slice(0, 3).map(function (a, i) { return [(regs && regs.length ? '' : (i + 1) + '위 ') + a[0], n0(a[1]) + '대', '수출의 ' + p1(a[1] / tot * 100), '국가 ' + a[5] + '개국 · 수출 회원사 ' + n0(a[2]) + '개소', 'nt']; }), '수출 회원사 누적 낙찰 ' + n0(tot) + '대 · 국가 ' + nC + '개국 · 권역 ' + (Object.keys(by).length - (by['기타'] ? 1 : 0)) + '개') +
      table(['권역', '누적 낙찰(대)', '수출 비중(%)', '국가(개국)', '수출 회원사(개소)', '낙찰 회원사(개소)', '최근 회차(대)'], L.map(function (a) { return [a[0], a[1], a[1] / tot * 100, a[5], a[2], a[3], a[4]]; }), [0, 0, 'p', 0, 0, 0, 0], [5, 6]) + src(T.desc);
  }
  function ansExportTotal(q, o) {
    var T = ctable(), R = rounds(), LY = +lastDate().slice(0, 4), tot = T.rows.reduce(function (s, r) { return s + r[4]; }, 0), t7 = T.rows.reduce(function (s, r) { return s + (r[7] || 0); }, 0), LR = R[R.length - 1];
    var yw = sum(R.filter(function (r) { return r[1] === LY; })).w, dom = /내수/.test(q) && !/수출/.test(q);
    var mem = T.rows.reduce(function (s, r) { return s + r[2]; }, 0), act = T.rows.reduce(function (s, r) { return s + r[3]; }, 0);
    var c = dom ? [[LY + '년 내수 낙찰(전사 − 수출 회원사)', n0(yw - tot) + '대', '전사의 ' + p1((yw - tot) / yw * 100), '전사 낙찰 ' + n0(yw) + '대', 'nt'], ['최근 회차(' + md(LR[0]) + ') 내수', n0(LR[4] - t7) + '대', '그 회차의 ' + p1((LR[4] - t7) / LR[4] * 100), '낙찰 ' + n0(LR[4]) + '대 중', 'nt']] :
      [[LY + '년 수출 회원사 낙찰', n0(tot) + '대', '전사의 ' + p1(tot / yw * 100), '전사 낙찰 ' + n0(yw) + '대', 'nt'], ['최근 회차(' + md(LR[0]) + ') 수출', n0(t7) + '대', '그 회차의 ' + p1(t7 / LR[4] * 100), '낙찰 ' + n0(LR[4]) + '대 중', 'nt'], ['수출 회원사', n0(mem) + '개소', '', '낙찰 회원사 ' + n0(act) + '개소', 'nt']];
    var cap = (o.month || (o.year && o.year !== LY) || (o.md && !(findRound(o) && findRound(o)[0] === LR[0]))) ? '국가 · 수출 회원사 값은 ' + LY + '년 누적과 최근 회차(' + md(LR[0]) + ')만 게시돼 있습니다. 월별 수출 대수 · 비중은 월간보고 · 회원사 분석 화면에 있습니다.' : '수출 = 수출 회원사 낙찰 기준(회원사 분석)';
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
    if (notLatest && (hits.length || regs.length || ex)) perNote = '<p class="cbm">국가별 값은 ' + LY + '년 누적 · 직전 달과 이번 달 회차당 평균 · 최근 회차(' + md(LR[0]) + ')만 게시돼 있어 ' + LY + '년 누적으로 답합니다.</p>';
    var m = q.match(/(?:탑|top|상위)\s*(\d{1,2})|(\d{1,2})\s*(?:위까지|등까지|개만|개국|개 나라|나라)/i); if (m) o.topN = Math.min(+(m[1] || m[2]), 30);
    if (!hits.length && ex && WORLD.test(q)) { var wn = q.match(WORLD)[0]; return '<p><b>' + esc(wn) + '은(는) 수출 회원사 국가 목록에 없습니다.</b></p><p>회원사 분석의 수출 회원사 국가는 ' + ctable().rows.filter(function (r) { return !/미확정|^기타$/.test(r[0]); }).length + '개국입니다. 상위 국가는 "수출 국가 순위"로 볼 수 있습니다.</p>'; }
    var whatCar = /무슨\s*차|어떤\s*차|뭐\s*(를)?\s*(사|가져|많이)|차종|인기\s*(차|모델)|많이\s*(사는|사가는|팔리는|나가는)\s*차|모델/.test(q);
    if (hits.length && cars) return perNote + ansCarCell(cars, hits);
    if (hits.length && whatCar) return perNote + (ansCountryCars(hits, q) || '');
    if (cars && !hits.length && (ex || /어디/.test(q))) return perNote + ansCarCountry(cars.names, o);
    if (!hits.length && whatCar && ex) return perNote + ansCarTop(q, o);
    if (/회원사/.test(q) && /그룹|미낙찰|낙찰\s*(을)?\s*안\s*한|회원사당|내수\s*회원/.test(q)) {
      var D0 = KB.docs.filter(function (d) { return d.name === '회원사 분석'; })[0], LS0 = D0 ? D0.text.split('\n').map(function (l) { return l.trim(); }) : [], gi = -1, G = []; var dmN0 = (D0 && (D0.text.match(/내수 ([\d,]+)개소/) || [])[1]) || '';
      for (var z = 0; z < LS0.length; z++) if (/^회원사 그룹 구성/.test(LS0[z])) { gi = z; if (!/내수/.test(q) || (dmN0 && LS0[z].indexOf(dmN0) >= 0)) break; }
      if (gi >= 0) for (var z2 = gi + 1; z2 < gi + 14 && z2 < LS0.length; z2++) { var gm = LS0[z2].match(/^(A|B|C|D|미낙찰) ([\d,]+)$/); if (gm) G.push([gm[1] === '미낙찰' ? '미낙찰' : gm[1] + '그룹', gm[2]]); }
      var val = function (lb) { var k = LS0.indexOf(lb); return k >= 0 ? LS0[k + 1] : ''; }, dm0 = D0 && D0.text.match(/내수 ([\d,]+)개소/);
      if (/내수\s*회원/.test(q) && !/그룹|미낙찰|회원사당/.test(q) && dm0) return kp('내수 회원사 · ' + LY + '년', [['내수 회원사', dm0[1] + '개소']], '수출 회원사 명단(회원사 분석)에 없는 낙찰 회원 전체 · 출처 · 회원사 분석');   // 2026-12-16: 내수 회원사 수를 물으면 수출 그룹 구성으로 답하던 것
      if (G.length) return kp(LS0[gi], G.map(function (g) { return [g[0], g[1] + '개소']; }), '그룹 = 올해 낙찰 대수 기준 구분(회원사 분석 화면의 기준) · 회원사당 ' + val('회원사당') + ' · 평균 낙찰가 ' + val('평균 낙찰가') + (dm0 ? ' · 내수 회원사 ' + dm0[1] + '개소' : '')) + src('회원사 분석(수출 회원사)');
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
      return kp('수출 회원사 · ' + LY + '년(~' + md(lastDate()) + ')', [['수출 회원사', n0(mem) + '개소'], ['낙찰 회원사', n0(act) + '개소', p1(act / mem * 100), '올해 1대 이상 낙찰', 'nt']].concat(dm ? [['내수 회원사', dm[1] + '개소']] : [])) + src(T.desc);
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
    if (/회원\s*부족|가격\s*조정|유찰\s*재고/.test(q)) q = q.replace(/(수요\s*-?\s*공급\s*)?매칭\s*테이블/g, ' ');   // 2026-12-16 20:41 점검: '매칭테이블 회원 부족 차종 1위'
    if (!/유찰|재고|판정|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가|표본\s*부족|관찰\s*(?:판정|차|대상)|출품\s*번호|\d{3,4}\s*번\s*차/.test(q)) return null;
    if (/재고\s*(자산|평가|기간|원가|금액|추이)|평가액|kai|라이브|카이(?!엔)|매칭|공매|오더|시뮬|낙찰률|낙찰\s*률|한\s*번도|재출품|유찰\s*(률|율)|주보|일보|월보|보관(?!\s*일)|수출\s*업체|조건|모집|활성|erp|매입\s*원가/i.test(q)) return null;
    if ((o.md || o.month || (o.year && o.year !== +lastDate().slice(0, 4))) && !/재고/.test(q)) return null;   // 지난 회차의 유찰 대수는 이 표로 답할 수 없음
    var J = KB.tables['유찰 재고 판정별'], V = KB.tables['현재 유찰 재고 차량'], tot = J.total || J.rows.reduce(function (s, r) { return s + r[1]; }, 0);
    if (/차대\s*번호|차대|vin/i.test(q)) return '<p><b>차대번호는 게시하지 않는 정보라 답하지 않습니다.</b></p><p>유찰 재고는 출품번호 · 차종 · 연식 · 트림 · 유찰 횟수 · 희망가 · 낙찰가 중앙값 · 판정 · 출품 팀으로 찾을 수 있습니다.</p>';
    if (/색상|색깔|컬러|보관\s*일|입고\s*일|(?<!플랫폼\s*)매입\s*(가(?!\s*격)|원가)|원가|마진|연락처|전화|대표/.test(q)) return '<p><b>그 항목은 유찰 재고 게시 자료에 없습니다.</b></p><p>있는 칸은 출품번호 · 차종 · 연식 · 트림 · 사고 구분 · 주행거리 · 최근 기간 유찰 횟수 · 희망가 · 낙찰가 중앙값 · 출품처 · 출품 팀 · 유종 · 평가등급 · 판정입니다.</p>';
    if (o.year && o.year !== +lastDate().slice(0, 4)) return '<p><b>유찰 재고는 현재(' + esc(J.last) + ' 경매 기준) 값만 게시돼 있습니다.</b> 지난 시점의 유찰 재고는 자료에 없습니다.</p>' + kp('현재 유찰 재고 ' + n0(tot) + '대 · ' + J.last + ' 경매 기준', J.rows.map(function (r) { return [r[0], n0(r[1]) + '대', p1(r[1] / tot * 100)]; })) + src(J.desc);
    if (/(평가\s*)?등급\s*별|사고\s*(구분\s*)?별/.test(q)) {   // 2026-12-16 12:41 점검: 평가등급 · 사고 구분별 대수
      var gi = /사고/.test(q) ? 3 : 12, gc = {}; V.rows.forEach(function (r) { var g = r[gi] || '-'; gc[g] = (gc[g] || 0) + 1; });
      var gk = Object.keys(gc).sort(function (a, b) { return gc[b] - gc[a]; }), gn = gi === 3 ? '사고 구분' : '평가등급';
      return kp(gn + '별 유찰 재고 · ' + J.last + ' 경매 기준', gk.slice(0, 8).map(function (g) { return [g, n0(gc[g]) + '대', p1(gc[g] / V.rows.length * 100), '가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대 중']; })) + src(J.desc);
    }
    var conds = [], rows = V.rows.slice(), m;
    if ((m = q.match(/출품\s*번호\s*(\d{3,4})|(\d{3,4})\s*번(?:\s*차)?/))) { var no = m[1] || m[2], one = rows.filter(function (r) { return String(r[0]) === no; })[0];
      if (!one) return '<p><b>출품번호 ' + no + '은(는) 유찰 재고 목록(가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대)에 없습니다.</b></p>';
      return kp('출품번호 ' + no + ' · ' + one[1], [one[7] ? ['희망가', n0(one[6]) + '만원', (one[8] >= 0 ? '+' : '▼') + Math.abs(one[8]) + '%', '낙찰가 중앙값 ' + n0(one[7]) + '만원 대비', one[8] > 0 ? 'dn' : 'up'] : ['희망가', n0(one[6]) + '만원', '', '기준 낙찰가 없음 · 비교할 낙찰 차량 없음', 'nt'], ['최근 기간 유찰', one[5] + '회'], ['판정', one[13]], ['출품 팀', one[10], '', one[9], 'nt']], one[2] + ' · ' + one[3] + ' · 주행 ' + one[4] + '만 km · ' + one[11] + ' · 평가 ' + one[12]) + src(V.desc); }
    var jd = /가격\s*조정/.test(q) ? '가격 조정' : /회원\s*부족/.test(q) ? '회원 부족' : /차량\s*상태\s*확인|상태\s*확인/.test(q) ? '차량 상태 확인' : /가격\s*가이드\s*(?:없|어려)/.test(q) ? '가격 가이드 어려움' : /판단\s*불가/.test(q) ? '가격 가이드 어려움' : /표본\s*부족/.test(q) ? '표본 부족' : /관찰/.test(q) ? '관찰' : '';
    var Ts = teamsHit(q).filter(function (t) { return !/제휴/.test(t[0]); }), fu = FUEL.filter(function (f) { return f[0].test(q); })[0], cars = carsHit(q.replace(/가격\s*가이드\s*(?:없음|어려움)|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가|표본\s*부족|관찰|평가\s*등급\s*[a-f]{1,2}(?![a-z])|(?:^|[^a-z])[a-f]{1,2}\s*등급/gi, ' '));
    var nmin = (m = q.match(/(\d)\s*(?:회|번|차례)\s*(?:이상|넘게|넘는|넘은|넘어간|초과)/)) ? +m[1] + (/넘|초과/.test(m[0]) ? 1 : 0) : /오래된|장기|묵은|묵힌|오래\s*(안|못)/.test(q) ? 5 : 0;
    if ((jd === '차량 상태 확인' || jd === '가격 가이드 어려움' || jd === '표본 부족' || jd === '관찰')) { var jr = J.rows.filter(function (r) { return r[0] === jd; })[0]; if (!jr) return null;
      return kp(jd + ' 판정 ' + n0(jr[1]) + '대 · ' + J.last + ' 경매 기준', [[jd, n0(jr[1]) + '대', p1(jr[1] / tot * 100), '현재 유찰 재고 ' + n0(tot) + '대 중', 'nt']], '차량 목록은 가격 조정 · 회원 부족 판정만 게시돼 있습니다. ' + jd + ' 차량 목록은 MATCH-UP 프로젝트 화면에서 확인합니다.') + src(J.desc); }
    if (jd) { rows = rows.filter(function (r) { return r[13] === jd; }); conds.push(jd); }
    if (Ts.length) { rows = rows.filter(function (r) { return Ts.some(function (t) { return r[10] === t[0]; }); }); conds.push(Ts.map(function (t) { return t[0]; }).join(' · ')); }
    if (fu) { rows = rows.filter(function (r) { return r[11] === fu[1]; }); conds.push(fu[1]); }
    // 2026-12-16 12:41 점검: 사고 구분 · 평가등급으로도 찾기
    var acc = /골격|판금/.test(q) ? '골격판금' : /사고\s*등급\s*b|사고\s*(이력\s*)?(있는|난)|사고차/i.test(q) ? '사고 등급 B 이하' : /무사고|단순\s*교환/.test(q) ? '무사고 · 단순교환' : '';
    if (acc) { rows = rows.filter(function (r) { return r[3] === acc; }); conds.push(acc); }
    var gm = q.match(/평가\s*등급\s*([a-f]{1,2})(?![a-z])|(?:^|[^a-z])([a-f]{1,2})\s*등급/i), gd = gm ? (gm[1] || gm[2]).toUpperCase() : '';
    if (gd) { rows = rows.filter(function (r) { return String(r[12]).indexOf(gd) === 0; }); conds.push('평가등급 ' + gd + (gd.length === 1 ? '로 시작' : '')); }
    var used = false;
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
      else if (!jd && !Ts.length && !fu && !acc && !gd && !nmin && !/희망가|비싼|차이|순위|차종|많이|제일/.test(q)) return '<p><b>유찰 재고 목록에서 "' + esc(tk.join(' ')) + '"을(를) 찾지 못했습니다.</b> 차종 이름(예 그랜저 · 카니발 · E클래스) · 출품처 · 팀 · 유종 · 판정으로 찾을 수 있습니다.</p>' + kp('현재 유찰 재고 ' + n0(tot) + '대 · ' + J.last + ' 경매 기준', J.rows.map(function (r) { return [r[0], n0(r[1]) + '대', p1(r[1] / tot * 100)]; })) + src(J.desc);
    }
    if (nmin) { rows = rows.filter(function (r) { return r[5] >= nmin; }); conds.push('최근 기간 유찰 ' + nmin + '회 이상'); }
    var listy = conds.length || /희망가|비싼|차이|차종\s*(별|순위)|순위|목록|리스트|제일|가장|많이\s*(된|유찰)|여러\s*번/.test(q);
    if (!listy) {
      if (o.team || /팀별|어느\s*팀|팀\s*(중|순위)/.test(q)) { var ag = {}; V.rows.forEach(function (r) { var a = ag[r[10]] || (ag[r[10]] = { p: 0, m: 0 }); a[r[13] === '가격 조정' ? 'p' : 'm']++; }); var ks = Object.keys(ag).sort(function (a, b) { return (ag[b].p + ag[b].m) - (ag[a].p + ag[a].m); });
        return kp('출품 팀별 유찰 재고 · ' + J.last + ' 경매 기준', ks.slice(0, 3).map(function (k, i) { return [(i + 1) + '위 ' + k, n0(ag[k].p + ag[k].m) + '대', p1((ag[k].p + ag[k].m) / V.rows.length * 100), '가격 조정 ' + ag[k].p + ' · 회원 부족 ' + ag[k].m + '대', 'nt']; }), '가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대 기준') + table(['출품 팀', '가격 조정(대)', '회원 부족(대)', '합계(대)'], ks.map(function (k) { return [k, ag[k].p, ag[k].m, ag[k].p + ag[k].m]; })) + src(V.desc); }
      if (/차종\s*(별|순위|1\s*위|top)|1\s*위\s*차종|많은\s*차종|어떤\s*차종|무슨\s*차/i.test(q)) { var cg0 = {}; V.rows.forEach(function (r) { cg0[r[1]] = (cg0[r[1]] || 0) + 1; }); var ck0 = Object.keys(cg0).sort(function (a, b) { return cg0[b] - cg0[a]; }).slice(0, 10);   // 2026-12-16 20:41 점검: 유찰 재고 많은 차종
        return kp('유찰 재고 많은 차종 · ' + J.last + ' 경매 기준', ck0.slice(0, 3).map(function (k, i) { return [(i + 1) + '위 ' + k, n0(cg0[k]) + '대', '', '', 'nt']; }), '가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대 기준') + table(['순위(위)', '차종 · 연식', '유찰 재고(대)'], ck0.map(function (k, i) { return [i + 1, k, cg0[k]]; })) + src(V.desc); }
      return kp('현재 유찰 재고 ' + n0(tot) + '대 · ' + J.last + ' 경매 기준', J.rows.map(function (r) { return [r[0], n0(r[1]) + '대', p1(r[1] / tot * 100)]; })) + src(J.desc);
    }
    var ttl = (conds.length ? conds.join(' · ') + ' ' : '') + '유찰 재고';
    if (!rows.length) return '<p><b>' + esc(ttl) + ' 0대</b>(가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대 가운데 맞는 차량이 없습니다, ' + esc(J.last) + ' 경매 기준)</p>' + src(V.desc);
    var np = rows.filter(function (r) { return r[13] === '가격 조정'; }).length, tg = {}; rows.forEach(function (r) { tg[r[10]] = (tg[r[10]] || 0) + 1; });
    var tk2 = Object.keys(tg).sort(function (a, b) { return tg[b] - tg[a]; });
    var h = kp(ttl + ' ' + n0(rows.length) + '대 · ' + J.last + ' 경매 기준', [['대수', n0(rows.length) + '대', '', '가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대 중', 'nt']].concat(jd ? [] : [['가격 조정', n0(np) + '대', p1(np / rows.length * 100)], ['회원 부족', n0(rows.length - np) + '대', p1((rows.length - np) / rows.length * 100)]]).concat(Ts.length === 1 ? [] : tk2.slice(0, jd ? 5 : 1).map(function (k) { return [k, n0(tg[k]) + '대', p1(tg[k] / rows.length * 100), '', 'nt']; })));
    if (/차종\s*(별|순위|1\s*위|top)|1\s*위\s*차종|많은\s*차종|어떤\s*차종|무슨\s*차/i.test(q)) { var cg = {}; rows.forEach(function (r) { cg[r[1]] = (cg[r[1]] || 0) + 1; }); var ck = Object.keys(cg).sort(function (a, b) { return cg[b] - cg[a]; }).slice(0, 10);
      return h + table(['순위(위)', '차종 · 연식', '유찰 재고(대)'], ck.map(function (k, i) { return [i + 1, k, cg[k]]; })) + src(V.desc); }
    var by = /차이|대비|중앙값/.test(q) ? 8 : /희망가|비싼|고가/.test(q) ? 6 : 5, S = rows.slice().sort(function (a, b) { return b[by] - a[by] || b[5] - a[5]; });
    h += '<p class="cbm">' + (by === 8 ? '낙찰가 중앙값 대비 희망가가 높은' : by === 6 ? '희망가가 높은' : '유찰이 많은') + ' 순 ' + Math.min(10, S.length) + '대</p>' + table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '중앙값 대비(%)', '판정', '출품 팀'], S.slice(0, 10).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[8] === null || r[8] === undefined ? null : (r[8] >= 0 ? '+' : '▼') + Math.abs(r[8]), r[13], r[10]]; }), null, [0, 5, 7]);
    return h + src(V.desc);
  }
  /* ---------- 2차(2026-12-12): 재무 지표 · 재고 자산 · 예측 정확도 · 규제 · 국제 동향 · 오타 · 두 질문 ---------- */
  function docOf(n) { return KB.docs.filter(function (x) { return x.name === n; })[0]; }
  function linesOf(n) { var d = docOf(n); return d ? (d.LT || (d.LT = d.text.split('\n').map(function (l) { return l.trim(); }))) : []; }
  /* 첫 화면 숫자 묶음을 카드로(주보 · 월보 · 일보 공통): "이름 a / b단위 p%" 줄 */
  function blockDoc(name, re, n, title) {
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
    if (!cs.length) return null;
    return kp(title || L[i].replace(/\s*\(.*$/, ''), cs, ex.join(' | ')) + src(name);
  }
  function pickCards(html, re) { return html; }
  function weekOrd(r) { var rs = rounds().filter(function (x) { return x[1] === r[1] && x[2] === r[2]; }); return r[2] + '월 ' + (rs.indexOf(r) + 1) + '주차'; }
  var FINW = /매출\s*이익|영업\s*이익|매출액/;
  function finIntent(q, o, Ts) {
    if (!FINW.test(q) || Ts.length) return null;
    if (/팀|예측|오차|정확|적중|1\s*대당|대당|출품대행|자사|유도|구조|공매|kai|매칭|보관|총평|결론|시사점|원인|왜/i.test(q)) return null;
    var LY = +lastDate().slice(0, 4), L = lastDate(), LM = +L.slice(5, 7), R = rounds(), LR = R[R.length - 1], W = linesOf('주간보고'), M = linesOf('월간보고');
    if (/이익률|마진율/.test(q)) return '<p><b>영업이익률 · 매출이익률은 게시 자료에 없습니다.</b> 매출이익 · 영업이익 · 매출액 금액과 목표 대비 달성률은 주간보고 · 월간보고 첫 화면에 있습니다.</p>';
    if ((o.year && o.year !== LY) || /분기|상반기|하반기|연간|연\s*누적|올해\s*(누적|전체|총)|(올해|금년)\s*(매출|영업)/.test(q) || (o.year === LY && !o.month && !o.md)) {
      var mh = blockDoc('주간보고', /^\d+월 누적 \(/, 8, '');
      return '<p><b>연 누적 · 분기 · 지난해 매출이익 · 영업이익은 게시 자료에 없습니다.</b> 게시 화면에는 이번 주 · 이번 달 누적(주간보고)과 마감월(월간보고) 값이 있습니다.</p>' + (mh || '');
    }
    if (/예상|다음\s*(경매|회차)/.test(q) || o.latest === 'up') return null;   // 일보 예상 묶음으로
    var rr = findRound(o), wkDoc = W[1] || '', wk = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/);
    if (wk) { if (new RegExp('년 ' + (+wk[1]) + '월 ' + wk[2] + '주차 · 경매').test(wkDoc)) return blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표'); var wr = R.filter(function (x) { return x[1] === LY && x[2] === +wk[1]; })[+wk[2] - 1]; if (!wr) return null; rr = wr; }
    /* 2026-12-23: 경매 저녁(새 회차는 있는데 주간보고는 아직 지난 회차)일 때 — 주간보고의 회차를 물으면 그 첫 화면, 이번 회차를 물으면 재무 확정 전 안내를 먼저 */
    var wm = wkDoc.match(/경매 (\d{1,2})\/(\d{1,2})/), wIs = function (r) { return !!wm && !!r && +wm[1] === +r[0].slice(5, 7) && +wm[2] === +r[0].slice(8, 10); }, wOld = wm && !wIs(LR), ld = (+L.slice(5, 7)) + '/' + (+L.slice(8, 10)), wBlk = function () { return blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표'); };
    if (wOld && wIs(rr)) return wBlk();
    if (wOld && ((rr && rr[0] === LR[0]) || (!wk && !rr && !o.month && /이번\s*주|주보|주간|주\s*목표|회차|경매/.test(q)))) { var dl = linesOf('일간보고').filter(function (l) { return /^매출이익\s*예상.*억원/.test(l); })[0]; return '<p><b>' + ld + ' 경매 주의 매출이익 · 영업이익 · 매출액은 아직 재무 확정 전입니다(경매 다음 날 주간보고에 반영).</b></p>' + (dl ? lst([{ l: dl.replace(/^매출이익\s*예상/, ld + ' 매출이익 예상').replace(/(\))([\d.]+)/, '$1 $2'), d: '일간보고' }]) : '') + '<p>가장 최근 확정 주는 아래와 같습니다.</p>' + wBlk(); }
    if (rr && R.length > 1 && rr[0] === R[R.length - 2][0]) {   // 2026-12-24: 직전 주 = 주간보고 전사 지표 표의 두 번째 값(재무 확정 뒤에는 문장 형식이 달라져 엉뚱한 줄을 읽던 것)
      var pv3 = ['매출이익', '영업이익', '매출액'].map(function (n) { var h = W.join('\n').match(new RegExp('(?:^|\\n)' + n + '\\s*\\(억원\\)\\s*·\\s*([\\d.]+)\\s*·\\s*([\\d.]+)\\s*·')); return h ? [n, h[2] + '억원', '', '', 'nt'] : null; });
      if (pv3.every(Boolean)) return kp(weekOrd(rr) + ' · 경매 ' + md(rr[0]) + ' 재무 확정', pv3) + src('주간보고');
      var fl = W.join('\n').match(new RegExp(weekOrd(rr) + ' 매출이익 ([\\d.]+)억원 · 영업이익 ([\\d.]+)억원')); if (fl) return kp(weekOrd(rr) + ' · 경매 ' + md(rr[0]) + ' 재무 확정', [['매출이익', fl[1] + '억원', '', '', 'nt'], ['영업이익', fl[2] + '억원', '', '', 'nt']]) + src('주간보고'); var pl = W.filter(function (l) { return /매출이익.+억원\s*에서\s*[\d.]+억원/.test(l); })[0]; if (pl) return '<p><b>' + md(rr[0]) + ' 회차 주(' + weekOrd(rr) + ') 재무 실적 · 이번 주와 비교</b></p>' + lst([{ l: pl, d: '주간보고(직전 주 대비)' }]); }
    if (rr && rr[0] !== LR[0]) { var q2 = weekOrd(rr) + ' 주보 ' + (q.match(FINW) || ['매출이익'])[0].replace(/\s/g, ''); return docAnswer(q2, parse(q2)); }   // 지난 회차 = 보관 주보
    if (rr || /이번\s*주|주보|주간|주\s*목표|회차|경매/.test(q) && !o.month) return blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표');
    if (o.month && o.month !== LM) {
      if (M[1] && new RegExp('(^|[^\\d])' + o.month + '월 마감').test(M[1])) return ((blockDoc('월간보고', /^\d+월 마감 · 경매/, 8, (M[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 월 목표') || '') + (/매출액|대비|전월|비교/.test(q) ? (blockDoc('월간보고', /^\d+월 대비 \(/, 7, (M[11] || '').replace(/\s*\(.*$/, '')) || '') : '')) || null;
      var q3 = o.month + '월 마감 월보 ' + (q.match(FINW) || ['매출이익'])[0].replace(/\s/g, ''), pm = M[1] && new RegExp('전월\\(' + o.month + '월\\)').test(M[1]) ? blockDoc('월간보고', new RegExp('^' + o.month + '월 대비'), 6, (M[11] || '').replace(/\s*\(.*$/, '') + ' · 마감월 / ' + o.month + '월') : null;
      if (pm) return pm;
      return docAnswer(q3, parse(q3));
    }
    var a = blockDoc('주간보고', /^\d+월 누적 \(/, 8, LM + '월 누적 · 실적 / 월 목표'), b = !/누적|이번\s*달|\d+\s*월|당월|월\s*목표/.test(q) ? blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (W[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표') : null;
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
    if (!pm) { var wl = linesOf('주간보고').filter(function (l) { return /\(예측\)/.test(l); })[0], wp = wl && wl.match(/(\d+\/\d+)\((월말|연말)\) · ERP 재고 ([\d.]+억원) \(예측\)/); if (wp) c.push([wp[1] + ' ' + wp[2] + ' 예측(주간보고)', wp[3], '', 'ERP 재고 매입원가 기준', 'nt']); }
    if (r3m) c.push(['재출품 3회 이상 재고', r3m[2], '', r3m[1], 'nt']);
    return kp('재고 자산 현황', c, '유찰 재고(판정별 대수)는 "유찰 재고"로 물어 주세요.') + src('일간보고 재고 자산 현황');
  }
  /* 예측 정확도 */
  function predIntent(q, o) {
    if (/(예측|예상).{0,8}(잘\s*맞|맞고\s*있|틀려|틀리|틀린|빗나가|안\s*맞)/.test(q) && !/오차|정확도/.test(q)) q = q + ' 정확도';
    if (/(예측|예상).{0,10}(3\s*%|목표)/.test(q) && /달성|맞췄|맞춰|됐|했|여부|어때/.test(q) && !/오차|정확도/.test(q)) q = q + ' 정확도';   // 2026-12-18 08:41 점검   // 2026-12-16 04시 점검
    if (!/적중|맞았|맞췄|빗나|틀렸|정확도|오차|화요일\s*일보|예상\s*(대비|이랑|과|하고)\s*실제|예측\s*(이|은)?\s*(어때|어떤|얼마나|성적|결과)|3\s*%\s*(안|이내|미만)/.test(q)) return null;
    var L = linesOf('일간보고 예측통계 정기점검'); if (!L.length) return null;
    var cs = L.filter(function (l) { return /평균 오차\(최근/.test(l); }).map(function (l) { var m = l.match(/^(.+?평균 오차)\((.+?)\)([\d.]+%)(.*)$/); return m ? [m[1], m[3], '', m[2] + ' · ' + m[4], /달성/.test(m[4]) && !/미달/.test(m[4]) ? 'up' : 'dn'] : null; }).filter(Boolean);
    var rows = L.filter(function (l) { return /^20\d\d-\d\d-\d\d\(/.test(l); }).map(function (l) { return cells(l); }), rr = findRound(o);
    if (rr) { var hit = rows.filter(function (c) { return c[0].indexOf(rr[0]) === 0; }); if (hit.length) rows = hit; }
    var h = kp('화요일 일보 예상 대비 실제 · ' + (L[1] || '').split(' · ')[0], cs);
    try {   // 2026-12-16 04시 점검: 누적 성적(최근 4 · 8 · 12개 회차 평균 오차 · 3% 안 회차 수)
      var cu = L.filter(function (l) { return /^(낙찰대수|매출이익|출품대수) · [\d.]+% · 3% 이내/.test(l); }).map(function (l) {
        var p = l.split(' · ').filter(Boolean); return [p[0], p[1], p[2].replace('3% 이내 ', ''), p[4], p[5].replace('3% 이내 ', ''), p[7], p[8].replace('3% 이내 ', '')]; });
      if (cu.length) h += table(['항목', '최근 4개 회차 평균 오차', '3% 안(최근 4개)', '최근 8개 회차 평균 오차', '3% 안(최근 8개)', '최근 12개 회차 평균 오차', '3% 안(최근 12개)'], cu, null, [2, 4, 6]);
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
    if (/응찰|입찰|최종|참여\s*회원/.test(q)) { var ls = L.slice(i0, i0 + 8).filter(function (l) { return /^(전체 공매 출품|최종 낙찰률|응찰|입찰)/.test(l); }).map(function (l) { return { l: l.replace(/^(전체 공매 출품|최종 낙찰률 \(공매 \+ 경매\)|응찰 회원|입찰 · [\d~]+회차)/, '$1 '), d: '일간보고 공매 현황' }; }); if (ls.length) return '<p><b>공매 현황(누적)</b></p>' + lst(ls); }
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
  var MKN = [[/글로비스|오토벨/i, '현대글로비스'], [/케이카|k\s*-?\s*car|kg\s*모빌|케이지/i, 'KG모빌리티플랫폼'], [/롯데/, '롯데오토옥션'], [/sk\s*렌터카|에스케이|sk\s*오토|(^|\s)sk(\s|$)/i, 'SK렌터카오토옥션'], [/오토핸즈/, '오토핸즈'], [/오토플러스/, '오토플러스'], [/카옥션/, '카옥션'], [/대구/, '대구경매장'], [/코오롱|당사|우리|저희|자사|오토허브/, '코오롱오토옥션']];
  function mkData() {
    var L = linesOf('국내 경매장 시장'), D = { L: L, ytd: [], yr: [], wk: {}, wkh: [] }, i, c;
    for (i = 0; i < L.length; i++) {
      var m1 = L[i].match(/^경매장 · (20\d\d년 [\d~]+월) · (20\d\d년 [\d~]+월) · 증감/);
      if (m1) { D.yt = m1[1]; D.yp = m1[2]; for (var z = i + 2; z < L.length && (c = cells(L[z])).length >= 10; z++) D.ytd.push(c); }
      if (/^경매장 · 2023년 · 2024년 · 2025년/.test(L[i])) { D.yrs = cells(L[i]).slice(1).map(function (x) { return parseInt(x, 10); }); for (var z2 = i + 2; z2 < L.length && (c = cells(L[z2])).length >= 10; z2++) D.yr.push(c); }
      var m2 = L[i].match(/^(출품대수|낙찰대수|낙찰률) \((대|%)\)$/);
      if (m2 && /^경매장 · /.test(L[i + 1] || '')) { D.wkh = cells(L[i + 1]).slice(1); var rows = []; for (var z3 = i + 2; z3 < L.length && (c = cells(L[z3])).length >= D.wkh.length + 1 && !/^경매장/.test(c[0]); z3++) rows.push(c); D.wk[m2[1]] = rows; }
    }
    return D;
  }
  function num(x) { return parseFloat(String(x).replace(/,/g, '')); }
  function LYR() { return +lastDate().slice(0, 4); }
  function mktIntent(q, o) {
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
    if (!all && sel.length) { var ord2 = D.ytd.filter(function (r) { return !/합계/.test(r[0]); }).sort(function (a, b) { return num(b[1]) - num(a[1]); });
      return sel.map(function (r) { return kp(r[0] + ' · ' + D.yt + ' 누적', [['출품', r[1] + '대', r[7].replace(/\s/g, '') + '대', '전년 같은 기간 ' + r[4] + '대 · 출품 ' + (ord2.indexOf(r) + 1) + '위', /▼/.test(r[7]) ? 'dn' : 'up'], ['출품 점유율', r[2] + '%', r[8].replace(/\s/g, '') + '%p', '전년 ' + r[5] + '%', /▼/.test(r[8]) ? 'dn' : 'up'], ['낙찰률', r[3] + '%', r[9].replace(/\s/g, '') + '%p', '전년 ' + r[6] + '% · 시장 ' + (tot ? tot[3] : '') + '%', /▼/.test(r[9]) ? 'dn' : 'up']]); }).join('') + S; }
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
  function rosterIntent(q) {   // 2026-12-15 회원 명부 현황(전체 · 활성 · 비활성 · 출품 회원)
    if (!/활성|비활성|참여\s*기록|명부|가입\s*신청|전체\s*회원사|출품\s*회원|낙찰\s*회원\s*(몇|수)/.test(q) || /차종|연식|리스트|목록|누구|어디|상사/.test(q)) return null;
    var T = KB.tables['회원 명부 현황']; if (!T) return null;
    var k = /수출/.test(q) ? '수출' : /내수/.test(q) ? '내수' : '전체', r = T.rows.filter(function (x) { return x[0] === k; })[0]; if (!r) return null;
    var pc = function (v) { return r[2] ? p1(v / r[2] * 100) : ''; };
    return kp((k === '전체' ? '' : k + ' ') + '회원사 ' + n0(r[1]) + '개소 · 낙찰 회원 ' + n0(r[2]) + ' · 출품 회원 ' + n0(r[3]) + '개소',
      [['활성 회원', n0(r[4]) + '개소', pc(r[4])], ['비활성 회원', n0(r[5]) + '개소', pc(r[5])], ['경매 참여 기록이 없는 회원', n0(r[6]) + '개소', pc(r[6])], ['가입 신청 중인 회원', n0(r[7]) + '개소', pc(r[7])]],
      '활성 = 최근 3개월 경매 참여 또는 낙찰 · 주간보고 총회원(회원운영팀 주간 보고)과 기준일이 다를 수 있음') + src(T.desc);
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
      var lw = KB.tables['회원 현황 지난 주차'], z = lw && lw.rows[0], pj = t.match(/W\d 총회원 ([\d,]+)개소, 실시간 참여 ([\d,]+)개소/); if (!z || !/입력 대기/.test(t)) return null;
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
      try { var KL = linesOf('KAI 라이브 옥션'), kc = []; KL.forEach(function (l) { var m = l.match(/^(유찰 재고 \(FC · 코인중\)|업체 조건 차종에 해당하는 차|조건 일치 업체가 1개소 이상인 차|확인 필요만 있는 차)\s*([\d,]+)대$/); if (m) kc.push([m[1], m[2] + '대']); });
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
      return '<p><b>' + NOORG[i][1] + '은(는) 출품 실적을 집계하는 단위가 아닙니다.</b> 출품 · 낙찰 실적은 출품영업 · FC · 법인영업 · 플랫폼매입 · 코오롱인증중고차(시너지) 5개 팀 기준입니다.</p>' + (typeof da === 'string' && da ? '<p class="cbm">게시 화면에서 ' + NOORG[i][1].replace(/팀$/, '') + ' 글자가 든 줄은 아래와 같습니다.</p>' + da : '');
    }
    if (!Ts.length && FINW.test(q) && !/지난|보관|\d\s*주차|저번|전주|원인|왜|총평|결론|시사점|팀/.test(q)) {
      if (/주보|주간\s*보고/.test(q)) { var wb = blockDoc('주간보고', /^\d+월 \d주차 · 경매 \d/, 8, (linesOf('주간보고')[3] || '').replace(/\s*\(.*$/, '') + ' · 실적 / 주 목표'); if (wb) return wb + (blockDoc('주간보고', /^\d+월 누적 \(/, 8, '월 누적 · 실적 / 월 목표') || ''); }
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
    if (ms.length === 2 && !sp && !/국가|나라|수출|환율|금리|매출\s*이익|영업\s*이익|목표/.test(q)) {
      var y = o.year || LY, a = Math.min(ms[0], ms[1]), b = Math.max(ms[0], ms[1]);
      PCQ = q; var r1 = ansPeriodCmp(T, { t: a + '월', f: function (d) { return +d.slice(0, 4) === y && +d.slice(5, 7) === a; } }, { t: b + '월', f: function (d) { return +d.slice(0, 4) === y && +d.slice(5, 7) === b; } });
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
      if (dd > lastDate() && new Date(dd + 'T00:00:00').getDay() === 3) { var bf = blockOf(/^\d+월 \d주차 · 경매일/, 7); return '<p><b>' + o.md[0] + '/' + o.md[1] + '(수) 경매는 아직 열리지 않았습니다.</b> 가장 최근 회차는 ' + md(lastDate()) + '입니다.' + (bf ? ' 일간보고의 다음 회차 예상은 아래와 같습니다.' : '') + '</p>' + (bf || ''); }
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
    if (!T && o.year && !o.month && !o.md && /누적|전체|합계|총/.test(q) && !docHint(q).length && !/재고|유찰|국가|나라|수출|회원|공매|경매장|시장/.test(q)) return ansYear(o.year);
    var hasPer = o.md || o.month || o.year || o.latest === 1 || o.latest === 2;
    if (hasPer && /출품|낙찰|실적|성적|결과|몇\s*대|대수|어땠|어때/.test(q) && !docHint(q).length && !/재고|유찰|국가|나라|수출|내수|권역|회원|비중|구성|차종|업체|경매장|점유율|시장|환율|금리|유가|취소|신규|재출품|초회|차수|응찰|입찰/.test(q) && !(/누적/.test(q) && !o.year) && !/대비|비교/.test(q) && !cHitQ(q)) {
      var rr2 = findRound(o);
      if (T) return ansTeam(T, o);
      if (rr2) return ansRound(rr2, o);
      if (o.md) return null;
      if (o.month) return ansMonth(o.year || LY, o.month, o);
      if (o.year) return ansYear(o.year);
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
    var rs = teams().filter(function (x) { return inSpan(sp, x[0]) && T[2].indexOf(x[2]) >= 0; }); if (!rs.length) return '<p>' + esc(T[0]) + ' ' + esc(sp.t) + ' 자료가 없습니다. 팀별 자료는 2026년 회차만 있습니다.</p>';
    var by = {}, ds = [], n = 0, w = 0; rs.forEach(function (x) { if (!by[x[0]]) { by[x[0]] = [0, 0]; ds.push(x[0]); } by[x[0]][0] += x[3]; by[x[0]][1] += x[4]; n += x[3]; w += x[4]; });
    var tn = 0; teams().forEach(function (x) { if (by[x[0]]) tn += x[3]; });
    return kp(T[0] + ' · ' + sp.t + '(' + ds.length + '개 회차)', [['출품', n0(n) + '대', tn ? '전사의 ' + p1(n / tn * 100) : '', '회차당 ' + n0(Math.round(n / ds.length)) + '대', 'nt'], ['낙찰', n0(w) + '대', '', '회차당 ' + n0(Math.round(w / ds.length)) + '대'], ['낙찰률', p1(n ? w / n * 100 : 0)]]) +
      (ds.length <= 14 ? table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], ds.map(function (d) { return [md(d), by[d][0], by[d][1], by[d][0] ? by[d][1] / by[d][0] * 100 : 0]; }), [0, 0, 0, 'p']) : '') + src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계)');
  }

  /* 이어 묻기: 앞 질문의 기간 · 팀 자리를 새 말로 바꿔 끼운다 */
  var PERW = /(20\d\d\s*년도?|올해|금년|작년|전년도?|지난해|재작년|\d{1,2}\s*월\s*\d{1,2}\s*일|\d{1,2}\s*\/\s*\d{1,2}|\d{1,2}\s*월(\s*\d\s*주차)?|[1-4]\s*분기|상반기|하반기|지난\s*주|이번\s*주|금주|전주|지난\s*달|이번\s*달|당월|전월|(최근|직전|지난|이번|마지막|다음)\s*(회차|경매))/g;
  var TEAMW = /출품\s*영업|법인\s*영업|플랫폼\s*매입|플랫폼|코오롱\s*인증\s*중고차(\(시너지\))?|인증\s*중고차|시너지|제휴|(^|[^a-zA-Z])fc(?![a-zA-Z])|법인/gi;
  function follow(q) {
    var c = ST.ctx; if (!c || !c.q) return q;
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
    if (mt && !/^(출품|낙찰률|낙찰|유찰|매출이익|영업이익|매출액)\s*(대수|율|률)?\s*[?？]*$/.test(c.q)) { var b0 = c.q.replace(/출품(?!\s*영업|\s*구조|\s*전문)|낙찰률|낙찰|유찰|매출이익|영업이익|매출액|실적|어땠어|어때|순위/g, ' ').replace(/\s+/g, ' ').trim(); if (b0.length >= 2) { var nq0 = b0 + ' ' + mt[1]; ST.note = nq0; return nq0; } }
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
    llmLoad.p = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = BASE + 'llm.js?v=1226a'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    llmLoad.p.then(function () { if (go && window.__kaaLLM) window.__kaaLLM.start(); });
  }
  function aiLoad(go) {
    llmLoad(go);
    if (window.__kaaAI) { if (go) window.__kaaAI.start(); return; }
    if (aiLoad.p) { if (go) aiLoad.p.then(function () { window.__kaaAI && window.__kaaAI.start(); }); return; }
    aiLoad.p = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = BASE + 'ai.js?v=1213g'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    aiLoad.p.then(function () { if (go && window.__kaaAI) window.__kaaAI.start(); });
  }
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
    var R = T.rows, r = R[R.length - 1], m; if (/지난\s*주|직전|지난\s*회차|저번/.test(q)) r = R[R.length - 2];
    if ((m = q.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/))) { var dd = +m[1] + '/' + +m[2]; r = R.filter(function (x) { return x[0] === dd; })[0]; if (!r) return '<p><b>' + dd + ' 낙찰 구성은 게시 자료에 없습니다.</b></p><p>주간보고에는 최근 12개 회차(' + R[0][0] + ' ~ ' + R[R.length - 1][0] + ')가 있습니다.</p>' + src('주간보고 후상담 탭'); }
    var pc = function (v) { return (v / r[1] * 100).toFixed(1) + '%'; };
    return kp(r[0] + ' 경매 낙찰 ' + n0(r[1]) + '대 구성', [['실시간 낙찰', n0(r[2]) + '대', '', pc(r[2]), 'nt'], ['부재자 낙찰', n0(r[3]) + '대', '', pc(r[3]), 'nt'], ['후상담 낙찰', n0(r[4]) + '대', '', pc(r[4]), 'nt'], ['현장 낙찰률', r[6].toFixed(1) + '%', '', '후상담까지 최종 ' + r[8].toFixed(1) + '%', 'nt']]) + src('주간보고 후상담 탭');
  }
  function ansTalk(q) {   // 2026-12-24: 후상담 질문(주간보고 후상담 탭과 같은 값)
    if (!/후\s*상담|경매\s*(?:끝나고|뒤|후)\s*상담/.test(q) || /공매/.test(q)) return null;
    var T = KB.tables['후상담 회차별'], M = KB.tables['후상담 팀별']; if (!T || !M) return null;
    var N = T.now, R = T.rows, S = src('주간보고 후상담 탭'), last = R[R.length - 1], prev = R[R.length - 2], m;
    if (/수수료/.test(q)) return '<p><b>후상담 수수료 금액은 주간보고 후상담 탭에 있습니다.</b></p>' + S;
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
    if (/지난\s*주|직전|지난\s*회차|저번/.test(q)) q += ' ' + prev[0];
    if ((m = q.match(/(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})/))) {
      var dd = +m[1] + '/' + +m[2], d1 = R.filter(function (r) { return r[0] === dd; })[0];
      if (!d1) return '<p><b>' + dd + ' 후상담 값은 게시 자료에 없습니다.</b></p><p>주간보고에는 최근 12개 회차(' + R[0][0] + ' ~ ' + last[0] + ')가 있습니다.</p>' + S;
      if (d1 !== last) return '<p><b>' + dd + ' 후상담 낙찰 ' + n0(d1[4]) + '대 · 낙찰 ' + n0(d1[1]) + '대의 ' + d1[5].toFixed(1) + '%</b></p>' + (/끌어|기여|올린/.test(q) ? '<p>현장 낙찰률 ' + d1[6].toFixed(1) + '%에 후상담으로 ' + d1[7].toFixed(1) + '%p를 더해 최종 ' + d1[8].toFixed(1) + '%</p>' : '') + table(T.cols, [d1.map(function (v, i) { return i === 7 ? v.toFixed(1) + '%p' : v; })], [0, 0, 0, 0, 0, 'p', 'p', 0, 'p']) + S;
    }
    if (/추이|추세|흐름|회차별|최근\s*\d+\s*개|늘었|늘어|증가|줄었|변화|비교/.test(q)) return '<p><b>후상담 비중 ' + R[0][0] + ' ' + R[0][5].toFixed(1) + '%에서 ' + last[0] + ' ' + last[5].toFixed(1) + '%로</b>(후상담 낙찰 ' + n0(R[0][4]) + '대에서 ' + n0(last[4]) + '대)</p>' + table(['경매일', '후상담 낙찰(대)', '후상담 비중(%)', '낙찰(대)'], R.slice().reverse().map(function (r) { return [r[0], r[4], r[5], r[1]]; }), [0, 0, 'p', 0]) + S;
    if (/성사|성공/.test(q)) return '<p><b>' + last[0] + ' 현장 유찰 차량 중 후상담 낙찰 ' + N.r.toFixed(1) + '%</b>(현장 유찰 ' + n0(N.n) + '대 중 ' + n0(N.ok) + '대)</p><p>직전 회차 ' + prev[0] + ' ' + N.rl.toFixed(1) + '%</p>' + S;
    return '<p><b>' + last[0] + ' 후상담 낙찰 ' + n0(N.ok) + '대 · 전체 낙찰 ' + n0(N.sold) + '대의 ' + N.sh.toFixed(1) + '%</b></p>' + (last.length > 8 ? '<p>현장 낙찰률 ' + last[6].toFixed(1) + '%를 후상담으로 +' + last[7].toFixed(1) + '%p 끌어올려 최종 ' + last[8].toFixed(1) + '%</p>' : '') + '<p>직전 회차 ' + prev[0] + ' ' + n0(prev[4]) + '대 · ' + N.shl.toFixed(1) + '%. 현장 유찰 차량 중 낙찰 ' + N.r.toFixed(1) + '%(현장 유찰 ' + n0(N.n) + '대 중 ' + n0(N.ok) + '대)</p>' + table(['낙찰 구성', '대수(대)', '비중(%)'], [['실시간', last[2], last[2] / last[1] * 100], ['부재자', last[3], last[3] / last[1] * 100], ['후상담', last[4], last[4] / last[1] * 100]], [0, 0, 'p']) + S;
  }
  function ansOrdBand(q) {   // 2026-12-24 22:50 점검: 첫 화면 '지난 오더' 띠와 '가격 가이드 어려움' 칸의 숫자
    if (/공매|KAI|라이브|회원|\d\s*\/\s*\d|출품\s*번호|\d{4}/i.test(q)) return null; var d = docOf('매칭테이블 첫 화면'), t = (d ? d.text : '').replace(/\s+/g, ' '), m, S = src('MATCH-UP 프로젝트 팀 관제 사무실');
    if (/(?:내린|내림)\S*\s*(?:차|차량)\S*\s*(?:중에?\s*)?(?:낙찰률|낙찰\s*비율)|\d\s*%?\s*(?:초과|넘게|이상)\s*(?:로\s*)?(?:내린|내림)|(?:지난|직전)\s*오더\S*\s*(?:효과|비교|낙찰률)/.test(q) && (m = t.match(/지난 오더\((\d+\/\d+)\) 희망가 내린 차 ([\d.]+%)\(오더 전 ([\d.]+%)\) 3% 초과 내림 ([\d.]+%)\(오더 전 ([\d.]+%)\) 내린 차 중 낙찰률 ([\d.]+%)\(오더 전 ([\d.]+%)\)/)))
      return kp('MATCH-UP 지난 오더(' + m[1] + ') 결과', [['희망가 내린 차', m[2], '', '오더 전 ' + m[3], 'nt'], ['3% 초과 내림', m[4], '', '오더 전 ' + m[5], 'nt'], ['내린 차 중 낙찰률', m[6], '', '오더 전 ' + m[7], 'nt']], '오더 전 = 같은 기준으로 되짚은 직전 회차 평균') + S;
    if (/희망가\s*입력(?:값)?\s*(?:확인|오류)|재협의\s*검토|반출\s*검토|기준\s*낙찰가\s*확인\s*(?:할|필요|대상|이|차|몇|\S*\s*(?:차|차량)?\s*(?:몇|대수))|15\s*%\s*(?:초과|넘게?)/.test(q) && (m = t.match(/희망가 입력값 확인 ([\d,]+)대 › 재협의 검토 ([\d,]+)대 · 반출 검토 ([\d,]+)대 · 기준 낙찰가 확인 ([\d,]+)대/))) { var a = m.slice(1).reduce(function (x, v) { return x + +v.replace(/,/g, ''); }, 0);
      return kp('희망가가 기준 낙찰가보다 15% 넘게 높은 차량 ' + n0(a) + '대', [['재협의 검토', m[2] + '대'], ['기준 낙찰가 확인', m[4] + '대'], ['반출 검토', m[3] + '대'], ['희망가 입력값 확인', m[1] + '대', '', '희망가가 잘못 입력됐는지 출품 팀에 확인', 'nt']], '희망가 조정 요청 대상에는 넣지 않고 따로 추적하는 차량') + S; }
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
    if (/공매|KAI|카이(?!엔)|라이브|지난\s*오더|직전\s*오더|12\s*\/\s*16|11월|10월|이행률|시뮬/i.test(q)) return null;
    if (/(출품사|출품처|고객)\S*\s*(?:한테|에게|께)?\s*(?:뭐라고|머라고|어떻게|무슨)\s*(?:말|안내|얘기|이야기|전달|설명|연락)/.test(q)) return tk('출품처에 전달할 문구는 MATCH-UP 프로젝트 요청 리스트에서 가격 조정 요청을 누르면 차량마다 "출품처 안내"로 나옵니다. 문구 옆 복사 단추로 그대로 보낼 수 있고, 엑셀로 내려받아도 같은 칸이 들어 있습니다.');
    if (/요청\S*\s*(?:어떻게|어디서|어디에서)\s*(?:처리|진행|답|회신|보내|올려|올리|해)|요청\s*(?:처리|회신|보내는)\s*(?:방법|법)/.test(q)) return tk('MATCH-UP 프로젝트의 요청 리스트에서 처리합니다. 받은 팀은 요청을 눌러 수락하거나 사유를 적어 돌려보내고, 차량이나 회원사별 결과를 적은 뒤 완료로 바꿉니다. 새 요청은 목록 화면의 요청 단추로 받는 팀에 보냅니다.');
    var d = docOf('매칭테이블 첫 화면'), t = (d ? d.text : '').replace(/\s+/g, ' '), g = function (r) { var m = t.match(r); return m; };
    var o = g(/팀별 할 일 · (\d+\/\d+) 오더/), rq = g(/경매영업사업부 ([\d,]+)대 희망가 조정 요청 (?:남은 대상 [\d,]+대 )?1대 평균 ([\d,]+만원)\(([\d.]+%)\) 인하/), hb = g(/재출품 확인 전 보류 ([\d,]+대)/), nx = g(/\d+\/\d+ 오더(?:\(진행 중\))? · (\d+\/\d+) (?:경매 뒤 결과|결과로 집계)/);
    if (!o || !rq) return null;
    var S = src('MATCH-UP 프로젝트 팀 관제 사무실'), cap = o[1] + ' 오더' + (nx ? ' · ' + nx[1] + ' 경매 뒤 결과 집계' : '');
    var mb = g(/회원 부족 ([\d,]+)대 ([\d,]+)대 부재자 입찰/), ol = g(/([\d,]+)대 비활성 회원사 ([\d,]+)개소 연락/), nw = g(/([\d,]+)대 신규 회원 모집 · 후보 상사 ([\d,]+)개소/), no = g(/([\d,]+)대 연결할 회원사 · 상사 없음/);
    if (/오더\S*\s*(?:는|은|가)?\s*(?:언제|며칠)\s*(?:확정|나와|나오|바뀌|바뀐|새로|다시|끝)|(?:새|다음)\s*오더\S*\s*(?:언제|며칠)/.test(q)) return '<p><b>오더는 경매가 끝난 날 저녁 그 결과로 정하고 다음 경매까지 바꾸지 않습니다.</b></p><p>지금은 ' + o[1] + ' 오더이며' + (nx ? ', ' + nx[1] + ' 경매가 끝나면 결과를 집계하고 새 오더를 냅니다.' : ' 다음 경매 뒤 새 오더를 냅니다.') + '</p>' + S;
    if (nw && /(?:신규|모집|유치)\S*\s*(?:업체|상사|회원|대상)?\s*(?:후보)\S*|(?:어느|어떤|무슨)\s*상사\S*|후보\s*상사|상사\S*\s*(?:몇\s*(?:개소|곳)|연락)/.test(q) && !/출품\s*(?:많|대수|순)|낙찰\s*(?:많|순)/.test(q)) return kp('신규 회원 모집 후보 상사', [['모집 후보 상사', nw[2] + '개소'], ['안내할 유찰 차량', nw[1] + '대']], '유찰 차량과 같은 차를 가진 경기 매매상사 중 회원사가 아닌 곳 · 상사 이름은 MATCH-UP 프로젝트 신규 회원 모집 화면에서 확인') + src('MATCH-UP 프로젝트 신규 회원 모집 · ' + cap);
    if (mb && /부재자/.test(q) && /몇|대수|얼마|차량|차\s|있/.test(q) && !/뜻|무엇|뭐야|란\s|수수료|입찰\s*건수|응찰/.test(q)) return kp('부재자 입찰이 있던 유찰 차량', [['유찰 차량', mb[2] + '대', '', '회원운영팀이 입찰 회원에게 재출품 안내', 'nt']], '회원 부족 ' + mb[1] + '대 중 · 입찰 회원은 ERP 부재자 입찰 내역에서 확인') + src('MATCH-UP 프로젝트 팀 관제 사무실 · ' + cap);
    if (mb && ol && nw && no && (/회원\s*부족\S*.{0,14}(?:나뉘|나눠|나누|구성|내역|쪼개|할\s*일)/.test(q) || /회원운영\S*.{0,8}(?:할\s*일|해야|맡은)/.test(q))) return kp('회원 부족 유찰 차량 ' + mb[1] + '대 · 회원운영팀 할 일', [['부재자 입찰 회원 안내', mb[2] + '대'], ['비활성 회원사 연락', ol[1] + '대', '', ol[2] + '개소', 'nt'], ['신규 회원 모집', nw[1] + '대', '', '후보 상사 ' + nw[2] + '개소', 'nt'], ['연결할 회원사 없음', no[1] + '대']], cap) + S;
    if (/희망가\S*.{0,14}(?:얼마나?|몇\s*(?:만|프로|퍼센트|%))\s*(?:나\s*)?(?:내려|낮춰|낮추|내리|인하|내릴)|(?:평균|1대당|대당)\s*(?:인하|내릴|내려)\S*/.test(q) && !/출품번호|내렸|내린|낮춘/.test(q)) return kp('이번 오더 희망가 조정', [['1대 평균 내릴 금액', rq[2], '', '희망가의 ' + rq[3], 'nt'], ['요청 대상', rq[1] + '대']], cap) + S;
    /* 2026-12-25 06:41 점검: 팀 하나의 요청 대상 · 할 일, 등록 전 · 희망가 입력 전, 요청 전 대수 */
    var TS = [['출품영업', /출품\s*영업|출영/], ['FC', /(?:^|[^a-z])fc(?![a-z])|에프씨/i], ['법인영업', /법인\s*영업|법인팀/], ['플랫폼매입', /플랫폼|플매/], ['코오롱인증중고차(시너지)', /시너지|인증\s*중고차/]].filter(function (r) { return r[1].test(q); });
    if (TS.length === 1 && (/요청\s*대상|남은\s*대상|(?:오더|희망가\s*조정)\S*\s*(?:대상|요청)/.test(q) || (/할\s*일|뭐\s*(?:해야|하면|부터)|무엇을\s*해/.test(q))) && !/실적|수출|낙찰|매출|거절|완료/.test(q)) {
      var sg = t.slice(t.indexOf(rq[0])), tm9 = sg.match(new RegExp(TS[0][0].replace(/[()]/g, '\\$&') + ' ([\\d,]+)대(?: 남은 ([\\d,]+)대)?')), kd9 = sg.match(/([\d,]+)종 공급 부족/);
      if (tm9) return kp(TS[0][0] + ' · 이번 오더 할 일', [['희망가 조정 요청 대상', tm9[1] + '대', '', '전체 ' + rq[1] + '대 중', 'nt'], ['남은 대상', (tm9[2] || tm9[1]) + '대', '', '내림 · 출품취소 · 반출을 뺀 차량', 'nt']].concat(kd9 ? [['공급 부족 차량 확보', kd9[1] + '종', '', '영업팀 공통', 'nt']] : []), cap) + src('MATCH-UP 프로젝트 팀 관제 사무실'); }
    if (/등록\s*전|희망가\s*(?:입력\s*전|미입력|안\s*(?:넣|적))/.test(q)) { var sd = docOf('매칭테이블 가격 조정 필요 재고'), sm = sd && sd.text.replace(/\s+/g, ' ').match(/(\d+\/\d+) 기준 남은 ([\d,]+)대\(반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 제외 · 등록 전 ([\d,]+)대 포함(?: · 희망가 입력 전 ([\d,]+)대 포함)?/);
      if (sm) return kp('유찰 차량의 다음 경매 등록 현황 · ' + sm[1] + ' 기준', [['등록 전', sm[5] + '대', '', '다음 경매에 아직 접수되지 않음', 'nt']].concat(sm[6] ? [['희망가 입력 전', sm[6] + '대', '', '접수됐지만 희망가가 비어 있음', 'nt']] : []).concat([['남은 유찰 차량', sm[2] + '대', '', '반출 ' + sm[3] + '대 · 출품취소 ' + sm[4] + '대 제외', 'nt']])) + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
    if (/요청\s*(?:전|안\s*(?:보낸|한)|미발송)\s*(?:몇|대수|차|$)|요청\s*보낸\s*(?:차|몇|대수)/.test(q)) { var lf0 = t.match(/희망가 조정 요청 남은 대상 ([\d,]+)대/); return tk('요청을 보낸 대수와 요청 전 대수는 실시간 기록이라 MATCH-UP 프로젝트 요청 리스트 맨 위에서 볼 수 있습니다. 이번 오더의 희망가 조정 요청 대상은 ' + rq[1] + '대' + (lf0 ? ', 남은 대상은 ' + lf0[1] + '대' : '') + '입니다.'); }
    if (/(?:이번|지금|현재|새)?\s*(?:오더|희망가\s*조정)\S*\s*(?:요청\s*)?(?:대상|요청)\S*|요청\s*대상|남은\s*대상/.test(q) && /몇|대수|얼마|팀별|어디|현황|대상\s*(?:은|이)?\s*[?？]?$/.test(q) && !/출품번호|공급|업체/.test(q)) {
      var ad = docOf('매칭테이블 가격 조정 필요 재고'), at = ad ? ad.text.replace(/\s+/g, ' ') : '', ai0 = at.search(/요청 대상 ?[\d,]+대 ?가격 조정/), seg = ai0 >= 0 ? at.slice(ai0, ai0 + 700).replace(/(출품영업|FC|법인영업|플랫폼매입|\(시너지\))(?=\d)/g, '$1 ') : t.slice(t.indexOf(rq[0]), t.indexOf('공급 부족 차량 확보')), lf = t.match(/희망가 조정 요청 남은 대상 ([\d,]+)대/), N = [['출품영업', /출품영업 ([\d,]+)대/], ['FC', /FC ([\d,]+)대/], ['법인영업', /법인영업 ([\d,]+)대/], ['플랫폼매입', /플랫폼매입 ([\d,]+)대/], ['코오롱인증중고차(시너지)', /\(시너지\) ([\d,]+)대/]];
      var c9 = [['희망가 조정 요청 대상', rq[1] + '대', '', '1대 평균 ' + rq[2] + '(' + rq[3] + ') 인하', 'nt']]; if (lf) c9.push(['남은 대상', lf[1] + '대', '', '내림 · 출품취소 · 반출을 뺀 차량', 'nt']); N.forEach(function (n) { var m = seg.match(n[1]); if (m) c9.push([n[0], m[1] + '대']); });
      return kp('이번 오더 요청 대상', c9, cap + (hb ? ' · 재출품 확인 전 보류 ' + hb[1] + ' 별도' : '')) + S; }
    return null;
  }
  function fluff(q) { return String(q || '').trim().replace(/\s*이브라\s*일찍\s*볼게\s*$/, '').replace(/^토요일\s*아침인데\s*(?=\S)/, '').replace(/(\S)\s*주말\s*(?:지나고|끝나고)\s*(?:다시\s*)?볼게(?:요)?\s*$/, '$1').replace(/^KAABot(?=FC)/i, '').replace(/^(?:(?:아침|점심|저녁|밥)\s*먹고\s*(?:졸린데|나른한데|배부른데|왔는데|들어왔는데)|(?:버스|지하철|택시|기차)에서\s*(?:보는데|보는\s*중인데|보면서)|해\s*뜨기\s*전인데|잠이\s*안\s*와서|새벽에\s*잠이\s*깨서|야간\s*근무하다가|야근하다가\s*(?:궁금해서|생각나서)|당직\s*서는\s*중인데|(?:아침|점심|저녁|오전|오후)?\s*회의\s*중(?:인데|이라)|지하철이라\s*짧게|전자\s*결재\s*올리기\s*전에|송년회\s*가기\s*전에|경매\s*전날이라\s*바쁜데|공매\s*연락\s*돌리기\s*전에|퇴근길에\s*(?:확인하는데|잠깐)|발표\s*준비하다가|(?:점심|저녁|아침)\s*회의\s*준비\s*중인데|내일\s*경매\s*자료\s*만들다가|연휴\s*전이라\s*(?:짧게|바쁜데)|크리스마스\s*이브(?:인데|라서?)|(?:크리스마스|성탄절|연휴)\s*(?:인데|라서|이라)(?:\s*짧게)?(?=.*(?:낙찰|출품|실적|매출|재고|요청|가격|수출|공매|오더|유찰|목표|달성|회원|\d\s*[\/월]|어땠|소식|뉴스|기사|보도)))\s*/, '').replace(/\s*(?:(?:내일|모레)\s*)?(?:저녁|밤|아침|주말|오전|오후)에\s*(?:다시\s*)?볼게\S*$/, '').replace(/\s*(?:연휴\s*(?:끝나고|지나고|때)\s*(?:볼게|확인할게)|(?:저녁|점심|아침)\s*먹고\s*(?:다시\s*)?볼게|이따(?:가)?\s*(?:확인할게|볼게)|인수인계에\s*적을게|아침\s*회의에\s*쓸게|(?:월요일|다음\s*주)에?\s*회의(?:할\s*때|에서|에)\s*쓸게|회의\s*끝나면\s*볼게|출근(?:하면|해서)\s*(?:바로\s*|다시\s*)?(?:볼게|확인할게))\S*$/, '').trim() || String(q || '').trim(); }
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
    [/(다시|또|재)\s*(출품|나온)\S*\s*차\S*(\s*(가|는))?(\s*(얼마나|몇\s*대)\S*(\s*되\S*)?)?/, '재출품 비율'],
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
  function basis(pq) {
    var src = (ST.src || '').replace(/^출처\s*·\s*/, ''), h = '<p><b>앞 답(' + esc(pq) + ')의 근거입니다.</b></p>';
    if (/예상|예측|전망|내일/.test(pq) || (/이번\s*주/.test(pq) && /일간보고/.test(src))) {
      h += '<p class="cbkc">예상 낙찰대수 = 공급과 수요를 7 : 3으로 곱해 합친 일간보고 산식 값입니다. 공급 = 이번 출품 명단을 분류 · 업체 · 재출품 차수별로 나눠 최근 4개 회차 낙찰률을 곱한 합, 수요 = 직전 4개 회차 낙찰대수 평균입니다. 여기에 외부 환경 · 특이 회차 보정을 곱합니다.</p>'
        + '<p class="cbkc">경매 전날(화요일) 일간보고는 이 값과 2024년부터의 차량 단위 학습 모형 값을 섞어 냅니다. 범위는 예상값 ±2.9%입니다.</p>'
        + '<p class="cbkc">매출이익 예상 = 항목별 산식 합계(수수료 · 상품이익 등)와 팀별 바텀업 회귀식 값의 평균입니다. 목표는 2026년 조정계획의 주 목표입니다.</p>'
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
      var R = rounds(), mb = null; try { mb = blockDoc('주간보고', /^\d+월 누적 \(/, 8, (+lastDate().slice(5, 7)) + '월 누적 · 실적 / 월 목표'); } catch (e) {}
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
      var LD = (KB.docs.filter(function (x) { return /현재 유찰 재고/.test(x.name); })[0] || {}).text || '', LR2 = [], LJ = LD.replace(/\s+/g, ' ');
      LJ.replace(/(출품영업|FC|법인영업|플랫폼매입|코오롱인증중고차\(시너지\)) ?([\d,]+대) ?[\d,]+대 중 ([\d.]+)% ?(?:팀(?: 전체)? 유찰 재고 중)? ?장기재고 ?(?:\(5회차 이상\))? ?([\d,]+)대/g, function (m0, t1, n1, p1b, l1) { if (!LR2.some(function (r) { return r[0] === t1; })) LR2.push([t1, n1, l1]); });   // 2026-12-24: 줄 나눔이 바뀌어도 읽게 한 줄로 이어서 찾음
      if (LR2.length) { var LT = LR2.reduce(function (s2, r) { return s2 + +r[2].replace(/,/g, ''); }, 0);
        return kp('현재 유찰 재고 중 장기재고(5회차 이상) ' + n0(LT) + '대 · ' + J.last + ' 경매 기준', LR2.map(function (r) { return [r[0], r[2] + '대', '', '가격 조정 필요 재고 ' + r[1], 'nt']; }), '장기재고 = 최근 8개 회차에 5회차 이상 출품되고도 안 팔린 차') + src('MATCH-UP 프로젝트 가격 조정 필요 재고(' + J.last + ' 경매 기준)'); }
    }
    if (/유찰/.test(q) && /(?:많이|많은|많았던|제일|가장|최다|순위|순으로|오래)/.test(q) && /(?:차|차량|재고|대)/.test(q) && !/(?:팀|회차|공매|국가|월|분기|년|차종|모델|연식)/.test(q.replace(/유찰\s*재고/g, ''))) {   // 2026-12-17: 유찰 많이 된 차 = 현재 유찰 재고를 최근 기간 유찰 횟수 순으로
      var VT = KB.tables['현재 유찰 재고 차량'], VC = VT.cols, VR = VT.rows.slice(), vi = function (n) { return VC.indexOf(n); };
      var vj = /가격\s*조정/.test(q) ? '가격 조정' : /회원\s*부족/.test(q) ? '회원 부족' : '';
      if (vj) VR = VR.filter(function (r) { return r[vi('판정')] === vj; });
      VR.sort(function (a2, b2) { return (+b2[vi('최근 기간 유찰(회)')] || 0) - (+a2[vi('최근 기간 유찰(회)')] || 0) || (+b2[vi('낙찰가 중앙값 대비 희망가(%)')] || 0) - (+a2[vi('낙찰가 중앙값 대비 희망가(%)')] || 0); });
      if (VR.length) return '<p><b>' + (vj || '가격 조정 · 회원 부족 유찰 재고') + ' ' + n0(VR.length) + '대 중 유찰 많은 차 · ' + J.last + ' 경매 기준</b></p>' + table(['출품번호', '차종 · 연식', '트림', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '출품 팀', '판정'], VR.slice(0, 10).map(function (r) { return [r[vi('출품번호')], r[vi('차종 · 연식')], r[vi('트림')], +r[vi('최근 기간 유찰(회)')], +r[vi('희망가(만원)')], +r[vi('낙찰가 중앙값(만원)')], r[vi('출품 팀')], r[vi('판정')]]; }), [0, 0, 0, 0, 0, 0, 0, 0], [2, 5]) + src('MATCH-UP 프로젝트 현재 유찰 재고(최근 8개 회차 유찰 횟수)');
    }
    return null;
  }
  /* 2026-12-23 사용자 지적("업체별로 알 수 있나"를 불평으로 읽고 답하지 못함): 업체별 출품 · 낙찰(최근 8개 회차). 앞 질문의 팀 · 회차를 이어받음 */
  function ansVen(q0) {
    var VT = KB.tables['업체별 출품 · 낙찰']; if (!VT) return null; var q = String(q0 || '').trim(), uc = /유찰/.test(q) && /\d{1,2}\s*\/\s*\d{1,2}|\d+\s*월\s*\d+\s*일|최근\s*(?:회차|경매)|(?:이번|지난)\s*(?:경매|회차|주)/.test(q) && !/재고|횟수|\d\s*회(?!차)|많은|남은|회원|공매|희망가/.test(q), R = VT.rows, key = function (v) { return String(v).replace(/주식회사|유한회사|\(주\)|[\s·()_]/g, '').toLowerCase(); };
    if (/kai|라이브|수출|내수|회원|바이어|매칭|매치업|match|공매|유찰|재고|조건|희망가|가격|출품\s*(?:구조|구분|대행)|성약|매출|수수료|이익|인센티브|에누리|예상|예측|목표|달성|이행|오더|상사\s*(?:수|몇)|경매장|신규|재출품|(?:^|[^준])비중|1\s*대\s*당|대당|평균\s*낙찰가/i.test(uc ? q.replace(/유찰/g, '낙찰') : q)) return null;
    var by = /(?:업체|거래처|출품처|출품사|상사)\s*별|(?:어느|어떤|무슨)\s*(?:업체|거래처|출품처|출품사)|(?:업체|거래처|출품처|출품사)\s*(?:순위|랭킹|top|상위|목록|리스트|명단)|(?:많은|많이|높은|적은|낮은)\s*(?:출품한|낙찰된|낙찰한|나온|한|낸)?\s*(?:업체|거래처|출품처|출품사)|(?:업체|거래처|출품처)\s*(?:까지|단위|수준|기준)/i.test(q), kq = key(q), hit = [];
    if (!by && q.length >= 2) { var N = {}; R.forEach(function (r) { N[r[2]] = 1; }); Object.keys(N).forEach(function (n) { var k = key(n); if ((k.length >= 3 || (k.length === 2 && new RegExp('(^|\\s)' + k + '(\\s|은|는|이|가|의|$)|' + k + '(\\d|출품|낙찰|최근)', 'i').test(q))) && !/^(플랫폼매입|신규기타|법인협력점|업체미기재|자사법인|자사클레임|중고차마트|오토플러스주?)$/.test(k) && kq.indexOf(k) >= 0) hit.push(n); });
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
    var tl = pk.length === 1 ? md(pk[0]) + ' 회차' : o.month ? o.month + '월(' + pk.length + '개 회차)' : '최근 ' + pk.length + '개 회차', S = R.filter(function (r) { return pk.indexOf(r[0]) >= 0 && (!tm.length || tm.some(function (t) { return t[2].indexOf(r[1]) >= 0; })); }), sr = src('일보 누적 실적(출품 분류 기준, 경매 다음 날 집계라 공식 낙찰과 조금 다를 수 있음)');
    if (hit.length) { S = S.filter(function (r) { return hit.indexOf(r[2]) >= 0; }); if (!S.length) return null; var n1 = 0, w1 = 0, tn = {}; S.forEach(function (r) { n1 += r[3]; w1 += r[4]; tn[teamOf(r[1])] = 1; });
      ST.ctx = { q: q }; return (note ? tk(note) : '') + kp(hit[0] + ' · ' + tl, (uc ? [['유찰', n0(n1 - w1) + '대', p1(n1 ? (n1 - w1) / n1 * 100 : 0), '유찰률', 'nt']] : []).concat([['출품', n0(n1) + '대', Object.keys(tn).join(' · '), '', 'nt'], ['낙찰', n0(w1) + '대'], ['낙찰률', p1(n1 ? w1 / n1 * 100 : 0)]])) + (pk.length > 1 ? table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], pk.map(function (d) { var a = 0, b = 0; S.forEach(function (r) { if (r[0] === d) { a += r[3]; b += r[4]; } }); return [md(d), a, b, a ? b / a * 100 : 0]; }), [0, 0, 0, 'p']) : '') + sr; }
    var G = {}, tN = 0, tW = 0; S.forEach(function (r) { var g = G[r[2]] || (G[r[2]] = [r[2], teamOf(r[1]), 0, 0]); g[2] += r[3]; g[3] += r[4]; tN += r[3]; tW += r[4]; }); var L = Object.keys(G).map(function (k) { return G[k]; }); if (!L.length) return null;
    var low = /적은|낮은/.test(q), mt = /낙찰\s*률/.test(q) ? 4 : /낙찰/.test(q) ? 3 : 2; L = L.map(function (g) { return [g[0], g[1], g[2], g[3], g[2] ? g[3] / g[2] * 100 : 0]; }); if (mt === 4) L = L.filter(function (g) { return g[2] >= 10; }); L.sort(function (a, b) { return low ? a[mt] - b[mt] : b[mt] - a[mt]; });
    var tn1 = tm.length ? tm.map(function (t) { return t[0]; }).join(' · ') : '전체 팀', rs = L.slice(0, 15); ST.ctx = { q: (tm.length ? tm[0][0] + ' ' : '') + (pk.length === 1 ? (+pk[0].slice(5, 7)) + '/' + (+pk[0].slice(8, 10)) : o.month ? o.month + '월' : '') + ' 업체별 출품 낙찰' }; if (used) ST.note = tn1 + ' ' + tl + ' 업체별 출품 · 낙찰';
    return (note ? tk(note) : '') + kp(tn1 + ' · ' + tl + ' 업체별', [['업체', n0(Object.keys(G).length) + '개소'], ['출품', n0(tN) + '대'], ['낙찰', n0(tW) + '대', '낙찰률 ' + p1(tN ? tW / tN * 100 : 0), '', 'nt']], (mt === 4 ? '출품 10대 이상 업체를 낙찰률' : mt === 3 ? '낙찰' : '출품') + (low ? ' 적은' : ' 많은') + ' 순 ' + rs.length + '개소') + table(tm.length ? ['업체', '출품(대)', '낙찰(대)', '낙찰률(%)'] : ['업체', '팀', '출품(대)', '낙찰(대)', '낙찰률(%)'], rs.map(function (g) { return tm.length ? [g[0], g[2], g[3], g[4]] : [g[0], g[1], g[2], g[3], g[4]]; }), tm.length ? [0, 0, 0, 'p'] : [0, 0, 0, 0, 'p']) + sr;
  }
  /* 2026-12-26 06:41 점검: 연말 · 내년 경매 일정, 다음 회차 번호, 휴일 일간보고, 봇이 쓰는 AI, 희망가 순 유찰 재고, 이번 달 · 지난달 수출 비중 */
  function q1226(x) {
    x = String(x || ''); if (!KB) return null;
    var work = /출품|낙찰|매출|이익|실적|수출|재고|공매|목표|회차|주가|주식|뉴스|기사|반도체/;
    if (!work.test(x) && (/(?:ai|에이\s*아이|인공\s*지능)\S*\s*(?:기반|모델|엔진|종류|뭐\s*(?:써|쓰|사용)|무엇을?\s*(?:써|쓰|사용))|(?:무슨|어떤)\s*(?:ai|인공\s*지능)/i.test(x) || (/제미나이|gemini|엔비디아|nvidia/i.test(x) && /너|네|봇|기반|써|쓰|이야|이니|인가|맞/.test(x)))) return ABOUT;
    if (/토요일|일요일|주말|휴일|공휴일/.test(x) && /일보|일간\s*보고/.test(x) && /나와|나오|올라|올려|올리|게시|쉬|발행/.test(x) && !/\d\s*[\/월]\s*\d/.test(x)) {
      var dd0 = KB.docs.filter(function (d) { return d.name === '일간보고'; })[0], bm = dd0 && dd0.text.match(/기준일\s*(\d{4}\.\d{2}\.\d{2}\s*\([월화수목금토일]\))/);
      return tk('일간보고는 영업일 저녁(18시 이후)에 올라가고, 토요일 · 일요일 · 공휴일에는 새로 올리지 않습니다.' + (bm ? ' 지금 최신본은 기준일 ' + bm[1] + ' 일간보고입니다.' : ''));
    }
    var na = nextAuc(), k = kst(), ld = lastDate(), nd = na ? new Date(Date.UTC(k.y + (na.mo < k.mo ? 1 : 0), na.mo - 1, na.dd)) : null, W = 7 * 864e5, f = function (d) { return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '(수)'; };
    var HOLI = ' 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.';
    if (nd && /내년|새해|신년|2027/.test(x) && /첫|처음/.test(x) && /경매|회차/.test(x) && !/출품|낙찰|목표|실적|매출/.test(x)) { var a = new Date(nd.getTime()); while (a.getUTCFullYear() <= k.y) a = new Date(a.getTime() + W); return tk('내년 첫 경매는 매주 수요일 일정 기준 ' + a.getUTCFullYear() + '년 ' + f(a) + '입니다.' + HOLI); }
    var m = x.match(/(1[0-2]|[1-9])\s*[\/월]\s*(3[01]|[12]\d|[1-9])\s*일?/), isN = !!(m && na && +m[1] === na.mo && +m[2] === na.dd && nd.toISOString().slice(0, 10) > ld);
    if (isN && /마지막/.test(x)) { var z = new Date(nd.getTime()); while (new Date(z.getTime() + W).getUTCFullYear() === nd.getUTCFullYear()) z = new Date(z.getTime() + W); return tk(z.getTime() === nd.getTime() ? '네, ' + f(nd) + ' 경매가 매주 수요일 일정 기준 올해 마지막 경매입니다. 예상은 "다음 경매 예상"으로 물어봐 주세요.' + HOLI : '아니요. 매주 수요일 일정 기준 올해 마지막 경매는 ' + f(z) + '입니다.' + HOLI); }
    if (isN && /매출|이익/.test(x) && !/수수료|팀|영업이익|fc|시너지|매입|영업/i.test(x.replace(/매출\s*이익/g, ''))) return answer('다음 경매 매출이익 예상');
    if (m && !isN && /예상|예측/.test(x) && !/실제|오차|대비|일보|일간|비교/.test(x)) { var td = new Date(Date.UTC(k.y, k.mo - 1, k.dd)), t1 = new Date(Date.UTC(k.y + (+m[1] < k.mo ? 1 : 0), +m[1] - 1, +m[2])); if (nd && t1 > nd && (t1 - td) / 864e5 < 60) return tk((+m[1]) + '/' + (+m[2]) + ' 경매 예상은 아직 게시 자료에 없습니다. 일간보고는 바로 다음 회차만 예상하며, 지금은 ' + na.t + ' 경매 예상이 있습니다. "다음 경매 예상"으로 물어봐 주세요.'); }
    if (/회차\s*번호|(?:다음|이번|최근|지난|직전)\s*(?:주\s*)?(?:경매|회차)\S*\s*(?:몇\s*회차|몇\s*번째\s*(?:회차|경매))/.test(x) && !/공매|연속|유찰|출품번호/.test(x)) {
      var wd = KB.docs.filter(function (d) { return d.name === '주간보고'; })[0], wm = wd && wd.text.match(/경매\s*(\d{1,2})\/(\d{1,2})\(수\)\s*(\d{4})회차/);
      if (wm && nd) { var b = new Date(Date.UTC(k.y - (+wm[1] > k.mo ? 1 : 0), +wm[1] - 1, +wm[2])), L = new Date(ld + 'T00:00:00Z'), last = /최근|지난|직전/.test(x), t = last ? L : nd, no = +wm[3] + Math.round((t - b) / W); return '<p><b>' + (last ? '가장 최근 ' : '다음 ') + '경매 ' + f(t) + '은 ' + no + '회차입니다.</b></p><p>' + f(b) + ' ' + wm[3] + '회차(주간보고)부터 매주 한 회차씩 셉니다.</p>' + src('주간보고 머리 줄의 회차 번호'); }
    }
    if (/희망가/.test(x) && /유찰|재고|가격\s*조정|회원\s*부족/.test(x) && /비싼|비싸|높은|최고|낮은|싼|저렴/.test(x) && /제일|가장|순|차\b|차량|차\s*$|\d+\s*대/.test(x) && !/기준\s*낙찰가|보다|대비|%|프로|퍼센트|팀별|각\s*팀|팀마다|팀\s*순|어느\s*팀|후상담|공매|평균|erp|자산|내린|올린/i.test(x) && !teamsHit(x.replace(/팀장\S*/g, ' ')).length) {
      var VT = KB.tables['현재 유찰 재고 차량'], c = function (n) { return VT.cols.indexOf(n); }, hp = c('희망가(만원)'), lo = /낮은|저렴|(?:^|[^비])싼/.test(x), vj = /가격\s*조정/.test(x) ? '가격 조정' : /회원\s*부족/.test(x) ? '회원 부족' : '';
      // 차종 · 출품처 · 트림 · 유종이 들어 있으면 그 조건으로 찾는 답에 맡김(말투가 앞뒤에 붙어도 순위 답은 그대로)
      var cx = x.replace(/\s+/g, ''), tk2 = x.replace(/희망가|유찰|재고|가격\s*조정|회원\s*부족|차량|출품/g, ' ').split(/[\s,.?？!]+/).filter(function (w) { return w.length >= 2; }), cs2 = ['차종 · 연식', '출품처', '트림', '유종', '평가등급', '사고 구분'].map(c);
      var kn = /벤츠|BMW|아우디|현대|기아|제네시스|쌍용|르노|쉐보레|볼보|포르쉐|렉서스|토요타|혼다|테슬라|지프|랜드로버|푸조|폭스바겐|미니|\d{4}\s*년식/i.test(x) || VT.rows.some(function (r) { var mn = String(r[c('차종 · 연식')]).replace(/\s*\d{4}년식.*$/, '').replace(/\(.*?\)/g, '').replace(/^더\s*뉴|\s+/g, ''); return (mn.length >= 2 && cx.indexOf(mn) >= 0) || tk2.some(function (w) { return cs2.some(function (z) { return String(r[z] || '').indexOf(w) >= 0; }); }); });
      var cw = kn && tk2.filter(function (w) { return /^[가-힣A-Za-z0-9]{2,}$/.test(w) && VT.rows.some(function (r) { return String(r[c('차종 · 연식')]).replace(/\s+/g, '').indexOf(w) >= 0; }) && !cs2.slice(1).some(function (z) { return VT.rows.some(function (r) { return String(r[z] || '') === w; }); }); });   // 차종 하나면 그 차종 안에서 순위
      var car1 = cw && cw.length === 1 && /[가-힣]{2,}/.test(cw[0]) && !/\d{4}\s*년식|디젤|가솔린|휘발유|lpg|하이브리드|전기/i.test(x) && !teamsHit(x).length ? cw[0] : '';
      if (!kn || car1) { var VR = VT.rows.filter(function (r) { return +r[hp] > 0 && (!vj || r[c('판정')] === vj) && (!car1 || String(r[c('차종 · 연식')]).replace(/\s+/g, '').indexOf(car1) >= 0); }).sort(function (p, q) { return lo ? p[hp] - q[hp] : q[hp] - p[hp]; });
        if (VR.length) return '<p><b>' + (car1 ? esc(car1) + ' ' : '') + (vj || '가격 조정 · 회원 부족') + ' 유찰 재고 ' + n0(VR.length) + '대 중 희망가 ' + (lo ? '낮은' : '높은') + ' 순</b> · 1위 ' + esc(VR[0][c('차종 · 연식')]) + ' ' + n0(VR[0][hp]) + '만원</p>' + table(['출품번호', '차종 · 연식', '트림', '희망가(만원)', '기준 낙찰가(만원)', '유찰(회)', '출품 팀', '판정'], VR.slice(0, 10).map(function (r) { return [r[c('출품번호')], r[c('차종 · 연식')], r[c('트림')], +r[hp], +r[c('낙찰가 중앙값(만원)')] || '없음', +r[c('최근 기간 유찰(회)')], r[c('출품 팀')], r[c('판정')]]; }), [0, 0, 0, 0, 0, 0, 0, 0], [2, 5]) + src('MATCH-UP 프로젝트 현재 유찰 재고'); }
    }
    if (/수출\s*(?:회원사\s*)?비중/.test(x) && !/내수|국가|나라|권역|팀|영업|매입|시너지|fc|작년|20\d\d|회차별|환경/i.test(x) && !countriesHit(x).length) {
      var ed = KB.docs.filter(function (d) { return d.name === '회원사 분석'; })[0], em = ed && ed.text.match(/(\d+)월 회차당 평균\n([\d,]+)대\n전사 비중 ([\d.]+)%\n(\d+)월 회차당 평균\n([\d,]+)대\n[^\n]*\n\d+월 전사 비중\n([\d.]+)%/);
      if (em) { var y = x.replace(/이번\s*달|이달|당월/g, em[4] + '월').replace(/지난\s*달|저번\s*달|직전\s*달|전월/g, em[1] + '월'), ms = (y.match(/(1[0-2]|[1-9])(?=\s*월)/g) || []).filter(function (v, i, a2) { return a2.indexOf(v) === i; }), ok = ms.length && ms.every(function (v) { return v === em[1] || v === em[4]; }) && (ms.indexOf(em[4]) >= 0) && !/\d\s*[\/월]\s*\d+\s*일?(?!\s*월)/.test(y.replace(/월\s*\d+\s*월/g, '월'));
        if (ok) { var df = Math.round((+em[6] - +em[3]) * 10) / 10; return kp('수출 비중(수출 회원사 낙찰 ÷ 전체 낙찰)', [[em[4] + '월', em[6] + '%', '', '회차당 수출 낙찰 ' + em[5] + '대', 'nt'], [em[1] + '월', em[3] + '%', '', '회차당 수출 낙찰 ' + em[2] + '대', 'nt'], ['차이', (df < 0 ? '▼' + (-df).toFixed(1) : '+' + df.toFixed(1)) + '%p', '', em[4] + '월 − ' + em[1] + '월', 'nt']], '') + src('회원사 분석(수출 회원사)'); } }
    }
    return null;
  }
  function answer(q0) {   // 2026-12-16: 앞쪽 규칙에서 바로 답한 질문도 이어 묻기('근거는' 등) 기준으로 남김
    q0 = fluff(q0); { var vq = null; try { vq = ansVen(q0); } catch (e) {} if (vq) return vq; } try { var n26 = q1226(q0); if (n26) return n26; } catch (e) {} if ((/연말\s*재고\s*(?:목표|예측|얼마|몇)/.test(q0) || (/연말|월말/.test(q0) && /재고/.test(q0) && /줄여|줄이|줄일/.test(q0))) && !/유찰/.test(q0)) q0 = '월말 재고 예측'; if (/신규\s*회원/.test(q0) && /낙찰\s*(?:을\s*)?시작/.test(q0) && !/이행/.test(q0)) q0 = '회원운영팀 신규 회원 이행률';
    // 2026-12-23 00:41 점검: 비활성 회원사 연락 대수 · 'N월 넷째 주' · 크리스마스 경매 여부
    if (/비활성/.test(q0) && /연락/.test(q0) && /몇|개소|얼마|해야/.test(q0)) q0 = '연락할 비활성 회원사';
    if (/공매/.test(q0) && /매칭/.test(q0) && /몇|개소|얼마/.test(q0) && !/차량|대수|경매|유찰/.test(q0)) q0 = '이번 공매 연락 대상';   // 2026-12-23
    if (/작년|재작년|20\d\d\s*년/.test(q0)) q0 = q0.replace(/(\d{1,2})\s*월\s*(첫|둘|셋|넷|다섯)째?\s*주(?!\s*(?:간|말))/g, function (x, m, k) { return m + '월 ' + ({ '첫': 1, '둘': 2, '셋': 3, '넷': 4, '다섯': 5 })[k] + '주차'; });
    if (/(오늘|내일)\s*(?:은|이|도)?\s*(?:쉬는\s*날|공휴일|휴일|빨간\s*날|출근)/.test(q0) && !/낙찰|출품|실적|결과|매출/.test(q0)) { var hd = new Date(Date.now() + 9 * 36e5 + (/내일/.test(q0) ? 864e5 : 0)), hk = (hd.getUTCMonth() + 1) + '/' + hd.getUTCDate(), hn = { '12/25': '크리스마스', '1/1': '새해 첫날' }[hk], hw = hd.getUTCDay(); return tk((/내일/.test(q0) ? '내일' : '오늘') + '(' + hk + ')은 ' + (hn ? hn + '로 공휴일입니다.' : hw === 0 || hw === 6 ? '주말입니다.' : '평일입니다. 회사 휴무 일정은 경영지원팀 공지를 확인해 주세요.')); }
    if (/(?:크리스마스|성탄절)(?!\s*(?:인데|라서|이라))/.test(q0) && /경매/.test(q0) && !/\d\s*[\/월]\s*\d/.test(String(q0).replace(/12\s*[\/월]\s*25/g, '')) && !/작년|재작년|20\d\d/.test(q0) && !/낙찰|출품|실적|결과|몇\s*대/.test(q0)) return tk('경매는 매주 수요일에 열립니다. 올해 크리스마스(12/25)는 ' + '일월화수목금토'[new Date(new Date().getFullYear(), 11, 25).getDay()] + '요일입니다. 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.');
    if (/(경매|공매)\s*(에서)?만\s*낙찰/.test(q0) && /회원|개소|몇/.test(q0)) { var pc = docOf('매칭테이블 공매 · 경매 같은 사양 비교'), pt = pc ? pc.text : '', p1m = pt.match(/경매만 낙찰 회원사\s*([\d,]+)개소/), p2m = pt.match(/공매 · 경매 둘 다\s*([\d,]+)개소/), p3m = pt.match(/공매만 낙찰 회원사\s*([\d,]+)개소/); if (p1m && p3m) { ST.ctx = { q: String(q0) }; return kp('공매 · 경매 같은 사양을 낙찰받은 회원사', [['경매만 낙찰', p1m[1] + '개소', '', '공매 안내 대상', 'nt'], ['공매 · 경매 둘 다', (p2m ? p2m[1] : '-') + '개소'], ['공매만 낙찰', p3m[1] + '개소']], '2026년 경매와 공매에 나온 같은 사양 기준') + src('MATCH-UP 프로젝트 공매 · 경매 같은 사양 비교'); } }
    var fd0 = String(q0).match(/^\s*(\d{1,2})\s*[\/월]\s*(\d{1,2})\s*일?\s*(?:에|은|는)?\s*경매\s*(?:있|하|열|날|맞)/), nw7 = /다음\s*주\s*경매\s*(날짜|언제|며칠|일정|있)/.test(q0);
    if (fd0 || nw7) { var td0 = new Date(), dd0 = fd0 ? new Date(td0.getFullYear(), +fd0[1] - 1, +fd0[2]) : new Date(td0.getFullYear(), td0.getMonth(), td0.getDate() + (10 - (td0.getDay() || 7))); if (nw7 || dd0 >= new Date(td0.getFullYear(), td0.getMonth(), td0.getDate())) return tk('경매는 매주 수요일에 열립니다. ' + (dd0.getMonth() + 1) + '/' + dd0.getDate() + '은 ' + '일월화수목금토'[dd0.getDay()] + '요일' + (dd0.getDay() === 3 ? '이라 경매일입니다.' : '이라 정기 경매일이 아닙니다.') + ' 휴무로 일정이 바뀌면 경매지원팀 공지로 안내됩니다.'); }
    // 2026-12-24 13:41 점검: 이번 오더의 팀별 할 일(요청 대상 · 인하 폭 · 회원 부족 나눔 · 모집 후보 상사 · 부재자 입찰 · 확정 시점). 숫자는 MATCH-UP 첫 화면 글에서 읽음
    if (/^\s*(?:다음|이번|올해|내년)?\s*(?:연휴|휴일)\s*일정\S*(?:\s*(?:알려|보여|좀|뭐|있)\S*)*\s*$/.test(q0)) q0 = '수출국 연휴 일정';
    { var ch9 = ansChan(String(q0)); if (ch9) { ST.ctx = { q: String(q0) }; return ch9; } }
    { var ht9 = ansTalk(String(q0)); if (ht9) { ST.ctx = { q: String(q0) }; return ht9; } }
    { var ob9 = ansOrdBand(String(q0)); if (ob9) { ST.ctx = { q: String(q0) }; return ob9; } }
    { var td9 = ansTodo(String(q0)); if (td9) { ST.ctx = { q: String(q0) }; return td9; } }
    // 2026-12-23 사용자 확정: 요청 기한(경매 전날 화요일 낮) · 재출품 확인 전 보류. 대수는 유찰 재고 화면 글에서 읽음
    if ((/요청\s*기한|희망가\S*.{0,12}(?:언제|며칠)\s*까지|언제\s*까지\s*(?:내려|낮춰|낮추|내리|답|회신)/.test(q0) || /보류/.test(q0) && /재출품|가격\s*조정|차량|차\s|대수|몇|요청/.test(q0)) && !/공매|KAI|카이(?!엔)|라이브/i.test(q0)) { var d5 = docOf('매칭테이블 현재 유찰 재고'), t5 = d5 ? d5.text : '', u5 = t5.match(/다음 경매 (\d+\/\d+) · 요청 기한 (\d+\/\d+)\(화\) 낮/), h5 = t5.match(/보류 ([\d,]+)대\(([^()]*?) 재출품 확인 전\)/);
      if (/보류/.test(q0)) { ST.ctx = { q: String(q0) }; return (h5 ? kp('MATCH-UP 재출품 확인 전 보류 차량', [['보류', h5[1] + '대', '', h5[2], 'nt']], '출품 팀이 다음 경매 재출품 여부를 확인하면 요청 희망가가 정해지고 요청 대상에 들어갑니다') : '<p><b>지금 게시된 오더에는 재출품 확인 전 보류 차량이 없습니다.</b></p>') + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
      ST.ctx = { q: String(q0) }; return '<p><b>요청 기한은 ' + (u5 ? u5[2] + '(화) 낮 12시입니다(' + u5[1] + ' 경매 전날).' : '다음 경매 전날(화) 낮 12시입니다.') + '</b></p><p>그때까지 답이나 결과가 없으면 요청 리스트에 기한 지남으로 표시됩니다.</p>' + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
    // 2026-12-24: 연락할 비활성 회원사(오더 연락 대상)
    if (/비활성/.test(q0) && /(연락|통화|전화|안내할)/.test(q0.replace(/(?:고객|거래처)?\s*(?:통화|전화)\s*(?:끝나고|하다가|돌리기\s*전에|중인데)/, '')) && !/공매/.test(q0)) { var oq = docOf('매칭테이블 기존 회원 활성화 리스트'), ot = (oq ? oq.text : '').replace(/\s+/g, ' '), o1 = ot.match(/연락할 비활성 회원사 ([\d,]+)개소/), o2 = ot.match(/안내할 차량 ([\d,]+)대/) || ot.match(/비활성 회원사 매칭 재고 ([\d,]+)대/); if (o1) { ST.ctx = { q: String(q0) }; return kp('MATCH-UP 연락할 비활성 회원사', [['연락할 비활성 회원사', o1[1] + '개소']].concat(o2 ? [['안내할 유찰 차량', o2[1] + '대']] : []), '최근 3개월 참여 · 낙찰이 없는 회원 중 회원 부족 차량과 차종 · 연식 · 트림 · 유종이 같은 차를 낙찰받았던 회원사') + src('MATCH-UP 프로젝트 기존 회원 활성화 리스트'); } }
    // 2026-12-23 저녁: 오더 결과 · 효과(이행하지 않았을 때 → 실제 → 모두 이행했을 때)
    if (/(오더|매치\s*업|match-?up|매칭\s*테이블|희망가\s*조정)\S*\s*(?:의\s*)?(?:결과|효과|성과)|12\s*\/\s*16\s*오더\S*.*(?:내린|낮춘|내림)|(?:지난|직전)\s*오더|남은\s*여지|(?:모두|전부|다|100\s*%)\s*이행(?:했|하면|시)|이행\s*(?:안|하지\s*않)[^?]*몇/i.test(q0) && !/이행률|팀별|시뮬|공매|회원|KPI/i.test(q0)) { var sq = docOf('매칭테이블 오더 시뮬레이션'), sx = (sq ? sq.text : '').replace(/\s+/g, ' '), s1 = sx.match(/(\d+\/\d+) 오더 · \d+\/\d+ 결과/) || sx.match(/\d+\/\d+ 결과\((\d+\/\d+) 오더\)/), s0 = sx.match(/이행하지 않았을 때 추정 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)%/), s2 = sx.match(/실제 경매 결과 출품 ([\d,]+)대 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)% 대상 ([\d,]+)대 중 ([\d,]+)대 내림(?: · 요청 희망가까지 ([\d,]+)대)?/), s3 = sx.match(/모두 이행했을 때 추정 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)%/), s4 = sx.match(/(?:이행 효과|희망가 내린 효과) \+?([▼\d,]+)대/), s5 = sx.match(/남은 여지 \+?([▼\d,]+)대/);
      if (!s2) { var s9 = sx.match(/실제 경매 결과 출품 ([\d,]+)대 ([\d,]+)대 낙찰 낙찰률 ([\d.]+)% 희망가 내림 [\d.]+%\(([\d,]+) \/ ([\d,]+)대\)/); if (s9) s2 = [s9[0], s9[1], s9[2], s9[3], s9[5], s9[4], '']; }   /* 2026-12-24 화면 문구가 한 줄로 바뀜 */
      if (s1 && s0 && s2 && s3) { ST.ctx = { q: String(q0) }; return kp('MATCH-UP ' + s1[1] + ' 오더 결과', [['이행하지 않았을 때', s0[1] + '대', s0[2] + '%', '추정', 'nt'], ['실제 낙찰', s2[2] + '대', s2[3] + '%', s4 ? '이행 효과 +' + s4[1] + '대' : '', 'nt'], ['모두 이행했을 때', s3[1] + '대', s3[2] + '%', s5 ? '추정 · 남은 여지 +' + s5[1] + '대' : '추정', 'nt']], '가격 조정 대상 ' + s2[4] + '대 중 ' + s2[5] + '대가 희망가를 내림' + (s2[6] ? ' · 요청 희망가까지 ' + s2[6] + '대' : '')) + src('MATCH-UP 프로젝트 오더 성과 · 팀별 실행과 결과'); } }
    // 2026-12-23 02:41 점검: MATCH-UP 다음 경매 등록 현황(이미 내림 · 남은 조정 · 출품취소 · 반출)
    if (/희망가\S*\s*(?:더\s*|오히려\s*)?올린|(?:이미|벌써)\s*(?:희망가\S*\s*)?내린|이미\s*내림|남은\s*조정|희망가\s*내림\s*(?:몇|대수|현황)|^(?!.*(?:회차|이행|\d\s*\/\s*\d|\d월)).*희망가\S*\s*(?:내린|낮춘)\s*(?:차|차량)\S*\s*(?:몇|대수)|오더\s*(?:진행|등록)\s*(?:상황|현황|몇)|(?:출품\s*취소|반출)\S*\s*(?:차|차량|재고|대수)?\s*(?:몇|대수|얼마|있)/.test(q0) && !/공매|회차별|낙찰\s*취소/.test(q0)) { var rd = docOf('매칭테이블 현재 유찰 재고'), rt = (rd ? rd.text : '').replace(/유찰 차량\s*([\d,]+)대\s*· (\S+) 기준 남은\s*[\d,]+대\s*\(반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 제외\)/g, '유찰 재고 $1대($2 기준 반출 $3대 · 출품취소 $4대 포함)'), r1 = rt.match(/이미 내림 ([\d,]+)대 · (?:남은 조정|요청 희망가 초과) ([\d,]+)대(?:\(희망가 올림 ([\d,]+)대\))?(?: · (\S+) 출품취소 ([\d,]+)대)?(?: · 반출 [\d,]+대)?(?: · 기준 낙찰가 \+5% 이내 ([\d,]+)대\(요청 없음\))?\s*(?:\S+ 경매 전 · )?(\d+\/\d+ \d+:\d+) 등록(?: 자료)? 기준/), r2 = rt.match(/유찰 재고 ([\d,]+)대\((\S+) 기준 반출 ([\d,]+)대 · 출품취소 ([\d,]+)대 포함\)/), rc = rt.match(/전체 가격 조정 (?:(?:차량|오더) )?([\d,]+)대/), rq5 = rt.match(/요청 대상 ([\d,]+)대 · 남은 ([\d,]+)대/) || rt.replace(/\s+/g, ' ').match(/요청 대상 ([\d,]+)대 · .{0,60}?제외.{0,220}?남은 ([\d,]+)대/);
      // 2026-12-23 오더 고정: 오더 대수는 그대로 두고 진행만 따로(화면 글 '희망가 내림 N대 · 출품취소 N대 · 반출 N대 · 남은 조정 N대')
      var sk5 = (rt.match(/요청 제외 ([\d,]+)대/) || [])[1], rn = rt.match(/희망가(?:까지)? 내림 ([\d,]+)대 · 출품취소 ([\d,]+)대 · 반출 ([\d,]+)대(?: · 요청 제외 [\d,]+대(?:\(그중 희망가 올림 [\d,]+대\))?)? · 남은(?: 조정)? ([\d,]+)대(?:\(그중 (?:일부만 내림 [\d,]+대)?(?: · )?(?:희망가 올림 ([\d,]+)대)?\))?\s*(\d+\/\d+) 경매 · (\d+\/\d+ \d+:\d+) 등록(?: 자료)? 기준/), ro = rt.match(/(\d+\/\d+) (?:경매 (?:기준 )?)?오더(?:\((?:당일 집계|진행 중)\))? · (\d+\/\d+) (?:경매까지 고정|결과로 집계)/);
      // 2026-12-23 저녁: 새 오더가 막 나와 다음 경매 등록 자료가 없을 때 = 새 오더 대상 + 직전 오더 결과
      var rw = !rn && rt.match(/(\d+\/\d+) 경매 등록 자료가 들어오면/); if (rw) { var kq = docOf('매칭테이블 오더 차량 KPI'), kt = (kq ? kq.text : '').replace(/\s+/g, ' '), k1 = kt.match(/(\d+\/\d+) 오더 · (\d+\/\d+) 결과/) || (function (z) { return z && [z[0], z[2], z[1]]; })(kt.match(/(\d+\/\d+) 결과\((\d+\/\d+) 오더\)/)), k2 = kt.match(/대상 ([\d,]+)대 중 ([\d,]+)대 내림(?:.{0,80}?재출품 안 함(?:\(출품취소 · 반출\))? ([\d,]+)대)?/), k3 = kt.match(/요청 희망가까지 ([\d,]+)대\(([\d.]+)%\)/), tg = (rt.match(/요청 대상 ([\d,]+)대/) || [])[1]; ST.ctx = { q: String(q0) };
        return kp('MATCH-UP ' + (ro ? ro[1] + ' 오더' : '새 오더') + ' · 아직 ' + rw[1] + ' 경매 등록 자료 없음', [['요청 대상', (tg || '-') + '대', '', '희망가 조정 요청', 'nt']].concat(k2 && k1 ? [[k1[1] + ' 오더에서 내림', k2[2] + '대', '', '대상 ' + k2[1] + '대 중', 'nt']] : []).concat(k3 && k1 ? [['요청 희망가까지', k3[1] + '대', k3[2] + '%', k1[2] + ' 결과', 'nt']] : []).concat(k2 && k2[3] && k1 ? [['재출품 안 함', k2[3] + '대', '', '출품취소 · 반출', 'nt']] : []), rw[1] + ' 경매 등록 자료가 들어오면 새 오더에서 내린 차량 · 출품취소 · 반출 대수를 셉니다') + src('MATCH-UP 프로젝트 가격 조정 필요 재고 · 오더 성과'); }
      if (rn) { ST.ctx = { q: String(q0) }; return kp('MATCH-UP ' + (ro ? ro[1] + ' 오더 · ' : '') + '가격 조정 ' + (rc ? rc[1] + '대' : '') + (rq5 ? ' · 요청 대상 ' + rq5[1] + '대 · 남은 ' + rq5[2] + '대' : '') + ' · ' + rn[6] + ' 경매 등록 현황', [['희망가 내림', rn[1] + '대', '', '요청 희망가 이하로 등록', 'nt'], ['남은 조정', rn[4] + '대', '', rn[5] ? '그중 희망가 올림 ' + rn[5] + '대' : '더 내려야 하는 차량', 'nt'], ['출품취소', rn[2] + '대', '', rn[6] + ' 경매', 'nt'], ['반출', rn[3] + '대', '', '', 'nt']].concat(sk5 ? [['요청 제외', sk5 + '대', '', '요청에서 뺀 차량', 'nt']] : []), (ro ? '오더 대수는 ' + ro[2] + ' 경매까지 고정 · ' : '') + rn[7] + ' 등록 기준') + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); }
      if (r1 || r2) { var kc = []; if (r1) { kc.push(['이미 내림', r1[1] + '대', '', '요청 희망가 이하로 등록', 'nt'], ['남은 조정', r1[2] + '대', '', (r1[3] ? '그중 희망가 올림 ' + r1[3] + '대' : '더 내려야 하는 차량'), 'nt']); if (r1[5]) kc.push(['출품취소', r1[5] + '대', '', r1[4] + ' 경매', 'nt']); if (r1[6]) kc.push(['요청 없음', r1[6] + '대', '', '희망가가 기준 낙찰가 +5% 이내', 'nt']); } if (r2) kc.push(['반출(유찰 재고 전체)', r2[3] + '대', '', '유찰 재고 ' + r2[1] + '대 중 · 출품취소는 ' + r2[4] + '대', 'nt']); ST.ctx = { q: String(q0) }; return kp('MATCH-UP 가격 조정 ' + (rc ? rc[1] + '대' : '') + ' · 다음 경매 등록 현황', kc, (r1 ? r1[7] + ' 등록 기준' : r2[2] + ' 기준')) + src('MATCH-UP 프로젝트 가격 조정 필요 재고'); } }
    var qs = String(q0 || '').trim();
    // 2026-12-16 KAA Bot 점검: 코인중 재고 대수(김포점 제외) · 원본 대수
    if (/코인중/.test(qs) && /재고|김포/.test(qs) && (/몇|대수|얼마|빼고|제외|전체/.test(qs) || /^\s*(KAI|카이(?!엔))?\s*(라이브\s*옥션)?\s*코인중\s*재고\s*[?？.]*\s*$/i.test(qs)) && !/유찰/.test(qs)) { var d0 = docOf('KAI 라이브 옥션'), L0 = d0 ? d0.text.split('\n').map(function (l) { return l.trim(); }) : [], lc = L0.filter(function (l) { return /^코인중 재고 \([^()]+ 제외\)[\d,]+대$/.test(l); })[0]; if (lc) { var nc = +lc.replace(/^.*\)/, '').replace(/\D/g, ''), ex = lc.match(/\(([^()]+) 제외\)/)[1], dt = ((d0.text.match(/코인중 어드민 재고 목록\((\d+\/\d+) 기준\)/) || [])[1]) || ''; { var rr = kp('KAI 라이브 옥션 · 코인중 재고', [[ex + ' 제외', n0(nc) + '대']], (dt ? dt + ' 기준 ' : '') + '코인중 재고 목록에서 ' + ex + ' 재고와 다른 재고 탭에 이미 있는 차를 뺀 대수') + src('KAI 라이브 옥션 코인중 재고 탭'); ST.ctx = { q: qs }; return rr; } } }
    var c0 = ST.ctx, r = answerX(q0); if (typeof r === 'string' && /유찰 재고|가격 조정|희망가/.test(r)) r = r.replace(/낙찰가 중앙값/g, '기준 낙찰가').replace(/중앙값 대비/g, '기준 낙찰가 대비');   // 2026-12-22 판정 기준 변경(비슷한 차 1대)
    // 2026-12-16 KAA Bot 점검: 경매가 끝난 날(일보가 경매일 판)에 '다음 경매 예상'을 물으면 끝난 회차 결과임을 먼저 알림
    try { if (/다음\s*(경매|회차)|다음\s*주/.test(qs) && /예상|예측|전망|출품|몇\s*대/.test(qs) && !/가격\s*조정|오더|공매|희망가|재고/.test(qs)) { var DL = linesOf('일간보고'), hd = DL.filter(function (l) { return /경매일 \d+\/\d+/.test(l); })[0] || '';
      if (DL.some(function (l) { return /확정\(경매일\)|낙찰대수 \(경매일\)/.test(l); }) && hd) { var m = hd.match(/경매일 (\d+)\/(\d+)/), dt = new Date(Date.UTC(2026, +m[1] - 1, +m[2] + 7));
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
      if (/유찰\s*보관|보관\s*(?:중인\s*)?재고/.test(q)) { var kk = KB.tables['KAI 유찰 보관 재고'], k0 = kk && kk.rows[0]; if (k0) return kp('KAI 라이브 옥션 · 유찰 보관 재고', [['유찰 보관 재고', n0(k0[0]) + '대'], ['라이브 옥션 유찰', n0(k0[1]) + '대'], ['그 뒤 국내 경매 낙찰', n0(k0[2]) + '대', '', k0[3] ? (+k0[3].slice(5, 7)) + '/' + (+k0[3].slice(8, 10)) + ' 경매' : '', 'nt']], '라이브 옥션에 올렸다가 유찰된 차 중 국내 경매에서 낙찰되지 않은 차') + src('KAI 라이브 옥션 재고 선별 · 유찰 보관 재고'); if (d.text.indexOf('유찰 보관 재고가 없습니다') >= 0) return kp('KAI 라이브 옥션 · 유찰 보관 재고', [['유찰 보관 재고', '0대']], '선택 · 저장한 차를 KAI 라이브 옥션(수출)에 올린 뒤 매주 월요일 결과에서 유찰된 차가 여기에 모입니다') + src('KAI 라이브 옥션 재고 선별'); }
      if (/경매\s*후|남은\s*재고/.test(q)) { var la = L0.filter(function (l) { return /^\d{1,2}\/\d{1,2} 저장 선택 차량[\d,]+대$|^\d{1,2}\/\d{1,2} 경매 낙찰\(후상담 포함\)[\d,]+대$|^라이브 옥션 판매[\d,]+대$|^남은 재고\((?:판매 · )?낙찰 · 반출 제외\)[\d,]+대$|^그중 \d{1,2}\/\d{1,2} 유찰[\d,]+대$/.test(l); });
        if (la.length >= 3) return kp('KAI 라이브 옥션 · 경매 후 선택 차량', la.map(function (l) { var m = l.match(/^(.*?)([\d,]+대)$/); return [m[1], m[2]]; }), '저장한 선택 차량 중 라이브 옥션 판매 · 경매 낙찰 · 반출된 차를 뺀 남은 재고') + src('KAI 라이브 옥션 재고 선별 · 경매 후 선택 차량'); }
      if (/선택\s*(한\s*)?차/.test(q)) { var ls = L0.filter(function (l) { return /^선택 차량\d+$/.test(l); })[0]; if (ls) return kp('KAI 라이브 옥션 · 선택 차량', [['선택 차량', n0(+ls.replace(/\D/g, '')) + '대']], '수출팀이 체크한 차(링크를 연 모든 사람이 함께 봄)') + src('KAI 라이브 옥션 재고 선별'); }
      if (/오토셀카|카모두/.test(q) && /몇|대수|재고|얼마/.test(q)) { var lo = L0.filter(function (l) { return /^코오롱오토셀카 재고 \(사고 이력 제외\)[\d,]+대 \/ [\d,]+대$/.test(l); })[0]; if (lo) { var mo = lo.match(/([\d,]+)대 \/ ([\d,]+)대/); return kp('KAI 라이브 옥션 · 코오롱오토셀카 재고', [['사고 이력 제외', mo[1] + '대'], ['전체 목록', mo[2] + '대']], '카모두 오토허브 매물 · 골격판금 차는 뺌') + src('KAI 라이브 옥션 재고 선별'); } }
      if (/통합\s*선별|순위/.test(q) && /1\s*위|일\s*위|1등|맨\s*위/.test(q)) { var l1 = L0.filter(function (l) { return /^1위\S/.test(l); })[0]; if (l1) return '<p><b>KAI 통합 선별 순위 1위</b></p>' + lst([{ l: l1.replace(/^1위/, '1위 · ').replace(/스타팅 프라이스/, ' · 스타팅 프라이스 '), d: 'KAI 라이브 옥션 재고 선별' }]); }
    }
    var R = []; L0.forEach(function (l) { var m = l.match(/^(.+?)(\d+)조건 일치(\d+)확인 필요(\d+)일부 불일치$/); if (m) R.push([m[1], +m[2], +m[3], +m[4]]); });
    if (!R.length) return null;
    var qn = q.replace(/\s/g, ''), hit = R.filter(function (r) { return qn.indexOf(r[0].replace(/\s/g, '')) >= 0; })[0];
    if (hit) return kp('KAI 라이브 옥션 · ' + hit[0], [['조건 일치', n0(hit[1]) + '대'], ['확인 필요', n0(hit[2]) + '대'], ['일부 불일치', n0(hit[3]) + '대']], '조건 일치 = 업체가 말한 조건을 모두 맞춘 유찰 재고 차') + src('KAI 라이브 옥션 재고 선별 · 수출업체별 맞는 차');
    if (/kai|라이브\s*옥션/i.test(q) && /업체별|수출\s*업체|바이어별/.test(q) && /조건|일치|맞는/.test(q)) return '<p><b>KAI 라이브 옥션 · 수출업체별 맞는 차</b></p>' + table(['수출업체', '조건 일치 (대)', '확인 필요 (대)', '일부 불일치 (대)'], R.slice().sort(function (a, b) { return b[1] - a[1]; }), null) + src('KAI 라이브 옥션 재고 선별');
    return null;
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
      return kp('회원운영팀 이행률 · ' + z[0] + ' 회차', [['기존 회원 활성화', pc(z[2], z[1]), z[2] + ' / ' + z[1] + '개소', '다시 낙찰 ' + n0(z[3]) + '대', 'nt'], ['신규 회원', pc(z[5], z[4]), z[5] + ' / ' + z[4] + '개소', '낙찰 시작 · 이번 회차 ' + n0(z[6]) + '대', 'nt']]) + table(['회차', '기존 이행률 (%)', '다시 낙찰 / 대상 (개소)', '신규 이행률 (%)', '낙찰 시작 / 등록 (개소)'], Z.slice().reverse().map(function (r) { return [r[0], pc(r[2], r[1]).replace('%', ''), r[2] + ' / ' + r[1], pc(r[5], r[4]).replace('%', ''), r[5] + ' / ' + r[4]]; }), null) + src(T.desc); }
    if (/이행\s*(률|율)|이행\s*(했|실적|결과|몇)|오더\s*이행|희망가\s*내림\s*비율/.test(q) && !/출품\s*구조/.test(q) && (T = KB.tables['매칭테이블 이행률'])) {
      var L = T.rows[T.rows.length - 1][0], m = q.match(/(\d{1,2})\s*[\/월]\s*(\d{1,2})/), d = m ? (+m[1]) + '/' + (+m[2]) : L, RS9 = T.rows.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }), od9 = m && new RegExp('^\\s*일?\\s*(?:경매\\s*)?오더').test(q.slice(m.index + m[0].length)); if (!m && RS9.length > 1 && /(?:지난|직전)\s*오더/.test(q)) d = L; if (od9) { var i9 = RS9.indexOf(d); if (i9 >= 0 && i9 < RS9.length - 1) d = RS9[i9 + 1]; else if (i9 === RS9.length - 1) return '<p><b>' + esc(d) + ' 오더는 진행 중입니다.</b></p><p>이행률은 다음 경매가 끝난 뒤 집계합니다. 직전 오더 결과는 "지난 오더 이행률"로 물어보세요.</p>' + src(T.desc); } var po9 = RS9[RS9.indexOf(d) - 1]; R = T.rows.filter(function (r) { return r[0] === d; }); if (!R.length) return '<p><b>' + esc(d) + ' 회차 이행률은 게시 자료에 없습니다.</b></p><p>최근 8개 회차(' + esc(T.rows[0][0]) + '~' + esc(L) + ')만 있습니다.</p>' + src(T.desc);
      if (/회차별|추이|최근\s*\d+/.test(q)) return '<p><b>MATCH-UP 회차별 이행률(전체)</b></p>' + table(['회차', '차종 이행률 (%)', '출품 차종 (종)', '희망가 내림 비율 (%)', '희망가 내림 / 대상 (대)'], T.rows.filter(function (r) { return r[1] === '전체'; }).reverse().map(function (r) { return [r[0], p1(r[2] / r[3] * 100).replace('%', ''), r[2] + ' / ' + r[3], r[5] ? p1(r[4] / r[5] * 100).replace('%', '') : '-', r[4] + ' / ' + r[5]]; }), null) + src(T.desc);
      var tm = teamsHit(norm(q)), nm = tm.length === 1 ? tm[0][0] : '', one = nm && R.filter(function (r) { return r[1].indexOf(nm) >= 0 || nm.indexOf(r[1]) >= 0 || (/시너지|인증/.test(nm) && /시너지/.test(r[1])); })[0], g = one || R[0];
      return kp('MATCH-UP ' + (po9 ? po9 + ' 오더 이행률(' + d + ' 결과)' : d + ' 회차 이행률') + (one ? ' · ' + one[1] : ' · 전체'), [['공급 부족 차종 이행률', pc(g[2], g[3]), g[2] + ' / ' + g[3] + '종', '초회로 출품한 차종', 'nt'], ['희망가 내림 비율', pc(g[4], g[5]), g[4] + ' / ' + g[5] + '대', '희망가를 내려 다시 출품한 차', 'nt']]) + (one ? '' : table(['팀', '차종 이행률 (%)', '출품 차종 (종)', '희망가 내림 비율 (%)', '희망가 내림 / 대상 (대)'], R.slice(1).map(function (r) { return [r[1], p1(r[2] / r[3] * 100).replace('%', ''), r[2] + ' / ' + r[3], r[5] ? p1(r[4] / r[5] * 100).replace('%', '') : '-', r[4] + ' / ' + r[5]]; }), null)) + src(T.desc);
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
    if (/공매\s*(?:회원\s*)?매칭/.test(q0)) { try { var pd = docOf('매칭테이블 공매 회원 매칭'); if (pd) { var pl = pd.text.split('\n').filter(function (l) { return /유찰|리스트|겹침|전체/.test(l) && l.length < 120; }).slice(0, 8); return kp('매칭테이블 공매 회원 매칭', []) .replace(/^/, '') + '<ul class="cbl">' + pl.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' + src('매칭테이블 공매 회원 매칭 화면'); } } catch (e) {} }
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
    if (/(다음|이번)\s*(경매|회차|주)|예상|예측/.test(q0) && /팀별|각\s*팀|팀마다|(많은|큰|높은|제일|어느|무슨)\s*팀|팀\s*(순위|별)/.test(q0) && /다음|예상|예측/.test(q0) && !/매출|이익|수수료|달성|미달|원인|이유|왜|오차|실제|유찰|재고|공매|지난|직전|최근|\d{1,2}\s*월|수출|1\s*대당/.test(q0)) { try { var nt0 = ansNextTeams(q0); if (nt0) return nt0; } catch (e) {} }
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
          if (dg) { gg = teamGP('r', LYg, LYg + '-' + P2(dg[1]) + '-' + P2(dg[2])); tl = (+dg[1]) + '/' + (+dg[2]) + ' 회차'; }
          else if (mg) { gg = teamGP('m', LYg, +mg[1]); tl = (+mg[1]) + '월'; }
          var ms2 = (qg.match(/(1[0-2]|[1-9])\s*월/g) || []).map(function (x) { return +x.replace(/\D/g, ''); });
          if (!dg && ms2.length > 1) {   // 두 달 이상: 달마다 한 줄
            var rws = []; ms2.forEach(function (m2) { var g2 = teamGP('m', LYg, m2), v2 = g2 && g2.m && g2.m[tg[0][0]]; if (v2) rws.push([m2 + '월', (+v2[0]).toFixed(2), (+v2[1]).toFixed(2), v2[2] + '%']); });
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
      var rn = g(/(안성 \d{4}[\/.]\d{1,2}[\/.]\d{1,2} \d+회차 공매)/), n = g(/(?:(?:이번 )?공매 출품|이번 공매 진행 차량)\s*([\d,]+)\s*대/), nr = tx.match(/등록 ([\d,]+)대 중 반출 ([\d,]+)대 제외/), n1 = g(/선루프 연결\s*([\d,]+)\s*대/), n2 = g(/(?:연식|유종)만 연결\s*([\d,]+)\s*대/), n0 = g(/연결 없음\s*([\d,]+)\s*대/), mm = g(/(?:매칭 회원사|연락할 회원사\s*(?:\(유찰 차량\))?)\s*([\d,]+)\s*개소/), fin = tx.match(/공매는 (\d+\/\d+)에 끝났고 결과는 ([^.]{3,60}?)입니다/) || tx.match(/회차는 (\d+\/\d+) 종료, ([^·]{2,20} · [^·]{2,20} · [^·]{2,30}?) ·/);
      return '<p><b>' + esc(rn) + ' · 공매 차량 ' + n + '대 · 연락할 회원사 ' + mm + '개소</b></p>' + (fin ? '<p>' + esc(fin[1]) + '에 끝난 공매입니다(' + esc(fin[2]) + '). 다음 공매 회차 출품 자료가 들어오면 그 회차로 바뀝니다.</p>' : '') + lst((nr ? ['등록 ' + nr[1] + '대 중 반출 ' + nr[2] + '대 제외'] : []).concat(['같은 트림 · 연식 · 유종 · 선루프로 연결된 차 ' + n1 + '대', '차종 · 연식 · 유종만 맞는 차 ' + n2 + '대', '비슷한 경매 낙찰 차가 없는 차 ' + n0 + '대', '차마다 가장 비슷한 경매 낙찰 차 1대의 낙찰 회원사가 연락 대상(개인 낙찰자 제외)', '차량별 · 회원사별로 보고, 줄마다 회원운영팀에 요청을 보냄']).map(function (l) { return { l: l, d: pd.name }; })); } }
    if (/공매/.test(q)) { if (!/경매\s*(전환|진행|출품|낙찰)|경로|서비스|법인/.test(q)) { da = ansPub(o); if (da) return da; } da = docAnswer(q, o); if (da) return da; }
    var isStock = /유찰\s*재고|판정|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가|표본\s*부족|관찰\s*(?:판정|차|대상)/.test(q) || (/재고/.test(q) && !/재고\s*(자산|평가|기간|원가|금액|추이)|평가액|kai|라이브|매입/i.test(q));
    if (isStock && !/kai|라이브|매칭/i.test(q)) return ansStock(o);
    if (/두바이유|유가|환율|달러|루블|엔화|운임|scfi|국고채|금리|국제\s*동향|수출\s*금액/i.test(q)) { da = ansIntl(q); if (da) return da; }
    if (/4\s*주/.test(q) && /타\s*경매장|다른\s*경매장|경매장|글로비스|오토벨|케이카|k\s*car|롯데|오토핸즈|sk\s*렌터카|카옥션|오토플러스|대구경매장/i.test(q)) { da = ans4w(q); if (da) return da; }
    if (/타\s*경매장|다른\s*경매장|경매장별|협회|점유율|글로비스|오토벨|케이카|k\s*car|롯데\s*오토|롯데옥션|오토핸즈|sk\s*렌터카\s*오토|카옥션|오토플러스|대구경매장/i.test(q) && !/월간|연간|년/.test(q)) { da = ansMarket(q); if (da) return da; }
    if (/목표/.test(q) && !/매출\s*이익|영업\s*이익|매출액|수수료|달성률\s*(어때|얼마)?$/.test(q) && (teamHit(q) || /연간|올해|년|대수|전사|몇\s*대/.test(q)) && !/주\s*목표|이번\s*주|주보|누적/.test(q)) { da = ansTarget(teamHit(q), o); if (da) return da; }
    var sp0 = hh.some(function (h) { return /월간|환경|국내|KAI|출품 구조|예측|매칭|회원사/.test(h); });
    if (/(초회|재출품|차수)/.test(q) && !/공매/.test(q) && !sp0) { da = blockOf(/^팀별 재출품 차수 비중/, 11, '팀별 재출품 차수 비중(이번 회차 출품 기준)'); if (da) return da; }
    if ((/예상|확정\s*(출품|대수)|출품\s*확정|다음\s*(경매|회차)|화요일|주\s*목표/.test(q) || o.latest === 'up') && !/오차|정확|재고|공매|주보|주간/.test(q) && !sp0) { da = blockOf(/^\d+월 \d주차 · 경매일/, 7); if (da) return da; }
    if ((/누적|목표|달성/.test(q) || (/매출\s*이익/.test(q) && o.month)) && !/주보|주간|주차|월보|월간|마감|팀|영업\s*이익|매출액/.test(q) && !teamHit(q) && !sp0 && !(o.month && o.month !== +lastDate().slice(5, 7)) && !(o.year && o.year !== +lastDate().slice(0, 4))) { da = blockOf(/^\d+월 누적 \(/, 8); if (da) return da; }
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
    if (o.year) return ansYear(o.year);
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
        '<div class="cbw" role="log" aria-live="polite">' + (ST.msgs.length ? ST.msgs.map(msgHtml).join('') : '<div class="cba"><span class="chd"></span><div><p class="cbi">' + introTxt() + '</p></div></div>') +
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
    while (i >= 0 && !(ST.msgs[i].who === 'u' && ST.msgs[i].t === q)) i--;
    for (i = i - 1; i > 0 && n < 3; i -= 2) {
      var a = ST.msgs[i], u = ST.msgs[i - 1]; if (!a || !u || a.who !== 'a' || u.who !== 'u' || !(a.cas || (a.aif && !a.aio))) break;
      var t = String(a.aif || (a.h || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); h.unshift('나: ' + u.t.slice(0, 80) + '\n카봇: ' + (t.length > 190 ? t.slice(0, 190) + '…' : t)); n++;
    }
    var head = CHAT + ' 날짜는 필요할 때만 참고한다. 오늘은 ' + d.y + '년 ' + d.mo + '월 ' + d.dd + '일(' + W[d.wd] + ').', tail = '\n[지금 말] ' + q.slice(0, 260);
    while (h.length && (head + h.join('\n') + tail).length > 1070) h.shift();
    return head + (h.length ? '\n[앞 대화]\n' + h.join('\n') : '') + tail;
  }
  function ask(q, sec) {
    q = String(q || '').trim(); if (!q || ST.busy) return; var cont = chatCont(q);
    try { if (window.__kaaBotQ) window.__kaaBotQ(q); } catch (e) {}   // 2026-12-14: 봇 질문 수 + 질문 글(암호문만, 실사용 질문 축적용)
    ST.open = true; aiLoad(true); ST.draft = ''; ST.msgs.push({ who: 'u', t: q }); ST.busy = true; renderAll(true);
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

  /* 점 지구 */
  function globe(c) {
    if (c.__on) return; c.__on = 1;
    var x = c.getContext('2d'), W = c.width, R = W * (+c.getAttribute('data-r') || 0.36), KZ = +c.getAttribute('data-k') || 1, P = [], t = (window.__kaaGlobeT || 0), red = matchMedia('(prefers-reduced-motion: reduce)').matches, N = W > 200 ? 2200 : 700;
    for (var i = 0; i < N; i++) { var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, lat = Math.asin(y), lon = a % (Math.PI * 2); P.push([Math.cos(a) * r, y, Math.sin(a) * r, (Math.sin(lon * 2.3 + .4) * Math.cos(lat * 2.6) + .45 * Math.sin(lon * 5 + lat * 3)) > .35]); }
    (function draw() {
      if (!document.body.contains(c)) return;
      x.clearRect(0, 0, W, W);
      var g = x.createRadialGradient(W / 2, W / 2, R * .2, W / 2, W / 2, R * 1.4); g.addColorStop(0, 'rgba(78,161,255,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W);
      var s = Math.sin(t), k = Math.cos(t), f = W / 440;
      for (var i = 0; i < P.length; i++) { var p = P[i], X = p[0] * k - p[2] * s, Z = p[0] * s + p[2] * k; if (Z < -.15) continue; var d = (Z + 1) / 2; x.fillStyle = p[3] ? 'rgba(150,205,255,' + (.45 + .55 * d) + ')' : 'rgba(90,150,230,' + (.1 + .22 * d) + ')'; var sz = (p[3] ? 3.2 : 1.8) * (.55 + .7 * d) * Math.max(f, .55) * KZ; x.fillRect(W / 2 + X * R - sz / 2, W / 2 - p[1] * R - sz / 2, sz, sz); }
      if (!red) { t += .006; window.__kaaGlobeT = t; requestAnimationFrame(draw); }
    })();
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
    var hit = SUG.filter(function (q) { var z = q.replace(/\s/g, ''); return q !== v && tk.every(function (t) { return z.indexOf(t) >= 0; }); }).slice(0, 3);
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
  window.__kaaBotReset = function () { ST.ctx = null; };
  window.__kaaBotCtx = llmCtx;   // 점검용: 문장 AI에 넘기는 조회 결과 글
  window.__kaaBotAnswer = function (q) { return load().then(function () { return answer(q); }); }; // 점검용(답이 Promise일 수 있음)
  window.__kaaBotAsk = function (q) { return load().then(function () { var w = null; try { w = wxAsk(wxFollow(q)); } catch (e) {} if (!w) ST.wx = null; return w ? w.catch(function () { return answer(q); }) : answer(q); }); }; // 점검용: 날씨 이어 묻기까지 실제 질문과 같은 길
})();
