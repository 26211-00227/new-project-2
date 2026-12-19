
// ==================== 16. 设备档案 ====================
const INFO = {
  dock: {
    cat: '收货作业', cls: 'a', title: '到货卸车月台', en: 'Inbound Dock · 3 Bays',
    desc: '货车倒车靠台，车尾抵住月台的防撞垫和登车桥，卸货员用叉车或伸缩皮带机把托盘一托托卸下来。月台比地面高 1.1~1.2 米，正好和车厢底板齐平，这样叉车可以直接开进去，不用做升降。',
    specs: [['车位数', '3', '个'], ['月台高度', '1.15', 'm'], ['单次卸货', '约 26 托', ''], ['卸货方式', '叉车 / 伸缩皮带', ''], ['对接系统', 'WMS 收货单', '']],
    point: '《仓储管理》：月台是仓库的"咽喉"，月台数量决定收货能力；靠台时间、卸货效率、月台预约（YMS）都是要算的指标。货到之后第一件事是核对送货单、点数、记批号。'
  },
  dws: {
    cat: '识别与计量', cls: '', title: 'DWS 扫码识别门', en: 'Dimension · Weight · Scanning',
    desc: '货物从下面经过的一瞬间，三件事同时做完：顶部相机扫码读单号，两侧光幕量出长宽高，台面称出重量。三样数据一起进系统，用来算运费、选箱型、定分拣去向。',
    specs: [['扫描方式', '顶部 3 相机', ''], ['测量精度', '±5', 'mm'], ['称重误差', '±20', 'g'], ['节拍', '2 秒 / 件', ''], ['识别率', '99.5', '%']],
    point: '《物流信息技术》：DWS 是"信息流"进入实物流程的入口。读不到码就要人工复核；体积重量（抛重）是快递计费的常见依据，所以量方精度直接影响收入。'
  },
  rack: {
    cat: 'AS/RS 存储', cls: '', title: '自动化立体仓库', en: 'AS/RS · 4 Rows / 2 Aisles',
    desc: '四排高层货架、两条巷道、两台堆垛机。货物以托盘为单位放在货格横梁上，堆垛机在巷道里自动存取，人不用进去。同样占地面积，存货量是普通平库的 3~5 倍。',
    specs: [['货位总数', '392', '个'], ['排列', '4 排 × 14 列 × 7 层', ''], ['货架高度', '12.45', 'm'], ['巷道数', '2', '条'], ['单货位', '3.14 × 2.2 × 1.75', 'm']],
    point: '《仓储与配送管理》：库容利用率、货位分配策略（ABC 分类：周转快的放低层近端）、双深位与单深位货架的区别。'
  },
  crane: {
    cat: 'AS/RS 设备', cls: 'm', title: '巷道堆垛机', en: 'Stacker Crane · 2 Units',
    desc: '每条巷道一台，三个动作同时做：沿巷道前后行走、载货台上下升降、货叉左右伸缩。靠这三个轴的配合，几秒内就能把托盘送到第 7 层第 14 列。',
    specs: [['数量', '2', '台'], ['行走速度', '120', 'm/min'], ['升降速度', '40', 'm/min'], ['货叉伸缩', '30', 'm/min'], ['定位精度', '±5', 'mm']],
    point: '《物流机械设备》：三轴伺服定位 + 双循环作业（一次出门先取一托再放一托），比单循环效率高约 40%。堆垛机是立体库最核心也最贵的设备。'
  },
  receive: {
    cat: '收货输送', cls: 'a', title: '收货辊道输送线', en: 'Inbound Roller Conveyor',
    desc: '卸下来的托盘放上辊道，一路送到 AGV 接货口。中间要穿过 DWS 扫码门测方称重，末段有个下坡，把货降到 AGV 能接的高度。',
    specs: [['长度', '30', 'm'], ['线速', '0.5', 'm/s'], ['辊筒间距', '0.55', 'm'], ['单件限重', '1500', 'kg'], ['端部', '下坡交接位', '']],
    point: '《物流设施与设备》：辊道输送机靠滚动摩擦，比拖着走省力得多；倾斜段要算好角度，太陡会滑货、太缓不前进。'
  },
  conveyor: {
    cat: '分拣输送', cls: '', title: '分拣主线', en: 'Sorter Infeed Conveyor',
    desc: 'AGV 把整托货卸到线头，拆托后单件包裹上主线，一路送到交叉带分拣机。主线是整条分拣系统的"总干道"，它的速度决定了整条线的产能上限。',
    specs: [['长度', '34', 'm'], ['线速', '2.0', 'm/s'], ['输送宽度', '1.7', 'm'], ['上货方式', 'AGV 卸货', ''], ['节拍', '约 0.9', 's/件']],
    point: '《物流自动化》：主线速度 × 包裹间距 = 每小时处理量。想让产能翻倍，要么提速，要么缩短包裹间距——后者靠扫码和定位精度。'
  },
  sorter: {
    cat: '分拣设备', cls: 'a', title: '交叉带分拣机', en: 'Cross-belt Sorter · 8 Chutes',
    desc: '16 台独立小车首尾相连组成环线，每台车上有一小段可横向转动的皮带。包裹到该去的格口，那段皮带一转，把包裹甩进滑槽。8 个格口对应 8 个流向。',
    specs: [['小车数', '16', '台'], ['格口数', '8', '个'], ['分拣能力', '12000', '件/h'], ['主线速度', '2.0', 'm/s'], ['准确率', '99.9', '%']],
    point: '《物流自动化》：交叉带是当前中大型分拣中心的主流方案。格口分配算法要考虑均衡（别让某个格口堵死）和就近（先装近的格口）。'
  },
  packing: {
    cat: '复核打包', cls: '', title: '复核打包区', en: 'Packing & Verification',
    desc: '分拣下来的货按订单合并到这里，人工用扫码枪逐件复核（防错发），再装箱、贴面单、封箱、码托。这一环是发货前最后一道质量关。',
    specs: [['工位数', '3', '个'], ['复核方式', '扫码比对', ''], ['单均耗时', '约 40', 's'], ['错发率目标', '< 0.05', '%'], ['输出', '整托待发', '']],
    point: '《配送管理》：复核是"最后一公里错误"的拦网。错发一单的赔付成本通常是运费的几十倍，所以再忙也不能跳过复核。'
  },
  outdock: {
    cat: '发货作业', cls: 'm', title: '装车发货月台', en: 'Outbound Dock · 2 Bays',
    desc: '打好托的货推到月台，按线路装车。装车顺序有讲究：后送的先装、靠里的先装，这样沿途卸货才不用翻箱。装完封车、过磅、出闸。',
    specs: [['车位数', '2', '个'], ['月台高度', '1.15', 'm'], ['单车装载', '约 24 托', ''], ['装车方式', '叉车直装', ''], ['发运方式', '干线 / 城配', '']],
    point: '《运输管理》：装车顺序 = 配送路线的倒序；车辆满载率和里程利用率是运输成本的两个关键指标。'
  },
  agv: {
    cat: '搬运设备', cls: 'm', title: 'AGV 自动导引车', en: 'AGV Fleet · 8 Units',
    desc: '8 台没有司机的小车，分两组干活：一组在收货口和立体库之间跑入库，一组在立体库出库口和分拣线之间跑出库。它们沿地面的导引路径行驶，到站自动顶升取货、放下，全程不用人管。',
    specs: [['在线数量', '8', '台'], ['额定载重', '1500', 'kg'], ['行驶速度', '1.2', 'm/s'], ['导航方式', '激光 SLAM', ''], ['调度方式', '任务队列', '']],
    point: '《物流设备》：AGV 靠"导引"沿固定路径走，AMR 靠"自主导航"自己找路。多车同场必须解决交通管制、死锁和充电调度——本质上是多智能体调度问题。'
  },
  packline: {
    cat: '包装作业', cls: 'm', title: '自动包装线', en: 'Carton Erecting · Filling · Sealing · Labeling',
    desc: '一条小型的自动包装线，四道工序连成一条流水：纸箱成型机把平板纸板折成箱体，人工或机械臂装箱填充，龙门封箱机上下同时贴胶带，最后贴单台扫码打印面单自动贴上。',
    specs: [['工序', '成型 → 装箱 → 封箱 → 贴单', ''], ['线速', '0.3', 'm/s'], ['节拍', '约 12', '箱/分钟'], ['封箱方式', '上下胶带', ''], ['贴单方式', '扫码自动打印', '']],
    point: '《包装工程》：包装要同时满足保护性、便利性、经济性和环保性。纸箱选型看尺寸和堆码强度；过度包装既浪费钱又增加垃圾，现在很多仓在做"合适包装"。'
  },
  valueadd: {
    cat: '流通加工', cls: 'm', title: '流通加工区', en: 'Value-added Processing',
    desc: '仓库里不做"搬来搬去"，而是给货加点东西再发出去：贴标、喷码、组套、礼盒包装、拆零分装。这一环的利润往往比单纯仓储高得多。',
    specs: [['工位数', '2', '个'], ['典型作业', '贴标 / 组套 / 分装', ''], ['增值服务占比', '约 15', '%'], ['设备', '贴标机 / 喷码机', '']],
    point: '《物流管理》：流通加工是"在流通过程中继续生产"，把仓库从"成本中心"变成"利润中心"。生鲜的分切、服装的挂烫、药品的拆零同属这一类。'
  },
  port: {
    cat: '国际物流', cls: '', title: '集装箱码头', en: 'Container Terminal · 3 Berths',
    desc: '国际物流的咽喉。船靠泊后，岸桥把集装箱从船上吊到码头，集卡再把它运到堆场堆起来；出口时反过来。整个码头就是一台"大号的搬运机器"。',
    specs: [['泊位', '3', '个'], ['岸桥', '3', '台'], ['堆场容量', '约 400 TEU', ''], ['作业方式', '船—堆场—集卡', ''], ['年吞吐量', '—', '']],
    point: '《国际物流》：一个标准集装箱叫 1 TEU（20 尺）或 1 FEU（40 尺）。港口效率看"船时效率"和"桥吊单机效率"，靠泊时间每多一小时，船公司就要多付上万美元。'
  },
  portcrane: {
    cat: '港口设备', cls: 'a', title: '岸桥（集装箱起重机）', en: 'Quay Crane / STS Crane',
    desc: '码头上最显眼的那台大机器。门架跨在码头轨道上，主梁伸到船的上方，小车带着吊具沿主梁跑，把集装箱上下吊运。一个循环最快不到两分钟。',
    specs: [['起重量', '约 65', 't'], ['外伸距', '60', 'm'], ['起升高度', '40', 'm'], ['单机效率', '28~35', '自然箱/h'], ['操作方式', '远程半自动', '']],
    point: '《港口机械》：岸桥效率是港口的生命线。现在主流是"远程操控 + 半自动"，司机在控制中心看屏幕操作，一个人可以管三台机。'
  },
  yard: {
    cat: '港口堆场', cls: '', title: '集装箱堆场', en: 'Container Yard · 5 High',
    desc: '集装箱在码头上是"堆"着放的，一般堆 4~6 层，靠场桥（RTG）取放。堆场位置按船期和目的地分区，配载计划要提前算好，否则会"翻箱"。',
    specs: [['堆存层数', '5', '层'], ['箱型', '40 尺 / 20 尺', ''], ['场桥', '2', '台'], ['堆场机械', 'RTG', ''], ['管理', 'TOS 系统', '']],
    point: '《港口管理》：翻箱（把上面的箱子挪开才能取下面那个）是堆场最大的效率杀手。所以"配载计划"要把同一条船、同一个卸货港的箱子放在一起。'
  },
  cold: {
    cat: '冷链物流', cls: 'm', title: '冷链仓（-18℃ 冷冻区）', en: 'Cold Storage · Frozen Zone',
    desc: '整个仓库是一台大冰箱。墙体是厚的聚氨酯保温板，屋顶有制冷机组，冷库门带门封和缓冲间，防止开门时热空气大量涌入。里面常年 -18℃。',
    specs: [['库温', '-18', '℃'], ['库容', '约 2000', '托'], ['保温层', '150', 'mm'], ['制冷机组', '3', '台'], ['温控精度', '±1', '℃']],
    point: '《冷链物流》：冷链最怕"断链"——中间任何一段温度超标，货就可能报废。所以全程要有温度记录仪，GSP/GMP 里对这一点有硬性要求。'
  },
  last: {
    cat: '末端配送', cls: 'a', title: '末端配送街区', en: 'Last Mile Delivery',
    desc: '货物从配送中心出来，最后几公里怎么送到人手上：配送员的三轮车、驿站的货架、楼下的快递柜、还有正在试点的无人配送车和无人机。',
    specs: [['配送半径', '3~5', 'km'], ['主要方式', '三轮车 / 无人车', ''], ['末端成本占比', '约 30', '%'], ['妥投方式', '上门 / 驿站 / 柜', ''], ['时效', '当日 / 次日', '']],
    point: '《配送管理》：末端是整条链里成本最高、体验最敏感的一段。快递员一天的派件量、驿站的选址、柜机的周转率，直接决定用户满意度。'
  },
  station: {
    cat: '末端节点', cls: '', title: '快递驿站', en: 'Parcel Station',
    desc: '社区里的小店，代收代发快递。快递员把整片区的包裹一次送到驿站，用户自己来取——这样一个人一天能送几百件，比挨家挨户上门效率高得多。',
    specs: [['日均处理', '400~800', '件'], ['营业时间', '8:00~21:00', ''], ['存放方式', '货架 + 编号', ''], ['收费', '派件 0.5~1 元/件', ''], ['系统', '驿站管理系统', '']],
    point: '《配送管理》：驿站是"共同配送"的典型形态，多家快递共用同一个末端节点，摊薄了最后一公里的成本。'
  },
  locker: {
    cat: '末端节点', cls: '', title: '智能快递柜', en: 'Smart Parcel Locker',
    desc: '无人值守的自提柜。快递员扫码开一个空格放进去，系统给用户发取件码；用户凭码或扫码开箱。24 小时都能取。',
    specs: [['格口数', '15~100', '个'], ['格口尺寸', '小 / 中 / 大', ''], ['取件方式', '取件码 / 扫码', ''], ['超时规则', '24h 免费', ''], ['联网', '4G / 物联网卡', '']],
    point: '《物流信息技术》：柜机是典型的"物联网终端"——每开一次箱都是一条数据，用来算周转率和选址。'
  },
  road: {
    cat: '运输', cls: '', title: '干线运输公路', en: 'Line-haul Highway',
    desc: '连接工厂、仓库、港口的"大动脉"。干线运输跑的是城市之间的长途，一辆半挂车能拉 30 吨或 60 方，单位成本比零担低得多。',
    specs: [['车道', '双向四车道', ''], ['设计时速', '80', 'km/h'], ['单车载重', '约 30', 't'], ['运输方式', '整车 / 甩挂', ''], ['成本占比', '约 50', '% (全物流)']],
    point: '《运输管理》：运输是物流成本里最大的一块。降低运输成本的三条路：提高满载率、减少空驶（回程配货）、选对运输方式（公路/铁路/水运的成本差好几倍）。'
  },
  gate: {
    cat: '园区管理', cls: '', title: '园区大门与地磅', en: 'Main Gate & Weighbridge',
    desc: '所有进出园区的车辆都要过这一关：车牌识别、预约核对、地磅称重（空车一次、重车一次，差值是装载量），然后道闸抬起放行。',
    specs: [['车道', '2 进 2 出', ''], ['地磅量程', '100', 't'], ['识别方式', '车牌 + 预约码', ''], ['单车过闸', '约 40', 's'], ['系统', 'TMS / 园区管理', '']],
    point: '《物流设施》：地磅不只是称重，还是防超载和结算运费的依据。月台预约（YMS）做得好，车辆就不用排队等位。'
  },
  pallet: {
    cat: '单元化载具', cls: 'a', title: '托盘', en: 'Pallet · Nine-block · 1200 × 1000',
    desc: '垫在货物底下的一块"活动地板"。货码在上面，叉车把货叉插进中间那层空隙，就能连货带板一次叉起一整垛。全世界尺寸就那么几种，所以货架、车厢、堆垛机货叉才能互相对得上。',
    specs: [['标准尺寸', '1200 × 1000', 'mm'], ['高度', '144', 'mm'], ['结构', '九脚型 · 3×3', ''], ['静载', '约 4000', 'kg'], ['材质', '实木 / 塑料', '']],
    point: '《物流技术》：托盘是"单元化"最基础的载具，一托就是一个搬运单位。没有它，叉车、堆垛机、输送线全都无从下手。'
  }
};

