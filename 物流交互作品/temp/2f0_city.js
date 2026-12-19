// ==================== 33.5 居民楼（写实版）====================
// 手法：用 canvas 现场画"立面贴图"，再用 repeat 平铺到整面墙。
// 一张贴图代表 2 列 × 2 层（4 个开间），比单开间更有变化、重复感更弱。
// 里面塞进窗框、玻璃反光、窗帘、空调外机、窗台、雨痕、墙面污渍。

// ---- 立面贴图：一张 512×512 = 2 列开间 × 2 层
function makeFacadeTexture(opt) {
  const o = opt || {};
  const S = 512;
  const HALF = S / 2;                 // 一格 = 一个开间 × 一层
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d');

  const wall = o.wall || '#a89e8c';

  // 墙面底色 + 颗粒
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, S, S);
  const img = ctx.getImageData(0, 0, S, S);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);

  // 板缝（竖）
  ctx.strokeStyle = 'rgba(150,142,132,0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x < S; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
  }

  // 画一格（一层的一个开间）
  function drawBay(ox, oy, seed) {
    const W2 = HALF, H2 = HALF;

    // 楼板横带（这一层底边）
    ctx.fillStyle = 'rgba(118,110,100,0.50)';
    ctx.fillRect(ox, oy + H2 - 12, W2, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(ox, oy + H2 - 13, W2, 2);

    // 窗户（占开间 52% 宽、56% 高）
    const ww = W2 * 0.52, wh = H2 * 0.56;
    const wx = ox + (W2 - ww) / 2;
    const wy = oy + H2 * 0.16;

    // 窗洞内阴影
    ctx.fillStyle = 'rgba(96,90,82,0.55)';
    ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
    // 窗框
    ctx.fillStyle = o.frame || '#ece8e0';
    ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
    // 玻璃
    const tones = ['#2c3a44', '#36454f', '#283640', '#3d4f5e'];
    ctx.fillStyle = tones[seed % tones.length];
    ctx.fillRect(wx, wy, ww, wh);
    // 反光
    const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
    g.addColorStop(0, 'rgba(205,228,248,0.45)');
    g.addColorStop(0.4, 'rgba(205,228,248,0.06)');
    g.addColorStop(0.65, 'rgba(235,248,255,0.26)');
    g.addColorStop(1, 'rgba(205,228,248,0.04)');
    ctx.fillStyle = g;
    ctx.fillRect(wx, wy, ww, wh);
    // 窗框分格
    ctx.strokeStyle = o.frame || '#ece8e0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.42); ctx.lineTo(wx + ww, wy + wh * 0.42);
    ctx.stroke();

    // 窗帘（一半概率）
    if (seed % 2 === 0) {
      const cw = ww * 0.38;
      const left = seed % 4 === 0;
      ctx.fillStyle = ['rgba(228,220,204,0.88)', 'rgba(196,186,172,0.84)', 'rgba(214,200,182,0.88)'][seed % 3];
      ctx.fillRect(left ? wx : wx + ww - cw, wy, cw, wh);
      ctx.strokeStyle = 'rgba(152,142,130,0.32)';
      ctx.lineWidth = 1.5;
      for (let k = 1; k < 5; k++) {
        const x = (left ? wx : wx + ww - cw) + (cw / 5) * k;
        ctx.beginPath(); ctx.moveTo(x, wy); ctx.lineTo(x, wy + wh); ctx.stroke();
      }
    }

    // 窗台外挑
    ctx.fillStyle = '#e0d8cc';
    ctx.fillRect(wx - 7, wy + wh + 2, ww + 14, 6);
    ctx.fillStyle = 'rgba(72,66,60,0.42)';
    ctx.fillRect(wx - 7, wy + wh + 8, ww + 14, 3);

    // 空调外机（每 3 格一个）
    if (seed % 3 === 1) {
      const ax = ox + W2 * 0.60, ay = wy + wh + 16;
      const aw = W2 * 0.28, ah = H2 * 0.13;
      ctx.strokeStyle = '#6c6c68'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax + 4, ay + ah); ctx.lineTo(ax + 4, ay + ah + 9);
      ctx.moveTo(ax + aw - 4, ay + ah); ctx.lineTo(ax + aw - 4, ay + ah + 9);
      ctx.stroke();
      ctx.fillStyle = '#deded8';
      ctx.fillRect(ax, ay, aw, ah);
      ctx.strokeStyle = '#9e9e98'; ctx.lineWidth = 1.5;
      ctx.strokeRect(ax, ay, aw, ah);
      ctx.strokeStyle = '#8e8e88'; ctx.lineWidth = 1;
      for (let k = 1; k < 4; k++) {
        ctx.beginPath(); ctx.arc(ax + aw * 0.32, ay + ah / 2, k * ah * 0.16, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(60,56,50,0.20)';
      ctx.fillRect(ax, ay + ah, aw, 4);
    }

    // 窗下雨痕
    for (let k = 0; k < 4; k++) {
      const x = wx + Math.random() * ww;
      const h = H2 * (0.10 + Math.random() * 0.20);
      const grd = ctx.createLinearGradient(0, wy + wh + 10, 0, wy + wh + 10 + h);
      grd.addColorStop(0, 'rgba(122,114,102,0.20)');
      grd.addColorStop(1, 'rgba(122,114,102,0)');
      ctx.fillStyle = grd;
      ctx.fillRect(x, wy + wh + 10, 2, h);
    }
  }

  // 2×2 四格，seed 各不相同
  drawBay(0, 0, 0);
  drawBay(HALF, 0, 1);
  drawBay(0, HALF, 2);
  drawBay(HALF, HALF, 3);

  // 底部整体脏污
  const dirt = ctx.createLinearGradient(0, S - 90, 0, S);
  dirt.addColorStop(0, 'rgba(104,96,88,0)');
  dirt.addColorStop(1, 'rgba(104,96,88,0.20)');
  ctx.fillStyle = dirt;
  ctx.fillRect(0, S - 90, S, 90);

  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// ---- 一栋楼
function buildTower(parent, b) {
  const W = b.w, D = b.d, H = b.h;
  const cx = b.x, cz = b.z;

  // 开间 3.6 米、层高 2.9 米
  const COL_W = 3.6, FLOOR_H = 2.9;
  const floors = Math.max(4, Math.round(H / FLOOR_H) | 1);   // 取奇数，让竖缝落在楼板处

  // 注意 BoxGeometry(W,H,D)：
  //   +X/-X 面 的宽度是 D（进深方向）  → 用在侧面
  //   +Z/-Z 面 的宽度是 W（开间方向）  → 用在正面
  //   贴图一张 = 2 列 × 2 层，所以 repeat 要除以 2
  // 贴图一张 = 2 开间 × 2 层，所以平铺次数必须先定，再由它反推开间数/层数，
  // 否则贴图里的窗户会和几何阳台对不上（差半格）
  const repX = Math.max(1, Math.round(D / COL_W / 2));   // ±X 面
  const repZ = Math.max(1, Math.round(W / COL_W / 2));   // ±Z 面
  const repY = Math.max(2, Math.round(H / FLOOR_H / 2));
  const baysX = repX * 2;
  const baysZ = repZ * 2;
  const floorsTotal = repY * 2;

  const texX = makeFacadeTexture(b.facade);
  texX.repeat.set(repX, repY);
  const texZ = makeFacadeTexture(b.facade);
  texZ.repeat.set(repZ, repY);

  const matX = new THREE.MeshStandardMaterial({ map: texX, roughness: 0.90, metalness: 0.03 });
  const matZ = new THREE.MeshStandardMaterial({ map: texZ, roughness: 0.90, metalness: 0.03 });
  const matRoof = new THREE.MeshStandardMaterial({ color: b.roofColor || 0x8b8378, roughness: 0.95, metalness: 0.03 });

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(W, H, D),
    [matX, matX, matRoof, matRoof, matZ, matZ]);
  mesh.position.set(cx, H / 2, cz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  const roofY = H;

  // ---- 屋顶：楼梯间
  parent.add(box(W * 0.24, 3.2, D * 0.20, new THREE.MeshStandardMaterial({ color: 0x9e958a, roughness: 0.93 }),
    cx + W * 0.18, roofY + 1.6, cz + D * 0.18));

  // ---- 不锈钢水箱
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xccd0d4, roughness: 0.32, metalness: 0.68 });
  parent.add(cyl(W * 0.085, W * 0.085, 2.4, 12, tankMat, cx - W * 0.24, roofY + 1.4, cz - D * 0.20));
  parent.add(cyl(W * 0.09, W * 0.09, 0.15, 12, M.darkSteel, cx - W * 0.24, roofY + 2.68, cz - D * 0.20));

  // ---- 太阳能热水器（斜板）
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x28394a, roughness: 0.22, metalness: 0.62 });
  for (let k = 0; k < 3; k++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 3.0), solarMat);
    p.position.set(cx - W * 0.06 + k * 2.4, roofY + 1.1, cz - D * 0.24);
    p.rotation.x = 0.52;
    p.castShadow = true;
    parent.add(p);
  }

  // ---- 排气管
  for (let k = 0; k < 3; k++) {
    parent.add(cyl(0.15, 0.15, 1.3, 6, M.steel, cx + W * 0.08 + k * 1.1, roofY + 0.65, cz - D * 0.06));
  }

  // ---- 屋顶女儿墙
  const parMat = new THREE.MeshStandardMaterial({ color: 0xb0a696, roughness: 0.93 });
  parent.add(box(W, 0.95, 0.3, parMat, cx, roofY + 0.48, cz + D / 2 - 0.15));
  parent.add(box(W, 0.95, 0.3, parMat, cx, roofY + 0.48, cz - D / 2 + 0.15));
  parent.add(box(0.3, 0.95, D, parMat, cx + W / 2 - 0.15, roofY + 0.48, cz));
  parent.add(box(0.3, 0.95, D, parMat, cx - W / 2 + 0.15, roofY + 0.48, cz));

  // ---- 阳台：挑在 -Z 面（朝向街道）
  const balMat = new THREE.MeshStandardMaterial({ color: 0xaea596, roughness: 0.94 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x86898d, roughness: 0.55, metalness: 0.45 });
  const balW = 2.35, balD = 1.1;
  // 开间数 = 贴图里窗户的数量，阳台必须对准开间中心，否则会"贴在墙缝上"
  const bays = baysZ;
  const bayW = W / bays;
  const floorH = H / floorsTotal;
  for (let f = 1; f < floorsTotal; f++) {
    const by = f * floorH;
    if (by > H - 2.2) continue;
    for (let c = 0; c < bays; c++) {
      if (c % 2 === 1) continue;                 // 隔一个开间放一个阳台
      const bx = cx - W / 2 + (c + 0.5) * bayW;  // 对准开间中心
      const frontZ = cz - D / 2;
      // 底板
      parent.add(box(balW, 0.15, balD, balMat, bx, by + 0.08, frontZ - balD / 2));
      // 底板下的接触阴影（全局阴影太粗，这里补一块暗面）
      parent.add(box(balW * 0.92, 0.015, balD * 0.8,
        new THREE.MeshBasicMaterial({ color: 0x4a443c, transparent: true, opacity: 0.16, depthWrite: false }),
        bx, by - 0.005, frontZ - balD / 2));
      // 栏板
      parent.add(box(balW, 0.92, 0.09, balMat, bx, by + 0.55, frontZ - balD + 0.05));
      parent.add(box(0.09, 0.92, balD, balMat, bx - balW / 2, by + 0.55, frontZ - balD / 2));
      parent.add(box(0.09, 0.92, balD, balMat, bx + balW / 2, by + 0.55, frontZ - balD / 2));
      // 顶部扶手
      parent.add(box(balW, 0.05, 0.06, railMat, bx, by + 1.02, frontZ - balD + 0.05));

      // 晾衣杆 + 衣服
      if ((f + c) % 3 === 0) {
        parent.add(box(balW * 0.78, 0.035, 0.035, railMat, bx, by + 1.5, frontZ - balD * 0.62));
        for (let k = 0; k < 3; k++) {
          parent.add(box(0.4, 0.55, 0.025,
            new THREE.MeshStandardMaterial({ color: [0xd9d2c2, 0x9ab0c8, 0xd2b2b2, 0xb8c8b0][(f + k) % 4], roughness: 0.92 }),
            bx - balW * 0.28 + k * 0.46, by + 1.21, frontZ - balD * 0.62));
        }
      }
    }
  }

  // ---- 外墙落水管
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x8e8e88, roughness: 0.72, metalness: 0.18 });
  parent.add(cyl(0.1, 0.1, H, 6, pipeMat, cx - W / 2 - 0.14, H / 2, cz + D / 2 - 0.5));
  parent.add(cyl(0.1, 0.1, H, 6, pipeMat, cx + W / 2 + 0.14, H / 2, cz - D / 2 + 0.5));

  // ---- 底层商铺（-Z 面，朝街）
  const shopH = 3.4;
  const frontZ = cz - D / 2;
  // 门头
  parent.add(box(W * 0.92, 0.9, 0.3, new THREE.MeshStandardMaterial({ color: 0x3c434a, roughness: 0.82 }),
    cx, shopH - 0.55, frontZ - 0.15));
  // 雨棚
  const awn = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, 0.1, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x4c535b, roughness: 0.78 }));
  awn.position.set(cx, shopH + 0.22, frontZ - 0.95);
  awn.rotation.x = 0.2;
  awn.castShadow = true;
  parent.add(awn);
  // 卷帘门
  const shMat = new THREE.MeshStandardMaterial({ color: 0x9ca2a6, roughness: 0.52, metalness: 0.46 });
  parent.add(box(W * 0.72, shopH - 0.8, 0.1, shMat, cx, (shopH - 0.8) / 2, frontZ - 0.05));
  const lineMat = new THREE.MeshStandardMaterial({ color: 0x7a8084, roughness: 0.6 });
  for (let k = 0; k < 8; k++) {
    parent.add(box(W * 0.72, 0.028, 0.12, lineMat, cx, 0.3 + k * 0.3, frontZ - 0.06));
  }
  // 商铺侧墙（玻璃门）
  parent.add(box(3.2, shopH - 0.9, 0.08,
    new THREE.MeshStandardMaterial({ color: 0x3e5260, roughness: 0.14, metalness: 0.8 }),
    cx + W * 0.4, (shopH - 0.9) / 2, frontZ - 0.05));
}

// ---- 街区总装
function buildCityBlocks(parent) {
  const palette = [
    { wall: '#a8a49c', frame: '#cfccc4' },
    { wall: '#9e9a92', frame: '#c8c4bc' },
    { wall: '#b3afa6', frame: '#d4d0c8' },
    { wall: '#d0c7b9', frame: '#e8e4dc' }
  ];
  const defs = [
    { x: -72, z: 252, w: 26, d: 40, h: 38, facade: palette[0], roofColor: 0x8b8378 },
    { x: -30, z: 264, w: 30, d: 24, h: 52, facade: palette[1], roofColor: 0x7d756a },
    { x: 34, z: 258, w: 28, d: 34, h: 44, facade: palette[2], roofColor: 0x87806f },
    { x: 76, z: 248, w: 24, d: 28, h: 34, facade: palette[3], roofColor: 0x8b8378 }
  ];
  defs.forEach(d => buildTower(parent, d));
}