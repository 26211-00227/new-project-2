
// ==================== 15. AGV 系统 ====================
// 路点坐标（x, z）。AGV 在主通道上跑，再拐进各作业区的接驳位。
const N = {
  recv:   [-42.8, 5.5],    // 收货线下线口（装货）
  recvUp: [-42.8, 11],
  mainL:  [-39.5, 11],
  inA:    [-39.5, -4.9],   // 入库站台 A（卸货）
  inB:    [-39.5, -12.7],  // 入库站台 B
  mainR:  [10.5, 11],
  outA:   [10.5, -4.9],    // 出库站台 A（装货）
  outB:   [10.5, -12.7],   // 出库站台 B
  sortUp: [21.5, 11],
  sortIn: [21.5, 5.5]      // 分拣线上货点（卸货）
};

// 主通道 + 支线导引线
(function agvLanes() {
  const main = [new THREE.Vector3(-46, 0, 11), new THREE.Vector3(30, 0, 11)];
  world.add(dashedLine(main, 0x2ea8c8, 0.36, 0.3, 0.016));

  const branches = [
    [[-42.8, 5.5], [-42.8, 11]],
    [[-39.5, 11], [-39.5, -12.7]],
    [[10.5, 11], [10.5, -12.7]],
    [[21.5, 5.5], [21.5, 11]]
  ];
  branches.forEach(b => {
    const pts = b.map(p => new THREE.Vector3(p[0], 0, p[1]));
    world.add(dashedLine(pts, 0x1f7f9c, 0.3, 0.26, 0.014));
  });

  // 通道两侧实线
  [[9.4], [12.6]].forEach(zz => {
    const pts = [new THREE.Vector3(-46, 0.01, zz[0]), new THREE.Vector3(30, 0.01, zz[0])];
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x1d6d86, transparent: true, opacity: 0.5 })));
  });
})();

// ---- AGV 造型
function makeAGV(colorAccent) {
  const g = new THREE.Group();
  const bodyGeo = new THREE.BoxGeometry(1.6, 0.44, 2.4);
  const body = new THREE.Mesh(bodyGeo, M.agvBody);
  body.position.set(0, 0.42, 0);
  body.castShadow = true; body.receiveShadow = true;
  body.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(bodyGeo),
    new THREE.LineBasicMaterial({ color: 0x2ee6ff, transparent: true, opacity: 0.5 })
  ));
  g.add(body);

  // 底盘裙边
  g.add(box(1.54, 0.12, 2.3, M.rubber, 0, 0.16, 0));
  // 顶升平台
  const lift = box(1.36, 0.09, 2.0, M.steel, 0, 0.69, 0);
  g.add(lift);
  // 四角状态灯
  [[-0.66, 0.98], [0.66, 0.98], [-0.66, -0.98], [0.66, -0.98]].forEach(p => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.18), M.glowCyan);
    l.position.set(p[0], 0.66, p[1]);
    g.add(l);
  });
  // 前后防撞条
  g.add(box(1.2, 0.06, 0.09, M.yellow, 0, 0.5, 1.22));
  g.add(box(1.2, 0.06, 0.09, M.yellow, 0, 0.5, -1.22));
  // 激光雷达
  const lidar = new THREE.Group();
  lidar.add(cyl(0.11, 0.11, 0.14, 10, M.steel, 0, 0, 0));
  const scanBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.2), M.glowCyan);
  scanBar.position.y = 0.09;
  lidar.add(scanBar);
  lidar.position.set(0, 0.79, 1.02);
  g.add(lidar);
  g.userData.lidar = scanBar;
  // 侧向指示灯
  const sideLamp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.6), colorAccent || M.glowMint);
  sideLamp.position.set(0.81, 0.55, 0);
  g.add(sideLamp);

  // 地面光晕
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 24),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.025;
  g.add(halo);

  // 带货（默认隐藏）
  const load = makeLoad(1.18, 1.3, 0.72);
  load.position.y = 0.74;
  load.visible = false;
  g.add(load);
  g.userData.load = load;

  world.add(g);
  return g;
}

const agvs = [];
(function buildAGVs() {
  for (let i = 0; i < 8; i++) {
    const kind = i < 4 ? 'in' : 'out';
    const g = makeAGV(kind === 'in' ? M.glowMint : M.glowAmber);
    const a = {
      group: g, kind: kind, route: null, seg: 0, t: 0,
      speed: 4.2 + Math.random() * 0.9,
      wait: Math.random() * 2, afterWait: null,
      busy: false
    };
    // 初始位置：入库车在收货口待命，出库车在出库站台待命
    const start = kind === 'in' ? N.recv : (i % 2 ? N.outB : N.outA);
    g.position.set(
      start[0] + (i % 2 ? 0.8 : -0.8),
      0,
      start[1] + (i < 2 ? 0.9 : -0.9)
    );
    g.rotation.y = kind === 'in' ? Math.PI : 0;
    a.srcKey = i % 2 ? 'outB' : 'outA';
    agvs.push(a);
    ANIM.agvs.push(a);
  }
  regDev(agvs[0].group, 'agv');
})();

