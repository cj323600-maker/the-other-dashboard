// 작업 관제 3D 사무실. 2026-12-25 사용자 지시("관제센터 사무실 형태로", "3d로"): 한 층짜리 사무실 단면, 방 8개 + 가운데 관제실
// 가구 · 사람 모형은 MATCH-UP 3D 사무실(매칭테이블/tools mt_office)에서 가져와 다듬음. 숫자와 상태는 index.html이 window.OFC.set(…)으로 넘김
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
const host = document.getElementById('cv'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 느린 기기 대비: LV 0 = 보통, 1 = 해상도 낮춤, 2 = 멈춘 그림(돌리거나 값이 바뀔 때만 다시 그림). 자동 점검 창은 처음부터 2
const AUTO = navigator.webdriver || /[?&]lc=1/.test(location.search); let LV = AUTO ? 2 : 0, need = 0;
const R = new THREE.WebGLRenderer({antialias: !AUTO, alpha: true, powerPreference: 'low-power'});
R.setPixelRatio(AUTO ? .5 : Math.min(devicePixelRatio, 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0);
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.outputColorSpace = THREE.SRGBColorSpace; host.appendChild(R.domElement);
const S = new THREE.Scene(), CAM = new THREE.PerspectiveCamera(20, 1, 20, 900), OC = new OrbitControls(CAM, R.domElement);
Object.assign(OC, {enableDamping: true, enablePan: false, maxPolarAngle: 1.25, minPolarAngle: .45, minAzimuthAngle: -.5, maxAzimuthAngle: .7, zoomSpeed: .7, rotateSpeed: .6});
S.add(new THREE.HemisphereLight('#FFFFFF', '#C5D0E2', 1.75));
const SUN = new THREE.DirectionalLight('#FFF4E2', 2.35); SUN.position.set(-46, 84, 58); SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048);
Object.assign(SUN.shadow.camera, {left: -56, right: 56, top: 46, bottom: -40, near: 10, far: 230}); SUN.shadow.bias = -.0009; SUN.shadow.normalBias = .05; SUN.shadow.radius = 5; S.add(SUN);

// ── 만드는 도구 ──
const MC = {}, mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MC[k] || (MC[k] = new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .65}, o))); };
const sh = m => { m.castShadow = m.receiveShadow = true; return m; }, RG = {};
function rgeo(w, h, d, r) { const k = [w, h, d, r].join(); if (RG[k]) return RG[k]; r = Math.max(.03, Math.min(r, w / 2 - .01, d / 2 - .01)); const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bv = Math.min(.07, h * .25, r * .5), g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.01, h - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .8, bevelSegments: 2, curveSegments: 5}); g.rotateX(-Math.PI / 2); g.translate(0, bv, 0); return RG[k] = g; }
const rb = (w, h, d, r, m, x, y, z, p = S, ry = 0) => { const o = sh(new THREE.Mesh(rgeo(w, h, d, r), m)); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
const bx = (w, h, d, m, x, y, z, p = S) => { const o = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; };
const cy = (r1, r2, h, m, x, y, z, p = S, s = 18) => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; };
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const flat = (w, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; S.add(o); return o; };
const grp = (x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g); return g; };

// ── 색 ──
const NAVY = '#13254D', WHITE = mat('#FBFCFE', {roughness: .5}), DARK = mat('#26334D', {roughness: .5}), STEEL = mat('#A9B4C6', {roughness: .4, metalness: .5}), WALL = mat('#F6F8FC', {roughness: .85}), CAP = mat('#46536E', {roughness: .7}),
  GLASS = new THREE.MeshStandardMaterial({color: '#CFE0F5', roughness: .08, metalness: .1, transparent: true, opacity: .26, depthWrite: false}), CHAIR = mat('#DCE4F0', {roughness: .8}), OAK = mat('#D9B98F', {roughness: .7});

