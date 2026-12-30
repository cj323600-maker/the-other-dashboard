/* 규격 점검 엔진(2026-12-02 사용자 지시: "일보 · 주보 · 월보뿐 아니라 모든 화면의 규격을 맞추어 보는 점검 프로그램, 지금 점검 프로그램과 함께 실시간 점검")
   같은 파일을 세 곳에서 씀: ① 점검 화면(브라우저, 숨긴 창에 게시본을 폭별로 띄워 검사) ② GitHub Actions(playwright, check/layout_run.js) ③ 배포 전 로컬(kaa_claudecode/tools/layout_check.js).
   검사 = 화면 폭 320 · 390 · 768 · 1,280 · 1,526 · 1,920px × 탭마다(라디오 탭 tbN · tN) · 회원사 분석은 안쪽 두 화면까지 × 접이식을 모두 편 상태에서
     ① 쪽 가로 넘침(가로 스크롤 생김)  ② 화면 밖으로 나간 요소(잘려 안 보이는 글자 · 그림)
     ③ 표 칸 밖으로 나간 글자          ④ 상자에 잘린 글자(말줄임 · 숨김으로 끝이 안 보이는 글자)
   ① ~ ④ 가운데 하나라도 있으면 "규격 이상". 안쪽에서 옆으로 밀어 보는 상자(overflow auto) 안의 넘침은 ②로 세지 않음. */
