/* ============================================================
   智能仓储中心 · 3D 数字孪生沙盘  v2
   物流技术工程 · 全流程作业演示
   ------------------------------------------------------------
   v2 相比 v1 的变化：
     · 场地从 84×46 扩到 200×110，按真实园区尺度排布
     · 完整动线：到货卸车 → DWS 扫码 → 上架 → 存储 → 出库 → 分拣 → 复核 → 装车发货
     · 立体库扩到 4 排 2 巷道 14 列 7 层 = 392 个货位，配 2 台堆垛机
     · 分拣线扩到 8 个格口
     · AGV 改为按任务调度，8 台车真正在收货区 / 立库 / 分拣线之间接驳
   所有几何体仍然是程序化生成的，不依赖任何外部模型或贴图。
   ============================================================ */
(function () {
'use strict';

// ==================== 0. 基础环境 ====================
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// ACES 电影级色调映射：把超过 1.0 的亮度平滑压回来，避免大面积死白
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.80;
renderer.outputEncoding = THREE.sRGBEncoding;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// 白天的天空色（后面会被渐变天空球盖住，这里只作为兜底）
scene.background = new THREE.Color(0x9fb8cd);
scene.fog = new THREE.Fog(0xa8bdcd, 150, 420);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 3200);
camera.position.set(90, 80, 120);

const world = new THREE.Group();
scene.add(world);

// ==================== 1.5 程序化地面纹理 ====================
// 纯色平面看起来像塑料。用 canvas 生成一张带噪点、接缝、污渍的贴图铺上去，
// 立刻就有"水泥地"的质感——这是提升真实感性价比最高的一招。
function makeGroundTexture() {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d');

  // 底色
  ctx.fillStyle = '#34393f';
  ctx.fillRect(0, 0, S, S);

  // 大块明暗斑（模拟浇筑不均、水渍）
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * S, y = Math.random() * S;
    const r = 30 + Math.random() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const dark = Math.random() > 0.5;
    g.addColorStop(0, dark ? 'rgba(30,34,40,0.16)' : 'rgba(120,128,138,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // 细噪点
  const img = ctx.getImageData(0, 0, S, S);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 26;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);

  // 混凝土分块接缝（每 128 像素一道）
  ctx.strokeStyle = 'rgba(24,28,34,0.30)';
  ctx.lineWidth = 3;
  for (let k = 0; k <= S; k += 128) {
    ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(S, k); ctx.stroke();
  }
  // 接缝上的高光边（让缝看起来是凹的）
  ctx.strokeStyle = 'rgba(150,158,168,0.10)';
  ctx.lineWidth = 1;
  for (let k = 0; k <= S; k += 128) {
    ctx.beginPath(); ctx.moveTo(k + 2, 0); ctx.lineTo(k + 2, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, k + 2); ctx.lineTo(S, k + 2); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 7);
  tex.anisotropy = 4;
  return tex;
}

const groundTex = makeGroundTexture();

// 环境贴图默认强度 1.0，在室内外混合场景会显得过亮，统一压到 0.35
const ENV_INTENSITY = 0.16;

// ==================== 1. 材质库（白天写实配色）====================
// 说明：颜色比之前整体提亮 3~4 倍，金属度、粗糙度按真实材料给。
//       emissive 从"整块发光"降到"一点点补光"，白天靠太阳打亮才像真的。
const M = {
  floor:       new THREE.MeshStandardMaterial({ color: 0xffffff, map: groundTex, roughness: 0.96, metalness: 0.04 }),
  floorZone:   new THREE.MeshStandardMaterial({ color: 0x8a9098, map: groundTex, roughness: 0.92, metalness: 0.06 }),
  concrete:    new THREE.MeshStandardMaterial({ color: 0xb0b6bd, map: groundTex, roughness: 0.92, metalness: 0.04 }),
  concreteDk:  new THREE.MeshStandardMaterial({ color: 0x8d949b, map: groundTex, roughness: 0.93, metalness: 0.04 }),
  rack:        new THREE.MeshStandardMaterial({ color: 0x54708c, roughness: 0.55, metalness: 0.42 }),
  rackDark:    new THREE.MeshStandardMaterial({ color: 0x3d5063, roughness: 0.60, metalness: 0.40 }),
  steel:       new THREE.MeshStandardMaterial({ color: 0xa2aeb8, roughness: 0.48, metalness: 0.50 }),
  darkSteel:   new THREE.MeshStandardMaterial({ color: 0x515b65, roughness: 0.58, metalness: 0.45 }),
  rubber:      new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.96, metalness: 0.03 }),
  belt:        new THREE.MeshStandardMaterial({ color: 0x2e343b, roughness: 0.90, metalness: 0.12 }),
  agvBody:     new THREE.MeshStandardMaterial({ color: 0x4a6478, emissive: 0x0a1a22, emissiveIntensity: 0.25, roughness: 0.40, metalness: 0.62 }),
  amber:       new THREE.MeshStandardMaterial({ color: 0xc08a20, emissive: 0x5a3c08, emissiveIntensity: 0.3, roughness: 0.55 }),
  glass:       new THREE.MeshStandardMaterial({ color: 0x22323e, roughness: 0.10, metalness: 0.85, transparent: true, opacity: 0.62 }),
  pallet:      new THREE.MeshStandardMaterial({ color: 0xa87c52, emissive: 0x100a04, emissiveIntensity: 0.12, roughness: 0.94, metalness: 0.03 }),
  palletDark:  new THREE.MeshStandardMaterial({ color: 0x8a6440, emissive: 0x0c0804, emissiveIntensity: 0.12, roughness: 0.95, metalness: 0.03 }),
  truckBody:   new THREE.MeshStandardMaterial({ color: 0xdadfe5, roughness: 0.38, metalness: 0.30 }),
  truckCab:    new THREE.MeshStandardMaterial({ color: 0x3a4a5a, roughness: 0.44, metalness: 0.55 }),
  truckDark:   new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.82, metalness: 0.25 }),
  yellow:      new THREE.MeshStandardMaterial({ color: 0xc9a227, emissive: 0x1e1704, emissiveIntensity: 0.15, roughness: 0.62 }),
  glowCyan:    new THREE.MeshBasicMaterial({ color: 0x00e5ff }),
  glowMint:    new THREE.MeshBasicMaterial({ color: 0x6ff2c0 }),
  glowDim:     new THREE.MeshBasicMaterial({ color: 0x1c4d5e }),
  glowAmber:   new THREE.MeshBasicMaterial({ color: 0xffb84d }),
  glowRed:     new THREE.MeshBasicMaterial({ color: 0xff5c8a }),
  glowGreen:   new THREE.MeshBasicMaterial({ color: 0x4dffa8 }),
  craneStrip:  new THREE.MeshBasicMaterial({ color: 0x3fd0ee })
};