// ── 바닥 · 벽 ──
const W = 88, X = i => -W / 2 + 11 + i * 22, ZB = -17, ZH0 = -6.6, ZH1 = 5.4, ZF = 16;          // 방 폭 22, 뒤 방 · 복도(관제실) · 앞 방
const WOOD = cvs(512, 512, (g, w) => { g.fillStyle = 'rgb(220,199,170)'; g.fillRect(0, 0, w, w); for (let r = 0; r < 16; r++) { const off = (r * 173) % 512; for (let k = -1; k < 3; k++) { const v = ((r * 7 + k * 13) % 5) * 4; g.fillStyle = `rgb(${226 - v},${205 - v},${176 - v})`; g.fillRect(off + k * 256, r * 32, 255, 31); } g.fillStyle = 'rgba(120,90,55,.22)'; g.fillRect(0, r * 32 + 31, w, 1); } });
WOOD.wrapS = WOOD.wrapT = THREE.RepeatWrapping; WOOD.repeat.set(7, 1.1);
const CARP = c => { const t = cvs(256, 256, (g, w) => { g.fillStyle = c; g.fillRect(0, 0, w, w); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillStyle = 'rgba(20,40,90,.035)'; g.fillRect(i * 128, j * 128, 128, 128); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2.4); return new THREE.MeshStandardMaterial({map: t, roughness: .95}); };
rb(W + 1.8, 1.1, ZF - ZB + 1.8, .7, mat('#CBD5E6', {roughness: .9}), 0, -1.12, (ZF + ZB) / 2);
flat(W, ZF - ZB, new THREE.MeshStandardMaterial({map: WOOD, roughness: .75}), 0, .02, (ZF + ZB) / 2);
{ const t = cvs(512, 256, (g, w, h) => { g.filter = 'blur(16px)'; g.fillStyle = 'rgba(46,66,112,.5)'; g.fillRect(54, 50, w - 108, h - 100); });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.2, 52), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false})); o.rotation.x = -Math.PI / 2; o.position.set(1.4, -1.25, 1.6); o.renderOrder = -1; S.add(o); }
const HB = 5.2, HL = 1.1;
bx(W + .5, HB, .5, WALL, 0, 0, ZB - .25); bx(W + .6, .18, .62, CAP, 0, HB, ZB - .25);          // 뒷벽
bx(.5, HB, ZF - ZB, WALL, -W / 2 - .25, 0, (ZF + ZB) / 2); bx(.62, .18, ZF - ZB + .3, CAP, -W / 2 - .25, HB, (ZF + ZB) / 2);          // 왼쪽 벽
bx(.4, HL, ZF - ZB, WALL, W / 2 + .2, 0, (ZF + ZB) / 2); bx(.5, .1, ZF - ZB + .2, CAP, W / 2 + .2, HL, (ZF + ZB) / 2);          // 오른쪽 · 앞은 낮은 턱
bx(W + .8, .5, .4, WALL, 0, 0, ZF + .2); bx(W + .9, .08, .5, CAP, 0, .5, ZF + .2);
{ const win = mat('#BBD6F2', {roughness: .1, metalness: .15, emissive: '#BBD9FF', emissiveIntensity: .25}); for (let i = 0; i < 4; i++) [-6.6, 6.6].forEach(d => bx(4.6, 2.3, .1, win, X(i) + d, 1.9, ZB + .03)); for (let i = 0; i < 2; i++) bx(.1, 2.3, 5.4, win, -W / 2 + .03, 1.9, i ? 10.8 : -11.8); }
const glassW = (x, z, w, h = 3) => { bx(w, h, .1, GLASS, x, 0, z).castShadow = false; bx(w, .12, .2, CAP, x, h, z); bx(w, .1, .2, CAP, x, 0, z); }, glassD = (x, z, d, h = 3) => { bx(.1, h, d, GLASS, x, 0, z).castShadow = false; bx(.2, .12, d, CAP, x, h, z); bx(.2, .1, d, CAP, x, 0, z); };
for (let i = 0; i < 3; i++) { bx(.35, 4, ZH0 - ZB, WALL, X(i) + 11, 0, (ZB + ZH0) / 2); bx(.45, .14, ZH0 - ZB, CAP, X(i) + 11, 4, (ZB + ZH0) / 2); glassD(X(i) + 11, (ZH1 + ZF) / 2, ZF - ZH1, 2); }
for (let i = 0; i < 4; i++) { glassW(X(i) - 3.6, ZH0, 14.4); glassW(X(i) + 9.2, ZH0, 3.4); [3.6, 7.5].forEach(d => bx(.16, 3, .2, CAP, X(i) + d, 0, ZH0)); glassW(X(i) - 3.6, ZH1, 14.4, 2); glassW(X(i) + 9.2, ZH1, 3.4, 2); }          // 문 자리를 비운 유리벽

// ── 가구 ──
const CH = [                                               // 모니터 그림 3종
  (g, w, h, c) => { [.35, .5, .42, .66, .58, .8].forEach((v, i) => { g.fillStyle = i == 5 ? '#fff' : c; g.fillRect(w * (.1 + i * .14), h * (.88 - v * .7), w * .09, h * v * .7); }); },
  (g, w, h, c) => { g.strokeStyle = c; g.lineWidth = h * .055; g.lineJoin = 'round'; g.beginPath(); [.7, .52, .6, .36, .44, .2].forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](w * (.1 + i * .16), h * v)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w * .9, h * .2, h * .06, 0, 7); g.fill(); },
  (g, w, h, c) => { for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(w * .08, h * (.14 + i * .16), w * .84, h * .08); g.fillStyle = i == 1 ? '#fff' : c; g.fillRect(w * .08, h * (.14 + i * .16), w * [.6, .74, .4, .55, .3][i], h * .08); } }];