// ==================== 17. 信息卡交互 ====================
const infoCard = document.getElementById('infoCard');
const infoCat = document.getElementById('infoCat');
const infoTitle = document.getElementById('infoTitle');
const infoEn = document.getElementById('infoEn');
const infoDesc = document.getElementById('infoDesc');
const infoSpecs = document.getElementById('infoSpecs');
const infoPoint = document.getElementById('infoPoint');

function showInfo(key) {
  const d = INFO[key];
  if (!d) return;
  infoCat.className = 'info-cat ' + (d.cls || '');
  infoCat.textContent = d.cat;
  infoTitle.textContent = d.title;
  infoEn.textContent = d.en;
  infoDesc.textContent = d.desc;
  infoSpecs.innerHTML = d.specs.map(s =>
    '<div class="spec"><div class="sk">' + s[0] + '</div><div class="sv">' +
    s[1] + (s[2] ? '<u>' + s[2] + '</u>' : '') + '</div></div>'
  ).join('');
  infoPoint.textContent = d.point;
  infoCard.classList.add('show');
}
function closeInfo() { infoCard.classList.remove('show'); }

document.getElementById('infoClose').addEventListener('click', e => { e.stopPropagation(); closeInfo(); });

const btnFull = document.getElementById('btnFull');
btnFull.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
  } else {
    (document.exitFullscreen || function () {}).call(document);
  }
});
document.addEventListener('fullscreenchange', () => {
  btnFull.textContent = document.fullscreenElement ? '⛶ 退出' : '⛶ 全屏';
});

