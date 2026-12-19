
// ==================== 11. 相机控制器（轨道漫游）====================
// 用球坐标（半径 + 水平角 + 俯仰角）描述相机位置：
// 比直接存 xyz 更好控制，拖拽时只需要改两个角度。
// 全景距离随屏幕宽高比自适应：宽屏能装下整个园区，窄屏自动拉远
function fitOverviewRadius() {
  const aspect = Math.max(0.95, window.innerWidth / window.innerHeight);
  const need = 208;
  const r = need / (2 * Math.tan(23 * Math.PI / 180) * aspect);
  return Math.max(118, Math.min(250, r));
}
const FIT_R = fitOverviewRadius();
// 全域总览距离：按屏幕宽高比算出刚好装下整张园区地图的距离
function fitAllRadius() {
  const aspect = Math.max(0.95, window.innerWidth / window.innerHeight);
  const need = 1020;
  const r = need / (2 * Math.tan(23 * Math.PI / 180) * aspect);
  return Math.max(560, Math.min(1180, r));
}
const FIT_ALL = fitAllRadius();

const CAM = {
  target: new THREE.Vector3(0, 2.0, 2.0),
  theta: 0.66,          // 水平旋转角（弧度）
  phi: 1.04,            // 俯仰角（0=正上方，PI/2=水平）
  radius: FIT_R,
  // 平滑跟随的目标值
  tTarget: new THREE.Vector3(0, 2.0, 2.0),
  tTheta: 0.66, tPhi: 1.04, tRadius: FIT_R,
  vTheta: 0, vPhi: 0,
  dragging: false, panning: false,
  down: false, moved: false,
  lastX: 0, lastY: 0,
  enabled: true
};

const el = renderer.domElement;
el.style.touchAction = 'none';

// 键盘 WASD 平移（比右键拖拽顺手得多）
const KEYS = {};
window.addEventListener('keydown', e => {
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  KEYS[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
});
window.addEventListener('keyup', e => { KEYS[e.code] = false; });
window.addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; });

// WASD / 方向键平移观察点
function applyKeyboardPan(dt) {
  const spd = CAM.radius * 0.55 * dt;
  const fwd = new THREE.Vector3(-Math.sin(CAM.theta), 0, -Math.cos(CAM.theta));
  const right = new THREE.Vector3(Math.cos(CAM.theta), 0, -Math.sin(CAM.theta));
  let moved = false;
  if (KEYS['KeyW'] || KEYS['ArrowUp'])    { CAM.tTarget.addScaledVector(fwd, spd); moved = true; }
  if (KEYS['KeyS'] || KEYS['ArrowDown'])  { CAM.tTarget.addScaledVector(fwd, -spd); moved = true; }
  if (KEYS['KeyA'] || KEYS['ArrowLeft'])  { CAM.tTarget.addScaledVector(right, -spd); moved = true; }
  if (KEYS['KeyD'] || KEYS['ArrowRight']) { CAM.tTarget.addScaledVector(right, spd); moved = true; }
  if (KEYS['KeyQ']) { CAM.tTarget.y += spd; moved = true; }
  if (KEYS['KeyE']) { CAM.tTarget.y -= spd; moved = true; }
  if (moved) {
    CAM.tTarget.x = Math.max(-430, Math.min(730, CAM.tTarget.x));
    CAM.tTarget.z = Math.max(-170, Math.min(370, CAM.tTarget.z));
    CAM.tTarget.y = Math.max(0, Math.min(140, CAM.tTarget.y));
  }
}

function applyCamera() {
  const sp = Math.sin(CAM.phi), cp = Math.cos(CAM.phi);
  camera.position.set(
    CAM.target.x + CAM.radius * sp * Math.sin(CAM.theta),
    CAM.target.y + CAM.radius * cp,
    CAM.target.z + CAM.radius * sp * Math.cos(CAM.theta)
  );
  if (camera.position.y < 1.2) camera.position.y = 1.2;
  camera.lookAt(CAM.target);
}

