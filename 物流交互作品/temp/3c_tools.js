
// ==================== 40. 点货追踪 ====================
// 点中任意一票货，相机跟着它走完全程
var tracked = null;
const _tp = new THREE.Vector3();

function pickShipment(cx, cy) {
  const rect = renderer.domElement.getBoundingClientRect();
  const ndcX = ((cx - rect.left) / rect.width) * 2 - 1;
  const ndcY = -((cy - rect.top) / rect.height) * 2 + 1;
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
  let best = null, bestD = 1e9;
  for (let i = 0; i < shipments.length; i++) {
    const s = shipments[i];
    if (!s.mesh.visible) continue;
    const hits = ray.intersectObject(s.mesh, true);
    if (hits.length && hits[0].distance < bestD) { bestD = hits[0].distance; best = s; }
  }
  return best;
}

function setTrack(s) {
  tracked = s;
  const bar = document.getElementById('trackBar');
  if (!bar) return;
  if (s) bar.classList.add('on'); else bar.classList.remove('on');
}

function updateTrack(dt) {
  if (!tracked) return;
  tracked.mesh.getWorldPosition(_tp);
  CAM.tTarget.lerp(_tp, Math.min(1, dt * 3.2));
  CAM.tRadius = Math.max(14, Math.min(CAM.tRadius, 26));
  const bar = document.getElementById('trackBar');
  if (bar) {
    bar.innerHTML = '<b>' + tracked.id + '</b>　' + (tracked.state || '—') +
      '　<span class="tk-hint">按 Esc 或再点一次取消</span>';
  }
}

// ==================== 41. 自动巡游 ====================
const TOUR = [
  { view: 'recv', wait: 7 }, { view: 'rack', wait: 7 }, { view: 'crane', wait: 6 },
  { view: 'line', wait: 7 }, { view: 'pack', wait: 6 }, { view: 'ship', wait: 6 },
  { view: 'agv', wait: 6 }, { view: 'cold', wait: 6 }, { view: 'port', wait: 7 },
  { view: 'portcrane', wait: 6 }, { view: 'last', wait: 6 }, { view: 'all', wait: 9 }
];
var tourIdx = -1, tourTimer = 0, tourOn = false;

function startTour() {
  tourOn = true; tourIdx = -1; tourTimer = 0;
  const b = document.getElementById('btnTour');
  if (b) { b.classList.add('on'); b.textContent = '⏸ 停止巡游'; }
  closeInfo();
  setTrack(null);
}
function stopTour() {
  tourOn = false;
  const b = document.getElementById('btnTour');
  if (b) { b.classList.remove('on'); b.textContent = '▶ 自动巡游'; }
}
function updateTour(dt) {
  if (!tourOn) return;
  tourTimer -= dt;
  if (tourIdx < 0 || tourTimer <= 0) {
    tourIdx = (tourIdx + 1) % TOUR.length;
    const step = TOUR[tourIdx];
    goView(step.view);
    tourTimer = step.wait;
  }
}

// ==================== 42. 小地图 ====================
const miniCv = document.getElementById('miniCanvas');
const miniCtx = miniCv ? miniCv.getContext('2d') : null;
const MINI = { x0: -420, x1: 660, z0: -160, z1: 340 };

function worldToMini(x, z) {
  const w = miniCv.width, h = miniCv.height;
  return {
    x: (x - MINI.x0) / (MINI.x1 - MINI.x0) * w,
    y: (z - MINI.z0) / (MINI.z1 - MINI.z0) * h
  };
}

