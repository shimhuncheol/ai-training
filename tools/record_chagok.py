"""5-2 장에 넣는 차곡 작동 영상을 다시 만듭니다. (날짜는 녹화한 날 기준)
필요한 것: python playwright, 크롬, ffmpeg, 차곡 저장소
사용: python3 tools/record_chagok.py <차곡 폴더> [미리보기]
"""
import http.server, os, shutil, subprocess, sys, tempfile, threading, functools
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAGOK = os.path.abspath(sys.argv[1])
W, H, S, FPS = 1000, 840, 1.25, 15
out = tempfile.mkdtemp()

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=CHAGOK))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://localhost:{srv.server_port}/index.html'

CUR = '''()=>{const c=document.createElement('div');c.id='_c';c.innerHTML='<svg width="30" height="38" viewBox="0 0 24 30"><path d="M3 2v21l5.5-5 4 9 4-1.8-4-8.7H20z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))';
const r=document.createElement('div');r.id='_r';r.style.cssText='position:fixed;width:56px;height:56px;margin:-28px;border-radius:50%;background:rgba(30,60,220,.35);z-index:2147483646;pointer-events:none;opacity:0';document.documentElement.append(r,c)}'''
n = 0; pos = [W * .62, H * .28]
ease = lambda t: t * t * (3 - 2 * t)

with sync_playwright() as p:
    kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
    b = p.chromium.launch(**kw)
    cx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=S, locale='ko-KR', timezone_id='Asia/Seoul', permissions=['clipboard-read', 'clipboard-write'])
    a = cx.new_page(); a.route('https://**', lambda r: r.abort()); a.goto('file://' + ROOT + '/index.html'); a.wait_for_timeout(800)
    msg = a.evaluate("document.getElementById('msg').textContent"); a.close()
    pg = cx.new_page(); pg.goto(URL); pg.wait_for_timeout(2500); pg.evaluate(CUR); pg.evaluate('t=>navigator.clipboard.writeText(t)', msg)

    def shot():
        global n
        pg.evaluate('([x,y])=>{const c=document.getElementById("_c");c.style.transform=`translate(${x-3}px,${y-2}px)`}', pos)
        pg.screenshot(path=f'{out}/{n:04d}.jpg', type='jpeg', quality=92); n += 1
    def hold(s):
        for _ in range(round(s * FPS)): shot()
    def move(x, y, s=.7):
        x0, y0 = pos; k = round(s * FPS)
        for i in range(1, k + 1):
            e = ease(i / k); pos[0] = x0 + (x - x0) * e; pos[1] = y0 + (y - y0) * e; shot()
    def scroll(to, s=1.):
        y0 = pg.evaluate('scrollY'); to = min(to, pg.evaluate('document.documentElement.scrollHeight-innerHeight')); k = round(s * FPS)
        for i in range(1, k + 1): pg.evaluate('y=>scrollTo({top:y,behavior:"instant"})', y0 + (to - y0) * ease(i / k)); shot()
    def click(loc, s=.7, dx=.5):
        r = loc.bounding_box(); move(r['x'] + r['width'] * dx, r['y'] + r['height'] / 2, s)
        ring = 'o=>{const r=document.getElementById("_r");r.style.left=o[0]+"px";r.style.top=o[1]+"px";r.style.opacity=o[2];r.style.transform=`scale(${o[3]})`}'
        pg.evaluate(ring, [*pos, 1, .5]); shot(); loc.click(position={'x': r['width'] * dx, 'y': r['height'] / 2})
        for q, z in ((.8, .8), (.45, 1.1), (.15, 1.3), (0, 1.4)): pg.evaluate(ring, [*pos, q, z]); shot()
    top = lambda loc: loc.evaluate('e=>e.getBoundingClientRect().top+scrollY')

    # 1 붙여넣기
    ta = pg.locator('#pasteText'); scroll(top(ta) - 250, .05); n = 0
    hold(.6); click(ta, .9, .4); hold(1.1)
    # 2 정리 결과 훑어보고 겹치는 일 체크 빼기
    rows = pg.locator('input[type=checkbox]:visible'); first = rows.nth(1)
    scroll(top(first) - 110, 1.1); hold(.9)
    dup = pg.locator('input[type=checkbox]:visible').nth(2); click(dup, .8); hold(.7)
    scroll(top(rows.nth(6)) - 140, 1.4); hold(.5)
    # 3 입력
    click(pg.locator('button:has-text("입력 (")').last, .8); hold(1.)
    pg.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.innerText.trim()==='나중에').forEach(b=>b.click())")
    # 4 할 일 보기 → 달력
    go = pg.locator('button.tab:has-text("할 일 보기")'); click(go, .8); hold(.4)
    new = pg.locator('text=방금 저장한 할 일').first; scroll(top(new) - 40, 1.); hold(1.2)
    cal = pg.get_by_role('button', name='달력', exact=True).first; scroll(top(cal) - 60, .9); click(cal, .6); hold(.4)
    scroll(top(cal) - 30, .4); hold(2.4)
    print('장면', n, '초', n / FPS)
srv.shutdown()

os.makedirs(ROOT + '/img', exist_ok=True)
vf = 'scale=1120:-2:flags=lanczos'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', out + '/%04d.jpg', '-vf', vf, '-c:v', 'libx264', '-crf', '27', '-preset', 'veryslow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', ROOT + '/img/chagok-demo.mp4'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '4.6', '-i', ROOT + '/img/chagok-demo.mp4', '-frames:v', '1', '-q:v', '4', ROOT + '/img/chagok-demo.jpg'], check=True)
if len(sys.argv) > 2:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ROOT + '/img/chagok-demo.mp4', '-vf', f'fps=0.8,scale=480:-1,tile=4x4', '-frames:v', '1', sys.argv[2]], check=True)
shutil.rmtree(out)
