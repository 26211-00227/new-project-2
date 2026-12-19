
// ==================== 24. 世界分区（园区总图）====================
// 整张地图按"一园四区"布置，四个区相距较远，靠公路连接。
// 相机在某个区时，其余区会自动隐藏，保证帧率。
const ZONES = {
  dc:   { name: '配送中心', center: new THREE.Vector3(0, 0, 0),      radius: 210, bounds: [-120, -60, 120, 40] },
  port: { name: '港口码头', center: new THREE.Vector3(420, 0, 0),    radius: 250, bounds: [250, -110, 610, 110] },
  cold: { name: '冷链仓',   center: new THREE.Vector3(-290, 0, 0),   radius: 150, bounds: [-370, -80, -190, 80] },
  last: { name: '末端配送', center: new THREE.Vector3(0, 0, 230),    radius: 170, bounds: [-110, 140, 110, 320] }
};

// 每个区一块地坪 + 四角标记
function zoneFloor(x, z, w, d, color) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: color, roughness: 0.66, metalness: 0.4, transparent: true, opacity: 0.92 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.004, z);
  m.receiveShadow = true;
  world.add(m);
  const pts = [
    new THREE.Vector3(x - w / 2, 0.02, z - d / 2), new THREE.Vector3(x + w / 2, 0.02, z - d / 2),
    new THREE.Vector3(x + w / 2, 0.02, z + d / 2), new THREE.Vector3(x - w / 2, 0.02, z + d / 2),
    new THREE.Vector3(x - w / 2, 0.02, z - d / 2)
  ];
  world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x1f8fb0, transparent: true, opacity: 0.5 })));
  return m;
}

// 区域信息牌（悬浮的发光牌，比贴地文字醒目）
function zoneSign(text, sub, x, y, z, w) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 220;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 1024, 220);
  ctx.fillStyle = 'rgba(2,18,28,0.72)';
  ctx.fillRect(0, 0, 1024, 220);
  ctx.strokeStyle = 'rgba(0,229,255,0.75)';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 1012, 208);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 96px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = '#9DF3FF';
  ctx.fillText(text, 512, 92);
  ctx.font = '36px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = 'rgba(110,200,225,0.9)';
  ctx.fillText(sub, 512, 168);
  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.minFilter = THREE.LinearFilter;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, w * 0.215),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  mesh.position.set(x, y, z);
  world.add(mesh);
  return mesh;
}

// ==================== 25. 港口集装箱码头 ====================
pointLight(0x2f8fd0, 1.6, 180, 420, 34, 0);
pointLight(0x59c8ff, 1.2, 120, 470, 20, -50);
const PORT = { cx: 420, cz: 0 };
const portGroup = new THREE.Group();
world.add(portGroup);

// 海水（半透明深蓝平面）
(function sea() {
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420, 1, 1),
    new THREE.MeshStandardMaterial({
      color: 0x062a3e, roughness: 0.18, metalness: 0.75,
      transparent: true, opacity: 0.92
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(700, -0.6, 0);
  portGroup.add(water);

  // 岸线亮条
  const edge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 200), M.glowCyan);
  edge.position.set(500, 0.1, 0);
  portGroup.add(edge);
})();

// 码头平台
(function quayPlatform() {
  const p = box(250, 0.5, 200, M.concrete, 375, 0.25, 0);
  p.receiveShadow = true;
  portGroup.add(p);
  const top = box(248, 0.06, 198, M.concreteDk, 375, 0.53, 0);
  portGroup.add(top);
  // 码头边黄色警示带
  portGroup.add(box(2.2, 0.08, 200, new THREE.MeshStandardMaterial({ color: 0xb8912a, roughness: 0.72, metalness: 0.2 }), 499, 0.56, 0));
  // 系缆桩
  for (let i = -4; i <= 4; i++) {
    portGroup.add(cyl(0.45, 0.5, 1.0, 10, M.steel, 496, 1.0, i * 22));
  }
})();

// ---- 集装箱堆场（InstancedMesh 画几百个）
const containerColors = [0xb8432f, 0x1f6fa8, 0x2f8f6a, 0xc99a2e, 0x8a8f96, 0xd0d6db, 0x3a4a6a, 0x9b3b5e];
(function containerYard() {
  const CW = 12.2, CH = 2.6, CD = 2.44;   // 40 尺标准箱
  const cols = 10, rows = 16, layers = 5;
  const total = cols * rows * layers;
  const geo = new THREE.BoxGeometry(CW, CH, CD);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({
    roughness: 0.72, metalness: 0.45
  }), total);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  let i = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const stack = 1 + Math.floor(Math.random() * layers);
      for (let l = 0; l < layers; l++) {
        if (l < stack) {
          d.position.set(320 + c * 13.2, 0.56 + CH / 2 + l * (CH + 0.05), -25.6 + r * 3.2);
          d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
          d.updateMatrix();
          mesh.setMatrixAt(i, d.matrix);
          col.setHex(containerColors[(Math.random() * containerColors.length) | 0]);
          mesh.setColorAt(i, col);
        } else {
          d.position.set(0, -999, 0); d.scale.set(0.001, 0.001, 0.001);
          d.updateMatrix();
          mesh.setMatrixAt(i, d.matrix);
        }
        i++;
      }
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  portGroup.add(mesh);
})();

