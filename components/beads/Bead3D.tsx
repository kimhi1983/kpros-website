import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { BeadType } from '../../beads.i18n';

// 단위는 mm. 유리 용기 안지름 12mm, 내용물 높이 20mm 기준으로 비드 크기 비율을 맞춘다.
export const JAR_INNER_MM = 12;
const R = JAR_INNER_MM / 2;
const LIQUID_H = 20;
const JAR_H = 24.5;
const WALL = 0.8;
const MAX_BEADS = typeof window !== "undefined" && window.innerWidth < 768 ? 12000 : 24000;
const PACK = 0.7405; // 면심입방 최밀 충전율

type Props = { type: BeadType; sizeMm: number; fill: number; color: string; clear?: boolean; onFail?: () => void; className?: string };

// 격자 좌표마다 고정된 난수를 만들어, 함량을 올리면 기존 비드는 그대로 두고 새 비드만 더해지게 한다.
function hash(i: number, j: number, k: number, s: number) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function layout(d: number, fill: number) {
  const r = d / 2;
  // 벽 쪽에는 비드 중심이 들어갈 수 없으므로, 그만큼 안쪽을 더 채워 전체 부피 기준 함량을 맞춘다.
  const usable = ((R - r) / R) ** 2 * ((LIQUID_H - d) / LIQUID_H);
  const need = fill / PACK / usable;
  const p = Math.min(1, need);
  // 큰 비드·높은 함량에서는 격자를 조금 좁혀(최대 10%) 선택한 함량에 가깝게 맞춘다.
  const step = (d / Math.SQRT2) * (need > 1 ? Math.max(0.9, need ** (-1 / 3)) : 1); // 면심입방 격자의 반 격자 간격
  const jitter = d * 0.32 * (1 - p);
  const cy = LIQUID_H / 2;
  const S = Math.hypot(R, cy);
  const n = Math.ceil(S / step) + 1;
  // 격자 축이 화면과 나란해 보이지 않도록 고정 각도로 돌린다.
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.61, 0.37, 0.83)).elements;
  const pos: number[] = [];
  const depth: number[] = [];
  const lim = R - r;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
    if ((i + j + k) & 1) continue;
    if (hash(i, j, k, 1) >= p) continue;
    const a = i * step + (hash(i, j, k, 2) - 0.5) * jitter;
    const b = j * step + (hash(i, j, k, 3) - 0.5) * jitter;
    const c = k * step + (hash(i, j, k, 4) - 0.5) * jitter;
    const x = m[0] * a + m[4] * b + m[8] * c;
    const y = m[1] * a + m[5] * b + m[9] * c + cy;
    const z = m[2] * a + m[6] * b + m[10] * c;
    const rho = Math.hypot(x, z);
    if (rho > lim || y < r || y > LIQUID_H - r) continue;
    pos.push(x, y, z);
    depth.push(Math.min(lim - rho, LIQUID_H - r - y));
  }
  let count = depth.length;
  let keep: Uint8Array | null = null;
  if (count > MAX_BEADS) {
    // 촘촘할 때는 안쪽 비드가 보이지 않으므로 표면에 가까운 비드만 그린다.
    const cut = Float32Array.from(depth).sort()[MAX_BEADS];
    keep = new Uint8Array(count);
    let c = 0;
    for (let i = 0; i < count; i++) if (depth[i] < cut) { keep[i] = 1; c++; }
    count = c;
  }
  return { pos, depth, keep, count };
}