const SCM = {}, scr = (k, c) => SCM[k + c] || (SCM[k + c] = new THREE.MeshBasicMaterial({map: cvs(256, 160, (g, w, h) => { g.fillStyle = '#0D1A38'; g.fillRect(0, 0, w, h); CH[k](g, w, h, c); }), toneMapped: false}));
const mon = (w, h, m, x, y, z, ry, p) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); bx(w + .1, h + .1, .07, DARK, 0, -.05, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(0, h / 2, .045); g.add(s); return g; };
function chair(x, z, ry, p) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); cy(.5, .55, .1, DARK, 0, .08, 0, g, 14); cy(.06, .06, .7, STEEL, 0, .1, 0, g, 8); rb(1.15, .2, 1.05, .28, CHAIR, 0, .8, 0, g); rb(1.1, 1.05, .2, .1, CHAIR, 0, 1, .52, g); }
function desk(x, z, c, k, ry = 0) { const g = grp(x, 0, z, ry); rb(4.6, .16, 2.1, .18, WHITE, 0, 1.28, 0, g); [-2, 2].forEach(a => bx(.1, 1.28, 1.7, STEEL, a, 0, 0, g)); bx(3.9, .7, .06, mat('#E7EDF6'), 0, .5, -.8, g);
  mon(1.9, 1.15, scr(k, c), -.75, 1.6, -.5, .1, g); mon(1.5, .98, scr((k + 1) % 3, c), 1.15, 1.6, -.42, -.28, g); [-.75, 1.15].forEach(a => bx(.12, .2, .12, DARK, a, 1.42, -.55, g)); bx(1.15, .05, .42, mat('#C6D0E0'), -.5, 1.44, .35, g); cy(.12, .1, .24, mat(c), 1.75, 1.44, .5, g, 12); chair(0, 1.75, 0, g); return g; }
const LF = [mat('#3C8C55', {roughness: .8}), mat('#57AC6B', {roughness: .8})];
function plant(x, z, s = 1) { const g = grp(x, 0, z); g.scale.setScalar(s); cy(.5, .38, .85, WHITE, 0, 0, 0, g, 20); cy(.44, .44, .05, mat('#6B4F3A'), 0, .82, 0, g, 16); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28, o = sh(new THREE.Mesh(new THREE.SphereGeometry(.55, 9, 7), LF[i % 2])); o.scale.set(.42, 1.35, .2); o.position.set(Math.cos(a) * .42, 1.7 + (i % 3) * .34, Math.sin(a) * .42); o.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); g.add(o); } }
const shelf = (x, z, ry = 0) => { const g = grp(x, 0, z, ry), C = ['#3D74D9', '#93B4EC', '#2B3E68', '#E4EAF4', '#6E8FCB', '#F2B94B']; bx(4, 3, .8, WHITE, 0, 0, 0, g); for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) if ((i * 3 + r) % 7) bx(.27, .68, .5, mat(C[(i * 5 + r * 2) % 6]), -1.7 + i * .375, .16 + r * .95, .2, g); };
const board = (x, z, w, h, m, y = 1.2) => { bx(w + .24, h + .24, .1, DARK, x, y - .12, z); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y + h / 2, z + .07); S.add(s); };
const rtable = (x, z, r = 1.5) => { cy(r, r, .14, WHITE, x, 1.2, z, S, 32); cy(.14, .5, 1.2, STEEL, x, 0, z, S, 14); };
function car(x, y, z, c, s = 1, ry = 0) { const g = grp(x, y, z, ry); g.scale.setScalar(s); rb(3.6, .62, 1.6, .5, mat(c, {roughness: .3, metalness: .25}), 0, .26, 0, g); rb(1.95, .56, 1.36, .42, mat('#1E2A44', {roughness: .15, metalness: .3}), -.15, .84, 0, g); rb(1.6, .1, 1.2, .3, mat(c, {roughness: .3, metalness: .25}), -.15, 1.36, 0, g); [[-1.1, .78], [1.1, .78], [-1.1, -.78], [1.1, -.78]].forEach(([a, b]) => { const w = cy(.33, .33, .2, DARK, a, .12, b, g, 16); w.rotation.x = Math.PI / 2; w.position.y = .33; }); }