document.querySelectorAll('.viewbtn').forEach(btn => { /* 旧按钮已改为动态生成 */ });
void 0;

// ==================== 17.5 园区切换 + 机位按钮 ====================
const PARKS = {
  dc:   { name: '配送中心', views: [['overview', '全景总览'], ['recv', '收货卸车'], ['rack', '立体仓库'], ['line', '分拣作业'], ['pack', '包装加工'], ['ship', '装车发货'], ['agv', 'AGV 通道']] },
  port: { name: '港口码头', views: [['port', '码头全景'], ['portcrane', '岸桥作业'], ['yard', '集装箱堆场']] },
  cold: { name: '冷链仓',   views: [['cold', '冷库作业']] },
  last: { name: '末端配送', views: [['last', '配送街区']] },
  road: { name: '运输干线', views: [['road', '干线全景'], ['gate', '园区大门']] },
  all:  { name: '全域总览', views: [['all', '物流网络']] }
};
let currentPark = 'dc';
const parkBar = document.getElementById('parkbar');
const viewBar = document.getElementById('viewbar');

function markView(name) {
  viewBar.querySelectorAll('.viewbtn').forEach(b => b.classList.toggle('on', b.dataset.view === name));
}

function renderParks() {
  parkBar.innerHTML = '';
  Object.keys(PARKS).forEach(k => {
    const b = document.createElement('button');
    b.className = 'parkbtn' + (k === currentPark ? ' on' : '');
    b.textContent = PARKS[k].name;
    b.addEventListener('click', () => {
      currentPark = k;
      renderParks(); renderViews();
      goView(PARKS[k].views[0][0]);
      closeInfo();
    });
    parkBar.appendChild(b);
  });
}

function renderViews() {
  viewBar.innerHTML = '';
  PARKS[currentPark].views.forEach((v, i) => {
    const b = document.createElement('button');
    b.className = 'viewbtn' + (i === 0 ? ' on' : '');
    b.dataset.view = v[0];
    b.textContent = v[1];
    b.addEventListener('click', () => {
      markView(v[0]);
      goView(v[0]);
      closeInfo();
    });
    viewBar.appendChild(b);
  });
}

renderParks();
renderViews();

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeInfo();
  if (e.key === 'r' || e.key === 'R') {
    goView(PARKS[currentPark].views[0][0]);
    markView(PARKS[currentPark].views[0][0]);
  }
});

