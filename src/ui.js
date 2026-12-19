function statusOf(o) {
  return (waiting(o) ? "等待" : "") + (stages[o.s] || "已发运");
}
function orderRows() {
  return orders
    .slice(-80)
    .reverse()
    .map(
      (o) =>
        `<button class="order" onclick="selectOrder('${o.id}')"><b>${o.id}${o.rush ? " ⚡" : ""}</b><span>${goods[o.g]} · ${dest[o.d]}</span><span>${statusOf(o)}</span>${icon("ChevronRight", 16)}</button>`,
    )
    .join("");
}
function dispatch() {
  panel(
    "订单调度",
    btn("createOrder()", "Plus", "新建订单", "primary") +
      btn("adjust()", "Settings2", "调度规则") +
      '<p>最近 80 票 · 点击一票查看进度，⚡ 表示加急。</p><div id="live">' +
      orderRows() +
      "</div>",
  );
}
function createOrder() {
  panel(
    "新建订单",
    "<p>一票代表一个托盘的货。系统会安排它从收货到装车，试着观察哪一步用时最长。</p>" +
      select("good", "托盘货物", goods) +
      select("dest", "发往城市", dest) +
      select("rush", "优先级", ["普通", "加急"]) +
      "<p>当前规则为" +
      (priority ? "加急优先" : "先到先服务，标记加急也要按顺序排队") +
      "。可在仿真设置中修改。</p>" +
      btn("submitOrder()", "Send", "下单并追踪", "primary wide"),
  );
}
function select(id, t, options, n = 0) {
  return (
    "<label>" +
    t +
    '<select id="' +
    id +
    '">' +
    options
      .map(
        (a, i) =>
          "<option " + (n === i ? "selected" : "") + ">" + a + "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function submitOrder() {
  tracked = add(
    $("#good").selectedIndex,
    $("#dest").selectedIndex,
    $("#rush").selectedIndex === 1,
  );
  follow();
}
function selectOrder(id) {
  tracked = orders.find((o) => o.id === id);
  journey = false;
  inspectOrder();
  refresh();
}
function follow() {
  closePanel();
  if (!active(tracked)) {
    focusZone(4);
    toast("本票已发运");
    return;
  }
  journey = true;
  auto = false;
  tool(2, false);
  if (!running) pauseRun();
  refresh();
  toast("视角将跟随作业阶段切换，点订单号查看详情");
}
function stopTrack() {
  tracked = null;
  journey = false;
  $("#track").innerHTML = "";
}
function inspectOrder() {
  panel(
    tracked.id + " · " + goods[tracked.g] + " → " + dest[tracked.d],
    '<div id="details">' +
      detail() +
      "</div>" +
      btn("follow()", "LocateFixed", "跟随作业视角", "primary wide"),
  );
}
function detail() {
  let o = tracked;
  return (
    "<p>总用时 " +
    ((active(o) ? time : o.at) - o.start) +
    " 秒，含排队 " +
    (o.wait + (waiting(o) ? time - o.at : 0)) +
    " 秒</p>" +
    stages
      .map(
        (a, i) =>
          '<div class="step ' +
          (o.s === i ? "now" : "") +
          '"><b>' +
          (i + 1) +
          "　" +
          a +
          "</b><span>" +
          (o.log[i] !== undefined
            ? clock(o.log[i]) +
              " · 等待 " +
              (o.log[i] - (i ? o.log[i - 1] + dur[i - 1] : o.start)) +
              " 秒"
            : o.s === i
              ? "排队中"
              : "待处理") +
          "</span></div>",
      )
      .join("") +
    "<p>" +
    (explanations[o.s] ||
      "已发运！五步净作业时间共 78 秒，多出的时间用在排队上。") +
    "</p>"
  );
}
const intervals = [0, 4, 7, 12, 20];
function adjust() {
  panel(
    "仿真设置",
    select(
      "interval",
      "自动到货",
      ["关闭", "每 4 秒一票", "每 7 秒一票", "每 12 秒一票", "每 20 秒一票"],
      intervals.indexOf(rate),
    ) +
      select(
        "cars",
        "AGV 数量",
        [1, 2, 3, 4, 5, 6, 7, 8].map((n) => n + " 台"),
        caps[1] - 1,
      ) +
      select("rule", "排队规则", ["先到先服务", "加急优先"], +priority) +
      "<p>试着把车减到 1 台，再加速到 10×，观察“运营分析”中的搬运队伍。减少的车会先做完手头的任务再下线。</p>" +
      btn("saveSettings()", "Check", "应用设置", "primary wide"),
  );
}
function saveSettings() {
  rate = intervals[$("#interval").selectedIndex];
  next = time + rate;
  caps[1] = $("#cars").selectedIndex + 1;
  priority = !!$("#rule").selectedIndex;
  closePanel();
  toast("调度参数已更新");
  refresh();
}
function analysisContent() {
  const q = stages.map(
      (_, i) => orders.filter((o) => o.s === i && waiting(o)).length,
    ),
    b = q.indexOf(Math.max(...q)),
    done = orders.filter((o) => !active(o));
  return (
    "<p>当前到货 " +
    (rate ? (60 / rate).toFixed(1) : 0) +
    " 票/分　·　近一分钟发运 " +
    done.filter((o) => time - o.at < 60).length +
    " 票</p>" +
    stages
      .map(
        (a, i) =>
          `<div class="step"><b>${a}</b> ${busy(i)} / ${caps[i]} 忙碌 <span>${q[i]} 票等待</span></div><progress max="${Math.max(...q, 1)}" value="${q[i]}"></progress>`,
      )
      .join("") +
    "<p>已完成 " +
    done.length +
    " 票，平均每票等待 " +
    (done.reduce((v, o) => v + o.wait, 0) / (done.length || 1)).toFixed(1) +
    ' 秒。</p><div class="tip">' +
    (q[b] ? stages[b] + "排队最多。" : "当前没有排队。") +
    " 每台搬运车每趟用 24 秒，" +
    caps[1] +
    " 台车理论上每分钟能搬 " +
    (caps[1] * 60) / 24 +
    " 票。整条线最快只能跟上最慢的一环，这一环叫瓶颈。当前理论上限为 " +
    Math.min(...caps.map((n, i) => (60 * n) / dur[i])).toFixed(1) +
    " 票/分。</div>"
  );
}
function analysisPanel() {
  panel(
    "运营分析",
    btn("adjust()", "Settings2", "调整参数", "primary") +
      btn("compare()", "ChartNoAxesCombined", "对比方案") +
      '<div id="analysis">' +
      analysisContent() +
      "</div>",
  );
}
const quiz = [
  [
    "货刚送到月台，首先应该做什么？",
    ["核对数量和包装", "直接放上货架"],
    0,
    "先验收才能发现少件或破损，避免问题带入仓库。",
  ],
  [
    "每台车搬一票用 24 秒，2 台车一分钟平均能搬几票？",
    ["2 票", "5 票"],
    1,
    "60 ÷ 24 × 2 = 5。这里算的是长时间连续作业的平均能力。",
  ],
  [
    "仓库有 100 个货位，已用 72 个，库位利用率是多少？",
    ["28%", "72%"],
    1,
    "已占用货位数除以总货位数，就是库位利用率。",
  ],
  [
    "把货物按目的地送进不同通道，叫做什么？",
    ["分拣", "收货"],
    0,
    "分拣就像把信放进不同城市的邮袋。",
  ],
  [
    "装车发运之后，能直接标记客户签收吗？",
    ["能", "不能"],
    1,
    "发运只表示离仓，客户收货确认后才算签收。",
  ],
];
let completed = [];
try {
  completed = JSON.parse(localStorage.zlgStudy || "[]");
} catch {}
function lessonCard() {
  lesson = stages.findIndex((_, i) => !completed.includes(i));
  $("#lesson").innerHTML =
    `<h3>${icon("GraduationCap", 22)} 新手实训<small>${completed.length} / 5</small></h3><progress max="5" value="${completed.length}"></progress><div class="row">${lesson < 0 ? "挑战拼车发运" : "0" + (lesson + 1) + "　" + stages[lesson]}${btn(lesson < 0 ? "openLab()" : "teach(" + lesson + ")", null, "开始学习 " + icon("ArrowRight", 16), "textbtn", "开始学习")}</div>`;
}
function classroom() {
  panel(
    "实训课堂",
    "<p>入门 · 跟着一托货走完仓库</p>" +
      stages
        .map((a, i) =>
          btn(
            "teach(" + i + ")",
            completed.includes(i) ? "CircleCheck" : symbols[zids[i]],
            "0" + (i + 1) + "　" + a,
            "wide step",
          ),
        )
        .join("") +
      "<p>动手实验 · 运费和等待时间能兼顾吗？</p>" +
      btn("closePanel();openLab()", "Truck", "拼车发运实验", "primary wide") +
      btn("compare()", "Bot", "搬运车配置实验", "wide step") +
      btn("picking()", "Route", "拣货路线挑战", "wide step"),
  );
}
function teach(i) {
  focusZone(zids[i]);
  panel(
    "0" + (i + 1) + "　" + stages[i],
    "<p>" +
      explanations[i] +
      "</p><h3>" +
      quiz[i][0] +
      "</h3>" +
      quiz[i][1]
        .map((a, j) => btn("answer(" + i + "," + j + ")", null, a, "wide step"))
        .join("") +
      '<div id="feedback"></div>' +
      btn("closePanel()", "LocateFixed", "观察现场", "textbtn"),
  );
}
function answer(i, j) {
  let ok = quiz[i][2] === j;
  if (ok && !completed.includes(i)) {
    completed.push(i);
    try {
      localStorage.zlgStudy = JSON.stringify(completed);
    } catch {}
    lessonCard();
  }
  $("#feedback").innerHTML =
    '<div class="tip">' +
    (ok ? "答对了！" : "再想一想。") +
    quiz[i][3] +
    "</div>" +
    (ok
      ? btn(
          i === 4 ? "classroom()" : "teach(" + (i + 1) + ")",
          "ArrowRight",
          i === 4 ? "返回课堂" : "下一课",
          "primary wide",
        )
      : "");
}
function help() {
  panel(
    "沙盘操作指南",
    "<p>" +
      (lite ? "轻量视图使用模型截图，拖动平移。" : "拖动旋转，右键拖动平移。") +
      '滚轮或双指缩放。点击场景标签学习对应工序。空格暂停，数字 1–5 切换视角。</p><p>第一次玩建议先新建订单，再点击跟踪条查看时间。到运营分析里改变小车数量，比较排队情况。</p><div class="tip">这是教学模型。时间从预运行 5 分钟开始，工序用时为压缩示例。392 个货位中有 283 个常驻托盘，另加正在保管的订单。车辆与纸箱动画示意工艺，数量和位置不逐票对应。更多场景打开独立运行的经典版。</div>' +
      btn("classroom()", "GraduationCap", "进入实训课堂", "primary wide"),
  );
}
function legacyMode() {
  let f = document.createElement("iframe");
  f.srcdoc = lite
    ? legacy.replace("v3=buildScene();v3.frame(0)", "v3=fallback();v3.frame(0)")
    : legacy;
  f.title = "智链港经典版";
  document.body.append(f);
  let back = document.createElement("button");
  back.className = "back primary";
  back.textContent = "← 返回实训版";
  back.onclick = () => {
    f.remove();
    back.remove();
  };
  document.body.append(back);
}
lessonCard();
refresh();
// Replay both alternatives from one snapshot. No virtual minutes pass on the live clock.
function benchmark(n) {
  const state = {
    orders,
    time,
    seq,
    next,
    historyData,
    tracked,
    cars: caps[1],
  };
  try {
    orders = orders.map((o) => ({ ...o, log: o.log.slice() }));
    historyData = [];
    tracked = null;
    caps[1] = n;
    let done = orders.filter((o) => !active(o)).length,
      waitingSeconds = 0;
    for (let j = 0; j < 300; j++) {
      tick();
      waitingSeconds += orders.filter(waiting).length;
    }
    return [
      orders.filter((o) => !active(o)).length - done,
      orders.filter(waiting).length,
      (waitingSeconds / 300).toFixed(1),
    ];
  } finally {
    orders = state.orders;
    time = state.time;
    seq = state.seq;
    next = state.next;
    historyData = state.historyData;
    tracked = state.tracked;
    caps[1] = state.cars;
  }
}
function compare() {
  panel(
    "搬运车配置实验",
    "<p>如果再加一台车，仓库就能发出更多货吗？从当前订单和队伍出发，用同样的到货节奏，分别模拟未来 5 分钟。</p>" +
      select(
        "alternative",
        "方案 B · 搬运车",
        [1, 2, 3, 4, 5, 6, 7, 8].map((n) => n + " 台"),
        caps[1] === 8 ? 2 : caps[1],
      ) +
      '<div id="results"></div>' +
      btn("applyCompare()", "Check", "把方案 B 用到沙盘", "primary wide") +
      btn("analysisPanel()", null, "返回运营分析", "wide"),
  );
  $("#alternative").onchange = compareResults;
  compareResults();
}
function compareResults() {
  const a = caps[1],
    b = $("#alternative").selectedIndex + 1,
    x = benchmark(a),
    y = benchmark(b);
  $("#results").innerHTML =
    "<table><tr><th>模拟结果</th><th>A · " +
    a +
    " 台</th><th>B · " +
    b +
    " 台</th></tr>" +
    ["发运量（票）", "期末排队（票）", "平均排队（票）"]
      .map(
        (label, i) =>
          "<tr><td>" +
          label +
          "</td><td>" +
          x[i] +
          "</td><td>" +
          y[i] +
          "</td></tr>",
      )
      .join("") +
    '</table><div class="tip">' +
    (a === b
      ? "两组台数相同，试试改变方案 B。"
      : x[0] === y[0]
        ? "发运量相同。再看排队情况，车多了也可能只把队伍移到下一个工序。"
        : "方案 B 比 A " +
          (y[0] > x[0] ? "多" : "少") +
          "发运 " +
          Math.abs(y[0] - x[0]) +
          " 票。") +
    " 上架工位有 2 个，每个用 16 秒，所以每分钟最多上架 7.5 票。3 台搬运车就能达到这个速度。</div><p>平均排队是每秒等待票数的平均值。预测不改变沙盘，已开工的任务会继续完成。</p>";
}
function applyCompare() {
  caps[1] = $("#alternative").selectedIndex + 1;
  closePanel();
  refresh();
  toast("已更新为 " + caps[1] + " 台搬运车");
}
// Rectangular walking grid with a return trip. Enumerate all 24 stop orders.
let picks = [],
  route = [],
  bestRoute = [],
  bestLength = 0,
  round = 0;
function distance(a, b) {
  return (
    (Math.abs((a % 6) - (b % 6)) +
      Math.abs(Math.floor(a / 6) - Math.floor(b / 6))) *
    2
  );
}
function walk(seq, back = true) {
  let p = 30,
    d = 0;
  for (let i of seq) {
    d += distance(p, i);
    p = i;
  }
  return d + (back ? distance(p, 30) : 0);
}
function picking(newRound = false) {
  if (newRound) round++;
  picks = [
    [2, 11, 19, 34],
    [0, 4, 21, 32],
    [6, 16, 26, 35],
    [1, 5, 12, 22],
  ][round % 4];
  route = [];
  bestLength = Infinity;
  function solve(a) {
    if (a.length === 4) {
      let d = walk(a);
      if (d < bestLength) {
        bestLength = d;
        bestRoute = a;
      }
      return;
    }
    for (let i of picks) if (!a.includes(i)) solve([...a, i]);
  }
  solve([]);
  panel(
    "拣货路线挑战",
    '<p>从左下角的打包台出发，点击四个蓝色提货点，取齐后自动返回。每格 2 米，只能横走或竖走。你能找到最短路线吗？</p><div id="pickboard"></div><div id="pickinfo"></div>' +
      btn("route.pop();drawPick()", "Undo2", "撤回一步") +
      btn("picking(true)", "ArrowRight", "换一张图", "primary"),
  );
  drawPick();
}
function drawPick() {
  const over = route.length === 4,
    seq = [30, ...route, ...(over ? [30] : [])],
    d = walk(route, over);
  let line = seq
    .map((a, i) => {
      let x = 25 + (a % 6) * 50,
        y = 25 + Math.floor(a / 6) * 50;
      return i
        ? x + "," + (25 + Math.floor(seq[i - 1] / 6) * 50) + " " + x + "," + y
        : x + "," + y;
    })
    .join(" ");
  $("#pickboard").innerHTML =
    '<svg viewBox="0 0 300 300"><polyline points="' +
    line +
    '" stroke="#ff9b12" stroke-linejoin="round" fill="none" stroke-width="5"/></svg>' +
    Array.from({ length: 36 }, (_, i) => {
      let n = route.indexOf(i),
        label = "ABCD"[picks.indexOf(i)];
      return i === 30
        ? "<b>" + icon("Warehouse") + "</b>"
        : !label
          ? "<i></i>"
          : n < 0
            ? btn("route.push(" + i + ");drawPick()", null, label, "primary")
            : "<b>" + label + "·" + (n + 1) + "</b>";
    }).join("");
  $("#pickinfo").innerHTML =
    "<p>已取 " +
    route.length +
    " / 4　行走 " +
    d +
    " 米　" +
    (over
      ? "最短 " + bestLength + " 米"
      : "起点 → " + route.map((i) => "ABCD"[picks.indexOf(i)]).join(" → ")) +
    "</p>" +
    (over
      ? '<div class="tip">' +
        (d === bestLength
          ? "找到最短路线了！"
          : "多走了 " +
            (d - bestLength) +
            " 米。试试 " +
            bestRoute.map((i) => "ABCD"[picks.indexOf(i)]).join(" → ") +
            "。") +
        " 四个点有 24 种先后顺序，这里逐一计算了往返距离。真实仓库还要考虑通道和禁行区。</div>" +
        btn("picking()", "RotateCcw", "重新规划")
      : "");
}
