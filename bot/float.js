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
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = B + 'chat.css'; document.head.appendChild(css);
  var st = document.createElement('style');
  st.textContent =
    '.kbl{position:absolute;z-index:40;display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 14px 0 12px;border-radius:999px;border:1px solid #2A5250;background:linear-gradient(135deg,#0E3A3A,#06201F);color:#E3F1EE;font:700 14px "Pretendard Variable",sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);white-space:nowrap}' +
    '.kbl i{width:11px;height:11px;border-radius:2px;background:linear-gradient(135deg,#7CC4FF,#2F7BF5);transform:rotate(45deg);flex:none}' +
    '.kbl b{color:#3DD6A0;font-weight:800}' +
    '.kbl:hover{border-color:#3DD6A0}' +
    '.kbl.mob{position:fixed;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));height:40px;padding:0 13px;z-index:55;font-size:13.5px}.kbl.mob b{display:none}' +
    '.kbp{position:fixed;z-index:1000;top:14px;right:14px;width:min(520px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;border-radius:24px;display:none;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
    '.kbp.on{display:block}' +
    '.kbp .chb{margin:0}.kbp .chh{display:none}' +
    '.kbp .chc{border-radius:24px}' +
    '.kbp .chc canvas{width:120px;height:120px}.kbp .chc canvas.sm{width:34px;height:34px}' +
    '.kbp .chc h4{font-size:20px}.kbp .chq button{font-size:13.5px;padding:8px 12px}' +
    '.kbp .cbw{max-height:calc(100vh - 290px)}' +
    '.kbx{position:absolute;top:10px;right:12px;z-index:2;width:34px;height:34px;border-radius:50%;border:1px solid #3F6A66;background:#06201F;color:#E3F1EE;font:700 18px/1 "Pretendard Variable",sans-serif;cursor:pointer}' +
    '.kbp .cbh{padding-right:40px}' +
    '@media (max-width:760px){.kbp{inset:0;width:auto;max-height:none;height:100%;border-radius:0;background:#031212}.kbp .chc{border-radius:0;min-height:100%;box-sizing:border-box}.kbp .cbw{max-height:calc(100vh - 260px)}}' +
    '@media print{.kbl,.kbp{display:none!important}}';
  document.head.appendChild(st);

  var L = document.createElement('button'); L.type = 'button'; L.className = 'kbl'; L.setAttribute('aria-label', 'KAA Bot 대화 열기');
  L.innerHTML = '<i></i>KAA Bot <b>물어보기</b>';
  var P = document.createElement('div'); P.className = 'kbp'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'KAA Bot');
  P.innerHTML = '<button type="button" class="kbx" aria-label="닫기">×</button><section class="chb"></section>';

  function nav() { var n = document.querySelectorAll('nav.tbar'); for (var i = 0; i < n.length; i++) { var r = n[i].getBoundingClientRect(); if (r.width && getComputedStyle(n[i]).position !== 'fixed') return n[i]; } return null; }
  function place() {
    var n = innerWidth > 760 ? nav() : null;
    if (!n) { L.classList.add('mob'); L.style.top = L.style.left = ''; return; }
    L.classList.remove('mob');
    var r = n.getBoundingClientRect(), p = n.parentElement.getBoundingClientRect(), cs = getComputedStyle(n.parentElement);
    var right = p.right - parseFloat(cs.paddingRight || 0);
    var top = r.top + scrollY + (r.height - L.offsetHeight) / 2;
    if (right - L.offsetWidth < r.right + 8) { top = r.bottom + scrollY + 4; }   // 탭 줄이 꽉 차면 그 아래 오른쪽
    L.style.top = Math.round(top) + 'px'; L.style.left = Math.round(right - L.offsetWidth + scrollX) + 'px';
  }
  function open() {
    var C = window.__kaaChat || (window.__kaaChat = { open: false, msgs: [], draft: '', busy: false });
    if (!C.open) C.open = true;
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
    var c = document.createElement('script'); c.src = B + 'chat.js'; c.defer = true; document.body.appendChild(c);
    place(); addEventListener('resize', place); document.addEventListener('change', function () { setTimeout(place, 30); });
    setTimeout(place, 400); setTimeout(place, 1800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
