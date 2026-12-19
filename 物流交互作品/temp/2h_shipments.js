
// ==================== 31. 货物实体系统（带设备握手 + 排队）====================
// 七个阶段，其中三处要等设备：入库等堆垛机、出库等 AGV、装船等岸桥。
// 设备没空，货物就停在站台排队；设备来了才继续。
const SHP = {
  stages: [
    {
      name: '收货上架', dur: 22, tint: 0x6ff2c0,
      keys: [
        { t: 0.00, p: [-78, 1.62, 6.5] },
        { t: 0.08, p: [-77, 1.62, 6.5] },
        { t: 0.18, p: [-74, 1.45, 5.5] },
        { t: 0.40, p: [-62, 1.45, 5.5] },
        { t: 0.50, p: [-62, 1.45, 5.5] },
        { t: 0.72, p: [-48, 1.25, 5.5] },
        { t: 0.85, p: [-42.8, 1.05, 5.5] },
        { t: 1.00, p: [-37.5, 1.05, -4.9] }
      ]
    },
    { name: '排队等堆垛机', dur: 1, tint: 0xff5c8a, waitFor: 'crane', keys: [{ t: 0, p: [-37.5, 1.05, -4.9] }, { t: 1, p: [-37.5, 1.05, -4.9] }] },
    { name: '在库存储', dur: 16, tint: 0x00e5ff, hidden: true },
    { name: '排队等 AGV', dur: 1, tint: 0xff5c8a, waitFor: 'agv', keys: [{ t: 0, p: [8.5, 1.05, -4.9] }, { t: 1, p: [8.5, 1.05, -4.9] }] },
    {
      name: 'AGV 运输中', dur: 14, tint: 0xffb84d,
      keys: [
        { t: 0.00, p: [8.5, 1.05, -4.9] },
        { t: 0.35, p: [12, 1.05, 5.5] },
        { t: 0.75, p: [21, 1.35, 5.5] },
        { t: 1.00, p: [30, 1.35, 5.5] }
      ]
    },
    {
      name: '分拣落格', dur: 9, tint: 0xffb84d,
      keys: [
        { t: 0.00, p: [30, 1.35, 5.5] },
        { t: 0.30, p: [44, 1.35, 5.5] },
        { t: 0.55, p: [44, 0.78, 0.5] },
        { t: 0.78, p: [44, 0.45, -3.4] },
        { t: 1.00, p: [61, 1.25, -1.5] }
      ]
    },
    {
      name: '装车干线', dur: 30, tint: 0xff5c8a,
      keys: [
        { t: 0.00, p: [61, 1.25, -1.5] },
        { t: 0.16, p: [80, 1.5, 4] },
        { t: 0.28, p: [85, 1.7, 22] },
        { t: 0.44, p: [88, 1.7, 58] },
        { t: 0.62, p: [170, 1.7, 60] },
        { t: 0.80, p: [266, 1.7, 60] },
        { t: 0.90, p: [266, 1.7, 14] },
        { t: 1.00, p: [330, 1.9, 14] }
      ]
    },
    {
      name: '堆场转场', dur: 4, tint: 0xff5c8a,
      keys: [
        { t: 0.00, p: [330, 1.9, 14] },
        { t: 0.55, p: [400, 1.9, 6] },
        { t: 1.00, p: [470, 1.9, 0] }
      ]
    },
    { name: '排队等岸桥', dur: 1, tint: 0xff5c8a, waitFor: 'quay', keys: [{ t: 0, p: [470, 1.9, 0] }, { t: 1, p: [470, 1.9, 0] }] },
    {
      name: '装船出口', dur: 6, tint: 0x6ff2c0,
      keys: [
        { t: 0.00, p: [470, 12, 0] },
        { t: 0.65, p: [560, 20, 0] },
        { t: 1.00, p: [600, 17, 0] }
      ],
      shrink: true
    }
  ],
  total: 0
};
SHP.stages.forEach(s => { SHP.total += s.dur; });

function stageStart(idx) {
  let acc = 0;
  for (let k = 0; k < idx; k++) acc += SHP.stages[k].dur;
  return acc + 0.05;
}

function sampleKeys(keys, t) {
  const tt = Math.min(1, Math.max(0, t));
  for (let i = 0; i < keys.length - 1; i++) {
    if (tt >= keys[i].t && tt <= keys[i + 1].t) {
      const k = (tt - keys[i].t) / Math.max(0.0001, keys[i + 1].t - keys[i].t);
      const e = k * k * (3 - 2 * k);
      return {
        x: keys[i].p[0] + (keys[i + 1].p[0] - keys[i].p[0]) * e,
        y: keys[i].p[1] + (keys[i + 1].p[1] - keys[i].p[1]) * e,
        z: keys[i].p[2] + (keys[i + 1].p[2] - keys[i].p[2]) * e
      };
    }
  }
  const L = keys[keys.length - 1].p;
  return { x: L[0], y: L[1], z: L[2] };
}

