// 작업 관제 3D 시안(Three.js r170). 2026-12-20 사용자 지시("남산 지도 사이트 같은 디테일, 3D로 해 봐").
// 화면 위 알약 · 상태 카드 · 자료 읽기는 3d.html의 일반 스크립트가 맡고, 이 파일은 장면만 그린다.
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';

const Z = window.Z, ZK = window.ZK, U = 0.1;              // 지도 단위 → 3D 단위(1/10)
const host = document.getElementById('cv');
let R;
try { R = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); }
catch (e) { host.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;color:#334155;font-weight:700">이 브라우저는 3D 화면(WebGL)을 지원하지 않아 <a href="./2d.html" style="margin-left:6px">평면 화면</a>으로 보세요.</div>'; throw e; }
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(R.domElement);
const S = new THREE.Scene();
{const c=document.createElement('canvas');c.width=2;c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#CFE0F7');gr.addColorStop(1,'#EEF3F9');g.fillStyle=gr;g.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;S.background=t} S.fog = new THREE.Fog('#E8EEF6', 160, 330);
const CAM = new THREE.PerspectiveCamera(32, 1, 1, 900);
const C0 = new THREE.Vector3(16, 0, 16);
CAM.position.set(C0.x + 92, 92, C0.z + 92);
const OC = new OrbitControls(CAM, R.domElement);
OC.target.copy(C0); OC.enableDamping = true; OC.dampingFactor = .08; OC.maxPolarAngle = 1.25; OC.minPolarAngle = .35;
OC.minDistance = 40; OC.maxDistance = 260; OC.screenSpacePanning = false;
const HOME = {p: CAM.position.clone(), t: OC.target.clone()};

// 빛: 하늘 · 땅 반사 + 해(그림자)
S.add(new THREE.HemisphereLight('#EAF2FF', '#B8C4D4', 1.35));
const SUN = new THREE.DirectionalLight('#FFF6E8', 2.4);
SUN.position.set(C0.x - 60, 120, C0.z + 40); SUN.target.position.copy(C0);
SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048); SUN.shadow.bias = -0.0004; SUN.shadow.normalBias = .03;
Object.assign(SUN.shadow.camera, {left: -95, right: 95, top: 95, bottom: -95, near: 10, far: 320});
S.add(SUN, SUN.target);

// 재질 · 도우미
const MAT = {};
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .62, metalness: .02}, o))); };
const glass = (c = '#9EC5F5', op = .5) => mat(c, {roughness: .08, metalness: .25, transparent: true, opacity: op});
const shadowy = m => { m.castShadow = true; m.receiveShadow = true; return m; };
function box(w, h, d, m, x, y, z, p = S) { const o = shadowy(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; }
function cyl(rt, rb, h, m, x, y, z, p = S, seg = 40) { const o = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; }
// 창문 결(캔버스 무늬) — 벽에 층과 창이 보이게
const TEX = {};
function winTex(base, win, cols, rows, frame = '#FFFFFF') {
  const k = [base, win, cols, rows].join(); if (TEX[k]) return TEX[k];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const cw = 256 / cols, rh = 256 / rows;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    g.fillStyle = win; g.fillRect(q * cw + cw * .12, r * rh + rh * .18, cw * .76, rh * .62);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(q * cw + cw * .12, r * rh + rh * .18, cw * .76, rh * .12);
  }
  g.strokeStyle = frame; g.lineWidth = 2; for (let r = 1; r < rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(256, r * rh); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return TEX[k] = t;
}
const facade = (base, win, cols, rows) => new THREE.MeshStandardMaterial({map: winTex(base, win, cols, rows), roughness: .45, metalness: .05});

// 바닥 · 길 · 구획
const G0 = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#C5CCD6', {roughness: .95})));
G0.rotation.x = -Math.PI / 2; G0.position.set(C0.x, 0, C0.z); S.add(G0);
const ZB = new Set(Z.map(z => Math.floor((z.x + 20) / 338) * 338 + ',' + Math.floor((z.y + 20) / 338) * 338));
for (let bx = -1352; bx <= 1690; bx += 338) for (let by = -1352; by <= 1690; by += 338) {
  const used = ZB.has(bx + ',' + by);
  box(27.6, .35, 27.6, mat(used ? '#F7F9FC' : '#EEF2F7', {roughness: .9}), (bx + 138) * U, 0, (by + 138) * U);
  box(26, .05, 26, mat(used ? '#EAF4EE' : '#E9EFF5', {roughness: .95}), (bx + 138) * U, .35, (by + 138) * U);
  if (!used && Math.abs(bx * 7 + by * 13) % 3 !== 0) {             // 배경 건물(낮고 차분하게)
    const h = 3 + Math.abs(bx * 3 + by) % 5 * 1.6, w = 7 + Math.abs(bx) % 3 * 2;
    box(w, h, w * .9, facade('#F7F9FC', '#DCE6F3', 6, Math.max(2, Math.round(h / 1.6))), (bx + 90) * U, .4, (by + 90) * U);
  }
}
// 차선 점선(큰길 두 줄)
const dash = mat('#FFFFFF', {roughness: .8});
for (let v = -120; v < 180; v += 3.6) { box(1.6, .03, .22, dash, v, .02, 31); box(.22, .03, 1.6, dash, 31, .02, v); }

// ── 구역 건물 ──
const HR = 6.2, PICK = [], LB3 = {}, BOTS = [], DRONES = [], CARS = [], SPIN = [];
const OFF = ['rep', 'ana', 'mkt', 'mt', 'bot', 'pred', 'sup'];
function office(z, g) {           // 1층 사무실: 앞이 유리라 안에서 일하는 로봇이 보임
  const w = z.w * U, d = z.d * U;
  box(w, .3, d, mat('#E8DCC6', {roughness: .7, emissive: '#E8DCC6', emissiveIntensity: .35}), 0, .35, 0, g);                          // 나무 바닥
  box(w, HR, .3, mat('#C9D3E1', {emissive: '#C9D3E1', emissiveIntensity: .3}), 0, .35, -d / 2 + .15, g); box(.3, HR, d, mat('#D6DEE9', {emissive: '#D6DEE9', emissiveIntensity: .3}), -w / 2 + .15, .35, 0, g);  // 뒤 벽
  box(w * .5, HR * .42, .05, mat('#1E293B', {emissive: z.ac, emissiveIntensity: .15}), -w * .1, .35 + HR * .4, -d / 2 + .33, g);   // 벽 대시보드
  [[-.22, .12], [.18, .12]].forEach(([u, v]) => {
    const dx = w * u, dz = d * v;
    box(3.2, .9, 1.4, mat('#FFFFFF'), dx, .65, dz - .6, g);
    box(1.8, 1.1, .1, mat('#0F172A', {emissive: z.ac, emissiveIntensity: .55}), dx, 1.55, dz - 1.1, g);
    robot(z, g, new THREE.Vector3(dx + 2.6, .65, dz + 1.4), true);
  });
  const pl = new THREE.PointLight('#FFE9C7', 60, 22, 1.6); pl.position.set(0, HR * .8, 0); g.add(pl);
  const gl = glass('#E6F0FF', .08);
  box(w, HR, .06, gl, 0, .35, d / 2, g); box(.06, HR, d, gl, w / 2, .35, 0, g);           // 앞 유리 두 면
  [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2]].forEach(([x, q]) => box(.4, HR, .4, mat('#E2E8F0'), x, .35, q, g));
  box(w + .4, .45, d + .4, mat('#F1F5F9'), 0, .35 + HR, 0, g);                             // 위층 바닥판
}
const DRAW = {
  rep(z, g, b) { const w = z.w * U, d = z.d * U;
    box(w, 5, d, facade('#F4F6FA', '#9EC0EE', 10, 3), 0, b, 0, g);
    box(w * .32, .2, d * .3, mat('#9BD6A9'), w * .26, b + 5, d * .24, g);
    const t = box(9.5, 14, 8.6, facade('#7FA6F0', '#DCE9FF', 6, 11), -w * .16, b + 5, -d * .16, g); t.material = t.material.clone(); t.material.metalness = .3; t.material.roughness = .25;
    box(8.5, .5, 7.6, mat(z.ac), -w * .16, b + 19, -d * .16, g);
    const hp = new THREE.Mesh(new THREE.TorusGeometry(2, .12, 8, 40), mat('#FFFFFF')); hp.rotation.x = Math.PI / 2; hp.position.set(-w * .16, b + 19.55, -d * .16); g.add(hp);
    return b + 20; },
  ana(z, g, b) { const w = z.w * U, d = z.d * U;
    box(w, 4, d, facade('#F4F6FA', '#A6E3C8', 9, 2), 0, b, 0, g);
    const dm = shadowy(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glass('#7FD9B4', .78))); dm.position.set(0, b + 4, 0); g.add(dm);
    for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(5.02, .06, 6, 48, Math.PI), mat('#2E9C77')); r.rotation.y = i * Math.PI / 6; r.position.set(0, b + 4, 0); g.add(r); }
    return b + 9; },
  mkt(z, g, b) { const w = z.w * U, d = z.d * U;
    box(w, 5, d, facade('#F4F6FA', '#A5D8F5', 10, 3), 0, b, 0, g);
    cyl(.5, .7, 3, mat('#94A3B8'), 0, b + 5, 0, g);
    const gb = shadowy(new THREE.Mesh(new THREE.SphereGeometry(4.2, 48, 32), mat('#2A9BE0', {roughness: .3, metalness: .15}))); gb.position.set(0, b + 12.2, 0); g.add(gb);
    const wf = new THREE.Mesh(new THREE.SphereGeometry(4.25, 16, 10), new THREE.MeshBasicMaterial({color: '#E0F2FE', wireframe: true, transparent: true, opacity: .5})); wf.position.copy(gb.position); g.add(wf);
    const ld = new THREE.Mesh(new THREE.SphereGeometry(4.23, 24, 16, .4, 1.4, .7, .9), mat('#22C55E', {roughness: .5})); ld.position.copy(gb.position); g.add(ld);
    SPIN.push({o: gb, s: .003}, {o: wf, s: .003}, {o: ld, s: .003}); return b + 16.5; },
  mt(z, g, b) { const w = z.w * U, d = z.d * U, ww = w - 4;
    box(ww, 4, d, facade('#F1F4F8', '#94A3B8', 8, 1), -2, b, 0, g);
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - .3, 0); sh.lineTo(d / 2 + .3, 0); sh.lineTo(0, 3); sh.closePath();
    const rf = shadowy(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: ww + .6, bevelEnabled: false}), mat('#E8962C', {roughness: .5})));
    rf.rotation.y = Math.PI / 2; rf.position.set(-2 - ww / 2 - .3, b + 4, 0); g.add(rf);
    [['#60A5FA', 0], ['#94A3B8', 3.2]].forEach(([c, o]) => box(2.2, 2.4, 5.6, mat(c, {roughness: .5}), w / 2 - 1.3, b, -d / 2 + 4 + o * 1.2, g));
    return b + 7; },
  bot(z, g, b) { const t = cyl(5, 5, 12, glass('#A78BFA', .82), 0, b, 0, g);
    for (let i = 1; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(5.05, .09, 8, 64), mat('#EDE9FE')); r.rotation.x = Math.PI / 2; r.position.set(0, b + i * 2, 0); g.add(r); }
    cyl(5.2, 5.2, .5, mat('#7E5FE6'), 0, b + 12, 0, g); cyl(.15, .15, 3, mat('#6D5BD0'), 0, b + 12.5, 0, g);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 12, 0, Math.PI * 2, 0, 1), mat('#EDE9FE', {side: THREE.DoubleSide})); dish.position.set(0, b + 15.6, 0); dish.rotation.x = Math.PI; g.add(dish); SPIN.push({o: dish, s: .01});
    return b + 16.5; },
  pred(z, g, b) { const w = z.w * U, d = z.d * U;
    box(w, 4.6, d, facade('#9EC5F5', '#E6F0FF', 10, 3), 0, b, 0, g);
    [[0, 2.6], [1, 4.4], [2, 6.2]].forEach(([k, h]) => box(2.8, h, 2.8, mat('#FBBF24', {roughness: .45}), -w / 2 + 4 + k * 4.4, b + 4.6, 0, g));
    return b + 11; },
  sup(z, g, b) { const w = z.w * U, d = z.d * U;
    box(w, 3.4, d, facade('#F4F6FA', '#C4B5FD', 10, 2), 0, b, 0, g);
    for (let i = 0; i < 4; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(d / 4, 0); sh.lineTo(d / 4, 2.2); sh.closePath();
      const p = shadowy(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: false}), [mat('#E9D5FF'), mat('#A855F7', {roughness: .3})]));
      p.rotation.y = -Math.PI / 2; p.position.set(w / 2, b + 3.4, -d / 2 + i * d / 4); g.add(p); }
    return b + 5.8; },
  kai(z, g) { const w = z.w * U, d = z.d * U;
    box(w, .25, d, mat('#E5E9F0'), 0, .35, 0, g);
    box(7.4, 6, d - 3, facade('#FDE8E8', '#FCA5A5', 6, 4), w / 2 - 4.5, .35, 0, g);
    const C = ['#F1F5F9', '#334155', '#CBD5E1', '#94A3B8', '#EF4444', '#3B82F6'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((r + c) % 3 !== 2) { const car = makeCar('sedan', C[(r * 2 + c) % C.length]); car.position.set(-w / 2 + 3 + c * 3.2, .6, -d / 2 + 3 + r * 3.6); car.rotation.y = Math.PI / 2; g.add(car); }
    return 6.8; },
  chk(z, g) { const w = z.w * U, d = z.d * U;
    box(w - 2, 4, d - 2, facade('#E2E8F0', '#475569', 12, 2), 0, .35, 0, g);
    cyl(4.4, 4.4, .6, mat('#CBD5E1'), 0, 4.35, 0, g);
    cyl(2.4, 2.8, 20, facade('#F1F5F9', '#CBD5E1', 4, 14), 0, 4.9, 0, g);
    cyl(4.9, 3.2, 1.2, mat('#94A3B8'), 0, 24.9, 0, g);
    cyl(5, 5, 3.2, glass('#1E293B', .88), 0, 26.1, 0, g);
    cyl(5.6, 5.6, .5, mat('#E2E8F0'), 0, 29.3, 0, g);
    cyl(.18, .18, 3.5, mat('#475569'), 0, 29.8, 0, g);
    const rd = new THREE.Group(); rd.position.set(0, 32.8, 0); box(3.4, .5, .3, mat('#F8FAFC'), 0, 0, 0, rd); g.add(rd); SPIN.push({o: rd, s: .03});
    const bc = new THREE.Mesh(new THREE.SphereGeometry(.45, 16, 12), new THREE.MeshStandardMaterial({color: '#1FA45A', emissive: '#1FA45A', emissiveIntensity: 1.5})); bc.position.set(0, 34, 0); g.add(bc); window.__beacon = bc;
    return 35; },
};
Z.forEach(z => {
  const g = new THREE.Group(); g.position.set((z.x + z.w / 2) * U, 0, (z.y + z.d / 2) * U); g.userData.k = z.k; S.add(g);
  box(z.w * U + 2, .35, z.d * U + 2, mat('#FFFFFF', {roughness: .7}), 0, 0, 0, g);           // 받침판
  let b = .35; if (OFF.includes(z.k)) { office(z, g); b = .35 + HR + .45; }
  const top = DRAW[z.k](z, g, b); g.traverse(o => { if (o.isMesh) o.userData.k = z.k; }); PICK.push(g);
  LB3[z.k] = new THREE.Vector3(g.position.x, top + 1.6, g.position.z);
});