const CARTON_COLORS = [0xa87b4e, 0x94693f, 0xb38957, 0x8a6238, 0x9e7448];
const cartonMat = c => new THREE.MeshStandardMaterial({
  color: c, emissive: 0x120b06, emissiveIntensity: 0.14, roughness: 0.92, metalness: 0.02
});

// ==================== 2. 通用小工具 ====================
function box(w, h, d, mat, x, y, z, shadow) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x || 0, y || 0, z || 0);
  if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
  return m;
}
function cyl(rt, rb, h, seg, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function bar(mat, a, b, thick) {
  const v = new THREE.Vector3().subVectors(b, a);
  const len = v.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(thick || 0.12, thick || 0.12, len), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.clone().normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function dashedLine(points, color, dash, gap, y) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: color });
  const yy = (y === undefined) ? 0.012 : y;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const dir = new THREE.Vector3().subVectors(b, a);
    const total = dir.length();
    if (total < 0.001) continue;
    dir.normalize();
    let t = 0;
    while (t < total) {
      const seg = Math.min(dash, total - t);
      const s = new THREE.Vector3().copy(a).addScaledVector(dir, t);
      const e = new THREE.Vector3().copy(a).addScaledVector(dir, t + seg);
      const m = bar(mat, s, e, 0.06);
      m.position.y = yy;
      m.castShadow = false; m.receiveShadow = false;
      g.add(m);
      t += dash + gap;
    }
  }
  return g;
}

// ==================== 3. 灯光（白天写实）====================
const hemi = new THREE.HemisphereLight(0xbcd7ee, 0x5a6066, 0.30);
hemi.name = 'hemiLight';
scene.add(hemi);

const amb = new THREE.AmbientLight(0x9db4c8, 0.06);
amb.name = 'ambLight';
scene.add(amb);

