
// ==================== 10. 收货月台（卸车区）====================
// 3 个车位，货车倒车靠台，货物经月台滚筒线进入 DWS 扫码段
const DOCK_IN = { cx: -80, cz: 6, w: 12, d: 18, h: 1.15 };

(function buildInboundDock() {
  const g = new THREE.Group();
  const { cx, cz, w, d, h } = DOCK_IN;

  // 月台平台
  const plat = box(w, h, d, M.concrete, cx, h / 2, cz);
  plat.receiveShadow = true;
  g.add(plat);
  // 台面铺一层稍亮的作业面
  const top = box(w - 0.6, 0.04, d - 0.6, M.concreteDk, cx, h + 0.02, cz);
  top.receiveShadow = true;
  g.add(top);

  // 台边黄色警示带
  g.add(box(0.35, 0.06, d, M.yellow, cx - w / 2 + 0.3, h + 0.05, cz));

  // 3 个门洞 + 卷帘门框
  const doorZ = [1, 6.5, 12];
  doorZ.forEach(z => {
    // 门框
    g.add(box(0.4, 3.6, 0.35, M.darkSteel, cx - w / 2 + 0.2, h + 1.8, z - 1.6));
    g.add(box(0.4, 3.6, 0.35, M.darkSteel, cx - w / 2 + 0.2, h + 1.8, z + 1.6));
    g.add(box(0.4, 0.5, 3.5, M.darkSteel, cx - w / 2 + 0.2, h + 3.6, z));
    // 门内的黑暗
    g.add(box(0.1, 3.2, 3.0, new THREE.MeshBasicMaterial({ color: 0x02060b }), cx - w / 2 + 0.35, h + 1.6, z));
    // 顶部状态灯（绿=可卸货）
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), M.glowGreen);
    lamp.position.set(cx - w / 2 + 0.5, h + 3.95, z);
    g.add(lamp);
    // 防撞橡胶垫
    g.add(box(0.25, 0.7, 0.5, M.rubber, cx - w / 2 - 0.05, h - 0.45, z - 1.4));
    g.add(box(0.25, 0.7, 0.5, M.rubber, cx - w / 2 - 0.05, h - 0.45, z + 1.4));
    // 台面辊道（把货往 +x 送）
    g.add(box(6.0, 0.06, 1.5, M.belt, cx + 1.2, h + 0.06, z));
    g.add(box(6.0, 0.03, 0.05, M.glowAmber, cx + 1.2, h + 0.11, z - 0.8));
    g.add(box(6.0, 0.03, 0.05, M.glowAmber, cx + 1.2, h + 0.11, z + 0.8));
  });

  // 月台背墙
  g.add(box(0.4, 4.2, d, M.darkSteel, cx + w / 2 + 0.2, 2.1, cz));

  // 已卸下、等待上线的托盘
  doorZ.forEach((z, i) => {
    for (let k = 0; k < 2; k++) {
      const l = makeLoad(1.15, 1.2, 0.62);
      l.position.set(cx + 3.2 - k * 1.5, h + 0.02, z + (k % 2 ? 0.8 : -0.8));
      l.rotation.y = (i + k) % 2 ? 0.04 : -0.03;
      g.add(l);
    }
  });

  world.add(g);
  regDev(g, 'dock');
})();

// ---- 到货货车 ×3
function buildTruck(x, z, faceDir, bodyColor, parent) {
  const g = new THREE.Group();
  const L = 9.2, W = 2.5, H = 3.1;
  const bodyMat = bodyColor ? new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.86, metalness: 0.18 }) : M.truckBody;

  // 车厢
  const cargo = box(L * 0.72, H, W, bodyMat, -L * 0.06, H / 2 + 1.15, 0);
  g.add(cargo);
  // 车厢尾部开口（对着月台）
  g.add(box(0.08, H - 0.3, W - 0.2, new THREE.MeshBasicMaterial({ color: 0x05090e }), L * 0.3, H / 2 + 1.15, 0));

  // 驾驶室
  const cab = box(2.2, 2.5, W - 0.1, M.truckCab, -L * 0.5, 1.25 + 0.9, 0);
  g.add(cab);
  // 挡风玻璃
  g.add(box(0.08, 0.9, W - 0.5, M.glass, -L * 0.5 - 1.11, 2.35, 0));

  // 底盘
  g.add(box(L, 0.35, W - 0.3, M.truckDark, 0, 0.85, 0));

  // 车轮（6 个）
  [[-L * 0.36, 1], [-L * 0.36, -1], [L * 0.18, 1], [L * 0.18, -1], [L * 0.3, 1], [L * 0.3, -1]].forEach(p => {
    const w = cyl(0.52, 0.52, 0.32, 12, M.rubber, p[0], 0.52, p[1] * (W / 2 - 0.1));
    w.rotation.x = Math.PI / 2;
    g.add(w);
  });

  // 车身反光条
  g.add(box(L * 0.72, 0.12, 0.06, M.glowAmber, -L * 0.06, 1.35, W / 2));
  g.add(box(L * 0.72, 0.12, 0.06, M.glowAmber, -L * 0.06, 1.35, -W / 2));

  g.position.set(x, 0, z);
  g.rotation.y = faceDir > 0 ? 0 : Math.PI;
  (parent || world).add(g);
  return g;
}