// ── 로봇: 3D라 옆 · 뒤 모습이 자연스럽게 보임 ──
function robot(z, parent, pos, desk) {
  const r = new THREE.Group(), body = mat('#F8FAFC', {roughness: .35}), dk = mat('#334155', {roughness: .5});
  cyl(.42, .5, .32, dk, 0, 0, 0, r);                                              // 바퀴 받침
  const b = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(.42, .55, 6, 16), body)); b.position.y = 1.0; r.add(b);
  box(.42, .3, .05, mat(z.ac, {emissive: z.ac, emissiveIntensity: .5}), 0, .95, .42, r);   // 가슴 판
  const hd = shadowy(new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), body)); hd.scale.set(1.1, .9, 1); hd.position.y = 1.85; r.add(hd);
  box(.62, .28, .1, mat('#0B1220', {roughness: .2, metalness: .4}), 0, 1.72, .36, r);      // 얼굴 화면
  const eyeM = new THREE.MeshStandardMaterial({color: z.ac, emissive: z.ac, emissiveIntensity: 1.6});
  [-.13, .13].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), eyeM); e.position.set(x, 1.86, .42); r.add(e); });
  cyl(.02, .02, .35, mat('#94A3B8'), 0, 2.2, 0, r); const tip = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), eyeM); tip.position.y = 2.6; r.add(tip);
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .5, 1.25, 0); const m = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(.09, .45, 4, 8), mat('#CBD5E1'))); m.position.y = -.3; a.add(m); r.add(a); return a; });
  r.position.copy(pos); r.scale.setScalar(desk ? 1.7 : 1.9); parent.add(r);
  const o = {r, z, arms, desk, eyeM, t: Math.random(), sp: .00045 + Math.random() * .0002}; BOTS.push(o); (window.BOT || []).push({z}); return o;
}
// 바깥을 걷는 로봇(구역 둘레 한 바퀴)
['rep', 'mt', 'kai', 'bot', 'sup', 'mkt', 'chk', 'ana', 'pred'].forEach((k, i) => { const z = ZK[k]; robot(z, S, new THREE.Vector3(), false).walk = true; });
function ring(z, t) { const m = 1.6, x0 = z.x * U - m, z0 = z.y * U - m, w = z.w * U + 2 * m, d = z.d * U + 2 * m, L = 2 * (w + d); let u = t * L;
  if (u < w) return [x0 + u, z0 + d]; u -= w; if (u < d) return [x0 + w, z0 + d - u]; u -= d; if (u < w) return [x0 + w - u, z0]; u -= w; return [x0, z0 + u]; }

