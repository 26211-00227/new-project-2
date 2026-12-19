
// ==================== 34. 逆向物流区（退货处理）====================
// 退货回来不是直接上架：先拆包验收 → 质检分流 → 回架 / 翻新 / 报废
const reverseGroup = new THREE.Group();
world.add(reverseGroup);

(function buildReverse() {
  const g = new THREE.Group();
  const cx = -80, cz = 42;

  // 作业棚
  g.add(box(40, 0.6, 22, M.concrete, cx, 0.3, cz));
  // 四条立柱 + 顶棚
  [[-19, -10], [19, -10], [-19, 10], [19, 10]].forEach(p => {
    g.add(box(0.8, 7, 0.8, M.steel, cx + p[0], 3.5, cz + p[1]));
  });
  g.add(box(40, 0.5, 22, M.darkSteel, cx, 7.2, cz));
  g.add(box(40, 0.15, 0.35, M.glowMint, cx, 6.9, cz + 10.9));

  // 退货收货口（进货台）
  g.add(box(6, 1.0, 4, M.concreteDk, cx - 15, 0.5, cz + 13));
  g.add(box(5.5, 0.05, 3.5, M.glowAmber, cx - 15, 1.05, cz + 13));

  // 拆包台 ×2
  [-8, 0].forEach((dx, i) => {
    g.add(box(6, 0.1, 3.2, M.steel, cx + dx, 0.9, cz - 2));
    [[-2.7, -1.3], [2.7, -1.3], [-2.7, 1.3], [2.7, 1.3]].forEach(p => {
      g.add(box(0.09, 0.9, 0.09, M.darkSteel, cx + dx + p[0], 0.45, cz - 2 + p[1]));
    });
    g.add(box(1.2, 0.8, 1.2, cartonMat(CARTON_COLORS[i]), cx + dx, 1.35, cz - 2));
    // 显示器
    g.add(box(0.9, 0.6, 0.06, M.darkSteel, cx + dx, 1.7, cz - 3.4));
    g.add(box(0.8, 0.5, 0.03, new THREE.MeshBasicMaterial({ color: 0x0b4a5a }), cx + dx, 1.7, cz - 3.36));
  });

  // 三条分流线：回架 / 翻新 / 报废
  const lanes = [
    { dx: -14, label: '回架', color: M.glowMint },
    { dx: 0, label: '翻新', color: M.glowCyan },
    { dx: 14, label: '报废', color: M.glowRed }
  ];
  lanes.forEach(l => {
    // 地面滑道
    g.add(box(3.2, 0.05, 9, M.belt, cx + l.dx, 0.06, cz - 9));
    // 末端料框
    g.add(box(3.4, 0.06, 3.4, M.belt, cx + l.dx, 0.3, cz - 14.5));
    g.add(box(3.4, 0.9, 0.08, M.steel, cx + l.dx, 0.75, cz - 16.2));
    g.add(box(0.08, 0.9, 3.4, M.steel, cx + l.dx - 1.7, 0.75, cz - 14.5));
    g.add(box(0.08, 0.9, 3.4, M.steel, cx + l.dx + 1.7, 0.75, cz - 14.5));
    // 指示灯
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), l.color);
    lamp.position.set(cx + l.dx, 3.2, cz - 6);
    g.add(lamp);
    // 框里的退货
    for (let k = 0; k < 3; k++) {
      g.add(box(0.9, 0.7, 0.9, cartonMat(CARTON_COLORS[(k + l.dx) % 5]), cx + l.dx - 0.9 + k * 0.9, 0.65, cz - 14.5));
    }
  });

  // "逆向物流 REVERSE LOGISTICS" 地面标识
  reverseGroup.add(g);
  regDev(g, 'reverse');
})();

zoneSign('逆向物流', 'REVERSE LOGISTICS · 退货处理', -80, 16, 56, 32);
world.children[world.children.length - 1].position.set(-80, 16, 58);

// ==================== 35. 海关查验区 ====================
const customsGroup = new THREE.Group();
world.add(customsGroup);

(function buildCustoms() {
  const g = new THREE.Group();
  const cx = 225, cz = -45;

  // 查验平台（抬高）
  g.add(box(56, 1.1, 30, M.concrete, cx, 0.55, cz));
  // 查验棚
  [[-24, -12], [24, -12], [-24, 12], [24, 12]].forEach(p => {
    g.add(box(0.9, 9, 0.9, M.steel, cx + p[0], 4.5, cz + p[1]));
  });
  g.add(box(56, 0.6, 30, M.darkSteel, cx, 9.2, cz));
  g.add(box(56, 0.16, 0.4, M.glowAmber, cx, 8.85, cz + 14.9));

  // 海关办公小楼
  g.add(box(16, 7, 10, M.concreteDk, cx + 38, 3.5, cz - 8));
  g.add(box(16.4, 0.6, 10.4, M.darkSteel, cx + 38, 7.3, cz - 8));
  for (let i = -3; i <= 3; i++) {
    g.add(box(1.6, 1.2, 0.2, new THREE.MeshBasicMaterial({ color: 0x1d4a5e }), cx + 30, 4.5, cz - 8 + i * 1.3));
  }

  // 待查集装箱
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 2.6, 2.44),
      new THREE.MeshStandardMaterial({ color: containerColors[i % containerColors.length], roughness: 0.72, metalness: 0.45 })
    );
    c.position.set(cx - 22 + (i % 3) * 14, 1.85 + Math.floor(i / 3) * 2.65, cz + 16);
    c.castShadow = true;
    g.add(c);
  }

  // 查验地贴线
  for (let i = -2; i <= 2; i++) {
    g.add(box(0.25, 0.03, 28, M.glowAmber, cx + i * 10, 1.12, cz));
  }

  customsGroup.add(g);
  regDev(g, 'customs');
})();

