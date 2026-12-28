// 느려짐 점검(2026-12-27): 화면은 그대로인데 뒤에서 일을 많이 하는 문제를 잡음. layout_run.js(GitHub 자동 점검)가 화면 규격 점검 뒤에 부르고, 찾은 것은 그 화면의 "규격 이상"에 더해 check/layout.json에 남김.
//   ① 카봇 지구본: 닫힌 대화 창 안의 지구본을 그리거나 초당 35번 넘게 그림, 보이는 지구본이 멈춤
//   ② 포털 홈: 켜 둔 동안 바뀌지 않은 보고서를 통째로 다시 받음, 보이지 않는 탭에서도 점검이 돎, 회선이 잠깐 끊긴 것을 보고서 경고로 띄움
//   ③ 카봇 AI: 준비 · 계산이 화면 쪽에서 돌아 단추가 멈춤, 포털 안에서 연 보고서가 AI를 한 벌 더 올림(모델은 받지 않고 빈 모델로 길만 확인)
// 배포 전 이 컴퓨터의 파일로: node check/speed.js [저장소들이 있는 폴더, 기본 /home/user] [the-other-dashboard 폴더, 기본 이 파일이 있는 저장소]
const H = 'https://cj323600-maker.github.io/';
const STUB = 'data:text/javascript,' + encodeURIComponent('export async function pipeline(){return async()=>({data:new Float32Array(768)})}');
const REP = /\/(Daily-dashboard|week-dashboard|Month-dashboard|Country-dashboard|Auction-dashboard|Matching-dashboard|the-other-dashboard\/(?:market|kmarket))\/(?:index\.html)?\?t=/;