// ── 드론 ──
function drone(z, rad, h, t0, col) {
  const g = new THREE.Group(); const led = new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: 1.4});
  const bd = shadowy(new THREE.Mesh(new THREE.SphereGeometry(.55, 20, 12), mat('#F8FAFC', {roughness: .3}))); bd.scale.set(1.2, .45, 1); g.add(bd);
  const cam = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), mat('#1E293B')); cam.position.set(0, -.25, .45); g.add(cam);
  const rot = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { const arm = box(1.3, .08, .12, mat('#64748B'), a * .6, -.02, b * .6, g); arm.rotation.y = a * b > 0 ? -Math.PI / 4 : Math.PI / 4;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .02, 20), new THREE.MeshStandardMaterial({color: '#94A3B8', transparent: true, opacity: .45})); p.position.set(a * 1.05, .12, b * 1.05); g.add(p); rot.push(p);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), led); l.position.set(a * 1.05, -.05, b * 1.05); g.add(l); });
  g.scale.setScalar(1.7); S.add(g); DRONES.push({g, z, rad, h, t: t0, rot, lp: null});
}
[['bot', 11, 20, 0, '#7E5FE6'], ['chk', 15, 38, .4, '#1FA45A'], ['rep', 12, 27, .2, '#3B6CF6'], ['mt', 13, 15, .55, '#E8962C'], ['kai', 11, 12, .1, '#EF5A5A'],
 ['mkt', 12, 22, .7, '#0EA5E9'], ['pred', 12, 20, .35, '#D97706'], ['sup', 12, 17, .85, '#9333EA'], ['ana', 11, 19, .45, '#16A37A']].forEach(a => drone(ZK[a[0]], ...a.slice(1)));

