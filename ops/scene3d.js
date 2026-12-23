// 작업 관제 3D 시안(Three.js r170). 2026-12-20 사용자 지시("남산 지도 사이트 같은 디테일, 3D로 해 봐").
// 화면 위 알약 · 상태 카드 · 자료 읽기는 3d.html의 일반 스크립트가 맡고, 이 파일은 장면만 그린다.
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';

const Z = window.Z, ZK = window.ZK, U = 0.1;              // 지도 단위 → 3D 단위(1/10)
const host = document.getElementById('cv');
let R;
try { R = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); /* 2026-12-21 사용자 지적(픽셀 깨짐): 계단 보정 다시 켬 */ }
catch (e) { host.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;color:#334155;font-weight:700">이 브라우저는 3D 화면(WebGL)을 지원하지 않아 <a href="./2d.html" style="margin-left:6px">평면 화면</a>으로 보세요.</div>'; throw e; }
R.setPixelRatio(Math.min(devicePixelRatio, 1.5));   // 2026-12-21 선명도 되살림 · 느린 기기는 tick에서 자동으로 1로
R.shadowMap.enabled = false;   // 2026-12-21 렉 줄이기 2차: 그림자 끔(가장 무거운 계산)
 R.shadowMap.type = THREE.PCFShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(R.domElement);
const S = new THREE.Scene();
{const c=document.createElement('canvas');c.width=2;c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#CFE0F7');gr.addColorStop(1,'#EEF3F9');g.fillStyle=gr;g.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;S.background=t} S.fog = new THREE.Fog('#E8EEF6', 160, 330);
const CAM = new THREE.PerspectiveCamera(32, 1, 1, 900);
const C0 = new THREE.Vector3(16, 0, 16);
CAM.position.set(C0.x + 104, 84, C0.z + 104);   // 2026-12-21 사용자 지시: 전경을 조금 낮은 각도(건물 옆면 · 1층 사무실이 보이게)
const OC = new OrbitControls(CAM, R.domElement);
OC.target.copy(C0); OC.enableDamping = true; OC.dampingFactor = .08; OC.maxPolarAngle = 1.25; OC.minPolarAngle = .35;
OC.minDistance = 14; OC.maxDistance = 260; OC.zoomToCursor = true; OC.screenSpacePanning = false;
const HOME = {p: CAM.position.clone(), t: OC.target.clone()}, HOME0 = CAM.position.clone();

// 빛: 하늘 · 땅 반사 + 해(그림자)
S.add(new THREE.HemisphereLight('#EAF2FF', '#B8C4D4', 1.35));
const SUN = new THREE.DirectionalLight('#FFF6E8', 2.4);
SUN.position.set(C0.x - 60, 120, C0.z + 40); SUN.target.position.copy(C0);
SUN.castShadow = true; SUN.shadow.mapSize.set(1024, 1024); SUN.shadow.bias = -0.0004; SUN.shadow.normalBias = .03;
Object.assign(SUN.shadow.camera, {left: -95, right: 95, top: 95, bottom: -95, near: 10, far: 320});
S.add(SUN, SUN.target);

// 재질 · 도우미
const MAT = {};
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .62, metalness: .02}, o))); };
const glass = (c = '#9EC5F5', op = .5) => mat(c, {roughness: .08, metalness: .25, transparent: true, opacity: op});
const shadowy = m => { m.castShadow = true; m.receiveShadow = true; return m; };
function box(w, h, d, m, x, y, z, p = S) { if (m && m.userData && m.userData.rows && w > 2.5 && d > 2.5 && !m.userData.plain) decorate(p, w, h, d, x, y, z, m.userData.rows, m.userData.base); const o = shadowy(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; }
function cyl(rt, rb, h, m, x, y, z, p = S, seg = 40) { const o = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m)); o.position.set(x, y + h / 2, z); p.add(o); return o; }
// 모서리 둥근 판 · 상자(2026-12-20 사용자 지적 "네모나게 모델링돼 디테일이 떨어짐")
const RG = {};
function rgeo(w, h, d, r) { const k = [w, h, d, r].join(); if (RG[k]) return RG[k];
  r = Math.max(.05, Math.min(r, w / 2 - .02, d / 2 - .02)); const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bv = Math.min(.12, h * .22, r * .5);
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.01, h - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .8, bevelSegments: 2, curveSegments: 6});
  g.rotateX(-Math.PI / 2); g.translate(0, bv, 0); return RG[k] = g; }
function rbox(w, h, d, r, m, x, y, z, p = S) { const o = shadowy(new THREE.Mesh(rgeo(w, h, d, r), m)); o.position.set(x, y, z); p.add(o); return o; }
const TRIM = mat('#FFFFFF', {roughness: .55}), PLINTH = mat('#8C97A6', {roughness: .7}), ROOF = mat('#AEB8C5', {roughness: .9});
function decorate(p, w, h, d, x, y, z, rows, base) {   // 층마다 띠, 네 모서리 둥근 기둥, 아래 기단, 위 처마 · 옥상 면
  const fh = h / rows;
  for (let i = 1; i < rows; i++) rbox(w + .24, .12, d + .24, .3, TRIM, x, y + i * fh - .06, z, p);
  rbox(w + .42, .32, d + .42, .45, TRIM, x, y + h - .05, z, p);
  rbox(w + .3, .34, d + .3, .4, PLINTH, x, y, z, p);
  const cm = mat(base, {roughness: .5});
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(.26, .26, h, cm, x + a * w / 2, y, z + b * d / 2, p, 16));
  rbox(Math.max(.3, w - .5), .05, Math.max(.3, d - .5), .3, ROOF, x, y + h + .27, z, p);
}
function roofKit(p, w, d, x, y, z, seed) {   // 옥상 공조기 · 환기통 · 물탱크
  const eq = mat('#E2E8F0', {roughness: .5}), dk = mat('#94A3B8', {roughness: .6});
  rbox(Math.min(2.4, w * .3), .9, Math.min(1.6, d * .25), .25, eq, x - w * .18, y, z - d * .15, p);
  [0, 1].forEach(i => cyl(.32, .32, .5, dk, x + w * .12 + i * .9, y, z + d * .18, p, 14));
  if (seed % 2) cyl(.7, .7, 1.2, eq, x + w * .22, y, z - d * .22, p, 20);
}
// 창문 결(캔버스 무늬) — 벽에 층과 창이 보이게
const TEX = {};
function winTex(base, win, cols, rows, frame = '#FFFFFF') {
  const k = [base, win, cols, rows].join(); if (TEX[k]) return TEX[k];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const cw = 256 / cols, rh = 256 / rows;
  for (let r = 0; r < rows; r++) { g.fillStyle = 'rgba(15,23,42,.06)'; g.fillRect(0, r * rh + rh * .84, 256, rh * .16);
   for (let q = 0; q < cols; q++) { const x0 = q * cw + cw * .1, y0 = r * rh + rh * .14, ww = cw * .8, hh = rh * .66;
    g.fillStyle = 'rgba(15,23,42,.22)'; g.fillRect(x0 - 1, y0 - 1, ww + 2, hh + 3);
    const gr = g.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, '#F5F9FF'); gr.addColorStop(.35, win); gr.addColorStop(1, win); g.fillStyle = gr; g.fillRect(x0, y0, ww, hh);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x0 + ww * .5 - .8, y0, 1.6, hh); g.fillRect(x0, y0 + hh * .55, ww, 1.4);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x0, y0 + hh); g.lineTo(x0 + ww * .45, y0); g.lineTo(x0 + ww * .62, y0); g.lineTo(x0 + ww * .17, y0 + hh); g.fill(); }
  }
  g.strokeStyle = frame; g.lineWidth = 2; for (let r = 1; r < rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(256, r * rh); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return TEX[k] = t;
}
const facade = (base, win, cols, rows) => { const m = new THREE.MeshStandardMaterial({map: winTex(base, win, cols, rows), roughness: .45, metalness: .05}); m.userData = {rows, base}; return m; };

