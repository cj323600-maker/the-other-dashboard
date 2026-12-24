// 요청 리스트 기록 옮겨 쌓기(2026-12-07). ntfy.sh 통로에 12시간 남아 있는 기록을 읽어 track/req.json에 더함(같은 번호 n은 한 번만).
// 자동 점검(.github/workflows/check.yml)이 10분마다 실행. 화면(matching/request.html)은 이 파일 + 통로 실시간 구독을 합쳐 보여 줌.
const fs = require('fs'), path = require('path');
const NT = 'kaa-erp-req-626782b61f7fb4e8';
const F = path.join(__dirname, '..', 'track', 'req.json');
const TEAMS = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)', '경매운영', '회원운영', '전략기획', '대표이사', '소매판매', '경매지원', '공매사업TF', '수출사업', '차세대개발', '경영지원', '재무회계'];   // 2026-12-22 조직도 기준 추가(매칭테이블/tools/mt_org.py)
const S = (v, n) => String(v == null ? '' : v).slice(0, n);
function clean(e, ts) {
  if (!e || typeof e !== 'object' || !e.n || !e.id || (e.t !== 'add' && e.t !== 'upd') || TEAMS.indexOf(e.by) < 0) return null;
  if (e.t === 'add' && (TEAMS.indexOf(e.b) < 0 || !e.o)) return null;
  const r = { n: S(e.n, 24), t: e.t, id: S(e.id, 24), by: e.by, ts: +ts || 0 };
  if (e.t === 'add') { r.b = e.b; r.o = S(e.o, 60); r.m = S(e.m, 200); r.q = S(e.q, 20); r.d = S(e.d, 12); if (/^[PM]$/.test(e.k || '') && /^[A-Za-z0-9,]+$/.test(e.x || '')) { r.k = e.k; r.x = S(e.x, 800); } /* 2026-12-21: 출품처 묶음 · 차종 요청의 차대번호 목록 */ }
  else { if (typeof e.fs === 'string') r.fs = S(e.fs, 28); /* 2026-12-25: 누를 때 본 상태(늦게 올라온 옛 기록을 화면이 가려냄) */ if (e.s != null && ((+e.s >= 1 && +e.s <= 5) || (+e.s === 9 && e.by === '전략기획'))) r.s = +e.s; /* 2026-12-08: 5 = 미완료, 9 = 전략기획팀 기록 삭제 */ if (e.r != null && e.r !== '') r.r = S(e.r, 200); if (+e.s === 2 && e.k) { r.w = S(e.w, 20); r.k = S(e.k, 20); r.u = S(e.u, 4); if (e.c != null && isFinite(+e.c)) r.c = Math.max(0, Math.round(+e.c)); } /* 2026-12-10: 완료 기록 한 일 · 결과 종류 · 결과 수 */ if (r.s == null && r.r == null) return null; }
  return r;
}
(async () => {
  let log = { v: 1, ev: [] };
  try { log = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) {}
  const seen = {}; log.ev.forEach(e => { seen[e.n] = 1; });
  let txt = '';
  try { const r = await fetch(`https://ntfy.sh/${NT}/json?poll=1&since=all`); txt = await r.text(); } catch (e) { console.log('ntfy 읽기 실패', e.message); }
  // 2026-12-17: 중계 서버 저장소(Cloudflare KV) 기록도 합침(ntfy 하루 한도로 못 올라간 기록이 여기 있음)
  try { const r2 = await fetch('https://red-smoke-b900.cj323600.workers.dev/?ch=req&since=0'); if (r2.ok) { const j2 = await r2.json(); txt += '\n' + (j2.ev || []).map(e => JSON.stringify({ event: 'message', time: e.ts, message: JSON.stringify(e) })).join('\n'); } } catch (e) { console.log('저장소 읽기 실패', e.message); }
  let add = 0;
  txt.split('\n').forEach(l => { let m; try { m = JSON.parse(l); } catch (e) { return; } if (!m || m.event !== 'message') return;
    let d; try { d = JSON.parse(m.message); } catch (e) { return; } const r = clean(d, m.time); if (!r || seen[r.n]) return; seen[r.n] = 1; log.ev.push(r); add++; });
  log.ev.sort((a, b) => a.ts - b.ts); log.ev = log.ev.slice(-20000);
  if (add || !fs.existsSync(F)) { log.updated = new Date(Date.now() + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 19); fs.writeFileSync(F, JSON.stringify(log)); }
  console.log('요청 리스트 기록 추가', add, '건 · 전체', log.ev.length, '건');
})();
