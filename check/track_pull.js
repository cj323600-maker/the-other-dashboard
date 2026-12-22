// 접속 기록 옮겨 쌓기(2026-12-05). ntfy.sh 통로에 12시간 남아 있는 기록을 읽어 track/log.json에 더함.
// 자동 점검(.github/workflows/check.yml)이 30분마다 실행. 기록 항목은 개인을 특정하지 않는 것만(track/track.js 참고).
// 메시지 두 종류: t:"s" 들어옴(sid 기준 한 줄), t:"e" 떠남(같은 sid 줄에 머문 시간 · 본 탭 · 내려 본 깊이를 덮어씀). t가 없는 것은 첫 판(12/5 오전) 기록.
const fs = require('fs'), path = require('path');
const NT = 'kaa-erp-acc-86c4494ea7c2f755';
const F = path.join(__dirname, '..', 'track', 'log.json');
const S = v => String(v == null ? '' : v).slice(0, 120);
const N = v => (isFinite(+v) ? +v : 0);
const kst = t => new Date(t * 1000 + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 19);
const KEYS = ['kind', 'page', 'path', 'country', 'region', 'dev', 'os', 'osv', 'model', 'browser', 'bv', 'lang', 'tz', 'screen', 'win', 'net', 'vid', 'vf', 'ref'];
function apply(rows, idx, m) {
  let d; try { d = JSON.parse(m.message); } catch (e) { return; }
  if (!d || typeof d !== 'object') return;
  if (d.t === 'b') { const r = idx[S(d.sid)]; if (!r) return false; r.bot = Math.max(N(r.bot), N(d.n)); return true; }   // 2026-12-14 KAA Bot 질문 수
  if (d.t === 'e') {
    const r = idx[S(d.sid)]; if (!r) return false;
    if (N(d.sec) >= N(r.sec)) { r.sec = N(d.sec); r.tot = N(d.tot); r.deep = Math.max(N(r.deep), N(d.deep)); r.clicks = N(d.clicks); r.tabs = (Array.isArray(d.tabs) ? d.tabs : []).slice(0, 30).map(S); }
    return true;
  }
  if (!d.page) return;
  const sid = S(d.sid || m.id); if (idx[sid]) return;
  const r = { id: S(m.id), sid, time: kst(m.time) };
  KEYS.forEach(k => { if (d[k] != null && d[k] !== '') r[k] = S(d[k]); });
  ['vn', 'dpr', 'touch', 'dark'].forEach(k => { if (d[k] != null) r[k] = N(d[k]); });
  rows.push(r); idx[sid] = r;
}
(async () => {
  let log = { v: 2, rows: [] };
  try { log = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) {}
  if (log.v !== 2) log = { v: 2, rows: (log.rows || []).filter(r => !Array.isArray(r)) };
  const idx = {}; log.rows.forEach(r => { idx[r.sid] = r; });
  let txt = '', W = [];
  // 2026-12-22: 받는 곳 = 중계 서버 저장소(ch=acc) + ntfy(이전 화면 · 예비)
  try { const r = await fetch('https://red-smoke-b900.cj323600.workers.dev/?ch=acc&since=' + Math.floor(Date.now() / 1000 - 7 * 86400)); if (r.ok) W = ((await r.json()).ev || []).map(e => ({ event: 'message', id: String(e.n), time: e.ts, message: String(e.m || '') })); else console.log('중계 서버 읽기', r.status); } catch (e) { console.log('중계 서버 읽기 실패', e.message); }
  try { const r = await fetch(`https://ntfy.sh/${NT}/json?poll=1&since=all`); txt = await r.text(); } catch (e) { console.log('ntfy 읽기 실패', e.message); if (!W.length) return; }
  const msgs = txt.split('\n').map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).concat(W).filter(m => m && m.event === 'message').sort((a, b) => a.time - b.time);
  const before = log.rows.length;
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (d && d.t !== 'e' && d.t !== 'b' && d.t !== 'q' && d.t !== 'g' && d.t !== 'n') apply(log.rows, idx, m); });
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (d && (d.t === 'e' || d.t === 'b')) apply(log.rows, idx, m); });
  const SKIP = ['INJ0G8', '9JDA8N', 'D8TFW6', 'H37BDA'];   // 본인 기기 제외(2026-12-05)
  // 2026-12-14 사용자 지시("그 질문을 데이터로 계속 축적"): KAA Bot 질문 암호문(t:"q")을 log.bq에 보관. 원문은 없고 푸는 열쇠는 비공개 저장소에만 있음.
  log.bq = Array.isArray(log.bq) ? log.bq : [];
  const bqk = {}; log.bq.forEach(q => { bqk[q.sid + ':' + q.n] = 1; });
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (!d || d.t !== 'q' || !d.x || !d.k || !d.iv) return;
    const r = idx[S(d.sid)]; if (r && SKIP.indexOf(r.vid) >= 0) return; const key = S(d.sid) + ':' + N(d.n); if (bqk[key]) return; bqk[key] = 1;
    log.bq.push({ time: kst(m.time), sid: S(d.sid), n: N(d.n), page: r ? r.page : '', k: String(d.k).slice(0, 400), iv: String(d.iv).slice(0, 40), x: String(d.x).slice(0, 800) }); });
  log.bq.sort((a, b) => (a.time < b.time ? 1 : -1)); log.bq = log.bq.slice(0, 20000);
  // 2026-12-14 해외 접속 로그인 이름(암호문, t:"g")
  log.gn = Array.isArray(log.gn) ? log.gn : []; const gk = {}; log.gn.forEach(q => { gk[q.sid] = 1; });
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (!d || d.t !== 'g' || !d.x || !d.k || !d.iv || gk[S(d.sid)]) return; gk[S(d.sid)] = 1;
    const r = idx[S(d.sid)]; log.gn.push({ time: kst(m.time), sid: S(d.sid), cc: S(d.cc).slice(0, 3), page: r ? r.page : '', k: String(d.k).slice(0, 400), iv: String(d.iv).slice(0, 40), x: String(d.x).slice(0, 800) }); });
  log.gn.sort((a, b) => (a.time < b.time ? 1 : -1)); log.gn = log.gn.slice(0, 5000);
  // 2026-12-15 포털 홈 이름 등록(암호문, t:"n"): 기기 번호 → 가장 늦은 이름 암호문. 원문 없음
  log.names = (log.names && typeof log.names === 'object' && !Array.isArray(log.names)) ? log.names : {};
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (!d || d.t !== 'n' || !d.x || !d.k || !d.iv) return;
    const v = S(d.v || (idx[S(d.sid)] || {}).vid).slice(0, 8); if (!/^[A-Z0-9]{4,8}$/.test(v) || SKIP.indexOf(v) >= 0) return; const t = kst(m.time); if (log.names[v] && log.names[v].time >= t) return;
    log.names[v] = { time: t, k: String(d.k).slice(0, 400), iv: String(d.iv).slice(0, 40), x: String(d.x).slice(0, 800) }; });
  log.rows = log.rows.filter(r => SKIP.indexOf(r.vid) < 0);
  log.rows.forEach(r => { if (r.page === '수요공급 분석 테이블' || r.page === '매칭 테이블' || r.page === '수요-공급 매칭테이블') r.page = 'MATCH-UP 프로젝트'; });
  log.rows.sort((a, b) => (a.time < b.time ? 1 : -1));
  log.rows = log.rows.slice(0, 20000);
  log.updated = kst(Date.now() / 1000);
  fs.writeFileSync(F, JSON.stringify(log));
  // 2026-12-14 사용자 지시("봇 사용 기록이랑 어떤 질문을 했는지 보고서 점검 프로그램에 별도로 보관"): 질문 기록만 따로 track/botq.json에 둠(질문 글은 암호문 그대로).
  const vix = {}; log.rows.forEach(r => { if (r.sid && !vix[r.sid]) vix[r.sid] = r; });
  const bqf = path.join(__dirname, '..', 'track', 'botq.json');
  fs.writeFileSync(bqf, JSON.stringify({ v: 1, updated: log.updated || '', rows: log.bq.map(q => { const r = vix[q.sid] || {}; return { time: q.time, sid: q.sid, n: q.n, page: q.page || r.page || '', vid: r.vid || '', dev: r.dev || '', k: q.k, iv: q.iv, x: q.x }; }) }));
  console.log('접속 기록 추가', log.rows.length - before, '건 · 전체', log.rows.length, '건');
})();
