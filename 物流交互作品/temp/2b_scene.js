
// ==================== 6. 可交互设备登记 ====================
const pickList = [];
const devices = {};
const ANIM = { cranes: [], agvs: [], parcels: [], palletFlow: [], scan: null };

function regDev(obj, key) {
  obj.traverse(o => { o.userData.devKey = key; });
  obj.userData.devKey = key;
  pickList.push(obj);
  devices[key] = obj;
}

// 立体库货架在 2a 段已建好，这里补登记为可点击设备
regDev(rackGroup, 'rack');

// ---- 托盘生成器（九脚型，带条板缝与叉孔）
const PAL_T = 0.03, PAL_B = 0.085, PAL_H = PAL_T + PAL_B + PAL_T * 0.7;
function makePallet(w, d) {
  const g = new THREE.Group();
  const n = 9, gap = 0.026;
  const pw = (d - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const z = -d / 2 + pw / 2 + i * (pw + gap);
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, PAL_T, pw), M.pallet);
    p.position.set(0, PAL_B + PAL_T * 0.7 + PAL_T / 2, z);
    g.add(p);
  }
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 1; iz++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, PAL_B, 0.14), M.palletDark);
      b.position.set(ix * (w / 2 - 0.12), PAL_T * 0.7 + PAL_B / 2, iz * (d / 2 - 0.12));
      g.add(b);
    }
  }
  [-1, 0, 1].forEach(k => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, PAL_T * 0.7, d * 0.13), M.palletDark);
    p.position.set(0, PAL_T * 0.35, k * d * 0.35);
    g.add(p);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// 托盘 + 货，成一个可搬运单元
function makeLoad(w, d, h) {
  const g = new THREE.Group();
  const p = makePallet(w, d);
  g.add(p);
  const c = box(w * 0.82, h, d * 0.86, cartonMat(CARTON_COLORS[(Math.random() * 5) | 0]),
    0, PAL_H + h / 2 + 0.02, 0);
  g.add(c);
  return g;
}

// ==================== 7. 巷道堆垛机 ×2 ====================
function createCrane(aisleZ) {
  const g = new THREE.Group();
  g.position.set(RACK.x0 + 4, 0, aisleZ);
  world.add(g);

  g.add(box(1.55, 0.42, 4.2, M.darkSteel, 0, 0.44, 0));
  [-1.8, 1.8].forEach(z => {
    g.add(cyl(0.22, 0.22, 0.16, 12, M.rubber, -0.72, 0.22, z));
    g.add(cyl(0.22, 0.22, 0.16, 12, M.rubber, 0.72, 0.22, z));
  });
  [-0.66, 0.66].forEach(x => {
    g.add(box(0.26, RACK.topY + 0.2, 0.34, M.steel, x, (RACK.topY + 0.2) / 2 + 0.2, 0));
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, RACK.topY, 0.06), M.craneStrip);
    strip.position.set(x + (x > 0 ? 0.15 : -0.15), RACK.topY / 2 + 0.2, 0.18);
    g.add(strip);
  });
  g.add(box(1.6, 0.26, 0.4, M.steel, 0, RACK.topY + 0.45, 0));
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), M.glowAmber.clone());
  beacon.position.set(0, RACK.topY + 0.72, 0);
  g.add(beacon);

  const carriage = new THREE.Group();
  carriage.position.y = 3.2;
  g.add(carriage);
  carriage.add(box(1.16, 0.18, 3.0, M.steel, 0, 0, 0));
  const fork1 = box(0.24, 0.09, 4.6, M.rack, -0.3, 0.12, 0);
  const fork2 = box(0.24, 0.09, 4.6, M.rack, 0.3, 0.12, 0);
  carriage.add(fork1, fork2);
  const load = makeLoad(1.0, 1.15, 0.62);
  load.position.y = 0.16;
  carriage.add(load);
  const cl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.05), M.glowCyan);
  cl.position.set(0, 0.1, 1.5); carriage.add(cl);
  const cl2 = cl.clone(); cl2.position.z = -1.5; carriage.add(cl2);

  const ropeGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0)
  ]);
  const rope = new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: 0x2e6f88, transparent: true, opacity: 0.55 }));
  g.add(rope);

  return {
    group: g, carriage: carriage, forks: [fork1, fork2], load: load,
    beacon: beacon, rope: rope,
    x: g.position.x, tx: g.position.x, y: 3.2, ty: 3.2,
    hold: 0, side: 1,
    minX: RACK.x0 + 2.5, maxX: RACK.x1 - 2.5
  };
}

