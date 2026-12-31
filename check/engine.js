/* 보고서 점검 프로그램 엔진(2026-11-14). 브라우저(ERP 메뉴 · 사이드바 상태)와 node(GitHub Actions 자동 점검)가 같은 규칙을 쓴다.
   run(get, now) → {F: 갱신 상태, R: 숫자 일치, c: 판정별 건수, err: 못 불러온 보고서, L: 기준 최근 경매일}
   get(key) → Promise<원본 HTML 문자열>. 보고서 문구를 정규식으로 읽으므로 보고서 문구를 바꾸면 여기도 고친다. */
(function (root) {
"use strict";
var H = "https://cj323600-maker.github.io/";
var SRC = {daily: ["일간보고", "Daily-dashboard/"], weekly: ["주간보고", "week-dashboard/"], monthly: ["월간보고", "Month-dashboard/"], member: ["회원사 분석", "Country-dashboard/"],
  trend: ["출품 및 낙찰 추이", "Auction-dashboard/"], market: ["수출시장 환경모니터", "the-other-dashboard/market/"], kmarket: ["국내 경매장 시장", "the-other-dashboard/kmarket/"], matching: ["MATCH-UP 프로젝트", "Matching-dashboard/index.html"]};
var ENT = {"&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " "};
function text(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, function (e) { return ENT[e] || " "; }).replace(/\s+/g, " "); }
var num = function (s) { return s == null ? null : +String(s).replace(/,/g, ""); };
var pad = function (n) { return (n < 10 ? "0" : "") + n; };
var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
var md = function (s) { return s ? (+s.slice(5, 7)) + "/" + (+s.slice(8, 10)) : "–"; };
var WK = "일월화수목금토";
var day = function (s) { return new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); };   // 2026-12-27: new Date("2026-12-23")은 세계 표준시 0시(한국 9시)라 같은 날끼리 비교가 어긋남 → 그날 0시로
// 2026-12-25: 공휴일을 영업일로 세어 "일간보고 갱신 필요"가 뜨던 것. 목록 = 일보/run18/_설정/공휴일.csv(바뀌면 여기와 포털 index.html HOL도)
var HOL = "2026-12-25 2027-01-01 2027-02-08 2027-02-09 2027-03-01 2027-05-05 2027-05-13 2027-08-16 2027-09-14 2027-09-15 2027-09-16 2027-10-04 2027-10-11 2027-12-27";
// 2026-12-27: 주간보고에 옮긴 일간보고 탭. 이름으로 탭을 찾아 화면 글자만 뽑음
var DTAB = ["타 경매장", "공매", "국제 동향"];
function box(s, i) {
  var t = /^<([a-z0-9]+)/.exec(s.slice(i, i + 20))[1], re = new RegExp("<" + t + "\\b[^>]*>|</" + t + ">", "g"), n = 0, m; re.lastIndex = i;
  while ((m = re.exec(s))) { if (m[0].charAt(1) === "/") n--; else if (m[0].slice(-2) !== "/>") n++; if (!n) return re.lastIndex; }
  return s.length;
}
function tabText(s, nm) {
  var L = /<label for="tb(\d+)"[^>]*>\s*([^<]*?)\s*<\/label>/g, m, k = null, o = ""; while ((m = L.exec(s))) if (m[2] === nm) { k = m[1]; break; }
  if (!k) return null;
  var re = new RegExp('<(?:div|details|section)\\b[^>]*class="[^"]*\\btp' + k + '\\b[^"]*"[^>]*>', "g");
  while ((m = re.exec(s))) { var e = box(s, m.index); o += " " + s.slice(m.index, e); re.lastIndex = e; }
  return o ? text(o.replace(/<!--[\s\S]*?-->/g, " ")).trim() : null;
}
// 2026-12-27 새해 대비: 27년 사업계획 Ver4.0 달력에서 수요일이 아닌 회차(그 주 수요일 → 실제 경매일, 빈 값 = 그 주 경매 없음). 바뀌면 포털 index.html의 AX도 같이 고친다
var AX = {"2027-05-05": "2027-05-06", "2027-09-15": ""};
function loc(s) { return new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); }   // 날짜 글자 → 그날 0시(new Date("2027-01-06")은 한국에서 오전 9시가 되어 목요일 판정이 어긋남)
function plus(d, k) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k); }
function aucBy(d) { for (var w = plus(d, -((d.getDay() - 3 + 7) % 7)); ; w = plus(w, -7)) { var a = AX[iso(w)]; a = a === undefined ? iso(w) : a; if (a && a <= iso(d)) return loc(a); } }   // d까지(당일 포함) 가장 늦은 경매일
function isAuc(d) { return iso(aucBy(d)) === iso(d); }
function off(x) { return x.getDay() % 6 === 0 || HOL.indexOf(iso(x)) >= 0; }
function run(get, now) {
  now = now || new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  function addBiz(d, k) { var x = new Date(d); while (k > 0) { x.setDate(x.getDate() + 1); if (!off(x)) k--; } return x; }
  function prevBiz(d) { var x = new Date(d); do { x.setDate(x.getDate() - 1); } while (off(x)); return x; }
  function lastAuction() { return aucBy(now.getHours() < 19 && isAuc(today) ? plus(today, -1) : today); }
  // 2026-12-27: 보고서에 월/일만 적힌 날짜에 붙일 해. 오늘보다 7일 넘게 앞이면 지난해(2026 고정이라 1/6 회차부터 정상 보고서를 불일치로 보던 것)
  function near(m, d) { var y = today.getFullYear(); if (new Date(y, +m - 1, +d) - today > 7 * 864e5) y--; return y + "-" + pad(+m) + "-" + pad(+d); }
  // 기간 글자 "1/7~12/23" · "2026년 1/7~12/30" · "2026.1/7~2027.1/6"(해를 넘겨 이어서 누적) → [처음, 끝]
  var PER = "(?:(\\d{4})(?:년 ?|\\.))?(\\d{1,2})\\/(\\d{1,2}) ?~ ?(?:(\\d{4})(?:년 ?|\\.))?(\\d{1,2})\\/(\\d{1,2})";
  function period(t, head) { var x = t && t.match(new RegExp(head + PER)); if (!x) return null; var a = pad(+x[2]) + "-" + pad(+x[3]), b = pad(+x[5]) + "-" + pad(+x[6]), e = x[4] ? x[4] + "-" + b : x[1] && a <= b ? x[1] + "-" + b : near(x[5], x[6]), y = +e.slice(0, 4); return [(x[1] || (a <= b ? y : y - 1)) + "-" + a, e]; }
  function monday(s) { var x = day(s); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return iso(x); }
  var R = [], F = [];
  function judge(vals, tol) { var v = vals.filter(function (x) { return x.v != null; }).map(function (x) { return x.v; }); if (v.length < vals.length) return "bad"; if (v.length < 2) return "info"; return (Math.max.apply(null, v) - Math.min.apply(null, v)) <= (tol || 0) + 1e-9 ? "ok" : "bad"; }
  function addNum(t, sub, vals, dec, j) { R.push({t: t, sub: sub, vals: vals, dec: dec || 0, j: j || judge(vals)}); }
  // 2026-11-17: 추이는 경매 뒤 들어오는 낙찰취소를 반영해 갱신하므로, 먼저 발행된 보고서의 낙찰이 추이보다 조금(3% 이내) 많으면 불일치가 아니라 참고로 본다
  function canc(tr, rp) { return tr != null && rp != null && rp > tr && (rp - tr) / rp <= 0.03; }
  function cj(tr, rp) { return tr == null || rp == null ? "bad" : tr === rp ? "ok" : canc(tr, rp) ? "info" : "bad"; }
  function cn(tr, rp) { return canc(tr, rp) ? " · 발행 뒤 낙찰취소 " + (rp - tr) + "대 반영(추이 기준이 최신)" : ""; }
  function addFresh(nm, last, need, j, why) { F.push({t: nm, last: last, need: need, j: j, sub: why}); }
  var keys = Object.keys(SRC);
  return Promise.all(keys.map(function (k) { return get(k).then(function (h) { return [k, h]; }, function () { return [k, null]; }); })).then(function (arr) {
    var S = {}, T = {}, ERR = [];
    arr.forEach(function (a) { if (a[1] == null) { ERR.push(SRC[a[0]][0]); return; } S[a[0]] = a[1]; T[a[0]] = text(a[1]); });
    var RD = []; if (S.trend) { var re = /\["\d\d\.\d\d\.\d\d", (\d+), (\d+), "(\d{4}-\d\d-\d\d)", \d+, \d+\]/g, m; while ((m = re.exec(S.trend))) RD.push({d: m[3], n: +m[1], w: +m[2]}); }
    var LA = iso(lastAuction()), L = RD.length ? RD[RD.length - 1] : null;
    // 연휴로 수요일이 아닌 날 연 회차(9/22 화 · 10/1 목처럼): 그 주에 실제로 열린 날을 추이 회차와 일보 머리 줄의 경매일에서 찾아 씀
    var dA = T.daily && T.daily.match(/기준일 (\d{4})\.(\d\d)\.(\d\d) ?\(.\)[^|]{0,30}?경매일 (\d{1,2})\/(\d{1,2})/), dAu = null;
    if (dA) { dAu = dA[1] + "-" + pad(+dA[4]) + "-" + pad(+dA[5]); if (dAu < dA[1] + "-" + dA[2] + "-" + dA[3]) dAu = (+dA[1] + 1) + dAu.slice(4); }
    var opened = function (s) { return iso(today) > s || (iso(today) === s && now.getHours() >= 19); };
    var same = RD.map(function (r) { return r.d; }).concat(dAu ? [dAu] : []).filter(function (s) { return monday(s) === monday(LA); }).sort().pop();
    if (same) LA = opened(same) ? same : iso(new Date(day(LA).getTime() - 7 * 864e5));
    var before = function (s) { var p = RD.filter(function (r) { return r.d < s; }).pop(); var w = iso(new Date(day(s).getTime() - 7 * 864e5)); return p && p.d > iso(new Date(day(s).getTime() - 11 * 864e5)) ? p.d : w; };   // 바로 앞 회차
    var sumMo = function (mo, upto) { return RD.filter(function (r) { return r.d.slice(0, 7) === mo && (!upto || r.d <= upto); }).reduce(function (a, r) { a.n += r.n; a.w += r.w; a.k++; return a; }, {n: 0, w: 0, k: 0}); };
    var due = iso(addBiz(day(LA), 1)), wk1 = before(LA);
    var fresh = function (nm, last, why) { var st = !last ? "bad" : (last >= LA ? "ok" : (iso(today) <= due && last >= wk1 ? "wait" : "bad")); addFresh(nm, last ? md(last) + " 경매" : "찾지 못함", md(LA) + " 경매", st, why); };
    fresh("출품 및 낙찰 추이", L && L.d, "회차 자료 마지막 경매일");
    var mm = period(T.member, "개소 · ") || period(T.member, ""), mmD = mm && mm[1]; fresh("회원사 분석", mmD, "분석 기간 끝 경매일");
    var mk = period(T.market, "수출 회원사 낙찰 [\\d,]+ ?대 ?"), mkD = mk && mk[1]; fresh("수출시장 환경모니터", mkD, "수출 낙찰 누적 기간 끝");
    var mt = S.matching && S.matching.match(/데이터 (\d{4})\.(\d\d)\.(\d\d) 경매까지/), mtd = null;
    if (mt) mtd = mt[1] + "-" + mt[2] + "-" + mt[3];
    else { var m2 = S.matching && S.matching.match(/데이터 (\d{1,2})\/(\d{1,2}) 경매까지/); /* 2026-12-18 상세 화면 게시 중단 → 첫 화면의 M/D 표기 */
      if (m2) mtd = near(m2[1], m2[2]); }
    fresh("MATCH-UP 프로젝트", mtd, "데이터 마지막 경매일");
    var dd = T.daily && T.daily.match(/기준일 (\d{4})\.(\d\d)\.(\d\d)/), dn = iso(prevBiz(today)); if (!off(today) && now.getHours() >= 19) dn = iso(today);
    addFresh("일간보고", dd ? md(dd[1] + "-" + dd[2] + "-" + dd[3]) + "(" + WK[new Date(+dd[1], +dd[2] - 1, +dd[3]).getDay()] + ")" : "찾지 못함", md(dn) + " 이후", dd && (dd[1] + "-" + dd[2] + "-" + dd[3]) >= dn ? "ok" : "bad", "기준일 · 평일 19시 이후는 당일, 그 전은 직전 영업일");
    var wkd = T.weekly && T.weekly.match(/경매 (\d{1,2})\/(\d{1,2}) ?\([월화수목금]\)/), wd = wkd ? near(wkd[1], wkd[2]) : null;
    var thu = new Date(day(LA).getTime() + 864e5), wneed = (today > thu || (+today === +thu && now.getHours() >= 17)) ? LA : wk1;
    addFresh("주간보고", wd ? md(wd) + " 경매 주" : "찾지 못함", md(wneed) + " 경매 주", !wd ? "bad" : (wd >= wneed ? "ok" : "bad"), "재무 확정(경매 다음 날 16시) 반영 후 기대 주차");
    // 2026-12-17 사용자 지적(12월 3주차 주보 제목 줄이 "12월 2주차 · 경매 12/16"): "M월 N주차 · 경매 m/d" 표기의 주차가 경매일(그 달 몇 번째 수요일)과 맞는지
    if (T.weekly) { var wre = /(\d{1,2})월 (\d)주차 · 경매 (\d{1,2})\/(\d{1,2})/g, wm, wbad = [];
      // 2026-12-27: 주차 = 그 달 몇 번째 회차인지(10월은 10/1 목 회차가 있어 10/28이 5주차). 추이에 그 달 회차가 없을 때만 몇 번째 수요일로 셈
      var nth = function (m, d) { var s = near(m, d), q = RD.filter(function (r) { return r.d.slice(0, 7) === s.slice(0, 7) && r.d < s; }).length; return q ? q + 1 : Math.ceil(+d / 7); };
      while ((wm = wre.exec(T.weekly))) { var wn = nth(wm[3], wm[4]); if (+wm[1] !== +wm[3] || +wm[2] !== wn) wbad.push(wm[0] + " → " + wm[3] + "월 " + wn + "주차"); }
      var wt = S.weekly && S.weekly.match(/<title>[^<]*?(\d{1,2})월 (\d)주차/);
      if (wt && wkd && (+wt[1] !== +wkd[1] || +wt[2] !== nth(wkd[1], wkd[2]))) wbad.push("제목 " + wt[1] + "월 " + wt[2] + "주차 → " + (+wkd[1]) + "월 " + nth(wkd[1], wkd[2]) + "주차");
      addFresh("주간보고 주차 표기", wbad.length ? wbad.slice(0, 2).join(" · ") : "경매일과 일치", "경매일 기준 주차", wbad.length ? "bad" : "ok", "제목 · 머리 줄 · 카드의 M월 N주차 = 그 달 몇 번째 회차인지"); }
    // 2026-12-27: 일보를 올리면 주보의 옮긴 탭도 바로 다시 옮긴다(12/27 아침 주보만 옛 값이던 것). 일보 기준일 당일 20시 전에는 올리는 중으로 봄
    if (S.daily && S.weekly) { var tdf = [], tno = [], tdd = T.daily.match(/기준일 (\d{4})\.(\d\d)\.(\d\d)/); DTAB.forEach(function (nm) { var a = tabText(S.daily, nm), b = tabText(S.weekly, nm); if (!a || !b) tno.push(nm + (a ? "(주간보고에 없음)" : "(일간보고에 없음)")); else if (a !== b) tdf.push(nm); });
      var tup = tdd && tdd[1] + "-" + tdd[2] + "-" + tdd[3] === iso(today) && now.getHours() < 20;
      addFresh("주간보고에 옮긴 일간보고 탭", tno.length ? "찾지 못함: " + tno.join(" · ") : tdf.length ? tdf.join(" · ") + " 다름" : "3개 탭 같음", "일간보고와 같은 글자", tno.length ? "bad" : tdf.length ? (tup ? "wait" : "bad") : "ok", DTAB.join(" · ") + " 탭"); }
    // 2026-12-27: 해까지 붙여 비교(월 숫자만 보면 2월에 12월 마감본이 그대로여도 최신으로 나옴)
    var mo = T.monthly && T.monthly.match(/(?:(\d{4})년 )?(\d{1,2})월 마감/), pm = new Date(today.getFullYear(), today.getMonth() - (today.getDate() >= 6 ? 1 : 2), 1);
    var moK = mo ? (mo[1] || String(pm.getFullYear() - (+mo[2] - pm.getMonth() - 1 > 6 ? 1 : 0))) + "-" + pad(+mo[2]) : null, pmK = pm.getFullYear() + "-" + pad(pm.getMonth() + 1);
    addFresh("월간보고", mo ? +mo[2] + "월 마감" : "찾지 못함", (pm.getMonth() + 1) + "월 마감", moK && moK >= pmK ? "ok" : "bad", "매월 6일부터 전월 마감본");
    var km = T.kmarket && T.kmarket.match(/~ (\d{4})년 (\d{1,2})월 · 주간 속보 (\d{4})년 (\d{1,2})월 (\d{1,2})일 주/);
    addFresh("국내 경매장 시장", km ? km[2] + "월 월간 · " + km[4] + "월 " + km[5] + "일 주 속보" : "찾지 못함", "협회 공개 일정", km ? "info" : "bad", "협회 자료 공개 시점에 따라 갱신(참고)");
    if (L) {
      var wN = T.weekly && T.weekly.match(/출품 ([\d,]+) \/ [\d,]+대 ?\([\d.]+%\) · 낙찰 ([\d,]+) \/ [\d,]+대/), dW = wd ? RD.filter(function (r) { return r.d === wd; })[0] : null;
      if (dW) { addNum("주간보고 회차 출품", md(wd) + " 경매 · 단위 대", [{s: "추이", v: dW.n}, {s: "주보", v: wN && num(wN[1])}]); var wW = wN && num(wN[2]); addNum("주간보고 회차 낙찰", md(wd) + " 경매 · 단위 대" + cn(dW.w, wW), [{s: "추이", v: dW.w}, {s: "주보", v: wW}], 0, cj(dW.w, wW)); }
      // 2026-11-25 사용자 지시: 경매일 저녁 일보는 그날 회차를 넣지만 추이 · 주보는 다음 날 집계 · 재무 확정 뒤 갱신 → 경매 다음 날 18시까지는 갱신 대기, 그 뒤에도 다르면 불일치
      var dIso = dd ? dd[1] + "-" + dd[2] + "-" + dd[3] : null, aucGap = !!(dIso && L && dIso > L.d && isAuc(new Date(+dd[1], +dd[2] - 1, +dd[3])));
      var aucDue = dIso ? new Date(+dd[1], +dd[2] - 1, +dd[3] + 1, 18, 0) : null, aucWait = aucGap && now < aucDue, aucNote = aucWait ? " · " + md(dIso) + " 경매분은 다음 날 집계 후 추이 반영(" + md(iso(aucDue)) + " 18시까지 대기)" : "";
      var dm = T.daily && T.daily.match(/월 누적 팀별 성적표.*?합계 ([\d,]+) ([\d,]+) \d+% [\d.]+% ([\d,]+) ([\d,]+) /), dmo = sumMo(dd ? dd[1] + "-" + dd[2] : iso(today).slice(0, 7));
      var m0 = !dm && T.daily && /이번 달 경매가 끝난 회차가 아직 없습니다/.test(T.daily); if (m0) dm = ["", "0", "0", "0", "0"];   // 2026-12-01: 그 달 첫 회차 전에는 일보 월 누적이 없음(0대로 대조)
      addNum("이번 달 누적 출품", (dd ? (+dd[2]) + "월" : "") + " · 경매가 지난 회차 합계 · 단위 대" + aucNote, [{s: "추이 합산", v: dmo.n}, {s: "일보 월 누적", v: dm && num(dm[2])}], 0, aucWait && dm && num(dm[2]) !== dmo.n ? "wait" : undefined);
      var dMW = dm && num(dm[4]); addNum("이번 달 누적 낙찰", (dd ? (+dd[2]) + "월" : "") + " · 단위 대" + (aucWait ? aucNote : cn(dmo.w, dMW)), [{s: "추이 합산", v: dmo.w}, {s: "일보 월 누적", v: dMW}], 0, aucWait && dMW !== dmo.w ? "wait" : cj(dmo.w, dMW));
      var wc = T.weekly && T.weekly.match(/(\d{1,2})월 누적 출품 ([\d,]+) \/ [\d,]+대 ?\([\d.]+%\) · 낙찰 ([\d,]+) \//);
      if (wc && wd) { var wm = sumMo(wd.slice(0, 7), wd); addNum("주간보고 월 누적 출품 · 낙찰", wc[1] + "월 · " + md(wd) + "까지 · 단위 대" + cn(wm.w, num(wc[3])), [{s: "추이 출품", v: wm.n}, {s: "주보 출품", v: num(wc[2])}, {s: "추이 낙찰", v: wm.w}, {s: "주보 낙찰", v: num(wc[3])}], 0, wm.n === num(wc[2]) ? cj(wm.w, num(wc[3])) : "bad"); }
      var mN = T.monthly && T.monthly.match(/출품 ([\d,]+) \/ [\d,]+대 ?\([\d.]+%\) · 낙찰 ([\d,]+) \/ [\d,]+대/);
      if (mo) { var m2 = sumMo(moK); addNum("월간보고 월 출품 · 낙찰", +mo[2] + "월 · " + m2.k + "회차 · 단위 대" + cn(m2.w, mN && num(mN[2])), [{s: "추이 출품", v: m2.n}, {s: "월보 출품", v: mN && num(mN[1])}, {s: "추이 낙찰", v: m2.w}, {s: "월보 낙찰", v: mN && num(mN[2])}], 0, (mN && m2.n === num(mN[1])) ? cj(m2.w, num(mN[2])) : "bad"); }
      // 2026-12-27: 그 해 회차만 더함(2026 고정이라 새해 회차까지 더해지던 것). 회원사 분석이 아직 앞 회차거나 해를 넘겨 누적하면(2026.1/7~) 그 화면에 적힌 기간만큼 더한 값과 따로 대조
      var Y = L.d.slice(0, 4), sumR = function (a, b) { return RD.filter(function (r) { return r.d >= a && r.d <= b; }).reduce(function (s, r) { return s + r.w; }, 0); }, y1 = Y + "-01-01";
      var span = function (p) { return p[0].slice(0, 4) === p[1].slice(0, 4) ? p[0].slice(0, 4) + "년 " + md(p[1]) + "까지" : p[0].slice(0, 4) + "." + md(p[0]) + "~" + p[1].slice(0, 4) + "." + md(p[1]); };
      var yr = T.trend && T.trend.match(new RegExp(Y + "년 ?(?:\\(\\d{1,2}\\/\\d{1,2}까지\\))? ?(\\d+)회 ([\\d,]+)대 ([\\d,]+)대")), mem = S.member && S.member.match(/전사 ([\d,]+)대의/);
      if (mm && (mmD < L.d || mm[0] < y1)) { addNum(Y + "년 누적 낙찰", "추이 회차 합산 = 추이 연도 요약 · 단위 대", [{s: "추이 회차 합산", v: sumR(y1, L.d)}, {s: "추이 연도 요약", v: yr && num(yr[3])}]); addNum("회원사 분석 누적 낙찰", span(mm) + " · 추이 회차 합산 = 회원사 분석 전사 · 단위 대", [{s: "추이 회차 합산", v: sumR(mm[0], mmD)}, {s: "회원사 분석", v: mem && num(mem[1])}]); }
      else addNum(Y + "년 누적 낙찰", "추이 회차 합산 = 추이 연도 요약 = 회원사 분석 전사 · 단위 대", [{s: "추이 회차 합산", v: sumR(y1, L.d)}, {s: "추이 연도 요약", v: yr && num(yr[3])}, {s: "회원사 분석", v: mem && num(mem[1])}]);
      var ex = S.member && S.member.match(/누적 낙찰대수[^\d]{0,40}([\d,]+)/), em = T.market && T.market.match(/수출 회원사 낙찰 ([\d,]+) ?대/);
      var exW = mmD && mkD && mmD !== mkD && iso(today) <= due;   // 두 화면 가운데 하나만 새 회차가 들어간 동안(경매 다음 날까지)
      var exS = mm && mk && mm[0] !== mk[0] && ex && em;   // 해가 바뀐 뒤 한 화면만 올해부터 셀 때(누적을 시작한 날이 다르면 같은 숫자가 아님)
      addNum((mm && mm[0].slice(0, 4) !== mmD.slice(0, 4) ? "" : (mmD ? mmD.slice(0, 4) : Y) + "년 ") + "수출 회원사 낙찰", "회원사 분석 = 수출시장 환경모니터 · 단위 대" + (exS ? " · 누적 기간이 달라(" + span(mm) + " · " + span(mk) + ") 대조하지 않음" : exW ? " · " + md(mmD) + " · " + md(mkD) + " 회차까지로 서로 다름" : ""), [{s: "회원사 분석", v: ex && num(ex[1])}, {s: "환경모니터", v: em && num(em[1])}], 0, exS ? "info" : exW ? "wait" : undefined);
    }
    var dg = T.daily && T.daily.match(/전사 매출이익 재무 (?:추정|확정) .*? ([\d.]+) ([\d.]+) [▲▼]/), wg = T.weekly && T.weekly.match(/낙찰 [\d,]+ \/ [\d,]+대 ?\([\d.]+%\) · 매출이익 ([\d.]+) \/ [\d.]+억원/);
    // 2026-11-19: 주보가 재무 입력 전("입력 대기")이면 불일치가 아니라 갱신 대기로 본다(재무회계팀 입력은 경매 다음 날 오후)
    var wwait = !!(T.weekly && /매출이익 · 영업이익 입력 대기|재무 확정 입력 대기|W3 입력 대기/.test(T.weekly));
    var gIso = dd ? dd[1] + "-" + dd[2] + "-" + dd[3] : null, gDue = gIso ? new Date(+dd[1], +dd[2] - 1, +dd[3] + 1, 18, 0) : null;
    var gWait = !!(gIso && wd && gIso > wd && isAuc(new Date(+dd[1], +dd[2] - 1, +dd[3])) && now < gDue && !(dg && wg && +dg[2] === +wg[1]));   // 경매일 일보는 그 주 예상까지 넣음, 주보는 재무 확정(다음 날 16시) 뒤
    addNum("이번 달 누적 매출이익(재무 추정)", "일보 월 누적 전사 = 주보 월 누적 · 단위 억원" + (wwait && !wg ? " · 주보 재무 입력 대기" : "") + (gWait ? " · " + md(gIso) + " 경매분은 재무 확정 후 주보 반영(" + md(iso(gDue)) + " 18시까지 대기)" : ""), [{s: "일보", v: dg && +dg[2]}, {s: "주보", v: wg ? +wg[1] : (wwait ? "입력 대기" : null)}], 2, (wwait && !wg) || gWait || (!dg && T.daily && /이번 달 경매가 끝난 회차가 아직 없습니다/.test(T.daily)) ? "wait" : undefined);
    var di = T.daily && T.daily.match(/재무 재고 평가액 ?\((\d+\/\d+)\) ?([\d.]+)억원/), wi = T.weekly && T.weekly.match(/재고 평가액 (\d[\d,]*\.\d\d)억원/);  // 2026-12-03: 카드 값(소수 둘째 자리)만 읽음. 재무 입력 대기 주보에서는 그래프 점 설명(소수 첫째 자리)이 잡혀 불일치로 뜨던 것 수정
    addNum("재무 재고 평가액", "일보 재고 자산 각주 = 주보 · 단위 억원" + (wwait && !wi ? " · 주보 재무 입력 대기" : ""), [{s: "일보" + (di ? "(" + di[1] + ")" : ""), v: di && +di[2]}, {s: "주보", v: wi ? +wi[1] : (wwait ? "입력 대기" : null)}], 2, (wwait && !wi) || (di && wd && di[1] !== md(wd) && gIso && gIso <= wd && now < new Date(+wd.slice(0, 4), +wd.slice(5, 7) - 1, +wd.slice(8, 10) + 7, 0, 0)) ? "wait" : undefined);   // 2026-12-31: 일보는 경매일 판이라 앞 주 수요일 값, 주보는 이번 주 값을 싣는 동안(다음 일간보고 전까지)은 기준일이 달라 불일치로 보지 않음
    var c = {ok: 0, bad: 0, wait: 0, info: 0}; R.concat(F).forEach(function (x) { c[x.j]++; });
    return {F: F, R: R, c: c, err: ERR, L: L && L.d, at: now.toISOString()};
  });
}
// 2026-12-27: 켜 둔 포털이 10분마다 보고서 8개(2.6MB)를 통째로 다시 받던 것 → 게시 시각(Last-Modified)만 먼저 묻고(HEAD), 받아 둔 글과 같은 판이면 그 글을 씀. 다르거나 묻지 못하면 전처럼 통째로 받음.
// ?t=와 no-store는 그대로 둠. 브라우저 저장본(10분 보관)을 읽으면 게시 직후 옛 판과 새 판이 섞여 거짓 "불일치"가 뜨므로, 점검 때마다 모든 보고서의 지금 판을 서버에 확인한다.
// 받아 둔 글은 window.__kaaPg[주소] = Promise<{t: 글, lm: 게시 시각}>. 포털 홈(index.html pull)이 열 때 받은 글도 여기에 있어 두 번 받지 않는다. node 점검(run.js)은 이 함수를 쓰지 않는다
function keep(u) {
  var PG = root.__kaaPg || (root.__kaaPg = {}), k = new URL(u, root.location.href).href.replace(/[?#].*$/, "").replace(/index\.html$/, "");
  var ask = function (m) { return fetch(u + "?t=" + Date.now(), {method: m, cache: "no-store"}).then(function (r) { if (!r.ok) throw new Error(r.status); return r; }); };
  var full = function () { return ask("GET").then(function (r) { var lm = r.headers.get("last-modified") || ""; return r.text().then(function (t) { return {t: t, lm: lm}; }); }); };
  return PG[k] = (PG[k] || Promise.resolve(null)).then(function (v) { return v && v.lm ? ask("HEAD").then(function (r) { return r.headers.get("last-modified") === v.lm ? v : full(); }, full) : full(); }, full);
}
function browserGet(k) { return keep(H + SRC[k][1]).then(function (v) { return v.t; }); }
var API = {run: run, HOL: HOL, AX: AX, SRC: SRC, H: H, browserGet: browserGet, keep: keep, text: text};
if (typeof module !== "undefined" && module.exports) module.exports = API; else root.RCHECK = API;
})(typeof self !== "undefined" ? self : this);