// ==================== 18. 设备浮标 ====================
const TAG_DEFS = [
  { key: 'dock',    name: '收货月台', code: 'IN-DOCK', pos: new THREE.Vector3(-80, 6.6, 6) },
  { key: 'dws',     name: 'DWS 扫码', code: 'DWS-01',  pos: new THREE.Vector3(-62, 4.7, 5.5) },
  { key: 'rack',    name: '立体仓库', code: 'AS/RS',   pos: new THREE.Vector3(-16, 13.8, -9) },
  { key: 'crane',   name: '堆垛机',   code: 'SC-01/02', pos: new THREE.Vector3(-16, 15.2, -12.7) },
  { key: 'sorter',  name: '交叉带分拣', code: 'SR-01', pos: new THREE.Vector3(44, 3.2, 2.5) },
  { key: 'packing', name: '复核打包', code: 'PK-01',   pos: new THREE.Vector3(61, 3.2, -1.5) },
  { key: 'outdock', name: '发货月台', code: 'OUT-DOCK', pos: new THREE.Vector3(76, 6.6, 5) },
  { key: 'agv',     name: 'AGV 车队', code: '×8',       pos: new THREE.Vector3(-14, 2.6, 11) },
  { key: 'port',    name: '港口码头', code: 'PORT',     pos: new THREE.Vector3(420, 34, 0) },
  { key: 'cold',    name: '冷链仓',   code: 'COLD -18', pos: new THREE.Vector3(-290, 22, 0) },
  { key: 'last',    name: '末端配送', code: 'LAST MILE', pos: new THREE.Vector3(0, 14, 225) },
  { key: 'gate',    name: '园区大门', code: 'GATE',     pos: new THREE.Vector3(50, 13, 52) }
];

const tagLayer = document.getElementById('tags');
const tagEls = TAG_DEFS.map(def => {
  const node = document.createElement('div');
  node.className = 'tag';
  node.innerHTML = '<span class="d"></span><b>' + def.name + '</b><i>' + def.code + '</i>';
  node.addEventListener('click', () => { showInfo(def.key); focusDevice(def.key); });
  tagLayer.appendChild(node);
  return { node: node, def: def };
});

const VIEW_FOR = {
  dock: 'recv', dws: 'recv', receive: 'recv',
  rack: 'rack', crane: 'crane',
  conveyor: 'line', sorter: 'line', packing: 'line',
  packline: 'pack', valueadd: 'pack',
  outdock: 'ship', agv: 'agv', pallet: 'line',
  port: 'port', portcrane: 'portcrane', yard: 'yard',
  cold: 'cold', last: 'last', station: 'last', locker: 'last',
  gate: 'gate'
};

function focusDevice(key) {
  if (!devices[key]) return;
  const b = new THREE.Box3().setFromObject(devices[key]);
  const c = b.getCenter(new THREE.Vector3());
  const size = b.getSize(new THREE.Vector3());
  const v = VIEW_PRESETS[VIEW_FOR[key]] || VIEW_PRESETS.overview;
  const dist = key === 'pallet' ? 5.2 : Math.max(16, Math.min(120, size.length() * 0.78));

  const right = new THREE.Vector3(Math.cos(v.theta), 0, -Math.sin(v.theta));
  CAM.tTarget.copy(c).addScaledVector(right, dist * 0.16);
  CAM.tTarget.y = Math.max(1.5, CAM.tTarget.y);
  CAM.tRadius = dist;

  let dTheta = v.theta - CAM.tTheta;
  while (dTheta > Math.PI) dTheta -= Math.PI * 2;
  while (dTheta < -Math.PI) dTheta += Math.PI * 2;
  CAM.tTheta += dTheta;
  CAM.tPhi = v.phi;
  CAM.vTheta = 0; CAM.vPhi = 0;
}

const _proj = new THREE.Vector3();
function updateTags() {
  const w = window.innerWidth, h = window.innerHeight;
  for (let i = 0; i < tagEls.length; i++) {
    const t = tagEls[i];
    if (camera.position.distanceTo(t.def.pos) > 340) { t.node.classList.add('off'); continue; }
    _proj.copy(t.def.pos).project(camera);
    if (_proj.z > 1 || _proj.z < -1) { t.node.classList.add('off'); continue; }
    const sx = (_proj.x * 0.5 + 0.5) * w;
    const sy = (-_proj.y * 0.5 + 0.5) * h;
    if (sx < -80 || sx > w + 80 || sy < -40 || sy > h + 40) { t.node.classList.add('off'); continue; }
    t.node.classList.remove('off');
    t.node.style.left = sx.toFixed(1) + 'px';
    t.node.style.top = sy.toFixed(1) + 'px';
  }
}

// ==================== 19. HUD 数据 ====================
const HUD = {
  util: RACK.used / RACK.total,
  total: 41286, rate: 11850, agv: 8,
  spark: []
};
for (let i = 0; i < 40; i++) HUD.spark.push(24 + Math.random() * 26 + Math.sin(i * 0.5) * 8);

const elUtilNum = document.getElementById('utilNum');
const elGaugeBar = document.getElementById('gaugeBar');
const elUsed = document.getElementById('usedSlot');
const elFree = document.getElementById('freeSlot');
const elKpiAgv = document.getElementById('kpiAgv');
const elKpiRate = document.getElementById('kpiRate');
const elKpiTotal = document.getElementById('kpiTotal');
const elKpiTurn = document.getElementById('kpiTurn');
const elSparkNow = document.getElementById('sparkNow');
const elSparkLine = document.getElementById('sparkLine');
const elSparkFill = document.getElementById('sparkFillPath');
const elSparkDot = document.getElementById('sparkDot');
const elClock = document.getElementById('clock');
const elDevList = document.getElementById('devList');
const GAUGE_LEN = 2 * Math.PI * 26;