// ── 사람 ──
const PPL = [], SKIN = mat('#F0C7A4', {roughness: .7}), HAIR = [mat('#2A2521'), mat('#553A25'), mat('#1D1A18')], PANT = mat('#2D3950', {roughness: .8});
function person(c, x, z, ry, sit, hi = 0) {
  const r = new THREE.Group(), T = mat(c, {roughness: .8}), cap = (a, l, m, px, py, pz, p) => { const o = sh(new THREE.Mesh(new THREE.CapsuleGeometry(a, l, 5, 10), m)); o.position.set(px, py, pz); p.add(o); return o; };
  const legs = [-1, 1].map(s => { const hp = new THREE.Group(); hp.position.set(s * .17, .95, 0); r.add(hp); cap(.13, .38, PANT, 0, -.25, 0, hp); const kn = new THREE.Group(); kn.position.y = -.5; hp.add(kn); cap(.11, .34, PANT, 0, -.22, 0, kn); const f = sh(new THREE.Mesh(rgeo(.22, .12, .38, .08), mat('#1B2436'))); f.position.set(0, -.48, .07); kn.add(f); return {hp, kn}; });
  const body = new THREE.Group(); r.add(body); const t = sh(new THREE.Mesh(new THREE.CapsuleGeometry(.3, .45, 6, 14), T)); t.position.y = 1.42; t.scale.set(1, 1, .72); body.add(t); cy(.08, .09, .14, SKIN, 0, 1.86, 0, body, 10);
  const hd = new THREE.Group(); hd.position.y = 2.17; body.add(hd); const h = sh(new THREE.Mesh(new THREE.SphereGeometry(.23, 18, 12), SKIN)); h.scale.set(.95, 1.08, .98); hd.add(h); const hr = sh(new THREE.Mesh(new THREE.SphereGeometry(.25, 18, 10, 0, 6.283, 0, 1.75), HAIR[hi % 3])); hr.position.set(0, .03, -.02); hr.rotation.x = -.25; hd.add(hr);
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .36, 1.68, 0); cap(.08, .3, T, 0, -.2, 0, a); const el = new THREE.Group(); el.position.y = -.42; a.add(el); cap(.07, .26, T, 0, -.16, 0, el); const hn = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), SKIN); hn.position.y = -.35; el.add(hn); body.add(a); return {a, el}; });
  if (sit) { legs.forEach(l => { l.hp.rotation.x = -1.45; l.kn.rotation.x = 1.45; }); arms.forEach(o => { o.a.rotation.x = -.6; o.el.rotation.x = -.85; }); }
  r.position.set(x, sit ? -.3 : 0, z); r.rotation.y = ry; r.scale.setScalar(1.55); S.add(r); const o = {r, legs, arms, hd, sit}; PPL.push(o); return o; }
const seat = (x, z, c, k, hi) => { desk(x, z, c, k); person(c, x, z + 1.7, Math.PI, true, hi); };