// ── 자동차 5종 ──
function makeCar(type, col) {
  const g = new THREE.Group(); const [L, W] = {sedan: [4.4, 2], suv: [4.6, 2.2], truck: [5.8, 2.2], van: [4.8, 2.2], bus: [8.4, 2.4]}[type];
  const paint = mat(col, {roughness: .35, metalness: .25}), win = mat('#1E3A5F', {roughness: .1, metalness: .5}), white = mat('#F1F5F9', {roughness: .5});
  const wheels = [];
  const wl = (x, z) => { const w = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .32, 18), mat('#111827', {roughness: .8}))); w.rotation.x = Math.PI / 2; w.position.set(x, .42, z); g.add(w); wheels.push(w); };
  const ax = type === 'bus' ? [-L / 2 + 1.4, L / 2 - 1.6] : [-L / 2 + 1, L / 2 - 1];
  ax.forEach(x => { wl(x, W / 2 - .12); wl(x, -W / 2 + .12); });
  if (type === 'truck') { box(1.8, 1.7, W, paint, L / 2 - .9, .35, 0, g); box(.05, .7, W - .4, win, L / 2 + .01, 1.2, 0, g); box(L - 2, 2.2, W, white, -1, .35, 0, g); }
  else if (type === 'van') { box(L, 2.1, W, paint, 0, .35, 0, g); box(.05, .8, W - .3, win, L / 2 + .01, 1.45, 0, g); box(L - 1.6, .6, .05, win, -.3, 1.5, W / 2 + .01, g); box(L - 1.6, .6, .05, win, -.3, 1.5, -W / 2 - .01, g); }
  else if (type === 'bus') { box(L, 2.5, W, paint, 0, .35, 0, g); box(L - 1, .8, .05, win, -.2, 1.6, W / 2 + .01, g); box(L - 1, .8, .05, win, -.2, 1.6, -W / 2 - .01, g); box(.05, 1.4, W - .3, win, L / 2 + .01, 1.2, 0, g); box(L, .12, W, white, 0, 2.85, 0, g); }
  else { const h = type === 'suv' ? 1.05 : .8; box(L, h, W, paint, 0, .35, 0, g);
    const cl = type === 'suv' ? L - 1.6 : L - 2.2, cx = type === 'suv' ? -.4 : -.2;
    box(cl, .85, W - .3, paint, cx, .35 + h, 0, g); box(cl - .3, .6, .05, win, cx, .45 + h, W / 2 - .14, g); box(cl - .3, .6, .05, win, cx, .45 + h, -W / 2 + .14, g);
    box(.05, .65, W - .5, win, cx + cl / 2 + .01, .45 + h, 0, g); }
  const hl = new THREE.MeshStandardMaterial({color: '#FEF3C7', emissive: '#FDE68A', emissiveIntensity: 1.2});
  [-1, 1].forEach(s => box(.06, .22, .4, hl, L / 2 + .02, .75, s * (W / 2 - .4), g));
  g.userData.wheels = wheels; return g;
}
[['sedan', '#3B6CF6', 'x', 29.8, 1, .05], ['truck', '#F8FAFC', 'x', 32.2, -1, .5], ['bus', '#16A37A', 'x', 29.8, 1, .55], ['suv', '#7E5FE6', 'z', 29.8, 1, .3],
 ['sedan', '#EF5A5A', 'z', 32.2, -1, .75], ['van', '#F59E0B', 'z', 32.2, -1, .05]].forEach(([ty, c, ax, lane, dir, t]) => { const g = makeCar(ty, c); g.scale.setScalar(1.25); S.add(g); CARS.push({g, ax, lane, dir, t}); });