// ---- 岸桥（Quay Crane）×3
const quayCranes = [];
function buildQuayCrane(z) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x9e4a2f, roughness: 0.5, metalness: 0.65 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5e2c1c, roughness: 0.6, metalness: 0.5 });

  // 四条支腿（跨在码头轨道上）
  [[-12, -7], [12, -7], [-12, 7], [12, 7]].forEach(p => {
    g.add(box(1.2, 26, 1.2, steel, p[0], 13, p[1]));
  });
  // 下部横梁
  g.add(box(26, 1.0, 1.0, steel, 0, 6, -7));
  g.add(box(26, 1.0, 1.0, steel, 0, 6, 7));
  // 上部主梁（向海侧伸出）
  g.add(box(78, 1.4, 1.2, steel, 26, 26.5, -6));
  g.add(box(78, 1.4, 1.2, steel, 26, 26.5, 6));
  // 塔架斜撑
  g.add(bar(steel, new THREE.Vector3(-12, 6, -7), new THREE.Vector3(0, 26.5, -6), 0.9));
  g.add(bar(steel, new THREE.Vector3(-12, 6, 7), new THREE.Vector3(0, 26.5, 6), 0.9));
  // 顶部机房
  g.add(box(10, 4, 12, dark, 0, 29, 0));
  // 小车（沿主梁横移）
  const trolley = new THREE.Group();
  trolley.add(box(5, 1.6, 14, dark, 0, 0, 0));
  // 吊索（用一根可伸缩的方柱表示，比画线省事也更清楚）
  const cableMesh = box(0.28, 1, 0.28, M.steel, 0, 0, 0);
  trolley.add(cableMesh);
  // 吊具 + 被抓着的集装箱
  const spreader = new THREE.Group();
  spreader.add(box(12.2, 0.5, 2.6, dark, 0, 0, 0));
  spreader.add(box(12.0, 0.9, 2.5, new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.6, metalness: 0.55 }), 0, 0.7, 0));
  const cargo = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 2.6, 2.44),
    new THREE.MeshStandardMaterial({ color: containerColors[0], roughness: 0.72, metalness: 0.45 })
  );
  cargo.position.y = -2.0;
  cargo.castShadow = true;
  spreader.add(cargo);
  trolley.add(spreader);
  trolley.position.set(50, 25, 0);
  g.add(trolley);

  g.position.set(470, 0, z);
  portGroup.add(g);
  return { group: g, trolley: trolley, spreader: spreader, cableMesh: cableMesh, cargo: cargo, t: Math.random() };
}

[-55, 0, 55].forEach(z => quayCranes.push(buildQuayCrane(z)));

// ---- 场桥（RTG）×2
const rtgs = [];
function buildRTG(x, z) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x2f6e8c, roughness: 0.55, metalness: 0.6 });
  [[-16, -7], [16, -7], [-16, 7], [16, 7]].forEach(p => {
    g.add(box(1.0, 16, 1.0, steel, p[0], 8, p[1]));
  });
  g.add(box(34, 1.1, 1.0, steel, 0, 16, -7));
  g.add(box(34, 1.1, 1.0, steel, 0, 16, 7));
  g.add(box(3, 1.2, 15, steel, -14, 16.6, 0));
  g.add(box(3, 1.2, 15, steel, 14, 16.6, 0));
  const trolley = new THREE.Group();
  trolley.add(box(3.4, 1.2, 6, M.darkSteel, 0, 0, 0));
  trolley.add(box(12, 2.4, 2.4, new THREE.MeshStandardMaterial({ color: 0xb8432f, roughness: 0.7 }), 0, -3.4, 0));
  trolley.position.set(0, 15.6, 0);
  g.add(trolley);
  g.position.set(x, 0, z);
  portGroup.add(g);
  return { group: g, trolley: trolley, x: x, z: z, dir: 1, t: Math.random() };
}
rtgs.push(buildRTG(400, -40));
rtgs.push(buildRTG(400, 40));