// 바닥 · 길 · 구획(2026-12-20 사용자 지적 "바닥을 저렇게 통일해야 하나"): 아스팔트 길 · 연석과 보도 · 광장 포장 · 잔디 공원 · 주차장 · 물
function cvTex(key, draw, rep = 1) { if (TEX[key]) return TEX[key]; const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return TEX[key] = t; }
const asph = cvTex('asph', g => { g.fillStyle = '#7C8491'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2200; i++) { const v = 110 + Math.random() * 40 | 0; g.fillStyle = `rgba(${v},${v + 6},${v + 14},.35)`; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); } }, 60);
const pave = cvTex('pave', g => { g.fillStyle = '#ECE6DB'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,105,85,.22)'; g.lineWidth = 2;
  for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32 % 2) * 32; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, 3);
const walk = cvTex('walk', g => { g.fillStyle = '#D9DEE5'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(80,90,105,.22)'; g.lineWidth = 2; for (let v = 0; v <= 256; v += 42) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 256); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(256, v); g.stroke(); } }, 4);
const grass = cvTex('grass', g => { g.fillStyle = '#9CC77F'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(70,130,60,.25)' : 'rgba(200,235,160,.25)'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 3); }
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 18; for (let x = -256; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 256, 0); g.stroke(); } }, 2);
const park = cvTex('park', g => { g.fillStyle = '#7F8794'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#F8FAFC'; g.lineWidth = 3;
  for (let r = 0; r < 2; r++) { const y0 = 28 + r * 120; g.beginPath(); g.moveTo(14, y0 + 50); g.lineTo(242, y0 + 50); g.stroke(); for (let x = 14; x <= 242; x += 28.5) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + 100); g.stroke(); } } }, 1);
const flat = (w, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; S.add(o); return o; };
const G0 = flat(900, 900, new THREE.MeshStandardMaterial({map: asph, roughness: .92}), C0.x, 0, C0.z);
const CMD = {bx: 99999, by: 99999}, CMDP = [31, 31];             // 총괄봇: 도시 한가운데 교차로 관제 광장
const ZB = new Set(Z.map(z => Math.floor((z.x + 20) / 338) * 338 + ',' + Math.floor((z.y + 20) / 338) * 338));
const BGC = [['#ECEDEF', '#AEB7C2'], ['#E6E8EB', '#A3AEBB'], ['#E1E4E8', '#99A5B3'], ['#EEEDEB', '#B3BBC5'], ['#E4E5E9', '#A7B0BD']];
const PARKS = [{bx: [-1014, -676], by: [-1014, -676, -338]}, {bx: [-1352, -1014, -676], by: [676, 1014, 1352]}];   // 2026-12-21 사용자 지시: 네모난 땅 대신 공원 · 호수
const inPark = (bx, by) => PARKS.some(q => q.bx.includes(bx) && q.by.includes(by));
const GRASS2 = new THREE.MeshStandardMaterial({map: grass, roughness: .95}), WATER = new THREE.MeshStandardMaterial({color: '#6FB7E0', roughness: .06, metalness: .25}), SAND = mat('#E9DFC9', {roughness: .9}), PATH = mat('#EDE6D8', {roughness: .85});
const PSTRIPE = new THREE.MeshStandardMaterial({color: '#7FB069', roughness: 1, transparent: true, opacity: .18, depthWrite: false}), WATER2 = mat('#3E8FC4', {roughness: .05, metalness: .3}),
  FLOW = [mat('#F2A7C3', {roughness: .9}), mat('#F7D26B', {roughness: .9}), mat('#C7A3E6', {roughness: .9})], PT = [], PB = [];
for (let bx = -1014; bx <= 1352; bx += 338) for (let by = -1014; by <= 1352; by += 338) {
  if (inPark(bx, by)) continue;
  const used = ZB.has(bx + ',' + by), cmd = bx === CMD.bx && by === CMD.by, cx = (bx + 138) * U, cz = (by + 138) * U, hs = Math.abs(bx * 7 + by * 13 + 5);
  const zc = used ? (Z.find(q => Math.floor((q.x + 20) / 338) * 338 === bx && Math.floor((q.y + 20) / 338) * 338 === by) || {}).ac : null;
  rbox(27.8, .3, 27.8, 1.2, zc ? mat(zc, {emissive: zc, emissiveIntensity: .2, roughness: .6}) : mat('#C7CED8', {roughness: .8}), cx, 0, cz);   // 연석(활성 구역은 구역 색 = 블록 테두리, 2026-12-21 사용자 지시 '네모 맞게')
  const wk = rbox(27.2, .06, 27.2, 1, new THREE.MeshStandardMaterial({map: walk, roughness: .85}), cx, .3, cz); wk.castShadow = false;   // 보도
  if (used || cmd) { flat(24.4, 24.4, new THREE.MeshStandardMaterial({map: pave, roughness: .85}), cx, .37, cz); continue; }
  const kind = hs % 9 < 4 ? 0 : 2;   // 2026-12-21 렉 줄이기: 배경 주차장(차 모델) 없앰, 공원 4 : 건물 5               // 공원 3 : 주차장 1 : 건물 5(사용자 지적 "주차장이 너무 많다")
  if (kind === 0) {                                                 // 둥근 잔디 공원 + 구불구불한 연못(2026-12-21 사용자 지시: 네모난 땅 대신)
    rbox(26.6, .12, 26.6, 1.6, new THREE.MeshStandardMaterial({map: grass, roughness: .95}), cx, .3, cz).castShadow = false;   // 블록 전체 잔디(2026-12-21 사용자 지적 "네모 위 잔디가 이상")
    // 2026-12-21 사용자 지시("주변 환경은 몇 개 빼고 모델링만"): 배경 공원 블록은 잔디판만
  } else if (kind === 1) {                                          // 주차장
    flat(24.4, 24.4, new THREE.MeshStandardMaterial({map: park, roughness: .9}), cx, .37, cz);
    const C = ['#F1F5F9', '#334155', '#CBD5E1', '#94A3B8', '#DC2626', '#2563EB'];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) if ((r * 3 + c + hs) % 4 !== 0) { const car = makeCar(c % 3 ? 'sedan' : 'suv', C[(r + c + hs) % C.length]); car.scale.setScalar(.95); car.rotation.y = Math.PI / 2 * (r ? -1 : 1); car.position.set(cx - 9.6 + c * 2.75, .37, cz - 9.6 + 2.6 + r * 11.7); S.add(car); }
  } else if (false) {                                        // 높은 빌딩(2026-12-20 사용자 지시): 층이 꺾이는 유리 타워 + 첨탑
    flat(24.4, 24.4, new THREE.MeshStandardMaterial({map: pave, roughness: .85}), cx, .37, cz);
    const TW = [['#E3E6EA', '#8E9BAB'], ['#E8EAED', '#97A3B1'], ['#DEE2E6', '#8592A3']][hs % 3], fl = 14 + hs % 9, w = 10 + hs % 3;
    const h1 = fl * .6 * 1.7, h2 = fl * .3 * 1.7, h3 = fl * .15 * 1.7;
    const BM = mat(TW[0], {roughness: .6}); box(w, h1, w, BM, cx, .4, cz); box(w - 2.4, h2, w - 2.4, BM, cx, .4 + h1 + .3, cz); box(w - 4.6, h3, w - 4.6, BM, cx, .4 + h1 + h2 + .6, cz);   // 비활성 건물은 모양만(2026-12-21)
  } else {                                                          // 배경 건물(둥근 모서리 · 층 띠 · 옥상 설비)
    flat(24.4, 24.4, new THREE.MeshStandardMaterial({map: pave, roughness: .85}), cx, .37, cz);
    const [bc, wc] = BGC[hs % BGC.length], fl = 2 + hs % 4, h = fl * 1.7, w = 9 + hs % 3 * 2.2, d = w * .85;
    box(w, h, d, mat(bc, {roughness: .6}), cx - 3, .4, cz - 3);   // 비활성 건물은 모양만(창 · 층 띠 · 옥상 설비 없음)
    if (hs % 3 === 0) { const w2 = 6, h2 = (fl + 1) * 1.7; box(w2, h2, w2, mat('#DCE3EC', {roughness: .6}), cx + 6, .4, cz + 6); }
  }
}
// 공원 · 호수: 둥근 잔디 언덕 · 구불구불한 호숫가 · 산책길 · 작은 섬
// 공원 나무 · 벤치(인스턴스로 한 번에, 렉 방지)
function parkProps() { if (!PT.length) return; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), SC = new THREE.Vector3(), CL = new THREE.Color();
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .3, 1.8, 7), mat('#7A5A3A', {roughness: .9}), PT.length);
  const cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6, 1), new THREE.MeshStandardMaterial({roughness: .85, flatShading: true}), PT.length * 2);
  const TC = ['#5E9C4E', '#4F8A45', '#6BAF5A', '#7FB85E', '#5A8F6B'];
  PT.forEach(([x, z, k, c], i) => { M4.compose(V1.set(x, .4 + .9 * k, z), Q.identity(), SC.set(k, k, k)); tr.setMatrixAt(i, M4);
    M4.compose(V1.set(x, .4 + 2.6 * k, z), Q, SC.set(k, k * 1.05, k)); cr.setMatrixAt(i * 2, M4); cr.setColorAt(i * 2, CL.set(TC[c]));
    M4.compose(V1.set(x + .5 * k, .4 + 3.5 * k, z - .3 * k), Q, SC.set(k * .7, k * .7, k * .7)); cr.setMatrixAt(i * 2 + 1, M4); cr.setColorAt(i * 2 + 1, CL.set(TC[(c + 2) % 5])); });
  [tr, cr].forEach(o => { o.castShadow = true; o.receiveShadow = true; S.add(o); });
  if (PB.length) { const bn = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, .28, .55), mat('#9C6B3E', {roughness: .8}), PB.length);
    PB.forEach(([x, z, r], i) => { M4.compose(V1.set(x, .75, z), Q.setFromAxisAngle(V1.clone().set(0, 1, 0), r), SC.set(1, 1, 1)); bn.setMatrixAt(i, M4); }); bn.castShadow = true; S.add(bn); } }