// ---- 鼠标 ----
el.addEventListener('contextmenu', e => e.preventDefault());

el.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !e.isPrimary) return;   // 双指交给下面的捏合逻辑处理
  el.setPointerCapture(e.pointerId);
  CAM.down = true; CAM.moved = false;
  CAM.dragging = (e.button === 0 || e.button === 2);
  CAM.panning = false;
  CAM.lastX = e.clientX; CAM.lastY = e.clientY;
  CAM.vTheta = 0; CAM.vPhi = 0;
});

el.addEventListener('pointermove', e => {
  CAM.mx = e.clientX; CAM.my = e.clientY;
  if (!CAM.down) return;
  const dx = e.clientX - CAM.lastX;
  const dy = e.clientY - CAM.lastY;
  if (Math.abs(dx) + Math.abs(dy) > 3) CAM.moved = true;
  CAM.lastX = e.clientX; CAM.lastY = e.clientY;

  if (CAM.dragging) {
    CAM.tTheta -= dx * 0.0042;
    CAM.tPhi -= dy * 0.0034;
    CAM.tPhi = Math.max(0.16, Math.min(1.44, CAM.tPhi));
    CAM.vTheta = -dx * 0.0006;
    CAM.vPhi = -dy * 0.00045;
  } else if (CAM.panning) {
    // 平移：沿相机自身的右方向 / 上方向移动观察点
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
    const k = CAM.radius * 0.0016;
    CAM.tTarget.addScaledVector(right, -dx * k);
    CAM.tTarget.addScaledVector(up, dy * k);
    CAM.tTarget.y = Math.max(0, CAM.tTarget.y);
  }
});

window.addEventListener('pointerup', e => {
  if (CAM.down && !CAM.moved && e.button === 0) handlePick(e.clientX, e.clientY);
  CAM.down = false; CAM.dragging = false; CAM.panning = false;
});

el.addEventListener('wheel', e => {
  e.preventDefault();
  CAM.tRadius *= Math.exp(e.deltaY * 0.0011);
  CAM.tRadius = Math.max(12, Math.min(330, CAM.tRadius));
}, { passive: false });

// ---- 触摸：单指转、双指缩放 ----
let touchDist = 0;
el.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    touchDist = Math.hypot(dx, dy);
  }
}, { passive: true });

el.addEventListener('touchmove', e => {
  if (e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const d = Math.hypot(dx, dy);
    if (touchDist > 0) {
      CAM.tRadius *= touchDist / d;
      CAM.tRadius = Math.max(12, Math.min(330, CAM.tRadius));
    }
    touchDist = d;
    e.preventDefault();
  }
}, { passive: false });

// ---- 视角预设 ----
const VIEW_PRESETS = {
  // —— 配送中心
  overview:  { target: new THREE.Vector3(0, 2, 2), radius: FIT_R, theta: 0.66, phi: 1.04 },
  recv:      { target: new THREE.Vector3(-78, 4, 6), radius: 46, theta: -0.78, phi: 1.14 },
  rack:      { target: new THREE.Vector3(-14, 6, -9), radius: 64, theta: 1.10, phi: 1.14 },
  crane:     { target: new THREE.Vector3(-14, 5, -12.7), radius: 30, theta: 1.62, phi: 1.12 },
  line:      { target: new THREE.Vector3(38, 3, 3), radius: 42, theta: 0.96, phi: 1.18 },
  ship:      { target: new THREE.Vector3(78, 4, 5), radius: 48, theta: 0.92, phi: 1.16 },
  agv:       { target: new THREE.Vector3(-4, 3, 10), radius: 62, theta: 0.74, phi: 1.18 },
  pack:      { target: new THREE.Vector3(62, 3, -4), radius: 30, theta: 1.15, phi: 1.16 },
  // —— 港口码头
  port:      { target: new THREE.Vector3(400, 8, 0), radius: 240, theta: 1.02, phi: 1.14 },
  portcrane: { target: new THREE.Vector3(470, 20, 0), radius: 105, theta: 1.16, phi: 1.24 },
  yard:      { target: new THREE.Vector3(380, 6, 0), radius: 120, theta: 0.95, phi: 1.10 },
  // —— 冷链仓
  cold:      { target: new THREE.Vector3(-286, 8, 0), radius: 148, theta: 1.05, phi: 1.18 },
  // —— 末端配送
  last:      { target: new THREE.Vector3(-4, 3, 196), radius: 92, theta: 2.42, phi: 1.20 },
  // —— 运输干线
  road:      { target: new THREE.Vector3(100, 6, 55), radius: 240, theta: 0.72, phi: 1.05 },
  gate:      { target: new THREE.Vector3(50, 5, 55), radius: 46, theta: 3.6, phi: 1.16 },
  // —— 全域总览（四个园区同屏）
  all:       { target: new THREE.Vector3(110, 0, 95), radius: FIT_ALL, theta: 0.86, phi: 0.74 }
};

