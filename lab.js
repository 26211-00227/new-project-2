// A self-contained, deterministic loading exercise. Times are in whole minutes.
function openLab() {
  let dialog = document.querySelector("dialog[data-dispatch-lab]");
  if (dialog) {
    if (!dialog.open) dialog.showModal();
    return;
  }
  dialog = document.createElement("dialog");
  dialog.dataset.dispatchLab = "";
  const style = document.createElement("style");
  style.textContent = `
dialog[data-dispatch-lab] {
  width:min(900px,95vw);max-width:95vw;max-height:91dvh;height:auto;
  padding:0;border:none;margin:auto;border-radius:20px;background:#fff;color:#142843;
  box-shadow:0 26px 90px #03152f40;font:14px/1.55 system-ui,"Microsoft YaHei",sans-serif;
  overflow:auto;overscroll-behavior:contain;text-align:left;letter-spacing:0
}
dialog[data-dispatch-lab]::backdrop {background:#081b39a6;backdrop-filter:blur(5px)}
[data-dispatch-lab] * {box-sizing:border-box}
[data-dispatch-lab] button {font:inherit;cursor:pointer;display:inline-flex;color:inherit;align-items:center;
  justify-content:center;border:none;border-radius:9px;padding:7px 12px;width:auto;height:auto;
  background:#edf2fa;box-shadow:none;margin:0;line-height:1.5}
[data-dispatch-lab] button:hover {filter:brightness(.95)}
[data-dispatch-lab] button:focus-visible {outline:3px solid #2164ff;outline-offset:2px}
[data-dispatch-lab] .dl-head {display:flex;align-items:center;gap:12px;position:sticky;top:0;background:white;
  padding:18px 26px;border-bottom:1px solid #e4ebf5;z-index:2}
[data-dispatch-lab] .dl-title {font-size:21px;font-weight:750;flex:1}
[data-dispatch-lab] .dl-body {padding:20px 26px 24px}
[data-dispatch-lab] .dl-mark {width:40px;height:40px;padding:8px;background:#2164ff;color:white;border-radius:12px}
[data-dispatch-lab] .dl-close {width:34px;height:34px;font-size:23px}
[data-dispatch-lab] .dl-muted {color:#586e8b;font-size:13px}
[data-dispatch-lab] .dl-grid {display:grid;grid-template-columns:210px minmax(0,1fr);gap:20px;margin:18px 0}
[data-dispatch-lab] .dl-panel {background:#f4f7fc;border-radius:14px;padding:16px}
[data-dispatch-lab] .dl-row {display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
[data-dispatch-lab] .dl-controls label {display:block;margin-top:18px;font-size:13px}
[data-dispatch-lab] output {color:#2164ff;font-size:15px;font-weight:bold}
[data-dispatch-lab] input[type=range] {appearance:auto;width:100%;height:18px;accent-color:#2164ff;cursor:pointer;margin:7px 0 0;padding:0}
[data-dispatch-lab] .dl-choice {padding:4px 8px;color:#2164ff;font-size:13px}
[data-dispatch-lab] .dl-bars {display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px;margin:8px 0}
[data-dispatch-lab] .dl-trip {display:flex;flex-direction:column;gap:3px;background:transparent;padding:3px;
  border-radius:6px;font-size:11px;color:#60738c;font-variant-numeric:tabular-nums}
[data-dispatch-lab] .dl-trip:hover,[data-dispatch-lab] .dl-trip[aria-pressed=true] {background:#e8efff;outline:1px solid #8bb2ff}
[data-dispatch-lab] .dl-slot {width:100%;height:6px;border-radius:2px;background:#e3eaf4}
[data-dispatch-lab] .dl-lane {padding:10px 0;border-bottom:1px solid #e1e8f3}
[data-dispatch-lab] .dl-stats {display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13px;color:#506681}
[data-dispatch-lab] .dl-stats b {color:#142843;font-size:15px}
[data-dispatch-lab] .dl-hint {font-size:13px;padding:10px 0 0;color:#405878;min-height:49px}
[data-dispatch-lab] .dl-mission {padding:16px 18px;background:#edf4ff;border-radius:14px}
[data-dispatch-lab] .dl-mission strong {color:#1457d8}
[data-dispatch-lab] .dl-action {background:#2164ff;color:white;font-weight:600}
[data-dispatch-lab] .dl-mission button {background:#fff;color:#1457d8;margin-top:8px;margin-right:6px}
[data-dispatch-lab] .dl-mission .dl-action {background:#2164ff;color:white}
[data-dispatch-lab] .dl-feedback {margin-top:6px;font-size:13px}
[data-dispatch-lab] details {margin-top:14px;color:#506681;font-size:13px}
[data-dispatch-lab] summary {cursor:pointer;font-weight:bold}
@media(max-width:700px) {
  [data-dispatch-lab] .dl-grid {grid-template-columns:minmax(0,1fr);gap:6px;margin:10px 0}
  [data-dispatch-lab] .dl-head,[data-dispatch-lab] .dl-body {padding:14px}
  [data-dispatch-lab] .dl-controls {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:10px}
  [data-dispatch-lab] .dl-controls>div {grid-column:1/-1}
  [data-dispatch-lab] .dl-controls label {margin-top:0}
  [data-dispatch-lab] .dl-controls .dl-row {gap:2px}
  [data-dispatch-lab] .dl-bars {gap:1px}
  [data-dispatch-lab] .dl-title {font-size:18px}
  [data-dispatch-lab] .dl-stats {gap:2px 10px}
}
`;
  dialog.append(style);
  const root = document.createElement("div");
  dialog.append(root);
  document.body.append(dialog);
  dialog.setAttribute("aria-labelledby", "dl-title");
  const inputs = [
    ["gap", "到货间隔", 1, 6, 4, "分钟"],
    ["cap", "每车容量", 2, 6, 4, "箱"],
    ["limit", "最多等候", 0, 20, 12, "分钟"],
  ];
  root.innerHTML = `
    <div class="dl-head">
      <svg class="dl-mark" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3h10m-8 0v7L3 19q-1 2 2 2h14q3 0 2-2l-6-9V3M6 15h12"/></svg>
      <div class="dl-title" id="dl-title">发车实验室</div>
      <button class="dl-close" aria-label="关闭实验室" autofocus>×</button>
    </div>
    <div class="dl-body">
      <b>等货装满再发车，真的更好吗？</b>
      <div class="dl-muted">12 箱货陆续抵达，目的地相同。每趟车花费 90 元，每箱到货后须在 10 分钟内发出。试着省下运费，同时让每箱货都准时出发。</div>
      <div class="dl-grid">
        <div class="dl-panel dl-controls">
          <div class="dl-row"><b>实验条件</b><button class="dl-choice">恢复初始值</button></div>
          ${inputs.map(([key, name, min, max, val]) => `<label><span class="dl-row"><span>${name}</span><output data-out="${key}"></output></span><input aria-label="${name}" type="range" min="${min}" max="${max}" value="${val}" name="${key}"></label>`).join("")}
          <div class="dl-muted" style="margin-top:10px">每列代表一趟车，实色格是已装的箱子，灰格是空位。点一列查看发车时间。</div>
        </div>
        <div>
          <div class="dl-lane" data-lane="0"></div>
          <div class="dl-lane" data-lane="1"></div>
          <div class="dl-hint"></div>
        </div>
      </div>
      <div class="dl-mission"></div>
      <details><summary>怎么算的？查看实验假设与公式</summary>
        第 1 箱在 08:00 到达，此后每隔相同时间到 1 箱。合并发车时，从车上第一箱到货起计时，装满或等到上限就发车。同一时刻先装货再发车，尾车也遵守这个规则。<br>
        平均装载率 = 12 箱 ÷（趟数 × 每车容量）× 100%，表示全部车次的空间用了多少。平均等待 = 各箱从到货到发车的等待分钟数之和 ÷ 12。等候超过 10 分钟才算超时。<br>
        这里假设每箱一样大、车辆随叫随到、装车不耗时，租车费固定。实际调度还要考虑车的载重、装卸时间和道路情况。实验独立运行，不改变沙盘订单。
      </details>
    </div>`;
  const find = (s) => root.querySelector(s);
  const clock = (m) =>
    String(8 + Math.floor(m / 60)).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0");
  function simulate(gap, cap, limit) {
    const trips = [];
    let totalWait = 0,
      late = 0;
    for (let i = 0; i < 12; ) {
      const start = i * gap;
      const depart =
        i + cap <= 12
          ? Math.min(start + limit, (i + cap - 1) * gap)
          : start + limit;
      const boxes = [];
      while (i < 12 && i * gap <= depart && boxes.length < cap) {
        const wait = depart - i * gap;
        boxes.push({ num: i + 1, wait });
        totalWait += wait;
        if (wait > 10) late++;
        i++;
      }
      trips.push({ boxes, start, depart });
    }
    return {
      trips,
      late,
      mean: (totalWait / 12).toFixed(1),
      cost: 90 * trips.length,
      load: Math.round(1200 / (cap * trips.length)),
    };
  }

  let lane = 1,
    tripIndex = 0,
    step = 0,
    answer = -1;
  const mission = find(".dl-mission");
  function render() {
    const [gap, cap, limit] = inputs.map(([key, , , , , unit]) => {
      const input = find("input[name=" + key + "]");
      find("[data-out=" + key + "]").textContent = input.value + " " + unit;
      input.setAttribute("aria-valuetext", input.value + " " + unit);
      return Number(input.value);
    });
    const results = [simulate(gap, cap, 0), simulate(gap, cap, limit)];
    tripIndex = Math.min(tripIndex, results[lane].trips.length - 1);
    results.forEach(({ trips, cost, load, mean, late }, k) => {
      const color = k ? "#029f83" : "#2164ff";
      find('[data-lane="' + k + '"]').innerHTML = `
        <div class="dl-row"><b style="color:${color}">${k ? "B　合并发车" : "A　到一箱发一车"}</b><b>${trips.length} 趟　¥${cost.toLocaleString("zh-CN")}</b></div>
        <div class="dl-bars">${trips
          .map(
            ({ boxes, depart }, i) => `
          <button class="dl-trip" data-trip="${i}" data-k="${k}" aria-pressed="${k === lane && i === tripIndex}" aria-label="方案${k ? "B" : "A"} 第${i + 1}趟，${clock(depart)}发车，装${boxes.length}箱">
          ${Array.from({ length: cap }, (_, j) => `<span class="dl-slot" style="background:${boxes[cap - 1 - j] ? (boxes[cap - 1 - j].wait > 10 ? "#ec7728" : color) : "#e3eaf4"}"></span>`).join("")}${i + 1}</button>`,
          )
          .join("")}</div>
        <div class="dl-stats"><span>装载率 <b>${load}%</b></span><span>平均等待 <b>${mean}</b> 分钟</span><span>超时 <b style="color:${late ? "#c54d00" : "#078365"}">${late}</b> 箱</span></div>`;
    });
    const { start, depart, boxes } = results[lane].trips[tripIndex];
    find(".dl-hint").innerHTML =
      `<b>${lane ? "B" : "A"} · 第 ${tripIndex + 1} 趟</b>　${clock(start)} 开始装货，${clock(depart)} ${!lane ? "立即发车" : boxes.length === cap ? "装满发车" : "等到上限发车"}。<br>${boxes.map((b) => `<span style="color:${b.wait > 10 ? "#c54d00" : "inherit"}">第 ${b.num} 箱等 ${b.wait} 分钟</span>`).join("，")}。`;
    const b = results[1];
    const saving = results[0].cost - b.cost;
    const goal = step === 0 ? 540 : 810;
    const pass = saving >= goal && b.late === 0;
    const hint = b.late
      ? "橙色的箱子等了太久。试着降低等候上限。"
      : cap < (step === 0 ? 2 : 4)
        ? "先把每车容量调大，让一车能装下更多箱。"
        : gap * (step === 0 ? 1 : 3) > 10
          ? "到货太慢了，试着缩短到货间隔。"
          : `让第 1 箱至少等 ${gap * (step === 0 ? 1 : 3)} 分钟，就能等到第 ${step === 0 ? 2 : 4} 箱。试试看。`;
    mission.innerHTML =
      step < 2
        ? `
      <strong>挑战 ${step + 1} / 3　${step === 0 ? "运费至少省一半" : "只用 3 趟或更少"}，且没有超时</strong>
      <div class="dl-feedback" role="status">方案 B 节省了 <b>${saving} 元</b>，${b.late} 箱超时。${pass ? "达标！多装几箱可以少跑几趟，但先到的货要等得更久。" : hint}</div>
      ${pass ? '<button class="dl-action" data-next>下一关 →</button>' : ""}`
        : `
      <strong>挑战 3 / 3　每隔 4 分钟到一箱，每车装 4 箱。坚持满车才发，第一箱会超时吗？</strong>
      <div><button data-answer="0">不会，等 8 分钟</button><button data-answer="1">会，等 12 分钟</button><button data-answer="2">会，等 16 分钟</button></div>
      <div class="dl-feedback" role="status">${["8 分钟时才到第 3 箱，还差一箱。", "全部通过！四箱分别在第 0、4、8、12 分钟到达。第一箱要等 12 分钟，超过约定 2 分钟。可以在第 8 分钟先发 3 箱。", "第一箱在第 0 分钟就到了。四箱之间只有三个间隔，再算一次。"][answer] || "想一想，从第一箱到第四箱，中间隔了几次？"}</div>
      ${answer === 1 ? '<button class="dl-action" data-restart>重新挑战</button>' : ""}`;
  }
  function setValues(vals) {
    inputs.forEach(
      ([key, , , val], i) =>
        (find("input[name=" + key + "]").value = vals?.[i] ?? val),
    );
    lane = 1;
    tripIndex = 0;
    answer = -1;
  }
  root.addEventListener("input", (event) => {
    if (event.target.type === "range") {
      lane = 1;
      tripIndex = 0;
      render();
    }
  });
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (button.matches(".dl-close")) {
      dialog.close();
      return;
    }
    if (button.matches(".dl-choice")) setValues();
    if ("trip" in d) {
      lane = +d.k;
      tripIndex = +d.trip;
    }
    if ("next" in d) {
      step++;
      setValues(step === 1 ? [3, 2, 5] : [4, 4, 12]);
    }
    if ("answer" in d) answer = +d.answer;
    if ("restart" in d) {
      step = 0;
      setValues();
    }
    render();
    if ("trip" in d)
      find('[aria-pressed="true"]').focus({ preventScroll: true });
  });
  dialog.addEventListener("click", (e) => {
    const box = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom)
    )
      dialog.close();
  });
  render();
  dialog.showModal();
}
