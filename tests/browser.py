from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':812},reduced_motion='reduce')
    page.goto('http://127.0.0.1:8765')
    page.locator('#time').focus(); page.keyboard.press('ArrowRight'); assert page.locator('#clock').inner_text()=='23:01'
    page.keyboard.press('Home'); assert 'No vehicles' in page.locator('#status').inner_text()
    page.locator('#route').select_option('none'); assert 'No routes' in page.locator('#metrics').inner_text()
    page.locator('#reset').click(); assert page.locator('#route').input_value()=='all'
    assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
    page.set_viewport_size({'width':1280,'height':900}); assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
    browser.close()
print('Browser checks passed: keyboard, empty service, empty route, reset, mobile and desktop overflow.')
