// 요청 리스트 기록 옮겨 쌓기(2026-12-07). ntfy.sh 통로에 12시간 남아 있는 기록을 읽어 track/req.json에 더함(같은 번호 n은 한 번만).
// 자동 점검(.github/workflows/check.yml)이 10분마다 실행. 화면(matching/request.html)은 이 파일 + 통로 실시간 구독을 합쳐 보여 줌.
const fs = require('fs'), path = require('path');
const NT = 'kaa-erp-req-626782b61f7fb4e8';
const F = path.join(__dirname, '..', 'track', 'req.json');
const TEAMS = ['출품영업', 'FC', '법인영업', '플랫폼매입', '코오롱인증중고차(시너지)', '경매운영', '회원운영', '전략기획', '대표이사', '소매판매', '경매지원', '공매사업TF', '수출사업', '차세대개발', '경영지원', '재무회계'];   // 2026-12-22 조직도 기준 추가(매칭테이블/tools/mt_org.py)
const S = (v, n) => String(v == null ? '' : v).slice(0, n);
// 2026-12-25 5차 시험: 차마다 적은 결과(cv 결과 한 글자 · cp 희망가 · cr 거절 사유)와 진행 대수(pt) · 받은 정보(gt)도 보관(서버가 끊긴 동안 화면이 이 파일로 보여 줄 때 결과가 사라져 보이던 것)
const MAP = (o, f) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const r = {}; let k = 0; for (const i in o) { if (!/^\d{1,3}$/.test(i)) continue; const v = f(o[i]); if (v == null || v === '') continue; r[i] = v; if (++k >= 400) break; } return k ? r : null; };
const HID = v => S(v, 60).replace(/\d[\d\- ]{6,}\d/g, '[번호]').replace(/\S+@\S+/g, '[메일]');
// 2026-12-27: 확보 대수 {차종: 대수}를 글자로 바꿔 '[object Object]'로 남던 것 → 차종 60개까지 숫자로 보관
const GT = o => { if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const r = {}; let k = 0; for (const i in o) { const v = Math.round(+o[i]); if (!isFinite(v) || v < 0 || v > 9999 || /[<>"'`]/.test(i)) continue; r[HID(i).slice(0, 40)] = v; if (++k >= 60) break; } return k ? r : null; };
const CAR = (e, r) => { const cv = MAP(e.cv, v => /^[a-z]$/.test(v) ? v : null), cp = MAP(e.cp, v => isFinite(+v) && +v > 0 ? Math.round(+v) : null), cr = MAP(e.cr, HID); if (cv) r.cv = cv; if (cp) r.cp = cp; if (cr) r.cr = cr; if (typeof e.v === 'string' && /^[\d,]+$/.test(e.v)) r.v = S(e.v, 1500); if (e.pt != null && isFinite(+e.pt)) r.pt = Math.max(0, Math.round(+e.pt)); const gt = GT(e.gt); if (gt) r.gt = gt; };
function clean(e, ts) {
  if (!e || typeof e !== 'object' || !e.n || !e.id || (e.t !== 'add' && e.t !== 'upd') || TEAMS.indexOf(e.by) < 0) return null;
  if (e.t === 'add' && (TEAMS.indexOf(e.b) < 0 || !e.o)) return null;
  if (![e.n, e.id].every(v => /^[\w-]{1,40}$/.test(String(v)))) return null;   // 2026-12-27: 영문 · 숫자 · _ · - 밖의 글자가 섞인 번호는 화면에서 코드로 읽힐 수 있어 받지 않음
  const r = { n: S(e.n, 40), t: e.t, id: S(e.id, 40), by: e.by, ts: +ts || 0 };
  if (e.t === 'add') { r.b = e.b; r.o = S(e.o, 60); r.m = S(e.m, 200); r.q = S(e.q, 20); r.d = S(e.d, 12); if (/^[PM]$/.test(e.k || '') && /^[A-Za-z0-9,]+$/.test(e.x || '')) { r.k = e.k; r.x = S(e.x, 6000); } /* 2026-12-21: 출품사 묶음 · 차종 요청의 차대번호 목록. 2026-12-25: 800자에서 잘려 45대까지만 남던 것 → 254대까지 */ if (typeof e.rv === 'string' || typeof e.rv === 'number') r.rv = S(e.rv, 60); if (e.of) r.of = S(e.of, 24); }
  else { if (typeof e.fs === 'string') r.fs = S(e.fs, 28); /* 2026-12-28: 누른 뒤 보낼 때까지 늦어진 초(dl) · 누를 때 본 앞 기록 번호(pn). 화면이 누른 때 순서로 읽음 */ if (+e.dl > 0 && +e.dl < 2592e2) r.dl = Math.round(+e.dl * 1e3) / 1e3; if (/^[\w-]{1,24}$/.test(e.pn || '')) r.pn = e.pn; /* 2026-12-25: 누를 때 본 상태(늦게 올라온 옛 기록을 화면이 가려냄) */ if (e.s != null && ((+e.s >= 1 && +e.s <= 5) || (+e.s === 9 && (e.by === '전략기획' || e.by === '대표이사')))) r.s = +e.s; /* 2026-12-08: 5 = 미완료, 9 = 전략기획팀 기록 삭제 */ if (e.r != null && e.r !== '') r.r = S(e.r, 200); if (+e.s === 2 && e.k) { r.w = S(e.w, 20); r.k = S(e.k, 20); r.u = S(e.u, 4); if (e.c != null && isFinite(+e.c)) r.c = Math.max(0, Math.round(+e.c)); } /* 2026-12-10: 완료 기록 한 일 · 결과 종류 · 결과 수 */ CAR(e, r); if (r.s == null && r.r == null && !r.cv) return null; }
  return r;
}
module.exports = { clean };
if (require.main === module) (async () => {
  let log = { v: 1, ev: [] };
  try { log = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) {}
  const seen = {}; log.ev.forEach((e, i) => { seen[e.n] = i + 1; });
  let txt = '';
  try { const r = await fetch(`https://ntfy.sh/${NT}/json?poll=1&since=all`); txt = await r.text(); } catch (e) { console.log('ntfy 읽기 실패', e.message); }
  // 2026-12-17: 중계 서버 저장소(Cloudflare KV) 기록도 합침(ntfy 하루 한도로 못 올라간 기록이 여기 있음)
  try { const r2 = await fetch('https://red-smoke-b900.cj323600.workers.dev/?ch=req&since=0'); if (r2.ok) { const j2 = await r2.json(); txt += '\n' + (j2.ev || []).map(e => JSON.stringify({ event: 'message', time: e.ts, message: JSON.stringify(e) })).join('\n'); } } catch (e) { console.log('저장소 읽기 실패', e.message); }
  let add = 0;
  txt.split('\n').forEach(l => { let m; try { m = JSON.parse(l); } catch (e) { return; } if (!m || m.event !== 'message') return;
    let d; try { d = JSON.parse(m.message); } catch (e) { return; } const r = clean(d, m.time); if (!r) return; const j = seen[r.n]; if (j) { const o = log.ev[j - 1]; if (JSON.stringify(r).length > JSON.stringify(o).length && o.id === r.id && o.t === r.t && o.by === r.by) { r.ts = o.ts; if (o.dl) r.dl = o.dl; else delete r.dl; /* 늦어진 초는 그 시각과 한 벌 */ if (JSON.stringify(r) !== JSON.stringify(o)) { log.ev[j - 1] = r; add++; } } return; } log.ev.push(r); seen[r.n] = log.ev.length; add++; });
  log.ev.sort((a, b) => a.ts - b.ts); log.ev = log.ev.slice(-20000);
  if (add || !fs.existsSync(F)) { log.updated = new Date(Date.now() + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 19); fs.writeFileSync(F, JSON.stringify(log)); }
  console.log('요청 리스트 기록 추가', add, '건 · 전체', log.ev.length, '건');
})();
