/* 2026-12-30: 예측 점검이 하루 3번(07:47 · 13:47 · 19:47)으로 바뀌어 자료가 멈췄다고 보는 시간을 3시간 → 13시간으로 늘림 */
/* 작업 관제: 다음 경매와 준비 단계를 실제 보고서 날짜로 판정(index.html · plan.html이 함께 씀)
   2026-12-27: 원천 받기 · 일간보고가 늘 완료로, 경매일이 지나면 경매 결과도 완료로 보이던 것. 공휴일 목록은 ../check/engine.js HOL
   OPSX(status, check/latest.json) → { d: 보여 줄 경매일, t: 제목, S: [[단계, 오른쪽 글, 상태(dn · now · ''), 밀림]], daily: 일간보고가 제때인지, old: 자료가 오래됐을 때 글, over: status의 경매가 끝났는지 } */
(function () {
  const H = 36e5, DAY = 24 * H, I = x => x.toISOString().slice(0, 10), U = s => new Date(s + 'T00:00:00Z'), MD = s => (+s.slice(5, 7)) + '/' + (+s.slice(8, 10));
  const add = (s, n) => I(new Date(U(s).getTime() + n * DAY)), off = s => U(s).getUTCDay() % 6 === 0 || String((window.RCHECK || {}).HOL || '').includes(s);
  const biz = (s, n) => { do s = add(s, n); while (off(s)); return s; }, wed = s => { s = add(s, 5); while (U(s).getUTCDay() !== 3) s = add(s, 1); return s; };   // 지난 경매에서 닷새 뒤 첫 수요일(포털 홈과 같음)
  window.OPSX_AGO = ms => { const h = (Date.now() - ms) / H; return h < 48 ? Math.floor(h) + '시간 전' : Math.floor(h / 24) + '일 전'; };
  window.OPSX = function (s, c) {
    const k = new Date(Date.now() + 9 * H), t = I(k), h = k.getUTCHours(), over = d => t > d || (t === d && h >= 18), F = {};
    (c && c.F || []).forEach(x => F[x.t] = x);
    const iso = nm => { const m = F[nm] && F[nm].last.match(/(\d{1,2})\/(\d{1,2})/); if (!m) return ''; const d = t.slice(0, 4) + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2); return U(d) - U(t) > 7 * DAY ? (+t.slice(0, 4) - 1) + d.slice(4) : d; };
    const need = !off(t) && h >= 19 ? t : biz(t, -1), daily = s.daily >= need;   // 평일 19시 이후는 당일 판, 그 전은 직전 영업일 판(점검 엔진과 같음)
    let X = s.next.date || wed(t), E = ''; while (over(X)) { E = X; X = wed(X); }   // X = 다음 경매, E = 막 끝난 경매
    const fin = !!E && iso('주간보고') < E && t <= biz(E, 1), d = fin ? E : X;        // 경매 다음 영업일까지는 결과 · 주간보고 마무리, 그 뒤는 다음 경매 준비
    const made = Date.parse(s.made.replace(' ', 'T') + ':00+09:00'), stale = Date.now() - made > 13 * H, res = [iso('출품 및 낙찰 추이'), s.daily].sort().pop();
    const ok = [daily, daily, !stale && (fin || t === X), fin && res >= E, false], now = ok.indexOf(false);
    const S = [['원천 받기', daily ? '평일 18시' : MD(s.daily) + ' 자료까지', !daily], ['일간보고', MD(s.daily) + ' 판', !daily], ['예측 점검', stale ? '마지막 ' + MD(s.made) + ' ' + s.made.slice(11) : '하루 3번', stale], ['경매 결과', MD(d) + ' 18시', false], ['주간보고', '경매 다음 날', false]];
    return { d: d, t: MD(d) + ' 경매 ' + (fin ? '마무리' : '준비'), S: S.map((x, i) => [x[0], x[1], ok[i] ? 'dn' : i === now ? 'now' : '', x[2]]), daily: daily, old: stale ? window.OPSX_AGO(made) + ' 자료' : '', over: over(s.next.date || X) };
  };
})();
