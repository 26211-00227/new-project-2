const T = THREE,
  stage = $("#stage"),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-60, 60, 40, -40, 0.1, 650),
  sun = new T.DirectionalLight(0xfff6eb, 2.13),
  sky = new T.HemisphereLight(0xf8fbff, 0xc9dfff, 1.86);
scene.background = new T.Color(0xc1d7ea);
scene.add(sky, sun);
sun.position.set(-50, 85, 38);
Object.assign(sun.shadow.camera, {
  left: -74,
  right: 74,
  top: 74,
  bottom: -74,
  near: 0.5,
  far: 225,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.045;
sun.shadow.bias = -0.00008;
sun.castShadow = true;
let renderer = getRenderer();
stage.append(renderer.domElement);
document
  .querySelector("main")
  .insertAdjacentHTML(
    "beforeend",
    btn(
      "changeMode()",
      "Rotate3d",
      can3d && lite ? "开启 3D" : "轻量视图",
      "litebtn float",
    ),
  );
let parkTick, whTick;
const cars = [],
  unit = new T.BoxGeometry();
function initModel() {
  if (parkTick) return;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  parkTick = park(scene);
  whTick = warehouse(scene);
  for (let i = 0; i < 8; i++) {
    const car = new T.Group();
    scene.add(car);
    cars.push(car);
    function part(x, y, z, w, h, d, color, lit = true) {
      const mesh = new T.Mesh(
        unit,
        new (lit ? T.MeshLambertMaterial : T.MeshBasicMaterial)({ color }),
      );
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      car.add(mesh);
      return mesh;
    }
    part(0, 0.055, 0, 3.1, 0.05, 1.95, 0x526071);
    part(0, 0.34, 0, 3.15, 0.5, 1.97, 0x1a2c42);
    part(0, 0.67, 0, 3.18, 0.5, 2, 0xffa00a);
    part(0, 0.94, 0, 2.67, 0.12, 1.76, 0x364454);
    for (let s of [-1, 1]) {
      part(s * 1.3, 0.77, 0, 0.3, 0.42, 2.04, 0x263441);
      part(s * 1.6, 0.51, 0, 0.05, 0.16, 1.5, 0x26ffdf, false);
    }
    const cargo = new T.Group();
    car.add(cargo);
    car.cargo = cargo;
    for (let p of [
      part(0, 1.08, 0, 2.42, 0.16, 1.8, 0xae7140),
      part(0, 1.68, 0, 2.2, 1.1, 1.68, 0xf3b775),
      part(0, 1.7, 0, 0.24, 1.1, 1.7, 0xffe2aa),
      part(0.55, 1.7, 0.85, 0.52, 0.32, 0.02, 0xffffff),
    ])
      cargo.add(p);
  }
}
if (!lite) initModel();
let path = new T.Group();
scene.add(path);
path.visible = false;
for (let j = -32; j <= 32; j += 2)
  for (let z of [8.2, 10.8]) {
    let m = new T.Mesh(
      unit,
      new T.MeshBasicMaterial({ color: z === 8.2 ? 0x1468ff : 0x08bd94 }),
    );
    m.scale.set(1.6, 0.06, 0.36);
    m.position.set(j, 0.11, z);
    path.add(m);
  }
let tourClock = 0,
  W,
  H,
  angle = -0.44,
  elev = 0.655,
  cx = 0,
  cz = 2,
  span = 98,
  target = [0, 2, 98, -0.44, 0.655],
  night = false,
  last = performance.now(),
  frac = 0,
  showLabels = true;
const positions = [
  [0, 0, 2],
  [-31, 2, 6],
  [-4, 10, -6],
  [29, 3, -7],
  [31, 1, 18],
  [4, 1, 10],
];
const views = [
  target.slice(),
  [-30, 4, 43, -0.37, 0.67],
  [-2, -5, 50, -0.28, 0.53],
  [29, -5, 40, 0.52, 0.74],
  [29, 18, 44, -0.47, 0.67],
  [2, 8, 44, -0.18, 0.46],
];
function resize() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.setSize(W, H);
}
resize();
window.addEventListener("resize", resize);
function focusZone(i, keep = false) {
  if (!keep) {
    journey = false;
    auto = false;
    tool(2, false);
  }
  view = i;
  target = views[i].slice();
  all(".dock button").forEach((b, n) => b.classList.toggle("chosen", i === n));
}
function tool(n, v) {
  all(".tools button")[n].classList.toggle("on", v);
}
function toggleLabels() {
  tool(0, (showLabels = !showLabels));
  $("#labels").hidden = !showLabels;
}
function togglePath() {
  tool(1, (path.visible = !path.visible));
  if (path.visible) toast("蓝色为去程，绿色为返程");
}
function toggleAuto() {
  journey = false;
  tool(2, (auto = !auto));
  if (auto && !lite) {
    target[2] = 98;
    target[0] = 0;
    target[1] = 2;
  }
}
function daynight() {
  night = !night;
  sky.intensity = night ? 0.79 : 1.86;
  sky.color.set(night ? 0x819fea : 0xf8fbff);
  sun.intensity = night ? 0.44 : 2.13;
  $(".weather").innerHTML =
    icon(night ? "Moon" : "Sun") + (night ? "夜间" : "晴天");
}
function capture() {
  let a = document.createElement("a");
  a.download = "智链港-" + time + ".png";
  a.href = renderer.domElement.toDataURL();
  a.click();
}
function zoom(f) {
  target[2] = Math.min(
    lite ? views[view][2] : 178,
    Math.max(17, target[2] / f),
  );
}
const pointers = new Map();
stage.oncontextmenu = (e) => e.preventDefault();
stage.onpointerdown = (e) => {
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, e);
  auto = false;
  tool(2, false);
};
stage.onpointerup = stage.onpointercancel = (e) => pointers.delete(e.pointerId);
stage.onpointermove = (e) => {
  let prev = pointers.get(e.pointerId);
  if (!prev) return;
  let x = e.clientX - prev.clientX,
    y = e.clientY - prev.clientY;
  if (pointers.size === 2) {
    const other = [...pointers.values()].find(
        (p) => p.pointerId !== e.pointerId,
      ),
      dist = (p) =>
        Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    zoom((dist(e) + 1) / (dist(prev) + 1));
  } else if (lite || e.buttons === 2 || e.shiftKey) {
    let s = span / W;
    target[0] -= s * (x * Math.cos(angle) + y * Math.sin(angle));
    target[1] -= s * (y * Math.cos(angle) - x * Math.sin(angle));
  } else {
    target[3] -= x * 0.005;
    target[4] = Math.min(1.51, Math.max(0.26, target[4] + y * 0.005));
  }
  pointers.set(e.pointerId, e);
};
stage.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.0013));
};
window.onkeydown = (e) => {
  if ($("dialog[open]") || $("iframe")) return;
  if (e.code === "Space" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    pauseRun();
  }
  if (/^[1-5]$/.test(e.key)) focusZone(+e.key - 1);
};
for (let i = 1; i <= 5; i++) {
  $("#labels").insertAdjacentHTML(
    "beforeend",
    btn("teach(" + zids.indexOf(i) + ")", symbols[i], zones[i], "pin"),
  );
  let el = $("#labels").lastChild;
  el.style.setProperty("--c", colors[i]);
}
const pins = all(".pin");
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(2, (now - last) / 1000);
  last = now;
  if ($("iframe")) return;
  if (running) {
    frac += dt * speed;
    if (frac >= 1) {
      while (frac >= 1) {
        tick();
        frac--;
      }
      refresh();
    }
  }
  if (!lite) {
    let t = time + frac;
    parkTick(t);
    whTick(t);
    let count = Math.max(caps[1], busy(1));
    cars.forEach((m, i) => {
      m.visible = i < count;
      let s = ((t / 48 + i / count) % 1) * 148;
      const back = s >= 74,
        u = s % 74,
        k = back ? -1 : 1,
        r = Math.max(0, ((u - 70) * Math.PI) / 4);
      m.cargo.visible = !back && u < 70 && busy(1) > 0;
      m.position.set(
        k * (Math.min(u, 70) - 35 + 1.3 * Math.sin(r)),
        0,
        9.5 - k * 1.3 * Math.cos(r),
      );
      m.rotation.y = (back ? Math.PI : 0) - r;
    });
  }
  if (auto) {
    if (!lite) target[3] += dt * 0.12;
    else if ((tourClock += dt) > 4) {
      tourClock = 0;
      focusZone((view + 1) % 6, true);
    }
  }
  let f = lite ? 1 : 1 - Math.exp(-dt * 6);
  cx += (target[0] - cx) * f;
  cz += (target[1] - cz) * f;
  span += (target[2] - span) * f;
  angle += (target[3] - angle) * f;
  elev += (target[4] - elev) * f;
  let margin = marginNow(),
    width = span * Math.max(W / (W - margin - 48), (W / H) * 0.74),
    offset = ((margin - 24) * width) / W / 2;
  if (lite) {
    width = Math.min(width, span * 1.286 * Math.min(1, (W / H) * 0.625));
    offset = (W * 0.089 * width) / W;
    const [x, z, base] = views[view],
      dx = cx - x,
      dz = cz - z,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const limX = Math.max(0, ((base * 1600) / 1243 - width) / 2),
      limY = Math.max(
        0,
        (((base * 1000) / 1243 - (width * H) / W) * 0.47) / Math.sin(elev),
      );
    const a = Math.min(limX, Math.max(-limX, dx * c - dz * s)),
      b = Math.min(limY, Math.max(-limY, dx * s + dz * c));
    cx = target[0] = x + a * c + b * s;
    cz = target[1] = z - a * s + b * c;
  }
  cam.left = -width / 2 - offset;
  cam.right = width / 2 - offset;
  cam.top = ((width * H) / W) * 0.47;
  cam.bottom = cam.top - (width * H) / W;
  cam.position.set(
    cx + 180 * Math.sin(angle) * Math.cos(elev),
    3 + 180 * Math.sin(elev),
    cz + 180 * Math.cos(angle) * Math.cos(elev),
  );
  cam.lookAt(cx, 3, cz);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  const occupied = [];
  for (let i = 0; i < 5; i++) {
    let el = pins[i],
      pt = new T.Vector3(...positions[i + 1]).project(cam),
      x = ((pt.x + 1) * W) / 2,
      y = ((1 - pt.y) * H) / 2,
      h = W < 700 ? 25 : [54, 60, 55, 45, 44][i];
    el.style.left = x + "px";
    el.style.top = y - h + "px";
    el.style.setProperty("--h", h + "px");
    el.classList.toggle(
      "tracking",
      !!tracked && active(tracked) && i + 1 === zids[tracked.s],
    );
    let hide =
      x < margin + 60 ||
      x > W - 65 ||
      y < h + 48 ||
      y > H - 70 ||
      (view && view !== i + 1) ||
      occupied.some(([a, b]) => Math.abs(a - x) < 118 && Math.abs(b - y) < 70);
    el.style.display = hide ? "none" : "flex";
    if (!hide) occupied.push([x, y]);
  }
  renderer.render(scene, cam);
}
requestAnimationFrame(frame);