var miniTimer = 0;
function updateMini(dt) {
  if (!miniCtx) return;
  miniTimer += dt;
  if (miniTimer < 0.15) return;
  miniTimer = 0;

  const w = miniCv.width, h = miniCv.height;
  const ctx = miniCtx;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(3,12,20,0.9)';
  ctx.fillRect(0, 0, w, h);

  const zones = [
    { x: -140, z: 0, w: 90, h: 80, c: '#6ff2c0' },
    { x: 30, z: 0, w: 210, h: 110, c: '#00e5ff' },
    { x: 420, z: 0, w: 250, h: 200, c: '#ffb84d' },
    { x: 0, z: 220, w: 200, h: 150, c: '#ff5c8a' }
  ];
  zones.forEach(z => {
    const a = worldToMini(z.x - z.w / 2, z.z - z.h / 2);
    const b = worldToMini(z.x + z.w / 2, z.z + z.h / 2);
    ctx.globalAlpha = 0.45; ctx.strokeStyle = z.c; ctx.lineWidth = 1;
    ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.globalAlpha = 0.09; ctx.fillStyle = z.c;
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.globalAlpha = 1;
  });

  ctx.strokeStyle = 'rgba(90,140,170,0.5)';
  ctx.lineWidth = 1.5;
  let p1 = worldToMini(-380, 60), p2 = worldToMini(580, 60);
  ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  p1 = worldToMini(0, 60); p2 = worldToMini(0, 190);
  ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

  for (let i = 0; i < shipments.length; i++) {
    const s = shipments[i];
    if (!s.mesh.visible) continue;
    const p = worldToMini(s.mesh.position.x, s.mesh.position.z);
    ctx.fillStyle = tracked === s ? '#ffffff' : '#7fe8ff';
    ctx.beginPath(); ctx.arc(p.x, p.y, tracked === s ? 2.2 : 1.3, 0, Math.PI * 2); ctx.fill();
  }

  const cp = worldToMini(camera.position.x, camera.position.z);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(cp.x, cp.y, 3.2, 0, Math.PI * 2); ctx.stroke();
  const tp = worldToMini(CAM.target.x, CAM.target.z);
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.moveTo(cp.x, cp.y); ctx.lineTo(tp.x, tp.y); ctx.stroke();
  ctx.globalAlpha = 1;

  if (tracked && tracked.mesh.visible) {
    const p = worldToMini(tracked.mesh.position.x, tracked.mesh.position.z);
    ctx.strokeStyle = '#ff5c8a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.stroke();
  }
}

// ==================== 43. 流程讲解模式 ====================
const GUIDE_STEPS = [
  { view: 'recv', title: '① 到货卸车', text: '三辆货车倒车靠台，车尾抵住防撞垫。月台高 1.15 米，正好和车厢底板齐平——叉车可以直接开进车厢，不用做升降。卸下来的托盘先码在月台上，再送上辊道。' },
  { view: 'recv', title: '② DWS 扫码识别', text: '托盘经过门架时，顶部三台相机扫码读单号，两侧光幕量长宽高，台面同时称重。三样数据一起进系统，用来算运费、选箱型、定分拣去向。' },
  { view: 'rack', title: '③ 入库上架', text: 'AGV 在收货线下线口接货，沿导引线开到立体库西端。堆垛机开过来，载货台降到站台高度，把托盘叉起来送到货位——392 个货位，7 层高。' },
  { view: 'crane', title: '④ 巷道堆垛机', text: '每条巷道一台，三个动作同时做：沿巷道行走、载货台升降、货叉伸缩。三轴一配合，几秒就能把托盘送到第 7 层第 14 列。' },
  { view: 'line', title: '⑤ 出库分拣', text: '订单来了，堆垛机把货取到东端出库站台。出库 AGV 顶起托盘送到分拣线，拆托后单件上主线，进入交叉带分拣机。' },
  { view: 'line', title: '⑥ 交叉带分拣', text: '16 台小车首尾相连，每台上有一小段可横向转动的皮带。包裹到格口，皮带一转就把它甩进滑槽。8 个格口对应 8 个流向。' },
  { view: 'pack', title: '⑦ 复核打包', text: '分拣下来的货按订单合并，人工扫码逐件复核（防错发），再装箱、封箱、贴单。这一环是发货前最后一道质量关。' },
  { view: 'ship', title: '⑧ 装车发运', text: '打好托的货推到月台按线路装车。装车顺序有讲究：后送的先装、靠里的先装，沿途卸货才不用翻箱。' },
  { view: 'road', title: '⑨ 干线运输', text: '干线卡车从园区大门出发，过地磅、上主干道，一路开到港口。运输是整个物流成本里最大的一块，约占 50%。' },
  { view: 'port', title: '⑩ 港口装船', text: '集卡把箱拉到岸边，岸桥小车移到正上方，吊具降下来抓箱、提升、横移到船侧。出口货物就在这里离开国境。' },
  { view: 'cold', title: '⑪ 冷链仓', text: '另一条线：整个仓库是一台大冰箱，-18℃ 冷冻区靠厚保温板和屋顶制冷机组维持。冷链最怕断链，全程要有温度记录。' },
  { view: 'last', title: '⑫ 末端配送', text: '最后几公里：驿站、快递柜、无人配送车、无人机。末端是整条链成本最高、体验最敏感的一段。' }
];
var guideIdx = 0;

function renderGuide() {
  const s = GUIDE_STEPS[guideIdx];
  document.getElementById('guideStep').textContent = (guideIdx + 1) + ' / ' + GUIDE_STEPS.length;
  document.getElementById('guideTitle').textContent = s.title;
  document.getElementById('guideText').textContent = s.text;
  goView(s.view);
}
function openGuide() {
  document.getElementById('guide').classList.add('on');
  stopTour();
  setTrack(null);
  guideIdx = 0;
  renderGuide();
}
function closeGuide() {
  document.getElementById('guide').classList.remove('on');
}

