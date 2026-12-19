
// ==================== 26. 冷链仓 ====================
const COLD = { cx: -290, cz: 0 };
const coldGroup = new THREE.Group();
world.add(coldGroup);

(function buildColdStore() {
  const g = new THREE.Group();
  const W = 96, D = 76, H = 15;
  const cx = -300, cz = 0;

  // 保温板外墙
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x7d8a95, roughness: 0.78, metalness: 0.2 });
  const wallDark = new THREE.MeshStandardMaterial({ color: 0x5c6873, roughness: 0.8, metalness: 0.2 });

  g.add(box(W, H, D, wallMat, cx, H / 2, cz));
  // 竖向板缝装饰
  for (let i = -11; i <= 11; i++) {
    g.add(box(0.5, H - 1, 0.3, wallDark, cx + i * 4, H / 2, cz + D / 2 + 0.1));
  }
  // 屋顶
  g.add(box(W + 2, 0.8, D + 2, wallDark, cx, H + 0.4, cz));
  // 屋脊
  g.add(box(6, 1.6, D + 4, M.steel, cx, H + 1.4, cz));

  // 制冷机组 ×3
  [-24, 0, 24].forEach(dz => {
    g.add(box(9, 3, 7, M.steel, cx + 10, H + 2.8, cz + dz));
    g.add(cyl(1.3, 1.3, 0.5, 12, M.darkSteel, cx + 10, H + 4.5, cz + dz));
    // 风扇
    const fan = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 6, 16), M.glowDim);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(cx + 10, H + 4.6, cz + dz);
    g.add(fan);
    ANIM.coldFans = ANIM.coldFans || [];
    ANIM.coldFans.push(fan);
  });

  // 冷库门 ×3（朝 +x，也就是朝园区内侧）
  const doorZ = [-22, 0, 22];
  doorZ.forEach(dz => {
    const dx = cx + W / 2;
    // 门框
    g.add(box(0.6, 6.4, 0.6, M.darkSteel, dx + 0.4, 3.2, cz + dz - 3.4));
    g.add(box(0.6, 6.4, 0.6, M.darkSteel, dx + 0.4, 3.2, cz + dz + 3.4));
    g.add(box(0.6, 0.7, 7.4, M.darkSteel, dx + 0.4, 6.6, cz + dz));
    // 门洞（冷色发光）
    g.add(box(0.3, 5.6, 6.4, new THREE.MeshStandardMaterial({ color: 0x2a3f4d, roughness: 0.7, metalness: 0.2 }), dx + 0.2, 3.0, cz + dz));
    // 门帘发光条
    g.add(box(0.12, 5.4, 0.12, M.glowCyan, dx + 0.55, 3.0, cz + dz - 3.0));
    g.add(box(0.12, 5.4, 0.12, M.glowCyan, dx + 0.55, 3.0, cz + dz + 3.0));
    // 缓冲间平台
    g.add(box(7, 1.15, 8, M.concrete, dx + 4, 0.575, cz + dz));
    // 门口防撞垫
    g.add(box(0.5, 1.0, 0.8, M.rubber, dx + 0.7, 0.6, cz + dz - 3.6));
    g.add(box(0.5, 1.0, 0.8, M.rubber, dx + 0.7, 0.6, cz + dz + 3.6));
  });

  // 温度显示屏（挂在门上）
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(2,20,32,0.9)';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#1fd2ff'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 504, 248);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 40px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = '#7fe8ff';
  ctx.fillText('COLD STORE', 256, 52);
  ctx.font = '700 96px "SFMono-Regular",Consolas,monospace';
  ctx.fillStyle = '#4dd4ff';
  ctx.fillText('-18.0℃', 256, 140);
  ctx.font = '30px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = 'rgba(120,220,245,0.9)';
  ctx.fillText('温控正常 · 冷冻区', 256, 210);
  const tex = new THREE.CanvasTexture(cv);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95 }));
  panel.position.set(cx + W / 2 + 0.6, 9.5, cz);
  panel.rotation.y = Math.PI / 2;
  g.add(panel);

  // 冷气雾（门口一层贴地的白色雾片）
  const fogMat = new THREE.MeshBasicMaterial({
    color: 0xcfefff, transparent: true, opacity: 0.12,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  doorZ.forEach(dz => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), fogMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx + W / 2 + 6, 0.2, cz + dz);
    g.add(m);
    ANIM.coldFog = ANIM.coldFog || [];
    ANIM.coldFog.push(m);
  });

  coldGroup.add(g);
  regDev(g, 'cold');
})();

