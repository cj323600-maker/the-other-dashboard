/* KAA Bot 떠 있는 창(2026-12-12 사용자 지시: 일간보고 월 누적 카드 위에 봇 추가)
   보고서 HTML에 <script src=".../the-other-dashboard/bot/float.js" defer></script> 한 줄로 붙인다.
   PC: 탭 줄 오른쪽 끝(월 누적 카드 위)에 "KAA Bot" 단추, 누르면 오른쪽에 대화 창.
   폰: 아래 탭 위 오른쪽에 둥근 단추, 누르면 전체 화면 대화 창.
   대화 · 답은 chat.js(포털 홈과 같은 코드 · 같은 kb.json). */
(function () {
  'use strict';
  if (window.__kaaFloat) return; window.__kaaFloat = 1;
  var S = document.currentScript, B = (S && S.src || '').replace(/[^\/]*$/, '');
  if (!B) return;
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = B + 'chat.css?v=1215g'; document.head.appendChild(css);
  var st = document.createElement('style');
  st.textContent =
    '.kbl{position:absolute;z-index:40;display:inline-flex;align-items:center;gap:0;height:36px;padding:0 16px 0 54px;border-radius:999px;border:1px solid #2F4E80;background:linear-gradient(135deg,#12325F,#081A36);color:#EAF0F8;font:800 14.5px "Pretendard Variable",sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4),0 0 0 0 rgba(78,161,255,.0);white-space:nowrap;transition:border-color .16s,box-shadow .16s}' +
    '.kbo{position:absolute;left:-8px;top:50%;width:56px;height:56px;margin-top:-28px;border-radius:50%;background:radial-gradient(60% 60% at 50% 40%,#163C70 0%,#081A36 70%,#050F21 100%);border:1px solid #4A78B8;box-shadow:0 0 0 3px rgba(78,161,255,.12),0 0 18px rgba(78,161,255,.35);overflow:hidden;animation:kbg 3s ease-in-out infinite}' +
    '.kbo canvas{display:block;width:56px;height:56px}' +
    '@keyframes kbg{0%,100%{box-shadow:0 0 0 3px rgba(78,161,255,.12),0 0 14px rgba(78,161,255,.28)}50%{box-shadow:0 0 0 5px rgba(78,161,255,.28),0 0 24px rgba(78,161,255,.5)}}' +
    '.kbl b{color:#8FC0FF;font-weight:800;margin-left:6px}' +
    '.kbl.kin{position:relative;display:flex;width:100%;box-sizing:border-box;height:44px;margin:8px 0 2px;padding:0 14px 0 52px;justify-content:flex-start;z-index:1}' +
    '.kbl.kin .kbo{left:6px;top:50%;margin:-20px 0 0;width:40px;height:40px}.kbl.kin .kbo canvas{width:40px;height:40px}' +
    '.kbl.dock{position:fixed;left:10px;right:10px;top:auto;display:flex;width:auto;box-sizing:border-box;height:42px;margin:0;padding:0 14px 0 50px;justify-content:flex-start;z-index:69}' +
    '.kbl.dock .kbo{left:5px;top:50%;margin:-19px 0 0;width:38px;height:38px}.kbl.dock .kbo canvas{width:38px;height:38px}.kbl.dock .kbt{font-size:14.5px}.kbl.dock .kbt b{margin-left:6px}' +
    'html.kbdock body{padding-bottom:52px}' +
    '.kbl.kin .kbt{font-size:14.5px}.kbl.kin .kbt b{margin-left:6px}' +
    '.kbl:hover{border-color:#1B64DA;box-shadow:0 6px 18px rgba(0,0,0,.4),0 0 0 3px rgba(78,161,255,.28)}' +
    '.kbl.mob{position:fixed;right:12px;bottom:calc(86px + env(safe-area-inset-bottom));width:62px;height:62px;padding:0;border-radius:50%;justify-content:center;z-index:55;border:0;background:none;box-shadow:none}' +
    '.kbl.mob .kbo{left:0;top:0;margin:0;width:62px;height:62px}.kbl.mob .kbo canvas{width:62px;height:62px}.kbl.mob .kbt{display:none}' +
    '.kbl.mob::after{content:"KAA Bot";position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);background:#1B64DA;color:#FFFFFF;font:800 10.5px/1 "Pretendard Variable",sans-serif;padding:3px 7px;border-radius:999px;white-space:nowrap}' +
    /* 2026-12-13 폰 단추 다시 그림(사용자 지시 "촌스럽다, 홈처럼 세련되게"): 화면 폭 막대 대신 오른쪽 작은 알약, 구는 안쪽, BETA는 글자 옆 */
    '.kbl.dock,.kbl.kin{left:auto!important;right:12px;width:auto!important;height:46px;padding:0 14px 0 7px;gap:9px;border:1px solid rgba(143,192,255,.35);background:rgba(8,22,46,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 8px 22px rgba(0,0,0,.45)}' +
    '.kbl.kin{margin:8px 0 2px auto;display:flex}' +
    '.kbl.dock .kbo,.kbl.kin .kbo{position:relative;left:0;top:0;margin:0;width:32px;height:32px;flex:none;border-color:#4A78B8;box-shadow:0 0 10px rgba(78,161,255,.35);animation:none}' +
    '.kbl.dock .kbo canvas,.kbl.kin .kbo canvas{width:32px;height:32px}' +
    '.kbl.dock .kbt,.kbl.kin .kbt{font-size:14.5px;font-weight:800;letter-spacing:-.01em}.kbl.dock .kbt b,.kbl.kin .kbt b{color:#8FC0FF;font-weight:700;margin-left:5px}' +
    '.kbl.dock>i,.kbl.kin>i{position:static!important;margin-left:2px;font-size:11px!important;padding:2px 7px!important}' +
    'html.kbdock body{padding-bottom:58px}' +
    /* 2026-12-13 사용자 확정 B안: 폰 아래 탭 위 둥근 지구 단추(56px), 오른쪽 위 작은 AI 딱지 */
    '.kbl.dock{width:56px!important;height:56px!important;padding:0!important;border-radius:50%!important;right:14px;justify-content:center;background:radial-gradient(60% 60% at 50% 38%,#1B4C8F,#071733)!important;border:1px solid rgba(143,192,255,.55)!important;box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 4px rgba(27,100,218,.18)!important;backdrop-filter:none;-webkit-backdrop-filter:none}' +
    '.kbl.dock .kbt{display:none}.kbl.dock .kbo{width:44px!important;height:44px!important;border:0!important;box-shadow:none!important;background:none!important}.kbl.dock .kbo canvas{width:44px!important;height:44px!important}' +
    '.kbl.dock>i{position:absolute!important;top:-6px!important;right:-8px!important;margin:0!important;font-size:11px!important;padding:2px 7px!important}' +
    '.kbl.dock{transition:border-color .16s,box-shadow .16s,transform .22s ease-out}' +
    '@media (prefers-reduced-motion:reduce){.kbo{animation:none}.kbl.dock{transition:none}}' +
    '.kbp{position:fixed;z-index:1000;top:14px;right:14px;width:min(520px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;border-radius:24px;display:none;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
    '.kbp.on{display:block}' +
    '.kbp .chb{margin:0}.kbp .chh{display:none}' +
    '.kbp .chc{border-radius:24px}' +
    '.kbp .chc canvas{width:150px;height:150px}.kbp .chc canvas.sm{width:48px;height:48px}' +
    '.kbp .chc h4{font-size:20px}.kbp .chq button{font-size:13.5px;padding:8px 12px}' +
    '.kbp .cbw{max-height:calc(100vh - 290px)}' +
    '.kbp .cbh{padding-right:48px}.kbp .chc>i:first-child{right:58px!important}' +
    '.kbx{position:absolute;top:10px;right:12px;z-index:2;width:34px;height:34px;border-radius:50%;border:1px solid #47689C;background:#081A36;color:#EAF0F8;font:700 18px/1 "Pretendard Variable",sans-serif;cursor:pointer}' +
    '.kbp .cbh{padding-right:40px}' +
    '@media (max-width:760px){.kbp{inset:0;width:auto;max-height:none;height:100%;border-radius:0;background:#050F21}.kbp .chc{border-radius:0;min-height:100%;box-sizing:border-box}.kbp .cbw{max-height:calc(100vh - 260px)}}' +
    '@media print{.kbl,.kbp{display:none!important}}';
  document.head.appendChild(st);

  var L = document.createElement('button'); L.type = 'button'; L.className = 'kbl'; L.setAttribute('aria-label', '카봇(KAA BOT) 대화 열기');
  L.innerHTML = '<span class="kbo"><canvas width="160" height="160" data-r="0.44" data-k="2.2" aria-hidden="true"></canvas></span><span class="kbt">카봇(KAA BOT)<b>물어보기</b></span><i style="position:absolute;top:-13px;right:-10px;padding:2px 8px;border-radius:999px;background:linear-gradient(135deg,#A8D4FF,#CDBBFF);color:#0A1F44;box-shadow:0 0 0 1px rgba(255,255,255,.4);font-style:normal;font-weight:800;font-size:12.5px;line-height:1.3;white-space:nowrap">AI</i>';
  var P = document.createElement('div'); P.className = 'kbp'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', '카봇(KAA BOT)');
  P.innerHTML = '<button type="button" class="kbx" aria-label="닫기">×</button><section class="chb"></section>';

  function nav() { var n = document.querySelectorAll('nav.tbar'); for (var i = 0; i < n.length; i++) { var r = n[i].getBoundingClientRect(); if (r.width && getComputedStyle(n[i]).position !== 'fixed') return n[i]; } return null; }
  function place() {
    var n = innerWidth > 760 ? nav() : null;
    if (!n) {   // 폰: 떠 있는 구가 표 숫자를 가려(2026-12-12 사용자 지적) 제목 줄 아래 한 줄로
      var tb = document.querySelector('.topbar'), bn = document.querySelector('nav.tbar.bn');
      L.style.top = L.style.left = '';
      if (bn && innerWidth <= 760 && bn.getBoundingClientRect().height) {   // 폰 아래 탭 바로 위에 고정(스크롤해도 그 자리, 2026-12-12 사용자 지시)
        if (L.parentNode !== document.body) document.body.appendChild(L);
        L.classList.remove('mob', 'kin'); L.classList.add('dock'); document.documentElement.classList.add('kbdock');
        L.style.bottom = Math.max(0, innerHeight - bn.getBoundingClientRect().top) + 6 + 'px';
        later(60); return;
      }
      L.classList.remove('mob', 'dock'); document.documentElement.classList.remove('kbdock'); L.style.bottom = L.style.transform = ''; L.classList.add('kin');
      if (tb && L.previousElementSibling !== tb) tb.parentNode.insertBefore(L, tb.nextSibling);
      else if (!tb) L.classList.add('mob');
      return;
    }
    L.classList.remove('mob', 'kin', 'dock'); document.documentElement.classList.remove('kbdock'); L.style.bottom = L.style.transform = ''; if (L.parentNode !== document.body) document.body.appendChild(L);
    var r = n.getBoundingClientRect(), p = n.parentElement.getBoundingClientRect(), cs = getComputedStyle(n.parentElement);
    var right = p.right - parseFloat(cs.paddingRight || 0);
    var top = r.top + scrollY + (r.height - L.offsetHeight) / 2;
    if (right - L.offsetWidth < r.right + 8) { top = r.bottom + scrollY + 4; }   // 탭 줄이 꽉 차면 그 아래 오른쪽
    L.style.top = Math.round(top) + 'px'; L.style.left = Math.round(right - L.offsetWidth + scrollX) + 'px';
  }
  /* 폰: 화면이 멈춘 자리에서 단추가 글자(오른쪽 달성률 · 증감)를 가리면 아래 탭 바로 위 같은 띠 안의 빈 자리로 비켜섬(2026-12-27).
     모양과 기본 자리(오른쪽 끝)는 그대로이고, 오른쪽이 비면 제자리로 돌아온다. 움직이는 동안(스크롤 중)에는 옮기지 않는다 */
  var LT = 0;
  function later(ms) { clearTimeout(LT); LT = setTimeout(dodge, ms); }
  function dodge() {
    if (!L.classList.contains('dock') || P.classList.contains('on')) return;
    var W = 56, x0 = innerWidth - 14 - W, y0 = innerHeight - (parseFloat(L.style.bottom) || 0) - W, UP = 72, seen = [], T = [], x, y, e;
    L.style.pointerEvents = 'none';
    for (y = Math.max(2, y0 - UP - 6); y < y0 + W; y += 8) for (x = 4; x < innerWidth; x += 11) { e = document.elementFromPoint(x, y); if (e && seen.indexOf(e) < 0) seen.push(e); }
    L.style.pointerEvents = '';
    seen.forEach(function (el) {
      for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) {
        var g = document.createRange(); g.selectNodeContents(n); [].forEach.call(g.getClientRects(), function (r) { if (r.width > 1) T.push([r.left - 2, r.top + 3, r.right + 2, r.bottom - 3]); });   // 줄 높이 여백 3px씩은 글자가 아님
      }
    });
    var ov = function (r, l, t, R, b) { var w = Math.min(r[2], R) - Math.max(r[0], l), h = Math.min(r[3], b) - Math.max(r[1], t); return w > 0 && h > 0 ? w * h : 0; };
    var hit = function (l, t) {   // 둥근 단추(반지름 28px)와 오른쪽 위 AI 딱지가 덮는 글자 넓이
      var s = 0, cx = l + 28, cy = t + 28;
      T.forEach(function (r) { var dx = Math.max(r[0] - cx, 0, cx - r[2]), dy = Math.max(r[1] - cy, 0, cy - r[3]); if (dx * dx + dy * dy < 841) s += Math.max(6, ov(r, l, t, l + W, t + W)); else s += ov(r, l + 36, t - 7, l + W + 9, t + 14); });
      return s;
    };
    var base = hit(x0, y0), best = [x0, 0, base], cost = base ? 1000 + base : 0;
    if (base) for (var up = 0; up <= UP; up += 6) for (x = x0; x >= 14; x -= 6) { var h = hit(x, y0 - up), c = (h ? 1000 + h : 0) + (x0 - x + up) * .5; if (c < cost) { cost = c; best = [x, up, h]; } }
    if (best[2] > 24) best = [x0, 0];   // 어디에 두어도 글자를 가리는 빽빽한 표에서는 제자리에 둠(가운데로 가서 다른 숫자를 가리지 않게)
    L.style.transform = best[0] === x0 && !best[1] ? '' : 'translate(' + (best[0] - x0) + 'px,' + -best[1] + 'px)';
  }
  function open() {
    var C = window.__kaaChat || (window.__kaaChat = { open: false, msgs: [], draft: '', busy: false });
    C.open = false;   // 2026-12-18 사용자 지시: 단추를 누르면 소개 화면(대화 시작하기)부터, '대화 시작'을 눌러야 대화창
    P.classList.add('on'); L.style.visibility = 'hidden';
    var s = P.querySelector('section.chb'), n = document.createElement('section'); n.className = 'chb'; s.parentNode.replaceChild(n, s);   // 새 칸을 넣어 chat.js가 지금 상태로 다시 그리게
    setTimeout(function () { var i = P.querySelector('.cbf input'); if (i && matchMedia('(hover:hover)').matches) i.focus(); }, 60);
  }
  function close() { P.classList.remove('on'); L.style.visibility = ''; }
  L.addEventListener('click', open);
  P.addEventListener('click', function (e) { if (e.target.closest('.kbx')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P.classList.contains('on')) close(); });

  function start() {
    document.body.appendChild(L); document.body.appendChild(P);
    var c = document.createElement('script'); c.src = B + 'chat.js?v=1227b'; c.defer = true; c.onload = function () { if (window.__kaaGlobe) window.__kaaGlobe(L.querySelector('canvas')); }; document.body.appendChild(c);
    place(); addEventListener('resize', place); addEventListener('orientationchange', function () { setTimeout(place, 200); }); document.addEventListener('change', function () { setTimeout(place, 30); }); addEventListener('scroll', function () { later(160); }, { passive: true, capture: true }); document.addEventListener('click', function () { later(320); });
    setTimeout(place, 400); setTimeout(place, 1800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