const craneA = createCrane(RACK.aisleZ[0]);
const craneB = createCrane(RACK.aisleZ[1]);
craneB.group.position.x = RACK.x0 + 14;
craneB.x = craneB.tx = RACK.x0 + 14;
ANIM.cranes.push(craneA, craneB);
regDev(craneA.group, 'crane');
regDev(craneB.group, 'crane');

// ==================== 8. 输送线（通用构建器）====================
function buildConveyor(x0, x1, z, y, opts) {
  const o = opts || {};
  const g = new THREE.Group();
  const len = x1 - x0;
  const cx = (x0 + x1) / 2;
  const width = o.width || 1.7;

  g.add(box(len, 0.42, 0.08, M.steel, cx, y - 0.23, z + width / 2));
  g.add(box(len, 0.42, 0.08, M.steel, cx, y - 0.23, z - width / 2));
  const belt = box(len, 0.06, width - 0.06, M.belt, cx, y - 0.035, z);
  belt.receiveShadow = true;
  g.add(belt);
  if (o.glow !== false) {
    g.add(box(len, 0.035, 0.04, M.glowMint, cx, y + 0.03, z + width / 2 + 0.04));
    g.add(box(len, 0.035, 0.04, M.glowMint, cx, y + 0.03, z - width / 2 - 0.04));
  }
  const legN = Math.max(1, Math.floor(len / 5));
  for (let i = 0; i <= legN; i++) {
    const x = x0 + (i / legN) * len;
    g.add(box(0.1, y - 0.42, 0.1, M.darkSteel, x, (y - 0.42) / 2, z + width / 2 - 0.1));
    g.add(box(0.1, y - 0.42, 0.1, M.darkSteel, x, (y - 0.42) / 2, z - width / 2 + 0.1));
  }
  const rollerN = Math.floor(len / 0.55);
  const rollerGeo = new THREE.CylinderGeometry(0.085, 0.085, width - 0.12, 8);
  rollerGeo.rotateX(Math.PI / 2);
  const rollers = new THREE.InstancedMesh(rollerGeo, M.rackDark, rollerN);
  const d = new THREE.Object3D();
  for (let i = 0; i < rollerN; i++) {
    d.position.set(x0 + i * 0.55 + 0.28, y + 0.04, z);
    d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
    d.updateMatrix();
    rollers.setMatrixAt(i, d.matrix);
  }
  rollers.instanceMatrix.needsUpdate = true;
  g.add(rollers);
  world.add(g);
  return g;
}

// ---- 收货输送线：从卸货月台一路送到 AGV 取货点
const RECV = { x0: -74, x1: -44, z: 5.5, y: 1.05 };
const recvConveyor = buildConveyor(RECV.x0, RECV.x1, RECV.z, RECV.y, { width: 1.7 });
regDev(recvConveyor, 'receive');

// 末端下坡段（把托盘降到 AGV 能接的高度）
(function ramp() {
  const g = new THREE.Group();
  const ramp = box(4.2, 0.12, 1.5, M.steel, 0, 0, 0);
  ramp.position.set(RECV.x1 - 2.3, RECV.y - 0.16, RECV.z);
  ramp.rotation.z = -0.1;
  g.add(ramp);
  g.add(box(0.1, 0.9, 0.1, M.darkSteel, RECV.x1 - 0.4, 0.45, RECV.z + 0.7));
  g.add(box(0.1, 0.9, 0.1, M.darkSteel, RECV.x1 - 0.4, 0.45, RECV.z - 0.7));
  world.add(g);
  // 取货位指示灯
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), M.glowAmber);
  lamp.position.set(RECV.x1 + 1.2, 0.03, RECV.z);
  world.add(lamp);
})();

// ---- 分拣主线：AGV 上货点 → 交叉带分拣
const SORT = { x0: 20, x1: 54, z: 5.5, y: 0.95 };
const sortConveyor = buildConveyor(SORT.x0, SORT.x1, SORT.z, SORT.y, { width: 1.7 });
regDev(sortConveyor, 'conveyor');