// 设置一条折线路径，走完后回调
function setRoute(a, pts, onDone) {
  a.route = pts.map(p => new THREE.Vector3(p[0], 0, p[1]));
  a.seg = 0; a.t = 0; a.onDone = onDone;
}

// 沿路径推进，返回是否已到达终点
function stepRoute(a, dt) {
  if (!a.route) return true;
  const last = a.route.length - 1;
  if (a.seg >= last) return true;

  const p0 = a.route[a.seg], p1 = a.route[a.seg + 1];
  const segLen = Math.max(0.01, p0.distanceTo(p1));
  a.t += (a.speed * dt) / segLen;
  while (a.t >= 1 && a.seg < last) {
    a.seg++; a.t -= 1;
    if (a.seg >= last) { a.t = 1; break; }
  }
  const q0 = a.route[a.seg];
  const q1 = a.route[Math.min(a.seg + 1, last)];
  a.group.position.lerpVectors(q0, q1, Math.min(1, Math.max(0, a.t)));

  const dir = q1.clone().sub(q0);
  if (dir.lengthSq() > 0.0001) {
    const yaw = Math.atan2(dir.x, dir.z) + Math.PI;
    a.group.rotation.y = lerpAngle(a.group.rotation.y, yaw, Math.min(1, dt * 9));
  }
  return a.seg >= last;
}

// 任务链
function agvInbound(a) {
  const load = a.group.userData.load;
  load.visible = true;                       // 在收货口装货
  a.wait = 0.8;
  a.afterWait = () => {
    const dst = Math.random() > 0.5 ? N.inB : N.inA;
    setRoute(a, [N.recv, N.recvUp, N.mainL, dst], () => {
      load.visible = false;                  // 卸到入库站台
      a.wait = 0.9;
      a.afterWait = () => {
        setRoute(a, [dst, N.mainL, N.recvUp, N.recv], () => {
          a.wait = 0.7;
          a.afterWait = () => agvInbound(a);
        });
      };
    });
  };
}

function agvOutbound(a) {
  if (a.shipJob) return;
  // —— 优先服务正在排队等车的货物
  if (typeof shipments !== 'undefined') {
    for (let i = 0; i < shipments.length; i++) {
      const s = shipments[i];
      if (!s.assignedTo && s.state === '排队等 AGV') {
        serveShipment(a, s);
        return;
      }
    }
  }
  const load = a.group.userData.load;
  if (!a.srcKey) a.srcKey = Math.random() > 0.5 ? 'outB' : 'outA';
  const src = N[a.srcKey];
  load.visible = true;                       // 从出库站台装货
  a.wait = 0.8;
  a.afterWait = () => {
    setRoute(a, [src, N.mainR, N.sortUp, N.sortIn], () => {
      load.visible = false;                  // 卸到分拣线上货点
      a.wait = 1.0;
      a.afterWait = () => {
        setRoute(a, [N.sortIn, N.sortUp, N.mainR, src], () => {
          a.wait = 0.6;
          a.afterWait = () => agvOutbound(a);
        });
      };
    });
  };
}

// 第一轮任务
agvs.forEach((a, i) => {
  a.wait = 1.0 + i * 0.45;
  a.afterWait = () => (a.kind === 'in' ? agvInbound(a) : agvOutbound(a));
});

// 每帧更新
function updateAGVs(dt) {
  for (let i = 0; i < agvs.length; i++) {
    const a = agvs[i];
    if (a.wait > 0) {
      a.wait -= dt;
      if (a.wait <= 0 && a.afterWait) {
        const f = a.afterWait; a.afterWait = null; f();
      }
      continue;
    }
    if (a.route) {
      const arrived = stepRoute(a, dt);
      if (arrived && a.onDone) {
        const f = a.onDone; a.onDone = null; a.route = null; f();
      }
    }
    // 雷达旋转
    const lidar = a.group.userData.lidar;
    if (lidar) lidar.rotation.y += dt * 7;
  }
}

// ==================== 15.5 AGV 接货服务 ====================
// 有空车 + 有货在等 → 车开到出库站台，把货顶起来，送到分拣线
function serveShipment(a, s) {
  s.assignedTo = a;
  a.shipJob = { s: s, phase: 0 };
  const station = [10.5, -4.9];
  const cur = [a.group.position.x, a.group.position.z];
  setRoute(a, [cur, station], () => {
    // 货物被"顶"到 AGV 上
    s.attach = { obj: a.group, off: new THREE.Vector3(0, 0.95, 0) };
    a.shipJob.phase = 1;
    setRoute(a, [station, N.mainR, N.sortUp, N.sortIn], () => {
      s.attach = null;
      s.assignedTo = null;
      a.shipJob = null;
      if (typeof findStage === "function") {
        const idx = findStage(s, "分拣落格");
        if (idx >= 0) s.t = stageStart(idx);
      }
      a.wait = 1.0;
      a.afterWait = () => agvOutbound(a);
    });
  });
}