const sun = new THREE.DirectionalLight(0xfff4e0, 2.0);
sun.name = 'sunLight';
sun.position.set(-230, 165, -120);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -185; sun.shadow.camera.right = 185;
sun.shadow.camera.top = 185;   sun.shadow.camera.bottom = -185;
sun.shadow.camera.near = 1;    sun.shadow.camera.far = 420;
sun.shadow.bias = -0.0012;
sun.shadow.normalBias = 0.06;
sun.shadow.radius = 3;
scene.add(sun);
scene.add(sun.target);
sun.target.position.set(0, 0, 0);

// 天空补光（模拟天光从上方反射下来，让阴影里的东西不发黑）
const skyFill = new THREE.DirectionalLight(0xcfe2f5, 0.10);
skyFill.position.set(-60, 140, -90);
scene.add(skyFill);

function pointLight(color, intensity, dist, x, y, z) {
  const l = new THREE.PointLight(color, intensity, dist, 2);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}
// 白天靠太阳，点光源只作为局部补光，强度大幅下调，避免到处出现奇怪的光斑
pointLight(0xffd9b0, 0.18, 46, -78, 10, 6);     // 收货月台（暖白）
pointLight(0xe8f4ff, 0.16, 34, -58, 7, 5.5);    // DWS 扫码区（白光）
pointLight(0xd6ecff, 0.17, 44, -14, 11, -12.7); // 巷道 1
pointLight(0xd6ecff, 0.17, 44, -14, 11, -4.9);  // 巷道 2
pointLight(0xe4fff4, 0.15, 44, 40, 7, 5.5);     // 分拣区
pointLight(0xffdcb0, 0.14, 40, 74, 9, 6);       // 发货月台
pointLight(0xc8e4ff, 0.12, 60, 0, 14, 22);      // 主通道补光

// ==================== 3.5 渐变天空球 ====================
// 用一张 32×256 的渐变贴图贴在大球的内壁上，形成"天顶深蓝 → 地平线发白"的天空。
// 这比纯黑背景真实得多：远处的物体自然会融进天光里，而不是沉进黑色。
const skyDome = (function buildSky() {
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, '#22496f');   // 天顶
  g.addColorStop(0.38, '#5f8fb8');
  g.addColorStop(0.62, '#9fb8cc');   // 近地平线
  g.addColorStop(0.80, '#c2ced7');
  g.addColorStop(1.00, '#b9c4cc');   // 底部（被地面挡住，留作兜底）
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 256);

  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const mat = new THREE.MeshBasicMaterial({
    map: tex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1650, 32, 20), mat);
  mesh.name = 'skyDome';
  mesh.renderOrder = -10;
  scene.add(mesh);
  return mesh;
})();

// ==================== 3.6 环境反射贴图 ====================
// 没有环境贴图的金属材质会显得"发灰"或"死黑"——因为金属本身不漫反射，
// 全靠反射周围环境。把天空球烘成一张环境贴图，货架、钢梁、车体立刻有了金属感。
(function buildEnvironment() {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromScene(skyDomeOnlyScene(), 0.02, 1, 3000);
    scene.environment = envRT.texture;
    pmrem.dispose();
  } catch (e) {
    console.warn('环境贴图生成失败：', e);
  }

  // 只含天空球的一个临时场景，用来生成环境贴图
  function skyDomeOnlyScene() {
    const s2 = new THREE.Scene();
    const geo = new THREE.SphereGeometry(500, 24, 16);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: skyDome.material.map, toneMapped: false });
    s2.add(new THREE.Mesh(geo, mat));
    // 地面反照（下半球给个中性灰，避免金属下半部分纯黑）
    const groundGeo = new THREE.SphereGeometry(480, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const groundMat = new THREE.MeshBasicMaterial({ color: 0x565b60, side: THREE.BackSide, toneMapped: false });
    s2.add(new THREE.Mesh(groundGeo, groundMat));
    return s2;
  }
})();
// ==================== 4. 地面 ====================
const FLOOR_W = 1040, FLOOR_D = 480;
const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_W, FLOOR_D), M.floor);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.set(100, 0, 100);
floorMesh.receiveShadow = true;
world.add(floorMesh);