// ── 이름표(화면 위 HTML, 3D 위치를 따라감) ──
const V = new THREE.Vector3();
function placeLabels() { const w = R.domElement.clientWidth, h = R.domElement.clientHeight;
  for (const k in LB3) { const el = window.LBEL && window.LBEL[k]; if (!el) continue; V.copy(LB3[k]).project(CAM);
    const vis = V.z < 1; el.style.display = vis ? '' : 'none'; el.style.transform = `translate(${(V.x * .5 + .5) * w}px,${(-V.y * .5 + .5) * h}px) translate(-50%,-100%)`; } }

// ── 누르면 상태 카드 ──
const RC = new THREE.Raycaster(), M2 = new THREE.Vector2(); let down = null;
R.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
R.domElement.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const r = R.domElement.getBoundingClientRect();
  M2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); RC.setFromCamera(M2, CAM);
  const hit = RC.intersectObjects(PICK, true).find(h => h.object.userData.k); if (hit && window.pick) window.pick(hit.object.userData.k, 1); });
window.__home = () => { CAM.position.copy(HOME.p); OC.target.copy(HOME.t); };
window.__zoom = f => { const d = CAM.position.clone().sub(OC.target).multiplyScalar(f); if (d.length() > OC.minDistance && d.length() < OC.maxDistance) CAM.position.copy(OC.target).add(d); };