function blob(cx, cz, rx, rz, seed, n = 28) { const sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = 1 + .07 * Math.sin(a * 3 + seed) + .05 * Math.sin(a * 5 + seed * 2) + .03 * Math.sin(a * 9 + seed * 3);
  const x = cx + Math.cos(a) * rx * k, z = cz + Math.sin(a) * rz * k; i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); } return sh; }
const flatShape = (sh, m, y) => { const o = new THREE.Mesh(new THREE.ShapeGeometry(sh, 4), m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; S.add(o); return o; };
parkProps();
PARKS.forEach((q, pi) => { const x0 = Math.min(...q.bx) * U, x1 = (Math.max(...q.bx) + 276) * U, z0 = Math.min(...q.by) * U, z1 = (Math.max(...q.by) + 276) * U, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
  const curb = flatShape(blob(cx, cz, rx + 1.2, rz + 1.2, pi + 1), mat('#C7CED8', {roughness: .8}), .2); flatShape(blob(cx, cz, rx, rz, pi + 1), GRASS2, .32);
  const lx = cx + rx * (pi ? .12 : -.08), lz = cz + rz * (pi ? -.1 : .12), lrx = rx * .52, lrz = rz * .42;
  flatShape(blob(lx, lz, lrx + 1.4, lrz + 1.4, pi + 5), SAND, .36); flatShape(blob(lx, lz, lrx, lrz, pi + 5), WATER, .4);
  flatShape(blob(lx + lrx * .35, lz - lrz * .2, lrx * .16, lrz * .2, pi + 9), GRASS2, .44);
  const pts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; pts.push(new THREE.Vector3(lx + Math.cos(a) * (lrx + 4.2) * (1 + .05 * Math.sin(a * 4 + pi)), .45, lz + Math.sin(a) * (lrz + 4.2) * (1 + .05 * Math.sin(a * 3 + pi)))); }
  const path = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, .9, 4, true), PATH); path.scale.y = .08; path.position.y = .4; path.receiveShadow = true; S.add(path);
  [[-.62, -.55, 1], [.6, .58, .8], [-.55, .6, .7], [.65, -.6, .9]].forEach(([a, b2, k]) => { const h = sh0(new THREE.Mesh(new THREE.SphereGeometry(6 * k, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), GRASS2)); h.scale.y = .28; h.position.set(cx + a * rx, .3, cz + b2 * rz); S.add(h); });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + pi; rbox(1.8, .5, .6, .15, mat('#8B6B4A'), lx + Math.cos(a) * (lrx + 6), .45, lz + Math.sin(a) * (lrz + 6)); }
});
function sh0(m) { m.receiveShadow = true; m.castShadow = false; return m; }
// 차선(큰길 두 줄) · 횡단보도
const dash = mat('#FFFFFF', {roughness: .8}), yel = mat('#F2C230', {roughness: .7});
const LN = 64.8;                                                    // 차가 다니는 큰길(가운데 교차로는 관제 광장)
for (let v = -120; v < 180; v += 3.6) { if (Math.abs(v - LN) > 5) { box(1.6, .03, .22, dash, v, .02, LN); box(.22, .03, 1.6, dash, LN, .02, v); } }
for (let a = -1; a <= 1; a += 2) for (let i = 0; i < 6; i++) { const o = LN - 2.4 + i * .95; box(.55, .03, 3.6, dash, o - .5, .02, LN + a * 4.6); box(3.6, .03, .55, dash, LN + a * 4.6, .02, o - .5); }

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
  mt(z, g, b) { const w = z.w * U, d = z.d * U, ww = w - 1.6, dd = d - 1.6;   // 물류 창고: 골강판 벽 · 둥근 지붕 · 천창 띠 · 하역문 · 차양 · 컨테이너(2026-12-21 개선)
    const rib = cvTex('rib', q => { q.fillStyle = '#E6EAF0'; q.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 16) { q.fillStyle = 'rgba(15,23,42,.12)'; q.fillRect(x, 0, 3, 256); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(x + 5, 0, 2, 256); } q.fillStyle = '#E8962C'; q.fillRect(0, 0, 256, 18); }, 1); rib.repeat.set(5, 1);
    const wall = shadowy(new THREE.Mesh(rgeo(ww, 4.4, dd, .6), new THREE.MeshStandardMaterial({map: rib, roughness: .5, metalness: .25}))); wall.position.set(0, b, 0); g.add(wall);
    const roofM = mat('#E8962C', {roughness: .42, metalness: .25});
    const rf = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(dd / 2 + .3, dd / 2 + .3, ww + .5, 48, 1, false, 0, Math.PI), roofM)); rf.rotation.z = Math.PI / 2; rf.scale.set(.36, 1, 1); rf.position.set(0, b + 4.4, 0); g.add(rf);
    [-.32, 0, .32].forEach(t => { const sk = new THREE.Mesh(new THREE.CylinderGeometry(dd / 2 + .36, dd / 2 + .36, 1.4, 32, 1, true, Math.PI / 2 - .5, 1), glass('#DDEBFF', .85)); sk.rotation.z = Math.PI / 2; sk.scale.set(.36, 1, 1); sk.position.set(t * ww, b + 4.4, 0); g.add(sk); });
    const door = cvTex('door', q => { q.fillStyle = '#CBD5E1'; q.fillRect(0, 0, 256, 256); q.fillStyle = 'rgba(15,23,42,.18)'; for (let y = 0; y < 256; y += 18) q.fillRect(0, y, 256, 3); }, 1);
    [-.3, 0, .3].forEach(t => { box(3.4, 3, .12, new THREE.MeshStandardMaterial({map: door, roughness: .5, metalness: .3}), t * ww, b + .1, dd / 2 + .04, g);
      rbox(4.2, .18, 1.6, .2, mat('#334155', {roughness: .4}), t * ww, b + 3.4, dd / 2 + .8, g); box(.12, .9, .12, mat('#475569'), t * ww - 2, b + 2.5, dd / 2 + 1.4, g); box(.12, .9, .12, mat('#475569'), t * ww + 2, b + 2.5, dd / 2 + 1.4, g);
      box(.9, .25, .5, mat('#F59E0B', {emissive: '#F59E0B', emissiveIntensity: .6}), t * ww, b + 3.15, dd / 2 + .15, g); });
    const cor = c => cvTex('cn' + c, q => { q.fillStyle = c; q.fillRect(0, 0, 256, 256); q.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 0; x < 256; x += 22) q.fillRect(x, 0, 6, 256); q.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 8; x < 256; x += 22) q.fillRect(x, 0, 3, 256); }, 1);
    [['#2563EB', -ww / 2 + 3.2, -dd / 2 - 1.6], ['#94A3B8', -ww / 2 + 3.2, -dd / 2 - 4.3]].forEach(([c, x, zz]) => rbox(6.2, 2.5, 2.5, .15, new THREE.MeshStandardMaterial({map: cor(c), roughness: .55, metalness: .3}), x, b, zz + dd, g).position.z = -dd / 2 + 2.2 + (zz === -dd / 2 - 1.6 ? 0 : 2.7));
    return b + 4.4 + dd * .36 / 2 + .6; },
  bot(z, g, b) { const R0 = 5.2, F = 5, FH = 2.5;   // 카봇 센터: 층마다 흰 바닥판 + 유리 · 세로 핀 · 보라 빛 띠 · 유리 돔 · 안테나(2026-12-21 개선)
    for (let i = 0; i < F; i++) { cyl(R0 + .25, R0 + .25, .32, mat('#F8FAFC', {roughness: .4}), 0, b + i * FH, 0, g, 56); cyl(R0 - .2, R0 - .2, FH - .32, glass('#C4B5FD', .55), 0, b + i * FH + .32, 0, g, 56);
      const lt = new THREE.Mesh(new THREE.TorusGeometry(R0 - .1, .05, 6, 64), new THREE.MeshStandardMaterial({color: '#C4B5FD', emissive: '#8B5CF6', emissiveIntensity: 1.2})); lt.rotation.x = Math.PI / 2; lt.position.set(0, b + i * FH + .38, 0); g.add(lt); }
    const fin = mat('#7E5FE6', {roughness: .35, metalness: .3});
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, f = box(.14, F * FH, .55, fin, Math.cos(a) * (R0 + .05), b, Math.sin(a) * (R0 + .05), g); f.rotation.y = -a; }
    cyl(R0 + .5, R0 + .3, .5, mat('#F8FAFC', {roughness: .4}), 0, b + F * FH, 0, g, 56);
    const dm = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R0 - .6, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), glass('#EDE9FE', .7))); dm.scale.y = .55; dm.position.set(0, b + F * FH + .5, 0); g.add(dm);
    const band = new THREE.Mesh(new THREE.TorusGeometry(R0 + .55, .1, 8, 80), new THREE.MeshStandardMaterial({color: '#DDD6FE', emissive: '#8B5CF6', emissiveIntensity: 1.6})); band.rotation.x = Math.PI / 2; band.position.y = b + F * FH + .5; g.add(band);
    cyl(.12, .18, 4, mat('#6D5BD0', {metalness: .5}), 0, b + F * FH + 2.6, 0, g, 12);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, 1), mat('#F5F3FF', {side: THREE.DoubleSide})); dish.position.set(0, b + F * FH + 5.4, 0); dish.rotation.x = Math.PI; g.add(dish); SPIN.push({o: dish, s: .01});
    rbox(5, .25, 2.4, .5, mat('#7E5FE6'), 0, .35 + HR * .55, R0 + 1.6, g);
    return b + F * FH + 6.5; },
  pred(z, g, b) { const w = z.w * U, d = z.d * U;
    box(w, 4.6, d, facade('#9EC5F5', '#E6F0FF', 10, 3), 0, b, 0, g);
    [[0, 2.6], [1, 4.4], [2, 6.2]].forEach(([k, h]) => box(2.8, h, 2.8, mat('#FBBF24', {roughness: .45}), -w / 2 + 4 + k * 4.4, b + 4.6, 0, g));
    return b + 11; },
  sup(z, g, b) { const w = z.w * U, d = z.d * U;   // 출품 구조 분석소: 연구동 + 북향 톱니 지붕(유리면 · 흰 틀) + 유리 아트리움 + 보라 세로 핀(2026-12-21 개선)
    box(w - .6, 3.6, d - .6, facade('#F4F6FA', '#B9A8F5', 10, 2), 0, b, 0, g);
    const WH = mat('#FFFFFF', {roughness: .45}), GL = glass('#D8CCFF', .75), n = 4, tw = (d - .6) / n;
    for (let i = 0; i < n; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(tw, 0); sh.lineTo(tw, 2.4); sh.lineTo(tw - .25, 2.4); sh.closePath();
      const p = shadowy(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: w - .8, bevelEnabled: false}), [WH, WH])); p.rotation.y = -Math.PI / 2; p.position.set((w - .8) / 2, b + 3.6, -(d - .6) / 2 + i * tw); g.add(p);
      const gz = -(d - .6) / 2 + i * tw; box(w - 1.2, 2.2, .06, GL, 0, b + 3.65, gz + tw + .05, g);
      for (let m = -3; m <= 3; m++) box(.09, 2.3, .09, WH, m * (w - 1.2) / 7, b + 3.6, gz + tw + .1, g); }
    const at = shadowy(new THREE.Mesh(rgeo(5.4, 5.6, 5.4, .4), glass('#E9D5FF', .55))); at.position.set(-w / 2 + 3.6, b, d / 2 - 3.6); g.add(at);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.4, 5.6, 5.4)), new THREE.LineBasicMaterial({color: '#FFFFFF'})); ed.position.set(-w / 2 + 3.6, b + 2.8, d / 2 - 3.6); g.add(ed);
    const fn = mat('#9333EA', {roughness: .35, metalness: .3}); for (let k = 0; k < 9; k++) box(.16, 3.4, .5, fn, -w / 2 + 7.5 + k * ((w - 9) / 8), b + .1, d / 2 - .05, g);
    return b + 6.4; },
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
  // 활성 구역 표시는 블록 연석 색으로(위 연석 줄)
  box(z.w * U + 2, .35, z.d * U + 2, mat('#FFFFFF', {roughness: .7}), 0, 0, 0, g);           // 받침판
  let b = .35; if (OFF.includes(z.k)) { office(z, g); b = .35 + HR + .45; }
  const top = DRAW[z.k](z, g, b); g.traverse(o => { if (o.isMesh) o.userData.k = z.k; }); PICK.push(g);
  if (OFF.includes(z.k)) { g.updateMatrixWorld(true); const bx = new THREE.Box3(); g.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { bx.setFromObject(o); if (bx.min.y >= HR + .1) o.userData.up = 1; } }); }   // 2026-12-21 사용자 지시: 1층 사무실 위(바닥판 · 위층)는 고른 구역에서 투명하게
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
// ── 총괄봇: 모든 로봇을 통제 · 관리하는 검정 로봇(2026-12-20 사용자 지시) ──
const CMDG = new THREE.Group(); CMDG.position.set(CMDP[0], .02, CMDP[1]); CMDG.userData.k = 'cmd'; S.add(CMDG);
const CMDO = (() => {
  const blk = mat('#050608', {roughness: .18, metalness: .8}), dk2 = mat('#0A0C10', {roughness: .3, metalness: .7}), gold = mat('#050608', {roughness: .22, metalness: .8});
  const cyan = new THREE.MeshStandardMaterial({color: '#7DD3FC', emissive: '#38BDF8', emissiveIntensity: 2}), eyeG = new THREE.MeshStandardMaterial({color: '#FFD54A', emissive: '#F5B70A', emissiveIntensity: 2.4});
  cyl(4.3, 4.6, .45, mat('#1F2937', {roughness: .4, metalness: .4}), 0, 0, 0, CMDG, 64);                 // 지휘 단상
  cyl(3.4, 3.4, .14, mat('#111827', {roughness: .3}), 0, .45, 0, CMDG, 64);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(4.0, .1, 8, 96), cyan); rg.rotation.x = Math.PI / 2; rg.position.y = .5; CMDG.add(rg);
  const MV = new THREE.Group(); MV.position.set(CMDP[0], .6, CMDP[1]); MV.userData.k = 'cmd'; S.add(MV);
  const r = new THREE.Group(); MV.add(r);
  // 사람 형태(2026-12-20 사용자 지시 "감시봇은 다른 봇과 다른 형태, 사람 형태"): 다리 · 골반 · 몸통 · 어깨 · 팔 · 목 · 머리, 전부 검정 · 눈 황금색
  const cap = (rad, len, m, x, y, z, par) => { const o = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 8, 18), m)); o.position.set(x, y, z); par.add(o); return o; };
  // 2026-12-21 사용자 지시("대장 로봇 2족 보행 때문에 렉, 다리를 다른 로봇처럼"): 다리 대신 바퀴 받침 + 기둥
  const legs = []; cyl(.42, .52, .3, dk2, 0, 0, 0, r, 20); cyl(.18, .26, .72, blk, 0, .28, 0, r, 14);
  const pel = shadowy(new THREE.Mesh(rgeo(.56, .2, .32, .12), dk2)); pel.position.y = .98; r.add(pel);
  const tor = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(.36, .26, .78, 24), blk)); tor.position.y = 1.5; r.add(tor);
  const chest = shadowy(new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 14), blk)); chest.scale.set(1.15, .62, .8); chest.position.y = 1.78; r.add(chest);
  const em = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .04, 6), eyeG); em.rotation.x = Math.PI / 2; em.position.set(0, 1.66, .3); r.add(em);
  [-1, 1].forEach(sx => { const sp = shadowy(new THREE.Mesh(new THREE.SphereGeometry(.15, 18, 12), dk2)); sp.position.set(sx * .45, 1.86, 0); r.add(sp); });
  cyl(.09, .1, .16, blk, 0, 1.98, 0, r, 14);
  const hd = shadowy(new THREE.Mesh(new THREE.SphereGeometry(.24, 28, 20), blk)); hd.scale.set(.92, 1.08, 1); hd.position.y = 2.3; r.add(hd);
  const vz = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .2, 6, 12), eyeG); vz.rotation.z = Math.PI / 2; vz.position.set(0, 2.32, .2); r.add(vz);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.34, .03, 8, 48), eyeG); halo.rotation.x = Math.PI / 2; halo.position.y = 2.72; r.add(halo);
  const arms = [-1, 1].map(sx => { const a = new THREE.Group(); a.position.set(sx * .47, 1.84, 0); cap(.09, .34, blk, 0, -.24, 0, a);
    const el = new THREE.Group(); el.position.y = -.48; a.add(el); cap(.08, .3, blk, 0, -.2, 0, el); const hnd = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), dk2); hnd.position.y = -.42; el.add(hnd); r.add(a); return a; });
  r.scale.setScalar(3.0); r.position.y = 0;
  const panels = Z.map((z, i) => { const pnl = new THREE.Group(); const sc = new THREE.Mesh(new THREE.BoxGeometry(1.1, .7, .05), new THREE.MeshStandardMaterial({color: z.ac, emissive: z.ac, emissiveIntensity: .9, transparent: true, opacity: .85}));
    pnl.add(sc); MV.add(pnl); return {g: pnl, a: i / Z.length * Math.PI * 2}; });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24, 1, true), new THREE.MeshBasicMaterial({color: '#FFD54A', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false})); beam.visible = false; S.add(beam);
  return {MV, r, arms, legs, halo, rg, vz, panels, beam, eyeG};
})();
CMDG.visible = false; PICK.push(CMDO.MV); [CMDG, CMDO.MV].forEach(g => g.traverse(o => { if (o.isMesh) o.userData.k = 'cmd'; }));
LB3.cmd = new THREE.Vector3(CMDG.position.x, 13, CMDG.position.z);
// 순찰 길: 도로선(…, -2.8, 31, 64.8, 98.6, …) 위로만 다님. 구역마다 가장 가까운 도로 위 지점에서 멈춰 점검
const RD = v => Math.round((v - 31) / 33.8) * 33.8 + 31;
const STOPS = Z.map(z => { const cx = (z.x + z.w / 2) * U, cz = (z.y + z.d / 2) * U, rx = RD(cx), rz = RD(cz);
  return Math.abs(cz - rz) <= Math.abs(cx - rx) ? {k: z.k, t: 'z', x: cx, z: rz, c: [cx, cz]} : {k: z.k, t: 'x', x: rx, z: cz, c: [cx, cz]}; });