function fmt(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function refreshHUD() {
  const pct = Math.round(HUD.util * 100);
  elUtilNum.innerHTML = pct + '<span>%</span>';
  elGaugeBar.style.strokeDashoffset = (GAUGE_LEN * (1 - HUD.util)).toFixed(1);
  elUsed.textContent = Math.round(HUD.util * RACK.total);
  elFree.textContent = RACK.total - Math.round(HUD.util * RACK.total);
  elKpiAgv.innerHTML = HUD.agv + '<u>台</u>';
  elKpiRate.innerHTML = fmt(HUD.rate) + '<u>件/h</u>';
  elKpiTotal.innerHTML = fmt(HUD.total) + '<u>件</u>';
  elKpiTurn.innerHTML = (1.7 + Math.random() * 0.2).toFixed(1) + '<u>天</u>';

  const n = HUD.spark.length;
  const max = Math.max.apply(null, HUD.spark) * 1.15;
  let pts = [], d = '';
  HUD.spark.forEach((v, i) => {
    const x = (i / (n - 1)) * 200;
    const y = 36 - (v / max) * 32;
    pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
  });
  elSparkLine.setAttribute('points', pts.join(' '));
  elSparkFill.setAttribute('d', d + ' L200 38 L0 38 Z');
  const last = pts[n - 1].split(',');
  elSparkDot.setAttribute('cx', last[0]);
  elSparkDot.setAttribute('cy', last[1]);
  elSparkNow.textContent = Math.round(HUD.spark[n - 1]) + ' 件';

  const rows = [
    ['收货月台 IN-01', '卸车中', 'busy', 0.78],
    ['DWS 扫码门', 'RUN', 'run', 0.91],
    ['堆垛机 SC-01', 'RUN', 'run', 0.86],
    ['堆垛机 SC-02', 'BUSY', 'busy', 0.74],
    ['分拣主线 CV-01', 'RUN', 'run', 0.94],
    ['交叉带 SR-01', 'RUN', 'run', 0.88],
    ['复核打包 PK-01', 'BUSY', 'busy', 0.63],
    ['AGV 车队', '8 / 8 在线', 'run', 0.82]
  ];
  elDevList.innerHTML = rows.map(r =>
    '<div class="devrow ' + (r[2] === 'idle' ? 'idle' : r[2] === 'busy' ? 'busy' : '') + '">' +
    '<span class="nm">' + r[0] + '</span>' +
    '<span class="bar-mini"><i style="width:' + Math.round(r[3] * 100) + '%"></i></span>' +
    '<span class="st">' + r[1] + '</span></div>'
  ).join('');
}

setInterval(() => {
  HUD.total += Math.floor(Math.random() * 9) + 2;
  HUD.rate = 11200 + Math.floor(Math.random() * 900);
  HUD.util = Math.min(0.94, HUD.util + (Math.random() - 0.45) * 0.004);
  HUD.spark.shift();
  HUD.spark.push(22 + Math.random() * 30 + Math.sin(Date.now() * 0.0009) * 9);
  refreshHUD();
}, 1400);
refreshHUD();

setInterval(() => {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  elClock.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}, 1000);

// ---- 作业流程条：随作业节奏推进
const FLOW_STEPS = ['到货', '卸车', '扫码', '上架', '存储', '出库', '分拣', '复核', '装车'];
const flowEl = document.getElementById('flow');
flowEl.innerHTML = FLOW_STEPS.map((s, i) =>
  (i ? '<span class="fa">›</span>' : '') + '<span class="fi" data-i="' + i + '">' + s + '</span>'
).join('');
const flowItems = Array.from(flowEl.querySelectorAll('.fi'));
let flowIdx = 0;
setInterval(() => {
  flowItems.forEach((el, i) => {
    el.classList.toggle('on', i === flowIdx);
    el.classList.toggle('done', i < flowIdx);
  });
  flowIdx = (flowIdx + 1) % flowItems.length;
}, 1600);

// ==================== 20. 后期处理：泛光 ====================
const rtSize = new THREE.Vector2();
renderer.getDrawingBufferSize(rtSize);
let SS = (window.devicePixelRatio || 1) > 1.5 ? 1.0 : 1.45;
let BW = Math.max(2, Math.floor(rtSize.x / 3));
let BH = Math.max(2, Math.floor(rtSize.y / 3));

const rtScene = new THREE.WebGLRenderTarget(Math.floor(rtSize.x * SS), Math.floor(rtSize.y * SS), {
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: true
});
const rtA = new THREE.WebGLRenderTarget(BW, BH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false });
const rtB = new THREE.WebGLRenderTarget(BW, BH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false });

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadScene = new THREE.Scene();
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const thresholdMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, threshold: { value: 0.95 } },
  vertexShader: VS,
  fragmentShader: [
    'uniform sampler2D tDiffuse; uniform float threshold; varying vec2 vUv;',
    'void main(){',
    '  vec3 c = texture2D(tDiffuse, vUv).rgb;',
    '  float l = max(c.r, max(c.g, c.b));',
    '  float w = smoothstep(threshold, threshold + 0.32, l);',
    '  gl_FragColor = vec4(c * w, 1.0);',
    '}'
  ].join('\n'), depthTest: false, depthWrite: false
});

const blurMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(1 / BW, 0) } },
  vertexShader: VS,
  fragmentShader: [
    'uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;',
    'void main(){',
    '  vec3 s = texture2D(tDiffuse, vUv).rgb * 0.2270270;',
    '  s += texture2D(tDiffuse, vUv + dir * 1.3846154).rgb * 0.3162162;',
    '  s += texture2D(tDiffuse, vUv - dir * 1.3846154).rgb * 0.3162162;',
    '  s += texture2D(tDiffuse, vUv + dir * 3.2307692).rgb * 0.0702703;',
    '  s += texture2D(tDiffuse, vUv - dir * 3.2307692).rgb * 0.0702703;',
    '  gl_FragColor = vec4(s, 1.0);',
    '}'
  ].join('\n'), depthTest: false, depthWrite: false
});

const compMat = new THREE.ShaderMaterial({
  uniforms: { tScene: { value: null }, tBloom: { value: null }, strength: { value: 0.35 }, time: { value: 0 } },
  vertexShader: VS,
  fragmentShader: [
    'uniform sampler2D tScene; uniform sampler2D tBloom;',
    'uniform float strength; uniform float time; varying vec2 vUv;',
    'void main(){',
    '  vec3 base = texture2D(tScene, vUv).rgb;',
    '  vec3 bl = texture2D(tBloom, vUv).rgb;',
    '  vec3 col = base + bl * strength;',
    '  float d = distance(vUv, vec2(0.5));',
    '  col *= 1.0 - smoothstep(0.52, 1.0, d) * 0.42;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n'), depthTest: false, depthWrite: false
});

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), thresholdMat);
quad.frustumCulled = false;
quadScene.add(quad);

function renderComposite() {
  // 白天场景直接渲染到屏幕：不走离屏 + 泛光合成。
  // 原因：1) 省一遍全屏渲染，性能明显改善；2) 白天本来就不需要灯带发晕；
  //       3) 离屏路径下阴影贴图的生成不够稳定。
  if (typeof DAYLIGHT_MODE !== "undefined" && DAYLIGHT_MODE) {
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(scene, camera);
    return;
  }
  renderer.setRenderTarget(rtScene);
  renderer.clear();
  renderer.render(scene, camera);

  quad.material = thresholdMat;
  thresholdMat.uniforms.tDiffuse.value = rtScene.texture;
  renderer.setRenderTarget(rtA);
  renderer.clear();
  renderer.render(quadScene, quadCam);

  quad.material = blurMat;
  blurMat.uniforms.tDiffuse.value = rtA.texture;
  blurMat.uniforms.dir.value.set(1 / BW, 0);
  renderer.setRenderTarget(rtB);
  renderer.clear();
  renderer.render(quadScene, quadCam);

  blurMat.uniforms.tDiffuse.value = rtB.texture;
  blurMat.uniforms.dir.value.set(0, 1 / BH);
  renderer.setRenderTarget(rtA);
  renderer.clear();
  renderer.render(quadScene, quadCam);

  quad.material = compMat;
  compMat.uniforms.tScene.value = rtScene.texture;
  compMat.uniforms.tBloom.value = rtA.texture;
  renderer.setRenderTarget(null);
  renderer.clear();
  renderer.render(quadScene, quadCam);
}

