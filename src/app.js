const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
function icon(k, n = 20) {
  return (
    '<svg width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    icons[k]
      .map(
        ([tag, a]) =>
          "<" +
          tag +
          " " +
          Object.entries(a)
            .map(([k, v]) => k + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
function btn(action, i, label = "", cls = "", title = label) {
  return (
    '<button class="' +
    cls +
    '" title="' +
    title +
    '" aria-label="' +
    title +
    '" onclick="' +
    action +
    '">' +
    (i ? icon(i) : "") +
    label +
    "</button>"
  );
}
const zones = [
    "园区全景",
    "收货月台",
    "立体仓库",
    "智能分拣",
    "发货月台",
    "AGV 搬运车",
  ],
  symbols = ["Boxes", "Truck", "Warehouse", "ScanLine", "PackageCheck", "Bot"],
  colors = ["#235ffd", "#008b79", "#205aea", "#ea7913", "#008c83", "#2864ee"];
const stages = ["收货验收", "入库搬运", "上架保管", "拣选分拣", "装车发运"],
  zids = [1, 5, 2, 3, 4],
  dur = [12, 24, 16, 14, 12],
  caps = [2, 4, 2, 2, 2];
const explanations = [
  "货车停靠的装卸平台叫月台。先对照到货单，核对箱数、条码和外包装，确认无误再收货。",
  "AGV 是沿指定路线自动运货的小车，像一台会认路的平板车。小车全忙时，下一票货就得排队。",
  "堆垛机把货物送到指定货位，就像把书放回带编号的书架。本练习假设客户已经下单，短暂存放后就取出。",
  "拣选是按订单取货，分拣是把取出的货按去向分开。想想食堂里先拿齐菜品，再按桌号送餐。",
  "复核货物和目的地，再装车交接。这里的完成指货物发离仓库，后续还需要运输和签收。",
];
let time = 0,
  running = true,
  speed = 1,
  orders = [],
  seq = 0,
  rate = 7,
  priority = false,
  next = 0,
  historyData = [],
  tracked,
  lesson = 0,
  view = 0,
  auto = false,
  journey = false;
const pad = (n) => String(Math.floor(n)).padStart(2, "0"),
  clock = (t) => pad(t / 3600) + ":" + pad((t / 60) % 60) + ":" + pad(t % 60);
const goods = ["日用百货", "数码配件", "文具用品", "运动用品"],
  dest = ["杭州", "上海", "苏州", "宁波"];
function add(g = seq % 4, d = seq % 4, rush = false) {
  const o = {
    id: "ZL-" + (++seq + 1000),
    g,
    d,
    rush,
    s: 0,
    start: time,
    at: time,
    work: null,
    wait: 0,
    log: [],
  };
  orders.push(o);
  return o;
}
const active = (o) => o.s < 5,
  waiting = (o) => active(o) && o.work === null,
  busy = (s) => orders.filter((o) => o.s === s && !waiting(o)).length;
function tick() {
  time++;
  if (rate && time >= next) {
    add();
    next = time + rate;
  }
  for (const o of orders)
    if (active(o) && !waiting(o) && time - o.work >= dur[o.s]) {
      o.s++;
      o.at = time;
      o.work = null;
    }
  const queue = orders.filter(waiting);
  if (priority) queue.sort((a, b) => +b.rush - +a.rush || a.at - b.at);
  else queue.sort((a, b) => a.at - b.at);
  let free = caps.map((c, s) => c - busy(s));
  for (const o of queue)
    if (free[o.s]-- > 0) {
      o.work = time;
      o.wait += time - o.at;
      o.log.push(time);
    }
  if (time % 10 === 0) {
    historyData.push(
      orders.filter((o) => o.s === 5 && time - o.at < 60).length,
    );
    if (historyData.length > 31) historyData.shift();
  }
  if (tracked && !active(tracked) && journey) {
    journey = false;
    toast("已完成发运，点击订单查看用时");
  }
}
for (let j = 0; j < 300; j++) {
  rate = [9, 6, 10, 8, 5, 4, 7, 5, 8, 6][Math.floor(j / 30)];
  tick();
}
rate = 7;
const logo =
  '<svg width="43" height="46" viewBox="0 0 44 46"><path fill="#2864ff" d="M22 1 43 12 22 23 1 12Z"/><path fill="#1140cb" d="m1 16 19 10v19L1 34Z"/><path fill="#389bff" d="M43 16 24 26v19l19-11Z"/><path fill="white" d="m10 7 4-2 21 11-4 2ZM7 23l8 4v4l-8-4Z"/></svg>';
document.body.insertAdjacentHTML(
  "beforeend",
  `
<header><div class="brand">${logo}<div>智链港<small>NEXUS LOGISTICS</small></div></div>
<nav>${["沙盘总览", "订单调度", "运营分析", "实训课堂"].map((x, i) => btn(["focusZone(0)", "dispatch()", "analysisPanel()", "classroom()"][i], ["Box", "ClipboardList", "ChartNoAxesCombined", "GraduationCap"][i], x, i ? "" : "selected")).join("")}</nav>
<div class="end">${btn("daynight()", "Sun", "晴天", "weather")}${btn("help()", "CircleHelp", "", "", "操作指南")}${btn("full()", "Maximize", "", "", "切换全屏")}${btn("classroom()", "GraduationCap", "", "avatar", "学习中心")}</div></header>
<main><div id="stage"></div><div id="labels"></div>
<aside><section><h3><i></i>运营概览<em id="state"></em></h3><div id="metrics"></div>${btn("createOrder()", "Plus", "新建订单", "primary wide")}</section>
<section class="lesson" id="lesson"></section></aside>
<div class="tools float">${[
    ["toggleLabels()", "Tags", "区域标签"],
    ["togglePath()", "Route", "搬运路线"],
    ["toggleAuto()", "Orbit", "自动巡游"],
    ["capture()", "Camera", "保存场景图片"],
    ["adjust()", "SlidersHorizontal", "仿真设置"],
    ["zoom(1.2)", "Plus", "放大"],
    ["zoom(1/1.2)", "Minus", "缩小"],
    ["focusZone(0)", "LocateFixed", "恢复视角"],
  ]
    .map(([a, b, c], i) => btn(a, b, "", i === 0 ? "on" : "", c))
    .join("")}</div>
<div class="timer float">${btn("pauseRun()", "Pause", "", "primary", "暂停或继续")}<div>仿真时间<strong id="clock"></strong></div>${btn("cycleSpeed()", null, "1×", "speed", "切换仿真速度")}</div>
<div class="dock float">${zones
    .slice(0, 5)
    .map((x, i) =>
      btn("focusZone(" + i + ")", symbols[i], x, i ? "" : "chosen"),
    )
    .join("")}</div>
${btn("legacyMode()", "Map", "更多场景", "more float")}
<div class="mobiledata float"><span id="mini"></span>${btn("createOrder()", "Plus", "新建订单", "primary")}</div><div id="track"></div><div id="toast"></div></main><dialog id="modal"></dialog>`,
);
function panel(title, html) {
  const m = $("#modal");
  m.innerHTML =
    "<h2>" +
    title +
    btn("closePanel()", "X", "", "", "关闭") +
    "</h2><article>" +
    html +
    "</article>";
  m.showModal();
  m.scrollTop = 0;
}
function closePanel() {
  $("#modal").close();
}
$("#modal").addEventListener("click", (e) => {
  if (e.target !== $("#modal")) return;
  const r = e.target.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    closePanel();
});
let toastTimer;
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").style.opacity = 0), 3100);
}
function pauseRun() {
  running = !running;
  $(".timer button").innerHTML = icon(running ? "Pause" : "Play");
  refresh();
}
function cycleSpeed() {
  speed = { 1: 2, 2: 5, 5: 10, 10: 1 }[speed];
  $(".speed").textContent = speed + "×";
}
function full() {
  if (document.fullscreenElement) document.exitFullscreen();
  else
    document.documentElement
      .requestFullscreen()
      .catch(() => toast("浏览器未允许全屏"));
}
function refresh() {
  $("#clock").textContent = clock(time);
  $("#state").textContent = running ? "仿真中" : "已暂停";
  let count = orders.filter(active).length,
    stored = 283 + busy(2),
    pct = Math.round((100 * stored) / 392);
  let p = historyData
    .map((v, i) => [
      (i * 250) / (historyData.length - 1),
      50 - (44 * v) / Math.max(...historyData, 1),
    ])
    .join(" ");
  $("#mini").innerHTML =
    "<b>作业 " +
    (count -
      orders.filter(waiting).length +
      "</b>　排队 " +
      orders.filter(waiting).length +
      "　发运 " +
      (orders.length - count));
  $("#metrics").innerHTML =
    `<div class="storage"><div class="ring" style="--p:${pct}%"><div><b>${pct}<small>%</small></b>库位利用率</div></div><div class="numbers">${["总货位", "已占用", "空闲"].map((s, i) => "<div>" + s + "<b>" + [392, stored, 392 - stored][i] + "</b></div>").join("")}</div></div>
 <div class="stats">${["作业中", "已发运", "排队中", "搬运车运行"].map((s, i) => "<div>" + icon(["Package", "PackageCheck", "Timer", "Bot"][i], 17) + s + "<strong>" + [count - orders.filter(waiting).length, orders.length - count, orders.filter(waiting).length, busy(1)][i] + " <small>" + (i === 3 ? "/ " + caps[1] + " 台" : "票") + "</small></strong></div>").join("")}</div>
 <div class="row">发运趋势<small>近 5 分钟 · 票/分</small></div>
 <svg viewBox="0 0 250 52" class="chart"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#3276ff" stop-opacity=".31"/><stop offset="1" stop-color="#3276ff" stop-opacity=".02"/></linearGradient></defs><path d="M0 12H250M0 30H250M0 50H250" stroke="#dce6f6" stroke-dasharray="3 3"/><polygon points="0,52 ${p} 250,52" fill="url(#fill)"/><polyline fill="none" stroke="#2364ff" stroke-width="2" points="${p}"/></svg>`;
  if (tracked) {
    const o = tracked;
    $("#track").innerHTML =
      btn(
        "inspectOrder()",
        "Package",
        o.id + " · " + statusOf(o) + (active(o) ? " " + (o.s + 1) + "/5" : ""),
      ) + btn("stopTrack()", "X", "", "", "结束追踪");
    if (journey && active(o) && view !== zids[o.s]) focusZone(zids[o.s], true);
  }
  if ($("#modal").open && $("#live")) $("#live").innerHTML = orderRows();
  if ($("#modal").open && $("#details")) $("#details").innerHTML = detail();
  if ($("#modal").open && $("#analysis"))
    $("#analysis").innerHTML = analysisContent();
}
