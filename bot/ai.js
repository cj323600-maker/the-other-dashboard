/* KAA Bot 소형 AI(브라우저 안에서만 동작, 서버 · 비용 없음)
   규칙 봇이 답을 못 찾은 질문의 뜻을 문장 임베딩(multilingual-e5-small)으로 의도 예문과 맞춘다.
   질문 글은 바깥으로 보내지 않는다. 내려받는 것은 AI 모델 파일(약 120MB, 브라우저에 저장돼 다음부터는 바로 켜짐)뿐이다. */
(function () {
  'use strict';
  if (window.__kaaAI) return;
  var cs = document.currentScript, BASE = cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : 'bot/';
  var LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
  var A = window.__kaaAI = { state: 'off', pct: 0, start: start, match: match }, P = null, fe = null, IDX = null, V = null, N = 0, D = 384, OUT = null;
  /* PC는 정확도가 높은 큰 모델(e5-base, 약 280MB), 휴대폰 · 메모리 작은 기기는 작은 모델(e5-small, 약 120MB) */
  var BIG = !(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 4));
  A.big = BIG; A.th = { min: 0.90, sure: 0.925, mg: 0.012, top: 0.94, tmg: 0.025 };
  function fire() { try { window.dispatchEvent(new Event('kaa-ai')); } catch (e) {} }
  /* 2026-12-27: 모델 준비와 계산을 별도 작업(worker)에서 함(화면을 연 뒤 AI를 준비하는 동안 단추가 1~2초씩 멈추던 것). 별도 작업을 만들 수 없거나 거기서 실패하는 브라우저는 전처럼 화면 쪽에서 계산한다 */
  var WSRC = 'let f;onmessage=async e=>{const d=e.data;try{if(d.m){let l=0;f=await(await import(d.lib)).pipeline("feature-extraction",d.m,{dtype:"q8",progress_callback:p=>{if(p&&p.file&&/onnx/.test(p.file)&&p.progress!=null){const v=Math.floor(p.progress);if(v!==l&&v%5===0){l=v;postMessage({p:v})}}}})}postMessage({i:d.i,v:(await f([d.t],d.o)).data})}catch(x){postMessage({i:d.i,e:String(x&&x.message||x)})}}';
  function opt() { return { pooling: IDX.pool || 'mean', normalize: true }; }
  function pct(v) { A.pct = v; fire(); }
  function inWorker(warm) {
    var w, wait = {}, n = 0, late = 0, u = URL.createObjectURL(new Blob([WSRC], { type: 'text/javascript' }));
    function done(k) { var x = wait[k]; delete wait[k]; if (x) clearTimeout(x[2]); return x; }
    function run(t, m) {   // 물음 하나는 10초까지만 기다림(답이 없으면 규칙 답을 그대로 쓰고, 두 번 이어서 답이 없으면 AI를 끔). 처음 준비는 모델을 받는 동안 기다림
      return new Promise(function (ok, no) { var k = ++n; wait[k] = [ok, no, m ? 0 : setTimeout(function () { if (done(k)) { no(new Error('시간 초과')); if (++late > 1) end('답 없음'); } }, 10000)]; w.postMessage({ i: k, t: t, o: opt(), m: m, lib: LIB }); });
    }
    function end(why) { if (w) w.terminate(); URL.revokeObjectURL(u); Object.keys(wait).forEach(function (k) { done(k)[1](new Error(why)); }); if (A.state === 'ready') { A.state = 'fail'; fire(); } }
    return new Promise(function (ok, no) {
      w = new Worker(u, { type: 'module' });   // 못 만들면 여기서 멈추고 화면 쪽으로 넘어감
      w.onmessage = function (e) { var d = e.data, x; if (d.p != null) { pct(d.p); return; } late = 0; x = done(d.i); if (x) { if (d.e) x[1](new Error(d.e)); else x[0](d.v); } };
      w.onerror = function (e) { end(e.message || '별도 작업 오류'); };
      run(warm, IDX.m).then(function () { URL.revokeObjectURL(u); A.how = '별도 작업'; ok(run); }, function (e) { end('준비 실패'); no(e); });
    });
  }
  function inPage(warm) {
    return import(LIB).then(function (T) {
      var last = 0;
      return T.pipeline('feature-extraction', IDX.m, { dtype: 'q8', progress_callback: function (p) {
        if (p && p.file && /onnx/.test(p.file) && p.progress != null) { var v = Math.floor(p.progress); if (v !== last && v % 5 === 0) { last = v; pct(v); } }
      } });
    }).then(function (f) { var run = function (t) { return f([t], opt()).then(function (r) { return r.data; }); }; return run(warm).then(function () { A.how = '화면'; return run; }); });
  }
  function own() {
    return fetch(BASE + (BIG ? 'ai_idxb.json' : 'ai_idx.json') + '?v=1213f').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (x) {
      IDX = x; D = IDX.d; if (IDX.th) A.th = IDX.th; var bin = atob(IDX.v), warm = (IDX.pre || '') + '준비'; N = bin.length / D; V = new Int8Array(bin.length);
      for (var i = 0; i < bin.length; i++) V[i] = (bin.charCodeAt(i) << 24) >> 24;
      return inWorker(warm).catch(function () { return inPage(warm); });
    }).then(function (run) { fe = run; });
  }
  /* 2026-12-27: 포털 안에서 열린 보고서는 바깥 창(같은 주소)의 AI를 함께 쓴다(모델이 창마다 한 벌씩 올라가 메모리를 두 배로 쓰던 것). 다른 주소에 묻힌 경우 · 바깥 AI가 없거나 실패한 경우는 이 창에서 직접 켠다 */
  function outer() {
    for (var w = window, i = 0; i < 5 && w !== w.parent; i++) { w = w.parent; try { if (w.__kaaAI || w.__kaaAiLoad || w.document.querySelector('script[src*="bot/chat.js"]')) return w; } catch (e) { return null; } }
    return null;
  }
  function borrow(w) {
    return new Promise(function (ok) {
      var n = 0, asked = 0;
      (function look() {
        try { if (!w.__kaaAI && w.__kaaAiLoad && !asked) { asked = 1; w.__kaaAiLoad(true); } if (w.__kaaAI) { ok(w.__kaaAI); return; } } catch (e) { ok(null); return; }
        if (++n > 40) ok(null); else setTimeout(look, 200);   // 8초 안에 바깥 카봇이 안 뜨면 직접 켬
      })();
    }).then(function (X) { return X ? X.start().then(function () { if (X.state !== 'ready') return false; OUT = X; A.th = X.th; A.how = '바깥 창'; return true; }) : false; });
  }
  function start() {
    if (P) return P;
    A.state = 'loading'; A.pct = 0;
    var w = outer();
    P = (w ? borrow(w).catch(function () { return false; }) : Promise.resolve(false)).then(function (y) { return y || own(); }).then(function () { A.state = 'ready'; fire(); }, function () { A.state = 'fail'; fire(); });
    fire();
    return P;
  }
  /* 의도별 가장 높은 유사도 순 [{c: 표준 질문, s: 유사도}] */
  function match(text) {
    if (A.state !== 'ready') return Promise.resolve(null);
    if (OUT) return OUT.match(text);
    return fe((IDX.pre || '') + text).then(function (q) {
      var best = {}, i, k, s, o;
      for (i = 0; i < N; i++) { s = 0; o = i * D; for (k = 0; k < D; k++) s += V[o + k] * q[k]; s /= 127; var L = IDX.lab[i]; if (!(best[L] >= s)) best[L] = s; }
      return Object.keys(best).map(function (L) { return { c: IDX.items[L], s: best[L] }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 4);
    }, function () { return null; });
  }
})();
