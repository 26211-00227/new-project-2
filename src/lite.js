// Fixed camera views of the same model for browsers without GPU acceleration.
function simpleRenderer() {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d"),
    images = viewImages.map((src) => {
      let im = new Image();
      im.src = src;
      return im;
    });
  let old = "";
  function project(x, y, z) {
    let p = new T.Vector3(x, y, z).project(cam);
    return [((1 + p.x) * W) / 2, ((1 - p.y) * H) / 2];
  }
  function draw() {
    const im = images[view];
    if (!im.naturalWidth) return;
    let key = [W, H, cx, cz, view, span, night, path.visible, marginNow()].join(
      "-",
    );
    if (old === key) return;
    old = key;
    let [x, y] = project(views[view][0], 3, views[view][1]),
      scale = ((views[view][2] / 1243) * W) / (cam.right - cam.left);
    ctx.fillStyle = "#c4d4df";
    ctx.fillRect(0, 0, W, H);
    ctx.filter = night ? "brightness(48%) saturate(120%)" : "none";
    ctx.drawImage(
      im,
      x - 942.5 * scale,
      y - 470 * scale,
      1600 * scale,
      1000 * scale,
    );
    ctx.filter = "none";
    if (path.visible)
      for (let z of [8.2, 10.8]) {
        ctx.beginPath();
        ctx.strokeStyle = z === 8.2 ? "#2466ff" : "#00b891";
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 5]);
        ctx.moveTo(...project(-34, 0.1, z));
        ctx.lineTo(...project(34, 0.1, z));
        ctx.stroke();
      }
  }
  return {
    domElement: canvas,
    shadowMap: {},
    setSize(w, h) {
      canvas.width = w;
      canvas.height = h;
      old = "";
    },
    setPixelRatio() {},
    render: draw,
  };
}
function marginNow() {
  return $("aside").offsetWidth ? $("aside").offsetWidth + 25 : 0;
}
let lite = false,
  can3d = false,
  hardware,
  flat;
function getRenderer(force = false) {
  let canvas = document.createElement("canvas");
  const gl =
    canvas.getContext("webgl2", {
      antialias: true,
      preserveDrawingBuffer: true,
    }) ||
    canvas.getContext("webgl", {
      antialias: true,
      preserveDrawingBuffer: true,
    });
  can3d = !!gl;
  let ext = gl?.getExtension("WEBGL_debug_renderer_info"),
    software =
      ext &&
      /swiftshader|llvmpipe|software/i.test(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      );
  if (
    gl &&
    (force ||
      location.hash === "#3d" ||
      (!software && location.hash !== "#lite"))
  ) {
    try {
      return (hardware = new T.WebGLRenderer({
        canvas,
        context: gl,
        antialias: true,
        preserveDrawingBuffer: true,
      }));
    } catch {}
  }
  lite = true;
  return (flat ||= simpleRenderer());
}
function changeMode() {
  if (!can3d) {
    toast("当前浏览器无法开启 3D，已使用轻量视图");
    return;
  }
  if (lite) {
    const glRenderer = hardware || getRenderer(true);
    if (glRenderer === flat) {
      toast("无法创建 3D 视图");
      return;
    }
    renderer = glRenderer;
    lite = false;
    initModel();
  } else {
    renderer = flat ||= simpleRenderer();
    lite = true;
  }
  stage.replaceChildren(renderer.domElement);
  $(".litebtn").innerHTML = icon("Rotate3d") + (lite ? "开启 3D" : "轻量视图");
  $(".litebtn").title = $(".litebtn").ariaLabel = lite ? "开启 3D" : "轻量视图";
  resize();
  focusZone(view, true);
}