STOPS.sort((a, b) => Math.atan2(a.z - 31, a.x - 31) - Math.atan2(b.z - 31, b.x - 31));
function route(a, b) { const P = [];   // a, b: {t, x, z}
  if (a.t === 'z' && b.t === 'z') { if (Math.abs(a.z - b.z) > .1) { const xr = RD((a.x + b.x) / 2); P.push([xr, a.z], [xr, b.z]); } }
  else if (a.t === 'x' && b.t === 'x') { if (Math.abs(a.x - b.x) > .1) { const zr = RD((a.z + b.z) / 2); P.push([a.x, zr], [b.x, zr]); } }
  else if (a.t === 'z') P.push([b.x, a.z]); else P.push([a.x, b.z]);
  P.push([b.x, b.z]); return P; }
const PAT = {i: -1, cur: {t: 'z', x: CMDP[0], z: CMDP[1]}, path: [], wait: 2600, k: null};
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
  const sc = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1, 24, 1, true), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false})); sc.visible = false; S.add(sc);
  g.scale.setScalar(1.7); S.add(g); h = 22 + DRONES.length % 4 * 2.5;
  const n = DRONES.length, ord = Z.map((q, j) => Z[(j * 4 + n * 5) % Z.length]);           // 드론 2대(2026-12-21 사용자 지시 '드론은 많아야 2개')가 서로 다른 순서로 9개 구역 전체를 돎
  g.traverse(o => { if (o.isMesh) { o.userData.k = 'dr'; o.userData.i = n; } }); PICK.push(g);
  DRONES.push({g, z, rad, h, rot, sc, ord, wi: 0, hold: 1200 + n * 500, pos: new THREE.Vector3((z.x + z.w / 2) * U, h, (z.y + z.d / 2) * U)});
}
[['chk', 15, 38, .4, '#1FA45A'], ['bot', 11, 20, 0, '#7E5FE6']].forEach(a => drone(ZK[a[0]], ...a.slice(1)));

