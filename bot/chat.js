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
    Q = Q.replace(/(20\d\d)\s*[-.\/]\s*(\d{1,2})\s*[-.\/]\s*(\d{1,2})/g, function (x, y, mo, d) { return y + '년 ' + (+mo) + '/' + (+d); }).replace(/(20\d\d)\s*[-.]\s*(\d{1,2})(?![\d\/])/g, function (x, y, mo) { return y + '년 ' + (+mo) + '월'; });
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
    // 2026-12-12 사용자 지시: 이번 · 최근 경매 = 가장 최근에 끝난 회차, 지난 · 직전 경매 = 그 전 회차
    if (!o.md && /(최근|지난|이번|직전|마지막|전)\s*(회차|경매)/.test(Q)) o.latest = /직전|지난|전\s*(회차|경매)/.test(Q) && !/최근|이번|마지막/.test(Q) ? 2 : 1;
    if (/이번\s*주|금주/.test(Q) && !o.md) o.latest = thisWeekDone() ? 1 : 'up';   // 이번 주 경매 전(월 · 화)이면 다음 경매 예상
    if (/지난\s*주|전주|저번\s*주/.test(Q) && !o.md) o.latest = thisWeekDone() ? 2 : 1;
    o.team = /팀|분류|조직|구분별|출품처별|부서/.test(Q);
    o.country = /국가|나라|수출|권역/.test(Q);
    o.stock = /재고|유찰|판정|가격\s*조정|회원\s*부족|차량 상태|판단 불가/.test(Q);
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
      return cand.length ? cand[cand.length - 1] : null;
    }
    if (o.latest === 'up') return null;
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
    ['코오롱인증중고차(시너지)', /시너지|코오롱\s*인증|인증\s*중고차/, ['시너지']], ['플랫폼매입', /플랫폼/, ['매입']], ['기타', /^$/, ['일반']]];
  function teamOf(k) { for (var i = 0; i < TEAMS.length; i++) if (TEAMS[i][2].indexOf(k) >= 0) return TEAMS[i][0]; return k; }
  function teamAgg(rs) {
    var ag = {}; rs.forEach(function (x) { var t = teamOf(x[2]), a = ag[t] || (ag[t] = [0, 0]); a[0] += x[3]; a[1] += x[4]; });
    var out = TEAMS.map(function (t) { return t[0]; }).filter(function (k) { return ag[k]; }).map(function (k) { return [k, ag[k][0], ag[k][1], ag[k][0] ? ag[k][1] / ag[k][0] * 100 : 0]; });
    var sn = out.reduce(function (s, r) { return s + r[1]; }, 0), sw = out.reduce(function (s, r) { return s + r[2]; }, 0);
    return table(['팀', '출품(대)', '낙찰(대)', '낙찰률(%)'], out.concat([['합계', sn, sw, sn ? sw / sn * 100 : 0]]), [0, 0, 0, 'p']);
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
    var h = kp(r[1] + '년 ' + md(r[0]) + ' 회차', [['출품', n0(r[3]) + '대', pv ? diffTxt(r[3], pv[3], '대') : ''], ['낙찰', n0(r[4]) + '대', pv ? diffTxt(r[4], pv[4], '대') : ''], ['낙찰률', p1(r[5]), pv ? dP(r[5], pv[5]) : '']], pv ? '증감 = 직전 회차 ' + md(pv[0]) + '(출품 ' + n0(pv[3]) + ' · 낙찰 ' + n0(pv[4]) + '대 · ' + p1(pv[5]) + ') 대비' : '');
    if (o.team) {
      var t = teams().filter(function (x) { return x[0] === r[0]; }).sort(function (a, b) { return b[3] - a[3]; });
      if (t.length) {
        h += teamAgg(t);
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
      if (tm.length) return h + teamAgg(tm) + src('일보 누적 실적(경매 다음 날 집계 기준)');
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
    var toks = q.replace(/[^\w가-힣]/g, ' ').split(/\s+/).map(strip).filter(function (t) { return t.length >= 2 && !BASIC.test(t); });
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
    c.push([mm + '월 출품 목표', n0(Math.round(ex[mm - 1])) + '대', ma[0] ? '실적 ' + n0(ma[0]) + '대 · ' + p1(ma[0] / ex[mm - 1] * 100) : '', G.days ? '경매 ' + G.days[mm - 1] + '회 · 주 목표 ' + n0(Math.round(ex[mm - 1] / G.days[mm - 1])) + '대' : '', ma[0] >= ex[mm - 1] ? 'up' : 'dn']);
    var h = kp(nm + ' 2026년 목표 대수', c, mm === LM ? mm + '월 실적은 경매가 지난 회차까지 · 목표는 월 전체' : '');
    h += table(['월', '출품 목표(대)', '출품 실적(대)', '달성률(%)'].concat(hw ? ['낙찰 목표(대)', '낙찰 실적(대)'] : []), ex.map(function (v, i) { var a = act[i + 1]; return [(i + 1) + '월', Math.round(v), a ? a[0] : '-', a ? a[0] / v * 100 : '-'].concat(hw ? [Math.round(wn[i]), a ? a[1] : '-'] : []); }), [0, 0, 0, 'p', 0, 0], hw ? [4, 5] : []);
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
    var h = reg.length ? kp(reg.join(' · ') + ' 권역 · ' + yr, [['권역 수출 낙찰', n0(rsum) + '대', p1(rsum / tot * 100), '수출 누적 ' + n0(tot) + '대 중'], ['국가', rs.length + '개국'], ['낙찰 회원사', n0(rcnt) + '개소']]) :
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
    var toks = o.q.replace(/[^\w가-힣 ]/g, ' ').split(' ').filter(function (t) { return t.length >= 2 && !/재고|유찰|판정|차량|알려|정리|목록|현황|얼마|있는|대수|가격|조정|회원|부족|출품|몇|현재|지금|남은|전체|모든|총/.test(t); });
    var cars = [];
    if (toks.length) cars = V.rows.filter(function (r) { var s = r[1] + ' ' + r[2] + ' ' + r[11]; return toks.some(function (t) { return s.indexOf(t) >= 0; }); });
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

  var STOP = /^(알려줘|알려|정리해줘|정리|보여줘|해줘|줘|좀|어때|얼마|현황|관련|대해|무엇|뭐야|있어|있나요|부탁|해주세요|주세요)$/;
  function strip(t) { return t.replace(/(은|는|이|가|을|를|의|에|에서|으로|로|와|과|도|만|이랑|랑|하고)$/, ''); }
  function tidy(L) { return L.replace(/([가-힣)])(\d)/g, '$1 $2').replace(/(\d(?:%|대|bp|명|건|개소|억원))(?=[가-힣])/g, '$1 ').replace(/\s+/g, ' '); }
  /* 화면 이름 낱말 → 문서 이름 */
  var DOCMAP = [[/환율|원\s*\/?\s*달러|루블|금리|국고채|두바이|유가|scfi|운임|수출\s*금액\s*지수|국제\s*동향/i, '일간보고'],
    [/매출\s*이익|영업\s*이익|매출액|목표|달성|재고\s*(자산|평가|기간|원가|금액)|평가액|예상|예측\s*낙찰|초회|재출품|낙찰\s*취소|총\s*회원|신규\s*회원|회원\s*(가입|탈퇴|수)|경매\s*참여|응찰/, '일간보고', '주간보고'],
    [/월간|월보|마감/, '월간보고'], [/주간|주보|주차/, '주간보고'], [/일간|일보/, '일간보고'], [/환경\s*모니터|수출\s*시장|규제|인증|관세|재활용\s*수수료/, '수출시장 환경모니터'],
    [/국내\s*경매장|타\s*경매장|다른\s*경매장|협회|경매장\s*시장|점유율|글로비스|오토벨|케이카|k\s*car|롯데|aj|셀카|오토허브|현대|삼성/i, '국내 경매장 시장'], [/kai|라이브/i, 'KAI 라이브 옥션'],
    [/출품\s*구조|출품대행|매입대행|자사|유도|성약|서비스|(법인|공매|출품전문점)\s*(공매\s*)?비중/, '출품 구조 분석'],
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
      var nm0 = arcName(q0, o), cd = nm0 ? pick(KB.docs, hint.length ? hint : ['일간보고', '주간보고', '월간보고']).filter(function (d) { var h0 = d.text.slice(0, 600); return h0.indexOf(nm0) >= 0 || h0.indexOf(nm0.replace(/-/g, '.')) >= 0; }) : [];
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
    var pk = ls.filter(function (l) { return !want.length || want.some(function (w) { return l.indexOf(w) === 0 && !(w === '기준금리' && l.indexOf('미국') === 0); }); });
    if (!pk.length) return null;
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
  var BASIC = /^(출품|낙찰|낙찰률|낙찰율|실적|성적|회차|경매|결과|대수|몇|대|누적|비교|올해|금년|작년|전년|지난|이번|최근|직전|마지막|주|달|월|년|팀|팀별|분류|분류별|조직|부서|구분|구분별|현황|합계|전체|총|얼마|비율|많은|상위|순위|순서|개|개국|국가|나라|수출|권역|기준|대비|전주|지난주|이번주|금주|이번달|지난달|당월|전월|같은|기간|증감|변화|경매일|요일|건|명|개소|알려|알려줘|정리|정리해줘|보여줘|해줘|줘|좀|어때|어땠어|궁금|말해줘|팀의|팀은|어떻게|되나|돼|됐어|인가|낙찰된|출품된|들어온|나온|기록|자료|정보|데이터)$/;
  function resid(q) {
    return q.replace(/\d{1,2}\s*[\/.]\s*\d{1,2}/g, ' ').replace(/[^\w가-힣]/g, ' ').split(/\s+/).map(strip).filter(function (t) {
      if (/^(kai|라이브|옥션|월간보고|주간보고|일간보고|월보|주보|일보|환경모니터|매칭테이블|매칭|테이블|분석|화면|보고|보고서|내용|핵심|요약)$/i.test(t)) return false;
      if (t.length < 2 || STOP.test(t) || BASIC.test(t) || /^\d/.test(t) || /^(20\d\d년|\d+월|\d+주차|\d+회차)$/.test(t)) return false;
      if (TEAMS.some(function (x) { return x[1].test(t); }) || /^(팀|영업|플랫폼|코오롱|인증|중고차|인증중고차)/.test(t) && TEAMS.some(function (x) { return x[1].test(q); })) return false;
      return true;
    });
  }
  var HELP = '<p>게시된 ERP 화면의 숫자로 바로 답합니다. 예를 들면</p><ul class="cbl"><li>회차 · 월 · 연도: 12/9 회차 실적, 11월 출품 낙찰, 올해 누적 낙찰률</li><li>팀: 출품영업팀 11월 실적, FC 이번 달 낙찰</li><li>수출 · 회원사: 러시아 낙찰, 수출 상위 5개국, 회원사 몇 개소</li><li>재고 · 공매: 유찰 재고 판정별, 가격 조정 차량, 11월 공매 실적</li><li>보고서: 12월 매출이익 달성률, 주보 결론, 11월 마감 월보, 12/3 일보 총평, 환율 · 두바이유</li></ul>';
  function focusDoc(q, o) {  // 주보 · 월보를 콕 집은 질문(이름 · 주차 · 마감월 · 그 보고서의 경매일)
    var W = KB.docs.filter(function (d) { return d.name === '주간보고'; })[0], M = KB.docs.filter(function (d) { return d.name === '월간보고'; })[0];
    var fin = /매출\s*이익|영업\s*이익|매출액|달성|신규|재출품|비중|목표|대비|구성|결론|시사점|총평|요약/.test(q);
    var m, wk = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/), mc = q.match(/(\d{1,2})\s*월\s*마감/);
    if (wk && !(W && W.text.slice(0, 400).indexOf(wk[1] + '월 ' + wk[2] + '주차') >= 0)) return null;   // 다른 주차 = 보관본
    if (mc && !(M && new RegExp('(^|[^\\d])' + mc[1] + '월 마감').test(M.text.slice(0, 300)))) return null;
    if (o.md && /주보|월보|일보/.test(q)) return null;
    if (/주보|주간\s*보고/.test(q) && W) return [W];
    if (/월보|월간\s*보고|\d+\s*월\s*마감/.test(q) && M) return [M];
    if (W && (m = q.match(/(\d{1,2})\s*월\s*(\d)\s*주차/)) && W.text.slice(0, 400).indexOf(m[1] + '월 ' + m[2] + '주차') >= 0) return [W];
    if (M && (m = q.match(/(\d{1,2})\s*월\s*대비/)) && new RegExp('(^|[^\\d])' + m[1] + '월 대비').test(M.text.slice(0, 2000))) return [M];
    if (M && o.month && !o.md && fin && (!o.year || String(o.year) === M.text.slice(0, 4)) && new RegExp('(^|[^\\d])' + o.month + '월 마감').test(M.text.slice(0, 300))) return [M];
    if (W && o.md && fin && !/예상/.test(q) && W.text.slice(0, 400).indexOf(o.md[0] + '/' + o.md[1] + '(') >= 0) return [W];
    return null;
  }
  function answer(q) {
    var o = parse(q), hh = docHint(q), res = resid(q), da, fd = focusDoc(q, o);
    if (/^(안녕|하이|hi|hello|ㅎㅇ)|누구|뭐\s*할\s*수|무엇을\s*할|뭘\s*할|도움말|사용법|어떻게\s*써|뭐\s*(물어|질문)|무엇을\s*(물어|질문)|어떤\s*질문/i.test(q) && res.length <= 2) return HELP;
    if (fd && !/공매|보관|지난\s*(주보|월보)/.test(q)) { da = ansDocs(q, fd) || summ(fd[0], fd[0].name + ' 첫 화면 핵심 내용입니다.'); if (da) return da; }
    if (arcWant(q, o)) { da = docAnswer(q, o); if (da) return da; }
    if (/공매/.test(q)) { if (!/경매\s*(전환|진행|출품|낙찰)|경로|서비스|법인/.test(q)) { da = ansPub(o); if (da) return da; } da = docAnswer(q, o); if (da) return da; }
    var isStock = /유찰\s*재고|판정|가격\s*조정|회원\s*부족|차량\s*상태\s*확인|판단\s*불가/.test(q) || (/재고/.test(q) && !/재고\s*(자산|평가|기간|원가|금액|추이)|평가액|kai|라이브|매입/i.test(q));
    if (isStock && !/kai|라이브|매칭/i.test(q)) return ansStock(o);
    if (/두바이유|유가|환율|원\s*\/?\s*달러|금리/.test(q)) { da = ansIntl(q); if (da) return da; }
    if (/타\s*경매장|다른\s*경매장|경매장별|협회|점유율|글로비스|오토벨|케이카|k\s*car|롯데\s*오토|롯데옥션|오토핸즈|sk\s*렌터카\s*오토|카옥션|오토플러스|대구경매장/i.test(q) && !/월간|연간|년/.test(q)) { da = ansMarket(q); if (da) return da; }
    if (/목표/.test(q) && !/매출\s*이익|영업\s*이익|매출액|수수료|달성률\s*(어때|얼마)?$/.test(q) && (teamHit(q) || /연간|올해|년|대수|전사|몇\s*대/.test(q)) && !/주\s*목표|이번\s*주|주보|누적/.test(q)) { da = ansTarget(teamHit(q), o); if (da) return da; }
    var sp0 = hh.some(function (h) { return /월간|환경|국내|KAI|출품 구조|예측|매칭|회원사/.test(h); });
    if (/(초회|재출품|차수)/.test(q) && !/공매/.test(q) && !sp0) { da = blockOf(/^팀별 재출품 차수 비중/, 11, '팀별 재출품 차수 비중(이번 회차 출품 기준)'); if (da) return da; }
    if ((/예상|확정\s*(출품|대수)|출품\s*확정|다음\s*(경매|회차)|화요일|주\s*목표/.test(q) || o.latest === 'up') && !/오차|정확|재고|공매|주보|주간/.test(q) && !sp0) { da = blockOf(/^\d+월 \d주차 · 경매일/, 7); if (da) return da; }
    if ((/누적|목표|달성/.test(q) || (/매출\s*이익/.test(q) && o.month)) && !/주보|주간|주차|월보|월간|마감|팀|영업\s*이익|매출액/.test(q) && !teamHit(q) && !sp0) { da = blockOf(/^\d+월 누적 \(/, 8); if (da) return da; }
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
