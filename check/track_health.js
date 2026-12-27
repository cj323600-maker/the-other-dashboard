// 접속 기록 자가 점검(2026-12-05 사용자 지시: "스스로 오류를 감지, 보고서 점검 프로그램에서 접속 기록도 계속 관리").
// 자동 점검(.github/workflows/check.yml)이 10분마다 실행 → track/health.json. 보고서 점검 프로그램 화면과 포털 왼쪽 메뉴 점이 이 결과를 읽음.
// 점검: ① 화면마다 기록 장치(track.js 태그)가 붙어 있는지 ② track.js가 정상인지(문법 · 받는 곳 · 본인 기기 제외 · 개인 특정 항목 미전송)
//       ③ 받는 곳(ntfy.sh)이 읽히는지 ④ 보관분(track/log.json)이 정상인지(형식 · 본인 기기 · 개인 특정 항목 0건 · 받는 곳에 있는데 보관분에 없는 기록)
// 로컬 확인: KAA_LOCAL=<저장소들이 있는 폴더> node check/track_health.js --dry (github.io 주소를 로컬 파일로 읽음, 파일은 쓰지 않음)
const fs = require('fs'), path = require('path');
const HOL = require('./engine.js').HOL || '';
const H = 'https://cj323600-maker.github.io/', NT = 'kaa-erp-acc-86c4494ea7c2f755', SKIP = ['INJ0G8', '9JDA8N', 'D8TFW6', 'H37BDA'];
const OUT = path.join(__dirname, '..', 'track', 'health.json'), LOG = path.join(__dirname, '..', 'track', 'log.json');
const PAGES = [['일간보고', 'Daily-dashboard/'], ['주간보고', 'week-dashboard/'], ['월간보고', 'Month-dashboard/'], ['회원사 분석', 'Country-dashboard/'], ['출품 및 낙찰 추이', 'Auction-dashboard/'],
  ['MATCH-UP 프로젝트', 'Matching-dashboard/'], ['수출시장 환경모니터', 'the-other-dashboard/market/'],
  ['국내 경매장 시장', 'the-other-dashboard/kmarket/'], ['출품 구조 분석', 'the-other-dashboard/supply/'], ['KAI 라이브 옥션', 'KAI-Live-auction-dashboard./'], ['ERP 포털 홈', 'the-other-dashboard/'], ['보고서 점검 프로그램', 'the-other-dashboard/check/'], ['접속 기록', 'the-other-dashboard/access/'], ['일간보고 예측통계 정기점검', 'the-other-dashboard/predcheck/'], ['작업 관제 · 점검 프로그램', 'the-other-dashboard/ops/']];