// ---- 集装箱船
(function containerShip() {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1c3a4e, roughness: 0.55, metalness: 0.6 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x2a4a5e, roughness: 0.7, metalness: 0.4 });

  // 船体
  const hull = box(150, 14, 26, hullMat, 0, 6.5, 0);
  g.add(hull);
  // 船头（楔形）
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(0, 13, 26, 4, 1), hullMat);
  bow.rotation.set(Math.PI / 2, 0, Math.PI / 4);
  bow.position.set(75, 6.5, 0);
  bow.scale.set(1.6, 1, 1);
  g.add(bow);
  // 甲板
  g.add(box(150, 1, 26, deckMat, 0, 13.2, 0));
  // 甲板上的集装箱
  const cgeo = new THREE.BoxGeometry(12, 2.6, 2.4);
  const cmesh = new THREE.InstancedMesh(cgeo, new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.45 }), 220);
  const d = new THREE.Object3D(); const col = new THREE.Color();
  let idx = 0;
  for (let c = 0; c < 11; c++) {
    for (let r = 0; r < 4; r++) {
      const stack = 2 + Math.floor(Math.random() * 4);
      for (let l = 0; l < 6; l++) {
        if (l < stack && idx < 220) {
          d.position.set(-60 + c * 12.4, 13.9 + l * 2.65, -9 + r * 6.2);
          d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
          d.updateMatrix();
          cmesh.setMatrixAt(idx, d.matrix);
          col.setHex(containerColors[(Math.random() * containerColors.length) | 0]);
          cmesh.setColorAt(idx, col);
        } else {
          d.position.set(0, -999, 0); d.scale.set(0.001, 0.001, 0.001);
          d.updateMatrix();
          cmesh.setMatrixAt(idx, d.matrix);
        }
        idx++;
      }
    }
  }
  cmesh.instanceMatrix.needsUpdate = true;
  if (cmesh.instanceColor) cmesh.instanceColor.needsUpdate = true;
  g.add(cmesh);

  // 上层建筑（驾驶楼）
  g.add(box(16, 18, 20, deckMat, -58, 22, 0));
  g.add(box(12, 3, 22, new THREE.MeshStandardMaterial({ color: 0x0d1a24, roughness: 0.3, metalness: 0.7 }), -58, 32, 0));

  g.position.set(600, 0, 0);
  g.rotation.y = Math.PI;
  portGroup.add(g);
  ANIM.ship = g;
})();

// ---- 港内无人集卡
const portTrucks = [];
(function portAGVs() {
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    g.add(box(3.4, 1.0, 2.4, M.agvBody, 0, 0.8, 0));
    g.add(box(1.4, 1.6, 2.2, M.truckCab, -1.2, 1.9, 0));
    const c = new THREE.Mesh(new THREE.BoxGeometry(11, 2.5, 2.4),
      new THREE.MeshStandardMaterial({ color: containerColors[i % 8], roughness: 0.72, metalness: 0.45 }));
    c.position.set(5.5, 2.4, 0);
    g.add(c);
    [[-1.3, 1.1], [-1.3, -1.1], [1.2, 1.1], [1.2, -1.1]].forEach(p => {
      const w = cyl(0.5, 0.5, 0.3, 10, M.rubber, p[0], 0.5, p[1]);
      w.rotation.x = Math.PI / 2;
      g.add(w);
    });
    g.add(box(3, 0.08, 0.12, M.glowCyan, 0, 1.4, 1.21));
    g.position.set(330 + i * 26, 0, -20);
    portGroup.add(g);
    portTrucks.push({ g: g, t: i / 5, speed: 0.05 + Math.random() * 0.02, lane: i % 2 ? 1 : -1 });
  }
})();

// ---- 港口闸口（海关卡口）
(function portGate() {
  const g = new THREE.Group();
  g.add(box(1.6, 9, 4, M.darkSteel, 268, 4.5, -16));
  g.add(box(1.6, 9, 4, M.darkSteel, 268, 4.5, -4));
  g.add(box(1.6, 9, 4, M.darkSteel, 268, 4.5, 10));
  g.add(box(3, 1.2, 40, M.steel, 268, 9.4, -3));
  // 闸机横杆
  g.add(box(0.3, 0.3, 11, M.glowAmber, 268, 2.6, -10));
  // 顶部指示牌
  const sign = box(10, 1.6, 0.3, M.darkSteel, 268, 10.6, -3);
  g.add(sign);
  portGroup.add(g);
})();

// 港口大屏（悬挂在堆场上方，显示泊位信息）
portGroup.add(zoneSign('港口码头', 'PORT TERMINAL · 3 BERTHS', 420, 46, -70, 40));