// 冷藏车 ×2 停在门口
buildTruck(-232, -22, -1, 0xd8e4ec, coldGroup);
buildTruck(-232, 22, -1, 0xc3d4de, coldGroup);

// 冷链仓标识
coldGroup.add(zoneSign('冷链仓', 'COLD CHAIN · -18℃', -290, 28, -46, 30));

// ==================== 27. 末端配送街区 ====================
const LAST = { cx: 0, cz: 230 };
pointLight(0xffb877, 1.5, 110, -30, 14, 192);
pointLight(0x9fd8ff, 1.1, 90, 40, 12, 215);
const lastGroup = new THREE.Group();
world.add(lastGroup);

(function lastMileDistrict() {
  const g = new THREE.Group();

  // 街道（横向）
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 16),
    new THREE.MeshStandardMaterial({ color: 0x161d26, roughness: 0.9, metalness: 0.25 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, 200);
  road.receiveShadow = true;
  g.add(road);
  // 道路中线
  for (let i = -9; i <= 9; i++) {
    g.add(box(6, 0.02, 0.3, M.glowDim, i * 10, 0.05, 200));
  }
  // 人行道
  g.add(box(200, 0.12, 3.4, M.concreteDk, 0, 0.06, 191));
  g.add(box(200, 0.12, 3.4, M.concreteDk, 0, 0.06, 209));

  // 楼宇（写实版，见 2f0_city.js）
  buildCityBlocks(g);

  // 快递驿站（临街小房）
  const st = new THREE.Group();
  st.add(box(22, 6, 14, new THREE.MeshStandardMaterial({ color: 0x2b3b48, roughness: 0.7, metalness: 0.35 }), -52, 3, 174));
  st.add(box(24, 0.8, 16, M.darkSteel, -52, 6.4, 174));
  // 门洞（暖光，表示营业中）
  st.add(box(6, 4.4, 0.3, new THREE.MeshBasicMaterial({ color: 0x3a2a12 }), -52, 2.4, 167));
  st.add(box(6.4, 0.35, 0.4, M.glowAmber, -52, 4.7, 167));
  // 招牌
  st.add(box(10, 1.6, 0.3, M.glowMint, -52, 5.2, 166.9));
  // 门口堆的包裹
  for (let i = 0; i < 6; i++) {
    st.add(box(1.3, 1.0, 1.3, cartonMat(CARTON_COLORS[i % 5]), -60 + i * 2.6, 0.5, 165));
  }
  g.add(st);

  // 智能快递柜（两组）
  [[6, 172], [22, 172]].forEach((p, idx) => {
    const cab = new THREE.Group();
    cab.add(box(9, 2.6, 1.2, new THREE.MeshStandardMaterial({ color: 0x24323f, roughness: 0.6, metalness: 0.4 }), p[0], 1.3, p[1]));
    // 格子
    for (let cx2 = 0; cx2 < 5; cx2++) {
      for (let cy = 0; cy < 3; cy++) {
        const lit = Math.random() > 0.4;
        cab.add(box(1.5, 0.6, 0.08, lit ? M.glowCyan : M.glowDim,
          p[0] - 3.6 + cx2 * 1.8, 0.55 + cy * 0.72, p[1] - 0.64));
      }
    }
    // 顶部屏幕
    cab.add(box(6, 1.2, 0.2, M.glowMint, p[0], 3.1, p[1] - 0.5));
    g.add(cab);
    regDev(cab, 'locker');
  });

  // 无人配送车 ×2
  const robots = [];
  for (let i = 0; i < 2; i++) {
    const rb = new THREE.Group();
    rb.add(box(1.5, 1.2, 1.0, new THREE.MeshStandardMaterial({ color: 0x2b3a48, roughness: 0.5, metalness: 0.5 }), 0, 0.9, 0));
    rb.add(box(1.2, 0.05, 0.9, M.glowMint, 0, 1.52, 0));
    [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]].forEach(p => {
      const w = cyl(0.24, 0.24, 0.16, 10, M.rubber, p[0], 0.24, p[1]);
      w.rotation.x = Math.PI / 2;
      rb.add(w);
    });
    rb.add(box(0.5, 0.12, 0.06, M.glowAmber, 0, 0.9, 0.52));
    rb.position.set(-30 + i * 30, 0, 200);
    g.add(rb);
    robots.push({ g: rb, t: i * 0.5 });
  }
  ANIM.lastRobots = robots;

  // 无人机起降坪
  const pad = new THREE.Group();
  pad.add(cyl(4.2, 4.2, 0.15, 24, M.concreteDk, 66, 0.1, 214));
  pad.add(cyl(4.0, 4.0, 0.02, 24, new THREE.MeshBasicMaterial({ color: 0x113a4a }), 66, 0.19, 214));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.1, 6, 30), M.glowCyan);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(66, 0.22, 214);
  pad.add(ring);
  // 无人机机体
  const drone = new THREE.Group();
  drone.add(box(1.0, 0.28, 1.0, M.agvBody, 0, 0, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => {
    drone.add(box(1.4, 0.07, 0.14, M.steel, p[0] * 0.7, 0.1, p[1] * 0.7));
    const rotor = cyl(0.55, 0.55, 0.03, 12, M.glowCyan, p[0] * 1.25, 0.18, p[1] * 1.25);
    drone.add(rotor);
  });
  drone.add(box(0.4, 0.4, 0.4, M.glowAmber, 0, -0.35, 0));
  const droneParcel = box(0.7, 0.55, 0.7, cartonMat(0xa8784f), 0, -0.9, 0);
  drone.add(droneParcel);
  ANIM.droneParcel = droneParcel;
  drone.position.set(85, 2, 12);
  world.add(drone);                    // 无人机在世界坐标里飞，不挂在停机坪上
  ANIM.drone = drone;
  // 完整配送航线：配送中心起飞 → 爬升 → 巡航 → 下降投递 → 返航
  ANIM.dronePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(85, 2.2, 12),
    new THREE.Vector3(86, 18, 24),
    new THREE.Vector3(80, 46, 76),
    new THREE.Vector3(68, 54, 138),
    new THREE.Vector3(64, 34, 192),
    new THREE.Vector3(66, 3.4, 212),
    new THREE.Vector3(66, 2.2, 214)
  ], false, "catmullrom", 0.15);
  g.add(pad);

  lastGroup.add(g);
  regDev(st, 'station');
})();