async function speed(browser, route) {
  const out = {};   // {화면 열쇠: [글, …]}
  const add = (k, t) => { (out[k] = out[k] || []).push(t); };
  const once = async (k, f) => { for (let i = 0; ; i++) { const p = await browser.newPage({viewport: {width: 1526, height: 678}}); try { if (route) await route(p); const L = await f(p); if (!L.length || i) { L.forEach(t => add(k, t)); return; } } catch (e) { if (i) { console.log('느려짐 점검을 못 함(' + k + '): ' + String(e.message || e).slice(0, 120)); return; } } finally { await p.close().catch(() => {}); } } };   // 이상 · 실패는 한 번 더 보고 두 번 다 같을 때만 남김
  // ① 지구본
  for (const [k, u] of [['daily', 'Daily-dashboard/'], ['portal', 'the-other-dashboard/']]) await once(k, async p => {
    await p.addInitScript(() => { const P = CanvasRenderingContext2D.prototype, o = P.clearRect; P.clearRect = function () { this.canvas.__n = (this.canvas.__n || 0) + 1; return o.apply(this, arguments); }; });
    await p.goto(H + u + '?lc=1&t=' + Date.now(), {waitUntil: 'load', timeout: 60000});
    await p.waitForFunction(() => [...document.querySelectorAll('canvas')].some(c => c.__on), null, {timeout: 30000}); await p.waitForTimeout(3000);
    const R = await p.evaluate(async () => { const C = [...document.querySelectorAll('canvas')].filter(c => c.__on), a = C.map(c => c.__n || 0), t = performance.now(); await new Promise(r => setTimeout(r, 3000)); const s = (performance.now() - t) / 1000;
      return C.map((c, i) => { const r = c.getBoundingClientRect(); return {n: ((c.__n || 0) - a[i]) / s, on: !!c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight}; }); });
    const L = [];
    R.forEach(x => { if (!x.on && x.n > 1) L.push('느려짐: 보이지 않는 카봇 지구본을 초당 ' + Math.round(x.n) + '번 그림'); else if (x.on && x.n > 35) L.push('느려짐: 카봇 지구본을 초당 ' + Math.round(x.n) + '번 그림(20번이면 충분)'); else if (x.on && !x.n) L.push('카봇 지구본이 멈춤'); });
    return L;
  });
  // ② 포털 되풀이 받기
  await once('portal', async p => {
    const G = [], L = []; p.on('request', r => { if (REP.test(r.url())) G.push(r.method()); });
    await p.clock.install(); await p.goto(H + 'the-other-dashboard/?lc=1', {waitUntil: 'load', timeout: 60000});
    await p.waitForFunction(() => window.RCHECK && document.querySelector('.cban.ok,.cban.bad'), null, {timeout: 60000}); await p.waitForTimeout(1500);
    const first = G.splice(0).filter(m => m === 'GET').length; if (first > 11) L.push('느려짐: 홈을 열 때 보고서 8개를 ' + first + '번 받음');   // 여는 사이 새로 게시된 것 3개까지는 봐줌
    await p.clock.fastForward(10 * 60000 + 1000); await p.waitForTimeout(8000);
    const A = G.splice(0), g = A.filter(m => m === 'GET').length; if (g > 3) L.push('느려짐: 켜 둔 홈이 10분마다 바뀌지 않은 보고서를 다시 받음(' + g + '개)'); if (!A.length) L.push('켜 둔 홈의 10분 점검이 돌지 않음');
    const vis = v => p.evaluate(v => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => !v}); document.dispatchEvent(new Event('visibilitychange')); }, v), was = await p.$('.cban.ok'), cut = r => r.abort();
    await vis(false); await p.route(REP, cut);   // 덮어 둔 노트북: 숨은 채 날이 바뀌고(2026-12-28: 자정에 숨은 탭이 보고서를 모두 다시 받던 것. 점검이 도는 시각에 따라 걸리고 안 걸리던 것을 늘 자정을 넘기게 함), 다시 열린 순간에는 회선이 아직 없음
    await p.clock.fastForward(await p.evaluate(() => { const n = new Date(); return Math.max(10 * 60000 + 1000, new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 11) - n); })); await p.waitForTimeout(4000); if (G.length) L.push('느려짐: 보이지 않는 탭에서도 보고서 점검이 돎(' + G.length + '번 요청)');
    await vis(true); await p.waitForTimeout(4000); if (was && await p.$('.cban.bad')) L.push('회선이 잠깐 끊긴 것을 홈에 보고서 점검 경고로 띄움');
    await p.unroute(REP, cut); G.length = 0; await p.clock.fastForward(21000); await p.waitForTimeout(6000); if (!G.length) L.push('회선이 돌아와도 홈의 점검이 바로 돌지 않음');
    return L;
  });
  // ③ AI 준비 길: 포털 주소에 #daily를 붙여 바로 연 상태에서 두 창의 AI를 함께 켬
  await once('portal', async p => {
    await p.route(/huggingface\.co|hf\.co|transformers/, r => r.abort());   // 진짜 모델은 받지 않음
    await p.addInitScript(s => { const o = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m) { if (m && m.lib) m.lib = s; return o.apply(this, arguments); }; }, STUB);
    await p.goto(H + 'the-other-dashboard/?lc=1#daily', {waitUntil: 'load', timeout: 60000});
    let f; for (let i = 0; i < 100 && !(f = p.frames().find(x => /\/Daily-dashboard\//.test(x.url()))); i++) await p.waitForTimeout(200);
    if (!f) throw new Error('일간보고 창 없음');
    const go = w => w.waitForFunction(() => window.__kaaBotAnswer, null, {timeout: 40000}).then(() => w.evaluate(() => { const B = [...document.scripts].map(s => s.src).find(s => /bot\/chat\.js/.test(s)).replace(/chat\.js.*$/, ''); return window.__kaaAiLoad ? window.__kaaAiLoad(true) : new Promise(ok => { const s = document.createElement('script'); s.src = B + 'ai.js'; s.onload = () => { window.__kaaAI.start(); ok(); }; document.head.appendChild(s); }); }));
    await Promise.all([go(p), go(f)]); const st = w => w.waitForFunction(() => window.__kaaAI && /ready|fail/.test(window.__kaaAI.state), null, {timeout: 40000}).then(() => w.evaluate(() => window.__kaaAI.state + ' ' + (window.__kaaAI.how || '')));
    const [a, b] = await Promise.all([st(p), st(f)]), L = [];
    if (a !== 'ready 별도 작업') L.push('느려짐: 카봇 AI 준비가 별도 작업에서 돌지 않음(' + a.trim() + ')'); if (b !== 'ready 바깥 창') L.push('느려짐: 포털 안에서 연 보고서가 카봇 AI를 한 벌 더 올림(' + b.trim() + ')');
    return L;
  });
  return out;
}
module.exports = {speed};

if (require.main === module) (async () => {
  const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
  const home = process.argv[2] || '/home/user', tod = path.resolve(process.argv[3] || path.join(__dirname, '..'));
  const T = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml'};
  const route = p => p.route('**/*', r => { const u = new URL(r.request().url()); if (u.protocol === 'data:' || u.protocol === 'blob:') return r.continue(); if (u.host !== 'cj323600-maker.github.io') return r.abort(); const q = decodeURIComponent(u.pathname).split('/').filter(Boolean); let f = path.join(q[0] === 'the-other-dashboard' ? tod : path.join(home, (q[0] || '').toLowerCase()), ...q.slice(1)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) return r.fulfill({status: 404, body: ''}); return r.fulfill({body: r.request().method() === 'HEAD' ? '' : fs.readFileSync(f), headers: {'content-type': T[path.extname(f)] || 'application/octet-stream', 'last-modified': fs.statSync(f).mtime.toUTCString(), 'access-control-allow-origin': '*'}}); });
  const b = await chromium.launch({proxy: {server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1'}}), o = await speed(b, route); await b.close();   // 바깥으로 나가는 길을 막음
  const n = Object.values(o).reduce((a, x) => a + x.length, 0); Object.entries(o).forEach(([k, L]) => L.forEach(t => console.log(k, '|', t))); console.log('느려짐 이상', n + '건'); process.exit(n ? 1 : 0);
})();
