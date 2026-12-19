
// ==================== 30. 跨园区干线调度 ====================
// 一辆卡车把货从"配送中心发货月台"经园区大门、主干道、港口匝道，
// 一直开到"集装箱堆场"卸货，再原路返回——这是四个园区真正连起来的地方。
function RouteVehicle(points, speed) {
  this.pts = points.map(p => new THREE.Vector3(p[0], 0, p[1]));
  this.segs = [];
  this.total = 0;
  for (let i = 0; i < this.pts.length - 1; i++) {
    const a = this.pts[i], b = this.pts[i + 1];
    const len = a.distanceTo(b);
    this.segs.push({ a: a, b: b, len: len, s0: this.total });
    this.total += len;
  }
  this.d = 0;
  this.speed = speed;
  this.dir = 1;
  this.wait = 0;
  this.loaded = true;
}

RouteVehicle.prototype.update = function (dt, obj) {
  if (this.wait > 0) { this.wait -= dt; return; }
  this.d += this.speed * dt * this.dir;
  if (this.d >= this.total) { this.d = this.total; this.dir = -1; this.wait = 5.0; this.loaded = false; }
  if (this.d <= 0) { this.d = 0; this.dir = 1; this.wait = 3.5; this.loaded = true; }

  let seg = this.segs[0];
  for (let i = 0; i < this.segs.length; i++) {
    const s = this.segs[i];
    if (this.d >= s.s0 && this.d <= s.s0 + s.len) { seg = s; break; }
  }
  const t = Math.min(1, Math.max(0, (this.d - seg.s0) / Math.max(0.01, seg.len)));
  const px = seg.a.x + (seg.b.x - seg.a.x) * t;
  const pz = seg.a.z + (seg.b.z - seg.a.z) * t;
  obj.position.set(px, 0, pz);

  const dx = (seg.b.x - seg.a.x) * this.dir;
  const dz = (seg.b.z - seg.a.z) * this.dir;
  if (Math.abs(dx) + Math.abs(dz) > 0.001) {
    obj.rotation.y = Math.atan2(dz, -dx);
  }
};

const dispatchTrucks = [];
(function buildDispatch() {
  const routes = [
    [[85, 4], [85, 30], [88, 56], [150, 60], [266, 60], [266, 26], [266, 2], [300, 0], [345, -16]],
    [[78, 11], [78, 34], [94, 58], [160, 60], [266, 60], [266, 26], [266, 2], [316, 6], [352, 12]]
  ];
  for (let i = 0; i < routes.length; i++) {
    const g = buildTruck(0, 0, 1, [0x4c5f70, 0x5d7080][i], world);
    const rv = new RouteVehicle(routes[i], 10 + i * 2);
    rv.d = i * 90;
    dispatchTrucks.push({ obj: g, route: rv });
    // 挂车上的集装箱
    const box1 = new THREE.Mesh(
      new THREE.BoxGeometry(9, 2.5, 2.3),
      new THREE.MeshStandardMaterial({ color: containerColors[i === 0 ? 1 : 3], roughness: 0.72, metalness: 0.45 })
    );
    box1.position.set(0.4, 2.1, 0);
    g.add(box1);
    g.userData.cargo = box1;
  }
})();

// 港口堆场里"待装船"的箱子（卡车卸货后从这里被岸桥吊走）
(function yardStaging() {
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 2.6, 2.44),
      new THREE.MeshStandardMaterial({ color: containerColors[i % containerColors.length], roughness: 0.72, metalness: 0.45 })
    );
    c.position.set(300 + i * 13.5, 1.86, 14);
    c.castShadow = true;
    portGroup.add(c);
  }
})();

// 岸桥取箱点的引导地标
(function craneMark() {
  for (let i = -1; i <= 1; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 3),
      new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.18, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(470, 0.58, i * 55);
    portGroup.add(m);
  }
})();