lastGroup.add(zoneSign('末端配送', 'LAST MILE · URBAN DELIVERY', 0, 30, 285, 40));

// ==================== 28. 运输干道 ====================
const roadGroup = new THREE.Group();
world.add(roadGroup);

(function highways() {
  const g = new THREE.Group();
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x131a22, roughness: 0.92, metalness: 0.22 });

  // 东西主干道
  const main = new THREE.Mesh(new THREE.PlaneGeometry(1000, 18), roadMat);
  main.rotation.x = -Math.PI / 2;
  main.position.set(100, 0.015, 60);
  main.receiveShadow = true;
  g.add(main);
  // 中央隔离带虚线
  for (let x = -390; x <= 590; x += 18) {
    g.add(box(9, 0.02, 0.4, M.glowDim, x, 0.05, 60));
  }
  // 边线
  [51.2, 68.8].forEach(z => {
    g.add(box(1000, 0.02, 0.25, new THREE.MeshBasicMaterial({ color: 0x2a6a80 }), 100, 0.045, z));
  });

  // 南北支路（通往末端配送）
  const branch = new THREE.Mesh(new THREE.PlaneGeometry(16, 130), roadMat);
  branch.rotation.x = -Math.PI / 2;
  branch.position.set(0, 0.016, 130);
  branch.receiveShadow = true;
  g.add(branch);
  for (let z = 75; z <= 190; z += 16) {
    g.add(box(0.4, 0.02, 8, M.glowDim, 0, 0.05, z));
  }

  // 路灯（用 InstancedMesh 一次画完，省 90 多次绘制）
  const lampCount = 24 * 2;
  const poleGeo = new THREE.BoxGeometry(0.25, 7, 0.25);
  const headGeo = new THREE.BoxGeometry(2.4, 0.2, 0.5);
  const poles = new THREE.InstancedMesh(poleGeo, M.darkSteel, lampCount);
  const heads = new THREE.InstancedMesh(headGeo, M.glowAmber, lampCount);
  const dm = new THREE.Object3D();
  let li = 0;
  for (let x = -380; x <= 580; x += 40) {
    [48, 72].forEach(z => {
      dm.position.set(x, 3.5, z); dm.updateMatrix(); poles.setMatrixAt(li, dm.matrix);
      dm.position.set(x, 7.1, z + (z < 60 ? 1 : -1)); dm.updateMatrix(); heads.setMatrixAt(li, dm.matrix);
      li++;
    });
  }
  poles.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  g.add(poles, heads);

  roadGroup.add(g);
})();

