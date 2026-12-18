import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { BeadType } from '../../beads.i18n';
import { BASE_COLOR, BASE_KIND, GLASS, SHAPES, areaK, coreDepth, dims, profile, rIn, type BaseCfg, type ContainerCfg } from './container';

// 단위는 mm. 용기와 비드를 같은 축척으로 그린다.
const SMALL = typeof window !== 'undefined' && window.innerWidth < 768;
const MESH_MAX = SMALL ? 9000 : 20000; // 이 개수까지는 구 형태로, 넘으면 점 형태로 그린다
const POINT_MAX = SMALL ? 120000 : 300000;
const PACK = 0.7405; // 면심입방 최밀 충전율

type Props = { type: BeadType; sizeMm: number; fill: number; color: string; clear?: boolean; container: ContainerCfg; base: BaseCfg; zoom?: { f: number; id: number }; dark?: boolean; still?: boolean; onFail?: () => void; className?: string };

// 격자 좌표마다 고정된 난수를 만들어, 함량을 올리면 기존 비드는 그대로 두고 새 비드만 더해지게 한다.
function hash(i: number, j: number, k: number, s: number) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

let bufP = new Float32Array(0), bufD = new Float32Array(0), bufV = new Float32Array(0);
// 생산 시 비드 지름 편차(mm). 미리보기에서도 이 범위 안에서 크기가 조금씩 다르게 그려진다.
export const SIZE_TOL_MM = 0.2;