// ── 자동차 5종 ──
function makeCar(type, col) {     // 둥근 차체 · 기울어진 유리 · 휠 · 범퍼 · 전조등 · 후미등
  const g = new THREE.Group(); const [L, W] = {sedan: [4.4, 2], suv: [4.6, 2.15], truck: [5.8, 2.2], van: [4.8, 2.2], bus: [8.4, 2.4]}[type];
  const paint = mat(col, {roughness: .28, metalness: .35}), win = mat('#1B2C44', {roughness: .08, metalness: .6}), white = mat('#F4F6F9', {roughness: .45}), blk = mat('#1F2937', {roughness: .7});
  const wheels = [];
  const wl = (x, z) => { const w = new THREE.Group(); w.position.set(x, .42, z); w.rotation.x = Math.PI / 2;
    const t = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .32, 22), mat('#111827', {roughness: .85}))); w.add(t);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .34, 14), mat('#CBD5E1', {roughness: .3, metalness: .7})); w.add(rim);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(.4, .35, .06), mat('#94A3B8', {metalness: .6})); w.add(sp); g.add(w); wheels.push(w); };
  const ax = type === 'bus' ? [-L / 2 + 1.4, L / 2 - 1.6] : [-L / 2 + 1, L / 2 - 1];
  ax.forEach(x => { wl(x, W / 2 - .14); wl(x, -W / 2 + .14); });
  const cab = (x0, x1, x2, x3, h, y, wd, m) => { const sh = new THREE.Shape(); sh.moveTo(x0, 0); sh.lineTo(x3, 0); sh.lineTo(x2, h); sh.lineTo(x1, h); sh.closePath();
    const ge = new THREE.ExtrudeGeometry(sh, {depth: wd, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2}); ge.translate(0, 0, -wd / 2); const o = shadowy(new THREE.Mesh(ge, m)); o.position.y = y; g.add(o); return o; };
  if (type === 'truck') { rbox(1.9, 1.75, W, .35, paint, L / 2 - .95, .3, 0, g); box(.05, .7, W - .4, win, L / 2 + .02, 1.15, 0, g); rbox(L - 2.1, 2.3, W, .2, white, -1.05, .3, 0, g); }
  else if (type === 'van') { rbox(L, 2.1, W, .45, paint, 0, .3, 0, g); cab(L / 2 - .9, L / 2 - .9, L / 2 - .3, L / 2 + .02, .85, 1.25, W - .25, win); box(L - 2, .62, .05, win, -.45, 1.45, W / 2 + .01, g); box(L - 2, .62, .05, win, -.45, 1.45, -W / 2 - .01, g); }
  else if (type === 'bus') { rbox(L, 2.55, W, .5, paint, 0, .3, 0, g); box(L - 1, .82, .05, win, -.2, 1.6, W / 2 + .01, g); box(L - 1, .82, .05, win, -.2, 1.6, -W / 2 - .01, g); box(.05, 1.4, W - .3, win, L / 2 + .02, 1.2, 0, g); rbox(L - .6, .14, W - .3, .3, white, 0, 2.85, 0, g); }
  else { const h = type === 'suv' ? 1.0 : .78; rbox(L, h, W, .55, paint, 0, .3, 0, g);
    const lo = type === 'suv' ? [-L / 2 + .35, -L / 2 + .5, L / 2 - 1.5, L / 2 - .95] : [-L / 2 + .7, -L / 2 + 1.25, L / 2 - 1.7, L / 2 - 1.05];
    cab(lo[0], lo[1], lo[2], lo[3], .78, .3 + h, W - .34, win);
    rbox(lo[2] - lo[1] - .1, .1, W - .4, .3, paint, (lo[1] + lo[2]) / 2, .3 + h + .78, 0, g); }
  rbox(.3, .32, W - .1, .12, blk, L / 2 - .1, .32, 0, g); rbox(.3, .32, W - .1, .12, blk, -L / 2 + .1, .32, 0, g);   // 앞 · 뒤 범퍼
  const hl = new THREE.MeshStandardMaterial({color: '#FEF3C7', emissive: '#FDE68A', emissiveIntensity: 1.3}), tl = new THREE.MeshStandardMaterial({color: '#EF4444', emissive: '#DC2626', emissiveIntensity: .9});
  [-1, 1].forEach(s => { box(.06, .18, .42, hl, L / 2 + .02, .78, s * (W / 2 - .38), g); box(.06, .16, .42, tl, -L / 2 - .02, .78, s * (W / 2 - .38), g); });
  g.userData.wheels = wheels; return g;
}
[['sedan', '#3B6CF6', 'x', 63.6, 1, .05], ['truck', '#F8FAFC', 'x', 66.0, -1, .5], ['bus', '#16A37A', 'x', 63.6, 1, .55], ['suv', '#7E5FE6', 'z', 63.6, 1, .3],
 ['sedan', '#EF5A5A', 'z', 66.0, -1, .75], ['van', '#F59E0B', 'z', 66.0, -1, .05]].forEach(([ty, c, ax, lane, dir, t]) => { const g = makeCar(ty, c); g.scale.setScalar(1.25); S.add(g); const ci = CARS.length; g.traverse(o => { if (o.isMesh) { o.userData.k = 'car'; o.userData.i = ci; } }); PICK.push(g); CARS.push({g, ax, lane, dir, t, ty}); });