// ==================== 21. 主循环 ====================
const DAYLIGHT_MODE = true;
const clock = new THREE.Clock();
let fpsAcc = 0, fpsFrames = 0, perfChecked = false;
const SUN = scene.getObjectByName('sunLight');
const HEMI = scene.getObjectByName('hemiLight');
const AMB = scene.getObjectByName('ambLight');
const SKY = scene.getObjectByName('skyDome');
const tmpV = new THREE.Vector3();
let frame = 0;

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

// 堆垛机状态推进
function updateCrane(c, dt, et, idx) {
  // —— 有任务：被货物"叫"过来取货
  if (c.job) {
    const j = c.job;
    const dx = c.tx - c.group.position.x;
    const dy = c.ty - c.carriage.position.y;
    if (j.phase === 0) {
      c.group.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 12);
      c.carriage.position.y += Math.sign(dy) * Math.min(Math.abs(dy), dt * 4.5);
      if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) { j.phase = 1; j.t = 0; }
    } else if (j.phase === 1) {
      j.t += dt;
      if (j.t > 0.55) {
        j.s.attach = { obj: c.carriage, off: new THREE.Vector3(0, 0.42, 0) };
        j.s.mesh.rotation.y = 0;
        c.ty = 9.4;
        j.phase = 2; j.t = 0;
      }
    } else if (j.phase === 2) {
      c.carriage.position.y += (c.ty - c.carriage.position.y) * Math.min(1, dt * 1.5);
      j.t += dt;
      if (j.t > 2.4) {
        j.s.attach = null;
        j.s.assignedTo = null;
        j.s.mesh.visible = false;
        j.s.mesh.scale.setScalar(1);
        const inIdx = findStage(j.s, '在库存储');
        if (inIdx >= 0) j.s.t = stageStart(inIdx);
        c.job = null; c.hold = 0;
        if (typeof SIM !== 'undefined') SIM.stats.crane[idx] = (SIM.stats.crane[idx] || 0) + 1;
        c.tx = RACK.x0 + 6 + Math.random() * 18;
      }
    }
    c.rope.geometry.setFromPoints([
      new THREE.Vector3(0, RACK.topY + 0.45, 0),
      new THREE.Vector3(0, c.carriage.position.y + 0.15, 0)
    ]);
    const bk = 0.35 + Math.abs(Math.sin(et * 4 + idx)) * 0.65;
    c.beacon.material.color.setRGB(bk, bk * 0.7, bk * 0.28);
    return;
  }
  const dx = c.tx - c.group.position.x;
  const dy = c.ty - c.carriage.position.y;
  if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
    c.hold += dt;
    const k = Math.min(1, c.hold / 1.2);
    const ext = Math.sin(k * Math.PI) * 1.6;
    c.forks.forEach(f => { f.position.z = ext * c.side; });
    c.load.position.z = ext * c.side;
    if (c.hold > 2.4) {
      c.hold = 0;
      c.tx = c.minX + Math.random() * (c.maxX - c.minX);
      c.ty = 1.15 + Math.floor(Math.random() * RACK.layers) * RACK.layerH + 0.55;
      c.side = Math.random() > 0.5 ? 1 : -1;
    }
  } else {
    c.group.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 9);
    c.carriage.position.y += Math.sign(dy) * Math.min(Math.abs(dy), dt * 3.4);
    c.forks.forEach(f => { f.position.z *= 0.9; });
    c.load.position.z *= 0.9;
  }
  c.rope.geometry.setFromPoints([
    new THREE.Vector3(0, RACK.topY + 0.45, 0),
    new THREE.Vector3(0, c.carriage.position.y + 0.15, 0)
  ]);
  const bk = 0.35 + Math.abs(Math.sin(et * 2.4 + idx)) * 0.65;
  c.beacon.material.color.setRGB(bk, bk * 0.7, bk * 0.28);
  c.beacon.scale.setScalar(1 + Math.sin(et * 4 + idx) * 0.07);
}

// 分区显隐：相机远离某个园区时整体隐藏，保住帧率
const ZONE_CHECK = [];
function initZoneCulling() {
  const add = (g, cx, cz, r) => {
    if (!g) return;
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });   // 外围园区不参与阴影计算
    ZONE_CHECK.push({ g: g, c: new THREE.Vector3(cx, 0, cz), r: r });
  };
  if (typeof portGroup !== 'undefined') add(portGroup, 420, 0, 360);
  if (typeof coldGroup !== "undefined") add(coldGroup, -290, 0, 330);
  if (typeof lastGroup !== "undefined") add(lastGroup, 0, 230, 160);
}
initZoneCulling();