export function layout(d: number, fill: number, c: ContainerCfg, base: BaseCfg, maxCount = POINT_MAX, all = false) {
  const r = d / 2;
  const n = SHAPES[c.shape].n;
  const { wall, baseT, levelY } = dims(c);
  const y0 = baseT + r, y1 = levelY - r;
  if (y1 <= y0) return { P: bufP, D: bufD, V: bufV, count: 0 };
  // 벽 쪽에는 비드 중심이 들어갈 수 없으므로, 그만큼 안쪽을 더 채워 전체 부피 기준 함량을 맞춘다.
  const S = 160, dyS = (levelY - baseT) / S;
  const rs = new Float32Array(S);
  let full = 0, usableV = 0;
  for (let i = 0; i < S; i++) {
    const y = baseT + (i + 0.5) * dyS;
    const ri = rIn(c, y, wall);
    rs[i] = ri;
    full += ri * ri;
    if (y >= y0 && y <= y1) usableV += Math.max(0, ri - r) ** 2;
  }
  const need = fill / PACK / Math.max(0.05, usableV / full);
  const p = Math.min(1, need);
  // 큰 비드·높은 함량에서는 격자를 조금 좁혀(최대 10%) 선택한 함량에 가깝게 맞춘다.
  const step = (d / Math.SQRT2) * (need > 1 ? Math.max(0.9, need ** (-1 / 3)) : 1);
  const kind = BASE_KIND[base.kind];
  const core = all ? 0 : coreDepth(base.kind, d);
  // 불투명한 제형에서는 벽에 비친 비드가 줄 맞춰 보이지 않도록 더 흩뜨린다.
  // 함량이 낮을수록 더 불규칙하게 흩어 놓아, 제형 안에 떠 있는 모습에 가깝게 한다.
  const loose = d * (0.32 + 0.9 * (1 - p) ** 3) * (1 - p);
  const jitter = core > 0 ? Math.max(loose, step * 0.9) : loose;
  // 보이는 깊이까지만 그린다. 불투명한 제형은 벽에 닿은 비드만 보인다.
  // 불투명한 제형: 벽에서 비드 한 층 깊이 안에 있는 비드는 벽에 닿아 보이는 것으로 본다.
  let cull = core > 0 ? Math.max(core, 2 * r) : Math.max(3 * r, (6 * r) / fill);
  if (!core && kind.fog) cull = Math.min(cull, kind.fog * 3);
  if (all) cull = 1e9; // 검증용: 보이지 않는 비드까지 모두 센다
  const k2 = areaK(n);
  const density = p / (2 * step ** 3); // 채워진 격자점 밀도(개/mm³)
  const shellCount = (L: number) => {
    let v = 0;
    for (let i = 0; i < S; i++) { const a = Math.max(0, rs[i] - r); const b = Math.max(0, a - L); v += k2 * (a * a - b * b) * dyS; }
    return v * density;
  };
  let est = shellCount(cull);
  if (est > maxCount) {
    let lo = 0, hi = cull;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (shellCount(m) > maxCount) hi = m; else lo = m; }
    cull = lo;
    est = maxCount;
  }
  const cap = Math.ceil(est * 1.3) + 4000;
  if (bufD.length < cap) { bufP = new Float32Array(cap * 3); bufD = new Float32Array(cap); bufV = new Float32Array(cap); }
  const P = bufP, D = bufD, V = bufV;
  const cs = Math.cos(0.6), sn = Math.sin(0.6);
  const round = n === 2;
  let count = 0;
  const layers = Math.floor((y1 - y0) / step);
  for (let j = 0; j <= layers && count < cap; j++) {
    const yj = y0 + j * step;
    const lim = rIn(c, yj, wall) - r;
    if (lim <= 0) continue;
    const top = y1 - yj;
    const ext = round ? lim : lim * 1.42;
    const m = Math.ceil(ext / step) + 1;
    const inner = lim - cull - jitter;
    for (let i = -m; i <= m && count < cap; i++) {
      for (let k = -m + ((i + j - m) & 1); k <= m; k += 2) {
        const a = i * step, b = k * step;
        const q = a * a + b * b;
        if (q > ext * ext) continue;
        // 안쪽 깊은 곳은 보이지 않으므로 건너뛴다(윗면 근처는 제외).
        if (round && top > cull + jitter && inner > 0 && q < inner * inner) continue;
        if (hash(i, j, k, 1) >= p) continue;
        let x = a * cs + b * sn + (hash(i, j, k, 2) - 0.5) * jitter;
        let z = -a * sn + b * cs + (hash(i, j, k, 4) - 0.5) * jitter;
        let y = Math.min(y1, Math.max(y0, yj + (hash(i, j, k, 3) - 0.5) * jitter));
        const rho = round ? Math.sqrt(x * x + z * z) : Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(z), n), 1 / n);
        if (rho > lim) continue;
        let dep = Math.min(lim - rho, y1 - y);
        if (dep > cull) continue;
        if (core > 0) {
          // 불투명한 제형에서는 벽 가까이 있는 비드가 유리에 닿아 보이도록 벽 쪽으로 붙인다.
          const nd = (dep / cull) * core * 0.6;
          if (lim - rho <= y1 - y) { if (rho > 1e-6) { const sc = (lim - nd) / rho; x *= sc; z *= sc; } } else y = y1 - nd;
          dep = nd;
        }
        if (count >= cap) break;
        P[count * 3] = x; P[count * 3 + 1] = y; P[count * 3 + 2] = z;
        D[count] = dep;
        V[count] = hash(i, j, k, 5) * 2 - 1;
        count++;
      }
    }
  }
  return { P, D, V, count };
}

