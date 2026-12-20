// 작업 관제 사무실 시안(Three.js r170). 2026-12-20 사용자 요청("누가 뭘 하는지 보이는 AI 사무실 형태, 일단 시안만").
// 단면으로 자른 2층 사무실: 1층 = 보고서실 · 분석실 · 매칭실 · 카봇 상담실 · 리서치 구역, 2층(메자닌) = 점검실 · 총괄실 · 예측실.
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';

const host = document.getElementById('cv');
const R = new THREE.WebGLRenderer({antialias: true});
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.outputColorSpace = THREE.SRGBColorSpace; host.appendChild(R.domElement);
const S = new THREE.Scene(); S.background = new THREE.Color('#E9E6E1');
const CAM = new THREE.PerspectiveCamera(26, 1, 1, 600); CAM.position.set(70, 66, 80);
const OC = new OrbitControls(CAM, R.domElement); OC.target.set(0, 3, -2); OC.enableDamping = true; OC.maxPolarAngle = 1.2; OC.minPolarAngle = .4; OC.minDistance = 40; OC.maxDistance = 220; OC.zoomToCursor = true;
S.add(new THREE.HemisphereLight('#FFF8EE', '#C9BBA8', 1.5));
const SUN = new THREE.DirectionalLight('#FFF1DC', 2.2); SUN.position.set(-40, 90, 60); SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048);
Object.assign(SUN.shadow.camera, {left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 250}); SUN.shadow.bias = -.0004; SUN.shadow.normalBias = .03; S.add(SUN);