const LOCAL = process.env.KAA_LOCAL, DRY = process.argv.includes('--dry');
const LMAP = {'Daily-dashboard': 'daily-dashboard', 'week-dashboard': 'week-dashboard', 'Month-dashboard': 'month-dashboard', 'Country-dashboard': 'country-dashboard', 'Auction-dashboard': 'auction-dashboard', 'Matching-dashboard': 'matching-dashboard', 'KAI-Live-auction-dashboard.': 'kai-live-auction-dashboard.', 'the-other-dashboard': 'the-other-dashboard'};
async function get(u) {
  if (LOCAL && u.startsWith(H)) { const p = u.slice(H.length).split('?')[0].split('/'), f = path.join(LOCAL, LMAP[p[0]] || p[0], ...p.slice(1), /\.[a-z]+$/.test(p[p.length - 1]) ? '' : 'index.html'); return fs.readFileSync(f, 'utf8'); }
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try { const r = await fetch(u + (u.includes('?') ? '&' : '?') + 't=' + Date.now(), {signal: c.signal, cache: 'no-store'}); if (!r.ok) throw new Error('응답 ' + r.status); return await r.text(); } finally { clearTimeout(t); }
}
const kst = ms => new Date(ms + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 16);
(async () => {
  let RST = ''; const items = [], add = (name, st, msg) => items.push({name, st, msg});
  // ① 화면별 기록 장치
  const miss = [], fail = [];
  for (const [n, u] of PAGES) { try { const h = await get(H + u); if (!/track\/track\.js/.test(h)) miss.push(n); } catch (e) { fail.push(n); } }
  add('화면별 기록 장치', miss.length ? 'bad' : fail.length ? 'info' : 'ok', miss.length ? '기록 장치가 빠진 화면 ' + miss.length + '개: ' + miss.join(' · ') : fail.length ? '읽지 못한 화면 ' + fail.length + '개(다음 점검에서 다시 확인): ' + fail.join(' · ') : PAGES.length + '개 화면 모두 붙어 있음');
  // ② track.js
  try { const s = await get(H + 'the-other-dashboard/track/track.js'); const bad = [];
    try { new Function(s); } catch (e) { bad.push('문법 오류 ' + e.message); }
    if (s.indexOf(NT) < 0) bad.push('받는 곳 이름 없음');
    SKIP.forEach(v => { if (s.indexOf(v) < 0) bad.push('본인 기기 ' + v + ' 제외 빠짐'); });
    const m = s.match(/function ntfy\(g\)[\s\S]*?\n  \}/); if (m && /\b(ip|city|org|name):/.test(m[0])) bad.push('개인 특정 항목(IP · 도시 · 통신사 · 이름)을 보내는 코드 있음');
    // 2026-12-27: 화면 이름 목록에 없어 '기타 화면'으로 쌓이는 화면(12월 supply 등 39건)
    const nmS = (s.match(/var NAMES = (\[[\s\S]*?\]\]);/) || [])[1]; if (!nmS) bad.push('화면 이름 목록을 읽지 못함');
    else { const NM = new Function('return ' + nmS)(), etc = PAGES.filter(p => !NM.some(x => x[0].test('/' + p[1]))).map(p => p[0]); if (etc.length) bad.push("'기타 화면'으로 쌓이는 화면 " + etc.length + '개: ' + etc.join(' · ')); }
    // 2026-12-14: KAA Bot 질문 글은 암호문으로만 보내야 함(원문 전송 금지)
    if (s.indexOf('window.__kaaBotQ') >= 0) { if (!/RSA-OAEP/.test(s) || !/AES-GCM/.test(s)) bad.push('봇 질문 암호화 코드 없음'); if (/t: "q"[^}]*\b(q|text|txt|t): (q|txt|t)\b/.test(s)) bad.push('봇 질문 원문을 보내는 코드 있음'); }
    add('기록 프로그램(track.js)', bad.length ? 'bad' : 'ok', bad.length ? bad.join(' · ') : '문법 · 받는 곳 · 본인 기기 제외 · 개인 특정 항목 미전송 · 봇 질문 암호화 확인');
  } catch (e) { add('기록 프로그램(track.js)', 'bad', '읽지 못함: ' + e.message); }
  // ③ 받는 곳
  let msgs = null;
  try { const t = LOCAL ? '' : await get('https://ntfy.sh/' + NT + '/json?poll=1&since=12h');
    let wk = [], wst = ''; if (!LOCAL) { const r = await fetch('https://red-smoke-b900.cj323600.workers.dev/?ch=acc&since=' + Math.floor(Date.now() / 1000 - 43200)).catch(() => null); if (r && r.ok) wk = ((await r.json()).ev || []).map(e => ({event: 'message', id: String(e.n), time: e.ts, message: String(e.m || '')})); else wst = r ? String(r.status) : '연결 실패'; }
    if (wst) add('중계 서버(접속 기록 통로)', 'bad', '접속 기록 통로가 열려 있지 않음(' + wst + ') · Cloudflare red-smoke-b900에 새 worker.js 배포 필요');
    msgs = t.split('\n').map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).concat(wk).filter(m => m && m.event === 'message');
    const last = msgs.length ? Math.max(...msgs.map(m => m.time)) * 1000 : 0;
    add('받는 곳(실시간 통로)', LOCAL ? 'info' : 'ok', LOCAL ? '로컬 확인이라 건너뜀' : '읽기 정상 · 최근 12시간 ' + msgs.length + '건' + (last ? ' · 마지막 ' + kst(last) : ''));
  } catch (e) { add('받는 곳(실시간 통로)', 'bad', '읽지 못함: ' + e.message + ' (이 상태가 12시간 넘게 이어지면 그 사이 기록이 보관되지 않음)'); }
  // ④ 보관분
  try { const j = JSON.parse(fs.readFileSync(LOG, 'utf8')), R = j.rows || [], bad = [];
    if (j.v !== 2) bad.push('형식 판 번호가 2가 아님');
    const me = R.filter(r => SKIP.indexOf(r.vid) >= 0).length; if (me) bad.push('본인 기기 기록 ' + me + '건 남음');
    const pii = R.filter(r => ['ip', 'city', 'org', 'name'].some(k => r[k] != null && r[k] !== '')).length; if (pii) bad.push('개인 특정 항목이 든 기록 ' + pii + '건');
    if (j.gn) { const okg = ['time', 'sid', 'cc', 'page', 'k', 'iv', 'x']; const badg = j.gn.filter(q => Object.keys(q).some(k => okg.indexOf(k) < 0) || !q.x).length; if (badg) bad.push('해외 로그인 이름 보관분에 암호문 외 항목 ' + badg + '건'); }
    try { const bf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'track', 'botq.json'), 'utf8')); const okb = ['time', 'sid', 'n', 'page', 'vid', 'dev', 'k', 'iv', 'x']; const badb = (bf.rows || []).filter(q => Object.keys(q).some(k => okb.indexOf(k) < 0) || !q.x).length; if (badb) bad.push('KAA Bot 사용 기록(botq.json)에 암호문 외 항목 ' + badb + '건'); } catch (e) { }
    if (j.names) { const okn = ['time', 'k', 'iv', 'x']; const badn = Object.values(j.names).filter(q => Object.keys(q).some(k => okn.indexOf(k) < 0) || !q.x || !q.k).length; if (badn) bad.push('이름 등록 보관분에 암호문 외 항목 ' + badn + '건'); }
    if (j.bq) { const okk = ['time', 'sid', 'n', 'page', 'k', 'iv', 'x']; const badq = j.bq.filter(q => Object.keys(q).some(k => okk.indexOf(k) < 0) || !q.x || !q.k).length; if (badq) bad.push('봇 질문 보관분에 암호문 외 항목 ' + badq + '건'); }
    const nop = R.filter(r => !r.page || !r.time || !r.kind).length; if (nop) bad.push('화면 · 시각 · 들어온 방식이 빈 기록 ' + nop + '건');
    if (msgs) { const ids = new Set(R.map(r => r.sid)); const lost = msgs.filter(m => { try { const d = JSON.parse(m.message); return d && d.t !== 'e' && d.page && SKIP.indexOf(d.vid) < 0 && !ids.has(String(d.sid || m.id)) && Date.now() / 1000 - m.time > 3600; } catch (e) { return false; } }).length;
      if (lost) bad.push('받는 곳에 1시간 넘게 있는데 보관되지 않은 기록 ' + lost + '건'); }
    const upd = j.updated ? Date.parse(j.updated.replace(' ', 'T') + '+09:00') : 0, old = upd && Date.now() - upd > 2 * 3600e3;
    // 2026-12-22: 평일인데 들어온 기록이 24시간 넘게 0건이면 이상(12/17~12/22에 한도 초과로 0건이던 것을 '이상 없음'으로 넘긴 것)
    const lt = R.length ? Date.parse(R.map(r => r.time).sort().pop().replace(' ', 'T') + '+09:00') : 0;
    // 2026-12-25: 공휴일(12/25)에 접속이 없는 것을 이상으로 잡던 것 → 오늘과 어제가 모두 영업일일 때만 봄(공휴일 목록 = engine.js HOL)
    const offD = n => { const x = new Date(Date.now() + 9 * 3600e3 - n * 864e5), g = x.getUTCDay(); return g % 6 === 0 || HOL.indexOf(x.toISOString().slice(0, 10)) >= 0; };
    if (!LOCAL && lt && !offD(0) && !offD(1) && Date.now() - lt > 24 * 3600e3) bad.push('새 접속 기록이 ' + Math.floor((Date.now() - lt) / 3600e3) + '시간째 0건');
    if (old && !LOCAL) bad.push('보관분 마지막 정리가 2시간 넘게 지남(' + j.updated.slice(0, 16) + ')');
    const d7 = kst(Date.now() - 6 * 864e5).slice(0, 10), w = R.filter(r => r.time.slice(0, 10) >= d7), dev = new Set(w.map(r => r.vid)).size;
    add('보관분(track/log.json)', bad.length ? 'bad' : 'ok', bad.length ? bad.join(' · ') : '전체 ' + R.length + '건 · 최근 7일 ' + w.length + '건(기기 ' + dev + '대) · 본인 기기 · 개인 특정 항목 0건 · 마지막 정리 ' + (j.updated || '-').slice(0, 16));
  } catch (e) { add('보관분(track/log.json)', 'bad', '읽지 못함: ' + e.message); }
  // ⑤ 요청 기록(2026-12-27): 보관분(track/req.json)에는 있는데 중계 서버에서 사라진 요청 · 처리. 서버 저장소가 덮어써지거나 비면 팀 화면에서 요청이 안 보이므로 10분 안에 알림
  if (!LOCAL) try { const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'track', 'req.json'), 'utf8')), W = 'https://red-smoke-b900.cj323600.workers.dev/?ch=';
    const r = await fetch(W + 'req&since=0'), h = await fetch(W + 'health').then(x => x.json()).catch(() => ({})); if (!r.ok) throw new Error('응답 ' + r.status);
    const S = new Set(((await r.json()).ev || []).map(e => String(e.n))), now = Date.now() / 1000, FROM = Date.parse('2026-12-18T00:00:00+09:00') / 1000;   // 저장소를 쓰기 시작한 날부터(그 전 기록은 서버에 없는 것이 정상)
    const L = (j.ev || []).filter(e => e.ts > Math.max(FROM, now - 14 * 86400) && e.ts < now - 600), lost = L.filter(e => !S.has(String(e.n)));
    const pv = (() => { try { return JSON.parse(fs.readFileSync(OUT, 'utf8')).st || ''; } catch (e) { return ''; } })(), back = pv === 'D1' && h.st && h.st !== 'D1'; RST = h.st || pv;
    add('요청 기록(중계 서버)', lost.length || back ? 'bad' : 'ok', (lost.length ? '최근 14일 요청 · 처리 ' + L.length + '건 중 ' + lost.length + '건이 서버에서 사라짐(kaa-data 보관본으로 되살리기: tools/relay_restore.py)' : '최근 14일 요청 · 처리 ' + L.length + '건 모두 서버에 있음') + (back ? ' · 데이터베이스(D1) 연결이 끊김' : ''));
  } catch (e) { add('요청 기록(중계 서버)', 'info', '이번에는 읽지 못함(' + e.message + '), 다음 점검에서 다시 확인'); }
  const bad = items.filter(x => x.st === 'bad').length, at = Date.now();
  let prev = {hist: []}; try { prev = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) {}
  const hist = [{at, bad, msg: items.filter(x => x.st === 'bad').map(x => x.name).join(' · ')}].concat(prev.hist || []).slice(0, 200);
  items.forEach(x => console.log(x.st, '|', x.name, '|', x.msg)); console.log('접속 기록 점검 이상', bad, '건');
  if (!DRY) fs.writeFileSync(OUT, JSON.stringify({at, bad, st: RST, items, hist}));
})();