// ── 방 8개 ──
const C = ['#2F6FE4', '#1D8FA6', '#4B66C9', '#7A5AD6', '#2F6FE4', '#1D8FA6', '#4B66C9', '#7A5AD6'], TINT = ['#C6D8F6', '#C2E2EA', '#CDD5F2', '#DACFF4'];
for (let i = 0; i < 8; i++) { const b = i < 4; flat(21.4, (b ? ZH0 - ZB : ZF - ZH1) - .5, CARP(TINT[i % 4]), X(i % 4), .05, b ? (ZB + ZH0) / 2 : (ZH1 + ZF) / 2); }
const ZR = -13, ZQ = 9.4;
// 뒤: 보고서실 · 분석실 · 시장 정보실 · 예측실
[-6.6, 0, 6.6].forEach((d, i) => seat(X(0) + d, ZR, C[0], i, i)); shelf(X(0) - 2.6, ZB + .6); shelf(X(0) + 2.6, ZB + .6);
[-5, 3].forEach((d, i) => seat(X(1) + d, ZR, C[1], i, i + 1)); board(X(1) - .2, ZB + .2, 7, 2.5, scr(0, '#54C6DA')); plant(X(1) + 9, -9, .95);
[-5, 3].forEach((d, i) => seat(X(2) + d, ZR, C[2], i + 1, i)); { const map = cvs(512, 200, (g, w, h) => { g.fillStyle = '#0D1A38'; g.fillRect(0, 0, w, h); g.fillStyle = '#6E8FE8'; [[90, 62, 52, 26], [112, 122, 24, 40], [246, 56, 34, 20], [262, 112, 34, 42], [352, 60, 80, 34], [398, 104, 30, 18], [430, 146, 26, 15]].forEach(([x, y, a, b]) => { for (let u = -a; u < a; u += 9) for (let v = -b; v < b; v += 9) if (u * u / a / a + v * v / b / b < 1) { g.beginPath(); g.arc(x + u, y + v, 3, 0, 7); g.fill(); } }); g.strokeStyle = '#FFD166'; g.lineWidth = 3; [[262, 112], [352, 56], [112, 62], [398, 104]].forEach(([x, y]) => { g.beginPath(); g.moveTo(420, 74); g.quadraticCurveTo((420 + x) / 2, y - 46, x, y); g.stroke(); }); g.fillStyle = '#fff'; g.beginPath(); g.arc(420, 74, 7, 0, 7); g.fill(); }); board(X(2) - .2, ZB + .2, 7.4, 2.7, new THREE.MeshBasicMaterial({map, toneMapped: false})); }
{ const g = grp(X(2) + 8.8, 0, -9.4); cy(.6, .7, .2, DARK, 0, 0, 0, g); cy(.08, .08, .9, STEEL, 0, .2, 0, g, 8); const s = sh(new THREE.Mesh(new THREE.SphereGeometry(.95, 24, 18), mat('#4C86E8', {roughness: .4}))); s.position.y = 2; g.add(s); [[.5, .4, .75], [-.5, .1, .8], [.2, -.5, .8], [-.7, .55, .3]].forEach(p => { const l = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 8), LF[1]); l.position.set(p[0] * .62, 2 + p[1] * .62, p[2] * .62); g.add(l); }); }
[-5, 3].forEach((d, i) => seat(X(3) + d, ZR, C[3], 1, i + 2)); board(X(3) - .2, ZB + .2, 7, 2.5, scr(1, '#B79DFF')); plant(X(3) + 9, -9, 1);
// 앞: MATCH-UP실 · KAI 수출실 · 출품 구조실 · 카봇실
[-6, 1.4].forEach((d, i) => seat(X(0) + d, ZQ, C[4], i + 1, i)); { const g = grp(X(0) + 7.6, 0, 11.4); cy(1.9, 2, .35, WHITE, 0, 0, 0, g, 36); car(X(0) + 7.6, .35, 11.4, '#2F6FE4', .82, .5); }
[-6.8, -.6].forEach((d, i) => seat(X(1) + d, ZQ, C[5], i, i + 1)); [['#1D8FA6', 0], ['#E9EDF4', 3.1]].forEach(([c, d]) => car(X(1) + 6.6, 0, 9 + d, c, .95, .12));
[-6, 1.4].forEach((d, i) => seat(X(2) + d, ZQ, C[6], i * 2, i + 1)); { const pie = cvs(256, 256, (g, w) => { g.fillStyle = '#FBFCFE'; g.fillRect(0, 0, w, w); let a = -1.57; [[.57, '#4B66C9'], [.38, '#A9B8EE'], [.05, '#F2B94B']].forEach(([v, c]) => { g.beginPath(); g.moveTo(128, 128); g.fillStyle = c; g.arc(128, 128, 96, a, a + v * 6.283); g.fill(); a += v * 6.283; }); g.fillStyle = '#FBFCFE'; g.beginPath(); g.arc(128, 128, 48, 0, 7); g.fill(); }); const g = grp(X(2) + 7.8, 0, 10.2, -.35); bx(3.3, 3.3, .1, WHITE, 0, .9, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({map: pie, toneMapped: false})); s.position.set(0, 2.55, .06); g.add(s); [-1.3, 1.3].forEach(a => cy(.05, .05, 1.2, STEEL, a, 0, 0, g, 8)); }
[-6.6, .2].forEach((d, i) => seat(X(3) + d, ZQ, C[7], 2, i + 2));
// 카봇 로봇
const BOT = grp(X(3) + 7.4, 0, 11.4, -.25); { const w = mat('#F7F9FD', {roughness: .3}), v = mat('#7A5AD6', {roughness: .4}); cy(.95, 1.05, .25, DARK, 0, 0, 0, BOT, 28); const b = sh(new THREE.Mesh(new THREE.CapsuleGeometry(.85, .6, 8, 22), w)); b.position.y = 1.5; BOT.add(b); const h = new THREE.Group(); h.position.y = 3.25; BOT.add(h); const hd = sh(new THREE.Mesh(rgeo(2.1, 1.45, 1.5, .55), w)); hd.position.y = -.6; h.add(hd); const f = sh(new THREE.Mesh(rgeo(1.66, .95, .2, .1), mat('#0D1A38', {roughness: .2}))); f.position.set(0, -.36, .72); h.add(f); const e = new THREE.MeshBasicMaterial({color: '#7FE3FF', toneMapped: false}); BOT.eyes = [-.38, .38].map(x => { const o = new THREE.Mesh(new THREE.SphereGeometry(.14, 14, 10), e); o.position.set(x, .13, .84); h.add(o); return o; }); [-1.12, 1.12].forEach(x => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .18, 18), v)); o.rotation.z = Math.PI / 2; o.position.set(x, .1, 0); h.add(o); }); cy(.04, .04, .4, STEEL, 0, .85, 0, h, 8); const a = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 10), new THREE.MeshBasicMaterial({color: '#FFD166', toneMapped: false})); a.position.y = 1.32; h.add(a); BOT.head = h; }