const MC = {}; const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MC[k] || (MC[k] = new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .6}, o))); };
const sh = m => { m.castShadow = m.receiveShadow = true; return m; };
const RG = {};
function rgeo(w, h, d, r) { const k = [w, h, d, r].join(); if (RG[k]) return RG[k]; r = Math.max(.03, Math.min(r, w / 2 - .01, d / 2 - .01)); const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bv = Math.min(.08, h * .25, r * .5); const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.01, h - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .8, bevelSegments: 2, curveSegments: 6}); g.rotateX(-Math.PI / 2); g.translate(0, bv, 0); return RG[k] = g; }
function rb(w, h, d, r, m, x, y, z, p = S, ry = 0) { const o = sh(new THREE.Mesh(rgeo(w, h, d, r), m)); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; }
function bx(w, h, d, m, x, y, z, p = S) { const o = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; }
function cy(r1, r2, h, m, x, y, z, p = S, s = 24) { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; }
function tex(draw, rep = 1) { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return t; }
const WOOD = tex(g => { g.fillStyle = '#C99B6D'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#C3936A' : '#CFA477'; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(90,60,30,.25)'; g.fillRect(0, i * 32 + 31, 256, 1); g.fillRect((i * 97) % 256, i * 32, 1, 32); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(110,70,35,.08)'; g.fillRect(Math.random() * 256, Math.random() * 256, 30, 1); } }, 6);
const CONC = tex(g => { g.fillStyle = '#D9D6D0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = 190 + Math.random() * 40 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 8},.35)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } }, 4);
const RUG = (a, b, c) => tex(g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = c; g.lineWidth = 10; g.strokeRect(8, 8, 240, 240); });
const flat = (w, d, t, x, y, z, p = S, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({map: t, roughness: .9})); o.rotation.x = -Math.PI / 2; o.rotation.z = ry; o.position.set(x, y, z); o.receiveShadow = true; p.add(o); return o; };

// ── 건물 껍데기: 바닥판(단면 띠) · 낮게 자른 벽 · 창 · 2층 메자닌 · 계단 · 유리 난간 ──
const W = 64, D = 44, H2 = 6.4, WALL = mat('#F4EFE7', {roughness: .8}), TRIM = mat('#FFFFFF', {roughness: .6});
rb(W + 2, 1.6, D + 2, 1.2, mat('#A99B88', {roughness: .9}), 0, -1.6, 0);                 // 단면 띠(흙 · 기초)
rb(W + 1.4, .3, D + 1.4, 1, mat('#E7E1D7'), 0, -.3, 0);
flat(W, D, WOOD, 0, .02, 0);
bx(W, 3.2, .6, WALL, 0, 0, -D / 2 + .3); bx(.6, 3.2, D, WALL, -W / 2 + .3, 0, 0);       // 뒤 · 왼쪽 바깥벽(낮게 자름)
for (let i = 0; i < 5; i++) { const x = -W / 2 + 8 + i * 12; bx(5, 2, .7, mat('#BFD6EA', {roughness: .1, metalness: .2, transparent: true, opacity: .7}), x, .8, -D / 2 + .3); }
for (let i = 0; i < 3; i++) bx(.7, 2, 5, mat('#BFD6EA', {roughness: .1, metalness: .2, transparent: true, opacity: .7}), -W / 2 + .3, .8, -D / 2 + 9 + i * 12);
// 2층 메자닌(뒤쪽 절반)
const MZ = {x0: -W / 2, x1: W / 2, z0: -D / 2, z1: -2};
rb(W, .7, MZ.z1 - MZ.z0, .3, mat('#F2EEE8'), 0, H2 - .7, (MZ.z0 + MZ.z1) / 2);
flat(W - .4, MZ.z1 - MZ.z0 - .4, WOOD, 0, H2 + .01, (MZ.z0 + MZ.z1) / 2);
bx(W, 3, .6, WALL, 0, H2, -D / 2 + .3); bx(.6, 3, MZ.z1 - MZ.z0, WALL, -W / 2 + .3, H2, (MZ.z0 + MZ.z1) / 2);
[-W / 2 + 10, -8, 8, W / 2 - 10].forEach(x => cy(.35, .35, H2 - .7, TRIM, x, 0, MZ.z1 - .4, S, 16));     // 기둥
const GL = mat('#DDEBF5', {roughness: .05, metalness: .1, transparent: true, opacity: .35}), RAIL = mat('#2B2B2B', {roughness: .4, metalness: .6});
bx(W - 14, 1.1, .08, GL, -7, H2, MZ.z1 - .1); bx(W - 14, .08, .12, RAIL, -7, H2 + 1.1, MZ.z1 - .1);       // 유리 난간
// 계단(오른쪽 앞 → 2층)
for (let i = 0; i < 12; i++) rb(5, .3, 1.15, .1, mat('#D8B48A'), W / 2 - 4, i * (H2 / 12), MZ.z1 + 12.6 - i * 1.15);
bx(.08, 1.1, 14, GL, W / 2 - 6.6, H2 / 2, MZ.z1 + 6.3).rotation.x = Math.atan2(H2, 13.8);
// 칸막이 벽(낮게)
const part = (x, z, w, d, y = 0) => bx(w, 2.4, d, WALL, x, y, z);
part(-18, 6, .4, 14); part(-4, 6, .4, 14); part(10, 6, .4, 14);
part(-10, -12, .4, 18, H2); part(10, -12, .4, 18, H2);

// ── 가구 ──
const WHITE = mat('#FAFAF8', {roughness: .5}), DARK = mat('#2F3540', {roughness: .5}), SCR = c => new THREE.MeshStandardMaterial({color: '#0F172A', emissive: c, emissiveIntensity: .7});
function desk(x, y, z, ry = 0, c = '#3B82F6') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g);
  rb(4.2, .16, 2, .2, WHITE, 0, 1.25, 0, g); [[-1.9, -.8], [1.9, -.8], [-1.9, .8], [1.9, .8]].forEach(([a, b]) => cy(.06, .06, 1.25, mat('#9CA3AF'), a, 0, b, g, 8));
  bx(1.8, 1.05, .08, SCR(c), -.6, 1.55, -.6, g); bx(.15, .3, .15, DARK, -.6, 1.41, -.55, g); bx(1.3, .8, .06, SCR(c), 1.1, 1.5, -.55, g).rotation.y = -.35;
  bx(1.1, .05, .4, DARK, -.4, 1.41, .1, g); cy(.12, .1, .22, mat('#E8D7C3'), 1.6, 1.41, .4, g, 12);
  const ch = new THREE.Group(); ch.position.set(0, 0, 1.6); g.add(ch); cy(.5, .5, .1, DARK, 0, .1, 0, ch, 16); cy(.05, .05, .7, DARK, 0, .1, 0, ch, 8); rb(1.1, .18, 1, .25, mat('#E9E4DC'), 0, .8, 0, ch); rb(1.1, .9, .18, .2, mat('#E9E4DC'), 0, .95, .45, ch);
  return g; }
function plant(x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); S.add(g); cy(.45, .35, .8, mat('#E8E0D4'), 0, 0, 0, g, 18);
  const lf = mat('#3E8E4A', {roughness: .7}), lf2 = mat('#5BAE5E', {roughness: .7});
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, l = sh(new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), i % 2 ? lf : lf2)); l.scale.set(.5, 1.3, .25); l.position.set(Math.cos(a) * .4, 1.6 + (i % 3) * .3, Math.sin(a) * .4); l.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); g.add(l); } }
function sofa(x, y, z, ry, c) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g); const m = mat(c, {roughness: .85});
  rb(4.6, .8, 2, .45, m, 0, .2, 0, g); rb(4.6, 1.1, .6, .3, m, 0, .6, -.7, g); rb(.6, .9, 2, .25, m, -2.3, .4, 0, g); rb(.6, .9, 2, .25, m, 2.3, .4, 0, g); }