// ==================== 9. 交叉带分拣机 + 8 个格口 ====================
const CHUTES = [];
for (let i = 0; i < 8; i++) {
  CHUTES.push({
    x: 35.5 + i * 2.5,
    z: -3.4,
    code: String.fromCharCode(65 + i),
    label: ['华南', '华东', '华北', '华中', '西南', '东北', '西北', '海外'][i]
  });
}

const sorterGroup = new THREE.Group();
world.add(sorterGroup);
regDev(sorterGroup, 'sorter');

(function buildSorter() {
  const x0 = 34, x1 = 54;
  const n = 16;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * ((x1 - x0) / n);
    sorterGroup.add(box((x1 - x0) / n - 0.07, 0.1, 1.5, M.steel, x, SORT.y + 0.02, SORT.z));
    sorterGroup.add(box((x1 - x0) / n - 0.16, 0.02, 1.36, M.glowDim, x, SORT.y + 0.075, SORT.z));
  }

  CHUTES.forEach((c, idx) => {
    const g = new THREE.Group();
    const chute = box(1.85, 0.07, 2.6, M.rackDark, c.x, 0.8, -1.95);
    chute.rotation.x = 0.24;
    g.add(chute);
    [-0.92, 0.92].forEach(dx => {
      const side = box(0.06, 0.42, 2.6, M.steel, c.x + dx, 0.9, -1.95);
      side.rotation.x = 0.24;
      g.add(side);
    });
    // 料框
    g.add(box(1.85, 0.06, 1.5, M.belt, c.x, 0.26, c.z));
    g.add(box(1.85, 0.52, 0.06, M.steel, c.x, 0.5, c.z - 0.72));
    g.add(box(0.06, 0.52, 1.5, M.steel, c.x - 0.92, 0.5, c.z));
    g.add(box(0.06, 0.52, 1.5, M.steel, c.x + 0.92, 0.5, c.z));
    // 编号灯 + 目标城市牌
    const lamp = box(0.62, 0.08, 0.08, idx % 2 === 0 ? M.glowCyan : M.glowMint, c.x, 1.0, -0.55);
    g.add(lamp);
    // 地面编号
    sorterGroup.add(g);
  });

  // 分拣上货口的导入段
  sorterGroup.add(box(1.8, 0.05, 1.6, M.glowDim, 33.2, SORT.y + 0.06, SORT.z));
})();

// ---- 分拣线上的包裹
(function buildParcels() {
  for (let i = 0; i < 24; i++) {
    const g = new THREE.Group();
    const s = 0.62 + Math.random() * 0.22;
    const body = box(s, s * 0.78, s, cartonMat(CARTON_COLORS[i % 5]));
    body.position.y = 0.22;
    g.add(body);
    const label = box(s * 0.42, 0.012, s * 0.3, new THREE.MeshBasicMaterial({ color: 0x93aabb }), 0, 0.22 + s * 0.39 + 0.008, 0);
    g.add(label);
    g.userData = { u: Math.random(), chute: i % 8, speed: 0.05 + Math.random() * 0.018 };
    world.add(g);
    ANIM.parcels.push(g);
  }
})();

// 包裹路径：u 在 [0,0.72] 走主线，之后滑进格口
function parcelPos(u, chuteIdx, target) {
  const c = CHUTES[chuteIdx];
  if (u < 0.72) {
    const t = u / 0.72;
    target.set(SORT.x0 + t * (c.x - SORT.x0), SORT.y + 0.06, SORT.z);
  } else {
    const t = (u - 0.72) / 0.28;
    const e = t * t * (3 - 2 * t);
    target.set(c.x, SORT.y + 0.06 - e * 0.62, SORT.z - e * 3.4);
  }
  return target;
}

// ---- 收货线上移动的托盘（从月台滑向 AGV 接货位）
(function buildPalletFlow() {
  for (let i = 0; i < 4; i++) {
    const g = makeLoad(1.15, 1.25, 0.7);
    g.userData = { t: i / 4, speed: 0.055 };
    world.add(g);
    ANIM.palletFlow.push(g);
  }
})();