// 分区地坪（每个作业区一块微微发亮的深色区域）
function zonePlate(x, z, w, d, color) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: color, roughness: 0.6, metalness: 0.45, transparent: true, opacity: 0.9 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.004, z);
  m.receiveShadow = true;
  world.add(m);
  const pts = [
    new THREE.Vector3(x - w / 2, 0.016, z - d / 2), new THREE.Vector3(x + w / 2, 0.016, z - d / 2),
    new THREE.Vector3(x + w / 2, 0.016, z + d / 2), new THREE.Vector3(x - w / 2, 0.016, z + d / 2),
    new THREE.Vector3(x - w / 2, 0.016, z - d / 2)
  ];
  world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x1f8fb0, transparent: true, opacity: 0.42 })));
}
zonePlate(-64, 6, 46, 30, 0x0e1a24);      // 收货作业区
zonePlate(-14, -9, 62, 34, 0x0d1a27);     // 立体库
zonePlate(36, 2, 54, 34, 0x0c1a22);       // 分拣 / 复核
zonePlate(76, 6, 26, 34, 0x0e1a24);       // 发货月台
zonePlate(6, 12, 150, 16, 0x0b1720);      // AGV 主通道

// 大网格
(function buildGrid() {
  const pts = [];
  const x0 = -400, x1 = 600, z0 = -130, z1 = 330, step = 20;
  for (let x = x0; x <= x1; x += step) pts.push(x, 0, z0, x, 0, z1);
  for (let z = z0; z <= z1; z += step) pts.push(x0, 0, z, x1, 0, z);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const grid = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
    color: 0x1a5f7c, transparent: true, opacity: 0.12
  }));
  grid.position.y = 0.008;
  world.add(grid);
})();




// 地坪区域文字标识（贴在地面上，用来分区）
(function zoneLabels() {
  const defs = [
    { t: 'INBOUND 收货月台', x: -76, z: 20.5, w: 22 },
    { t: 'DWS 扫码识别', x: -62, z: 17, w: 16 },
    { t: 'AS/RS 存储区', x: -14, z: 6.2, w: 22 },
    { t: 'SORTING 分拣作业区', x: 40, z: 15.5, w: 26 },
    { t: 'PACKING 复核打包', x: 61, z: 6.5, w: 17 },
    { t: 'OUTBOUND 发货月台', x: 76, z: 20.5, w: 22 }
  ];
  defs.forEach(d => {
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 256;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 1024, 256);
    ctx.strokeStyle = 'rgba(0,229,255,0.5)';
    ctx.lineWidth = 5;
    const m = 10, L = 80;
    [[m, m, 1, 1], [1024 - m, m, -1, 1], [m, 256 - m, 1, -1], [1024 - m, 256 - m, -1, -1]].forEach(c => {
      ctx.beginPath();
      ctx.moveTo(c[0] + c[2] * L, c[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0], c[1] + c[3] * L);
      ctx.stroke();
    });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 86px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = 'rgba(150,242,255,0.95)';
    ctx.fillText(d.t, 512, 128);
    const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = THREE.LinearFilter;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(d.w, d.w * 0.25),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = 0.66;
    mesh.position.set(d.x, 0.03, d.z);
    world.add(mesh);
  });
})();
// ==================== 5. 立体仓库（4 排 × 2 巷道）====================
// 真实高架库常见的双巷道布置：货架 A | 巷道1 | 货架 B ‖ 货架 C | 巷道2 | 货架 D
const RACK = {
  x0: -36, cols: 14, colW: 3.14,          // x 方向长 43.96
  layers: 7, layerH: 1.75, baseY: 0.2,
  depth: 2.2,
  rowsZ: [-15.5, -9.9, -7.7, -2.1],       // 4 排货架中心
  aisleZ: [-12.7, -4.9],                  // 2 条巷道中心
  topY: 0.2 + 7 * 1.75
};
RACK.x1 = RACK.x0 + RACK.cols * RACK.colW;
RACK.total = RACK.rowsZ.length * RACK.cols * RACK.layers;

const rackGroup = new THREE.Group();
world.add(rackGroup);