// ── 가운데 관제실: 남색 단 · 화면 5개 · 반원 책상 · 운영자 3명 ──
rb(50, .16, 9.4, 1.6, mat('#2C3850', {roughness: .8}), 0, .02, -.6); rb(49.4, .04, 8.8, 1.4, mat('#35435F', {roughness: .85}), 0, .17, -.6);
const WALLS = []; for (let i = 0; i < 5; i++) { const a = (i - 2) * .115, g = grp((i - 2) * 8.1, .2, -3.4 + Math.abs(i - 2) ** 2 * .42, -a); bx(7.7, 3.7, .24, mat('#0B1630', {roughness: .4}), 0, .85, 0, g); [-2.6, 2.6].forEach(x => bx(.2, .9, .2, STEEL, x, 0, 0, g)); const cn = document.createElement('canvas'); cn.width = 512; cn.height = 240; const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.45), new THREE.MeshBasicMaterial({map: t, toneMapped: false})); m.position.set(0, 2.7, .13); g.add(m); WALLS.push({cn, t}); }
function drawWall(L) { WALLS.forEach((w, i) => { const g = w.cn.getContext('2d'), [n, v] = L[i] || ['', 0], bad = v > 0; g.fillStyle = bad ? '#3A1420' : '#0F2148'; g.fillRect(0, 0, 512, 240); g.fillStyle = bad ? '#FF7A6E' : '#3DDC97'; g.fillRect(0, 0, 512, 12); g.textAlign = 'center'; g.fillStyle = '#DDE8FF'; g.font = "700 52px 'Pretendard Variable',Pretendard,sans-serif"; g.fillText(n, 256, 82); g.fillStyle = bad ? '#FF9D94' : '#6BE3A7'; g.font = "800 112px 'Pretendard Variable',Pretendard,sans-serif"; g.fillText(v + '건', 256, 200); w.t.needsUpdate = true; }); }
drawWall([['숫자 대조', 0], ['화면 규격', 0], ['접속 기록', 0], ['카봇 답', 0], ['MATCH-UP', 0]]);
[-11, 0, 11].forEach((x, i) => { const g = grp(x, .2, 1.5 - (i == 1 ? 0 : .25), i == 1 ? 0 : x > 0 ? .1 : -.1); rb(6.6, .16, 1.9, .5, WHITE, 0, 1.28, 0, g); rb(6.2, 1.2, .3, .15, mat('#4A5A7C'), 0, .06, -.6, g); [-1.7, 1.7].forEach(a => mon(1.7, .95, scr(i, '#6FB0FF'), a, 1.55, -.35, a > 0 ? -.14 : .14, g)); chair(0, 1.6, 0, g); person(NAVY, x, 1.5 + 1.55, Math.PI, true, i); });
[-31, 31].forEach(x => { rtable(x, -.6, 1.4); [[-2.4, .2], [2.4, -.2]].forEach(([a, b], i) => rb(1.7, .85, 1.7, .5, mat(i ? '#93B4EC' : '#3D74D9', {roughness: .9}), x + a, 0, -.6 + b)); }); [-41, 41].forEach(x => plant(x, -.6, 1.25));
const W1 = person('#3D74D9', -20, -5, 0, false, 1), W2 = person('#5B6B87', 20, 4, 0, false, 2); [W1, W2].forEach(o => { const f = sh(new THREE.Mesh(rgeo(.5, .07, .7, .05), WHITE)); f.position.set(.3, 1.25, .28); f.rotation.x = -.35; o.r.add(f); });

// ── 움직이지 않는 물체를 재질별로 합침(끊김 줄이기) ──
{ const SK = new Set(), mk = o => { SK.add(o); o.children.forEach(mk); }; PPL.forEach(o => o.sit ? o.arms.forEach(a => mk(a.el)) : mk(o.r)); mk(BOT);          // 앉은 사람은 팔뚝만 움직이고 나머지는 합침
   const G = new Map(); S.updateMatrixWorld(true);
  S.traverse(o => { if (!o.isMesh || SK.has(o)) return; const k = o.material.uuid + (o.castShadow ? 1 : 0); if (!G.has(k)) G.set(k, []); G.get(k).push(o); });
  const cat = A => { const n = A.reduce((s, a) => s + a.length, 0), r = new Float32Array(n); let i = 0; A.forEach(a => { r.set(a, i); i += a.length; }); return r; };
  G.forEach(L => { if (L.length < 2) return; const p = [], n = [], u = []; L.forEach(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); p.push(g.attributes.position.array); n.push(g.attributes.normal.array); u.push(g.attributes.uv.array); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(cat(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cat(n), 3)); g.setAttribute('uv', new THREE.BufferAttribute(cat(u), 2)); const m = new THREE.Mesh(g, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; S.add(m); L.forEach(o => o.parent.remove(o)); }); }
const PP = PPL.filter(o => o.sit); PP.forEach(o => { const g = o.r; g.traverse(m => { if (m.isMesh) m.castShadow = false; }); });
// 걷는 사람 그림자 = 바닥의 둥근 자국(그림자 계산은 처음 한 번만)
{ const t = cvs(64, 64, g => { const q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(40,55,90,.5)'); q.addColorStop(1, 'rgba(40,55,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), m = new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false}); [W1, W2].forEach(o => { o.r.traverse(q => { if (q.isMesh) q.castShadow = false; }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), m); b.rotation.x = -Math.PI / 2; b.position.y = .06; o.r.add(b); }); }

