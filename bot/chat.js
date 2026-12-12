/* 포털 홈 정보 열람 봇 카드: 카드 안 대화(2026-12-12)
   서버 없이 브라우저에서 bot/kb.json(게시된 범위의 숫자 · 화면 글자)으로 바로 답한다.
   만들기: KAA_ClaudeCode/포털_대화창/열람봇 build_data.py → build_kb.py
   홈이 다시 그려져도 대화가 이어지도록 상태(ST)를 따로 두고 카드가 생길 때마다 다시 붙인다. */
(function () {
  'use strict';
  var U = 'https://claude.ai/artifact/33g2hWRanCpw6jcuxwrdar';
  var QS = ['12/9 회차 출품 · 낙찰 알려줘', '12/9 회차 팀별 실적 정리해줘', '수출 국가별 낙찰 많은 순서 알려줘', '유찰 재고 판정별 대수 알려줘'];
  var ST = window.__kaaChat || (window.__kaaChat = { open: false, msgs: [], draft: '', busy: false });
  var KB = null, KBP = null;
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '') || 'bot/';
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n0(v) { return Number(v).toLocaleString('ko-KR'); }
  function p1(v) { return (Math.round(v * 10) / 10).toFixed(1) + '%'; }
  function md(d) { var x = new Date(d + 'T00:00:00'); return (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)) + '(' + WD[x.getDay()] + ')'; }
  function load() {
    if (KB) return Promise.resolve(KB);
    if (!KBP) KBP = fetch(BASE + 'kb.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { KB = j; return j; });
    return KBP;
  }

  /* 글꼴: 어느 화면에 붙어도 Pretendard Variable로(2026-12-12 사용자 지시 "폰트 고급지게") */
  (function () {
    var F = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
    if (!document.querySelector('link[href*="pretendardvariable"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = F; document.head.appendChild(l); }
    if (document.getElementById('kaabotfont')) return;
    var st = document.createElement('style'); st.id = 'kaabotfont';
    st.textContent = 'section.chb,section.chb *,.kbp,.kbp *,.kbl,.kbl *{font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif!important;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-feature-settings:"ss06","tnum"}' +
      'section.chb .chh b,section.chb .cbh b,section.chb .chc h4{font-weight:700;letter-spacing:-.025em}' +
      'section.chb .cba>div,section.chb .cbu>div{font-weight:450;letter-spacing:-.012em;line-height:1.65}' +
      'section.chb .cba b{font-weight:700}section.chb .chh small,section.chb .cbx a,section.chb .cbs,section.chb .cbl li span{letter-spacing:-.005em;font-weight:500}' +
      'section.chb .cbt th{font-weight:600;letter-spacing:-.01em}section.chb .chq button,section.chb .cbx button{font-weight:550;letter-spacing:-.01em}' +
      'section.chb .chgo,section.chb .cbf button{font-weight:700;letter-spacing:-.015em}section.chb .cbf input{font-weight:450;letter-spacing:-.01em}';
    document.head.appendChild(st);
  })();

  /* ---------- 질문 해석 ---------- */
  function rounds() { return KB.tables['회차별 출품 · 낙찰'].rows; } // [경매일,연도,월,출품,낙찰,률]
  function teams() { return KB.tables['회차별 출품 분류별 실적'].rows; } // [경매일,월,분류,출품,낙찰,률]
  function lastDate() { var r = rounds(); return r[r.length - 1][0]; }

  function parse(q) {
    var Q = q.replace(/\s+/g, ' ').trim(), o = { q: Q }, m;
    var L = lastDate(), LY = +L.slice(0, 4), LM = +L.slice(5, 7);
    if ((m = Q.match(/(20\d\d)\s*년/))) o.year = +m[1];
    else if (/올해|금년/.test(Q)) o.year = LY;
    else if (/작년|전년도|지난해/.test(Q)) o.year = LY - 1;
    else if (/재작년/.test(Q)) o.year = LY - 2;
    if ((m = Q.match(/(\d{1,2})\s*[\/.]\s*(\d{1,2})(?!\d)/)) || (m = Q.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/))) {
      o.md = [+m[1], +m[2]];
    } else if ((m = Q.match(/(\d{1,2})\s*월/))) o.month = +m[1];
    else if (/지난\s*달|전월|저번\s*달/.test(Q)) { o.month = LM === 1 ? 12 : LM - 1; if (LM === 1 && !o.year) o.year = LY - 1; }
    else if (/이번\s*달|당월|이달/.test(Q)) o.month = LM;
    if (!o.md && /(최근|지난|이번|직전|마지막)\s*(회차|경매)/.test(Q)) o.latest = /직전/.test(Q) ? 2 : 1;
    if (/이번\s*주|금주/.test(Q) && !o.md) o.latest = 1;
    if (/지난\s*주|전주/.test(Q) && !o.md) o.latest = 2;
    o.team = /팀|분류|조직|구분별|출품처별|부서/.test(Q);
    o.country = /국가|나라|수출|권역/.test(Q);
    o.stock = /재고|유찰|판정|가격\s*조정|회원\s*부족|차량 상태|판단 불가/.test(Q);
    o.rank = /많은|상위|순위|순서|top|큰|높은/i.test(Q);
    if ((m = Q.match(/(\d+)\s*(개국|개|곳|위|대 ?만)/))) o.topN = Math.min(+m[1], 30);
    o.year2 = Q.match(/20\d\d/g);
    return o;
  }

  function findRound(o) {
    var R = rounds();
    if (o.md) {
      var cand = R.filter(function (r) { return +r[0].slice(5, 7) === o.md[0] && +r[0].slice(8, 10) === o.md[1] && (!o.year || r[1] === o.year); });
      return cand.length ? cand[cand.length - 1] : null;
    }
    if (o.latest) return R[R.length - o.latest];
    return null;
  }

  /* ---------- 답 만들기 ---------- */
  function table(cols, rows, num, opt) {
    opt = opt || [];
    var h = '<div class="cbt"><table><thead><tr>' + cols.map(function (c, i) { return '<th' + (opt.indexOf(i) >= 0 ? ' class="op"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr>' + r.map(function (v, i) { var isN = typeof v === 'number'; return '<td class="' + (isN ? 'n' : '') + (opt.indexOf(i) >= 0 ? ' op' : '') + '">' + esc(isN ? (num && num[i] === 'p' ? p1(v) : n0(v)) : v) + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  function src(s) { return '<div class="cbs">출처 · ' + esc(s) + '</div>'; }
  function diffTxt(a, b, unit) { var d = a - b; return (d >= 0 ? '+' : '▼') + n0(Math.abs(d)) + unit; }

  function ansRound(r, o) {
    var R = rounds(), i = R.indexOf(r), pv = i > 0 ? R[i - 1] : null;
    var h = '<p><b>' + r[1] + '년 ' + md(r[0]) + ' 회차</b> 출품 ' + n0(r[3]) + '대 · 낙찰 ' + n0(r[4]) + '대 · 낙찰률 ' + p1(r[5]) + '</p>';
    if (pv) h += '<p class="cbm">직전 회차 ' + md(pv[0]) + ' 출품 ' + n0(pv[3]) + '대 · 낙찰 ' + n0(pv[4]) + '대 · 낙찰률 ' + p1(pv[5]) + ' 대비 출품 ' + diffTxt(r[3], pv[3], '대') + ' · 낙찰 ' + diffTxt(r[4], pv[4], '대') + '</p>';
    if (o.team) {
      var t = teams().filter(function (x) { return x[0] === r[0]; }).sort(function (a, b) { return b[3] - a[3]; });
      if (t.length) {
        var sn = t.reduce(function (s, x) { return s + x[3]; }, 0), sw = t.reduce(function (s, x) { return s + x[4]; }, 0);
        h += table(['출품 분류', '출품(대)', '낙찰(대)', '낙찰률(%)'], t.map(function (x) { return [x[2], x[3], x[4], x[5]]; }).concat([['합계', sn, sw, sn ? sw / sn * 100 : 0]]), [0, 0, 0, 'p']);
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
    var s = sum(rs), h = '<p><b>' + y + '년 ' + mo + '월(' + s.c + '개 회차)</b> 출품 ' + n0(s.n) + '대 · 낙찰 ' + n0(s.w) + '대 · 낙찰률 ' + p1(s.p) + '</p><p class="cbm">회차당 출품 ' + n0(Math.round(s.n / s.c)) + '대 · 회차당 낙찰 ' + n0(Math.round(s.w / s.c)) + '대</p>';
    var py = R.filter(function (r) { return r[1] === y - 1 && r[2] === mo; });
    if (py.length) { var t = sum(py); h += '<p class="cbm">전년 ' + mo + '월(' + t.c + '개 회차) 회차당 출품 ' + n0(Math.round(t.n / t.c)) + '대 · 회차당 낙찰 ' + n0(Math.round(t.w / t.c)) + '대 · 낙찰률 ' + p1(t.p) + '</p>'; }
    if (o.team) {
      var ag = {}; teams().forEach(function (x) { if (+x[0].slice(0, 4) === y && x[1] === mo) { var a = ag[x[2]] || (ag[x[2]] = [0, 0]); a[0] += x[3]; a[1] += x[4]; } });
      var ks = Object.keys(ag).sort(function (a, b) { return ag[b][0] - ag[a][0]; });
      if (ks.length) {
        h += table(['출품 분류', '출품(대)', '낙찰(대)', '낙찰률(%)'], ks.map(function (k) { return [k, ag[k][0], ag[k][1], ag[k][0] ? ag[k][1] / ag[k][0] * 100 : 0]; }), [0, 0, 0, 'p']);
        return h + src('일보 누적 실적(경매 다음 날 집계 기준)');
      }
    }
    h += table(['경매일', '출품(대)', '낙찰(대)', '낙찰률(%)'], rs.map(function (r) { return [md(r[0]), r[3], r[4], r[5]]; }), [0, 0, 0, 'p']);
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  function ansYear(y) {
    var R = rounds(), rs = R.filter(function (r) { return r[1] === y; });
    if (!rs.length) return '<p>' + y + '년 자료가 없습니다. 자료 범위는 2024 ~ ' + lastDate().slice(0, 4) + '년입니다.</p>';
    var s = sum(rs), last = rs[rs.length - 1][0], mmdd = last.slice(5);
    var h = '<p><b>' + y + '년(' + s.c + '개 회차, ~' + md(last) + ')</b> 출품 ' + n0(s.n) + '대 · 낙찰 ' + n0(s.w) + '대 · 낙찰률 ' + p1(s.p) + '</p>';
    var py = R.filter(function (r) { return r[1] === y - 1 && r[0].slice(5) <= mmdd; });
    if (py.length) { var t = sum(py); h += '<p class="cbm">전년 같은 기간(' + t.c + '개 회차) 출품 ' + n0(t.n) + '대 · 낙찰 ' + n0(t.w) + '대 · 낙찰률 ' + p1(t.p) + ' 대비 출품 ' + diffTxt(s.n, t.n, '대') + ' · 낙찰 ' + diffTxt(s.w, t.w, '대') + '</p>'; }
    var by = {}; rs.forEach(function (r) { var a = by[r[2]] || (by[r[2]] = []); a.push(r); });
    h += table(['월', '회차(회)', '출품(대)', '낙찰(대)', '낙찰률(%)'], Object.keys(by).map(function (k) { var u = sum(by[k]); return [k + '월', u.c, u.n, u.w, u.p]; }), [0, 0, 0, 0, 'p'], [1]);
    return h + src('출품 및 낙찰 추이(낙찰취소 반영 공식 값)');
  }

  function ansCountry(o) {
    var T = KB.tables['수출 국가별 회원사 · 낙찰'], rows = T.rows;
    var hit = rows.filter(function (r) { var nm = r[0].replace(/\(.*\)/, ''); return nm.length >= 2 && o.q.indexOf(nm) >= 0; });
    var reg = rows.map(function (r) { return r[1]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i && o.q.indexOf(v.split('/')[0]) >= 0; });
    if (hit.length) {
      return table(['국가', '권역', '수출 회원사(개소)', '낙찰 회원사(개소)', '누적 낙찰(대)', '최근 회차 낙찰(대)'], hit.map(function (r) { return [r[0], r[1], r[2], r[3], r[4], r[7]]; }), null, [1]) + src(T.desc);
    }
    var rs = reg.length ? rows.filter(function (r) { return reg.indexOf(r[1]) >= 0; }) : rows.slice();
    rs.sort(function (a, b) { return b[4] - a[4]; });
    var N = o.topN || 10, tot = rows.reduce(function (s, r) { return s + r[4]; }, 0);
    var h = '<p><b>' + (reg.length ? reg.join(' · ') + ' ' : '') + '누적 낙찰 많은 국가 ' + Math.min(N, rs.length) + '개국</b> · 수출 누적 낙찰 ' + n0(tot) + '대 중</p>';
    h += table(['순위(위)', '국가', '누적 낙찰(대)', '비중(%)', '낙찰 회원사(개소)', '최근 회차 낙찰(대)'], rs.slice(0, N).map(function (r, i) { return [i + 1, r[0], r[4], r[4] / tot * 100, r[3], r[7]]; }), [0, 0, 0, 'p', 0, 0], [4, 5]);
    return h + src(T.desc);
  }


  /* 공매(2026-12-12 사용자 지적 "공매 물어봤는데 엉뚱한 소리"): 일보 공매 탭과 같은 원천, 낙찰률 = 낙찰 ÷ (낙찰 + 유찰) */
  function ansPub(o) {
    var T = KB.tables['공매 회차별']; if (!T) return null;
    var R = T.rows, m, sel, ttl, L = lastDate(), LY = +L.slice(0, 4);
    function rt(w, l) { return w + l ? p1(w / (w + l) * 100) : '-'; }
    function sum(rs) { var a = { n: 0, w: 0, l: 0, rp: 0 }; rs.forEach(function (r) { a.n += r[3]; a.w += r[4]; a.l += r[5]; a.rp += r[6] + r[7]; }); return a; }
    if ((m = o.q.match(/(\d{1,3})\s*회차/))) { sel = R.filter(function (r) { return r[0] === +m[1]; }); ttl = m[1] + '회차 공매'; }
    else if (o.month) { sel = R.filter(function (r) { return +r[1].slice(0, 4) === (o.year || LY) && +r[1].slice(5, 7) === o.month; }); ttl = o.month + '월 공매(시작일 기준, 일보와 같음)'; }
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
    h += table(['회차', '종료일', '출품(대)', '낙찰(대)', '유찰(대)', '진행 · 예정(대)', '낙찰률(%)', '응찰 회원(명)', '입찰(건)'],
      sel.map(function (r) { return [r[0] + '회차', md(r[2]), r[3], r[4], r[5], r[6] + r[7], rt(r[4], r[5]), r[8] == null ? '-' : r[8], r[9] == null ? '-' : r[9]]; }), null, [5, 7, 8]);
    return h + src(T.desc + ' · 공매 유찰 뒤 경매 전환은 일간보고 공매 탭');
  }

  function ansStock(o) {
    var J = KB.tables['유찰 재고 판정별'], V = KB.tables['현재 유찰 재고 차량'];
    var toks = o.q.replace(/[^\w가-힣 ]/g, ' ').split(' ').filter(function (t) { return t.length >= 2 && !/재고|유찰|판정|차량|알려|정리|목록|현황|얼마|있는|대수|가격|조정|회원|부족|출품|몇/.test(t); });
    var cars = [];
    if (toks.length) cars = V.rows.filter(function (r) { var s = r[1] + ' ' + r[2] + ' ' + r[11]; return toks.some(function (t) { return s.indexOf(t) >= 0; }); });
    if (cars.length) {
      var h = '<p><b>' + esc(toks.join(' · ')) + ' 유찰 재고 ' + n0(cars.length) + '대</b>(가격 조정 · 회원 부족 판정 차량 기준)</p>';
      h += table(['출품번호', '차종 · 연식', '유찰(회)', '희망가(만원)', '낙찰가 중앙값(만원)', '판정'], cars.slice(0, 12).map(function (r) { return [r[0], r[1], r[5], r[6], r[7], r[13]]; }), null, [0, 2]);
      if (cars.length > 12) h += '<p class="cbm">12대까지 표시. 나머지는 매칭테이블 현재 유찰 재고 화면에서 확인합니다.</p>';
      return h + src(V.desc);
    }
    if (o.team) {
      var ag = {}; V.rows.forEach(function (r) { var a = ag[r[10]] || (ag[r[10]] = { p: 0, m: 0 }); a[r[13] === '가격 조정' ? 'p' : 'm']++; });
      var ks = Object.keys(ag).sort(function (a, b) { return (ag[b].p + ag[b].m) - (ag[a].p + ag[a].m); });
      return '<p><b>출품 팀별 유찰 재고</b>(가격 조정 · 회원 부족 판정 ' + n0(V.rows.length) + '대)</p>' + table(['출품 팀', '가격 조정(대)', '회원 부족(대)', '합계(대)'], ks.map(function (k) { return [k, ag[k].p, ag[k].m, ag[k].p + ag[k].m]; })) + src(V.desc);
    }
    var tot = J.total || J.rows.reduce(function (s, r) { return s + r[1]; }, 0);
    return '<p><b>현재 유찰 재고 ' + n0(tot) + '대</b>(' + esc(J.last) + ' 경매 기준) 판정별 구성</p>' + table(['판정', '차량(대)', '비중(%)'], J.rows.map(function (r) { return [r[0], r[1], r[1] / tot * 100]; }), [0, 0, 'p']) + src(J.desc);
  }

  var STOP = /^(알려줘|알려|정리해줘|정리|보여줘|해줘|줘|좀|어때|얼마|현황|관련|대해|무엇|뭐야|있어|있나요|부탁|해주세요|주세요)$/;
  function strip(t) { return t.replace(/(은|는|이|가|을|를|의|에|에서|으로|로|와|과|도|만|이랑|랑|하고)$/, ''); }
  function tidy(L) { return L.replace(/([가-힣)])(\d)/g, '$1 $2').replace(/(\d(?:%|대|bp|명|건|개소|억원))(?=[가-힣])/g, '$1 ').replace(/\s+/g, ' '); }
  /* 화면 이름 낱말 → 문서 이름 */
  var DOCMAP = [[/월간|월보|마감/, '월간보고'], [/주간|주보|주차/, '주간보고'], [/일간|일보/, '일간보고'], [/환경\s*모니터|수출\s*시장|환율|금리|국제\s*동향|규제/, '수출시장 환경모니터'],
    [/국내\s*경매장|타\s*경매장|협회|경매장\s*시장/, '국내 경매장 시장'], [/kai|라이브|셀카|코인중\s*재고/i, 'KAI 라이브 옥션'], [/출품\s*구조|출품대행|자사|유도|성약/, '출품 구조 분석'],
    [/예측|정기\s*점검|오차/, '예측통계'], [/회원사/, '회원사 분석'], [/매칭|공급\s*부족|오더/, '매칭테이블'], [/추이/, '추이'], [/공매/, '일간보고']];
  function docHint(q) { var h = []; DOCMAP.forEach(function (m) { if (m[0].test(q)) h.push(m[1]); }); return h; }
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
  function ansDocs(q, docs, note) {
    var toks = q.replace(/[^\w가-힣/.%]/g, ' ').split(' ').map(strip).filter(function (t) { return t.length >= 2 && !STOP.test(t) && !/^(일보|주보|월보|일간보고|주간보고|월간보고|보관본|보관|지난|과거)$/.test(t) && !/^\d{1,2}\/\d{1,2}$/.test(t); });
    if (!toks.length) toks = ['결론', '총평'];
    var best = [];
    docs.forEach(function (d) {
      d.text.split('\n').forEach(function (line) {
        var L = line.trim(); if (L.length < 6 || L.length > 400) return;
        var sc = 0; toks.forEach(function (t) { if (L.indexOf(t) >= 0) sc += t.length >= 3 ? 2 : 1; });
        if (sc > 0) { if (/\d/.test(L)) sc += 0.5; best.push({ s: sc, l: L, d: d.name }); }
      });
    });
    best.sort(function (a, b) { return b.s - a.s; });
    var seen = {}, out = [];
    for (var i = 0; i < best.length && out.length < 5; i++) { if (seen[best[i].l]) continue; seen[best[i].l] = 1; if (best[i].s < Math.max(1, best[0].s * 0.6)) break; out.push(best[i]); }
    if (!out.length) return null;
    return '<p>' + esc(note || '게시된 화면에서 찾은 내용입니다.') + '</p>' + lst(out);
  }
  function lst(items) {  // items = [{l, d}] · 출처가 하나면 맨 아래에 한 번만
    var one = items.every(function (x) { return x.d === items[0].d; });
    return '<ul class="cbl">' + items.map(function (x) { return '<li>' + esc(tidy(x.l)) + (one ? '' : '<span>' + esc(x.d) + '</span>') + '</li>'; }).join('') + '</ul>' + (one ? src(items[0].d) : '');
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

  function answer(q) {
    var o = parse(q), r;
    var hh = docHint(q), sp = !/공매/.test(q) && hh.some(function (h) { return /월간|환경|국내|KAI|출품 구조|예측/.test(h); });
    if (/공매/.test(q) && !arcWant(q, o) && !/경매\s*(전환|진행|출품|낙찰)|경로/.test(q)) { var pa0 = ansPub(o); if (pa0) return pa0; }
    if (arcWant(q, o) || sp || (hh.length && !/출품|낙찰|재고|유찰|국가|나라/.test(q))) { var da = docAnswer(q, o); if (da) return da; }
    if (/공매/.test(q) && !/경매\s*(전환|진행|출품|낙찰)|경로/.test(q)) { var pa = ansPub(o); if (pa) return pa; }
    if (/공매/.test(q)) { var pd = docAnswer(q, o); if (pd) return pd; }
    if (o.stock) return ansStock(o);
    if (o.country) return ansCountry(o);
    if ((r = findRound(o))) return ansRound(r, o);
    if (o.md) return '<p>' + o.md[0] + '/' + o.md[1] + '은 경매 회차가 아닙니다. 경매는 매주 수요일이며 가장 최근 회차는 ' + md(lastDate()) + '입니다.</p>';
    if (o.month) return ansMonth(o.year || +lastDate().slice(0, 4), o.month, o);
    if (o.year) return ansYear(o.year);
    if (/출품|낙찰|실적|회차|경매/.test(o.q)) return ansRound(rounds()[rounds().length - 1], o);
    var d = docAnswer(q, o); if (d) return d;
    return '<p>게시된 자료에서 맞는 답을 찾지 못했습니다. 회차(예 12/9) · 월 · 연도 · 팀 · 수출 국가 · 유찰 재고 낱말을 넣어 다시 물어 주세요.</p>';
  }

  /* ---------- 화면 ---------- */
  function msgHtml(m) {
    if (m.who === 'u') return '<div class="cbu"><div>' + esc(m.t) + '</div></div>';
    return '<div class="cba"><span class="chd"></span><div>' + m.h + '</div></div>';
  }
  function render(sec) {
    var head = '<div class="chh"><b><span class="chd"></span>KAA Bot</b><small>게시된 ERP 전 화면과 지난 보관본으로 바로 답합니다</small></div>';
    var chips = '<div class="chq">' + QS.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>';
    if (!ST.open) {
      sec.innerHTML = head + '<div class="chc"><canvas class="chglobe" width="440" height="440" aria-hidden="true"></canvas>' +
        '<h4><span class="chd"></span>KAA Bot과 대화 시작하기</h4><p>출품 · 낙찰 · 팀 실적 · 수출 국가 · 유찰 재고를 물어보세요</p>' +
        '<button type="button" class="chgo" data-act="open">대화 시작</button>' + chips + '</div>';
    } else {
      sec.innerHTML = head + '<div class="chc on"><div class="cbh"><canvas class="chglobe sm" width="120" height="120" data-r="0.44" data-k="2" aria-hidden="true"></canvas><b>KAA Bot</b>' +
        '<span class="cbx"><button type="button" data-act="reset">처음으로</button></span></div>' +
        '<div class="cbw" role="log" aria-live="polite">' + (ST.msgs.length ? ST.msgs.map(msgHtml).join('') : '<div class="cba"><span class="chd"></span><div><p>회차 · 월 · 연도 · 팀 · 수출 국가 · 유찰 재고, 월간보고 · 환경모니터 · 국내 경매장 시장 · KAI · 출품 구조 분석, 지난 보관본(예 12/3 일보 총평)까지 물어보세요.</p></div></div>') +
        (ST.busy ? '<div class="cba"><span class="chd"></span><div class="cbd"><i></i><i></i><i></i></div></div>' : '') + '</div>' +
        '<form class="cbf"><input type="text" maxlength="120" placeholder="예 11월 팀별 출품 · 낙찰 알려줘" aria-label="질문 입력" value="' + esc(ST.draft) + '"><button type="submit">보내기</button></form>' + chips + '</div>';
      var w = sec.querySelector('.cbw'); if (w) { var la = w.querySelectorAll('.cba'), lu = w.querySelectorAll('.cbu'), last = la[la.length - 1], q = lu[lu.length - 1]; var tgt = (!ST.busy && q && last && last.offsetTop > q.offsetTop) ? q : null; w.scrollTop = tgt ? Math.max(0, tgt.offsetTop - w.offsetTop - 8) : w.scrollHeight; }
    }
    sec.querySelectorAll('canvas.chglobe').forEach(globe);
  }
  function ask(q, sec) {
    q = String(q || '').trim(); if (!q || ST.busy) return;
    ST.open = true; ST.draft = ''; ST.msgs.push({ who: 'u', t: q }); ST.busy = true; renderAll(true);
    load().then(function () {
      var ER = '<p>답을 만드는 중 오류가 났습니다. 다른 표현으로 다시 물어 주세요.</p>';
      Promise.resolve().then(function () { return answer(q); }).catch(function () { return ER; }).then(function (h) {
        setTimeout(function () { ST.busy = false; ST.msgs.push({ who: 'a', h: h || ER }); if (ST.msgs.length > 40) ST.msgs.splice(0, ST.msgs.length - 40); renderAll(true); }, 350);
      });
    }, function () { ST.busy = false; ST.msgs.push({ who: 'a', h: '<p>자료를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>' }); renderAll(true); });
  }
  function renderAll(focus) {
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
    if (b && b.dataset.act === 'open') { ST.open = true; renderAll(true); load().catch(function () {}); return; }
    if (b && b.dataset.act === 'reset') { ST.open = false; ST.msgs = []; ST.draft = ''; renderAll(); return; }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.classList || !f.classList.contains('cbf')) return;
    e.preventDefault(); var i = f.querySelector('input'); ask(i.value, f.closest('section.chb'));
  });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.cbf')) ST.draft = e.target.value; });
  function mount() { document.querySelectorAll('section.chb:not([data-on])').forEach(function (s) { s.setAttribute('data-on', '1'); render(s); }); }
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.__kaaBotAnswer = function (q) { return load().then(function () { return answer(q); }); }; // 점검용(답이 Promise일 수 있음)
})();