window.__dr = i => { const o = DRONES[i]; return o && {s: o.z.k, n: o.ord[o.wi].k}; }; window.__car = i => CARS[i] && CARS[i].ty; window.__scr = (k, i) => { const o = (k === 'dr' ? DRONES : CARS)[i]; if (!o) return null; const v = (k === 'dr' ? o.g.position : o.g.position).clone().project(CAM), b = R.domElement.getBoundingClientRect(); return [b.left + (v.x * .5 + .5) * b.width, b.top + (-v.y * .5 + .5) * b.height]; };

// ── 이름표(화면 위 HTML, 3D 위치를 따라감) ──
const V = new THREE.Vector3();
function safeBox() { const b = R.domElement.getBoundingClientRect(), keep = [];
  document.querySelectorAll('.tl,.tc,.tr,.bt,.zm,.hint,.mz,#det.show').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(e).display !== 'none') keep.push({l: r.left - b.left - 6, t: r.top - b.top - 6, r: r.right - b.left + 6, b: r.bottom - b.top + 6}); }); return keep; }
let SB = [], sbT = 0;
function placeLabels() { const w = R.domElement.clientWidth, h = R.domElement.clientHeight; if (performance.now() - sbT > 700) { SB = safeBox(); sbT = performance.now(); }
  const L = [];
  for (const k in LB3) { const el = window.LBEL && window.LBEL[k]; if (!el) continue; V.copy(LB3[k]).project(CAM);
    if (!(V.z < 1) || el.offsetParent === null && el.style.display !== 'none') { el.style.display = V.z < 1 ? '' : 'none'; if (!(V.z < 1)) continue; }
    el.style.display = ''; if (!el._w || el._t !== el.textContent) { el._w = el.offsetWidth; el._h = el.offsetHeight; el._t = el.textContent; } const ew = el._w, eh = el._h; const px = (V.x * .5 + .5) * w, py = (-V.y * .5 + .5) * h; if (px < -20 || px > w + 20 || py < 0 || py > h + 30) { el.style.visibility = 'hidden'; continue; } L.push({el, x: px, y: py, ew, eh}); }
  L.sort((a, b) => b.y - a.y); const put = [];
  const hit = (x, y, o) => { const l = x - o.ew / 2, t = y - o.eh - 8, r = x + o.ew / 2, b = y; return put.concat(SB).find(q => l < q.r && r > q.l && t < q.b && b > q.t); };
  L.forEach(o => { let x = Math.min(Math.max(o.x, o.ew / 2 + 6), w - o.ew / 2 - 6), y = o.y, n = 0, q;
    while ((q = hit(x, y, o)) && n++ < 14) y = Math.min(y, q.t - 2);
    if (y - o.eh < 0 || hit(x, y, o)) { y = o.y; n = 0; while ((q = hit(x, y, o)) && n++ < 14) y = Math.max(y, q.b + o.eh + 10); }
    const bad = hit(x, y, o) || y > h || y - o.eh < 0; o.el.style.visibility = bad ? 'hidden' : '';
    o.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; if (!bad) put.push({l: x - o.ew / 2 - 4, t: y - o.eh - 12, r: x + o.ew / 2 + 4, b: y + 4}); }); }

