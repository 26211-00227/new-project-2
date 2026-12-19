
// ==================== 39. 运行参数（滑块）+ 产能统计 ====================
// 这三个滑块是"数字孪生"真正值钱的地方：改参数 → 立刻看到排队和产能变化
const SIM = {
  agvCount: 8,
  speedMul: 1.0,
  orderMul: 1.0,
  stats: { crane: [0, 0], quay: [0, 0, 0], agv: [0, 0, 0, 0, 0, 0, 0, 0], waitTotal: 0, waitCount: 0 }
};

const elAgv = document.getElementById('sAgv');
const elSpeed = document.getElementById('sSpeed');
const elOrder = document.getElementById('sOrder');
const vAgv = document.getElementById('vAgv');
const vSpeed = document.getElementById('vSpeed');
const vOrder = document.getElementById('vOrder');
const statBox = document.getElementById('statBox');

function applyAgvCount(n) {
  SIM.agvCount = n;
  for (let i = 0; i < agvs.length; i++) {
    const on = i < n;
    agvs[i].group.visible = on;
    agvs[i].online = on;
  }
}

elAgv.addEventListener('input', () => {
  vAgv.textContent = elAgv.value;
  applyAgvCount(parseInt(elAgv.value, 10));
});
elSpeed.addEventListener('input', () => {
  SIM.speedMul = parseInt(elSpeed.value, 10) / 100;
  vSpeed.textContent = elSpeed.value + '%';
});
elOrder.addEventListener('input', () => {
  SIM.orderMul = parseInt(elOrder.value, 10) / 100;
  vOrder.textContent = elOrder.value + '%';
});

applyAgvCount(8);

// ---- 产能统计刷新
let statTimer = 0;
function updateStats(dt) {
  statTimer += dt;
  if (statTimer < 1) return;
  statTimer = 0;

  const c1 = SIM.stats.crane[0], c2 = SIM.stats.crane[1];
  const q = SIM.stats.quay;
  const avgWait = SIM.stats.waitCount ? (SIM.stats.waitTotal / SIM.stats.waitCount).toFixed(1) : '0.0';

  // 找当前瓶颈：哪一处排队最长
  let qIn = 0, qQuay = 0;
  for (let i = 0; i < shipments.length; i++) {
    const s = shipments[i];
    if (s.state === '排队等堆垛机' || s.state === '排队等 AGV') qIn++;
    if (s.state === '排队等岸桥') qQuay++;
  }
  const bottleneck = qIn >= qQuay ? '入库（等堆垛机/AGV）' : '装船（等岸桥）';
  const hot = (qIn + qQuay) >= 3;

  statBox.innerHTML =
    '堆垛机 SC-01 <em>' + c1 + '</em> 托　SC-02 <em>' + c2 + '</em> 托<br>' +
    '岸桥 QC-01/02/03 <em>' + q[0] + ' / ' + q[1] + ' / ' + q[2] + '</em> 箱<br>' +
    'AGV 累计 <em>' + SIM.stats.agv.reduce((a, b) => a + b, 0) + '</em> 趟<br>' +
    '平均等待 <em>' + avgWait + '</em> s<br>' +
    '当前瓶颈 <span class="' + (hot ? 'hot' : '') + '">' + (hot ? bottleneck : '无明显积压') + '</span>';
}