function shelf(x, y, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g); bx(3.6, 2.6, .7, mat('#E6DCCB'), 0, 0, 0, g);
  const C = ['#D9534F', '#4A7BD0', '#E8A23B', '#5BA86B', '#8E6CC7', '#F2F2F2']; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) if ((i + r) % 4) bx(.28, .62, .5, mat(C[(i * 3 + r) % C.length]), -1.55 + i * .37, .15 + r * .82, .12, g); }
function board(x, y, z, ry, c) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g); bx(3.6, 2.2, .12, WHITE, 0, 1, 0, g);
  [0, 1, 2, 3].forEach(i => bx(.45, .4 + i * .35, .05, mat(c), -1.1 + i * .7, 1.3, .08, g)); cy(.05, .05, 1, mat('#9CA3AF'), -1.5, 0, 0, g, 8); cy(.05, .05, 1, mat('#9CA3AF'), 1.5, 0, 0, g, 8); }
function rtable(x, y, z, n = 4) { cy(1.4, 1.4, .12, WHITE, x, y + 1.15, z); cy(.12, .3, 1.15, mat('#B9B2A6'), x, y, z, S, 12); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; rb(.9, .7, .9, .3, mat('#F1ECE4'), x + Math.cos(a) * 2, y, z + Math.sin(a) * 2); } }

// 1층 앞: 보고서실 · 분석실 · 매칭실 · 카봇 상담실
const ROOMS = [];
const room = (k, n, role, x, y, z, ac) => ROOMS.push({k, n, role, x, y, z, ac});
desk(-25, 0, 8, 0, '#3B6CF6'); desk(-25, 0, 15, Math.PI, '#3B6CF6'); shelf(-29, 0, 2, Math.PI / 2);
desk(-11, 0, 8, 0, '#16A37A'); board(-11, 0, 15.5, Math.PI, '#16A37A'); plant(-5.5, 0, 17, 1);
desk(3, 0, 8, 0, '#E8962C'); board(3, 0, 15.5, Math.PI, '#E8962C');
rb(6, 1.3, 1.6, .5, WHITE, 18, 0, 9); bx(1.6, 1, .08, SCR('#7E5FE6'), 18, 1.35, 8.6); sofa(19, 0, 16, Math.PI, '#3550B8'); sofa(25.5, 0, 13, -Math.PI / 2, '#E2733E');
flat(8, 6, RUG('#2D3A8C', '#F2C230', '#F4F1EA'), 21, .03, 14);
// 1층 뒤(메자닌 아래): 리서치 · 출품 구조 · 선적 구역
desk(-22, 0, -14, 0, '#0EA5E9'); shelf(-29, 0, -12, Math.PI / 2); shelf(-25, 0, -19.5, 0);
desk(-6, 0, -14, 0, '#9333EA'); bx(1.4, 2.2, 1, mat('#CBD5E1'), -1.5, 0, -18.5); bx(1.4, 2.2, 1, mat('#CBD5E1'), 0, 0, -18.5);
desk(12, 0, -14, 0, '#E5484D'); rtable(22, 0, -12, 4); plant(28, 0, -18, 1.2);
// 2층: 점검실 · 총괄실 · 예측실
[-26, -21].forEach(x => desk(x, H2, -16, 0, '#475569')); bx(8, 2.6, .2, mat('#111827', {emissive: '#1FA45A', emissiveIntensity: .25}), -23, H2 + .4, -21.4);
flat(12, 9, RUG('#EAD9C3', '#D8C2A6', '#8B6B4A'), 0, H2 + .03, -13); rb(5, 1.3, 2.2, .3, mat('#3A2A20', {roughness: .5}), 0, H2, -15.5); sofa(-3.5, H2, -9, 0, '#F4EFE7'); sofa(3.5, H2, -9, 0, '#F4EFE7');
bx(4, 2.4, .1, mat('#FF6B9A', {emissive: '#FF6B9A', emissiveIntensity: .15}), 0, H2 + 1.2, -21.6); plant(-7, H2, -19.5, 1.1); plant(7, H2, -19.5, 1.1);
desk(21, H2, -15, 0, '#E8962C'); board(26, H2, -19.5, 0, '#F2B12B'); plant(28.5, H2, -6, 1);
plant(-29, 0, 19, 1.3); plant(13, 0, 19.5, 1);

