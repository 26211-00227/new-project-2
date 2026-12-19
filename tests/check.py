"""Browser smoke test. Requires Python Playwright and Chromium on PATH."""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

source = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf8")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--disable-webgl"])
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("**/*", lambda route: route.abort())
    page.set_content(source)
    run = page.evaluate
    run("pauseRun()")
    assert run("lite && time>=300 && historyData.length===30")
    page.locator("aside .primary").click()
    page.locator("#modal .primary").click()
    run("pauseRun();for(let i=0;i<220;i++)tick();refresh()")
    assert run("tracked.s===5 && tracked.at-tracked.start===78+tracked.wait")
    before = run("JSON.stringify([orders,time,seq,historyData,next,caps])")
    assert run("benchmark(1)[1]>benchmark(4)[1]")
    assert run("JSON.stringify([orders,time,seq,historyData,next,caps])") == before
    run("classroom()")
    page.locator('#modal button[onclick="teach(0)"]').click()
    for i, choice in enumerate([0, 1, 1, 0, 1]):
        page.locator(f'button[onclick="answer({i},{choice})"]').click()
        page.locator("#feedback button").click()
    assert run("completed.length===5")
    page.locator('#modal button[onclick*="openLab"]').click()
    page.locator(".dl-close").click()
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator(".mobiledata button").click()
    run("picking()")
    for stop in run("bestRoute"):
        page.locator(f'[onclick="route.push({stop});drawPick()"]').click()
    assert "找到最短路线" in page.locator("#pickinfo").inner_text()
    run("closePanel();legacyMode()")
    page.frame_locator("iframe").get_by_text("驾驶实训", exact=True).first.wait_for()
    page.locator(".back").click()
    assert not errors, errors
    browser.close()
    print("Offline simulation, prediction, lessons, picking and classic view passed.")
