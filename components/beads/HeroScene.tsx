import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { lathe, samples } from './Bead3D';
import { SHAPES, dims, profile, rIn, type ContainerCfg, type Shape } from './container';

// 첫 화면에 쓰는 정지 이미지를 뽑기 위한 장면. 파스텔 배경 위에 유리 용기와 비드를 제품 사진처럼 배치한다. 단위는 mm.
// /beads?scene=1 로 열어 캡처한다.

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// 촘촘한 격자(면심입방)에 약간의 흐트러짐을 주어 조건에 맞는 자리에만 비드를 놓는다.
function pack(d: number, box: [number, number, number, number, number, number], inside: (x: number, y: number, z: number) => boolean, seed: number, keep = 1) {
  const step = d / Math.SQRT2, r = rng(seed), out: number[] = [];
  const [x0, x1, y0, y1, z0, z1] = box;
  let j = 0;
  for (let y = y0; y <= y1; y += step, j++) {
    let i = 0;
    for (let x = x0; x <= x1; x += step, i++) {
      let k = 0;
      for (let z = z0; z <= z1; z += step, k++) {
        if ((i + j + k) & 1) continue;
        const px = x + (r() - 0.5) * d * 0.16, py = y + (r() - 0.5) * d * 0.1, pz = z + (r() - 0.5) * d * 0.16;
        if (r() > keep || !inside(px, py, pz)) continue;
        out.push(px, py, pz);
      }
    }
  }
  return out;
}