zoneSign('海关查验', 'CUSTOMS INSPECTION', 225, 20, -70, 30);

// ==================== 36. 光伏车棚 + 充电桩 ====================
(function solarCanopy() {
  const g = new THREE.Group();
  const cx = 122, cz = 42;

  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x123a52, roughness: 0.28, metalness: 0.7,
    emissive: 0x061a26, emissiveIntensity: 0.5
  });
  // 6 个车棚单元
  for (let i = 0; i < 6; i++) {
    const x = cx - 25 + i * 9;
    // 立柱
    g.add(box(0.4, 5.5, 0.4, M.steel, x, 2.75, cz - 5));
    g.add(box(0.4, 5.5, 0.4, M.steel, x, 2.75, cz + 5));
    g.add(box(0.4, 5.5, 0.4, M.steel, x, 2.75, cz));
    // 顶板（斜面）
    const panel = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 11), panelMat);
    panel.position.set(x, 5.7, cz);
    panel.rotation.z = 0.16;
    panel.castShadow = true;
    g.add(panel);
    // 板缝
    for (let k = -3; k <= 3; k++) {
      g.add(box(0.06, 0.02, 10.8, M.glowCyan, x + k * 1.15, 5.77, cz));
    }
  }
  // 地面车位线
  for (let i = 0; i < 6; i++) {
    g.add(box(8.2, 0.02, 0.2, M.glowDim, cx - 25 + i * 9, 0.05, cz - 5.2));
    g.add(box(8.2, 0.02, 0.2, M.glowDim, cx - 25 + i * 9, 0.05, cz + 5.2));
  }
  world.add(g);
  regDev(g, 'solar');
})();

// AGV 充电桩
const chargeStations = [];
(function buildChargers() {
  const g = new THREE.Group();
  const positions = [[-24, 17], [-18, 17], [-12, 17], [-6, 17]];
  positions.forEach((p, i) => {
    const st = new THREE.Group();
    st.add(box(2.6, 0.25, 3.2, M.darkSteel, 0, 0.12, 0));
    st.add(box(0.35, 1.6, 0.35, M.steel, -1.1, 0.9, 1.3));
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), M.glowMint);
    lamp.position.set(-1.1, 1.8, 1.3);
    st.add(lamp);
    // 充电枪线
    st.add(box(0.12, 0.12, 1.2, M.rubber, -0.7, 1.1, 1.0));
    // 地面标识
    const mark = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 3.0),
      new THREE.MeshBasicMaterial({ color: 0x4dffa8, transparent: true, opacity: 0.12, depthWrite: false })
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.y = 0.03;
    st.add(mark);
    st.position.set(p[0], 0, p[1]);
    g.add(st);
    chargeStations.push({ group: st, lamp: lamp, pos: new THREE.Vector3(p[0], 0, p[1]), used: false });
  });
  world.add(g);
  regDev(g, 'charger');
})();

// ==================== 37. 危化品专区 ====================
(function hazmat() {
  const g = new THREE.Group();
  const cx = -140, cz = 0;

  // 防爆围墙
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.85, metalness: 0.2 });
  g.add(box(46, 4.5, 0.8, wallMat, cx, 2.25, cz - 22));
  g.add(box(46, 4.5, 0.8, wallMat, cx, 2.25, cz + 22));
  g.add(box(0.8, 4.5, 44, wallMat, cx - 23, 2.25, cz));
  g.add(box(0.8, 4.5, 44, wallMat, cx + 23, 2.25, cz));

  // 危化品仓（低矮独立建筑）
  g.add(box(30, 7, 22, new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.8, metalness: 0.25 }), cx, 3.5, cz - 4));
  g.add(box(31, 0.7, 23, M.darkSteel, cx, 7.4, cz - 4));
  // 防爆门（黄色）
  g.add(box(0.4, 3.4, 4.5, M.yellow, cx + 15.2, 1.7, cz - 4));

  // 危险品标志（黄色三角灯）
  const warn = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.2), M.glowAmber);
  warn.position.set(cx + 15.6, 5.4, cz - 4);
  g.add(warn);

  // 储罐 ×3
  for (let i = 0; i < 3; i++) {
    const tank = cyl(2.2, 2.2, 6, 16, new THREE.MeshStandardMaterial({ color: 0x8a3a2a, roughness: 0.6, metalness: 0.5 }), cx - 12 + i * 11, 3, cz + 13);
    tank.castShadow = true;
    g.add(tank);
    g.add(cyl(2.25, 2.25, 0.3, 16, M.steel, cx - 12 + i * 11, 6.15, cz + 13));
  }

  // 消防喷淋管
  g.add(box(44, 0.22, 0.22, new THREE.MeshStandardMaterial({ color: 0x8a2a2a, roughness: 0.7 }), cx, 6.8, cz - 4));
  for (let i = -5; i <= 5; i++) {
    g.add(box(0.15, 0.9, 0.15, M.steel, cx + i * 4, 6.3, cz - 4));
  }

  // 地面危险区标识
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 42),
    new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.05, depthWrite: false })
  );
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(cx, 0.02, cz);
  g.add(mark);

  world.add(g);
  regDev(g, 'hazmat');
})();

zoneSign('危化品专区', 'HAZMAT · 独立防火分区', -140, 16, -30, 28);

// ==================== 38. 新设施阴影设置 ====================
// 保留投影（白天没有影子会显得"飘"），只把接收阴影关掉省一点开销
[reverseGroup, customsGroup].forEach(g => {
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
});