const shipments = [];
function makeShipment(idx) {
  const g = new THREE.Group();
  g.add(makePallet(1.1, 1.15));
  g.add(box(0.9, 0.66, 1.0, cartonMat(CARTON_COLORS[idx % CARTON_COLORS.length]), 0, PAL_H + 0.35, 0));
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0x6ff2c0 }));
  dot.position.y = 1.55;
  g.add(dot);

  world.add(g);
  return {
    mesh: g, dot: dot,
    id: 'SHP-' + String(1000 + idx),
    stage: 0, t: idx * (SHP.total / 7) % SHP.total,
    local: 0, frozen: false,
    attach: null, assignedTo: null,
    state: '初始'
  };
}

(function buildShipments() {
  for (let i = 0; i < 7; i++) shipments.push(makeShipment(i));
})();

// ==================== 31.1 设备调度：一次只接一票，不许抢 ====================
function requestCrane(s) {
  if (s.assignedTo) return s.assignedTo;        // 已经派好了，别重复派
  if (typeof ANIM.cranes === 'undefined') return null;
  for (let i = 0; i < ANIM.cranes.length; i++) {
    const c = ANIM.cranes[i];
    if (!c.job) {
      c.job = { s: s, phase: 0, t: 0 };
      c.tx = -37.5;
      c.ty = 1.9;
      c.hold = 0;
      s.assignedTo = c;
      return c;
    }
  }
  return null;
}

function requestQuay(s) {
  if (s.assignedTo) return s.assignedTo;
  if (typeof quayCranes === 'undefined') return null;
  let best = null, bestD = 1e9;
  for (let i = 0; i < quayCranes.length; i++) {
    const q = quayCranes[i];
    if (q.job) continue;
    const d = Math.abs(q.group.position.z - s.mesh.position.z);
    if (d < bestD) { bestD = d; best = q; }
  }
  if (best) {
    best.job = { s: s, phase: 0, t: 0 };
    s.assignedTo = best;
    return best;
  }
  return null;
}

function requestAGV(s) {
  if (s.assignedTo) return s.assignedTo;
  if (typeof agvs === 'undefined') return null;
  for (let i = 0; i < agvs.length; i++) {
    const a = agvs[i];
    if (a.kind !== 'out') continue;
    if (!a.shipJob && a.wait <= 0.01) {
      a.shipJob = { s: s, phase: 0 };
      s.assignedTo = a;
      return a;
    }
  }
  return null;
}

// ==================== 31.2 队列看板 ====================
function makeQueueBoard(x, y, z, title) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 200;
  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.minFilter = THREE.LinearFilter;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 3.5),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
  );
  mesh.position.set(x, y, z);
  world.add(mesh);
  return { cv: cv, tex: tex, mesh: mesh, title: title, value: -1 };
}

const boardIn = makeQueueBoard(-37.5, 6.5, -8.8, '入库排队');
const boardQuay = makeQueueBoard(470, 24, -30, '装船排队');
boardIn.mesh.rotation.y = Math.PI / 2;
boardQuay.mesh.rotation.y = Math.PI / 2;