// ── 누르면 상태 카드 ──
const RC = new THREE.Raycaster(), M2 = new THREE.Vector2(); let down = null;
R.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
R.domElement.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const r = R.domElement.getBoundingClientRect();
  M2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); RC.setFromCamera(M2, CAM);
  const hit = RC.intersectObjects(PICK, true).find(h => h.object.userData.k); if (!hit) return; const k = hit.object.userData.k; if (k === 'dr' || k === 'car') { window.pickRole && window.pickRole(k, hit.object.userData.i); return; } window.__focus(k); if (k === 'cmd') { window.pickCmd && window.pickCmd(); return; } if (window.pick) window.pick(k, 1); });
const FLY = {on: false};
function flyTo(tp, dist, p1) { const dir = CAM.position.clone().sub(OC.target).normalize(); FLY.on = true; FLY.t0 = performance.now(); FLY.p0 = CAM.position.clone(); FLY.g0 = OC.target.clone(); FLY.g1 = tp.clone(); FLY.p1 = p1 ? p1.clone() : tp.clone().add(dir.multiplyScalar(dist)); }
function fadeUp(k) { PICK.forEach(g => g.traverse(o => { if (!o.isMesh || !o.userData.up) return; const on = g.userData.k === k;
  if (on && !o.userData.m0) { o.userData.m0 = o.material; const cl = m => { const c = m.clone(); c.transparent = true; c.opacity = .14; c.depthWrite = false; return c; }; o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material); }   /* 재질이 여러 개인 물체(출품 구조 분석소)도 처리 */
  else if (!on && o.userData.m0) { [].concat(o.material).forEach(m => m.dispose()); o.material = o.userData.m0; o.userData.m0 = null; } })); window.__needR = 1; }
function focusObj(o) { fadeUp(o.userData && o.userData.k); const bb = new THREE.Box3().setFromObject(o), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()); c.y = Math.min(c.y, 6); flyTo(c, Math.max(34, Math.max(sz.x, sz.z, sz.y) * 2.4)); }
window.__focus = k => { if (k === 'cmd') { const t = CMDO.MV.position.clone().setY(4); flyTo(t, 0, t.clone().add(new THREE.Vector3(.38, 1, .38).normalize().multiplyScalar(58))); return; }   /* 위에서 내려다봐 건물에 가리지 않게 */ const g = PICK.find(o => o.userData.k === k); if (g) focusObj(g); };
window.__home = () => { fadeUp(null); flyTo(HOME.t.clone(), 0, HOME.p); };
window.__zoom = f => { const d = CAM.position.clone().sub(OC.target).multiplyScalar(f); if (d.length() > OC.minDistance && d.length() < OC.maxDistance) CAM.position.copy(OC.target).add(d); };

function resize() { const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); CAM.aspect = w / h;
  const nf = w / h < 1.2 ? 1.5 : 1; if (nf !== (resize.f || 1)) { const v = HOME0.clone().sub(HOME.t).multiplyScalar(nf).add(HOME.t); HOME.p.copy(v); const dv = CAM.position.clone().sub(OC.target).multiplyScalar(nf / (resize.f || 1)); CAM.position.copy(OC.target).add(dv); resize.f = nf; } CAM.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now();