buildTruck(-87.8, 1, 1, 0x46586a);
buildTruck(-87.8, 6.5, 1, 0x556678);
buildTruck(-87.8, 12, 1, 0x3f5264);

// ==================== 11. DWS 扫码识别区 ====================
// DWS = Dimension / Weight / Scanning：量方、称重、扫码三合一
(function buildDWS() {
  const g = new THREE.Group();
  const x = -62, z = RECV.z, y = RECV.y;

  // 门架
  g.add(box(0.3, 3.4, 0.3, M.steel, x, 1.7, z + 1.55));
  g.add(box(0.3, 3.4, 0.3, M.steel, x, 1.7, z - 1.55));
  g.add(box(0.32, 0.32, 3.5, M.steel, x, 3.4, z));

  // 顶部三个扫码相机
  [-0.9, 0, 0.9].forEach(dz => {
    g.add(box(0.28, 0.2, 0.28, M.darkSteel, x, 3.2, z + dz));
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.1), M.glowRed);
    lens.position.set(x, 3.09, z + dz);
    g.add(lens);
  });

  // 两侧光幕（量方用）
  for (let i = 0; i < 9; i++) {
    const yy = y + 0.15 + i * 0.3;
    g.add(box(0.04, 0.04, 0.04, M.glowRed, x, yy, z + 1.5));
    g.add(box(0.04, 0.04, 0.04, M.glowRed, x, yy, z - 1.5));
  }
  // 光幕连线
  g.add(box(0.02, 2.7, 0.02, new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0.35 }), x, y + 1.35, z + 1.5));
  g.add(box(0.02, 2.7, 0.02, new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0.35 }), x, y + 1.35, z - 1.5));

  // 称重段（深色台面 + 刻度）
  g.add(box(3.2, 0.08, 1.55, M.darkSteel, x, y + 0.02, z));
  for (let i = -3; i <= 3; i++) {
    g.add(box(0.03, 0.02, 0.12, M.glowCyan, x + i * 0.4, y + 0.08, z + 0.6));
  }

  // 显示屏（朝向来料方向）
  const panel = box(2.4, 1.1, 0.1, M.darkSteel, x - 1.4, 2.7, z + 1.9);
  g.add(panel);
  const screen = box(2.1, 0.85, 0.04, new THREE.MeshBasicMaterial({ color: 0x0a3a4a }), x - 1.4, 2.7, z + 1.96);
  g.add(screen);
  const screenLine = box(1.8, 0.05, 0.02, M.glowMint, x - 1.4, 2.55, z + 1.99);
  g.add(screenLine);

  // 扫描光平面（动态上下扫）
  const scanPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.4),
    new THREE.MeshBasicMaterial({ color: 0x4dffa8, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.set(x, y + 1.25, z);
  g.add(scanPlane);
  ANIM.scan = scanPlane;

  world.add(g);
  regDev(g, 'dws');
})();