// 分区渲染：拉远看全域时全部显示；贴近某个园区时只画附近几个区，省显卡
function updateZoneCulling() {
  const wide = CAM.radius > 480;
  if (wide) {
    ZONE_CHECK.forEach(z => { z.g.visible = true; });
    return;
  }
  const allowed = new Set();
  for (let i = 0; i < ZONE_CHECK.length; i++) {
    const z = ZONE_CHECK[i];
    const near = z.c === null || camera.position.distanceTo(z.c) < z.r;
    z.g.visible = near;
    if (near) allowed.add(z.key);
  }
  // 配送中心（没有独立 group）始终显示
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.06);
  const et = clock.elapsedTime;
  frame++;

  // 相机
  applyKeyboardPan(dt);
  if (!CAM.down) {
    CAM.tTheta += CAM.vTheta;
    CAM.tPhi += CAM.vPhi;
    CAM.tPhi = Math.max(0.16, Math.min(1.44, CAM.tPhi));
    CAM.vTheta *= 0.93; CAM.vPhi *= 0.93;
  }
  CAM.theta += (CAM.tTheta - CAM.theta) * Math.min(1, dt * 9);
  CAM.phi += (CAM.tPhi - CAM.phi) * Math.min(1, dt * 9);
  CAM.radius += (CAM.tRadius - CAM.radius) * Math.min(1, dt * 5.5);
  CAM.target.lerp(CAM.tTarget, Math.min(1, dt * 5.5));
  applyCamera();

  // 雾随观察距离自适应：拉远看全域时不能让远处的园区被雾吃掉
  scene.fog.near = Math.max(260, CAM.radius * 1.9);
  scene.fog.far = Math.max(1100, CAM.radius * 4.6);

  // 堆垛机 ×2
  const simDt = dt * (typeof SIM !== 'undefined' ? SIM.speedMul : 1);
  ANIM.cranes.forEach((c, i) => updateCrane(c, simDt, et, i));

  // AGV
  updateAGVs(dt);

  // 分拣包裹
  for (let i = 0; i < ANIM.parcels.length; i++) {
    const p = ANIM.parcels[i];
    const ud = p.userData;
    ud.u += dt * ud.speed;
    if (ud.u >= 1) {
      ud.u = 0;
      ud.chute = (Math.random() * CHUTES.length) | 0;
      ud.speed = 0.05 + Math.random() * 0.018;
    }
    parcelPos(ud.u, ud.chute, tmpV);
    p.position.copy(tmpV);
    p.rotation.y = ud.u > 0.72 ? (ud.u - 0.72) * 2.2 : 0;
    const sc = ud.u > 0.94 ? Math.max(0.001, (1 - ud.u) / 0.06) : 1;
    p.scale.setScalar(sc);
  }

  // 收货线上的托盘流
  for (let i = 0; i < ANIM.palletFlow.length; i++) {
    const p = ANIM.palletFlow[i];
    const ud = p.userData;
    ud.t += dt * ud.speed;
    if (ud.t >= 1) ud.t = 0;
    const t = ud.t;
    const x = RECV.x0 + 2 + t * (RECV.x1 - RECV.x0 + 1.5);
    const drop = Math.max(0, t - 0.86) * 2.4;
    p.position.set(x, RECV.y + 0.05 - drop, RECV.z);
  }

  // DWS 扫描光
  if (ANIM.scan) {
    ANIM.scan.position.y = RECV.y + 0.9 + Math.sin(et * 3) * 0.72;
    ANIM.scan.material.opacity = 0.1 + Math.abs(Math.sin(et * 3)) * 0.14;
  }

  // —— 固定白天光照（去掉了昼夜循环：演示时画面不该随机变黑）
  // 太阳跟着视野中心移动，保证"你看哪里，哪里的影子就在"
  if (SUN && frame % 6 === 0) {
    const cx = CAM.target.x, cz = CAM.target.z;
    // 太阳放在画面左侧偏后：能同时看到受光面和背光面，立体感最强
    SUN.position.set(cx - 230, 165, cz - 120);
    SUN.target.position.set(cx, 0, cz);
    SUN.target.updateMatrixWorld();
    SUN.intensity = 2.0;
    SUN.color.setRGB(1.0, 0.96, 0.90);
    SUN.castShadow = true;
    HEMI.intensity = 0.30;
    if (AMB) AMB.intensity = 0.05;
    scene.fog.color.setRGB(0.52, 0.58, 0.66);
    if (typeof compMat !== "undefined" && compMat.uniforms) {
      compMat.uniforms.strength.value = 0.10;
    }
  }
  // —— 港口岸桥：完整的「下降抓箱 → 提升 → 横移 → 下降落箱」循环
  if (typeof quayCranes !== "undefined") {
    const KF = [
      { t: 0.00, x: 54, y: 21.4 },   // 船侧，吊具降到舱面
      { t: 0.13, x: 54, y: 21.4 },   // 抓箱（停顿）
      { t: 0.30, x: 54, y: 4.0 },    // 提升
      { t: 0.52, x: 6,  y: 4.0 },    // 横移到码头侧
      { t: 0.68, x: 6,  y: 22.0 },   // 下降落箱
      { t: 0.79, x: 6,  y: 22.0 },   // 解锁（停顿）
      { t: 0.90, x: 6,  y: 4.0 },    // 空钩提升
      { t: 1.00, x: 54, y: 4.0 }     // 返回船侧
    ];
    const sample = (p) => {
      for (let k = 0; k < KF.length - 1; k++) {
        if (p >= KF[k].t && p <= KF[k + 1].t) {
          const r = (p - KF[k].t) / Math.max(0.0001, KF[k + 1].t - KF[k].t);
          const e = r * r * (3 - 2 * r);
          return { x: KF[k].x + (KF[k + 1].x - KF[k].x) * e, y: KF[k].y + (KF[k + 1].y - KF[k].y) * e };
        }
      }
      return { x: KF[KF.length - 1].x, y: KF[KF.length - 1].y };
    };
    for (let i = 0; i < quayCranes.length; i++) {
      const c = quayCranes[i];
      // —— 有任务：被货物"叫"过来吊箱
      if (c.job) {
        const j = c.job;
        const shipX = j.s.mesh.position.x - c.group.position.x;
        if (j.phase === 0) {
          c.trolley.position.x += (shipX - c.trolley.position.x) * Math.min(1, dt * 1.3);
          c.spreader.position.y += (-20.5 - c.spreader.position.y) * Math.min(1, dt * 1.3);
          if (Math.abs(c.trolley.position.x - shipX) < 1.2 && c.spreader.position.y < -19.5) {
            j.phase = 1; j.t = 0;
          }
        } else if (j.phase === 1) {
          j.t += dt;
          if (j.t > 0.45) {
            j.s.attach = { obj: c.spreader, off: new THREE.Vector3(0, -3.6, 0) };
            j.phase = 2; j.t = 0;
          }
        } else if (j.phase === 2) {
          c.spreader.position.y += (-3.5 - c.spreader.position.y) * Math.min(1, dt * 1.1);
          if (c.spreader.position.y > -4.5) { j.phase = 3; j.t = 0; }
        } else if (j.phase === 3) {
          j.t += dt;
          c.trolley.position.x += (60 - c.trolley.position.x) * Math.min(1, dt * 1.0);
          if (j.t > 3.2) { j.phase = 4; j.t = 0; }
        } else if (j.phase === 4) {
          j.s.attach = null;
          j.s.assignedTo = null;
          const outIdx = findStage(j.s, '装船出口');
          if (outIdx >= 0) j.s.t = stageStart(outIdx);
          j.s.mesh.scale.setScalar(1);
          if (typeof SIM !== 'undefined') SIM.stats.quay[i] = (SIM.stats.quay[i] || 0) + 1;
          c.job = null;
          c.trolley.position.x = 50;
          c.spreader.position.y = -4;
        }
        c.cableMesh.scale.y = Math.max(0.3, -c.spreader.position.y - 1.2);
        c.cableMesh.position.y = c.spreader.position.y / 2 - 0.4;
        c.cargo.visible = false;
        continue;
      }
      const T = 15;
      const p = ((et + i * 5.0) % T) / T;
      const v = sample(p);
      c.trolley.position.x = v.x;
      c.spreader.position.y = -v.y;
      // 吊索随高度伸缩
      c.cableMesh.scale.y = Math.max(0.3, v.y - 1.2);
      c.cableMesh.position.y = -v.y / 2 - 0.4;
      // 抓箱状态：0.13~0.79 之间箱子跟着吊具，其余时间箱子"留在原地"
      const carrying = p > 0.13 && p < 0.79;
      c.cargo.visible = carrying;
      if (carrying) {
        c.cargo.position.set(0, -2.0, 0);
        c.cargo.rotation.set(0, 0, 0);
      }
    }
  }
  // —— 港内集卡往返于岸桥与堆场之间
  if (typeof portTrucks !== "undefined") {
    for (let i = 0; i < portTrucks.length; i++) {
      const t = portTrucks[i];
      t.t = (t.t + dt * t.speed) % 2;
      const k = t.t < 1 ? t.t : 2 - t.t;
      t.g.position.x = 300 + k * 165;
      t.g.rotation.y = t.t < 1 ? 0 : Math.PI;
      t.g.position.z = -18 + (i % 3) * 16;
    }
  }
  // —— 货物实体：一票货跑完全程
  if (typeof updateShipments === 'function') updateShipments(dt * (typeof SIM !== 'undefined' ? SIM.orderMul : 1), et);
  // —— 跨园区干线卡车：发货月台 ⇄ 港口堆场
  if (typeof dispatchTrucks !== 'undefined') {
    for (let i = 0; i < dispatchTrucks.length; i++) {
      const t = dispatchTrucks[i];
      t.route.update(dt, t.obj);
      if (t.obj.userData.cargo) t.obj.userData.cargo.visible = t.route.loaded;
    }
  }
  // —— 干线卡车循环行驶
  if (typeof roadTrucks !== "undefined") {
    for (let i = 0; i < roadTrucks.length; i++) {
      const t = roadTrucks[i];
      t.x += t.dir * t.speed * dt;
      if (t.x > 585) t.x = -385;
      if (t.x < -385) t.x = 585;
      t.g.position.x = t.x;
    }
  }
  // —— 末端：无人车沿街跑、无人机悬停
  if (ANIM.lastRobots) {
    ANIM.lastRobots.forEach((r, i) => {
      r.t = (r.t + dt * 0.06) % 1;
      const k = r.t < 0.5 ? r.t : 1 - r.t;
      r.g.position.x = -70 + k * 2 * 150;
      r.g.position.z = 200 + (i ? 3.2 : -3.2);
      r.g.rotation.y = r.t < 0.5 ? Math.PI / 2 : -Math.PI / 2;
    });
  }
  // —— 末端无人机：沿着完整航线往返飞
  if (ANIM.drone && ANIM.dronePath) {
    const T = 26;
    const cyc = (et % T) / T;
    let u, dir;
    if (cyc < 0.5) { u = cyc * 2; dir = 1; } else { u = 2 - cyc * 2; dir = -1; }
    // 两端减速停留
    const ease = (x) => {
      if (x < 0.08) return 0.08 * (x / 0.08) * (x / 0.08) * 0.5 + 0;   // 起步加速
      return x;
    };
    const uu = Math.min(0.999, Math.max(0.001, u));
    const pos = ANIM.dronePath.getPointAt(uu);
    ANIM.drone.position.copy(pos);
    const tan = ANIM.dronePath.getTangentAt(uu);
    const yaw = Math.atan2(tan.x * dir, tan.z * dir);
    ANIM.drone.rotation.y = yaw;
    ANIM.drone.rotation.z = Math.sin(et * 1.6) * 0.05;
    // 接近投递点时包裹放下
    if (ANIM.droneParcel) {
      const landing = Math.abs(u - 1) < 0.02;
      ANIM.droneParcel.visible = !landing;
    }
  }
  if (ANIM.coldFans) {
    ANIM.coldFans.forEach((f, i) => { f.rotation.z = et * (2 + i * 0.3); });
  }
  if (ANIM.coldFog) {
    ANIM.coldFog.forEach((m, i) => {
      m.material.opacity = 0.09 + Math.abs(Math.sin(et * 0.8 + i)) * 0.1;
    });
  }

  updateZoneCulling();
  if (typeof updateStats === 'function') updateStats(dt);
  if (typeof updateTrack === 'function') updateTrack(dt);
  if (typeof updateTour === 'function') updateTour(dt);
  if (typeof updateMini === 'function') updateMini(dt);

  if (frame % 3 === 0) updateHover();
  updateTags();

  compMat.uniforms.time.value = et;
  renderComposite();

  fpsAcc += dt; fpsFrames++;
  if (fpsAcc >= 1) {
    window.__fps = Math.round(fpsFrames / fpsAcc);
    fpsAcc = 0; fpsFrames = 0;
    if (!perfChecked && et > 7) {
      perfChecked = true;
      if (window.__fps < 52 && SS > 1.0) {
        SS = 1.0;
        renderer.getDrawingBufferSize(rtSize);
        rtScene.setSize(Math.floor(rtSize.x), Math.floor(rtSize.y));
      }
      if (window.__fps < 22 && renderer.shadowMap.enabled) {
        renderer.shadowMap.enabled = false;
        scene.traverse(o => { if (o.isMesh && o.material) o.material.needsUpdate = true; });
        window.__lowPerf = true;
      }
    }
  }
}