// 干线货车（沿主干道循环行驶）
const roadTrucks = [];
(function buildRoadTrucks() {
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const g = buildTruck(0, 0, dir, [0x54677a, 0x6b7d8e, 0x445666][i % 3], roadGroup);
    g.position.set(-380 + i * 90, 0, dir > 0 ? 64.5 : 55.5);
    g.rotation.y = dir > 0 ? 0 : Math.PI;
    roadTrucks.push({ g: g, dir: dir, x: -380 + i * 90, speed: 8 + Math.random() * 4 });
  }
})();

// ==================== 29. 园区大门与地磅 ====================
(function mainGate() {
  const g = new THREE.Group();
  const gx = 50, gz = 60;

  // 门架
  g.add(box(1.6, 9, 1.6, M.steel, gx - 13, 4.5, gz - 9));
  g.add(box(1.6, 9, 1.6, M.steel, gx + 13, 4.5, gz - 9));
  g.add(box(29, 1.4, 1.8, M.steel, gx, 9.4, gz - 9));
  // 道闸杆
  g.add(box(0.35, 0.35, 12, M.glowAmber, gx - 8, 2.0, gz - 12));
  g.add(box(0.35, 0.35, 12, M.glowAmber, gx + 8, 2.0, gz - 12));
  // 岗亭
  g.add(box(4.5, 3.2, 4, M.darkSteel, gx + 16, 1.6, gz - 10));
  g.add(box(4.0, 1.6, 0.2, M.glass, gx + 16, 2.2, gz - 12.1));
  // 顶灯
  g.add(box(26, 0.12, 0.35, M.glowCyan, gx, 9.1, gz - 8.2));
  // 地磅（称重板）
  g.add(box(16, 0.12, 6, M.steel, gx, 0.06, gz - 4));
  g.add(box(16.4, 0.06, 6.4, M.glowDim, gx, 0.03, gz - 4));

  roadGroup.add(g);
  regDev(g, 'gate');
})();

roadGroup.add(zoneSign('园区主大门', 'MAIN GATE · WEIGHBRIDGE', 50, 18, 86, 20));
