// 접속 기록 옮겨 쌓기(2026-12-05). ntfy.sh 통로에 12시간 남아 있는 기록을 읽어 track/log.json에 더함(같은 기록 번호는 한 번만).
// 자동 점검(.github/workflows/check.yml)이 30분마다 실행. 기록 항목은 개인 정보 없는 것만(track/track.js 참고).
const fs = require('fs'), path = require('path');
const NT = 'kaa-erp-acc-86c4494ea7c2f755';
const F = path.join(__dirname, '..', 'track', 'log.json');
const S = v => String(v == null ? '' : v).slice(0, 120);
const kst = t => new Date(t * 1000 + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 19);
(async () => {
  let log = { rows: [] };
  try { log = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) {}
  const have = new Set(log.rows.map(r => r[0]));
  let txt = '';
  try { const r = await fetch(`https://ntfy.sh/${NT}/json?poll=1&since=all`); txt = await r.text(); } catch (e) { console.log('ntfy 읽기 실패', e.message); return; }
  let add = 0;
  for (const line of txt.split('\n')) {
    let m; try { m = JSON.parse(line); } catch (e) { continue; }
    if (m.event !== 'message' || have.has(m.id)) continue;
    let d; try { d = JSON.parse(m.message); } catch (e) { continue; }
    if (!d || typeof d !== 'object' || !d.page) continue;
    // [기록 번호, 접속 시각(한국), 열람 방식, 화면, 국가, 기기, 브라우저, 화면 크기, 기기 번호, 들어온 경로]
    log.rows.push([S(m.id), kst(m.time), S(d.kind), S(d.page), S(d.country), S(d.os), S(d.browser), S(d.screen), S(d.vid), S(d.ref)]);
    have.add(m.id); add++;
  }
  log.rows.sort((a, b) => (a[1] < b[1] ? 1 : -1));
  log.rows = log.rows.slice(0, 20000);
  log.updated = kst(Date.now() / 1000);
  fs.writeFileSync(F, JSON.stringify(log));
  console.log('접속 기록 추가', add, '건 · 전체', log.rows.length, '건');
})();
