// KAI 라이브 옥션 공용 선택 목록 옮겨 쌓기(2026-12-10). ntfy.sh 통로에 12시간 남아 있는 체크 · 해제 기록을 읽어 track/kai_sel.json에 더함(같은 번호 n은 한 번만).
// 자동 점검(.github/workflows/check.yml)이 10분마다 실행. 화면(KAI-Live-auction-dashboard. 선택 차량 탭)은 이 파일 + 통로 실시간을 합쳐 보여 줌.
// 기록 = {n, t:'sel', p:차량번호, on:1|0, d:체크한 날짜, c:체크할 때 값(차 정보만)}. 개인정보 항목은 받지 않음.
const fs = require('fs'), path = require('path');
const NT = 'kaa-kai-sel-3f81c0a2d94e7b65';
const F = path.join(__dirname, '..', 'track', 'kai_sel.json');
const S = (v, n) => String(v == null ? '' : v).slice(0, n);
const CK = { s: 30, m: 40, nm: 80, a: 20, o: 60, bl: 12 }, CN = ['y', 'km', 'f', 'b', 'st', 'p', 'md', 'lo', 'hi', 'n'];
function clean(e, ts) {
  // 2026-12-16 저장한 목록 {n, t:'snap', d, ps:[[차량번호, 체크한 날짜]]}
  if (e && e.t === 'snap' && e.n && Array.isArray(e.ps) && /^\d{4}-\d\d-\d\d$/.test(String(e.d || ''))) {
    const ps = e.ps.slice(0, 500).filter(x => Array.isArray(x) && x[0] && /^\d{4}-\d\d-\d\d$/.test(String(x[1] || ''))).map(x => [S(x[0], 16), x[1]]);
    return ps.length ? { n: S(e.n, 24), t: 'snap', d: e.d, ts: +ts || 0, ps } : null;
  }
  // 2026-12-17 저장한 목록 삭제 {n, t:'snapdel', sig:'저장일|차량번호,…', d}
  if (e && e.t === 'snapdel' && e.n && typeof e.sig === 'string' && /^\d{4}-\d\d-\d\d\|/.test(e.sig) && /^\d{4}-\d\d-\d\d$/.test(String(e.d || '')))
    return { n: S(e.n, 24), t: 'snapdel', sig: S(e.sig, 8000), d: e.d, ts: +ts || 0 };
  // 2026-12-22 KAI 결과 {n, t:'res', p, v:'sold'|'no'|'', sg:저장 목록 번호, d}
  if (e && e.t === 'res' && e.n && e.p && ['sold', 'no', ''].indexOf(e.v) >= 0 && /^\d{4}-\d\d-\d\d$/.test(String(e.d || ''))) return { n: S(e.n, 24), t: 'res', p: S(e.p, 16), v: e.v, sg: S(e.sg, 24), d: e.d, ts: +ts || 0 };
  if (!e || typeof e !== 'object' || e.t !== 'sel' || !e.n || !e.p || !/^\d{4}-\d\d-\d\d$/.test(String(e.d || ''))) return null;
  const r = { n: S(e.n, 24), t: 'sel', p: S(e.p, 16), on: e.on ? 1 : 0, d: e.d, ts: +ts || 0 };
  if (r.on && e.c && typeof e.c === 'object') {
    const c = {};
    Object.keys(CK).forEach(k => { if (e.c[k] != null && e.c[k] !== '') c[k] = S(e.c[k], CK[k]); });
    CN.forEach(k => { if (e.c[k] != null && isFinite(+e.c[k])) c[k] = +e.c[k]; });
    r.c = c;
  }
  return r;
}
(async () => {
  let log = { v: 1, ev: [] };
  try { log = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) {}
  const seen = {}; log.ev.forEach(e => { seen[e.n] = 1; });
  let txt = '';
  try { const r = await fetch(`https://ntfy.sh/${NT}/json?poll=1&since=all`); txt = await r.text(); } catch (e) { console.log('ntfy 읽기 실패', e.message); }
  // 2026-12-17: 중계 서버 저장소(Cloudflare KV) 기록도 합침(ntfy 하루 한도로 못 올라간 기록이 여기 있음)
  try { const r2 = await fetch('https://red-smoke-b900.cj323600.workers.dev/?ch=kai_sel&since=0'); if (r2.ok) { const j2 = await r2.json(); txt += '\n' + (j2.ev || []).map(e => JSON.stringify({ event: 'message', time: e.ts, message: JSON.stringify(e) })).join('\n'); } } catch (e) { console.log('저장소 읽기 실패', e.message); }
  let add = 0;
  txt.split('\n').forEach(l => { let m; try { m = JSON.parse(l); } catch (e) { return; } if (!m || m.event !== 'message') return;
    let d; try { d = JSON.parse(m.message); } catch (e) { return; } const r = clean(d, m.time); if (!r || seen[r.n]) return; seen[r.n] = 1; log.ev.push(r); add++; });
  log.ev.sort((a, b) => a.ts - b.ts); log.ev = log.ev.slice(-50000);
  if (add || !fs.existsSync(F)) { log.updated = new Date(Date.now() + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 19); fs.writeFileSync(F, JSON.stringify(log)); }
  console.log('KAI 선택 기록 추가', add, '건 · 전체', log.ev.length, '건');
})();