// ==================== 12. 复核打包区 ====================
(function buildPacking() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const x = 58 + i * 4.2, z = -1.5;
    // 工作台
    g.add(box(3.4, 0.1, 1.8, M.steel, x, 0.9, z));
    [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]].forEach(p => {
      g.add(box(0.09, 0.9, 0.09, M.darkSteel, x + p[0], 0.45, z + p[1]));
    });
    // 台上的纸箱
    g.add(box(0.8, 0.6, 0.8, cartonMat(CARTON_COLORS[i]), x - 0.6, 1.25, z));
    g.add(box(0.7, 0.5, 0.7, cartonMat(CARTON_COLORS[i + 2]), x + 0.7, 1.2, z + 0.1));
    // 显示器
    g.add(box(0.7, 0.45, 0.05, M.darkSteel, x, 1.55, z - 0.8));
    g.add(box(0.6, 0.35, 0.02, new THREE.MeshBasicMaterial({ color: 0x0b4a5a }), x, 1.55, z - 0.76));
    g.add(box(0.06, 0.3, 0.06, M.darkSteel, x, 1.2, z - 0.8));
    // 打包机（胶带架）
    g.add(box(0.12, 1.5, 0.12, M.steel, x + 1.5, 1.65, z + 0.8));
    g.add(box(0.9, 0.1, 0.1, M.steel, x + 1.2, 2.35, z + 0.8));
  }
  // 已打包好的托盘
  for (let i = 0; i < 3; i++) {
    const l = makeLoad(1.2, 1.2, 0.9);
    l.position.set(66.5, 0.02, -5 + i * 1.6);
    g.add(l);
  }
  world.add(g);
  regDev(g, 'packing');
})();

// ==================== 13. 发货月台（装车区）====================
const DOCK_OUT = { cx: 76, cz: 5, w: 12, d: 20, h: 1.15 };

(function buildOutboundDock() {
  const g = new THREE.Group();
  const { cx, cz, w, d, h } = DOCK_OUT;

  const plat = box(w, h, d, M.concrete, cx, h / 2, cz);
  plat.receiveShadow = true;
  g.add(plat);
  const top = box(w - 0.6, 0.04, d - 0.6, M.concreteDk, cx, h + 0.02, cz);
  g.add(top);
  g.add(box(0.35, 0.06, d, M.yellow, cx + w / 2 - 0.3, h + 0.05, cz));

  const doorZ = [0.5, 9.5];
  doorZ.forEach(z => {
    g.add(box(0.4, 3.6, 0.35, M.darkSteel, cx + w / 2 - 0.2, h + 1.8, z - 1.8));
    g.add(box(0.4, 3.6, 0.35, M.darkSteel, cx + w / 2 - 0.2, h + 1.8, z + 1.8));
    g.add(box(0.4, 0.5, 3.9, M.darkSteel, cx + w / 2 - 0.2, h + 3.6, z));
    g.add(box(0.1, 3.2, 3.4, new THREE.MeshBasicMaterial({ color: 0x02060b }), cx + w / 2 - 0.35, h + 1.6, z));
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), M.glowAmber);
    lamp.position.set(cx + w / 2 - 0.5, h + 3.95, z);
    g.add(lamp);
    g.add(box(0.25, 0.7, 0.5, M.rubber, cx + w / 2 + 0.05, h - 0.45, z - 1.6));
    g.add(box(0.25, 0.7, 0.5, M.rubber, cx + w / 2 + 0.05, h - 0.45, z + 1.6));
    // 台面辊道
    g.add(box(5.0, 0.06, 1.5, M.belt, cx - 1.1, h + 0.06, z));
    g.add(box(5.0, 0.03, 0.05, M.glowMint, cx - 1.1, h + 0.11, z - 0.8));
    g.add(box(5.0, 0.03, 0.05, M.glowMint, cx - 1.1, h + 0.11, z + 0.8));
  });

  g.add(box(0.4, 4.2, d, M.darkSteel, cx - w / 2 - 0.2, 2.1, cz));
  world.add(g);
  regDev(g, 'outdock');
})();

// 发货货车 ×2
buildTruck(85.8, 0.5, -1, 0x4b5d6e);
buildTruck(85.8, 9.5, -1, 0x5a6c7d);

// ==================== 14. 出入库站台（AGV 与堆垛机的交接点）====================
// 站台是巷道两端的小平台，堆垛机走到端点就能直接取放
const STATIONS = [
  { x: RACK.x0 - 1.5, z: RACK.aisleZ[0], kind: 'in' },
  { x: RACK.x0 - 1.5, z: RACK.aisleZ[1], kind: 'in' },
  { x: RACK.x1 + 0.5, z: RACK.aisleZ[0], kind: 'out' },
  { x: RACK.x1 + 0.5, z: RACK.aisleZ[1], kind: 'out' }
];

STATIONS.forEach(s => {
  const g = new THREE.Group();
  g.add(box(2.4, 0.5, 2.0, M.darkSteel, s.x, 0.25, s.z));
  g.add(box(2.2, 0.04, 1.8, s.kind === 'in' ? M.glowMint : M.glowAmber, s.x, 0.52, s.z));
  // 立柱指示灯
  g.add(box(0.08, 1.2, 0.08, M.steel, s.x - 1.1, 0.6, s.z + 0.9));
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), s.kind === 'in' ? M.glowMint : M.glowAmber);
  l.position.set(s.x - 1.1, 1.28, s.z + 0.9);
  g.add(l);
  world.add(g);
  s.obj = g;
});

