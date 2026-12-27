// 규격 점검 자동 실행(node + playwright). 엔진은 check/layout.js(점검 화면과 같은 파일).
// 게시본: node check/layout_run.js <계기: push|schedule|workflow_dispatch|local>   → check/layout.json 에 기록
// 배포 전 느려짐 점검만: node check/speed.js                                  → 이 컴퓨터의 파일로 봄, 이상이 있으면 종료 코드 1
// 로컬 파일: node check/layout_run.js --files 이름=경로.html …                     → 화면에 결과만 출력(기록 안 함), 이상이 있으면 종료 코드 1
const fs = require('fs'), path = require('path');
const L = require('./layout.js'), SP = require('./speed.js');
const SRC = fs.readFileSync(path.join(__dirname, 'layout.js'), 'utf8');
let chromium;
try { ({chromium} = require('playwright')); } catch (e) { console.error('playwright 없음: npm i playwright && npx playwright install chromium'); process.exit(2); }

// 2026-12-28 01:39: 글꼴 배포 서버(jsdelivr)가 점검 컴퓨터를 막아 11개 화면을 재지 못함 → 화면이 부르는 Pretendard 1.3.9를 저장소에 둔 같은 판(check/font, npm 배포본)으로 내어 줌. 다른 판 · 다른 주소의 글꼴은 그대로 밖에서 받음
const FD = path.join(__dirname, 'font');
async function fontLocal(p) {
  await p.route(/\/pretendard@v?1\.3\.9\//, r => {
    const n = path.basename(new URL(r.request().url()).pathname), css = /dynamic-subset(\.min)?\.css$/.test(n), f = path.join(FD, css ? 'pretendardvariable-dynamic-subset.css' : n);
    if ((css && !/^pretendardvariable-/.test(n)) || !fs.existsSync(f)) return r.fallback();
    return r.fulfill({path: f, contentType: css ? 'text/css' : 'font/woff2', headers: {'access-control-allow-origin': '*'}});
  });
}

async function scanOne(browser, url, local) {
  const byW = [], again = new Set(), ft = {};
  for (const w of L.WIDTHS.slice()) await one(w);
  return L.summarize(byW);
  async function one(w) {
    const p = await browser.newPage({viewport: {width: w, height: L.hOf(w)}});
    try {
      if (local) await p.route(/^https?:/, r => (process.env.LAYOUT_NET && /fonts|jsdelivr|cdnjs|unpkg/.test(r.request().url())) ? r.continue() : r.abort());   // 로컬 파일: 바깥 요청 차단(LAYOUT_NET=1이면 글꼴은 받아 실제 글꼴로 점검)
      await fontLocal(p);
      await p.goto(url, {waitUntil: local ? 'domcontentloaded' : 'load', timeout: 60000});
      await p.waitForTimeout(3500);
      await p.addScriptTag({content: SRC});
      if (await p.evaluate(() => window.RLAYOUT.prep(window))) await p.waitForTimeout(2500);   // 2026-12-27: 회원사 분석 안쪽 두 화면까지
      const r = await p.evaluate(() => window.RLAYOUT.scanWindow(window));
      // 2026-12-27 23:39: 글꼴 배포 서버가 조각 일부를 돌려주지 않아(429 · 실패) 글자 폭이 달라진 것을 화면 이상 7건으로 센 일. 이상이 있고 못 받은 글꼴이 있으면 쉬었다가 세 번까지 다시 열어 봄
      if (!local) {
        const nf = await p.evaluate(() => { const F = [...document.fonts].filter(f => /pretendard/i.test(f.family)); return F.filter(f => f.status === 'error').length + (F.some(f => f.status === 'loaded') ? 0 : 1); });   // 글꼴 목록까지 못 받으면 1
        if (nf && L.summarize([{w, r}]).bad) {
          ft[w] = (ft[w] || 0) + 1;
          if (ft[w] <= 3) { await p.close().catch(() => {}); await new Promise(z => setTimeout(z, 4000 * ft[w])); return one(w); }
          byW.push({w, err: '글꼴 파일 ' + nf + '개를 받지 못해 규격을 재지 못함(글꼴 배포 서버가 돌려주지 않음)'}); await p.close(); return;
        }
      }
      byW.push({w, r});
    } catch (e) {   // 못 연 화면은 한 번만 다시 열어 봄(통신 · 점검 컴퓨터 지연), 두 번 다 실패하면 이유와 함께 이상으로 기록
      if (!again.has(w)) { again.add(w); await p.close().catch(() => {}); return one(w); }
      byW.push({w, err: String(e.message || e).slice(0, 120)}); }
    await p.close();
  }
}

