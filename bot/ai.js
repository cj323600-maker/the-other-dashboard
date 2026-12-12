/* KAA Bot 소형 AI(브라우저 안에서만 동작, 서버 · 비용 없음)
   규칙 봇이 답을 못 찾은 질문의 뜻을 문장 임베딩(multilingual-e5-small)으로 의도 예문과 맞춘다.
   질문 글은 바깥으로 보내지 않는다. 내려받는 것은 AI 모델 파일(약 120MB, 브라우저에 저장돼 다음부터는 바로 켜짐)뿐이다. */
(function () {
  'use strict';
  if (window.__kaaAI) return;
  var cs = document.currentScript, BASE = cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : 'bot/';
  var LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
  var A = window.__kaaAI = { state: 'off', pct: 0, start: start, match: match }, P = null, fe = null, IDX = null, V = null, N = 0, D = 384;
  /* PC는 정확도가 높은 큰 모델(e5-base, 약 280MB), 휴대폰 · 메모리 작은 기기는 작은 모델(e5-small, 약 120MB) */
  var BIG = !(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 4));
  A.big = BIG; A.th = { min: 0.90, sure: 0.925, mg: 0.012, top: 0.94, tmg: 0.025 };
  function fire() { try { window.dispatchEvent(new Event('kaa-ai')); } catch (e) {} }
  function start() {
    if (P) return P;
    A.state = 'loading'; A.pct = 0;
    P = Promise.all([import(LIB), fetch(BASE + (BIG ? 'ai_idxb.json' : 'ai_idx.json') + '?v=1213f').then(function (r) { if (!r.ok) throw 0; return r.json(); })]).then(function (x) {
      IDX = x[1]; D = IDX.d; if (IDX.th) A.th = IDX.th; var bin = atob(IDX.v); N = bin.length / D; V = new Int8Array(bin.length);
      for (var i = 0; i < bin.length; i++) V[i] = (bin.charCodeAt(i) << 24) >> 24;
      var last = 0;
      return x[0].pipeline('feature-extraction', IDX.m, { dtype: 'q8', progress_callback: function (p) {
        if (p && p.file && /onnx/.test(p.file) && p.progress != null) { var v = Math.floor(p.progress); if (v !== last && v % 5 === 0) { last = v; A.pct = v; fire(); } }
      } });
    }).then(function (f) { fe = f; return fe([(IDX.pre || '') + '준비'], { pooling: IDX.pool || 'mean', normalize: true }); }).then(function () { A.state = 'ready'; fire(); }, function () { A.state = 'fail'; fire(); });
    fire();
    return P;
  }
  /* 의도별 가장 높은 유사도 순 [{c: 표준 질문, s: 유사도}] */
  function match(text) {
    if (A.state !== 'ready') return Promise.resolve(null);
    return fe([(IDX.pre || '') + text], { pooling: IDX.pool || 'mean', normalize: true }).then(function (t) {
      var q = t.data, best = {}, i, k, s, o;
      for (i = 0; i < N; i++) { s = 0; o = i * D; for (k = 0; k < D; k++) s += V[o + k] * q[k]; s /= 127; var L = IDX.lab[i]; if (!(best[L] >= s)) best[L] = s; }
      return Object.keys(best).map(function (L) { return { c: IDX.items[L], s: best[L] }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 4);
    });
  }
})();
