"""Build the offline page with Python 3. No downloads or third-party modules."""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def script(source):
    return "<script>" + source.replace("</script", r"<\/script") + "\n</script>\n"


def build():
    html = read("src/head.html") + "<style>" + read("src/style.css") + "</style><body>"
    for name in ("src/three.min.js", "src/icons.js", "warehouse.js", "park.js", "lab.js"):
        html += script(read(name))
    html += "<!--" + read("src/three.LICENSE") + read("src/lucide.LICENSE") + "-->"
    views = [
        "data:image/webp;base64," + base64.b64encode(
            (ROOT / f"src/views/{n}.webp").read_bytes()
        ).decode() for n in range(6)
    ]
    html += script("const viewImages=" + json.dumps(views) + ";")
    legacy = read("智链港-智慧物流仿真沙盘.html")
    html += script("const legacy=" + json.dumps(legacy, ensure_ascii=False) + ";")
    modules = ["app", "ui", "lite", "world"]
    html += script("\n".join(read(f"src/{name}.js") for name in modules))
    (ROOT / "index.html").write_text(html + "</body></html>", encoding="utf-8")


if __name__ == "__main__":
    build()