// ── 시점: 건물과 이름표가 칸 안에 꼭 차게 ──
const V = new THREE.Vector3(), AN = []; for (let i = 0; i < 8; i++) AN.push(i < 4 ? [X(i), HB - .6, ZB, 1] : [X(i - 4), 0, ZF + .5, 0]);
const YAW = .2, EL = .6, TG = new THREE.Vector3(0, 0, -.5), CN = [[-1, 0, ZB], [1, 0, ZB], [-1, 0, ZF], [1, 0, ZF], [-1, HB, ZB], [1, HB, ZB], [-1, HB, ZF]].map(([a, y, z]) => [a * (W / 2 + .8), y - (y ? 0 : 1), z + (z > 0 ? .8 : -.5)]);
let cw = 1, ch = 1, moved = false; const LBS = () => [...document.querySelectorAll('#lbs .rc')];
const pj = p => { V.set(p[0], p[1], p[2]).project(CAM); return [(V.x * .5 + .5) * cw, (-V.y * .5 + .5) * ch]; };
function fit() { cw = host.clientWidth; ch = host.clientHeight; if (!cw || !ch) return; R.setSize(cw, ch, false); CAM.aspect = cw / ch; CAM.clearViewOffset(); if (moved) { CAM.updateProjectionMatrix(); return place(); }
  const L = LBS(), small = cw < 700, yaw = small ? .34 : YAW, el = small ? .74 : Math.min(.8, Math.max(EL, EL + (2.2 - cw / ch) * .42));          // 세로로 넉넉하면 더 위에서 내려다봄
  let lo = 60, hi = 800, B; OC.target.copy(TG);
  const box = d => { CAM.position.set(Math.sin(yaw) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(yaw) * Math.cos(el) * d).add(TG); CAM.lookAt(TG); CAM.updateMatrixWorld(); CAM.updateProjectionMatrix(); const P = CN.map(pj); AN.forEach((a, i) => { const e = L[i]; if (!e) return; const [x, y] = pj(a), w = e.offsetWidth / 2 + 2, h = e.offsetHeight + 6; P.push([x - w, a[3] ? y - h : y], [x + w, a[3] ? y : y + h]); }); const X_ = P.map(p => p[0]), Y_ = P.map(p => p[1]); return [Math.min(...X_), Math.max(...X_), Math.min(...Y_), Math.max(...Y_)]; };
  for (let i = 0; i < 22; i++) { const d = (lo + hi) / 2; B = box(d); if (B[1] - B[0] > cw - 12 || B[3] - B[2] > ch - 12) lo = d; else hi = d; } B = box(hi); CAM.setViewOffset(cw, ch, (B[0] + B[1]) / 2 - cw / 2, (B[2] + B[3]) / 2 - ch / 2, cw, ch); CAM.updateProjectionMatrix(); OC.minDistance = hi * .45; OC.maxDistance = hi * 1.25; OC.update(); place(); draw(); }
function place() { const L = LBS(), PT = L.map((e, i) => { const a = AN[i], [x, y] = pj(a), w = e.offsetWidth, h = e.offsetHeight; return {e, x, t: a[3] ? y - 4 - h : y + 4, w, h, up: a[3]}; }), put = [];
  // 돌려 봐서 이름표가 겹치면 뒤쪽 방은 위로, 앞쪽 방은 아래로 비켜 놓음
  PT.slice().sort((a, b) => a.up !== b.up ? b.up - a.up : a.up ? b.t - a.t : a.t - b.t).forEach(o => { for (let n = 0; n < 9; n++) { const q = put.find(r => Math.abs(r.x - o.x) < (r.w + o.w) / 2 + 3 && o.t < r.t + r.h + 3 && o.t + o.h + 3 > r.t); if (!q) break; const v = o.up ? q.t - o.h - 4 : q.t + q.h + 4; if (v < 0 || v + o.h > ch) o.x = q.x + (o.x < q.x ? -1 : 1) * ((q.w + o.w) / 2 + 6); else o.t = v; } o.t = Math.max(0, Math.min(ch - o.h, o.t)); o.x = Math.max(o.w / 2, Math.min(cw - o.w / 2, o.x)); put.push(o); o.e.style.transform = `translate(${o.x.toFixed(1)}px,${o.t.toFixed(1)}px) translateX(-50%)`; }); }