// ── 로봇 ──
const BOTS = [];
function robot(ac, x, y, z, ry, desk, s = 1.5) { const r = new THREE.Group(), body = mat('#F8FAFC', {roughness: .35}), dk = mat('#334155', {roughness: .5});
  cy(.42, .5, .32, dk, 0, 0, 0, r, 20); const b = sh(new THREE.Mesh(new THREE.CapsuleGeometry(.42, .55, 6, 16), body)); b.position.y = 1.0; r.add(b);
  bx(.42, .3, .05, mat(ac, {emissive: ac, emissiveIntensity: .5}), 0, .8, .42, r);
  const hd = sh(new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), body)); hd.scale.set(1.1, .9, 1); hd.position.y = 1.85; r.add(hd);
  bx(.62, .28, .1, mat('#0B1220', {roughness: .2, metalness: .4}), 0, 1.58, .36, r);
  const eye = new THREE.MeshStandardMaterial({color: ac, emissive: ac, emissiveIntensity: 1.6}); [-.13, .13].forEach(q => { const e = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), eye); e.position.set(q, 1.86, .42); r.add(e); });
  const arms = [-1, 1].map(sx => { const a = new THREE.Group(); a.position.set(sx * .5, 1.25, 0); const m = sh(new THREE.Mesh(new THREE.CapsuleGeometry(.09, .45, 4, 8), mat('#CBD5E1'))); m.position.y = -.3; a.add(m); r.add(a); return a; });
  r.position.set(x, y, z); r.rotation.y = ry; r.scale.setScalar(s); S.add(r); const o = {r, arms, desk}; BOTS.push(o); return o; }
function human(x, y, z) {   // 총괄 감시봇: 검정 사람 형태 · 황금 눈
  const r = new THREE.Group(), blk = mat('#050608', {roughness: .18, metalness: .8}), eyeG = new THREE.MeshStandardMaterial({color: '#FFD54A', emissive: '#F5B70A', emissiveIntensity: 2.2});
  const cap = (rad, len, x0, y0, p) => { const o = sh(new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 8, 16), blk)); o.position.set(x0, y0, 0); p.add(o); return o; };
  const legs = [-1, 1].map(sx => { const hp = new THREE.Group(); hp.position.set(sx * .2, 1, 0); r.add(hp); cap(.13, .38, 0, -.25, hp); const kn = new THREE.Group(); kn.position.y = -.5; hp.add(kn); cap(.115, .36, 0, -.22, kn); return {hp, kn}; });
  const t = sh(new THREE.Mesh(new THREE.CylinderGeometry(.36, .26, .78, 20), blk)); t.position.y = 1.5; r.add(t);
  const c = sh(new THREE.Mesh(new THREE.SphereGeometry(.38, 20, 12), blk)); c.scale.set(1.15, .62, .8); c.position.y = 1.78; r.add(c);
  const h = sh(new THREE.Mesh(new THREE.SphereGeometry(.24, 24, 16), blk)); h.scale.set(.92, 1.08, 1); h.position.y = 2.3; r.add(h);
  const v = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .2, 6, 12), eyeG); v.rotation.z = Math.PI / 2; v.position.set(0, 2.32, .2); r.add(v);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.34, .03, 8, 40), eyeG); halo.rotation.x = Math.PI / 2; halo.position.y = 2.72; r.add(halo);
  const arms = [-1, 1].map(sx => { const a = new THREE.Group(); a.position.set(sx * .47, 1.84, 0); cap(.09, .34, 0, -.24, a); cap(.08, .3, 0, -.68, a); r.add(a); return a; });
  r.position.set(x, y, z); r.scale.setScalar(2.4); S.add(r); return {r, legs, arms, halo}; }

// 방 · 로봇 · 이름표(역할이 겹치지 않게 하나씩)
const P = window.OFFICE || [];
const SEAT = {rep: [-25, 0, 10], ana: [-11, 0, 10], mt: [3, 0, 10], bot: [18, 0, 10.8], mkt: [-22, 0, -12], sup: [-6, 0, -12], kai: [12, 0, -12], chk: [-23.5, H2, -14], pred: [21, H2, -13]};
P.forEach(p => { const s = SEAT[p.k]; if (!s) return; robot(p.ac, s[0], s[1] + .15, s[2], Math.PI, true); room(p.k, p.n, p.role, s[0], s[1], s[2], p.ac); });
const W1 = robot('#16A37A', 0, 0, 2, 0, false), W2 = robot('#0EA5E9', -14, 0, -4, 0, false);   // 자료를 들고 오가는 로봇 둘
const BOSS = human(0, H2, -12); room('cmd', '총괄 감시봇', '통제', 0, H2, -12, '#0B0F17');
window.ROOMS3 = ROOMS;