function resize() { const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); CAM.aspect = w / h;
  CAM.position.copy(HOME.p.clone().sub(HOME.t).multiplyScalar(w / h < 1.2 ? 1.5 : 1).add(HOME.t)); HOME.p.copy(CAM.position); CAM.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now();
function tick(now) {
  const dt = Math.min(50, now - last); last = now; const T = now / 1000;
  if (!RM) {
    BOTS.forEach((o, i) => {
      if (o.walk) { const cyc = (T + i * 1.7) % 8, stop = cyc > 5.8; if (!stop) o.t = (o.t + o.sp * dt / 16) % 1;
        const [x, z] = ring(o.z, o.t), [x2, z2] = ring(o.z, (o.t + .002) % 1); o.r.position.set(x, .35, z); o.r.rotation.y = Math.atan2(x2 - x, z2 - z);
        o.arms.forEach((a, j) => a.rotation.x = stop ? 0 : Math.sin(T * 6 + i) * (j ? .5 : -.5)); o.r.position.y = .35 + (stop ? 0 : Math.abs(Math.sin(T * 8 + i)) * .06);
        o.eyeM.emissiveIntensity = stop ? .6 : 1.6; }
      else { o.arms[1].rotation.x = -.9 + Math.sin(T * 9 + i) * .25; o.arms[0].rotation.x = -.6 + Math.sin(T * 7 + i) * .2; o.r.rotation.y = Math.sin(T * .6 + i) * .25; }
    });
    DRONES.forEach((o, i) => { o.t = (o.t + .00011 * dt) % 1; const a = o.t * Math.PI * 2, cx = (o.z.x + o.z.w / 2) * U, cz = (o.z.y + o.z.d / 2) * U;
      const x = cx + Math.cos(a) * o.rad, z = cz + Math.sin(a) * o.rad; o.g.position.set(x, o.h + Math.sin(T * 1.6 + i) * .5, z); o.g.rotation.y = -a; o.g.rotation.z = .16;
      o.rot.forEach(p => p.rotation.y += .9); });
    CARS.forEach(o => { o.t = (o.t + .000035 * dt) % 1; const v = -140 + o.t * 330, p = o.dir > 0 ? v : 190 - (v + 140);
      if (o.ax === 'x') { o.g.position.set(p, 0, o.lane); o.g.rotation.y = o.dir > 0 ? 0 : Math.PI; } else { o.g.position.set(o.lane, 0, p); o.g.rotation.y = o.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
      o.g.userData.wheels.forEach(w => w.rotation.y += .2); });
    SPIN.forEach(s => s.o.rotation.y += s.s * dt / 16);
    if (window.__beacon) window.__beacon.material.emissiveIntensity = 1 + Math.abs(Math.sin(T * 3)) * 1.5;
  }
  OC.update(); R.render(S, CAM); placeLabels(); requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
window.__ready3d = true;
