// Cutaway distribution hall. Coordinates are metres, finished floor at y = 0.
function warehouse(g) {
  const T = THREE,
    batches = new Map(),
    unit = new T.BoxGeometry(),
    tmp = new T.Object3D();
  const blue = 0x1769bc,
    cobalt = 0x114ca0,
    navy = 0x254764,
    steel = 0x7090a7,
    pale = 0xc0d3df,
    white = 0xf7fbff,
    orange = 0xff8115,
    amber = 0xffb625,
    yellow = 0xffcf35,
    black = 0x223749,
    wood = 0xb67d44,
    plank = 0xe6b477,
    cartons = [0xdd9651, 0xf1b875, 0xd49252, 0xf3c98b, 0xecad64, 0xce8d4a];
  let seed = 989;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const lit = new T.MeshLambertMaterial(),
    unlit = new T.MeshBasicMaterial();
  let parent = g;
  function block(x, y, z, w, h, d, c, rz = 0, rx = 0, ry = 0, light = false) {
    tmp.position.set(x, y, z);
    tmp.scale.set(w, h, d);
    tmp.rotation.set(rx, ry, rz);
    tmp.updateMatrix();
    if (!batches.has(parent)) batches.set(parent, [[], []]);
    batches.get(parent)[+light].push([tmp.matrix.clone(), new T.Color(c)]);
  }
  const glow = (x, y, z, w, h, d, c) =>
    block(x, y, z, w, h, d, c, 0, 0, 0, true);
  function group() {
    parent = new T.Group();
    g.add(parent);
    return parent;
  }
  function texture(w, h, draw) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    draw(cv.getContext("2d"), w, h);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function panel(x, y, z, w, h, map, flat = false, opacity = 1) {
    const p = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        opacity,
      }),
    );
    if (flat) p.rotation.x = -Math.PI / 2;
    p.position.set(x, y, z);
    parent.add(p);
  }
  const shadeMap = texture(128, 128, (ctx) => {
    const a = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    a.addColorStop(0, "#12223a");
    a.addColorStop(0.65, "#12223a98");
    a.addColorStop(1, "#12223a00");
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, 128, 128);
  });
  // Shared atlas for floor markings and soft occlusion under equipment.
  block(0, -0.612, 0, 84, 1.224, 38, pale);
  block(0, -0.92, 19.03, 84, 0.62, 0.11, 0x687f94);
  for (let x = -42; x <= 42; x += 3.5)
    block(x, -0.54, 19.02, 0.05, 1, 0.05, steel);
  for (let [x, w] of [
    [-38.87, 6.2],
    [-29.5, 1.4],
    [0, 44.2],
    [28.5, 1.4],
    [38.37, 7.2],
  ]) {
    block(x, -0.21, 19.045, w, 0.24, 0.11, amber);
    for (let i = 0.38; i < w - 0.2; i += 0.95)
      block(x - w / 2 + i, -0.21, 19.11, 0.39, 0.26, 0.02, black, -0.22);
  }
  const floor = texture(4096, 1853, (ctx, w, h) => {
    ctx.scale(w / 84, h / 38);
    ctx.translate(42, 19);
    const rect = (x, z, a, b, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(x - a / 2, z - b / 2, a, b);
    };
    function frame(x, z, a, b, c, th = 0.1) {
      ctx.strokeStyle = c;
      ctx.lineWidth = th;
      ctx.strokeRect(x - a / 2, z - b / 2, a, b);
    }
    function shade(x, z, a, b, alpha) {
      ctx.save();
      ctx.translate(x, z);
      ctx.scale(a, b);
      ctx.globalAlpha = alpha;
      ctx.drawImage(shadeMap.image, -0.5, -0.5, 1, 1);
      ctx.restore();
    }
    function print(x, z, str, size, c) {
      ctx.fillStyle = c;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold " + size + "px Arial, sans-serif";
      ctx.fillText(str, x, z);
    }
    rect(0, 0, 84, 38, "#e7edf0");
    for (let i = -42; i < 42; i += 3)
      for (let j = -19; j < 19; j += 3) {
        rect(i + 1.5, j + 1.5, 3, 3, "rgba(111,144,162," + rand() * 0.09 + ")");
        frame(i + 1.5, j + 1.5, 3, 3, "#c3d0da", 0.025);
      }
    for (const [x, w] of [
      [-31, 16],
      [-1.5, 32],
      [29, 20],
    ]) {
      frame(x, -5.5, w, 21, "#ecb122", 0.16);
      rect(x, -5.5, w - 0.25, 20.75, "#a1bbca50");
    }
    for (let x of [-21, 16]) {
      rect(x, -5, 4.7, 23, "#afbfca");
      for (let s of [-1, 1]) rect(x + s * 2.4, -5, 0.14, 23, "#ffc122");
      for (let z = -15; z < 6; z += 2) rect(x, z, 0.08, 1, "white");
    }
    rect(0, 9.5, 79, 5.2, "#9fb2c1");
    for (let z of [6.81, 12.19]) {
      rect(0, z, 79, 0.18, "#ffc122");
      rect(0, z + 0.17, 79, 0.055, "white");
    }
    for (let x = -38; x < 39; x += 2) rect(x, 9.5, 1, 0.08, "#f6f9ff");
    for (let x = -35; x < 39; x += 9)
      for (let s of [-1, 1]) {
        ctx.save();
        ctx.translate(x, 9.5 + s * 1.28);
        ctx.scale(s, 1);
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.moveTo(0.78, 0);
        ctx.lineTo(-0.05, -0.5);
        ctx.lineTo(-0.05, 0.5);
        ctx.fill();
        rect(-0.38, 0, 0.82, 0.21, "white");
        ctx.restore();
      }
    for (let x of [-21, 16])
      for (let i = 0; i < 8; i++)
        rect(x, 7.28 + i * 0.635, 3.12, 0.34, "white");
    print(0.75, 13.42, "AGV  /  自动搬运通道", 0.86, "#66859b");
    for (let [x, t] of [
      [-33, "IN  01"],
      [-26, "IN  02"],
      [25, "OUT  01"],
      [32, "OUT  02"],
    ]) {
      rect(x, 16.4, 5, 4.7, "#becfd9");
      frame(x, 16.4, 5, 4.7, "white", 0.13);
      print(x, 14.9, t, 0.88, "#4d708c");
      for (let s of [-1, 1])
        for (let j = 0; j < 8; j++) {
          ctx.save();
          ctx.translate(x + s * 2.85, 15.25 + 0.46 * j);
          ctx.rotate(0.45);
          rect(0, 0, 0.51, 0.24, "#f7af20");
          ctx.restore();
        }
    }
    for (let x of [-37, -32, -27])
      for (let z of [-12, -5, 2]) {
        frame(x, z, 4.5, 5.8, "white", 0.16);
        shade(x, z, 7.7, 8, 0.62);
      }
    for (let z of [-10, -1]) {
      for (let i = -15; i <= 13; i += 3) shade(i, z, 13, 8, 0.54);
    }
    for (let z of [-11, -6, -1, 3]) shade(29, z, 26, 6, 0.45);
    for (let x of [-13, -8, 7, 12]) {
      frame(x, 16.7, 4.5, 3.3, "white", 0.15);
      shade(x, 16.7, 7.3, 5, 0.57);
    }
    for (let x = -40; x <= 40; x += 5) shade(x, -18.9, 16, 6, 0.28);
    for (let x of [-42, 42])
      for (let z = -16; z <= 18; z += 5) shade(x, z, 5, 14, 0.3);
  });
  const ground = new T.Mesh(
    new T.PlaneGeometry(84, 38),
    new T.MeshLambertMaterial({ map: floor }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.008;
  ground.receiveShadow = true;
  g.add(ground);
  // Corrugated steel shell with a north-light ribbon and numbered sections.
  block(0, 5, -18.83, 84, 10, 0.32, 0x96adbe);
  block(0, 1.23, -18.57, 84, 2.45, 0.22, 0x537893);
  block(0, 2.55, -18.45, 84, 0.22, 0.1, blue);
  for (let x = -41.8; x < 42; x += 0.5)
    block(x, 5, -18.6, 0.075, 5, 0.15, 0xb9cbd6);
  block(0, 8.26, -18.53, 84, 2.47, 0.24, navy);
  for (let i = 0; i < 56; i++) {
    let x = -41.25 + 1.5 * i;
    block(
      x,
      8.64,
      -18.38,
      1.39,
      1.26,
      0.08,
      rand() < 0.5 ? 0xa0e1ff : 0x87c8ee,
    );
    block(x, 7.59, -18.38, 1.39, 0.66, 0.08, 0x6097bd);
  }
  block(0, 7, -18.28, 84, 0.14, 0.58, pale);
  block(0, 10, -18.75, 84.2, 0.44, 0.86, cobalt);
  block(0, 10.23, -18.75, 84.2, 0.08, 0.86, blue);
  for (let i = 0; i <= 12; i++) {
    let x = -41.7 + i * 6.95;
    block(x, 5, -18.05, 0.36, 10, 0.72, steel);
    block(x, 5, -17.66, 0.6, 10, 0.13, navy);
    block(x, 0.8, -17.94, 0.72, 1.6, 0.88, amber);
    for (let y of [0.47, 1.13]) block(x, y, -17.93, 0.74, 0.25, 0.91, black);
    block(x, 7, -17.27, 0.24, 0.22, 1, navy);
    glow(x, 6.91, -16.76, 1.4, 0.22, 0.4, 0xfff9dc);
  }
  for (let [x, label, col] of [
    [-31.275, "01   入 库 收 货", "#1167cc"],
    [-1.5, "02   自 动 仓 储", "#1660bd"],
    [24.325, "03   分 拣 出 库", "#008c95"],
  ]) {
    const rack = label.startsWith("02");
    const y = rack ? 11.44 : 5,
      z = rack ? 1.1 : -17.38,
      scale = rack ? 0.67 : 1;
    if (rack)
      for (let post of [-5.85, 2.85])
        block(post, 10.68, 0.8, 0.18, 1.17, 0.25, navy);
    block(x, y, z, 17.5 * scale, 2.95 * scale, 0.25, navy);
    panel(
      x,
      y,
      z + 0.16,
      17.23 * scale,
      2.69 * scale,
      texture(1024, 160, (ctx, w, h) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "bold 109px Arial, sans-serif";
        ctx.fillText(label, w / 2, 120);
      }),
    );
  }
  for (let s of [-1, 1]) {
    block(s * 41.76, 0.86, 0, 0.48, 1.72, 38, pale);
    block(s * 41.76, 1.79, 0, 0.54, 0.22, 38, blue);
    for (let z = -17; z < 19; z += 5.8)
      block(s * 41.68, 1, z, 0.64, 2, 0.49, navy);
  }
  for (let x of [-33, -26, 25, 32]) {
    block(x, 0.055, 17.65, 4.2, 0.1, 2.68, 0x526579);
    for (let j = 0; j < 12; j++)
      block(x, 0.12, 16.46 + j * 0.216, 3.86, 0.03, 0.05, steel);
    for (let s of [-1, 1]) {
      block(x + s * 2.23, 0.28, 18.71, 0.59, 0.56, 0.52, black);
      block(x + s * 2.55, 0.69, 17.4, 0.28, 1.38, 0.28, yellow);
      block(x + s * 2.55, 1, 17.4, 0.29, 0.26, 0.29, black);
    }
  }
  // Cartons have taped seams, barcode labels and, on larger loads, bands.
  function carton(x, y, z, w, h, d, color, band = false) {
    block(
      x,
      y + h * 0.5,
      z,
      w,
      h,
      d,
      color || cartons[Math.floor(rand() * cartons.length)],
    );
    block(x, y + h + 0.008, z, w * 0.147, 0.018, d, 0xf6d697);
    block(
      x + w * 0.243,
      y + h * 0.59,
      z + d * 0.5 + 0.009,
      w * 0.235,
      h * 0.29,
      0.019,
      white,
    );
    if (band) {
      for (let s of [-1, 1])
        block(
          x + s * w * 0.33,
          y + h / 2,
          z,
          0.068,
          h + 0.04,
          d + 0.03,
          0x456280,
        );
      block(
        x + w * 0.243,
        y + h * 0.58,
        z + d * 0.5 + 0.02,
        w * 0.161,
        h * 0.1,
        0.015,
        black,
      );
      block(
        x + w * 0.5 + 0.007,
        y + h * 0.57,
        z + d * 0.2,
        0.017,
        h * 0.3,
        d * 0.29,
        white,
      );
    }
  }
  function pallet(x, y, z, w, d, full) {
    block(x, y + 0.13, z, w, 0.19, d, wood);
    if (full)
      for (let i = 0; i < 3; i++)
        block(
          x + (i - 1) * w * 0.33,
          y + 0.13,
          z,
          w * 0.24,
          0.115,
          d + 0.004,
          black,
        );
    block(x, y + 0.26, z, w + 0.04, 0.08, d + 0.04, plank);
  }
  function stack(x, z, w, d, layers) {
    pallet(x, 0, z, w, d, true);
    const split = rand() < 0.6;
    for (let i = 0; i < layers; i++) {
      if (split) {
        for (let s of [-1, 1])
          for (let t of [-1, 1])
            carton(
              x + s * w * 0.245,
              0.3 + i * 0.88,
              z + t * d * 0.244,
              w * 0.465,
              0.85,
              d * 0.462,
            );
      } else
        carton(
          x,
          0.3 + i * 1.15,
          z,
          w * 0.94,
          1.12,
          d * 0.94,
          rand() < 0.17 ? 0xe4e9df : undefined,
          true,
        );
    }
  }
  for (let x of [-37, -32, -27])
    for (let z of [-12, -5, 2]) {
      for (let dx of [-1, 1])
        for (let dz of [-1.28, 1.28]) {
          if (rand() < 0.11) continue;
          stack(
            x + dx,
            z + dz,
            1.86,
            2.36,
            1 + Math.floor(rand() * (z === 2 ? 2 : 4)),
          );
        }
    }
  for (let x of [-13, -8, 7, 12])
    for (let dx of [-1, 1])
      stack(x + dx, 16.7, 1.9, 2.36, 1 + Math.floor(rand() * 2));
  // Twin automatic racks. Blue end frames, orange cross beams and steel ties.
  const span = 2.9;
  for (let z of [-10, -1]) {
    for (let i = 0; i <= 10; i++) {
      const x = -16 + i * span;
      for (let s of [-1, 1]) {
        const edge = z + s * 1.79;
        block(x, 5.39, edge, 0.18, 10.78, 0.18, cobalt);
        block(x, 0.42, edge, 0.3, 0.84, 0.32, amber);
        block(x, 0.1, edge, 0.47, 0.2, 0.43, navy);
        block(x, 10.76, edge, 0.21, 0.08, 0.21, steel);
      }
      for (let j = 0; j <= 5; j++) {
        const y = 0.38 + j * 2.03;
        block(x, y, z, 0.16, 0.17, 3.6, blue);
        if (j < 5) {
          block(
            x,
            y + 1.01,
            z,
            0.09,
            0.1,
            4.08,
            blue,
            0,
            (j % 2 ? 1 : -1) * 0.518,
          );
          if (i < 10) {
            const cx = x + span * 0.5;
            block(cx, y, z, span - 0.14, 0.1, 3.53, steel);
            for (let s of [-1, 1]) {
              block(cx, y, z + s * 1.79, span - 0.16, 0.2, 0.16, orange);
              if (s === 1)
                block(cx - 0.92, y, z + 1.88, 0.45, 0.13, 0.03, white);
            }
            if (rand() < 0.79) {
              pallet(cx, y + 0.065, z, 2.46, 3.14, false);
              const style = rand(),
                h = 1.1 + rand() * 0.41;
              if (style < 0.31) {
                for (let s of [-1, 1])
                  carton(cx + s * 0.592, y + 0.365, z, 1.13, h, 3.04);
              } else if (style < 0.41) {
                for (let k = 0; k < 2; k++)
                  carton(cx, y + 0.365 + k * 0.72, z, 2.32, 0.69, 3);
              } else
                carton(
                  cx,
                  y + 0.365,
                  z,
                  2.35,
                  h,
                  3.03,
                  style > 0.91 ? 0xdadfdf : undefined,
                  true,
                );
            }
          }
        }
      }
    }
    for (let s of [-1, 1])
      block(-1.5, 10.54, z + s * 1.79, 29.15, 0.18, 0.14, blue);
    for (let x of [-16.62, 13.62]) {
      block(x, 0.65, z, 0.14, 0.17, 4, amber);
      for (let s of [-1, 1])
        block(x, 0.36, z + s * 1.94, 0.17, 0.72, 0.17, amber);
    }
  }
  // Human-readable bay addresses help distinguish columns when zoomed in.
  panel(
    -1.5,
    10.42,
    1.015,
    29,
    0.52,
    texture(3072, 55, (ctx, w, h) => {
      ctx.fillStyle = "#1556a6";
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = "center";
      ctx.font = "bold 40px Arial";
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = "white";
        ctx.fillText(
          "A – " + String(i + 1).padStart(2, "0"),
          (w * (i + 0.5)) / 10,
          42,
        );
        ctx.fillStyle = "#ffba22";
        ctx.fillRect((w * i) / 10, 0, 7, h);
      }
    }),
  );
  const railZ = -5.5;
  block(-1.5, 0.12, railZ, 32, 0.22, 0.4, navy);
  block(-1.5, 11, railZ, 29.5, 0.25, 0.26, steel);
  for (let x of [-16, 13]) {
    block(x, 10.87, railZ, 0.28, 0.2, 5.45, cobalt);
    block(x, 10.65, railZ, 0.21, 0.3, 5.45, steel);
  }
  const crane = group();
  crane.position.z = railZ;
  block(0, 0.5, 0, 4.56, 0.56, 1.4, amber);
  for (let s of [-1, 1]) {
    block(s * 1.82, 5.72, 0, 0.41, 10.22, 0.88, orange);
    block(s * 1.83, 5.72, 0.49, 0.16, 10.22, 0.13, amber);
    block(s * 1.58, 5.72, 0, 0.07, 10.22, 0.66, black);
  }
  block(0, 10.66, 0, 4.3, 0.52, 1.02, amber);
  glow(-1.85, 11.02, 0.26, 0.26, 0.27, 0.24, 0xff4c11);
  const cradle = group();
  crane.add(cradle);
  block(0, 0, 0, 3.17, 0.32, 2.92, orange);
  block(0, 0.2, 0, 2.8, 0.18, 2.8, navy);
  carton(0, 0.3, 0, 2.45, 1.26, 2.55, 0xebb576, true);
  parent = g;
  // Outbound loop: twin powered lines, orthogonal transfer beds and scanner portals.
  function conveyor(x, z, l, width, vertical = false) {
    function part(a, b, c, w, h, d, color) {
      if (vertical) block(x + c, b, z + a, d, h, w, color);
      else block(x + a, b, z + c, w, h, d, color);
    }
    part(0, 1.13, 0, l, 0.39, width, navy);
    const n = Math.round(l / 0.34);
    for (let i = 0; i < n; i++)
      part(
        -l / 2 + ((i + 0.5) * l) / n,
        1.34,
        0,
        l / n - 0.05,
        0.08,
        width - 0.18,
        0xb1cad5,
      );
    for (let s of [-1, 1]) {
      part(0, 1.22, (s * width) / 2, l, 0.47, 0.14, blue);
      part(0, 1.5, (s * width) / 2, l, 0.09, 0.16, amber);
      for (let i = 0.32; i < l; i += 2.25) {
        part(i - l / 2, 0.54, s * (width / 2 - 0.12), 0.16, 1.08, 0.17, steel);
        part(i - l / 2, 0.09, s * (width / 2 - 0.12), 0.27, 0.18, 0.26, black);
      }
    }
  }
  conveyor(29.5, -11.5, 19.5, 2.26);
  conveyor(29.5, 2.4, 19.5, 2.26);
  conveyor(38.11, -4.55, 11.64, 2.26, true);
  for (let i = 0; i < 5; i++) {
    let x = 21.3 + i * 3.39;
    conveyor(x, -5.51, 9.7, 1.91, true);
    for (let j = 0; j < 3; j++) {
      block(x, 1.42, -8.95 + j * 0.98, 1.71, 0.1, 0.82, 0x346ca6);
      if (rand() > 0.34) carton(x, 1.49, -8.95 + j * 0.98, 1.18, 0.65, 0.74);
    }
    for (let s of [-1, 1]) {
      block(x + s * 0.94, 1.88, -0.78, 0.18, 1.18, 0.64, cobalt);
      block(x + s * 0.94, 1.88, -6.11, 0.18, 1.18, 0.64, cobalt);
    }
    block(x, 2.4, -0.78, 2.04, 0.18, 0.64, cobalt);
    glow(x, 2.41, -0.44, 0.71, 0.1, 0.05, 0x26ffac);
    block(x, 2.4, -6.11, 2.04, 0.18, 0.64, cobalt);
    glow(x, 2.41, -5.77, 0.71, 0.1, 0.05, 0x26ffac);
    carton(x, 1.39, -2.2, 1.29, 0.83, 1.53);
  }
  for (let [x, z] of [
    [23, 2.4],
    [33, 2.4],
    [27, -11.5],
    [36, -11.5],
  ]) {
    for (let s of [-1, 1]) {
      block(x, 2.53, z + s * 1.17, 0.82, 2.4, 0.18, blue);
      glow(x, 2.62, z + s * 1.06, 0.055, 1.93, 0.04, 0x6efaff);
    }
    block(x, 3.79, z, 1.16, 0.35, 2.71, cobalt);
    block(x, 4, z, 0.84, 0.11, 1.77, pale);
    glow(x, 3.78, z + 1.37, 0.61, 0.15, 0.04, 0x24ffaa);
    block(x, 4.17, z - 0.88, 0.18, 0.39, 0.18, black);
    glow(x, 4.45, z - 0.88, 0.19, 0.2, 0.19, 0x28ff9c);
  }
  // Small status cabinets and hand rails.
  for (let [x, z] of [
    [19.97, 4.6],
    [39.11, 4.6],
    [-24.16, 4.72],
    [12.55, 3.47],
    [-15.66, 3.47],
  ]) {
    block(x, 0.87, z, 0.98, 1.72, 0.67, white);
    block(x, 1.31, z + 0.34, 0.74, 0.52, 0.09, navy);
    glow(x, 1.3, z + 0.4, 0.57, 0.34, 0.03, 0x39d2ff);
    for (let i = 0; i < 3; i++)
      glow(
        x - 0.23 + i * 0.21,
        0.91,
        z + 0.39,
        0.11,
        0.09,
        0.05,
        [0x00e892, amber, 0xff4023][i],
      );
    block(x, 0.15, z, 1.03, 0.29, 0.76, navy);
  }
  for (let [x, z, len] of [
    [29.5, 4.76, 15],
    [-32, 5.28, 14],
    [-1.5, 2.3, 25],
  ]) {
    const n = Math.round(len / 2.6);
    for (let i = 0; i <= n; i++) {
      block(x - len / 2 + (i * len) / n, 0.56, z, 0.14, 1.12, 0.14, amber);
      block(x - len / 2 + (i * len) / n, 0.13, z, 0.27, 0.26, 0.27, black);
    }
    for (let h of [0.57, 1.06]) block(x, h, z, len, 0.105, 0.11, amber);
  }
  const parcels = [];
  for (let i = 0; i < 13; i++) {
    const parcel = group();
    const a = 0.88 + rand() * 0.68,
      b = 0.52 + rand() * 0.63;
    carton(0, 1.39, 0, a, b, 1.03, undefined, i % 3 === 0);
    panel(0, 1.388, 0, a * 1.86, 1.87, shadeMap, true, 0.57);
    parcels.push(parcel);
  }
  parent = g;
  for (let [container, sets] of batches)
    sets.forEach((entries, index) => {
      if (!entries.length) return;
      const mesh = new T.InstancedMesh(
        unit,
        index ? unlit : lit,
        entries.length,
      );
      entries.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.castShadow = !index;
      mesh.receiveShadow = !index;
      container.add(mesh);
    });
  return function updateWarehouse(t) {
    crane.position.x = -1.5 + 12.5 * Math.sin(t * 0.154);
    cradle.position.y = 1.03 + 3.79 * (1 - Math.cos(t * 0.357));
    parcels.forEach((item, i) => {
      const s = (i * 3.8 + t * 1.41) % 49.8;
      if (s < 17.95) item.position.set(20.16 + s, 0, -11.5);
      else if (s < 31.85) item.position.set(38.11, 0, -11.5 + s - 17.95);
      else item.position.set(38.11 - (s - 31.85), 0, 2.4);
      item.rotation.y = s > 17.95 && s < 31.85 ? Math.PI / 2 : 0;
      const f = Math.min(1, s * 1.65, (49.8 - s) * 1.65);
      item.scale.y = f;
      item.position.y = 1.39 * (1 - f);
    });
  };
}
