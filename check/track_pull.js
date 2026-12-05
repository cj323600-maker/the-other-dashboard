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
  let txt = '';
  try { const r = await fetch(`https://ntfy.sh/${NT}/json?poll=1&since=all`); txt = await r.text(); } catch (e) { console.log('ntfy 읽기 실패', e.message); return; }
  const msgs = txt.split('\n').map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(m => m && m.event === 'message').sort((a, b) => a.time - b.time);
  const before = log.rows.length;
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (d && d.t !== 'e' && d.t !== 'n') apply(log.rows, idx, m); });
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; } if (d && d.t === 'e') apply(log.rows, idx, m); });
  // 2026-12-05 이름 등록(t:"n"): 기기 번호 → 암호문(포털 홈에서 한 번 입력, 푸는 열쇠는 관리자 기기에만). 이름 원문은 어디에도 저장하지 않음
  log.names = log.names || {};
  msgs.forEach(m => { let d; try { d = JSON.parse(m.message); } catch (e) { return; }
    if (d && d.t === 'n' && /^[A-Z0-9]{6}$/.test(String(d.vid)) && /^[A-Za-z0-9+/]{300,400}={0,2}$/.test(String(d.nx))) { const o = log.names[d.vid]; if (!o || o.nx !== d.nx) log.names[d.vid] = { nx: String(d.nx), time: kst(m.time) }; } });
  const SKIP = ['INJ0G8', '9JDA8N', 'D8TFW6'];   // 본인 기기 제외(2026-12-05)
  log.rows = log.rows.filter(r => SKIP.indexOf(r.vid) < 0); SKIP.forEach(v => { delete log.names[v]; });
  log.rows.forEach(r => { if (r.page === '매칭 테이블') r.page = '수요공급 분석 테이블'; });
  log.rows.sort((a, b) => (a.time < b.time ? 1 : -1));
  log.rows = log.rows.slice(0, 20000);
  log.updated = kst(Date.now() / 1000);
  fs.writeFileSync(F, JSON.stringify(log));
  console.log('접속 기록 추가', log.rows.length - before, '건 · 전체', log.rows.length, '건 · 이름 등록 기기', Object.keys(log.names).length, '대');
})();
