/* KAA Bot 문장 AI(브라우저 안에서만 동작, 서버 · 요금 없음) · 2026-12-13
   LG EXAONE 3.5 2.4B(한국어 모델)를 이 기기 브라우저에서 돌려, 규칙 봇이 찾은 [조회 결과]를 자연스러운 답 문장으로 바꾼다.
   숫자는 조회 결과에 있는 것만 쓰게 하고, 화면에 올리기 전에 검사한다(check). 검사를 통과하지 못하면 문장 없이 조회 결과만 보인다.
   질문 글은 바깥으로 보내지 않는다. 내려받는 것은 모델 파일(q4f16 약 1.7GB, 한 번 받으면 브라우저에 저장)뿐이다. 2.4GB인 q4 파일은 브라우저 한도(2GB)를 넘어 쓰지 않는다.
   그래픽 기능(WebGPU + fp16)이 있는 기기에서만 켠다. 없는 기기는 받지 않고 기존 답(규칙 + 뜻 맞추기 AI)만 쓴다.
   CPU(wasm)로는 2.4B 모델이 브라우저 메모리 한도(약 4GB)를 넘어 돌지 않는다(2026-12-13 시험). */
(function () {
  'use strict';
  if (window.__kaaLLM) return;
  var MODEL = 'onnx-community/EXAONE-3.5-2.4B-Instruct';
  var LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
  var L = window.__kaaLLM = { state: 'off', pct: 0, device: '', start: start, write: write, check: check, SYS: '' }, W = null, P = null, SEQ = 0, CB = {};
  function fire() { try { window.dispatchEvent(new Event('kaa-ai')); } catch (e) {} }
  var WORKER = [
    "let gen=null, TS=null;",
    "async function pickDevice(o){ if(o&&o.device) return {device:o.device, dtype:o.dtype||'q4f16'}; try{ if(self.navigator&&navigator.gpu){ const a=await navigator.gpu.requestAdapter(); if(a&&a.features&&a.features.has('shader-f16')) return {device:'webgpu', dtype:'q4f16'}; } }catch(e){} return null; }",
    "self.onmessage=async(e)=>{ const m=e.data;",
    " if(m.type==='load'){ try{ const d=await pickDevice(m.opt); if(!d){ self.postMessage({type:'nogpu'}); return; } const T=await import(m.lib); TS=T.TextStreamer; T.env.allowLocalModels=false; let last=-1, tot={}, got={};",
    "   const prog=(p)=>{ if(p&&p.file&&p.total){ tot[p.file]=p.total; got[p.file]=p.loaded||0; let a=0,b=0; for(const k in tot){a+=got[k];b+=tot[k];} const v=Math.floor(a*100/Math.max(b,1)); if(v!==last){last=v; self.postMessage({type:'prog',pct:v});} } };",
    "   gen=await T.pipeline('text-generation', m.model, {device:d.device, dtype:d.dtype, progress_callback:prog});",
    "   self.postMessage({type:'ready', device:d.device+' '+d.dtype}); }catch(err){ self.postMessage({type:'fail', msg:String(err&&err.message||err)}); } return; }",
    " if(m.type==='gen'){ try{ let acc=''; const st=new TS(gen.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:(t)=>{acc+=t; self.postMessage({type:'tok',id:m.id,text:acc});}});",
    "   const o=await gen([{role:'system',content:m.sys},{role:'user',content:m.user}],{max_new_tokens:m.max||160,do_sample:false,repetition_penalty:1.05,streamer:st});",
    "   self.postMessage({type:'done',id:m.id,text:o[0].generated_text.at(-1).content}); }catch(err){ self.postMessage({type:'done',id:m.id,text:'',err:String(err)}); } }",
    "};"
  ].join('\n');
  function start() {
    if (P) return P;
    L.state = 'loading'; L.pct = 0;
    P = new Promise(function (ok) {
      try { W = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })), { type: 'module' }); }
      catch (e) { L.state = 'fail'; fire(); ok(); return; }
      W.onmessage = function (e) {
        var m = e.data;
        if (m.type === 'prog') { if (m.pct !== L.pct) { L.pct = m.pct; if (m.pct % 2 === 0) fire(); } return; }
        if (m.type === 'ready') { L.state = 'ready'; L.device = m.device; fire(); ok(); return; }
        if (m.type === 'fail') { L.state = 'fail'; L.err = m.msg; fire(); ok(); return; }
        if (m.type === 'nogpu') { L.state = 'nogpu'; fire(); ok(); return; }
        var c = CB[m.id]; if (!c) return;
        if (m.type === 'tok' && c.tok) c.tok(m.text);
        if (m.type === 'done') { delete CB[m.id]; c.done(m.text || ''); }
      };
      W.onerror = function () { L.state = 'fail'; fire(); ok(); };
      var O = window.__kaaLLMOpt || null;   // 점검용: 작은 모델 · 장치 지정
      W.postMessage({ type: 'load', lib: LIB, model: (O && O.model) || MODEL, opt: O });
    });
    fire();   // P를 먼저 정한 뒤 알린다(알림 → 다시 그리기 → start 되풀이 방지)
    return P;
  }
  /* 답 문장 쓰기: 조회 결과(ctx) 안의 숫자 · 판정만 쓰게 지시. 반환 = 검사를 통과한 문장 또는 null */
  var SYS = L.SYS = '당신은 코오롱오토옥션 사내 정보 AI다. 사용자 질문에 [조회 결과]만 근거로 한국어 1~3문장으로 답한다.\n' +
    '규칙: ① 숫자는 [조회 결과]에 적힌 그대로 단위와 함께 옮기고 새로 계산 · 반올림 · 합산하지 않는다. ② 달성 · 미달 · 증가 · 감소 같은 판정은 [조회 결과]에 적힌 말만 쓴다. ' +
    '③ 칭찬 · 평가 · 추측 · 전망 · 원인 설명을 지어내지 않는다. ④ "네" · "아니요"로 시작하지 않는다. ⑤ 정중한 업무체(~습니다)로 쓰고 인사말은 쓰지 않는다. ⑥ [조회 결과]에 답이 없으면 "게시 자료에서 찾지 못했습니다."라고만 쓴다.';
  var CHAIN = Promise.resolve();
  function write(q, ctx, onTok) {
    if (L.state !== 'ready' || !W) return Promise.resolve(null);
    var r = CHAIN.then(function () { return write1(q, ctx, onTok); }); CHAIN = r.catch(function () {}); return r;
  }
  function write1(q, ctx, onTok) {
    var id = ++SEQ;
    return new Promise(function (ok) {
      var to = setTimeout(function () { delete CB[id]; ok(null); }, 90000);
      CB[id] = { tok: onTok, done: function (t) { clearTimeout(to); var c = clean(t), g = check(c, ctx, q); L.last = { raw: t, text: c, ok: g }; ok(g ? c : null); } };
      W.postMessage({ type: 'gen', id: id, sys: SYS, user: '[조회 결과]\n' + ctx + '\n\n[질문] ' + q, max: 160 });
    });
  }
  /* 검사: 조회 결과에 없는 숫자 · 평가어 · 판정 모순 · 지나친 길이가 있으면 버린다 */
  var BAD = /상당히|활발|뛰어|훌륭|좋은 성과|우수|아쉽|안타깝|긍정적|부정적|호조|부진|기대됩니다|예상됩니다|것으로 보입니다|노력하겠|감사합니다|안녕하세요|추정됩니다|것 같습니다|추세|경향|의미합니다|나타나고|점진적|특히|따라서|이는 |다소|약 \d|\*\*|다음과 같습니다|명시되어 있지|제공하기 어렵|작품/;
  /* 평가어가 든 문장 · 앞머리 "네," 같은 대답 말은 그 부분만 뺀다 */
  function clean(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim().replace(/^(네|예|아니요|아니오)[,.\s]+/, '').replace(/(\d)\.(\d)/g, '$1\u00a7$2');   // 소수점은 문장 끝이 아님
    var ss = t.match(/[^.!?]+[.!?]?/g) || []; ss = ss.map(function (x) { return x.trim(); }).filter(function (x) { return x && !BAD.test(x); });
    return ss.join(' ').replace(/\u00a7/g, '.').trim();
  }
  L.clean = clean;
  function nums(s) { return (s.match(/\d[\d,]*(\.\d+)?/g) || []).map(function (x) { return x.replace(/,/g, ''); }); }
  /* 숫자가 나온 줄이 질문 낱말을 담고 있는지(다른 항목 숫자를 옮겨 쓰는 실수 방지). 질문 낱말이 없거나 첫 3줄이면 통과 */
  var STOP = /^(얼마|얼마야|몇|몇대|몇명|어때|어땠어|알려줘|요즘|이번|지난|최근|가격|현황|비교|비교해줘|결과|총|대|있어|되나|되|나가|많이|채웠나|남았어|달성했어|들어왔어|어디야|이랑|작년이랑|해줘)$/;
  function keys(q) { return (String(q || '').match(/[가-힣A-Za-z]{2,}/g) || []).map(function (w) { return w.replace(/(은|는|이|가|을|를|에|로|으로|의|도|만|랑|이랑|하고|에서)$/, ''); }).filter(function (w) { return w.length >= 2 && !STOP.test(w); }); }
  function near(t, ctx, q) {
    var K = keys(q); if (!K.length) return true;
    var lines = ctx.split('\n'), tn = nums(t);
    for (var i = 0; i < tn.length; i++) {
      var n = tn[i], hit = false, any = false;
      for (var j = 0; j < lines.length; j++) {
        if (nums(lines[j]).indexOf(n) < 0) continue; any = true;
        if (j < 4 || K.some(function (k) { return lines[j].indexOf(k) >= 0; })) { hit = true; break; }
      }
      if (any && !hit) return false;
    }
    /* 첫 줄(답의 제목 줄)에 숫자가 있고 질문 낱말과 겹치면, 문장은 그 숫자를 하나 이상 써야 한다(제목 숫자를 두고 다른 숫자를 답으로 쓰는 실수 방지) */
    var h = lines[0] || '', hn = nums(h);
    if (hn.length && K.some(function (k) { return h.indexOf(k) >= 0; }) && !hn.some(function (n) { return tn.indexOf(n) >= 0; })) return false;
    return true;
  }
  L.near = near;
  function check(t, ctx, q) {
    if (q != null && !near(t, ctx, q)) return false;
    t = String(t || '').trim(); if (t.length < 8 || t.length > 420) return false;
    if (BAD.test(t) || /^(네|예|아니요|아니오)\b|^(네|예|아니요|아니오)[,.\s]/.test(t)) return false;
    if (/게시 자료에서 찾지 못했습니다/.test(t)) return false;
    var cn = {}; nums(ctx).forEach(function (n) { cn[n] = 1; cn[String(+n)] = 1; });
    var tn = nums(t); if (!tn.length) return false;
    for (var i = 0; i < tn.length; i++) { var n = tn[i]; if (!cn[n] && !cn[String(+n)] && !(+n >= 1 && +n <= 12 && /\d+\s*월/.test(t)) && !(+n === 2026 || +n === 2025 || +n === 2024)) return false; }
    if (/미달/.test(ctx) && !/달성/.test(ctx.replace(/미달/g, '')) && /달성했|달성하였|목표를 넘/.test(t)) return false;
    if (/달성(되었|됐|했|하였|되어)|목표를 (넘|채웠)/.test(t) && !/(^|[^미])달성(?!률)/.test(ctx.replace(/목표 달성률|달성률/g, ''))) return false;   // 조회 결과에 '달성' 판정이 없으면 달성했다고 쓰지 못함
    if (/미달|채우지 못/.test(t) && !/미달|▼|부족/.test(ctx)) return false;
    if (/달성/.test(ctx.replace(/미달/g, '')) && !/미달/.test(ctx) && /미달/.test(t)) return false;
    if (/▼|감소|하락/.test(ctx) && !/▲|증가|상승|\+/.test(ctx) && /(증가|늘었|늘어|상승)/.test(t)) return false;
    if (/▲|증가|상승/.test(ctx) && !/▼|감소|하락/.test(ctx) && /(감소|줄었|줄어|하락)/.test(t)) return false;
    return true;
  }
})();