// ==================== 44. 导出作业日报 ====================
function exportReport() {
  const W = 1400, H = 900;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');

  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#050d16');
  grd.addColorStop(1, '#02121c');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  try {
    const src = renderer.domElement;
    ctx.globalAlpha = 0.72;
    ctx.drawImage(src, 0, 120, W, W * src.height / src.width);
    ctx.globalAlpha = 1;
  } catch (e) { }

  ctx.fillStyle = 'rgba(3,14,24,0.94)';
  ctx.fillRect(0, 0, W, 120);
  ctx.fillStyle = '#8BF2FF';
  ctx.font = '600 38px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('智能仓储中心 · 作业日报', 48, 62);
  ctx.font = '18px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = 'rgba(120,200,225,0.8)';
  const d = new Date();
  ctx.fillText(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0') + '  ' +
    String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), 48, 96);

  const px = 48, py = H - 330, pw = W - 96, ph = 280;
  ctx.fillStyle = 'rgba(3,14,24,0.94)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(0,229,255,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px, py, pw, ph);

  const c1 = SIM.stats.crane[0] || 0, c2 = SIM.stats.crane[1] || 0;
  const q = SIM.stats.quay;
  const agvTotal = SIM.stats.agv.reduce((a, b) => a + b, 0);
  let qIn = 0, qQuay = 0;
  for (let i = 0; i < shipments.length; i++) {
    const stt = shipments[i].state || '';
    if (stt.indexOf('排队') === 0) {
      if (stt === '排队等岸桥') qQuay++; else qIn++;
    }
  }

  ctx.font = '600 24px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = '#7FE8FF';
  ctx.fillText('设备作业统计', px + 28, py + 46);

  const rows = [
    ['堆垛机 SC-01 / SC-02', c1 + ' 托 / ' + c2 + ' 托'],
    ['岸桥 QC-01/02/03', q[0] + ' / ' + q[1] + ' / ' + q[2] + ' 箱'],
    ['AGV 累计运输', agvTotal + ' 趟'],
    ['在线车辆', (typeof SIM !== 'undefined' ? SIM.agvCount : 8) + ' 台'],
    ['当前入库排队', qIn + ' 票'],
    ['当前装船排队', qQuay + ' 票'],
    ['库存货位数', RACK.total + ' 个']
  ];
  rows.forEach((r, i) => {
    const y = py + 92 + i * 27;
    ctx.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = 'rgba(140,190,215,0.9)';
    ctx.fillText(r[0], px + 28, y);
    ctx.fillStyle = '#EAF8FF';
    ctx.font = '600 20px "SFMono-Regular",Consolas,monospace';
    ctx.fillText(r[1], px + 420, y);
  });

  ctx.font = '15px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = 'rgba(100,150,175,0.75)';
  ctx.fillText('物流技术工程 · 数字孪生沙盘 · 数据为演示模拟值', px + 28, py + ph - 22);

  const a = document.createElement('a');
  a.href = cv.toDataURL('image/png');
  a.download = '物流作业日报_' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ==================== 45. 工具绑定 ====================
(function bindTools() {
  const btnTour = document.getElementById('btnTour');
  const btnGuide = document.getElementById('btnGuide');
  const btnExport = document.getElementById('btnExport');
  if (btnTour) btnTour.addEventListener('click', function () { if (tourOn) stopTour(); else startTour(); });
  if (btnGuide) btnGuide.addEventListener('click', openGuide);
  if (btnExport) btnExport.addEventListener('click', exportReport);

  const gp = document.getElementById('guidePrev');
  const gn = document.getElementById('guideNext');
  const ge = document.getElementById('guideExit');
  if (gp) gp.addEventListener('click', function () { guideIdx = (guideIdx - 1 + GUIDE_STEPS.length) % GUIDE_STEPS.length; renderGuide(); });
  if (gn) gn.addEventListener('click', function () { guideIdx = (guideIdx + 1) % GUIDE_STEPS.length; renderGuide(); });
  if (ge) ge.addEventListener('click', closeGuide);

  renderer.domElement.addEventListener('pointerup', function (e) {
    if (CAM.moved) return;
    if (e.button !== 0) return;
    const s = pickShipment(e.clientX, e.clientY);
    if (s) setTrack(s === tracked ? null : s);
    else if (tracked) setTrack(null);
  });
})();

})();
