// Distances in metres. Batch the entire park by geometry, including road paint and foliage.
function park(g) {
  const T = THREE,
    box = new T.BoxGeometry(),
    disk = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  let seed = 23576;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const leaf = new T.IcosahedronGeometry(0.5, 1),
    attr = leaf.getAttribute("position");
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i);
    const f = 1 + 0.12 * Math.sin(142 * x + 51 * y - 287 * z);
    attr.setXYZ(i, x * f, y * f, z * f);
  }
  leaf.computeVertexNormals();
  const shade = document.createElement("canvas");
  shade.width = shade.height = 64;
  const ctx = shade.getContext("2d"),
    grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(15,32,55,.55)");
  grad.addColorStop(0.43, "rgba(15,32,55,.29)");
  grad.addColorStop(1, "rgba(15,32,55,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const blob = new T.PlaneGeometry().rotateX(-Math.PI / 2);
  const soft = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shade),
    transparent: true,
    depthWrite: false,
  });
  const paint = new T.MeshLambertMaterial();
  const buckets = new Map(),
    temp = new T.Object3D(),
    base = new T.Object3D(),
    traffic = [];
  let motion = null;
  function start(x = 0, z = 0, angle = 0, move = null) {
    base.position.set(x, 0, z);
    base.rotation.y = angle;
    base.updateMatrix();
    motion = move ? { x, velocity: move } : null;
  }
  function part(x, y, z, w, h, l, c, geo = box, angle = 0) {
    temp.position.set(x, y, z);
    temp.rotation.set(0, angle, 0);
    temp.scale.set(w, h, l);
    temp.updateMatrix();
    const m = temp.matrix.clone().premultiply(base.matrix);
    if (!buckets.has(geo)) buckets.set(geo, []);
    buckets.get(geo).push({ m, c, motion });
  }
  const shadow = (x, z, w, l, y = 0.049) =>
    part(x, y, z, w, 1, l, 0xffffff, blob);
  const ice = 0xeef4f6,
    line = 0xf9fcfd,
    blue = 0x1266ce,
    dark = 0x283b51,
    tint = 0x254665,
    orange = 0xff921d,
    ink = 0x182637,
    gold = 0xffbe35,
    steel = 0x7c93a8,
    curb = 0xc2cdd4,
    lawn = 0x7cb460;
  const body = [
    blue,
    ice,
    0x237caf,
    0x274574,
    0xeff4f7,
    orange,
    0xce5840,
    0x8fa4b2,
    0xf4fafc,
  ];
  const foliage = [0x559947, 0x71ad45, 0x488c47, 0x6da349, 0x398558, 0x85b740];
  function tree(x, z, s = 1) {
    shadow(x, z, s * 6, s * 5, 0.31);
    part(x, 1.31 * s, z, 0.29 * s, 2.65 * s, 0.29 * s, 0x74533f, disk);
    const color = foliage[Math.floor(rand() * foliage.length)];
    for (let j = 0; j < 4; j++) {
      const a = j * 2.1 + rand(),
        d = j === 3 ? 0 : s * 0.83,
        size = s * (2 + rand() * 0.45);
      part(
        x + Math.sin(a) * d,
        (j === 3 ? 4.35 : 3 + rand() * 0.45) * s,
        z + Math.cos(a) * d,
        size,
        size * 1.13,
        size,
        new T.Color(color).multiplyScalar(j === 3 ? 1.28 : 0.8 + rand() * 0.26),
        leaf,
        a,
      );
    }
  }
  function lamp(x, z, a = 0) {
    part(x, 0.58, z, 0.38, 1.1, 0.38, dark, disk);
    part(x, 3.48, z, 0.15, 6.95, 0.15, steel, disk);
    part(
      x + 0.82 * Math.sin(a),
      6.87,
      z + 0.82 * Math.cos(a),
      0.15,
      0.16,
      1.84,
      steel,
      box,
      a,
    );
    part(
      x + 1.6 * Math.sin(a),
      6.84,
      z + 1.6 * Math.cos(a),
      0.46,
      0.19,
      1.01,
      dark,
      box,
      a,
    );
  }
  function green(x, z, w, l, count, scale = 1) {
    part(x, 0.11, z, w, 0.22, l, curb);
    part(x, 0.23, z, w - 0.34, 0.09, l - 0.34, lawn);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count - 0.5,
        X = x + (w > l ? t * w : 0),
        Z = z + (w > l ? 0 : t * l);
      tree(X, Z, scale * (0.84 + 0.32 * rand()));
      part(X + 0.73, 0.59, Z - 0.72, 1.44, 0.94, 1.26, 0x4b944d, leaf);
    }
  }
  // Mark the road centre lines continuously, leaving the crossing boxes clear.
  part(0, -0.48, 0, 850, 0.8, 850, 0xa4c59c);
  part(0, -0.045, 0, 310, 0.085, 268, 0xbac8d1);
  function road(x, z, a, breaks) {
    start(x, z, a);
    part(0, 0.009, 0, 12.6, 0.025, 260, 0x627080);
    for (let i = -125; i < 126; i += 5) {
      if (breaks.some((b) => Math.abs(b - i) < 8)) continue;
      for (const side of [-1, 1]) {
        part(0.13 * side, 0.031, i, 0.093, 0.007, 5, gold);
        part(5.85 * side, 0.031, i, 0.15, 0.007, 5, line);
        part(3.05 * side, 0.031, i, 0.113, 0.007, 2.62, line);
      }
    }
    for (const b of breaks)
      for (const side of [-1, 1]) {
        for (let j = -5; j <= 5; j++)
          part(j, 0.033, b + side * 8, 0.55, 0.009, 2.5, line);
        part(3 * side, 0.033, b + side * 10, 5.8, 0.009, 0.25, line);
      }
    start();
  }
  for (const x of [-54, 54]) road(x, 0, 0, [-29, 46]);
  // Horizontal carriageways sit a few millimetres higher at junctions.
  for (const z of [-29, 46]) {
    start(0, z, Math.PI / 2);
    part(0, 0.016, 0, 12.6, 0.023, 284, 0x596b7e);
    for (let i = -135; i <= 135; i += 5) {
      if (Math.abs(Math.abs(i) - 54) < 9) continue;
      for (const side of [-1, 1]) {
        part(0.13 * side, 0.032, i, 0.095, 0.007, 5, gold);
        part(5.86 * side, 0.032, i, 0.15, 0.007, 5, line);
        part(3.06 * side, 0.032, i, 0.11, 0.007, 2.6, line);
      }
    }
    for (const b of [-54, 54])
      for (const side of [-1, 1]) {
        for (let j = -5; j <= 5; j++)
          part(j, 0.034, b + side * 8, 0.55, 0.009, 2.5, line);
        part(3 * side, 0.034, b + side * 10, 5.8, 0.009, 0.25, line);
      }
    start();
  }
  // Delivery court and reinforced concrete slab joints.
  part(0, 0.002, 29.3, 94, 0.027, 20.5, 0xc8d2d8);
  for (let i = -45; i <= 45; i += 5)
    part(i, 0.021, 29.4, 0.032, 0.006, 20.45, 0xa2b2bd);
  for (let i = 20; i <= 39; i += 5)
    part(0, 0.021, i, 93, 0.006, 0.04, 0xa2b2bd);
  green(0, -21, 93, 2.96, 16, 0.94);
  green(0, 38.1, 31, 2.85, 6, 0.9);
  for (const sign of [-1, 1]) {
    green(sign * 45.6, 1.5, 3.5, 42, 8);
    green(sign * 42.26, 38.1, 9, 2.78, 2);
    green(sign * 62.45, 9, 3.45, 59, 10, 1.2);
    green(sign * 62.45, -65, 3.45, 58, 9, 1.25);
    green(sign * 92, -37.1, 60, 3.3, 10);
    green(sign * 92, 54.5, 60, 3.4, 10);
    for (const z of [-13, 9, 22]) lamp(sign * 44, z, -sign * Math.PI * 0.5);
    for (const x of [13, 39]) lamp(sign * x, 37.2);
    for (const x of [8, 32]) lamp(sign * x, -22, Math.PI);
  }
  green(0, -37.12, 93, 3.14, 16, 1.08);
  green(0, 54.8, 93, 3.48, 15, 1.05);
  for (let i = -7; i <= 7; i++) {
    part(i * 2.7, 0.035, 33.8, 0.105, 0.015, 5.48, line);
    part(i * 2.7, 0.035, 22.8, 0.105, 0.015, 5.48, line);
  }
  for (const z of [20.06, 36.54]) part(0, 0.035, z, 37.8, 0.017, 0.16, line);
  for (let j = 0; j < 10; j++)
    part(0, 0.035, 25.6 + 0.6 * j, 2.52, 0.017, 0.32, line);
  for (const x of [-1.61, 1.61]) {
    for (const z of [22.8, 33.8]) part(x, 0.035, z, 0.12, 0.017, 5.4, gold);
  }
  // Arrows indicate right-hand traffic on the loop.
  for (const z of [-29, 46])
    for (const side of [-1, 1]) {
      for (const lane of [1.56, 4.47]) {
        start(side * 35, z + side * lane, side * Math.PI * 0.5);
        part(0, 0.04, 0, 0.26, 0.005, 3.3, line);
        for (const hand of [-1, 1])
          part(
            hand * 0.34,
            0.04,
            1.07,
            0.23,
            0.005,
            1.48,
            line,
            box,
            -hand * 0.54,
          );
      }
    }
  start();
  // Vehicles are built facing +Z. Their wheel centres are aligned to the paving.
  const tire = new T.CylinderGeometry(0.5, 0.5, 1, 12).rotateZ(Math.PI / 2);
  function axle(z, width, r) {
    for (const s of [-1, 1]) {
      part(s * width, r + 0.04, z, 0.33, r * 2, r * 2, ink, tire);
      part(
        s * (width + 0.165),
        r + 0.04,
        z,
        0.04,
        r * 1.2,
        r * 1.2,
        steel,
        tire,
      );
      part(
        s * (width + 0.19),
        r + 0.04,
        z,
        0.045,
        r * 0.63,
        r * 0.63,
        dark,
        tire,
      );
    }
  }
  function car(x, z, a, c, move) {
    start(x, z, a, move);
    shadow(0, 0, 3.6, 6.6);
    part(0, 0.47, 0, 1.86, 0.44, 4.32, dark);
    part(0, 0.79, 0, 1.91, 0.56, 4.38, c);
    part(0, 1.25, -0.17, 1.72, 0.48, 2.71, tint);
    part(0, 1.55, -0.26, 1.65, 0.15, 2.01, c);
    for (const s of [-1, 1]) {
      part(s * 0.867, 1.25, -0.26, 0.048, 0.5, 0.12, c);
      part(s * 0.65, 0.8, 2.2, 0.5, 0.18, 0.06, ice);
      part(s * 0.65, 0.8, -2.2, 0.5, 0.19, 0.06, 0xe94c32);
    }
    axle(-1.43, 0.84, 0.36);
    axle(1.43, 0.84, 0.36);
    start();
  }
  function truck(x, z, a, c, move = null) {
    start(x, z, a, move);
    shadow(0, 6.6, 5.84, 20);
    part(0, 0.85, 6.68, 2.32, 0.48, 12.95, dark);
    part(0, 2.51, 5.12, 2.68, 2.93, 10.17, ice);
    part(0, 4.015, 5.12, 2.75, 0.12, 10.22, 0xe1ebf2);
    for (const s of [-1, 1]) {
      part(s * 1.35, 1.48, 5.13, 0.04, 0.58, 10.16, c);
      part(s * 1.35, 1.96, 5.13, 0.04, 0.17, 10.16, c);
      for (let j = 0; j < 10; j++)
        part(s * 1.35, 3.06, 0.45 + j, 0.038, 1.67, 0.06, 0xbdccd7);
      part(s * 1.31, 0.7, 5.1, 0.12, 0.29, 3.4, steel);
    }
    part(0, 1.81, 12, 2.63, 2.07, 2.91, c);
    part(0, 2.62, 12.54, 2.68, 1.11, 1.95, tint);
    part(0, 3.27, 12, 2.75, 0.47, 3.06, c);
    part(0, 3.68, 11.64, 2.36, 0.38, 1.85, c);
    part(0, 1.44, 13.48, 1.64, 0.85, 0.09, ink);
    for (let j = 0; j < 3; j++)
      part(0, 1.14 + j * 0.28, 13.55, 1.48, 0.064, 0.05, steel);
    for (const s of [-1, 1]) {
      part(s * 1.26, 2.5, 13.46, 0.14, 1.2, 0.12, c);
      part(s * 1.53, 2.51, 13.23, 0.21, 0.56, 0.24, ink);
      part(s * 1.08, 1.25, 13.51, 0.46, 0.27, 0.11, line);
      part(s * 1.08, 1.05, 13.51, 0.46, 0.11, 0.11, orange);
    }
    for (const j of [1.05, 2.25, 8.28, 9.46, 12.28]) axle(j, 1.13, 0.53);
    start();
  }
  [-33, -26, 25, 32].forEach((x, i) => {
    for (const s of [-1, 1]) {
      part(x + s * 2.23, 0.039, 26, 0.12, 0.012, 13.8, gold);
      part(x + s * 1.99, 0.5, 19.62, 0.24, 0.98, 0.24, gold, disk);
      part(x + s * 1.99, 0.65, 19.62, 0.26, 0.21, 0.26, ink, disk);
    }
    truck(x, 19.11, 0, [blue, orange, 0x136bb8, ice][i]);
  });
  for (let i = -7; i < 7; i++)
    for (const sign of [-1, 1]) {
      if (Math.abs(i + 0.5) < 1 || rand() < 0.33) continue;
      car(
        (i + 0.5) * 2.7,
        28.3 + 5.5 * sign,
        sign === 1 ? Math.PI : 0,
        body[Math.floor(rand() * body.length)],
      );
    }
  for (const z of [-29, 46])
    for (const sign of [-1, 1]) {
      const a = (sign * Math.PI) / 2;
      truck(
        (z > 0 ? -12 : 1) * sign,
        z + 4.47 * sign,
        a,
        z > 0 ? blue : orange,
        sign * 6.1,
      );
      truck(sign * 87, z + 4.47 * sign, a, ice, sign * 6.1);
      for (let i = 0; i < 4; i++)
        car(
          i * 50 - 89 + rand() * 15,
          z + sign * 1.56,
          a,
          body[Math.floor(rand() * body.length)],
          sign * 9.8,
        );
    }
  // Surrounding units share a modular loading facade and translucent roof lights.
  function hall(x, z, w, d, h, a, c) {
    start(x, z, a);
    part(0, h * 0.5, 0, w, h, d, 0xd9e3e9);
    part(0, 1.52, 0, w + 0.12, 3.04, d + 0.2, 0x859aa9);
    part(0, h - 0.28, 0, w + 0.76, 0.69, d + 0.76, c);
    part(0, h + 0.15, 0, w + 0.66, 0.25, d + 0.66, 0xe3edf2);
    for (let i = -w / 2 + 0.9; i < w / 2; i += 1.55)
      part(i, h + 0.315, 0, 0.085, 0.1, d - 0.2, 0xc5d6e1);
    for (let i = -w / 2 + 4; i < w / 2 - 1; i += 8) {
      part(i, h + 0.42, 0, 1.94, 0.26, d * 0.78, 0xa7bdcf);
      for (let j = 0; j < 3; j++)
        part(i, h + 0.56, (j - 1) * d * 0.24, 1.61, 0.055, d * 0.22, 0xc7dfef);
    }
    for (const side of [-1, 1]) {
      const f = (side * d) / 2;
      part(0, h - 2.17, f, w - 0.6, 1.75, 0.1, tint);
      for (let i = -w / 2 + 1; i < w / 2; i += 2.13)
        part(i, h - 2.17, f, 0.12, 1.88, 0.15, ice);
      for (let i = -w / 2 + 4; i < w / 2; i += 8) {
        part(i, 2.69, f, 4.57, 4.9, 0.26, dark);
        part(i, 2.87, f, 3.8, 4.31, 0.35, 0x9bb0be);
        part(i, 5.24, f + side * 0.69, 5.18, 0.25, 1.63, c);
        part(i, 0.55, f + side * 0.55, 4.52, 1.1, 1.15, 0x60768a);
        for (let j = 0; j < 4; j++)
          part(i, 1.85 + j * 0.75, f, 3.8, 0.048, 0.38, steel);
        for (const k of [-1, 1])
          part(
            i + k * 2.15,
            0.92,
            f + side * 1.32,
            0.21,
            1.84,
            0.21,
            gold,
            disk,
          );
      }
      part((w / 2) * side, h - 2.17, 0, 0.12, 1.75, d - 0.5, tint);
      for (let i = -d / 2 + 1; i < d / 2; i += 2.13)
        part((w / 2) * side, h - 2.17, i, 0.18, 1.88, 0.12, ice);
    }
    start();
  }
  hall(-22, -66, 48, 36, 10, 0, blue);
  hall(26, -66, 40, 36, 10, 0, 0x1f9298);
  for (const s of [-1, 1]) {
    hall(s * 90, 5, 48, 37, 10, -s * Math.PI * 0.5, 0x1873ba);
    hall(s * 90, -65, 48, 36, 11, 0, blue);
    hall(s * 90, 85, 48, 36, 11, Math.PI, 0x16838e);
    hall(s * 24, 88, 40, 37, 10, Math.PI, blue);
  }
  // Small evergreen belts soften the horizon at high zoom-out.
  for (const s of [-1, 1]) {
    green(s * 117, 2, 5, 68, 12, 1.45);
    green(0, s * 110, 218, 4, 29, 1.5);
  }
  const group = new T.Group();
  group.position.y = -1.1;
  g.add(group);
  for (const [geometry, items] of buckets) {
    for (const moving of [false, true]) {
      const batch = items.filter((item) => Boolean(item.motion) === moving);
      if (!batch.length) continue;
      const mesh = new T.InstancedMesh(
        geometry,
        geometry === blob ? soft : paint,
        batch.length,
      );
      mesh.castShadow = mesh.receiveShadow = geometry !== blob;
      batch.forEach(({ m, c }, i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new T.Color(c));
      });
      if (moving) {
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        traffic.push({ mesh, batch });
      }
      group.add(mesh);
    }
  }
  return (timeSeconds) => {
    for (const { mesh, batch } of traffic) {
      const positions = mesh.instanceMatrix.array;
      for (let i = 0; i < batch.length; i++) {
        const { motion, m } = batch[i],
          { velocity, x } = motion;
        const anchor =
          ((((x + timeSeconds * velocity + 112) % 224) + 224) % 224) - 112;
        positions[16 * i + 12] = m.elements[12] + anchor - x;
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