(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch(args[0] === '--files' ? {args: ['--font-render-hinting=full']} : {});   // 2026-12-27: 배포 전 로컬 점검의 글자 폭을 GitHub 점검에 가깝게 맞춤(KAI · 포털 홈의 1,280px 넘침은 이 인자로 로컬에서도 나옴. 12/27 아침 주보 공매 표 2px 건은 이 인자로도 나오지 않아 게시 뒤 GitHub 점검을 꼭 확인)
  if (args[0] === '--files') {
    let bad = 0;
    for (const a of args.slice(1)) {
      const [nm, f] = a.includes('=') ? a.split(/=(.+)/) : [path.basename(a), a];
      const s = await scanOne(browser, 'file://' + path.resolve(f), true);
      bad += s.bad;
      console.log(`${nm}: ${s.bad ? '규격 이상 ' + s.bad + '건' : '이상 없음'}`);
      s.items.slice(0, 15).forEach(x => console.log('  - ' + x));
    }
    await browser.close();
    console.log(`규격 이상 합계 ${bad}`);
    process.exitCode = bad ? 1 : 0;
    return;
  }
  const trig = args[0] || 'local';
  const pages = [];
  const q = L.PAGES.slice();
  const worker = async () => { while (q.length) { const pg = q.shift(); const s = await scanOne(browser, L.H + pg[2] + (pg[2].includes('?') ? '&' : '?') + 'lc=1&t=' + Date.now(), false); pages.push({k: pg[0], name: pg[1], bad: s.bad, items: s.items.slice(0, 20)}); } };
  await Promise.all([worker(), worker(), worker()]);
  pages.sort((a, b) => L.PAGES.findIndex(x => x[0] === a.k) - L.PAGES.findIndex(x => x[0] === b.k));
  // 2026-12-27: 화면은 그대로인데 뒤에서 일을 많이 하는 문제(지구본 · 되풀이 받기 · 카봇 AI)도 같은 계기로 봄(check/speed.js). 점검 자체가 실패하면 건너뜀
  try { const sp = await SP.speed(browser); for (const k of Object.keys(sp)) { const p = pages.find(x => x.k === k); if (p) { p.bad += sp[k].length; p.items = sp[k].concat(p.items).slice(0, 20); } } } catch (e) { console.log('느려짐 점검 건너뜀', String(e.message || e).slice(0, 120)); }
  await browser.close();
  const c = {pages: pages.length, ok: pages.filter(p => !p.bad).length, bad: pages.filter(p => p.bad).length};
  const rec = {at: new Date().toISOString(), trigger: trig, widths: L.WIDTHS, c, pages};
  const fp = path.join(__dirname, 'layout.json');
  const old = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : {runs: []};
  const runs = (old.runs || []).concat([{at: rec.at, trigger: trig, c, bad: pages.filter(p => p.bad).map(p => p.name)}]).slice(-200);
  fs.writeFileSync(fp, JSON.stringify({latest: rec, runs}, null, 1));
  console.log(trig, JSON.stringify(c), pages.filter(p => p.bad).map(p => p.name + ' ' + p.bad + '건').join(', ') || '규격 이상 없음');
})();