const HeroScene: React.FC = () => {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

    const BG = 0xecb7c2;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);

    // 스튜디오 조명판이 유리에 비치도록 한 환경
    const pmrem = new THREE.PMREMGenerator(renderer);
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.BoxGeometry(120, 70, 120), new THREE.MeshBasicMaterial({ color: 0x8d8589, side: THREE.BackSide })));
    const panel = (w: number, h: number, x: number, y: number, z: number, k: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
    };
    panel(8, 50, -38, 6, 26, 6);
    panel(6, 50, 40, 6, 18, 4.5);
    panel(60, 40, 0, 34, 0, 3);
    panel(4, 46, -12, 6, -50, 3);
    scene.environment = pmrem.fromScene(es, 0.02).texture;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe9b3bf, 0.42));
    const key = new THREE.DirectionalLight(0xfff6ee, 2.4);
    key.position.set(-90, 190, 110);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.12;
    const sc = key.shadow.camera;
    sc.left = -170; sc.right = 170; sc.top = 170; sc.bottom = -170; sc.near = 10; sc.far = 600;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.3);
    fill.position.set(120, 80, 60);
    scene.add(fill);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ color: BG, roughness: 0.9, metalness: 0, envMapIntensity: 0.25 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const glass = (edgeA: number, strength: number) => {
      const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0, ior: 1.5, envMapIntensity: strength, transparent: true, side: THREE.DoubleSide, depthWrite: false });
      m.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
          '#include <opaque_fragment>\n float gv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);\n gl_FragColor.a = mix(0.03, ' + edgeA.toFixed(2) + ', pow(1.0 - gv, 2.2));');
      };
      m.customProgramCacheKey = () => 'hero-glass' + edgeA;
      return m;
    };

    // 유리 용기 하나를 놓고, 안쪽 반지름을 돌려준다.
    const addJar = (shape: Shape, w: number, h: number, x: number, z: number, cap: boolean) => {
      const c: ContainerCfg = { shape, w, h, level: 90, glass: 'clear', cap };
      const def = SHAPES[shape];
      const { wall, baseT } = dims(c);
      const g = new THREE.Group();
      g.position.set(x, 0.12, z);
      const yo = samples(c, 0, h);
      const outer = new THREE.Mesh(lathe(yo, yo.map((y) => profile(shape, y / h) * w / 2), def.n, true), glass(0.46, 0.7));
      outer.renderOrder = 6;
      const yi = samples(c, baseT, h);
      const inner = new THREE.Mesh(lathe(yi, yi.map((y) => rIn(c, y, wall)), def.n, true), glass(0.2, 0.45));
      inner.renderOrder = 5;
      const rt = profile(shape, 1) * w / 2;
      const rim = new THREE.Mesh(lathe([h, h], [Math.max(0.3, rt - wall), rt], def.n), glass(0.7, 0.9));
      rim.renderOrder = 7;
      // 유리도 바닥에 옅은 그림자를 드리우도록, 보이지 않는 그림자 전용 껍데기를 둔다.
      const caster = new THREE.Mesh(outer.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }));
      caster.castShadow = false;
      const ring = new THREE.Mesh(new THREE.RingGeometry(w * 0.2, w * 0.56, 64), new THREE.MeshBasicMaterial({ color: 0x7a4a55, transparent: true, opacity: 0.16, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(w * 0.05, 0.02, -w * 0.04); ring.renderOrder = -1;
      g.add(ring);
      g.add(outer, inner, rim, caster);
      if (cap) for (const part of def.caps) {
        const r = part.rf * w / 2, ya = part.yf * h, yb = ya + part.hf * h, bev = Math.min(r * 0.12, (yb - ya) * 0.2);
        const m = new THREE.Mesh(lathe([ya, yb - bev, yb], [r, r, r - bev], part.n ?? def.n, true, true),
          new THREE.MeshStandardMaterial({ color: part.color, metalness: part.metal, roughness: part.rough, envMapIntensity: 1.1 }));
        m.castShadow = true;
        g.add(m);
      }
      scene.add(g);
      return { c, wall, baseT };
    };

    const beadMesh = (pts: number[], d: number, color: number, look: 'pearl' | 'oil') => {
      const mat = look === 'oil'
        ? new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.3, emissive: color, emissiveIntensity: 0.28 })
        : new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.75, clearcoatRoughness: 0.2, envMapIntensity: 0.9, emissive: color, emissiveIntensity: 0.12, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.5 });
      const n = pts.length / 3;
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(d / 2, 28, 20), mat, n);
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { m4.makeTranslation(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]); mesh.setMatrixAt(i, m4); }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
    };

    // 용기 안을 비드로 채우고 위로 소복하게 쌓는다.
    const fillJar = (jar: ReturnType<typeof addJar>, x: number, z: number, d: number, heap: number, seed: number) => {
      const { c, wall, baseT } = jar;
      const r = d / 2, top = c.h - r * 0.4, R = c.w / 2;
      const rTop = rIn(c, c.h, wall) - r;
      return pack(d, [x - R, x + R, baseT + r, c.h + heap, z - R, z + R], (px, py, pz) => {
        const rho = Math.hypot(px - x, pz - z);
        if (py <= top) return rho <= rIn(c, py, wall) - r;
        const t = (py - top) / Math.max(0.01, heap);
        return t <= 1 && rho <= rTop * Math.sqrt(Math.max(0, 1 - t * t)) * 0.96;
      }, seed);
    };

    // 바닥에 흩어진 비드
    const scatter = (cx: number, cz: number, spread: number, n: number, d: number, seed: number, avoid: [number, number, number][]) => {
      const r = rng(seed), out: number[] = [], placed: [number, number][] = [];
      let guard = 0;
      while (placed.length < n && guard++ < n * 60) {
        const a = r() * Math.PI * 2, rad = spread * Math.pow(r(), 0.7);
        const px = cx + Math.cos(a) * rad, pz = cz + Math.sin(a) * rad * 0.8;
        if (avoid.some(([ax, az, ar]) => Math.hypot(px - ax, pz - az) < ar + d * 0.6)) continue;
        if (placed.some(([qx, qz]) => Math.hypot(px - qx, pz - qz) < d * 1.02)) continue;
        placed.push([px, pz]);
        out.push(px, d / 2, pz);
      }
      return out;
    };

    const PINK = 0xe2607f, GOLD = 0xe8920f, LILAC = 0x8f6fe0;
    // 가운데: 넓은 유리 용기에 소복한 핑크 비드
    const jarA = addJar('jar', 62, 34, -34, 4, false);
    const ptsA = fillJar(jarA, -34, 4, 4.2, 9, 11);
    // 오른쪽 뒤: 세럼 병에 떠 있는 골드 오일비드
    const jarB = addJar('serum', 34, 86, 44, -26, true);
    const ptsB = pack(3, [44 - 17, 44 + 17, jarB.baseT + 1.5, 86 * 0.6, -26 - 17, -26 + 17], (px, py, pz) => Math.hypot(px - 44, pz + 26) <= rIn(jarB.c, py, jarB.wall) - 1.6, 23, 0.2);
    // 오른쪽 앞: 낮은 유리 접시에 골드 비드
    const jarC = addJar('jar', 44, 17, 40, 44, false);
    const ptsC = fillJar(jarC, 40, 44, 3.6, 5, 37);
    // 왼쪽 뒤: 작은 바이알에 라일락 비드
    const jarD = addJar('vial', 26, 52, -86, -34, true);
    const ptsD = pack(2.6, [-86 - 13, -86 + 13, jarD.baseT + 1.3, 52 * 0.7, -34 - 13, -34 + 13], (px, py, pz) => Math.hypot(px + 86, pz + 34) <= rIn(jarD.c, py, jarD.wall) - 1.3, 51);

    const avoid: [number, number, number][] = [[-34, 4, 33], [44, -26, 19], [40, 44, 24], [-86, -34, 15]];
    beadMesh([...ptsA, ...scatter(-52, 52, 46, 34, 4.2, 5, avoid)], 4.2, PINK, 'pearl');
    beadMesh([...ptsC, ...scatter(86, 30, 36, 22, 3.6, 9, avoid)], 3.6, GOLD, 'oil');
    beadMesh(ptsB, 3, GOLD, 'oil');
    beadMesh([...ptsD, ...scatter(-104, 6, 26, 12, 2.6, 13, avoid)], 2.6, LILAC, 'pearl');

    // 세럼 병 안의 맑은 제형
    {
      const { c, wall, baseT } = jarB;
      const ys = samples(c, baseT + 0.05, c.h * 0.62);
      const liq = new THREE.Mesh(lathe(ys, ys.map((y) => rIn(c, y, wall) - 0.05), 2, false, true),
        new THREE.MeshPhysicalMaterial({ color: 0xfbe9c8, transparent: true, opacity: 0.22, roughness: 0.03, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide }));
      liq.position.set(44, 0, -26);
      liq.renderOrder = 1;
      scene.add(liq);
    }

    const camera = new THREE.PerspectiveCamera(30, el.clientWidth / el.clientHeight, 10, 2000);
    camera.position.set(-30, 168, 292);
    camera.lookAt(-12, 27, 2);
    renderer.render(scene, camera);
    renderer.render(scene, camera);
    el.dataset.ready = '1';
    return () => { renderer.dispose(); renderer.domElement.remove(); };
  }, []);

  return <div ref={host} style={{ width: '100vw', height: '100vh' }} />;
};

export default HeroScene;