let FPSN = 0, FPST = 0, LOWQ = false;
function tick(now) {
  if (now - last < 33 && !FLY.on) { requestAnimationFrame(tick); return; }
  if (!LOWQ) { FPSN++; if (!FPST) FPST = now; else if (now - FPST > 4000) { if (FPSN / ((now - FPST) / 1000) < 18) { LOWQ = true; R.setPixelRatio(1); } FPSN = 0; FPST = now; } }   // 2026-12-21: 초당 18장 아래로 떨어지는 기기만 배율 1로
  const dt = Math.min(60, now - last); last = now; const T = now / 1000;
  if (!RM) {
    BOTS.forEach((o, i) => {
      if (o.walk) { const cyc = (T + i * 1.7) % 8, stop = cyc > 5.8; if (!stop) o.t = (o.t + o.sp * dt / 16) % 1;
        const [x, z] = ring(o.z, o.t), [x2, z2] = ring(o.z, (o.t + .002) % 1); o.r.position.set(x, .35, z); o.r.rotation.y = Math.atan2(x2 - x, z2 - z);
        o.arms.forEach((a, j) => a.rotation.x = stop ? 0 : Math.sin(T * 6 + i) * (j ? .5 : -.5)); o.r.position.y = .35 + (stop ? 0 : Math.abs(Math.sin(T * 8 + i)) * .06);
        o.eyeM.emissiveIntensity = stop ? .6 : 1.6; }
      else { o.arms[1].rotation.x = -.9 + Math.sin(T * 9 + i) * .25; o.arms[0].rotation.x = -.6 + Math.sin(T * 7 + i) * .2; o.r.rotation.y = Math.sin(T * .6 + i) * .25; }
    });
    DRONES.forEach((o, i) => { const q = o.ord[o.wi], tx = (q.x + q.w / 2) * U + Math.cos(i * 2.1) * 4, tz = (q.y + q.d / 2) * U + Math.sin(i * 2.1) * 4;
      if (o.hold > 0) { o.hold -= dt; o.sc.visible = true; o.sc.scale.set(1, o.pos.y - 1, 1); o.sc.position.set(o.pos.x, (o.pos.y + 1) / 2, o.pos.z); o.sc.material.opacity = .1 + Math.abs(Math.sin(T * 3 + i)) * .12;
        o.g.rotation.y += .01; o.g.rotation.z *= .9; if (o.hold <= 0) { o.wi = (o.wi + 1) % o.ord.length; o.sc.visible = false; } }
      else { const dx = tx - o.pos.x, dz = tz - o.pos.z, dd = Math.hypot(dx, dz), stp = .012 * dt;
        if (dd <= stp) { o.pos.x = tx; o.pos.z = tz; o.hold = 2600; } else { o.pos.x += dx / dd * stp; o.pos.z += dz / dd * stp; }
        let dy = Math.atan2(dx, dz) - o.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.g.rotation.y += dy * Math.min(1, dt / 300); o.g.rotation.z = .14; }
      o.g.position.set(o.pos.x, o.h + Math.sin(T * 1.6 + i) * .5, o.pos.z); o.rot.forEach(p => p.rotation.y += .9); });
    CARS.forEach(o => { o.t = (o.t + .000035 * dt) % 1; const v = -140 + o.t * 330, p = o.dir > 0 ? v : 190 - (v + 140);
      if (o.ax === 'x') { o.g.position.set(p, 0, o.lane); o.g.rotation.y = o.dir > 0 ? 0 : Math.PI; } else { o.g.position.set(o.lane, 0, p); o.g.rotation.y = o.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
      o.g.userData.wheels.forEach(w => w.rotation.y -= .2); });
    SPIN.forEach(s => s.o.rotation.y += s.s * dt / 16);
    { const c = CMDO, M = c.MV;   // 총괄 감시봇: 구역을 차례로 돌며 점검
      if (PAT.wait > 0) { PAT.wait -= dt; const st = STOPS[PAT.i]; if (st) { const ty = Math.atan2(st.c[0] - M.position.x, st.c[1] - M.position.z); let dy = ty - c.r.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.r.rotation.y += dy * Math.min(1, dt / 220);
          c.beam.visible = true; const hx = M.position.x, hy = 7.2, hz = M.position.z, tx = st.c[0], tz = st.c[1], L = Math.hypot(tx - hx, 4 - hy, tz - hz);
          c.beam.scale.set(3.2, L, 3.2); c.beam.position.set((hx + tx) / 2, (hy + 4) / 2, (hz + tz) / 2); c.beam.lookAt(tx, 4, tz); c.beam.rotateX(-Math.PI / 2); c.beam.material.opacity = .14 + Math.abs(Math.sin(T * 4)) * .14;
          c.arms[1].rotation.x = -1.4 - Math.sin(T * 3) * .2; c.legs.forEach(l => { l.hp.rotation.x *= .85; l.kn.rotation.x *= .85; }); M.position.y = .6; }
        if (PAT.wait <= 0) { PAT.i = (PAT.i + 1) % STOPS.length; const nx = STOPS[PAT.i]; PAT.path = route(PAT.cur, nx); PAT.cur = nx; c.beam.visible = false; } }
      else { const tg = PAT.path[0]; if (!tg) PAT.wait = 3000; else { const dx = tg[0] - M.position.x, dz = tg[1] - M.position.z, dd = Math.hypot(dx, dz), stp = .011 * dt;
          if (dd <= stp) { M.position.x = tg[0]; M.position.z = tg[1]; PAT.path.shift(); } else { M.position.x += dx / dd * stp; M.position.z += dz / dd * stp; }
          let dy = Math.atan2(dx, dz) - c.r.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.r.rotation.y += dy * Math.min(1, dt / 160);
          const ph = T * 5.5; c.arms.forEach((a, j) => a.rotation.x = Math.sin(ph) * (j ? .55 : -.55)); c.legs.forEach((l, j) => { const q = Math.sin(ph) * (j ? -.6 : .6); l.hp.rotation.x = q; l.kn.rotation.x = Math.max(0, -q) * .9; }); M.position.y = .6 + Math.abs(Math.sin(ph)) * .1; } }
      c.arms[0].rotation.x = PAT.wait > 0 ? Math.sin(T * 1.4) * .15 : c.arms[0].rotation.x;
      c.halo.rotation.z += .02; c.halo.position.y = 2.72 + Math.sin(T * 2) * .03; c.rg.material.emissiveIntensity = 1.4 + Math.sin(T * 3) * .6; c.eyeG.emissiveIntensity = 2 + Math.sin(T * 5) * .6;
      c.panels.forEach((p, i) => { const a = p.a + T * .25; p.g.position.set(Math.cos(a) * 3.4, 9.4 + Math.sin(T * 1.5 + i) * .3, Math.sin(a) * 3.4); p.g.lookAt(M.position.x, M.position.y + 9, M.position.z); p.g.rotateY(Math.PI); });
      LB3.cmd.set(M.position.x, 12, M.position.z); }
    if (window.__beacon) window.__beacon.material.emissiveIntensity = 1 + Math.abs(Math.sin(T * 3)) * 1.5;
  }
  if (FLY.on) { const u = Math.min(1, (performance.now() - FLY.t0) / 700), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    CAM.position.lerpVectors(FLY.p0, FLY.p1, e); OC.target.lerpVectors(FLY.g0, FLY.g1, e); if (u >= 1) FLY.on = false; }
  OC.update(); if ((SHF++ & 3) === 0) R.shadowMap.needsUpdate = true; R.render(S, CAM); if (SHF % 3 === 0 || FLY.on) placeLabels(); requestAnimationFrame(tick);
}
{ const MOV = new Set(); BOTS.forEach(o => MOV.add(o.r)); DRONES.forEach(o => { MOV.add(o.g); MOV.add(o.sc); }); CARS.forEach(o => MOV.add(o.g)); SPIN.forEach(o => MOV.add(o.o)); MOV.add(CMDO.MV); MOV.add(CMDO.beam); if (window.__beacon) MOV.add(window.__beacon);
  const fr = o => { if (MOV.has(o)) return; o.updateMatrix(); o.matrixAutoUpdate = false; o.children.forEach(fr); }; S.children.forEach(fr); S.updateMatrixWorld(true); }   // 2026-12-21 끊김 줄이기
// 2026-12-21 사용자 지시("픽셀 안 깨지고 부드럽게, 최선을"): 움직이지 않고 누르지도 않는 물체(바닥 · 길 · 배경 건물 · 공원 등)를 재질별로 한 덩어리로 합쳐 그리기 횟수를 줄임
{ const SK = new Set(), mk = o => { SK.add(o); o.children.forEach(mk); };
  PICK.forEach(mk); BOTS.forEach(o => mk(o.r)); DRONES.forEach(o => { mk(o.g); mk(o.sc); }); CARS.forEach(o => mk(o.g)); SPIN.forEach(o => mk(o.o)); mk(CMDO.MV); mk(CMDO.beam); if (window.__beacon) mk(window.__beacon);
  const G = new Map(); S.updateMatrixWorld(true);
  S.traverse(o => { if (!o.isMesh || o.isInstancedMesh || SK.has(o) || !o.visible || Array.isArray(o.material) || !o.geometry || !o.geometry.attributes.position) return;
    let p = o.parent, vis = true; while (p) { if (!p.visible || SK.has(p)) { vis = false; break; } p = p.parent; } if (!vis) return;
    const k = o.material.uuid; if (!G.has(k)) G.set(k, []); G.get(k).push(o); });
  let before = 0, after = 0;
  G.forEach(L => { before += L.length; if (L.length < 2) { after += L.length; return; }
    const uv = L.every(o => o.geometry.attributes.uv), pos = [], nor = [], uvs = [];
    L.forEach(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals();
      pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array); if (uv) uvs.push(g.attributes.uv.array); g.dispose(); });
    const cat = A => { const n = A.reduce((s, a) => s + a.length, 0), r = new Float32Array(n); let i = 0; A.forEach(a => { r.set(a, i); i += a.length; }); return r; };
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(cat(pos), 3)); mg.setAttribute('normal', new THREE.BufferAttribute(cat(nor), 3)); if (uv) mg.setAttribute('uv', new THREE.BufferAttribute(cat(uvs), 2));
    const m = new THREE.Mesh(mg, L[0].material); m.matrixAutoUpdate = false; m.receiveShadow = true; S.add(m); L.forEach(o => o.parent.remove(o)); after++; });
  // 구역 건물(누르면 상태 카드)도 구역마다 재질별로 합침 · 합친 덩어리에 구역 표시(userData.k)를 남겨 누르기 그대로
  const MV2 = new Set(); BOTS.forEach(o => { const q = n => { MV2.add(n); n.children.forEach(q); }; q(o.r); }); SPIN.forEach(o => { const q = n => { MV2.add(n); n.children.forEach(q); }; q(o.o); }); if (window.__beacon) MV2.add(window.__beacon);
  PICK.forEach(g => { if (g === CMDO.MV || (g.userData && g.userData.k === 'dr') || DRONES.some(d => d.g === g)) return; const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), GG = new Map();
    g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || MV2.has(o) || !o.visible || Array.isArray(o.material) || !o.geometry || !o.geometry.attributes.position) return; let p = o.parent, ok = true; while (p && p !== g) { if (MV2.has(p) || !p.visible) { ok = false; break; } p = p.parent; } if (!ok) return; const k = o.material.uuid + (o.userData.up ? 'u' : ''); if (!GG.has(k)) GG.set(k, []); GG.get(k).push(o); });
    GG.forEach(L => { before += L.length; if (L.length < 2) { after += L.length; return; } const uv = L.every(o => o.geometry.attributes.uv), pos = [], nor = [], uvs = [], M = new THREE.Matrix4();
      L.forEach(o => { const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); q.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); if (!q.attributes.normal) q.computeVertexNormals(); pos.push(q.attributes.position.array); nor.push(q.attributes.normal.array); if (uv) uvs.push(q.attributes.uv.array); q.dispose(); });
      const cat = A => { const n = A.reduce((s, a) => s + a.length, 0), r = new Float32Array(n); let i = 0; A.forEach(a => { r.set(a, i); i += a.length; }); return r; };
      const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(cat(pos), 3)); mg.setAttribute('normal', new THREE.BufferAttribute(cat(nor), 3)); if (uv) mg.setAttribute('uv', new THREE.BufferAttribute(cat(uvs), 2));
      const m = new THREE.Mesh(mg, L[0].material); m.userData = Object.assign({}, L[0].userData); m.matrixAutoUpdate = false; g.add(m); L.forEach(o => o.parent.remove(o)); after++; }); g.updateMatrixWorld(true); });
  window.__mergeInfo = [before, after]; }
R.shadowMap.autoUpdate = false; let SHF = 0;
requestAnimationFrame(tick);
window.__ready3d = true; window.__R3 = R;