(function (root) {
  "use strict";
  var H = "https://cj323600-maker.github.io/";
  // 점검 대상: 포털 메뉴의 모든 화면 + 포털 홈 + 라이브 옥션 + MATCH-UP 프로젝트 첫 화면과 안쪽 화면(2026-12-27: 내린 폭별 결과 · 공매 · 경매 비교 · 팀 관제 사무실 추가)
  var PAGES = [
    ["daily", "일간보고", "Daily-dashboard/"], ["weekly", "주간보고", "week-dashboard/"], ["monthly", "월간보고", "Month-dashboard/"],
    ["member", "회원사 분석", "Country-dashboard/"], ["trend", "출품 및 낙찰 추이", "Auction-dashboard/"],
    ["matching_m", "MATCH-UP 프로젝트(첫 화면)", "Matching-dashboard/"],
    ["matching_g", "MATCH-UP 프로젝트(요약)", "Matching-dashboard/guide.html"],
    ["matching_r", "MATCH-UP 프로젝트(요청 리스트 탭)", "Matching-dashboard/request.html"],
    ["matching_s", "MATCH-UP 프로젝트(현재 유찰 재고 탭)", "Matching-dashboard/stock.html"],
    ["matching_k", "MATCH-UP 프로젝트(오더 성과 탭)", "Matching-dashboard/kpi.html"], ["matching_b", "MATCH-UP 프로젝트(내린 폭별 결과)", "Matching-dashboard/band.html"],
    ["matching_p", "MATCH-UP 프로젝트(공매 회원 연락 탭)", "Matching-dashboard/pubnow.html"], ["matching_c", "MATCH-UP 프로젝트(공매 · 경매 비교)", "Matching-dashboard/pubnow.html?v=pubcmp"],
    ["matching_o", "MATCH-UP 프로젝트(팀 관제 사무실)", "Matching-dashboard/office.html"],
    ["market", "수출시장 환경모니터", "the-other-dashboard/market/"], ["kmarket", "국내 경매장 시장", "the-other-dashboard/kmarket/"], ["supply", "출품 구조 분석", "the-other-dashboard/supply/"], ["predcheck", "일간보고 예측통계 정기점검", "the-other-dashboard/predcheck/"], ["ops", "작업 관제 · 점검 프로그램", "the-other-dashboard/ops/"],
    ["live", "KAI 라이브 옥션", "KAI-Live-auction-dashboard./"], ["portal", "ERP 포털 홈", "the-other-dashboard/"],
    ["check", "보고서 점검 프로그램", "the-other-dashboard/check/"],
    ["access", "접속 기록", "the-other-dashboard/access/"]];
  var WIDTHS = [320, 390, 768, 1280, 1526, 1920], HEIGHT = 900;   // 2026-12-05: 노트북 폭 1,280 · 1,526 추가(1,500 대체)
  // 2026-12-27: 노트북 두 폭은 실제 창 높이(1,280 × 620 · 1,526 × 678)로 봄. 낮은 화면에서만 켜지는 배치의 넘침을 900px 높이로는 못 잡던 것
  function hOf(w) { return w === 1280 ? 620 : w === 1526 ? 678 : HEIGHT; }
  var KIND = {hov: "쪽 가로 넘침", out: "화면 밖 요소", cell: "표 칸 밖 글자", clip: "잘린 글자", side: "칸 안에서 옆으로 밀리는 표", word: "쓰지 않기로 한 표현", brk: "낱말 중간 줄바꿈", esc: "카드 밖으로 나간 글자"};
  var BANNED = /우리 (경매|회원|시세|회사|데이터)|묵은 차|· 이 화면|지금 보는 화면|FC\(시너지\)|산식 v\d|가운데 값|가운데 \d+대|출품처|회원 부족 차량|공급 부족 차량|요청 희망가|비활성 회원사/g;   // 2026-12-05: 사용자 지시로 금지한 표현(규칙이 늘면 여기에 추가)

  function vis(el, w) {
    var cs = w.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return null;
    var r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    return [cs, r];
  }
  function hidden(el, w) { // 조상 중 하나라도 숨김이면 제외
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var cs = w.getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return true;
    }
    return false;
  }
  function ownText(el) {
    var t = "";
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
    return t.replace(/\s+/g, "");
  }
  function lab(el) {
    var t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24);
    var c = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return el.tagName.toLowerCase() + c + (t ? " '" + t + "'" : "");
  }
  // 한 상태(폭 · 탭)를 검사
  function measure(w) {
    var d = w.document, de = d.documentElement, vw = de.clientWidth || w.innerWidth;
    var res = {hov: Math.max(0, de.scrollWidth - vw - 1 > 0 ? de.scrollWidth - vw : 0), out: [], cell: [], clip: [], side: [], word: [], brk: [], esc: []};
    var all = d.body ? d.body.getElementsByTagName("*") : [];
    var scrollBox = []; // 안에서 옆으로 미는 상자
    for (var i = 0; i < all.length; i++) {
      var el = all[i], tg = el.tagName;
      if (tg === "SCRIPT" || tg === "STYLE" || tg === "svg" || el.closest && el.closest("svg")) continue;
      var v = vis(el, w); if (!v) continue;
      var cs = v[0], r = v[1];
      var ox = cs.overflowX;
      if (ox === "auto" || ox === "scroll") scrollBox.push(el);
      // ② 화면 밖: 글자를 가진 요소 · 그림이 뷰포트 오른쪽(왼쪽)으로 나감
      if ((r.right > vw + 1 || r.left < -1) && cs.position !== "fixed" && (ownText(el) || tg === "IMG" || tg === "CANVAS")) {
        var inBox = false;
        for (var a = el.parentElement; a && a !== d.body; a = a.parentElement) {
          var acs = w.getComputedStyle(a), ar = a.getBoundingClientRect();
          if (acs.overflowX !== "visible" && ar.right <= vw + 1 && ar.left >= -1) { inBox = true; break; }
          // 닫힌 서랍 메뉴처럼 통째로 화면 밖에 둔 고정 · 떠 있는 상자는 제외
          if ((acs.position === "fixed" || acs.position === "absolute") && (ar.right <= 1 || ar.left >= vw - 1)) { inBox = true; break; }
        }
        if (!inBox && !hidden(el, w)) res.out.push(lab(el) + " " + Math.round(r.right - vw) + "px");
      }
      // ③ 표 칸: 칸 내용이 칸 폭을 넘음
      if ((tg === "TD" || tg === "TH") && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) res.cell.push(lab(el) + " " + (el.scrollWidth - el.clientWidth) + "px");
      // ④ 잘린 글자: 넘침을 숨기는 상자 안에서 자기 글자가 잘림
      else if ((ox === "hidden" || ox === "clip" || cs.textOverflow === "ellipsis") && ownText(el).length > 1 && el.scrollWidth > el.clientWidth + 1) res.clip.push(lab(el) + " " + (el.scrollWidth - el.clientWidth) + "px");
    }
    // ⑦ 낱말 중간 줄바꿈 · ⑧ 카드 밖 글자(2026-12-14 사용자 지적: 폰 일보 월 누적 표 "법인영 / 업", 팀 패널 그래프 "12/16 예상"이 카드 밖)
    if (d.body && d.createTreeWalker) {
      var tw = d.createTreeWalker(d.body, 4), tn, seenB = {}, seenE = {};
      while ((tn = tw.nextNode())) {
        var pe = tn.parentElement, tx = tn.nodeValue; if (!pe || !tx || !/[가-힣A-Za-z0-9]/.test(tx)) continue;
        if (pe.closest("script,style,svg,[aria-hidden=true]")) continue; { var cd = pe.closest("details:not([open])"); if (cd && !pe.closest("summary")) continue; }
        var pv = vis(pe, w); if (!pv || hidden(pe, w)) continue;
        var blk = pe; while (blk && blk !== d.body && /^inline/.test(w.getComputedStyle(blk).display)) blk = blk.parentElement;
        var short = blk && (blk.textContent || "").replace(/\s+/g, "").length <= 24;
        if (short) { var re = /[가-힣]{2,10}/g, mt;
          while ((mt = re.exec(tx))) { var rg = d.createRange(); rg.setStart(tn, mt.index); rg.setEnd(tn, mt.index + mt[0].length);
            var tops = {}; Array.prototype.forEach.call(rg.getClientRects(), function (q) { if (q.width > 0) tops[Math.round(q.top / 4)] = 1; });
            var ww = 0; Array.prototype.forEach.call(rg.getClientRects(), function (q) { ww += q.width; }); var bcs = w.getComputedStyle(blk), room = blk.clientWidth - parseFloat(bcs.paddingLeft) - parseFloat(bcs.paddingRight);
            if (Object.keys(tops).length > 1 && (mt[0].length < 6 || ww <= room - 1) && !seenB[mt[0]]) { seenB[mt[0]] = 1; res.brk.push(lab(pe) + " '" + mt[0] + "'"); } } }
        var rr = d.createRange(); rr.selectNodeContents(tn); var tb = rr.getBoundingClientRect(); if (!tb.width) continue;
        for (var ca = pe; ca && ca !== d.body; ca = ca.parentElement) { var ccs = w.getComputedStyle(ca);
          if (ccs.overflowX !== "visible" || ccs.position === "fixed") break;
          if (parseFloat(ccs.borderTopLeftRadius) >= 6 && (ccs.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(ccs.borderTopWidth) > 0)) {
            var cr = ca.getBoundingClientRect(), ex = Math.max(tb.right - cr.right, cr.left - tb.left);
            if (ex > 2 && cr.width > tb.width && !seenE[tx.trim()]) { seenE[tx.trim()] = 1; res.esc.push(lab(pe) + " '" + tx.trim().slice(0, 14) + "' " + Math.round(ex) + "px"); }
            break; } } }
    }
    // ⑥ 금지 표현(보이는 글자 기준, 폭마다 같으므로 가장 넓은 폭에서만)
    // 2026-12-16 사용자 지시("트림이 아예 없는 것 같은 것도 보고서 점검 프로그램이 점검"): 빈 값 · 깨진 값(NaN · undefined · null · 이름 칸이 '-'뿐인 줄) · 정리 안 된 원천 표기(세대(…년~ · 숫자cc)
    if (vw >= 1900 && d.body) { var bt = d.body.innerText || "", bm = bt.match(/\bNaN\b|\bundefined\b|\bnull\b|(^|[\s(])nan(?=[\s)]|$)|\d세대\(\d{2}년~/g); if (bm) res.word.push("빈 값 · 깨진 값 '" + bm[0].trim() + "' 등 " + bm.length + "곳");
      var bl = 0; Array.prototype.forEach.call(d.querySelectorAll("table tbody tr"), function (r) { if (!r.offsetParent || r.cells.length < 4) return; var h = r.querySelector("th"); var t = h ? (h.innerText || "").trim() : "x"; if (t === "-") bl++; }); if (bl) res.word.push("이름 칸이 빈 줄 " + bl + "곳"); }
    if (vw >= 1900 && d.body) { var mm = (d.body.innerText || "").match(BANNED); if (mm) mm.filter(function (x, i) { return mm.indexOf(x) === i; }).forEach(function (x) { res.word.push("'" + x + "' " + mm.filter(function (y) { return y === x; }).length + "곳"); }); }
    // ⑤ PC · 노트북 폭(1,200px 이상)에서 표가 감싼 칸 안에서 옆으로 밀림(2026-12-05 주보 · 월보에서 발견된 유형)
    if (vw >= 1200) scrollBox.forEach(function (b) {
      if (b.scrollWidth <= b.clientWidth + 1 || hidden(b, w)) return;
      var t = b.querySelector("table"); if (!t || !vis(t, w)) return;
      if (t.getBoundingClientRect().width > b.clientWidth + 1) res.side.push(lab(t) + " " + (b.scrollWidth - b.clientWidth) + "px");
    });
    return res;
  }
  function tabs(d) { // 라디오 탭(일보 · 주보 · 월보 tbN, tb0 = 폰 전체 메뉴는 제외)
    // 2026-12-27: 예측통계 · 출품 구조 분석 · KAI 라이브 옥션은 탭 이름이 tN이라 첫 탭만 보고 있었음(둘째 탭의 nan · 잘린 표를 놓침) → tN도 모두 열어 봄
    return Array.prototype.filter.call(d.querySelectorAll('input[type=radio]'), function (x) { return /^tb[1-9]\d*$/.test(x.id) || /^(wb|tab|t)\d+$/.test(x.id); });
  }
  // 안에 다른 화면을 품은 화면(회원사 분석 수출 · 내수): 단추를 한 번씩 눌러 안쪽 화면을 모두 불러 둠(부르고 2초쯤 뒤 scanWindow)
  function prep(w) { var b = w.document.querySelectorAll(".seg button[data-m]"); if (b.length > 1) { Array.prototype.forEach.call(b, function (x) { x.click(); }); b[0].click(); } return b.length > 1; }
  function inner(d) {
    return Array.prototype.filter.call(d.querySelectorAll("iframe"), function (f) { try { return !f.closest("[aria-hidden=true]") && f.contentDocument && f.contentDocument.body && f.contentDocument.body.children.length > 1; } catch (e) { return false; } });
  }
  function labelOf(d, inp) {
    var l = d.querySelector('label[for="' + inp.id + '"]');
    return l ? (l.textContent || "").replace(/\s+/g, " ").trim() : inp.id;
  }
  function openAll(d) { Array.prototype.forEach.call(d.querySelectorAll("details:not([open])"), function (x) { x.setAttribute("open", ""); x.dataset.lcOpen = "1"; }); }
  // 한 창(이미 원하는 폭으로 열린 화면)을 탭마다 검사 → [{tab, hov, out, cell, clip}]
  function scanWindow(w) {
    var d = w.document, T = tabs(d), out = [];
    var ev = function (x) { x.checked = true; x.dispatchEvent(new w.Event("change", {bubbles: true})); };
    var states = T.length ? T : [null];
    var orig = T.filter(function (x) { return x.checked; })[0];
    states.forEach(function (inp) {
      if (inp) ev(inp);
      openAll(d);
      if (w.dispatchEvent) w.dispatchEvent(new w.Event("resize")); // 폰 표 맞춤 스크립트 다시 실행
      if (typeof w.__pcfit === "function") w.__pcfit();   // PC 표 맞춤(tools/pcfit.py)은 바로 실행
      var m = measure(w); m.tab = inp ? labelOf(d, inp) : "";
      out.push(m);
    });
    if (orig) ev(orig);
    var IN = inner(d); if (IN.length) { var hid = IN.map(function (f) { return f.hidden; });
      IN.forEach(function (f, i) { IN.forEach(function (g, j) { g.hidden = j !== i; }); try { openAll(f.contentDocument); f.contentWindow.dispatchEvent(new f.contentWindow.Event("resize")); var m = measure(f.contentWindow); m.tab = (f.title || "안쪽 화면") + "(안쪽 화면)"; out.push(m); } catch (e) {} });
      IN.forEach(function (f, i) { f.hidden = hid[i]; }); }
    return out;
  }
  // 결과 요약: 화면 하나(여러 폭) → {bad:n, items:[문장]}
  function summarize(byW) {
    var items = [], bad = 0;
    byW.forEach(function (x) {
      if (x.err) { items.push(x.w + "px 불러오기 실패 · " + String(x.err).replace(/\s+/g, " ").slice(0, 90)); bad++; return; }
      x.r.forEach(function (m) {
        var parts = [];
        if (m.hov) parts.push(KIND.hov + " " + m.hov + "px");
        ["out", "cell", "clip", "side", "word", "brk", "esc"].forEach(function (k) { if (m[k].length) parts.push(KIND[k] + " " + m[k].length + "곳(" + m[k].slice(0, 2).join(" · ") + ")"); });
        if (parts.length) { bad++; items.push(x.w + "px" + (m.tab ? " " + m.tab + " 탭" : "") + ": " + parts.join(", ")); }
      });
    });
    return {bad: bad, items: items};
  }
  var api = {prep: prep, H: H, PAGES: PAGES, WIDTHS: WIDTHS, HEIGHT: HEIGHT, hOf: hOf, KIND: KIND, measure: measure, scanWindow: scanWindow, summarize: summarize};

  // ① 브라우저(점검 화면): 숨긴 창(iframe)에 게시본을 폭별로 띄워 검사. 같은 주소(github.io)라 안쪽을 읽을 수 있음.
  api.browserScan = function (page, onStep) {
    var url = H + page[2] + (page[2].indexOf("?") < 0 ? "?" : "&") + "lc=1&t=" + Date.now();
    return WIDTHS.reduce(function (p, wd) {
      return p.then(function (acc) {
        return new Promise(function (res) {
          var f = document.createElement("iframe");
          f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
          f.style.cssText = "position:fixed;left:-30000px;top:0;width:" + wd + "px;height:" + hOf(wd) + "px;border:0;opacity:0;pointer-events:none";
          var done = false, fin = function (r) { if (done) return; done = true; try { f.remove(); } catch (e) {} acc.push(r); if (onStep) onStep(page, wd); res(acc); };
          var to = setTimeout(function () { fin({w: wd, err: "시간 초과"}); }, 40000);
          f.onload = function () {
            var pw = 0; try { pw = prep(f.contentWindow) ? 2500 : 0; } catch (e) {}
            setTimeout(function () { // 입장 화면 · 자료 불러오기 대기
              try { var r = scanWindow(f.contentWindow); clearTimeout(to); fin({w: wd, r: r}); }
              catch (e) { clearTimeout(to); fin({w: wd, err: String(e.message || e)}); }
            }, 3500 + pw);
          };
          f.src = url; document.body.appendChild(f);
        });
      });
    }, Promise.resolve([]));
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.RLAYOUT = api;
})(this);