// ==================== 22. 自适应 ====================
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.getDrawingBufferSize(rtSize);
  rtScene.setSize(Math.floor(rtSize.x * SS), Math.floor(rtSize.y * SS));
  BW = Math.max(2, Math.floor(rtSize.x / 3));
  BH = Math.max(2, Math.floor(rtSize.y / 3));
  rtA.setSize(BW, BH);
  rtB.setSize(BW, BH);
  blurMat.uniforms.dir.value.set(1 / BW, 0);
}
window.addEventListener('resize', onResize);

// ==================== 23. 启动 ====================
applyCamera();
// 延后一帧启动主循环，避免后面 3c 段里的 let 变量还在暂时性死区
setTimeout(animate, 16);

// 白天场景：把所有实体恢复到"投射 + 接收"阴影
// （暗场版本为了性能关掉过一部分，现在要全部打开才有立体感）
(function restoreShadows() {
  var skip = { skyDome: 1 };
  scene.traverse(function (o) {
    if (!o.isMesh) return;
    if (o.name && skip[o.name]) return;
    if (o.material && o.material.isMeshBasicMaterial) return;   // 灯带、发光体不投影
    o.castShadow = true;
    o.receiveShadow = true;
  });
})();

// 统一压低环境反射强度（默认 1.0 会让金属和浅色表面过曝）
(function tuneEnvIntensity() {
  scene.traverse(function (o) {
    if (!o.isMesh) return;
    var mats = Array.isArray(o.material) ? o.material : [o.material];
    for (var i = 0; i < mats.length; i++) {
      var m = mats[i];
      if (m && m.isMeshStandardMaterial && m.envMapIntensity !== undefined) {
        m.envMapIntensity = (typeof ENV_INTENSITY !== "undefined") ? ENV_INTENSITY : 0.35;
        m.needsUpdate = true;
      }
    }
  });
})();

window.__warehouse = { CAM, camera, scene, renderer, RACK, devices, agvs, ANIM, goView, shipments };

window.addEventListener('load', () => {
  setTimeout(() => {
    const l = document.getElementById('loader');
    if (!l) return;
    l.style.transition = 'opacity .5s ease';
    l.style.opacity = '0';
    l.style.pointerEvents = 'none';
    setTimeout(() => {
      if (l.parentNode) l.parentNode.removeChild(l);
      const hud = document.querySelector('.hud');
      if (hud) { hud.style.opacity = '0.999'; void hud.offsetHeight; hud.style.opacity = ''; }
    }, 560);
  }, 260);
});