let mvT = -1e9, P0 = null; OC.addEventListener('start', () => P0 = CAM.position.clone()); OC.addEventListener('end', () => P0 = null);
OC.addEventListener('change', () => { mvT = performance.now(); if (P0 && !moved && P0.distanceTo(CAM.position) > .6) { moved = true; document.body.classList.add('mv'); } place(); });
// 방 바닥 · 가구를 누르면 그 방 이름표를 켬
const RC = new THREE.Raycaster(), M2 = new THREE.Vector2(), PL = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); let dn = null;
const hit = e => { const b = R.domElement.getBoundingClientRect(); M2.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); RC.setFromCamera(M2, CAM); if (!RC.ray.intersectPlane(PL, V) || Math.abs(V.x) > W / 2) return -1; const i = Math.floor((V.x + W / 2) / 22); return V.z > ZB && V.z < ZH0 ? i : V.z > ZH1 && V.z < ZF ? i + 4 : V.z >= ZH0 && V.z <= ZH1 && Math.abs(V.x) < 25 ? 8 : -1; };
R.domElement.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]); R.domElement.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 5) return; const i = hit(e); if (i >= 0 && window.OFC.pick) window.OFC.pick(i); });
R.domElement.addEventListener('pointermove', e => { if (e.pointerType == 'mouse') R.domElement.style.cursor = hit(e) >= 0 ? 'pointer' : 'grab'; });

// ── 그리기: 초당 24장, 화면이 가려지면 멈춤 ──
R.shadowMap.autoUpdate = false; let last = 0, warm = 0, gp = [];
document.addEventListener('visibilitychange', () => { gp = []; last = 0; });
function pace(g) { if (LV > 1 || warm < 6 || g > 3000) return; gp.push(g); if (gp.length < 14) return; const m = gp.sort((a, b) => a - b)[7]; gp = []; if (m > 85) { LV++; if (LV == 1) { R.setPixelRatio(1); fit(); } } }          // 한 장 그리는 간격의 가운데 값이 85ms를 넘으면 한 단계 가볍게
const PA = [[-38, -5.2], [38, -5.2], [38, -4.9], [-38, -4.9]], PB = [[38, 4.5], [-38, 4.5], [-38, 4.4], [38, 4.4]];
function walk(o, P, t) { const u = (t % 1) * 4, i = Math.floor(u), f = u - i, a = P[i], b = P[(i + 1) % 4], q = t * 1500; o.r.position.set(a[0] + (b[0] - a[0]) * f, Math.abs(Math.sin(q)) * .06, a[1] + (b[1] - a[1]) * f); o.r.rotation.y = i % 2 ? o.r.rotation.y : Math.atan2(b[0] - a[0], b[1] - a[1]); o.legs.forEach((l, j) => { const s = Math.sin(q) * (j ? -.55 : .55); l.hp.rotation.x = s; l.kn.rotation.x = Math.max(0, -s) * .8; }); o.arms[0].a.rotation.x = Math.sin(q) * -.45; }
const WT = t => { const h = t % 1; return h < .5 ? h * .499 : .5 + (h - .5) * .499; };          // 양 끝에서 바로 돌아섬
W1.arms[1].a.rotation.x = W2.arms[1].a.rotation.x = -.7; W1.arms[1].el.rotation.x = W2.arms[1].el.rotation.x = -.9;
function draw() { R.render(S, CAM); }
function tick(now) { requestAnimationFrame(tick); if (document.hidden || now - last < (now - mvT < 1200 ? 15 : 41)) return; if (LV > 1 && warm > 4 && now - mvT > 1200 && !need) return; if (need) need--; if (last && now - mvT > 1300) pace(now - last); last = now; const T = now / 1000;
  if (!RM) { PP.forEach((o, i) => { if (!o.sit) return; o.arms[0].el.rotation.x = -.85 + Math.sin(T * 8 + i) * .14; o.arms[1].el.rotation.x = -.85 + Math.sin(T * 7 + i * 2) * .14; }); walk(W1, PA, WT(T / 62)); walk(W2, PB, WT(T / 70 + .3)); BOT.head.position.y = 3.25 + Math.sin(T * 1.6) * .06; BOT.head.rotation.y = Math.sin(T * .7) * .3; const bl = T % 4 < .12 ? .12 : 1; BOT.eyes.forEach(e => e.scale.y = bl); }
  else if (warm > 30 && !moved) return;
  warm++; if (warm < 4) R.shadowMap.needsUpdate = true; OC.update(); draw(); }
addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(host);
window.OFC = Object.assign(window.OFC || {}, {ready: true, wall(a) { drawWall(a); need = 3; }, level: () => LV, fit, home() { moved = false; document.body.classList.remove('mv'); fit(); }, info: R.info});
if (window.OFC.onready) window.OFC.onready(); fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (window.OFC.redraw) window.OFC.redraw(); fit(); }); requestAnimationFrame(tick);
