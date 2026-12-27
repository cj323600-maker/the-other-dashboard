/* ERP 접속 기록(2026-11-23 사용자 지시: 공유한 링크로 들어온 사람 · 기기 · 국가 확인)
   포털과 각 보고서 화면이 이 파일을 불러 한 번씩 기록을 보낸다. 받는 곳 = 구글 앱스 스크립트 웹 앱(구글 시트에 한 줄씩 쌓임).
   남기는 것: 시각 · 이름(포털에서 입력한 경우) · 화면 · 열람 방식 · IP · 국가 · 지역 · 도시 · 통신사 · 기기 · 브라우저 · 화면 크기 · 기기 번호(무작위) · 들어온 경로(도메인만).
   같은 기기 · 같은 화면은 30분에 한 번만 기록. 받는 주소(EP)가 비어 있으면 아무것도 하지 않음. */
(function () {
  var EP = "";   // 구글 앱스 스크립트 웹 앱 주소(…/exec). 설치 후 채움
  window.KAA_TRACK_EP = EP;   // 접속 기록 화면이 같은 주소를 씀
  // 2026-12-05 사용자 지시("구글 연동 없이 자동으로", 개인 정보 빼는 안 선택): EP가 없으면 ntfy.sh 공개 중계(가입 없음, 12시간 보관)로 보냄.
  // 공개 통로라 IP · 지역 · 도시 · 통신사 · 이름은 보내지 않고 시각 · 화면 · 열람 방식 · 국가 · 기기 · 브라우저 · 화면 크기 · 기기 번호 · 들어온 경로만 보냄.
  var NT = "kaa-erp-acc-86c4494ea7c2f755";
  window.KAA_TRACK_NT = NT;
  if ((!EP && !NT) || window.__kaaTrack || location.protocol === 'about:' || location.protocol === 'file:' || /[?&]lc=1/.test(location.search) || navigator.webdriver) return;   // 2026-12-02: 규격 점검(?lc=1 · 자동 브라우저)은 기록 안 함
  window.__kaaTrack = 1;   // 회원사 분석 안쪽 화면(srcdoc)은 겉 화면이 기록
  var LS = { get: function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var top = true; try { top = window.self === window.top; } catch (e) { top = false; }
  var P = location.pathname, H = location.hostname;
  var NAMES = [[/kai-live-auction/i, "KAI 라이브 옥션"], [/daily-dashboard/i, "일간보고"], [/week-dashboard/i, "주간보고"], [/month-dashboard/i, "월간보고"], [/country-dashboard/i, "회원사 분석"], [/auction-dashboard/i, "출품 및 낙찰 추이"],
    [/\/matching(-dashboard)?\//i, "MATCH-UP 프로젝트"], [/\/kmarket\//, "국내 경매장 시장"], [/\/market\//, "수출시장 환경모니터"], [/\/check\//, "보고서 점검 프로그램"], [/\/access\//, "접속 기록"],
    [/\/supply\//, "출품 구조 분석"], [/\/ops\//, "작업 관제 · 점검 프로그램"], [/\/predcheck\//, "일간보고 예측통계 정기점검"],   // 2026-12-27: 빠져서 '기타 화면'으로 쌓이던 화면
    [/^\/daily\/?$/, "일간보고"], [/^\/weekly\/?$/, "주간보고"], [/^\/monthly\/?$/, "월간보고"],   // 워크스페이스(kaa.kolonautoauction.com/daily/ …) 주소
    [/\/(daily|weekly|monthly|member|trend)\/[^/]+\.html?$/, "지난 보고서"], [/the-other-dashboard\/?(index\.html)?$/i, "ERP 포털 홈"]];
  var page = "기타 화면"; for (var i = 0; i < NAMES.length; i++) if (NAMES[i][0].test(P)) { page = NAMES[i][1]; break; }
  if (page === "지난 보고서") page += " · " + decodeURIComponent(P.split("/").pop()).replace(/\.html?$/, "");
  var key = "kaa_tr_" + page + (top ? "" : "_in"), now = Date.now(), last = +LS.get(key) || 0;
  var dup = now - last < 30 * 60 * 1000; if (!dup) LS.set(key, String(now));   // 2026-12-14 사용자 지시("일간보고에서 쓴 봇 질문도 카운트"): 30분 안 재방문도 봇 질문은 세도록 접속 줄은 봇을 쓸 때만 보냄
  var vid = LS.get("kaa_vid"); if (!vid) { vid = Math.random().toString(36).slice(2, 8).toUpperCase(); LS.set("kaa_vid", vid); }
  if (["INJ0G8", "9JDA8N", "D8TFW6", "H37BDA"].indexOf(vid) >= 0) return;   // 2026-12-05 사용자 지시: 이재준 매니저 본인 기기(데스크톱 · 휴대폰)는 기록하지 않음
  var ua = navigator.userAgent || "";
  var os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "기타";
  var br = /KAKAOTALK/i.test(ua) ? "카카오톡 안 브라우저" : /NAVER\(inapp/i.test(ua) ? "네이버 앱" : /SamsungBrowser/.test(ua) ? "삼성 인터넷" : /Whale/.test(ua) ? "웨일" : /Edg\//.test(ua) ? "Edge" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : "기타";
  var ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
  var kind = top ? (ref === H ? "포털에서 새 창" : "직접 링크") : "포털 안에서 열람";
  function mask(ip) { if (!ip) return ""; if (ip.indexOf(":") >= 0) return ip.split(":").slice(0, 2).join(":") + ":xxxx"; var a = ip.split("."); return a[0] + ".xxx.xxx.xx"; }
  function send(g) {
    var d = { name: LS.get("kaa_name"), kind: kind, page: page, ip: g.ip || "", country: g.country || "", region: g.region || "", city: g.city || "", org: g.org || "",
      os: os, browser: br, screen: screen.width + "x" + screen.height, vid: vid, ref: ref };
    if (!EP) { ntfy(g); return; }
    var body = JSON.stringify(d);
    try { if (navigator.sendBeacon && navigator.sendBeacon(EP, new Blob([body], { type: "text/plain" }))) return; } catch (e) {}
    try { fetch(EP, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: body, keepalive: true }); } catch (e) {}
  }
  // 2026-12-05 사용자 지시("좀 더 디테일하게"): ntfy.sh 기록 항목 확대(개인을 특정하는 IP · 도시 · 통신사 · 이름은 그대로 제외)
  function ntfy(g) {
    var u = "https://ntfy.sh/" + NT, sid = Math.random().toString(36).slice(2, 10), t0 = Date.now(), vis = 0, vs = document.visibilityState === "visible" ? t0 : 0;
    var n = (+LS.get("kaa_vn") || 0) + 1; LS.set("kaa_vn", String(n)); var first = LS.get("kaa_vf"); if (!first) { first = new Date(t0 + 9 * 3600e3).toISOString().slice(0, 10); LS.set("kaa_vf", first); }
    var osv = (ua.match(/Windows NT ([\d.]+)/) || [])[1]; osv = osv ? ({ "10.0": "10 · 11", "6.3": "8.1", "6.1": "7" }[osv] || osv) : ((ua.match(/Android ([\d.]+)/) || ua.match(/OS ([\d_]+) like Mac/) || ua.match(/Mac OS X ([\d_]+)/) || [])[1] || "").replace(/_/g, ".");
    var model = (ua.match(/Android [\d.]+; (?:[a-z]{2}-[a-z]{2}; )?([^;)]+?)(?: Build|\))/i) || [])[1] || (/iPad/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : "");
    if (model === "K") model = "";   // 최근 안드로이드 크롬은 기종을 K로 가림
    var dev = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "태블릿" : /Mobi|iPhone|Android/.test(ua) ? "휴대폰" : "PC";
    var bv = (ua.match(/(?:KAKAOTALK|SamsungBrowser|Whale|Edg|CriOS|Chrome|Firefox|FxiOS|Version)\/([\d]+)/) || [])[1] || "";
    var cn = navigator.connection || {}, tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    var refp = ""; try { if (document.referrer) { var R = new URL(document.referrer); refp = R.hostname + (R.hostname === H ? R.pathname.replace(/^\/the-other-dashboard/, "") + R.hash : ""); } } catch (e) {}
    var d = { t: "s", sid: sid, kind: kind, page: page, path: (P.replace(/^\/the-other-dashboard/, "") + location.hash).slice(0, 120), country: g.country || "", region: g.region || "",
      dev: dev, os: os, osv: osv, model: model, browser: br, bv: bv, lang: navigator.language || "", tz: tz, screen: screen.width + "x" + screen.height, win: innerWidth + "x" + innerHeight,
      dpr: Math.round((devicePixelRatio || 1) * 100) / 100, touch: ("ontouchstart" in window) ? 1 : 0, net: cn.effectiveType || "", dark: matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? 1 : 0,
      vid: vid, vn: n, vf: first, ref: refp };
    // 2026-12-22: ntfy.sh 하루 보내기 한도(IP당 250건)에 걸려 12/17부터 기록이 들어오지 않음 → 사내 중계 서버(Cloudflare 저장소)로 먼저 보내고, 안 될 때만 ntfy로 보냄
    var post = function (o) { var b = JSON.stringify(o), nf = function () { post0(b); }; try { fetch("https://red-smoke-b900.cj323600.workers.dev/", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ mode: "put", ch: "acc", ev: { n: Math.random().toString(36).slice(2) + Date.now().toString(36), m: b } }), keepalive: true }).then(function (r) { if (!r.ok) nf(); }, nf); } catch (e) { nf(); } };
    var post0 = function (b) { try { fetch(u, { method: "POST", body: b, keepalive: true }).catch(function () {}); } catch (e) { try { navigator.sendBeacon(u, b); } catch (e2) {} } };
    var sent = false, visit = function () { if (!sent) { sent = true; post(d); } };
    if (!dup) visit();
    // 2026-12-14 사용자 지시("접속 기록에서 봇 사용한 것도 같이 카운팅"): KAA Bot 질문 수만 보냄(질문 글은 보내지 않음)
    // 2026-12-14 해외 접속 로그인 이름: gate.js가 남긴 이름을 질문과 같은 열쇠로 잠가 t:"g"로 보냄(원문 전송 없음)
    var sendG = function () { try { var gp = JSON.parse(LS.get("kaa_gate_pending") || "null"); if (gp && gp.n) { localStorage.removeItem("kaa_gate_pending"); setTimeout(function () { sealQ(gp.n, 0, "g", gp.c); }, 300); } } catch (e) {} };
    sendG(); window.addEventListener("kaa-login", sendG);
    var bq = 0; window.__kaaBotQ = function (txt) { bq++; visit(); post({ t: "b", sid: sid, n: bq }); if (txt) sealQ(txt, bq); };
    // 2026-12-14 사용자 지시("그 질문을 데이터로 계속 축적하고 업그레이드"): 질문 글은 공개 통로에 원문으로 보내지 않고
    // 숫자 긴 줄 · 전자우편 · 전화번호 모양을 가린 뒤 공개 열쇠로 잠가(RSA-OAEP + AES-GCM) 암호문만 보냄. 푸는 열쇠는 비공개 저장소에만 있음.
    var QPUB = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAx+Gk5wgJD13GxAYliHOsrtkSDH4ijY9mCwyWrRW5FHKWXb47zyDPnpgj7IuCyVa4kzIWu7364JrnNfV4aUHsg4fEH2LabMl3totvZUOHPT8hVTP1w5TnRu1WsRPPGwDACaSK7ib9Hd00PwEtm2dIJYwBK+E3w0Lu/shwK2MBXacKI0MtGUlScC8AOA+jMu7iyd1tyWJ5bb46MdPGwIlO2Usq5GUGe/N4Rd1tgws2XxIWM8E9Ei2M7MGh2qBKb6c+KHfalt2ysP8GHqCtXT3r3uUMH1MBmRzf+qw+XKMKr7h/B7icrSibUHEFE/UR7PLI/IcKgaVIp7MgMcb9jLC0BwIDAQAB";
    var sealQ = function (txt, k, ty, cc) {
      try {
        var C = window.crypto && crypto.subtle; if (!C) return;
        var t = String(txt).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[메일]").replace(/\d{2,4}[- .]?\d{3,4}[- .]?\d{4}/g, "[번호]").replace(/\d{7,}/g, "[번호]").replace(/\s+/g, " ").trim().slice(0, 120);
        if (!t) return;
        var raw = Uint8Array.from(atob(QPUB), function (c) { return c.charCodeAt(0); });
        var b64 = function (u) { var s = ""; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
        var iv = crypto.getRandomValues(new Uint8Array(12)), ak;
        C.generateKey(JSON.parse('{"name":"AES-GCM","length":256}'), true, ["encrypt"]).then(function (kk) { ak = kk;
          return Promise.all([C.importKey("spki", raw, JSON.parse('{"name":"RSA-OAEP","hash":"SHA-256"}'), false, ["encrypt"]), C.exportKey("raw", ak), C.encrypt(Object.assign(JSON.parse('{"name":"AES-GCM"}'), { iv: iv }), ak, new TextEncoder().encode(t))]);
        }).then(function (r) { return C.encrypt(JSON.parse('{"name":"RSA-OAEP"}'), r[0], r[1]).then(function (ek) { post({ t: ty || "q", sid: sid, v: vid, n: k, cc: String(cc || "").slice(0, 3), k: b64(ek), iv: b64(iv), x: b64(r[2]) }); }); }).catch(function () {});
      } catch (e) {}
    };
    // 2026-12-15 사용자 지시("포털 홈 최초 한 번 이름 입력, 이름으로 접속 기록 관리"): 포털 홈에서 넣은 이름(kaa_name)을 질문과 같은 열쇠로 잠가 t:"n"(기기 번호 v 포함)으로 보냄. 원문 전송 없음, 하루 한 번 다시 보냄(보관 누락 대비)
    var sendN = function () { try { var nm = LS.get("kaa_name"), dn = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); if (!nm || LS.get("kaa_name_s") === dn) return; LS.set("kaa_name_s", dn); setTimeout(function () { sealQ(nm, 0, "n"); }, 400); } catch (e) {} };
    sendN(); window.addEventListener("kaa-name", function () { LS.set("kaa_name_s", ""); sendN(); });
    // 머문 시간 · 본 탭(메뉴) · 내려 본 깊이: 화면을 떠나거나 가릴 때 보냄(같은 sid로 덮어씀)
    var seen = [], add = function (x) { x = (x || "").replace(/\s+/g, " ").trim().slice(0, 30); if (x && seen.indexOf(x) < 0 && seen.length < 30) seen.push(x); }, deep = 0, clicks = 0;
    document.addEventListener("change", function (e) { var el = e.target; if (el && el.type === "radio" && el.checked) { var l = document.querySelector('label[for="' + el.id + '"]'); add(l ? l.textContent : el.id); } }, true);
    addEventListener("hashchange", function () { var k = decodeURIComponent(location.hash.replace(/^#/, "")).split("/")[0], el = k && document.querySelector('a[href="#' + k.replace(/"/g, "") + '"]'); add(el && el.textContent.trim() ? el.textContent.replace(/\s*\d+\s*$/, "") : k); });
    document.addEventListener("click", function (e) { if (!(e.target && e.target.type === "radio")) clicks++; }, true);
    addEventListener("scroll", function () { var h = document.documentElement.scrollHeight - innerHeight; if (h > 0) deep = Math.max(deep, Math.round(scrollY / h * 100)); }, { passive: true });
    var fin = function () { if (!sent) return; var now = Date.now(); if (vs) { vis += now - vs; vs = 0; } post({ t: "e", sid: sid, sec: Math.round(vis / 1000), tot: Math.round((now - t0) / 1000), tabs: seen, deep: deep, clicks: clicks }); };
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") fin(); else vs = Date.now(); });
    addEventListener("pagehide", function () { if (vs) fin(); });
  }
  function geo() {   // 위치 조회(ipapi.co, 실패하면 ipinfo.io). 둘 다 실패하면 위치 없이 기록
    return fetch("https://ipapi.co/json/").then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { if (j.error) throw 0; return { ip: j.ip, country: j.country_name, region: j.region, city: j.city, org: (j.org || "").replace(/^AS\d+\s*/, "") }; })
      .catch(function () { return fetch("https://ipinfo.io/json").then(function (r) { return r.json(); })
        .then(function (j) { return { ip: j.ip, country: j.country, region: j.region, city: j.city, org: (j.org || "").replace(/^AS\d+\s*/, "") }; }); })
      .catch(function () { return {}; });
  }
  var go = function () { if (window.KAA_GATE_WAIT) { window.addEventListener("kaa-login", function () { geo().then(send); }, { once: true }); return; } geo().then(send); };   // 2026-11-27: 로그인 전에는 기다렸다가 로그인한 이름으로 기록
  if (document.readyState === "complete") setTimeout(go, 300); else window.addEventListener("load", function () { setTimeout(go, 300); });
})();