function goView(name) {
  const v = VIEW_PRESETS[name];
  if (!v) return;
  CAM.tTarget.copy(v.target);

  CAM.tRadius = v.radius;
  // 选择最近的等价角度，避免相机绕远路
  let dTheta = v.theta - CAM.tTheta;
  while (dTheta > Math.PI) dTheta -= Math.PI * 2;
  while (dTheta < -Math.PI) dTheta += Math.PI * 2;
  CAM.tTheta = CAM.tTheta + dTheta;
  CAM.tPhi = v.phi;
  CAM.vTheta = 0; CAM.vPhi = 0;
}

function focusOnBox(box3, dist) {
  const c = box3.getCenter(new THREE.Vector3());
  const d = dist || Math.max(16, box3.getSize(new THREE.Vector3()).length() * 1.25);
  // 观察点向右让一点，设备就会显示在画面偏左——给右侧的设备档案卡腾出位置
  const right = new THREE.Vector3(Math.cos(CAM.tTheta), 0, -Math.sin(CAM.tTheta));
  CAM.tTarget.copy(c).addScaledVector(right, d * 0.20);
  CAM.tTarget.y = Math.max(1.2, CAM.tTarget.y - d * 0.06);
  CAM.tRadius = d;
}

// ==================== 12. 射线拾取 ====================
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let hovered = null;
let hoverLabelEl = document.getElementById('hoverLabel');

// 每个设备配一个线框包围盒，作为悬停高亮
const helpers = {};
Object.keys(devices).forEach(k => {
  const h = new THREE.BoxHelper(devices[k], 0x00e5ff);
  h.material.transparent = true;
  h.material.opacity = 0.9;
  h.visible = false;
  h.material.depthTest = false;
  h.renderOrder = 999;
  scene.add(h);
  helpers[k] = h;
});

function pickAt(cx, cy) {
  const rect = el.getBoundingClientRect();
  ndc.x = ((cx - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((cy - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(pickList, true);
  if (!hits.length) return null;
  let o = hits[0].object;
  while (o && !o.userData.devKey) o = o.parent;
  return o ? o.userData.devKey : null;
}

function updateHover() {
  if (CAM.down || CAM.mx == null) return;
  const key = pickAt(CAM.mx, CAM.my);
  if (key !== hovered) {
    if (hovered && helpers[hovered]) helpers[hovered].visible = false;
    hovered = key;
    if (key && helpers[key]) { helpers[key].visible = true; helpers[key].update(); }
    el.style.cursor = key ? 'pointer' : 'grab';
    if (key) {
      hoverLabelEl.textContent = INFO[key] ? INFO[key].title : key;
      hoverLabelEl.classList.add('on');
    } else {
      hoverLabelEl.classList.remove('on');
    }
  }
  if (hovered && helpers[hovered]) helpers[hovered].update();
  if (key) {
    hoverLabelEl.style.left = CAM.mx + 'px';
    hoverLabelEl.style.top = CAM.my + 'px';
  }
}
function handlePick(cx, cy) {
  const key = pickAt(cx, cy);
  if (key) {
    showInfo(key);
    focusDevice(key);
  } else {
    closeInfo();
  }
}