// 站台上的待取货（静态展示）
STATIONS.forEach((s, i) => {
  const l = makeLoad(1.05, 1.1, 0.6);
  l.position.set(s.x, 0.54, s.z);
  l.rotation.y = s.kind === 'out' ? 0.2 : -0.15;
  world.add(l);
  s.load = l;
});

// ==================== 14.5 自动包装线 + 流通加工区 ====================
(function packingLine() {
  const g = new THREE.Group();
  const y = 0.9;

  // 纸箱成型机
  g.add(box(4.2, 2.6, 3.0, M.steel, 57, 1.3, -9.2));
  g.add(box(3.4, 1.2, 2.2, new THREE.MeshBasicMaterial({ color: 0x0b3a4a }), 57, 1.7, -9.2));
  g.add(box(4.4, 0.12, 3.2, M.glowMint, 57, 2.68, -9.2));
  // 成型机出来的纸箱
  g.add(box(1.4, 1.0, 1.4, cartonMat(0xa8784f), 60.4, 1.3, -9.2));

  // 输送段
  g.add(box(11, 0.1, 1.7, M.belt, 66, y, -9.2));
  g.add(box(11, 0.05, 0.05, M.glowCyan, 66, y + 0.08, -8.3));
  g.add(box(11, 0.05, 0.05, M.glowCyan, 66, y + 0.08, -10.1));
  for (let i = 0; i < 5; i++) {
    g.add(box(0.1, 0.85, 0.1, M.darkSteel, 61 + i * 2.6, 0.42, -8.4));
    g.add(box(0.1, 0.85, 0.1, M.darkSteel, 61 + i * 2.6, 0.42, -10.0));
  }

  // 自动封箱机（龙门）
  g.add(box(3.0, 2.4, 2.2, M.steel, 64, 1.2 + y, -9.2));
  g.add(box(2.6, 0.6, 1.8, new THREE.MeshBasicMaterial({ color: 0x0d2a33 }), 64, 1.4 + y, -9.2));
  g.add(box(3.2, 0.1, 2.4, M.glowAmber, 64, 2.45 + y, -9.2));

  // 贴单台（扫码 + 打印贴标）
  g.add(box(2.6, 1.5, 2.0, M.darkSteel, 69, 0.75 + y, -9.2));
  g.add(box(2.2, 0.9, 0.1, new THREE.MeshBasicMaterial({ color: 0x0a3a4a }), 69, 1.35 + y, -8.9));
  g.add(box(0.2, 0.9, 0.2, M.steel, 69, 1.9 + y, -9.2));

  // 打包好的成品拖（待发）
  for (let i = 0; i < 2; i++) {
    const l = makeLoad(1.15, 1.2, 0.75);
    l.position.set(72.5, 0.02, -12 + i * 1.6);
    g.add(l);
  }

  world.add(g);
  regDev(g, 'packline');
})();

// 流通加工区：贴标、组套、喷码
(function valueAdd() {
  const g = new THREE.Group();
  // 加工台 ×2
  for (let i = 0; i < 2; i++) {
    const x = 58 + i * 5, z = 13;
    g.add(box(4.0, 0.1, 2.0, M.steel, x, 0.9, z));
    [[-1.7, -0.8], [1.7, -0.8], [-1.7, 0.8], [1.7, 0.8]].forEach(p => {
      g.add(box(0.09, 0.9, 0.09, M.darkSteel, x + p[0], 0.45, z + p[1]));
    });
    // 台上的货
    g.add(box(0.9, 0.7, 0.9, cartonMat(CARTON_COLORS[i + 1]), x - 0.7, 1.3, z));
    // 贴标机（悬臂）
    g.add(box(0.14, 1.9, 0.14, M.steel, x + 1.5, 1.9, z - 0.8));
    g.add(box(1.2, 0.12, 0.3, M.steel, x + 0.9, 2.85, z - 0.8));
    g.add(box(0.5, 0.28, 0.2, M.glowMint, x + 0.35, 2.62, z - 0.8));
  }
  // 成品组套堆
  for (let i = 0; i < 4; i++) {
    const l = makeLoad(1.0, 1.0, 0.5);
    l.position.set(56 + i * 1.15, 0.02 + i * 0.02, 17.5);
    g.add(l);
  }
  world.add(g);
  regDev(g, 'valueadd');
})();