// ── 이름표 · 말풍선 위치 ──
const V = new THREE.Vector3();
function place() { const w = R.domElement.clientWidth, h = R.domElement.clientHeight;
  ROOMS.forEach(o => { const el = document.getElementById('lb_' + o.k); if (!el) return; const pos = o.k === 'cmd' ? BOSS.r.position : new THREE.Vector3(o.x, o.y, o.z);
    V.set(pos.x, pos.y + (o.k === 'cmd' ? 7.6 : 5.2), pos.z).project(CAM); el.style.transform = `translate(${(V.x * .5 + .5) * w}px,${(-V.y * .5 + .5) * h}px) translate(-50%,-100%)`; });
  const bb = document.getElementById('bub'); if (bb && bb.dataset.k) { const o = ROOMS.find(q => q.k === bb.dataset.k); if (o) { const pos = o.k === 'cmd' ? BOSS.r.position : new THREE.Vector3(o.x, o.y, o.z);
    V.set(pos.x, pos.y + (o.k === 'cmd' ? 7.6 : 5.2), pos.z).project(CAM); bb.style.transform = `translate(${(V.x * .5 + .5) * w}px,${(-V.y * .5 + .5) * h - 46}px) translate(-50%,-100%)`; } } }
window.__focusRoom = k => { const o = ROOMS.find(q => q.k === k); if (!o) return; const t = new THREE.Vector3(o.x, o.y + 2, o.z), d = CAM.position.clone().sub(OC.target).normalize().multiplyScalar(62);
  FLY.p0 = CAM.position.clone(); FLY.g0 = OC.target.clone(); FLY.p1 = t.clone().add(d); FLY.g1 = t; FLY.t0 = performance.now(); FLY.on = true; };
window.__homeRoom = () => { FLY.p0 = CAM.position.clone(); FLY.g0 = OC.target.clone(); FLY.p1 = new THREE.Vector3(70, 66, 80); FLY.g1 = new THREE.Vector3(0, 3, -2); FLY.t0 = performance.now(); FLY.on = true; };
const FLY = {on: false};

function resize() { const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); CAM.aspect = w / h; CAM.fov = w / h < 1 ? 38 : 26; CAM.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
function walkPath(t, pts) { const n = pts.length, u = (t % 1) * n, i = Math.floor(u), f = u - i, a = pts[i], b = pts[(i + 1) % n]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; }
const P1 = [[-25, 4], [-11, 4], [3, 4], [18, 4], [18, -6], [-6, -6], [-22, -6], [-25, 4]], P2 = [[-22, -6], [12, -6], [12, 2], [-11, 2], [-22, -6]], PB = [[-22, -11], [20, -11], [0, -7], [-22, -11]];
function tick(now) { const T = now / 1000;
  if (!RM) { BOTS.forEach((o, i) => { if (o.desk) { o.arms[1].rotation.x = -.9 + Math.sin(T * 9 + i) * .25; o.arms[0].rotation.x = -.6 + Math.sin(T * 7 + i) * .2; } });
    [[W1, P1, .022], [W2, P2, .028]].forEach(([o, pts, sp], i) => { const [x, z, a] = walkPath(T * sp, pts); o.r.position.set(x, Math.abs(Math.sin(T * 8 + i)) * .08, z); o.r.rotation.y = a; o.arms.forEach((m, j) => m.rotation.x = Math.sin(T * 6) * (j ? .5 : -.5)); });
    { const [x, z, a] = walkPath(T * .02, PB), ph = T * 5.5; BOSS.r.position.set(x, H2 + Math.abs(Math.sin(ph)) * .08, z); BOSS.r.rotation.y = a;
      BOSS.legs.forEach((l, j) => { const q = Math.sin(ph) * (j ? -.6 : .6); l.hp.rotation.x = q; l.kn.rotation.x = Math.max(0, -q) * .9; }); BOSS.arms.forEach((m, j) => m.rotation.x = Math.sin(ph) * (j ? .5 : -.5)); BOSS.halo.rotation.z += .02; } }
  if (FLY.on) { const u = Math.min(1, (now - FLY.t0) / 700), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; CAM.position.lerpVectors(FLY.p0, FLY.p1, e); OC.target.lerpVectors(FLY.g0, FLY.g1, e); if (u >= 1) FLY.on = false; }
  OC.update(); R.render(S, CAM); place(); requestAnimationFrame(tick); }
requestAnimationFrame(tick); window.__ready3d = true;