function drawBoard(b, count, active) {
  if (b.value === count && !active) return;
  b.value = count;
  const ctx = b.cv.getContext('2d');
  const W = b.cv.width, H = b.cv.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(3,14,24,0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = count > 0 ? 'rgba(255,92,138,0.85)' : 'rgba(0,229,255,0.5)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 40px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = 'rgba(150,235,255,0.95)';
  ctx.fillText(b.title, 256, 52);
  ctx.font = '700 86px "SFMono-Regular",Consolas,monospace';
  ctx.fillStyle = count > 0 ? '#FF5C8A' : '#6FF2C0';
  ctx.fillText(String(count), 256, 132);
  b.tex.needsUpdate = true;
}

// ==================== 31.3 DWS 扫码响应 ====================
let dwsLevel = 0;
const DWS_POS = new THREE.Vector3(-62, 1.5, 5.5);
const _wp = new THREE.Vector3();

function findStage(s, needle) {
  for (let k = 0; k < SHP.stages.length; k++) {
    if (SHP.stages[k].name === needle) return k;
  }
  return -1;
}

function updateShipments(dt, et) {
  let dwsHit = 0;
  let qIn = 0, qQuay = 0;
  // 先进先出：按进入等待的时刻排序，依次在站台后排开
  const waiting = shipments.filter(x => x.state && x.state.indexOf('排队') === 0);
  waiting.sort((a, b) => (a.waitSince || 0) - (b.waitSince || 0));
  const queueIndex = new Map();
  waiting.forEach((x, i) => queueIndex.set(x, i));

  for (let i = 0; i < shipments.length; i++) {
    const s = shipments[i];

    // 被设备抓着：位置完全由设备决定
    if (s.attach) {
      s.attach.obj.getWorldPosition(_wp);
      s.mesh.position.copy(_wp).add(s.attach.off);
      s.mesh.visible = true;
      s.dot.material.color.setHex(0xffb84d);
      continue;
    }

    // 找当前阶段
    let acc = 0, st = SHP.stages[SHP.stages.length - 1], local = 1;
    for (let k = 0; k < SHP.stages.length; k++) {
      if (s.t < acc + SHP.stages[k].dur) {
        st = SHP.stages[k];
        local = (s.t - acc) / SHP.stages[k].dur;
        break;
      }
      acc += SHP.stages[k].dur;
    }

    // —— 需要等设备的阶段
    if (st.waitFor) {
      if (!s.waitSince) s.waitSince = et;
      const qi = queueIndex.get(s) || 0;
      const pos = sampleKeys(st.keys, 0);
      // 按队列序号往后排，间隔 2.6 米
      const back = qi * 2.6;
      const along = st.waitFor === 'quay' ? [0, 0, 0] : [-back, 0, 0];
      s.mesh.position.set(pos.x + along[0], pos.y, pos.z + along[2]);
      s.mesh.visible = true;
      s.dot.material.color.setHex(0xff5c8a);
      s.state = st.name;
    s.waitSince = 0;
      if (st.waitFor === 'crane') { qIn++; requestCrane(s); }
      else if (st.waitFor === 'quay') { qQuay++; requestQuay(s); }
      else if (st.waitFor === 'agv') { qIn++; requestAGV(s); }
      if (typeof SIM !== 'undefined') {
        if (qi === 0) { SIM.stats.waitTotal += dt; SIM.stats.waitCount++; }
      }
      // 冻结时间（不推进）
      continue;
    }

    // —— 正常推进
    s.t += dt;
    if (s.t >= SHP.total) s.t -= SHP.total;

    acc = 0; st = SHP.stages[SHP.stages.length - 1]; local = 1;
    for (let k = 0; k < SHP.stages.length; k++) {
      if (s.t < acc + SHP.stages[k].dur) {
        st = SHP.stages[k];
        local = (s.t - acc) / SHP.stages[k].dur;
        break;
      }
      acc += SHP.stages[k].dur;
    }
    s.state = st.name;
    s.waitSince = 0;

    if (st.hidden) { s.mesh.visible = false; s.assignedTo = null; continue; }
    s.mesh.visible = true;

    const pos = sampleKeys(st.keys, local);
    s.mesh.position.set(pos.x, pos.y, pos.z);
    const pos2 = sampleKeys(st.keys, Math.min(1, local + 0.02));
    const dx = pos2.x - pos.x, dz = pos2.z - pos.z;
    if (Math.abs(dx) + Math.abs(dz) > 0.01) s.mesh.rotation.y = Math.atan2(dx, dz);

    const sc = st.shrink ? Math.max(0.05, 1 - local * 0.92) : 1;
    s.mesh.scale.setScalar(sc);
    s.dot.material.color.setHex(st.tint);

    const dd = s.mesh.position.distanceTo(DWS_POS);
    if (dd < 11) dwsHit = Math.max(dwsHit, 1 - dd / 11);
  }

  // 排队看板
  drawBoard(boardIn, qIn, false);
  drawBoard(boardQuay, qQuay, false);

  // DWS 扫描光强度
  dwsLevel += (dwsHit - dwsLevel) * Math.min(1, dt * 6);
  if (typeof ANIM.scan !== 'undefined' && ANIM.scan) {
    ANIM.scan.material.opacity = 0.08 + dwsLevel * 0.55;
    ANIM.scan.scale.y = 1 + dwsLevel * 0.35;
  }
}

// ==================== 32. 物流流向线 ====================
function flowLine(points, color) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const geo = new THREE.TubeGeometry(curve, 64, 0.5, 6, false);
  const mat = new THREE.MeshBasicMaterial({
    color: color, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  world.add(mesh);
  return mesh;
}

(function logisticsFlows() {
  flowLine([[-236, 6, 0], [-180, 8, 22], [-100, 6, 30], [-30, 4, 20], [-10, 3, 8]], 0x6ff2c0);
  flowLine([[90, 4, 8], [150, 9, 40], [266, 8, 58], [330, 7, 40], [400, 6, 20], [470, 5, 0]], 0x00e5ff);
  flowLine([[10, 4, 26], [0, 12, 70], [-6, 16, 130], [0, 10, 180], [0, 5, 205]], 0xffb84d);
})();

// ==================== 33. 园区指示塔 ====================
(function zoneBeacons() {
  const defs = [
    { x: -290, z: 0, c: 0x6ff2c0, h: 42 },
    { x: 0, z: 0, c: 0x00e5ff, h: 34 },
    { x: 420, z: 0, c: 0xffb84d, h: 46 },
    { x: 0, z: 220, c: 0xff5c8a, h: 30 }
  ];
  defs.forEach(d => {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.9, d.h, 8),
      new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    pole.position.y = d.h / 2;
    g.add(pole);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 12, 12),
      new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.position.y = d.h;
    g.add(glow);
    g.position.set(d.x, 0, d.z);
    world.add(g);
  });
})();
