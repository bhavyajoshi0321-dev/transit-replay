import os, threading, http.server, functools
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
base=Path(__file__).resolve().parents[1]
shots=os.environ.get("TRANSIT_SCREENSHOTS")
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1", 0),functools.partial(Quiet,directory=str(base/"docs")))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(channel=os.environ.get("TRANSIT_BROWSER") or None)
    for width,height in [(1440,900),(390,844),(320,700)]:
        page=browser.new_page(viewport={"width":width,"height":height}, device_scale_factor=1,has_touch=width<500,is_mobile=width<500,reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        expect(page.locator("#clock")).to_have_text("23:00")
        assert page.locator("#play").bounding_box()["y"]+44 < height, "Play control starts below fold"
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "horizontal overflow"
        page.get_by_role("button",name="Past midnight").click()
        expect(page.locator("#clock")).to_have_text("00:07 +1 day")
        harbor=page.get_by_role("button",name="Harbor departures")
        if width>=500:
            harbor.focus()
            page.keyboard.press("Enter")
        else:
            harbor.tap()
        expect(page.locator("#station")).to_have_text("Harbor")
        picker=page.get_by_role("combobox",name="Station",exact=True)
        expect(picker).to_have_value("Harbor")
        picker.select_option("East Pier")
        expect(page.get_by_role("button",name="East Pier departures")).to_have_attribute("aria-pressed","true")
        expect(page.locator("#station")).to_have_text("East Pier")
        picker.select_option("Harbor")
        if width<500:
            expect(page.locator("#map-next")).to_contain_text("Harbor")
        expect(page.locator("#departures").get_by_role("row").first).to_contain_text("00:07")
        page.get_by_role("combobox",name="Focus route").select_option("B")
        expect(harbor).to_be_hidden()
        expect(page.locator("#station")).to_have_text("Junction")
        expect(picker).to_have_value("Junction")
        assert "Harbor" not in picker.locator("option").all_text_contents()
        page.get_by_role("combobox",name="Focus route").select_option("none")
        expect(page.locator("#status")).to_have_text("No routes selected")
        expect(picker).to_be_disabled()
        page.get_by_role("button",name="Reset").click()
        expect(page.locator("#clock")).to_have_text("23:00")
        page.get_by_role("button",name="Play").click()
        expect(page.locator("#clock")).not_to_have_text("23:00")
        page.get_by_role("button",name="Pause").click()
        page.locator("#time").focus()
        page.keyboard.press("End")
        expect(page.locator("#clock")).to_have_text("01:20 +1 day")
        page.get_by_role("button",name="Reset").click()
        page.get_by_role("button",name="Past midnight").click()
        page.locator("h1").click()
        if shots:
            page.screenshot(path=str(Path(shots) / f"transit-polish-{width}.png"),full_page=True)
        assert not errors,errors
        print(f"PASS {width}x{height}: above-fold controls, no overflow, station, route filter, empty state, reset, playback, midnight")
        page.close()
    browser.close()