// 높이별 반지름으로 회전체(단면은 원 또는 둥근 사각)를 만든다.
export function lathe(ys: number[], rs: number[], n: number, capB = false, capT = false, seg = 88) {
  const pos: number[] = [], idx: number[] = [];
  const e = 2 / n;
  const ring = (y: number, r: number) => {
    for (let s = 0; s <= seg; s++) {
      const th = (s / seg) * Math.PI * 2;
      const c = Math.cos(th), si = Math.sin(th);
      pos.push(r * Math.sign(c) * Math.pow(Math.abs(c), e), y, r * Math.sign(si) * Math.pow(Math.abs(si), e));
    }
  };
  for (let i = 0; i < ys.length; i++) ring(ys[i], rs[i]);
  for (let i = 0; i < ys.length - 1; i++) for (let s = 0; s < seg; s++) {
    const a = i * (seg + 1) + s, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const fan = (y: number, r: number, up: boolean) => {
    const start = pos.length / 3;
    ring(y, r);
    const center = pos.length / 3;
    pos.push(0, y, 0);
    for (let s = 0; s < seg; s++) { if (up) idx.push(center, start + s + 1, start + s); else idx.push(center, start + s, start + s + 1); }
  };
  if (capB) fan(ys[0], rs[0], false);
  if (capT) fan(ys[ys.length - 1], rs[rs.length - 1], true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function samples(c: ContainerCfg, from: number, to: number) {
  const ts = new Set<number>();
  for (let i = 0; i <= 72; i++) ts.add(from + ((to - from) * i) / 72);
  for (const [t] of SHAPES[c.shape].pts) { const y = t * c.h; if (y > from && y < to) ts.add(y); }
  return [...ts].sort((a, b) => a - b);
}

const POINT_VS = `
attribute vec3 color;
attribute float aScale;
uniform float uRadius; uniform float uScale;
varying vec3 vColor;
void main() {
  vColor = color;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = max(1.6, uRadius * aScale * uScale / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const POINT_FS = `
varying vec3 vColor;
uniform float uGloss;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = dot(c, c);
  if (d > 1.0) discard;
  vec3 n = vec3(c.x, -c.y, sqrt(1.0 - d));
  float diff = max(dot(n, normalize(vec3(0.35, 0.6, 0.72))), 0.0);
  float spec = pow(max(dot(n, normalize(vec3(0.25, 0.45, 0.86))), 0.0), 48.0);
  float rimD = mix(1.12, 0.72, pow(1.0 - n.z, 1.6));
  gl_FragColor = vec4(vColor * rimD * (0.66 + 0.46 * diff) + vec3(spec * uGloss), 1.0);
  #include <colorspace_fragment>
}`;

const Bead3D: React.FC<Props> = (initial) => {
  const { type, sizeMm, fill, color, clear, container, base, zoom, onFail, className } = initial;
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ update: (p: Props) => void; zoom: (f: number) => void } | null>(null);
  const props = useRef<Props>(initial);
  props.current = initial;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch {
      onFail?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    // 반사광을 더해 그리려면 배경이 불투명해야 하므로, 미리보기 카드와 같은 색으로 채운다.
    const dark = !!initial.dark;
    renderer.setClearColor(dark ? 0x15201b : 0xf7f5f0, 1);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y';

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // 촬영 스튜디오처럼 회색 방에 길쭉한 조명판을 세워, 유리에 또렷한 세로 하이라이트가 비치게 한다.
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.BoxGeometry(120, 70, 120), new THREE.MeshBasicMaterial({ color: dark ? 0x15161a : 0xb4b9bd, side: THREE.BackSide })));
    const panel = (w: number, h: number, x: number, y: number, z: number, k: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
    };
    panel(5, 50, -38, 4, 26, 6);
    panel(4, 50, 40, 4, 18, 5);
    panel(40, 24, 0, 33, 0, 2.2);
    panel(3, 46, -10, 4, -50, 3);
    panel(3, 46, 14, 4, -50, 3);
    const env = pmrem.fromScene(es, 0.015).texture;
    es.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    scene.environment = env;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9bcc0, 0.42));
    const rimLight = new THREE.DirectionalLight(0xeaf2ff, 1.0);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    scene.add(fillLight);
    scene.add(rimLight);
    const key = new THREE.DirectionalLight(0xfff4e8, 1.25);
    key.castShadow = true;
    key.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048);
    key.shadow.radius = 3;
    scene.add(key.target);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(28, 1, 1, 2000);
    camera.position.set(0, 20, 80);
    // 휠은 Ctrl(⌘)을 누른 때만 확대·축소에 쓰고, 그 외에는 페이지 스크롤이 그대로 되게 한다.
    const wheelGate = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); };
    renderer.domElement.addEventListener('wheel', wheelGate, { capture: true });
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.zoomSpeed = 0.9;
    let fitDist = 80;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = 0.75;
    controls.maxPolarAngle = 1.72;
    controls.autoRotate = !initial.still && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.9;
    renderer.domElement.style.touchAction = 'pan-y';

    // 바닥 그림자
    const sc = document.createElement('canvas');
    sc.width = sc.height = 128;
    const g2 = sc.getContext('2d')!;
    const grad = g2.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, 'rgba(40,50,44,0.26)');
    grad.addColorStop(0.55, 'rgba(40,50,44,0.10)');
    grad.addColorStop(1, 'rgba(40,50,44,0)');
    g2.fillStyle = grad;
    g2.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.05;
    shadow.renderOrder = -1;
    scene.add(shadow);
    // 용기를 올려 두는 밝은 받침
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96), [
      new THREE.MeshBasicMaterial({ color: initial.dark ? 0x1f2d26 : 0xe4e1da, toneMapped: false }),
      new THREE.MeshBasicMaterial({ color: initial.dark ? 0x2b3c33 : 0xffffff, toneMapped: false }),
      new THREE.MeshBasicMaterial({ color: initial.dark ? 0x111a16 : 0xcfccc5, toneMapped: false }),
    ]);
    pad.renderOrder = -2;
    scene.add(pad);
    const padShadow = shadow.clone();
    padShadow.renderOrder = -3;
    scene.add(padShadow);
    // 비드 색이 받침에 은은하게 비치는 빛 번짐
    const gc = document.createElement('canvas');
    gc.width = gc.height = 128;
    const gg = gc.getContext('2d')!;
    const ggrad = gg.createRadialGradient(64, 64, 4, 64, 64, 64);
    ggrad.addColorStop(0, 'rgba(255,255,255,0.9)');
    ggrad.addColorStop(0.45, 'rgba(255,255,255,0.35)');
    ggrad.addColorStop(1, 'rgba(255,255,255,0)');
    gg.fillStyle = ggrad;
    gg.fillRect(0, 0, 128, 128);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false }));
    glow.rotation.x = -Math.PI / 2;
    glow.renderOrder = -1;
    scene.add(glow);
    if (dark) { shadow.visible = false; padShadow.visible = false; glow.visible = false; }

    const glassGroup = new THREE.Group(), liquidGroup = new THREE.Group();
    scene.add(liquidGroup, glassGroup);
    const clearGroup = (grp: THREE.Group) => {
      for (const o of [...grp.children]) {
        const m = o as THREE.Mesh;
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
        grp.remove(o);
      }
    };
    const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, order: number) => {
      const m = new THREE.Mesh(geo, mat);
      m.renderOrder = order;
      grp.add(m);
    };
    // 유리: 정면은 맑고 가장자리로 갈수록 진해지게 해서(프레넬) 두께감과 윤곽이 보이게 한다.
    const glassMat = (color2: string, aMin: number, aMax: number, power = 2.4) => {
      const m = new THREE.MeshPhysicalMaterial({ color: color2, transparent: true, opacity: 1, roughness: 0.02, metalness: 0, envMapIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false });
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uEdge = { value: new THREE.Vector3(aMin, aMax, power) };
        sh.fragmentShader = 'uniform vec3 uEdge;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
          'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), uEdge.z);\n diffuseColor.a = mix(uEdge.x, uEdge.y, fr);\n #include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'edge-glass';
      return m;
    };
    // 유리 표면에 비치는 조명 반사만 따로 더해 그린다.
    // 맑은 유리: 유리 자체에는 색이 없고 표면 반사만 얹는다. 정면은 거의 보이지 않고 윤곽선과 조명 반사만 드러난다.
    const refGlass = (strength = 0.55, edgeA = 0.3) => {
      const m = new THREE.MeshPhysicalMaterial({ color: dark ? 0x000000 : 0xd3dedb, metalness: 0, roughness: 0, ior: 1.5, specularIntensity: 1, envMapIntensity: strength, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false, blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending });
      // 어두운 배경에서는 반사광만 더해 그리고, 밝은 배경에서는 윤곽에 가는 선이 보이게 한다.
      if (!dark) m.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
          '#include <opaque_fragment>\n float gv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);\n gl_FragColor.a = mix(0.02, ' + edgeA.toFixed(2) + ', pow(1.0 - gv, 2.2));');
      };
      m.customProgramCacheKey = () => 'ref-glass' + edgeA + dark;
      return m;
    };

    const buildGlass = (c: ContainerCfg) => {
      clearGroup(glassGroup);
      const def = SHAPES[c.shape], gl = GLASS[c.glass];
      const { wall, baseT } = dims(c);
      const yo = samples(c, 0, c.h);
      const clearGlass = c.glass === 'clear';
      const edge = clearGlass ? '#a9b9b2' : gl.color;
      const outer = lathe(yo, yo.map((y) => profile(c.shape, y / c.h) * c.w / 2), def.n, true);
      if (!clearGlass) add(glassGroup, outer.clone(), glassMat(edge, gl.opacity * 0.7, 0.85, 3), 5);
      add(glassGroup, outer, refGlass(), 7);
      const yi = samples(c, baseT, c.h);
      add(glassGroup, lathe(yi, yi.map((y) => rIn(c, y, wall)), def.n, true), refGlass(0.4, 0.14), 4);
      const rt = profile(c.shape, 1) * c.w / 2;
      add(glassGroup, lathe([c.h, c.h], [Math.max(0.3, rt - wall), rt], def.n), clearGlass ? refGlass(0.7, 0.36) : glassMat(edge, 0.6, 0.6, 1.5), 6);
      if (c.cap) for (const part of def.caps) {
        const r = part.rf * c.w / 2, ya = part.yf * c.h, yb = ya + part.hf * c.h, bev = Math.min(r * 0.12, (yb - ya) * 0.2);
        add(glassGroup, lathe([ya, yb - bev, yb], [r, r, r - bev], part.n ?? def.n, true, true),
          new THREE.MeshStandardMaterial({ color: part.color, metalness: part.metal, roughness: part.rough, envMapIntensity: 1 }), 0);
      }
      shadow.scale.setScalar(c.w * 1.5);
      shadow.position.y = -0.04;
      const padH = Math.max(1.2, c.w * 0.07), padR = c.w * 0.9;
      pad.scale.set(padR, padH, padR);
      pad.position.y = -padH / 2 - 0.08;
      padShadow.scale.setScalar(padR * 3.4);
      padShadow.position.y = -padH + 0.02;
      glow.scale.set(c.w * 1.5, c.w * 1.2, 1);
      glow.position.set(c.w * 0.22, -0.02, -c.w * 0.2);
      rimLight.position.set(-Math.max(c.w, c.h) * 1.2, c.h * 0.9, -Math.max(c.w, c.h));
      // 조명과 그림자 범위를 용기 크기에 맞춘다.
      const ext = Math.max(c.w, c.h) * 0.75;
      key.target.position.set(0, c.h * 0.45, 0);
      key.position.set(ext * 0.9, c.h * 0.45 + ext * 1.5, ext * 1.05);
      const cam = key.shadow.camera;
      cam.left = cam.bottom = -ext; cam.right = cam.top = ext; cam.near = 0.1; cam.far = ext * 5;
      cam.updateProjectionMatrix();
      key.shadow.bias = -0.0009;
      fillLight.position.set(ext * 1.2, c.h * 0.6, ext * 1.4);
      // 용기 전체가 화면에 들어오도록 거리를 맞추고, 보던 방향은 유지한다.
      const topY = c.h * (c.cap ? 1 + Math.max(0, ...def.caps.map((p) => p.yf + p.hf - 1)) : 1);
      const target = new THREE.Vector3(0, topY * 0.47, 0);
      const span = Math.max(topY * 1.3, c.w * 2.2) * (initial.still ? 1.12 : 1);
      const dist = span / (2 * Math.tan((camera.fov * Math.PI) / 360));
      fitDist = dist;
      controls.minDistance = dist * 0.3;
      controls.maxDistance = dist * 1.6;
      const dirV = camera.position.clone().sub(controls.target);
      if (dirV.lengthSq() < 1e-6) dirV.set(0, 0.25, 1);
      camera.position.copy(target).add(dirV.normalize().multiplyScalar(dist));
      controls.target.copy(target);
      camera.near = dist / 50;
      camera.far = dist * 6;
      camera.updateProjectionMatrix();
    };

    const buildLiquid = (c: ContainerCfg, b: BaseCfg, core: number) => {
      clearGroup(liquidGroup);
      const def = SHAPES[c.shape], kind = BASE_KIND[b.kind];
      const { wall, baseT, levelY } = dims(c);
      const tint = b.kind === 'serum' && b.color === 'white' ? '#f2f6f1' : BASE_COLOR[b.color];
      const ys = samples(c, baseT + 0.05, levelY);
      add(liquidGroup, lathe(ys, ys.map((y) => rIn(c, y, wall) - 0.03), def.n, false, true),
        b.kind === 'serum' || b.kind === 'gel'
          ? glassMat(dark && b.color === 'white' ? '#6f857b' : b.color === 'white' ? '#b9cbc4' : new THREE.Color(BASE_COLOR[b.color]).multiplyScalar(0.82).getStyle(), kind.haze * 0.6 + (b.color === 'white' ? 0 : 0.3), Math.min(0.85, kind.haze + (b.color === 'white' ? 0.4 : 0.6)), 2)
          : new THREE.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: kind.haze, roughness: 0.05, envMapIntensity: 1.1, depthWrite: false, side: THREE.DoubleSide }), b.kind === 'serum' || b.kind === 'gel' ? 1 : 3);
      // 내용물 윗면이 벽을 타고 살짝 올라간 모습(메니스커스)
      const rl = rIn(c, levelY, wall), mh = Math.min(0.6, c.w * 0.02);
      add(liquidGroup, lathe([levelY - mh * 0.2, levelY + mh * 0.5, levelY + mh], [rl - mh * 1.6, rl - mh * 0.35, rl - 0.03], def.n),
        new THREE.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: Math.min(0.9, kind.haze + 0.3), roughness: 0.02, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }), 3);
      if (core > 0) {
        const yc = samples(c, baseT + 0.08, levelY - core);
        add(liquidGroup, lathe(yc, yc.map((y) => Math.max(0.05, rIn(c, y, wall) - core)), def.n, true, true),
          new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.45, roughness: 0.5, metalness: 0, envMapIntensity: 1, side: THREE.DoubleSide }), 0);
        liquidGroup.children[liquidGroup.children.length - 1].receiveShadow = true;
      }
    };

    // 비드: 개수가 적으면 구 형태(반투명, 뒤에서 앞 순서로 그림), 많으면 점 형태로 그린다.
    // 젤리처럼 비치는 비드: 가운데는 색이 진하고 가장자리로 갈수록 맑아지며, 윤곽에는 또렷한 테두리가 생긴다.
    const beadMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0, ior: 1.5, specularIntensity: 1, envMapIntensity: 0.9 });
    const beadLook = { uEdge: { value: 0.3 }, uFall: { value: 1.6 }, uRim: { value: 0.5 }, uGlow: { value: 0.5 }, uBack: { value: 0.4 } };
    beadMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, beadLook);
      sh.fragmentShader = 'uniform float uEdge; uniform float uFall; uniform float uRim; uniform float uGlow; uniform float uBack;\n' + sh.fragmentShader
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uGlow;')
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          float ndv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
          gl_FragColor.a = diffuseColor.a * mix(uEdge, 1.0, pow(ndv, uFall));
          float ring = (1.0 - smoothstep(0.16, 0.30, ndv)) * uRim;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, diffuseColor.rgb * ${dark ? '1.7 + 0.12' : '0.55'}, ring);
          gl_FragColor.a = max(gl_FragColor.a, ring * 0.95);
          // 젤 속으로 빛이 스며들어 가장자리가 밝게 비치는 느낌
          gl_FragColor.rgb += diffuseColor.rgb * pow(1.0 - ndv, 2.2) * uBack;`);
    };
    let beads: THREE.InstancedMesh | null = null;
    let geoKey = '';
    const pointMat = new THREE.ShaderMaterial({ vertexShader: POINT_VS, fragmentShader: POINT_FS, uniforms: { uRadius: { value: 0.5 }, uScale: { value: 1 }, uGloss: { value: 0.3 } } });
    const points = new THREE.Points(new THREE.BufferGeometry(), pointMat);
    points.frustumCulled = false;
    points.visible = false;
    points.renderOrder = 2;
    scene.add(points);

    let P = bufP, C = new Float32Array(0), F = new Float32Array(0), keys = new Float32Array(0), order = new Uint32Array(0);
    let N = 0, rad = 0.5, dirty = true, meshMode = true;
    const dir = new THREE.Vector3(), last = new THREE.Vector3();
    const write = () => {
      if (!beads || !meshMode) return;
      camera.getWorldDirection(dir);
      if (!dirty && dir.dot(last) > 0.9985) return;
      last.copy(dir);
      dirty = false;
      for (let i = 0; i < N; i++) { keys[i] = P[i * 3] * dir.x + P[i * 3 + 1] * dir.y + P[i * 3 + 2] * dir.z; order[i] = i; }
      order.subarray(0, N).sort((a, b) => keys[b] - keys[a]);
      const M = beads.instanceMatrix.array as Float32Array;
      const IC = beads.instanceColor!.array as Float32Array;
      for (let n2 = 0; n2 < N; n2++) {
        const i = order[n2], o = n2 * 16;
        const rr = rad * F[i];
        M[o] = rr; M[o + 1] = 0; M[o + 2] = 0; M[o + 3] = 0;
        M[o + 4] = 0; M[o + 5] = rr; M[o + 6] = 0; M[o + 7] = 0;
        M[o + 8] = 0; M[o + 9] = 0; M[o + 10] = rr; M[o + 11] = 0;
        M[o + 12] = P[i * 3]; M[o + 13] = P[i * 3 + 1]; M[o + 14] = P[i * 3 + 2]; M[o + 15] = 1;
        IC[n2 * 3] = C[i * 3]; IC[n2 * 3 + 1] = C[i * 3 + 1]; IC[n2 * 3 + 2] = C[i * 3 + 2];
      }
      beads.count = N;
      beads.instanceMatrix.needsUpdate = true;
      beads.instanceColor!.needsUpdate = true;
    };

    let glassKey = '', liquidKey = '';
    const col = new THREE.Color(), baseCol = new THREE.Color();
    const update = (p: Props) => {
      const c = p.container, b = p.base;
      const gk = `${c.shape}|${c.w}|${c.h}|${c.glass}|${c.cap}`;
      if (gk !== glassKey) { buildGlass(c); glassKey = gk; }
      const core = coreDepth(b.kind, p.sizeMm);
      const lk = `${gk}|${c.level}|${b.kind}|${b.color}|${core}`;
      if (lk !== liquidKey) { buildLiquid(c, b, core); liquidKey = lk; }

      const out = layout(p.sizeMm, p.fill, c, b);
      P = out.P; N = out.count; rad = p.sizeMm / 2;
      if (F.length < N) F = new Float32Array(Math.ceil(N * 1.2));
      for (let i = 0; i < N; i++) F[i] = Math.max(0.25, p.sizeMm + SIZE_TOL_MM * out.V[i]) / p.sizeMm;
      if (C.length < N * 3) C = new Float32Array(Math.ceil(N * 1.2) * 3);
      const kind = BASE_KIND[b.kind];
      col.set(p.color);
      (glow.material as THREE.MeshBasicMaterial).color.copy(col).lerp(new THREE.Color(0xffffff), 0.35);
      (glow.material as THREE.MeshBasicMaterial).opacity = Math.min(0.42, 0.12 + p.fill * 0.9);
      baseCol.set(BASE_COLOR[b.color]);
      for (let i = 0; i < N; i++) {
        // 안쪽 비드는 조금 어둡게, 불투명한 제형에서는 깊이에 따라 제형 색에 묻히게 한다.
        const k = 0.84 + 0.16 * Math.exp(-out.D[i] / (p.sizeMm * 1.4));
        const f = core > 0 ? 1 - Math.exp(-out.D[i] / (core * 1.6)) : kind.fog ? 1 - Math.exp(-out.D[i] / kind.fog) : 0;
        C[i * 3] = col.r * k * (1 - f) + baseCol.r * f;
        C[i * 3 + 1] = col.g * k * (1 - f) + baseCol.g * f;
        C[i * 3 + 2] = col.b * k * (1 - f) + baseCol.b * f;
      }
      const oil = p.type === 'oil';
      meshMode = N <= MESH_MAX;
      el.dataset.beads = `${N}:${meshMode ? 'mesh' : 'points'}`;
      points.visible = !meshMode;
      if (beads) beads.visible = meshMode;
      if (meshMode) {
        const detail = N > 9000 ? 1 : N > 2500 ? 2 : 4;
        const key2 = `${detail}:${Math.max(N, 1)}`;
        if (!beads || geoKey !== key2) {
          if (beads) { scene.remove(beads); beads.geometry.dispose(); }
          beads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, detail), beadMat, Math.max(N, 1));
          beads.frustumCulled = false;
          beads.renderOrder = 2;
          beads.castShadow = true;
          beads.receiveShadow = true;
          beads.setColorAt(0, new THREE.Color(0xffffff));
          scene.add(beads);
          geoKey = key2;
        }
        if (keys.length < N) { keys = new Float32Array(N); order = new Uint32Array(N); }
        const solid = core > 0;
        beadMat.roughness = oil ? 0.04 : 0.1;
        beadMat.clearcoatRoughness = oil ? 0 : 0.12;
        beadLook.uEdge.value = solid ? 1 : oil ? 0.35 : 0.72;
        beadLook.uRim.value = solid ? 0.2 : oil ? 0.36 : 0.04;
        beadLook.uGlow.value = solid ? 0.3 : oil ? 0.4 : 0.14;
        // 아가 비드는 불투명한 젤 구슬로, 오일비드는 속이 비치는 캡슐로 그린다.
        const seeThrough = !solid && (oil || !!p.clear);
        beadMat.transparent = seeThrough;
        beadMat.depthWrite = !seeThrough;
        beadLook.uBack.value = solid ? 0.1 : oil ? 0.45 : 0.22;
        beadMat.opacity = !seeThrough ? 1 : p.clear ? 0.35 : 0.8;
        key.shadow.normalBias = rad * 0.7;
        beadMat.needsUpdate = true;
        dirty = true;
        write();
      } else {
        const geo = points.geometry;
        geo.setAttribute('position', new THREE.BufferAttribute(P.slice(0, N * 3), 3));
        geo.setAttribute('color', new THREE.BufferAttribute(C.slice(0, N * 3), 3));
        geo.setAttribute('aScale', new THREE.BufferAttribute(F.slice(0, N), 1));
        pointMat.uniforms.uRadius.value = rad;
        pointMat.uniforms.uGloss.value = oil ? 0.45 : 0.2;
      }
    };
    const zoomBy = (f: number) => {
      const off = camera.position.clone().sub(controls.target);
      const d = f > 0 ? Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() / f)) : fitDist;
      camera.position.copy(controls.target).add(off.normalize().multiplyScalar(d));
    };
    api.current = { update, zoom: zoomBy };
    update(props.current);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; });
    io.observe(el);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      controls.update();
      write();
      pointMat.uniforms.uScale.value = renderer.domElement.height * camera.projectionMatrix.elements[5];
      renderer.render(scene, camera);
    };
    tick();
    const grab = (v: string) => () => { renderer.domElement.style.cursor = v; };
    const down = grab('grabbing'), up = grab('grab');
    renderer.domElement.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', down);
      renderer.domElement.removeEventListener('wheel', wheelGate, { capture: true });
      window.removeEventListener('pointerup', up);
      controls.dispose();
      api.current = null;
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => api.current?.update(props.current));
    return () => cancelAnimationFrame(id);
  }, [type, sizeMm, fill, color, clear, container, base]);

  useEffect(() => { if (zoom) api.current?.zoom(zoom.f); }, [zoom]);

  return <div ref={host} className={className} />;
};

export default Bead3D;