const Bead3D: React.FC<Props> = ({ type, sizeMm, fill, color, clear, onFail, className }) => {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ update: (p: Props) => void } | null>(null);
  const props = useRef<Props>({ type, sizeMm, fill, color, clear });
  props.current = { type, sizeMm, fill, color, clear };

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
    renderer.toneMapping = THREE.NoToneMapping;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y';

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environment = env;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d4c8, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(26, 44, 30);
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(28, 1, 1, 400);
    camera.position.set(0, JAR_H / 2 + 15, 62);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, JAR_H / 2 - 0.5, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = 0.75;
    controls.maxPolarAngle = 1.72;
    controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.9;
    renderer.domElement.style.touchAction = 'pan-y';

    // 유리 용기
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xdde8e3, transparent: true, opacity: 0.15, roughness: 0.03, metalness: 0, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(R + WALL, R + WALL, JAR_H, 96, 1, true), glass);
    wall.position.y = JAR_H / 2;
    wall.renderOrder = 5;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(R, R, JAR_H, 96, 1, true), glass.clone());
    (inner.material as THREE.MeshPhysicalMaterial).opacity = 0.04;
    inner.position.y = JAR_H / 2;
    inner.renderOrder = 4;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(R + WALL, R + WALL - 0.4, 1.8, 96), new THREE.MeshPhysicalMaterial({ color: 0xd6e2dc, transparent: true, opacity: 0.5, roughness: 0.05, envMapIntensity: 1.4, depthWrite: false }));
    base.position.y = -0.9;
    base.renderOrder = 0;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R + WALL / 2, WALL / 2, 16, 96), new THREE.MeshPhysicalMaterial({ color: 0xd3e0da, transparent: true, opacity: 0.7, roughness: 0.03, envMapIntensity: 1.5, depthWrite: false }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = JAR_H;
    rim.renderOrder = 6;
    // 내용물(투명 제형)
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.04, R - 0.04, LIQUID_H, 96), new THREE.MeshPhysicalMaterial({ color: 0xf2f6f1, transparent: true, opacity: 0.1, roughness: 0.02, envMapIntensity: 1.2, depthWrite: false }));
    liquid.position.y = LIQUID_H / 2;
    liquid.renderOrder = 1;
    const surface = new THREE.Mesh(new THREE.CircleGeometry(R - 0.04, 96), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.02, envMapIntensity: 1.8, depthWrite: false, side: THREE.DoubleSide }));
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = LIQUID_H;
    surface.renderOrder = 3;
    const level = new THREE.Mesh(new THREE.TorusGeometry(R - 0.06, 0.07, 8, 96), new THREE.MeshBasicMaterial({ color: 0xb9cbc2, transparent: true, opacity: 0.8 }));
    level.rotation.x = Math.PI / 2;
    level.position.y = LIQUID_H;
    // 바닥 그림자
    const sc = document.createElement('canvas');
    sc.width = sc.height = 128;
    const g = sc.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, 'rgba(40,50,44,0.26)');
    grad.addColorStop(0.55, 'rgba(40,50,44,0.10)');
    grad.addColorStop(1, 'rgba(40,50,44,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(R * 3.3, R * 3.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.85;
    scene.add(shadow, base, liquid, surface, level, inner, wall, rim);

    // 비드
    const beadMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.4 });
    let beads: THREE.InstancedMesh | null = null;
    let geoKey = '';
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    // 반투명 비드는 뒤에서 앞 순서로 그려야 하므로, 시점이 바뀔 때마다 순서를 다시 정한다.
    let P = new Float32Array(0), K = new Float32Array(0), keys = new Float32Array(0), order = new Uint32Array(0);
    let N = 0, rad = 0.5, dirty = true;
    const base2 = new THREE.Color();
    const dir = new THREE.Vector3(), last = new THREE.Vector3();
    const write = () => {
      if (!beads) return;
      camera.getWorldDirection(dir);
      if (!dirty && dir.dot(last) > 0.9985) return;
      last.copy(dir);
      dirty = false;
      for (let i = 0; i < N; i++) { keys[i] = P[i * 3] * dir.x + P[i * 3 + 1] * dir.y + P[i * 3 + 2] * dir.z; order[i] = i; }
      order.subarray(0, N).sort((a, b) => keys[b] - keys[a]);
      const M = beads.instanceMatrix.array as Float32Array;
      const C = beads.instanceColor!.array as Float32Array;
      for (let n2 = 0; n2 < N; n2++) {
        const i = order[n2], o = n2 * 16;
        M[o] = rad; M[o + 1] = 0; M[o + 2] = 0; M[o + 3] = 0;
        M[o + 4] = 0; M[o + 5] = rad; M[o + 6] = 0; M[o + 7] = 0;
        M[o + 8] = 0; M[o + 9] = 0; M[o + 10] = rad; M[o + 11] = 0;
        M[o + 12] = P[i * 3]; M[o + 13] = P[i * 3 + 1]; M[o + 14] = P[i * 3 + 2]; M[o + 15] = 1;
        C[n2 * 3] = base2.r * K[i]; C[n2 * 3 + 1] = base2.g * K[i]; C[n2 * 3 + 2] = base2.b * K[i];
      }
      beads.count = N;
      beads.instanceMatrix.needsUpdate = true;
      beads.instanceColor!.needsUpdate = true;
    };
    const update = (p: Props) => {
      const { pos, depth, keep, count } = layout(p.sizeMm, p.fill);
      const detail = count > 9000 ? 1 : count > 2500 ? 2 : 4;
      const key2 = `${detail}:${Math.max(count, 1)}`;
      if (!beads || geoKey !== key2) {
        if (beads) { scene.remove(beads); beads.geometry.dispose(); }
        beads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, detail), beadMat, Math.max(count, 1));
        beads.frustumCulled = false;
        beads.renderOrder = 2;
        beads.setColorAt(0, col.set(0xffffff));
        scene.add(beads);
        geoKey = key2;
      }
      const oil = p.type === 'oil';
      beadMat.roughness = oil ? 0.07 : 0.36;
      beadMat.clearcoat = oil ? 1 : 0.45;
      beadMat.clearcoatRoughness = oil ? 0.05 : 0.3;
      beadMat.transparent = true;
      beadMat.depthWrite = false;
      beadMat.opacity = p.clear ? 0.35 : oil ? 0.78 : 0.66;
      beadMat.needsUpdate = true;
      base2.set(p.color);
      rad = p.sizeMm / 2;
      if (P.length < count * 3) { P = new Float32Array(count * 3); K = new Float32Array(count); keys = new Float32Array(count); order = new Uint32Array(count); }
      N = 0;
      for (let i = 0; i < depth.length; i++) {
        if (keep && !keep[i]) continue;
        P[N * 3] = pos[i * 3]; P[N * 3 + 1] = pos[i * 3 + 1]; P[N * 3 + 2] = pos[i * 3 + 2];
        // 안쪽에 있는 비드일수록 조금 어둡게 해서 깊이감을 준다.
        K[N] = 0.7 + 0.3 * Math.exp(-depth[i] / (p.sizeMm * 1.4));
        N++;
      }
      dirty = true;
      write();
    };
    api.current = { update };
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
  }, [type, sizeMm, fill, color, clear]);

  return <div ref={host} className={className} />;
};

export default Bead3D;
