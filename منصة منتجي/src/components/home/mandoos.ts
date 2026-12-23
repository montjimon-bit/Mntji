import * as THREE from 'three';

// مشهد «من البيت إلى السوق»: مندوس ينفتح مع النزول وتطلع منه المنتجات، ثم تترتب فوقه مثل البسطة
export interface MandoosCopy {
  pottery: string;
  halwa: string;
  incense: string;
  kumma: string;
  dallah: string;
  frankincense: string;
  screen: string[];
  store: string;
  sales: string;
}
interface Options {
  track: HTMLElement;
  stage: HTMLElement;
  tag: HTMLElement;
  copy: MandoosCopy;
  rtl: boolean;
  still: boolean;
  top: number;
  onStep: (step: number) => void;
}

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a: number, b: number, t: number) => a + (b - a) * t,
  seg = (p: number, a: number, b: number) => {
    const t = cl((p - a) / (b - a));
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
type Ctx = CanvasRenderingContext2D;
type Stud = [x: number, y: number, z: number, axis: string, size: number];
type Put = (list: Stud[], x: number, y: number, size: number) => void;
interface Item {
  name: string;
  o: THREE.Group;
  g: THREE.Group;
  s: number;
  home: number[];
  seat: number[];
  ry: number;
  spin: number;
  pop: number;
}
type Outline = (angle: number) => number[];

let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  rr = (a: number, b: number) => a + (b - a) * rnd();

/** يرسم المشهد داخل stage ويرجّع دالة الإزالة. يرمي خطأ إذا الجهاز ما يدعم WebGL. */
export function mountMandoos({ track, stage, tag, copy, rtl, still, top, onStep }: Options): () => void {
  seed = 5;
  let gone = false;
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.domElement.className = 'mandoos-canvas';
  stage.prepend(gl.domElement);
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  // إضاءة استوديو تنعكس على النحاس
  {
    const s = new THREE.Scene(),
      box = (w: number, h: number, x: number, y: number, z: number, c: string, i: number) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        s.add(m);
      };
    s.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(20, 24, 16),
        new THREE.MeshBasicMaterial({ color: '#0a2029', side: THREE.BackSide }),
      ),
    );
    box(7, 3, -6, 7, 6, '#fff0d8', 9);
    box(2, 9, 9, 3, 2, '#9fd2e4', 6);
    box(9, 2, 0, 9, -6, '#ffe2b4', 5);
    box(1.2, 8, -10, 2, -1, '#ffd9a0', 7);
    box(13, 5, 1, 3.5, 13, '#f3dcb4', 1.5);
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(s, 0.03).texture;
    pm.dispose();
  }
  const key = new THREE.SpotLight('#ffe6c4', 300, 30, 0.46, 0.8);
  key.position.set(-3.4, 11, 5.6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 9;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#8cc9df', 1.7);
  rim.position.set(6, 4, -6);
  scene.add(rim);
  const glow = new THREE.PointLight('#ffb35c', 0, 7, 1.6);
  glow.position.set(0, 1.3, 0);

  // الخامات
  const tex = (w: number, h: number, f: (g: Ctx, w: number, h: number) => void, srgb = true) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d')!, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const grain = (bg: string, dark: string, light: string) => (g: Ctx, w: number, h: number) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const ph = rr(0, 9);
    for (let i = 0; i < 26; i++) {
      const y = rnd() * h,
        H = rr(20, 120),
        q = g.createLinearGradient(0, y, 0, y + H);
      q.addColorStop(0, 'transparent');
      q.addColorStop(0.5, i % 2 ? dark : light);
      q.addColorStop(1, 'transparent');
      g.globalAlpha = rr(0.1, 0.32);
      g.fillStyle = q;
      g.fillRect(0, y, w, H);
    }
    for (let i = 0; i < 1500; i++) {
      const y = rnd() * h,
        k = rnd();
      g.strokeStyle = k < 0.66 ? dark : light;
      g.globalAlpha = rr(0.02, 0.17);
      g.lineWidth = rr(0.4, 1.5);
      g.beginPath();
      for (let x = 0; x <= w; x += 16)
        g.lineTo(x, y + Math.sin((x / w) * 6.283 + ph + y * 0.012) * 7 + Math.sin((x / w) * 12.566 + y * 0.05) * 2.2);
      g.stroke();
    }
    for (let i = 0; i < 1700; i++) {
      g.globalAlpha = rr(0.1, 0.45);
      g.fillStyle = dark;
      g.fillRect(rnd() * w, rnd() * h, rr(5, 26), rr(0.5, 1.4));
    }
    g.globalAlpha = 1;
  };
  seed = 5;
  const wT = tex(1024, 1024, grain('#6b361d', '#210b05', '#a3633a'));
  seed = 5;
  const wB = tex(1024, 1024, grain('#999', '#111', '#eee'), false);
  for (const t of [wT, wB]) t.repeat.set(0.42, 0.42);
  const wood = new THREE.MeshPhysicalMaterial({
    map: wT,
    bumpMap: wB,
    bumpScale: 0.45,
    roughness: 0.5,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.75,
  });
  const wood2 = wood.clone();
  wood2.color.set('#b98a78');
  const scuff = tex(
    256,
    256,
    (g: Ctx, w: number, h: number) => {
      g.fillStyle = '#8a8a8a';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        g.globalAlpha = rr(0.05, 0.35);
        g.fillStyle = rnd() < 0.5 ? '#444' : '#ddd';
        g.beginPath();
        g.arc(rnd() * w, rnd() * h, rr(0.5, 5), 0, 7);
        g.fill();
      }
    },
    false,
  );
  const brass = new THREE.MeshStandardMaterial({
    color: '#c8924a',
    metalness: 1,
    roughness: 0.5,
    roughnessMap: scuff,
    envMapIntensity: 1.35,
  });
  const leaf = brass.clone();
  leaf.metalness = 0.5;
  leaf.color.set('#b98240');
  const silver = new THREE.MeshStandardMaterial({
    color: '#d9ab66',
    metalness: 1,
    roughness: 0.36,
    roughnessMap: scuff,
    envMapIntensity: 1.4,
  });
  const velvet = new THREE.MeshStandardMaterial({ color: '#0a2c40', roughness: 0.95 });
  const clayB = tex(
    512,
    512,
    (g: Ctx, w: number, h: number) => {
      g.fillStyle = '#888';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        g.globalAlpha = rr(0.05, 0.3);
        g.fillStyle = rnd() < 0.5 ? '#333' : '#ddd';
        g.fillRect(0, y, w, rr(1, 3));
      }
      for (let i = 0; i < 2400; i++) {
        g.globalAlpha = rr(0.1, 0.4);
        g.fillStyle = rnd() < 0.6 ? '#222' : '#fff';
        g.fillRect(rnd() * w, rnd() * h, rr(1, 3), rr(1, 2));
      }
    },
    false,
  );

  const M = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, p?: THREE.Object3D) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    if (p) p.add(o);
    return o;
  };
  const rbox = (w: number, h: number, d: number, r = 0.03) => {
    const b = Math.min(r, d * 0.4),
      x = w / 2 - b,
      y = h / 2 - b,
      s = new THREE.Shape();
    s.moveTo(-x, -y);
    s.lineTo(x, -y);
    s.lineTo(x, y);
    s.lineTo(-x, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3 });
    g.translate(0, 0, -d / 2 + b);
    return g;
  };
  const lathe = (pts: number[][], n = 64, curve = true) =>
    new THREE.LatheGeometry(
      curve
        ? new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(70)
        : pts.map(([x, y]) => new THREE.Vector2(x, y)),
      n,
    );

  // المندوس
  const root = new THREE.Group(),
    chest = new THREE.Group();
  scene.add(root);
  root.add(chest);
  chest.add(glow);
  const CW = 3.3,
    CH = 1.5,
    CD = 1.62,
    t = 0.09,
    B = 0.14; // العرض، الارتفاع، العمق، سمك اللوح، القاعدة
  M(rbox(CW, CH, t), wood, 0, B + CH / 2, CD / 2 - t / 2, chest);
  M(rbox(CW, CH, t), wood, 0, B + CH / 2, -CD / 2 + t / 2, chest);
  for (const s of [-1, 1]) {
    const m = M(rbox(CD - t * 1.6, CH - 0.01, t), wood, s * (CW / 2 - t / 2), B + CH / 2, 0, chest);
    m.rotation.y = Math.PI / 2;
  }
  M(rbox(CW - 0.1, 0.08, CD - 0.1), wood, 0, B + 0.5, 0, chest);
  M(new THREE.BoxGeometry(CW - 2 * t, 0.02, CD - 2 * t), velvet, 0, B + 0.56, 0, chest);
  for (const s of [-1, 1]) {
    M(
      new THREE.BoxGeometry(CW - 2 * t, CH - 0.62, 0.02),
      velvet,
      0,
      B + 0.6 + (CH - 0.62) / 2,
      s * (CD / 2 - t - 0.011),
      chest,
    );
    M(
      new THREE.BoxGeometry(0.02, CH - 0.62, CD - 2 * t),
      velvet,
      s * (CW / 2 - t - 0.011),
      B + 0.6 + (CH - 0.62) / 2,
      0,
      chest,
    );
  }
  M(rbox(CW + 0.12, 0.13, CD + 0.12, 0.035), wood2, 0, B + 0.03, 0, chest);
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      M(
        lathe(
          [
            [0, 0],
            [0.075, 0],
            [0.1, 0.05],
            [0.07, 0.1],
            [0.1, 0.15],
            [0, 0.15],
          ],
          24,
          false,
        ),
        wood2,
        x * (CW / 2 - 0.13),
        -0.03,
        z * (CD / 2 - 0.13),
        chest,
      );
  const lid = new THREE.Group();
  lid.position.set(0, B + CH + 0.005, -CD / 2);
  chest.add(lid);
  {
    const l = M(rbox(CW + 0.1, CD + 0.1, 0.13, 0.035), wood, 0, 0.075, CD / 2, lid);
    l.rotation.x = -Math.PI / 2;
    const v = M(new THREE.BoxGeometry(CW - 0.24, 0.012, CD - 0.24), velvet, 0, 0.004, CD / 2, lid);
    v.castShadow = false;
    M(rbox(CW - 0.02, 0.02, CD - 0.02, 0.008), brass, 0, 0.004, CD / 2, lid).scale.set(0.999, 0.4, 0.999);
  }

  // مسامير النحاس: مجسم واحد مكرر للبدن وواحد للغطاء
  const studs: Stud[] = [],
    lst: Stud[] = [],
    put = (a: Stud[], x: number, y: number, z: number, ax: string, s: number) => a.push([x, y, z, ax, s]);
  const FZ = CD / 2 + 0.002;
  const row = (a: Stud[], x0: number, y0: number, x1: number, y1: number, n: number, f: Put, s: number) => {
    for (let i = 0; i <= n; i++) f(a, mix(x0, x1, i / n), mix(y0, y1, i / n), s);
  };
  const front = (a: Stud[], x: number, y: number, s: number) => put(a, x, y, FZ, 'z', s),
    side = (q: number) => (a: Stud[], x: number, y: number, s: number) =>
      put(a, q * (CW / 2 + 0.002), y, x, 'x' + q, s),
    topp = (a: Stud[], x: number, y: number, s: number) => put(a, x, 0.142, y, 'y', s);
  const frame = (a: Stud[], f: Put, x0: number, y0: number, x1: number, y1: number, g: number, s: number) => {
    const nx = Math.round((x1 - x0) / g),
      ny = Math.round((y1 - y0) / g);
    row(a, x0, y0, x1, y0, nx, f, s);
    row(a, x0, y1, x1, y1, nx, f, s);
    for (let i = 1; i < ny; i++) {
      f(a, x0, mix(y0, y1, i / ny), s);
      f(a, x1, mix(y0, y1, i / ny), s);
    }
  };
  const ringS = (a: Stud[], f: Put, x: number, y: number, r: number, n: number, s: number, o = 0) => {
    for (let i = 0; i < n; i++) {
      const q = ((i + o) / n) * 6.2832;
      f(a, x + Math.cos(q) * r, y + Math.sin(q) * r, s);
    }
  };
  const flower = (a: Stud[], f: Put, x: number, y: number, k: number) => {
    ringS(a, f, x, y, 0.215 * k, 20, 0.8);
    ringS(a, f, x, y, 0.29 * k, 26, 1.05);
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * 6.2832,
        c = Math.cos(q),
        s = Math.sin(q);
      for (const [d, o] of [
        [0.36, -0.045],
        [0.36, 0.045],
        [0.42, 0],
      ])
        f(a, x + (c * d - s * o) * k, y + (s * d + c * o) * k, 0.85);
    }
  };
  const FY0 = B + 0.55,
    FY1 = B + CH - 0.07,
    FM = (FY0 + FY1) / 2;
  frame(studs, front, -CW / 2 + 0.08, FY0, CW / 2 - 0.08, FY1, 0.082, 1.15);
  frame(studs, front, -CW / 2 + 0.17, FY0 + 0.085, CW / 2 - 0.17, FY1 - 0.085, 0.066, 0.7);
  for (const x of [-1.02, 0, 1.02]) flower(studs, front, x, FM, x ? 0.8 : 0.86);
  for (const x of [-0.51, 0.51]) {
    for (let i = -4; i <= 4; i++) front(studs, x, FM + i * 0.068, i % 2 ? 0.8 : 1.2);
    for (const s of [-1, 1])
      for (let i = 1; i < 4; i++) {
        front(studs, x + s * 0.035 * i, FM + (4 - i) * 0.068 - 0.03, 0.65);
        front(studs, x + s * 0.035 * i, FM - (4 - i) * 0.068 + 0.03, 0.65);
      }
  }
  for (const q of [-1, 1]) {
    frame(studs, side(q), -CD / 2 + 0.09, FY0 - 0.42, CD / 2 - 0.09, FY1, 0.084, 1.1);
    flower(studs, side(q), 0, FM + 0.02, 0.8);
  }
  frame(lst, topp, -CW / 2 + 0.05, 0.06, CW / 2 - 0.05, CD - 0.04, 0.084, 1.15);
  frame(lst, topp, -CW / 2 + 0.16, 0.17, CW / 2 - 0.16, CD - 0.15, 0.07, 0.7);
  for (const x of [-1.05, 0, 1.05]) flower(lst, topp, x, CD / 2, 1);
  row(
    lst,
    -CW / 2 + 0.03,
    0.075,
    CW / 2 - 0.03,
    0.075,
    38,
    (a: Stud[], x: number, y: number, s: number) => put(a, x, y, CD + 0.053, 'z', s),
    1,
  );
  const stud = lathe(
      [
        [0.034, 0],
        [0.032, 0.009],
        [0.022, 0.021],
        [0, 0.027],
      ],
      12,
      false,
    ),
    dm = new THREE.Object3D();
  for (const [a, p] of [
    [studs, chest],
    [lst, lid],
  ] as [Stud[], THREE.Group][]) {
    const m = new THREE.InstancedMesh(stud, brass, a.length);
    a.forEach(([x, y, z, ax, s], i) => {
      dm.position.set(x, y, z);
      dm.rotation.set(
        ax === 'z' ? Math.PI / 2 : 0,
        rnd() * 3,
        ax === 'x1' ? -Math.PI / 2 : ax === 'x-1' ? Math.PI / 2 : 0,
        'ZXY',
      );
      if (ax === 'z') dm.rotation.set(Math.PI / 2, 0, 0);
      if (ax[0] === 'x') dm.rotation.set(0, 0, ax === 'x1' ? -Math.PI / 2 : Math.PI / 2);
      dm.scale.setScalar(s * rr(0.94, 1.05));
      dm.updateMatrix();
      m.setMatrixAt(i, dm.matrix);
    });
    m.castShadow = false;
    m.receiveShadow = true;
    p.add(m);
  }

  // صفائح النحاس المخرّمة
  const plate = (f: Outline, holes: number[][] = []) => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 120; i++) {
      const q = (i / 120) * 6.2832,
        [x, y] = f(q);
      i ? s.lineTo(x, y) : s.moveTo(x, y);
    }
    for (const [x, y, r] of holes) {
      const h = new THREE.Path();
      h.absarc(x, y, r, 0, 6.2832, true);
      s.holes.push(h);
    }
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.008,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 2,
      curveSegments: 12,
    });
  };
  const petal = (R: number, n: number, k: number) => (q: number) => {
      const r = R * (1 + k * Math.cos(q * n));
      return [Math.cos(q) * r, Math.sin(q) * r];
    },
    hl = (R: number, n: number, r: number) =>
      Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.2832) * R, Math.sin((i / n) * 6.2832) * R, r]);
  const ros = plate(petal(0.125, 8, 0.13), hl(0.082, 8, 0.017)),
    boss = lathe(
      [
        [0.05, 0],
        [0.045, 0.02],
        [0.02, 0.04],
        [0, 0.045],
      ],
      24,
      false,
    );
  const pin = (x: number, y: number, z: number, p: THREE.Object3D, ry = 0) => {
    const g = new THREE.Group();
    M(ros, leaf, 0, 0, 0, g);
    const b = M(boss, brass, 0, 0, 0.012, g);
    b.rotation.x = Math.PI / 2;
    g.position.set(x, y, z);
    g.rotation.y = ry;
    p.add(g);
    return g;
  };
  pin(-1.02, FM, FZ, chest);
  pin(1.02, FM, FZ, chest);
  for (const q of [-1, 1]) {
    pin(q * (CW / 2 + 0.002), FM + 0.02, 0, chest, (q * Math.PI) / 2).scale.setScalar(1.15);
    const h = M(new THREE.TorusGeometry(0.13, 0.017, 12, 40), brass, q * (CW / 2 + 0.05), FM - 0.1, 0, chest);
    h.rotation.y = Math.PI / 2;
    h.rotation.x = 0;
  }
  {
    const lk = plate(
      (q: number) => {
        const r = 0.17 * (1 + 0.1 * Math.cos(q * 10));
        return [Math.cos(q) * r, Math.sin(q) * r * 1.18];
      },
      [...hl(0.118, 10, 0.014), [0, -0.03, 0.016]],
    );
    M(lk, leaf, 0, FM + 0.02, FZ, chest);
    const hs = new THREE.Group();
    M(
      plate((q: number) => [Math.cos(q) * 0.05 * (1 + 0.12 * Math.cos(q * 6)), Math.sin(q) * 0.3]),
      leaf,
      0,
      -0.23,
      0,
      hs,
    );
    const k = M(boss, silver, 0, -0.4, 0.012, hs);
    k.rotation.x = Math.PI / 2;
    hs.position.set(0, 0.05, CD + 0.06);
    lid.add(hs);
  }
  for (const x of [-1, 1]) {
    const g = new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.lineTo(0.34, 0);
        s.quadraticCurveTo(0.3, 0.07, 0.22, 0.08);
        s.quadraticCurveTo(0.2, 0.2, 0.08, 0.22);
        s.quadraticCurveTo(0.07, 0.3, 0, 0.34);
        return s;
      })(),
      { depth: 0.008, bevelSize: 0.004, bevelThickness: 0.005, bevelSegments: 2 },
    );
    const a = M(g, leaf, x * (CW / 2 - 0.005), FY1 + 0.06, FZ, chest);
    a.rotation.z = x > 0 ? Math.PI : -Math.PI / 2;
  }
  // الأدراج
  for (let i = -1; i < 2; i++) {
    const w = 1.02,
      x = i * 1.06;
    M(rbox(w, 0.36, 0.05, 0.018), wood2, x, B + 0.29, CD / 2 + 0.012, chest);
    const a: Stud[] = [];
    frame(
      a,
      (l: Stud[], u: number, v: number, s: number) => put(l, u, v, CD / 2 + 0.038, 'z', s),
      x - w / 2 + 0.06,
      B + 0.155,
      x + w / 2 - 0.06,
      B + 0.425,
      0.088,
      0.8,
    );
    const m = new THREE.InstancedMesh(stud, brass, a.length);
    a.forEach(([X, Y, Z, , s], j) => {
      dm.position.set(X, Y, Z);
      dm.rotation.set(Math.PI / 2, 0, 0);
      dm.scale.setScalar(s);
      dm.updateMatrix();
      m.setMatrixAt(j, dm.matrix);
    });
    chest.add(m);
    pin(x, B + 0.3, CD / 2 + 0.038, chest).scale.setScalar(0.62);
    M(new THREE.TorusGeometry(0.058, 0.0095, 10, 32), brass, x, B + 0.245, CD / 2 + 0.07, chest);
  }

  // المنتجات
  const items: Item[] = [],
    item = (name: string, g: THREE.Group, s: number, home: number[], seat: number[], ry = 0) => {
      const o = new THREE.Group();
      o.add(g);
      root.add(o);
      items.push({ name, o, g, s, home, seat, ry, spin: 0, pop: 0 });
      g.traverse((m) => (m.userData.i = items.length - 1));
    };
  {
    // جرة فخار
    const m = new THREE.MeshStandardMaterial({
      roughness: 0.86,
      bumpMap: clayB,
      bumpScale: 1.6,
      map: tex(1024, 512, (g: Ctx, w: number, h: number) => {
        g.fillStyle = '#b9693f';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) {
          g.globalAlpha = rr(0.03, 0.12);
          g.fillStyle = rnd() < 0.5 ? '#6e3218' : '#e3a37a';
          g.fillRect(0, rnd() * h, w, rr(1, 9));
        }
        g.globalAlpha = 0.92;
        g.strokeStyle = g.fillStyle = '#4a1d10';
        g.lineWidth = 5;
        for (const y of [196, 300]) g.fillRect(0, y, w, 6);
        g.beginPath();
        for (let i = 0; i <= 32; i++) g.lineTo(i * 32, i % 2 ? 212 : 290);
        g.stroke();
        for (let i = 0; i < 32; i++) {
          g.beginPath();
          g.arc(i * 32 + (i % 2 ? 0 : 0), i % 2 ? 272 : 232, 5, 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      }),
    });
    const g = new THREE.Group();
    M(
      lathe([
        [0, 0],
        [0.2, 0],
        [0.26, 0.04],
        [0.4, 0.3],
        [0.42, 0.5],
        [0.33, 0.74],
        [0.17, 0.88],
        [0.15, 0.96],
        [0.2, 1.03],
        [0.21, 1.05],
        [0.17, 1.05],
        [0.12, 0.96],
        [0.13, 0.86],
      ]),
      m,
      0,
      0,
      0,
      g,
    );
    m.side = THREE.DoubleSide;
    for (const q of [0, Math.PI]) {
      const h = M(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            [
              [0.15, 0.95, 0],
              [0.31, 0.98, 0],
              [0.39, 0.84, 0],
              [0.33, 0.71, 0],
            ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
          ),
          24,
          0.03,
          10,
        ),
        m,
        0,
        0,
        0,
        g,
      );
      h.rotation.y = q;
    }
    item(copy.pottery, g, 0.86, [-1.95, 2.75, 0.1], [-1.2, -0.2]);
  }
  {
    // حلوى في وعاء نحاس
    const g = new THREE.Group();
    M(
      lathe([
        [0, 0],
        [0.2, 0],
        [0.21, 0.03],
        [0.13, 0.07],
        [0.16, 0.1],
        [0.38, 0.2],
        [0.5, 0.38],
        [0.53, 0.4],
        [0.51, 0.42],
        [0.46, 0.38],
        [0.34, 0.22],
        [0, 0.16],
      ]),
      brass,
      0,
      0,
      0,
      g,
    );
    const hw = lathe(
        [
          [0.468, 0.37],
          [0.4, 0.43],
          [0.24, 0.485],
          [0, 0.5],
        ],
        64,
      ),
      P = hw.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        z = P.getZ(i);
      P.setY(i, P.getY(i) + Math.sin(x * 21 + z * 9) * 0.008 + Math.sin(z * 26 - x * 6) * 0.007);
    }
    hw.computeVertexNormals();
    M(
      hw,
      new THREE.MeshPhysicalMaterial({
        color: '#5a2008',
        roughness: 0.42,
        clearcoat: 0.45,
        clearcoatRoughness: 0.3,
        side: THREE.DoubleSide,
        emissive: '#3a0e02',
        emissiveIntensity: 0.35,
      }),
      0,
      0,
      0,
      g,
    );
    const al = new THREE.SphereGeometry(0.05, 16, 10);
    al.scale(1, 0.36, 0.58);
    const am = new THREE.MeshStandardMaterial({ color: '#f0d9b0', roughness: 0.6 });
    for (let i = 0; i < 17; i++) {
      const r = i < 6 ? 0.12 : 0.29,
        q = i < 6 ? (i / 6) * 6.28 : (i / 11) * 6.28,
        o = M(al, am, Math.cos(q) * r, 0.5 - r * r * 0.62, Math.sin(q) * r, g);
      o.rotation.set(rr(-0.2, 0.2), -q + (i < 6 ? 0 : 1.57), rr(-0.2, 0.2));
    }
    item(copy.halwa, g, 0.82, [-1.15, 3.6, -0.3], [-0.72, 0.42]);
  }
  {
    // مبخرة
    const m = new THREE.MeshStandardMaterial({
        color: '#d8c3a2',
        roughness: 0.8,
        bumpMap: clayB,
        bumpScale: 1,
        flatShading: true,
      }),
      d = new THREE.MeshStandardMaterial({ color: '#8f2f1c', roughness: 0.75 });
    const g = new THREE.Group(),
      q = M(
        lathe(
          [
            [0, 0],
            [0.34, 0],
            [0.34, 0.05],
            [0.27, 0.1],
            [0.15, 0.28],
            [0.15, 0.34],
            [0.33, 0.46],
            [0.36, 0.5],
            [0.36, 0.68],
            [0.3, 0.68],
            [0.29, 0.52],
            [0, 0.5],
          ],
          4,
          false,
        ),
        m,
        0,
        0,
        0,
        g,
      );
    q.rotation.y = Math.PI / 4;
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Group();
      s.rotation.y = (k * Math.PI) / 2;
      for (const x of [-0.18, 0, 0.18]) {
        const c = M(rbox(0.1, 0.13, 0.05, 0.012), m, x, 0.73, 0.232, s);
        const e = M(new THREE.CircleGeometry(0.036, 4), d, x * 0.92, 0.59, 0.2562, s);
        e.castShadow = false;
      }
      M(new THREE.BoxGeometry(0.5, 0.018, 0.006), d, 0, 0.525, 0.2545, s);
      g.add(s);
    }
    const em = new THREE.MeshStandardMaterial({
      color: '#1b0f0b',
      emissive: '#ff5a1a',
      emissiveIntensity: 2.2,
      roughness: 1,
    });
    for (let i = 0; i < 9; i++)
      M(new THREE.IcosahedronGeometry(rr(0.04, 0.065), 0), em, rr(-0.14, 0.14), 0.56, rr(-0.14, 0.14), g);
    const st = tex(128, 128, (c: Ctx, w: number) => {
      const r = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,245,230,.55)');
      r.addColorStop(1, 'rgba(255,245,230,0)');
      c.fillStyle = r;
      c.fillRect(0, 0, w, w);
    });
    g.userData.smoke = Array.from({ length: 9 }, (_, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false }));
      s.userData.o = i / 9;
      g.add(s);
      return s;
    });
    item(copy.incense, g, 0.86, [1.2, 3.55, -0.3], [0.62, 0.36], 0.3);
  }
  {
    // كمّة
    const pat = (bump: number) => (c: Ctx, w: number, h: number) => {
      c.fillStyle = bump ? '#777' : '#f3ede0';
      c.fillRect(0, 0, w, h);
      const col = bump ? ['#fff', '#eee', '#ddd'] : ['#1d6072', '#a8472b', '#b98a3c'];
      for (let y = 6; y < h; y += 9)
        for (let x = (y % 2) * 5; x < w; x += 10) {
          c.fillStyle = bump ? '#333' : 'rgba(120,100,70,.28)';
          c.beginPath();
          c.arc(x, y, 1.6, 0, 7);
          c.fill();
        }
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 16; i++) {
          const x = (i + (r % 2) / 2) * 64 + 32,
            y = h - 70 - r * 92;
          for (let k = 0; k < 3; k++) {
            c.strokeStyle = col[(k + r) % 3];
            c.lineWidth = k ? 5 : 7;
            const s = 30 - k * 10;
            c.beginPath();
            c.moveTo(x, y - s);
            c.lineTo(x + s * 0.9, y);
            c.lineTo(x, y + s);
            c.lineTo(x - s * 0.9, y);
            c.closePath();
            c.stroke();
          }
        }
      for (const y of [h - 14, h - 26, h - 116, h - 208]) {
        c.strokeStyle = col[0];
        c.lineWidth = 4;
        c.setLineDash([10, 5]);
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      c.setLineDash([]);
    };
    const map = tex(1024, 512, pat(0)),
      bm = tex(1024, 512, pat(1), false);
    for (const x of [map, bm]) x.repeat.set(1, 1);
    const g = new THREE.Group();
    M(
      lathe(
        [
          [0.4, 0],
          [0.42, 0.02],
          [0.425, 0.2],
          [0.42, 0.4],
          [0.4, 0.47],
          [0.3, 0.51],
          [0.15, 0.525],
          [0, 0.53],
        ].map((p) => p),
        72,
      ),
      new THREE.MeshStandardMaterial({ map, bumpMap: bm, bumpScale: 2.2, roughness: 0.92, side: THREE.DoubleSide }),
      0,
      0,
      0,
      g,
    );
    item(copy.kumma, g, 0.8, [1.98, 2.7, 0.1], [1.22, 0.3], 0.6);
  }
  {
    // دلّة
    const g = new THREE.Group();
    M(
      lathe([
        [0, 0],
        [0.27, 0],
        [0.3, 0.03],
        [0.29, 0.08],
        [0.33, 0.2],
        [0.3, 0.36],
        [0.17, 0.54],
        [0.145, 0.62],
        [0.19, 0.74],
        [0.215, 0.8],
        [0.2, 0.82],
      ]),
      silver,
      0,
      0,
      0,
      g,
    );
    M(
      lathe([
        [0.225, 0.81],
        [0.22, 0.84],
        [0.16, 0.93],
        [0.07, 1],
        [0.035, 1.03],
        [0.05, 1.07],
        [0.03, 1.11],
        [0.02, 1.16],
        [0, 1.2],
      ]),
      silver,
      0,
      0,
      0,
      g,
    );
    for (const [y, r] of [
      [0.085, 0.292],
      [0.6, 0.148],
      [0.8, 0.218],
    ]) {
      const o = M(new THREE.TorusGeometry(r, 0.013, 8, 60), brass, 0, y, 0, g);
      o.rotation.x = Math.PI / 2;
    }
    const s = new THREE.Shape();
    s.moveTo(0.12, 0.56);
    s.quadraticCurveTo(0.3, 0.6, 0.4, 0.78);
    s.quadraticCurveTo(0.46, 0.88, 0.6, 0.86);
    s.quadraticCurveTo(0.5, 0.76, 0.45, 0.66);
    s.quadraticCurveTo(0.36, 0.44, 0.2, 0.42);
    const b = new THREE.ExtrudeGeometry(s, {
      depth: 0.03,
      bevelSize: 0.022,
      bevelThickness: 0.03,
      bevelSegments: 5,
      curveSegments: 20,
    });
    b.translate(0, 0, -0.015);
    M(b, silver, 0, 0, 0, g);
    M(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            [-0.17, 0.76, 0],
            [-0.36, 0.8, 0],
            [-0.47, 0.66, 0],
            [-0.44, 0.42, 0],
            [-0.31, 0.26, 0],
          ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        ),
        40,
        0.027,
        12,
      ),
      silver,
      0,
      0,
      0,
      g,
    );
    item(copy.dallah, g, 0.92, [-1.5, 1.98, 1], [1.15, -0.38], -0.5);
  }
  {
    // لبان
    const g = new THREE.Group();
    M(
      lathe([
        [0, 0],
        [0.22, 0],
        [0.3, 0.05],
        [0.38, 0.2],
        [0.4, 0.24],
        [0.36, 0.24],
        [0.28, 0.1],
        [0, 0.08],
      ]),
      new THREE.MeshStandardMaterial({ color: '#5b2e19', roughness: 0.55, bumpMap: wB, bumpScale: 0.6 }),
      0,
      0,
      0,
      g,
    );
    const m = new THREE.MeshPhysicalMaterial({
      color: '#f2dca6',
      roughness: 0.38,
      clearcoat: 0.5,
      emissive: '#a8742a',
      emissiveIntensity: 0.22,
      flatShading: true,
    });
    for (let i = 0; i < 46; i++) {
      const r = Math.sqrt(rnd()) * 0.28,
        q = rnd() * 6.28,
        s = rr(0.045, 0.085),
        o = M(
          new THREE.IcosahedronGeometry(s, 0),
          m,
          Math.cos(q) * r,
          0.2 + (0.3 - r) * 0.42 * rnd() + 0.02,
          Math.sin(q) * r,
          g,
        );
      o.rotation.set(rnd() * 6, rnd() * 6, 0);
      o.scale.set(1, rr(0.7, 1.2), rr(0.7, 1));
    }
    item(copy.frankincense, g, 0.8, [1.5, 1.98, 1], [-0.05, 0.5]);
  }

  // الجوال: شاشة المتجر
  const scr = document.createElement('canvas');
  scr.width = 480;
  scr.height = 960;
  const sT = new THREE.CanvasTexture(scr);
  sT.colorSpace = THREE.SRGBColorSpace;
  sT.anisotropy = 8;
  let drawn = -1;
  const paint = (k: number) => {
    k = Math.round(k * 40) / 40;
    if (k === drawn) return;
    drawn = k;
    const g = scr.getContext('2d')!;
    g.direction = rtl ? 'rtl' : 'ltr';
    g.textAlign = 'start';
    g.fillStyle = '#f4efe6';
    g.fillRect(0, 0, 480, 960);
    const f = (s: number, w = 600) => (g.font = `${w} ${s}px "IBM Plex Sans Arabic",sans-serif`);
    g.fillStyle = '#0c2a36';
    f(46);
    g.fillText(copy.store, rtl ? 436 : 44, 112);
    g.fillStyle = '#c08a3e';
    g.beginPath();
    g.arc(rtl ? 64 : 416, 96, 20, 0, 7);
    g.fill();
    ['#b9693f', '#7a2a0e', '#d8c3a2', '#f3ede0'].forEach((c, i) => {
      const x = (i % 2 === 0) === rtl ? 248 : 44,
        y = 160 + (i >> 1) * 214;
      g.fillStyle = '#17495a';
      g.beginPath();
      g.roundRect(x, y, 188, 196, 16);
      g.fill();
      g.fillStyle = c;
      g.beginPath();
      if (i == 0) {
        g.ellipse(x + 94, y + 84, 38, 44, 0, 0, 7);
        g.rect(x + 80, y + 28, 28, 24);
      } else if (i == 1) g.ellipse(x + 94, y + 70, 54, 42, 0, 0, Math.PI);
      else if (i == 2) {
        g.rect(x + 58, y + 46, 72, 34);
        g.rect(x + 82, y + 80, 24, 22);
        g.rect(x + 66, y + 102, 56, 14);
      } else g.roundRect(x + 50, y + 50, 88, 62, [34, 34, 6, 6]);
      g.fill();
      g.fillStyle = '#f4efe6';
      f(24, 500);
      g.fillText(copy.screen[i], rtl ? x + 168 : x + 20, y + 168);
    });
    g.fillStyle = '#17495a';
    g.beginPath();
    g.roundRect(44, 600, 392, 306, 16);
    g.fill();
    g.fillStyle = '#f4efe6';
    f(28);
    g.fillText(copy.sales, rtl ? 410 : 70, 652);
    [70, 96, 84, 130, 158, 196].forEach((h, i) => {
      const H = h * cl(k * 2 - i * 0.18);
      g.fillStyle = i == 5 ? '#dfba83' : '#6fb0c2';
      g.beginPath();
      g.roundRect(72 + i * 58, 884 - H, 38, H + 0.01, 6);
      g.fill();
    });
    sT.needsUpdate = true;
  };
  const phone = new THREE.Group();
  {
    const b = rbox(0.98, 1.92, 0.1, 0.045);
    M(b, new THREE.MeshStandardMaterial({ color: '#20282c', metalness: 0.9, roughness: 0.3 }), 0, 0, 0, phone);
    const s = M(
      new THREE.PlaneGeometry(0.9, 1.8),
      new THREE.MeshBasicMaterial({ map: sT, toneMapped: false }),
      0,
      0,
      0.0515,
      phone,
    );
    s.castShadow = false;
    const gz = M(
      new THREE.PlaneGeometry(0.9, 1.8),
      new THREE.MeshPhysicalMaterial({
        color: '#000',
        transparent: true,
        opacity: 0.12,
        roughness: 0.08,
        envMapIntensity: 1.6,
      }),
      0,
      0,
      0.053,
      phone,
    );
    gz.castShadow = false;
  }
  root.add(phone);
  document.fonts?.load('600 40px "IBM Plex Sans Arabic"', copy.store).then(() => (drawn = -1));

  // الأرضية ظل فقط، والغبار يظهر مع الضوء
  const floor = M(new THREE.PlaneGeometry(24, 24), new THREE.ShadowMaterial({ opacity: 0.42 }), 0, -0.03, 0, scene);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const dN = 150,
    dP = new Float32Array(dN * 3),
    dS = Array.from({ length: dN }, () => [rr(-1.4, 1.4), rnd(), rr(-0.6, 0.6), rr(0.3, 1)]),
    dG = new THREE.BufferGeometry();
  dG.setAttribute('position', new THREE.BufferAttribute(dP, 3));
  const dust = new THREE.Points(
    dG,
    new THREE.PointsMaterial({
      color: '#ffcf8a',
      size: 0.022,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  dust.frustumCulled = false;
  root.add(dust);

  // الحركة حسب النزول
  let step = 0,
    slow = 0,
    last = 0,
    vw = 0,
    vh = 0,
    tall = false,
    dist = 0,
    p = 0,
    mx = 0,
    my = 0,
    sx = 0,
    sy = 0,
    px = -1,
    py = -1,
    hot = -1,
    first = true,
    vis = true;
  const size = () => {
    vw = stage.clientWidth;
    vh = stage.clientHeight;
    const a = vw / vh;
    tall = a < 1.25;
    stage.dataset.tall = String(tall);
    gl.setPixelRatio(slow > 40 ? 1 : Math.min(devicePixelRatio, vw < 700 ? 1.6 : 1.75));
    gl.setSize(vw, vh, false);
    cam.aspect = a;
    dist = tall ? Math.max(4.35 / (0.4986 * a), 14.5) : Math.max(9.4, (7.7 / (0.4986 * a)) * 1.02);
    cam.setViewOffset(vw, vh, tall ? 0 : vw * 0.19 * (rtl ? 1 : -1), tall ? -vh * 0.15 : 0, vw, vh);
    cam.updateProjectionMatrix();
  };
  const ray = new THREE.Raycaster(),
    v2 = new THREE.Vector2(),
    v3 = new THREE.Vector3(),
    TOP = B + CH + 0.147;
  const draw = (time: number) => {
    const op = seg(p, 0.1, 0.27),
      cz = seg(p, 0.72, 0.84),
      rise = (i: number) => seg(p, 0.22 + i * 0.018, 0.4 + i * 0.018),
      land = (i: number) => seg(p, 0.76 + i * 0.012, 0.92 + i * 0.012),
      ph = seg(p, 0.42, 0.56),
      phL = seg(p, 0.78, 0.94),
      fin = seg(p, 0.74, 0.95);
    const now = p < 0.1 ? 0 : p < 0.29 ? 1 : p < 0.46 ? 2 : p < 0.61 ? 3 : p < 0.77 ? 4 : 5;
    if (now !== step) onStep((step = now));
    lid.rotation.x = -(op - cz) * 1.92;
    glow.intensity = (op - cz) * 15;
    root.rotation.y = mix(mix(-0.52, -0.2, op), mix(0.12, -0.3, fin), seg(p, 0.3, 0.75)) + sx * 0.42;
    root.rotation.x = sy * 0.07;
    root.position.y = still ? 0 : Math.sin(time * 0.7) * 0.015;
    const rg = tall ? 0.7 : 1,
      orb = seg(p, 0.4, 0.6) * (1 - fin);
    items.forEach((q, i) => {
      const r = rise(i),
        l = land(i),
        [hx, hy, hz] = q.home,
        a = orb * (Math.sin(time * 0.22) * 0.22 + (p - 0.4) * 1.1),
        X = hx * rg,
        ca = Math.cos(a),
        sa = Math.sin(a),
        bob = still ? 0 : Math.sin(time * 0.9 + i * 1.7) * 0.055;
      const fx = X * ca + hz * sa,
        fz = hz * ca - X * sa * 0.55,
        fy = hy + bob;
      q.pop = mix(q.pop, i === hot ? 1 : 0, 0.14);
      q.spin *= 0.955;
      q.o.position.set(
        mix(mix(hx * 0.42, fx, r), q.seat[0], l),
        mix(mix(B + 0.6, fy, r), TOP, l) + Math.sin(l * Math.PI) * 0.35,
        mix(mix(0, fz, r), q.seat[1], l) + q.pop * 0.25 * (1 - l),
      );
      q.o.scale.setScalar(q.s * mix(mix(0.5, 0.94, r), 0.86, l) * (1 + q.pop * 0.12));
      q.o.visible = p > 0.1;
      q.g.rotation.y += q.spin;
      const ry = mix((1 - r) * 2.4 + time * 0.12 * (still ? 0 : 1), q.ry, l);
      q.o.rotation.set(
        (1 - l) * r * (0.2 + Math.sin(time * 0.6 + i) * 0.08) + sy * 0.15 * (1 - l),
        ry % 6.2832,
        (1 - l) * r * Math.sin(time * 0.5 + i * 2) * 0.1,
      );
      if (l > 0) q.o.rotation.y = mix(((ry + Math.PI) % 6.2832) - Math.PI, q.ry, l);
    });
    const sm = items[2].g.userData.smoke,
      sk = rise(2);
    sm.forEach((s: THREE.Sprite) => {
      const u = (s.userData.o + time * 0.13) % 1;
      s.position.set(Math.sin(u * 6 + time * 0.6) * 0.09 * u, 0.75 + u * 1.25, Math.cos(u * 5) * 0.05 * u);
      s.scale.setScalar(0.12 + u * 0.5);
      s.material.opacity = sk * Math.sin(u * Math.PI) * 0.3;
    });
    phone.visible = ph > 0;
    phone.position.set(
      0,
      mix(mix(B + 0.4, tall ? 3.05 : 2.95, ph), TOP + 0.68, phL) +
        (still ? 0 : Math.sin(time * 0.8) * 0.03 * (1 - phL)),
      mix(0.05, -0.5, phL),
    );
    phone.scale.setScalar(mix(mix(0.4, 0.86, ph), 0.7, phL));
    phone.rotation.set(
      mix(0, -0.16, phL) - sy * 0.12,
      mix((1 - ph) * -3.4, 0.0, 1) - root.rotation.y * (1 - phL) * 0.75 + sx * 0.2,
      0,
    );
    paint(seg(p, 0.6, 0.72));
    for (let i = 0; i < dN; i++) {
      const d = dS[i],
        u = (d[1] + time * 0.045 * d[3]) % 1;
      dP[i * 3] = d[0] * (1 + u * 0.5) + Math.sin(time * 0.4 + i) * 0.08;
      dP[i * 3 + 1] = B + 0.7 + u * 3.1;
      dP[i * 3 + 2] = d[2] * (1 + u);
    }
    dG.attributes.position.needsUpdate = true;
    dust.material.opacity = (op - cz) * 0.75;
    const D = dist * mix(mix(1, 1.2, op), 1.04, fin),
      ty = mix(mix(0.95, 2.15, seg(p, 0.14, 0.36)), 1.45, fin),
      el = mix(mix(0.3, 0.24, op), 0.3, fin);
    cam.position.set(0, ty + Math.sin(el) * D, Math.cos(el) * D);
    cam.lookAt(0, ty, 0);
    key.target.position.set(0, mix(1, 2, op - cz), 0);
    gl.toneMappingExposure = mix(1.12, 1.3, fin);
    // اسم المنتج تحت المؤشر
    let h = -1;
    if (px >= 0 && p > 0.34) {
      v2.set((px / vw) * 2 - 1, 1 - (py / vh) * 2);
      ray.setFromCamera(v2, cam);
      const hit = ray
        .intersectObjects(
          items.map((q) => q.g),
          true,
        )
        .find((x) => x.object instanceof THREE.Mesh);
      if (hit) h = hit.object.userData.i;
    }
    if (h !== hot) {
      hot = h;
      if (h >= 0) {
        items[h].spin = 0.13;
        tag.textContent = items[h].name;
      }
      tag.style.opacity = h >= 0 ? '1' : '0';
      stage.style.cursor = h >= 0 ? 'pointer' : '';
    }
    if (hot >= 0) {
      v3.setFromMatrixPosition(items[hot].o.matrixWorld).project(cam);
      tag.style.transform = `translate(${((v3.x + 1) / 2) * vw}px,${((1 - v3.y) / 2) * vh + 10}px) translateX(-50%)`;
    }
    gl.render(scene, cam);
  };

  let raf = 0;
  const t0 = performance.now();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!vis) return;
    const time = performance.now();
    // جهاز بطيء: ننزل دقة الرسم مرة واحدة بدل ما تتقطع الحركة
    if (slow <= 40) {
      slow = Math.max(0, slow + (time - last > 30 && time - last < 400 ? 1 : -0.5));
      if (slow > 40) size();
    }
    last = time;
    const r = track.getBoundingClientRect(),
      goal = cl((top - r.top) / Math.max(1, r.height - vh));
    p = first ? goal : Math.abs(goal - p) < 0.0003 ? goal : mix(p, goal, 0.09);
    first = false;
    sx = mix(sx, mx, 0.05);
    sy = mix(sy, my, 0.05);
    draw((time - t0) / 1000);
  };
  size();
  const ro = new ResizeObserver(() => {
    size();
    if (still) draw(0);
  });
  ro.observe(stage);
  const at = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
    mx = (px / vw) * 2 - 1;
    my = (py / vh) * 2 - 1;
  };
  let calm = 0;
  const leave = () => {
      px = -1;
      mx = my = 0;
    },
    up = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') calm = window.setTimeout(leave, 1400);
    };
  const io = new IntersectionObserver((e) => {
    vis = e[0].isIntersecting;
  });
  if (still) {
    p = 1;
    draw(0);
    document.fonts?.ready.then(() => {
      if (!gone) {
        drawn = -1;
        draw(0);
      }
    });
  } else {
    stage.addEventListener('pointermove', at);
    stage.addEventListener('pointerdown', at);
    stage.addEventListener('pointerleave', leave);
    stage.addEventListener('pointerup', up);
    io.observe(stage);
    tick();
  }
  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    clearTimeout(calm);
    ro.disconnect();
    io.disconnect();
    stage.removeEventListener('pointermove', at);
    stage.removeEventListener('pointerdown', at);
    stage.removeEventListener('pointerleave', leave);
    stage.removeEventListener('pointerup', up);
    stage.style.cursor = '';
    scene.traverse((o: any) => {
      o.geometry?.dispose();
      if (o.material) {
        for (const v of Object.values(o.material) as any[]) if (v?.isTexture) v.dispose();
        o.material.dispose();
      }
    });
    scene.environment?.dispose();
    gl.dispose();
    gl.forceContextLoss();
    gl.domElement.remove();
  };
}