(function buildRacks() {
  const dummy = new THREE.Object3D();
  const colX = [];
  for (let i = 0; i <= RACK.cols; i++) colX.push(RACK.x0 + i * RACK.colW);

  // ---- 立柱（InstancedMesh）
  const uprightGeo = new THREE.BoxGeometry(0.16, RACK.topY, 0.16);
  const seats = [];
  RACK.rowsZ.forEach(rz => {
    colX.forEach(x => {
      seats.push([x, rz - RACK.depth / 2 + 0.1]);
      seats.push([x, rz + RACK.depth / 2 - 0.1]);
    });
  });
  const uprights = new THREE.InstancedMesh(uprightGeo, M.rack, seats.length);
  uprights.castShadow = true; uprights.receiveShadow = true;
  seats.forEach((p, i) => {
    dummy.position.set(p[0], RACK.topY / 2, p[1]);
    dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    uprights.setMatrixAt(i, dummy.matrix);
  });
  uprights.instanceMatrix.needsUpdate = true;
  rackGroup.add(uprights);

  // ---- 横梁
  const beamGeo = new THREE.BoxGeometry(RACK.x1 - RACK.x0, 0.14, 0.1);
  const beams3 = [];
  for (let l = 0; l <= RACK.layers; l++) {
    const y = RACK.baseY + l * RACK.layerH;
    RACK.rowsZ.forEach(rz => {
      beams3.push([y, rz - RACK.depth / 2 + 0.1]);
      beams3.push([y, rz + RACK.depth / 2 - 0.1]);
    });
  }
  const beams = new THREE.InstancedMesh(beamGeo, M.rackDark, beams3.length);
  beams.castShadow = true; beams.receiveShadow = true;
  beams3.forEach((b, i) => {
    dummy.position.set((RACK.x0 + RACK.x1) / 2, b[0], b[1]);
    dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beams.setMatrixAt(i, dummy.matrix);
  });
  beams.instanceMatrix.needsUpdate = true;
  rackGroup.add(beams);

  // ---- 托盘 + 纸箱
  const PALLET_H = 0.14;
  const palletGeo = new THREE.BoxGeometry(RACK.colW - 0.26, PALLET_H, RACK.depth - 0.2);
  const cartonGeo = new THREE.BoxGeometry(RACK.colW - 0.62, 1.22, RACK.depth - 0.5);
  const total = RACK.total;

  const pallets = new THREE.InstancedMesh(palletGeo, M.pallet, total);
  pallets.receiveShadow = true;
  const cartons = new THREE.InstancedMesh(cartonGeo, new THREE.MeshStandardMaterial({
    roughness: 0.86, metalness: 0.06, emissive: 0x3d2614, emissiveIntensity: 0.55
  }), total);
  const color = new THREE.Color();
  let used = 0, idx = 0;

  RACK.rowsZ.forEach(rz => {
    for (let l = 0; l < RACK.layers; l++) {
      for (let c = 0; c < RACK.cols; c++) {
        const has = Math.random() > 0.24;
        const x = RACK.x0 + c * RACK.colW + RACK.colW / 2;
        const beamTop = RACK.baseY + l * RACK.layerH + 0.07;
        if (has) {
          const sy = 0.8 + Math.random() * 0.45;
          dummy.position.set(x, beamTop + PALLET_H / 2, rz);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          pallets.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(x, beamTop + PALLET_H + 0.61 * sy, rz);
          dummy.scale.set(1, sy, 1);
          dummy.updateMatrix();
          cartons.setMatrixAt(idx, dummy.matrix);
          color.setHex(CARTON_COLORS[(Math.random() * CARTON_COLORS.length) | 0]);
          cartons.setColorAt(idx, color);
          used++;
        } else {
          dummy.position.set(x, beamTop + PALLET_H / 2, rz);
          dummy.scale.set(0.0001, 0.0001, 0.0001);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          pallets.setMatrixAt(idx, dummy.matrix);
          cartons.setMatrixAt(idx, dummy.matrix);
        }
        idx++;
      }
    }
  });
  pallets.instanceMatrix.needsUpdate = true;
  cartons.instanceMatrix.needsUpdate = true;
  if (cartons.instanceColor) cartons.instanceColor.needsUpdate = true;
  rackGroup.add(pallets);
  rackGroup.add(cartons);
  RACK.used = used;

  // ---- 顶部灯带（每排一条）
  RACK.rowsZ.forEach(rz => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(RACK.x1 - RACK.x0, 0.05, 0.09), M.glowCyan);
    strip.position.set((RACK.x0 + RACK.x1) / 2, RACK.topY + 0.12, rz);
    rackGroup.add(strip);
  });

  // ---- 底座
  const base = box(RACK.x1 - RACK.x0 + 2, 0.2, 18.4, M.darkSteel,
    (RACK.x0 + RACK.x1) / 2, 0.1, -8.8);
  base.receiveShadow = true;
  rackGroup.add(base);
})();

// 巷道地面导引线（堆垛机行走轨道）
(function aisleGuide() {
  RACK.aisleZ.forEach(z => {
    const pts = [];
    for (let x = RACK.x0 - 2; x <= RACK.x1 + 2; x += 0.6) pts.push(new THREE.Vector3(x, 0.02, z));
    world.add(dashedLine(pts, 0x2fa8c8, 0.3, 0.26, 0.03));
  });
})();
