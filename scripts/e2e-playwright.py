#!/usr/bin/env python3
"""
AI Prompt Book 2.0 — Real Headless Browser E2E Verification Suite
Serves dist/ locally on an ephemeral port and runs Desktop (1440x900) + Mobile (390x844)
journeys plus real execution checks for all 20 free browser-side tools.
Prefers Playwright Chromium/Chrome; cleanly falls back to Firefox headless WebDriver BiDi
when Chrome CDP is policy-restricted on the host.
"""
import functools
import http.server
import json
import os
import re
import shutil
import socket
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FIREFOX_PATH = "/Applications/Firefox.app/Contents/MacOS/firefox"

THIRD_PARTY_HOSTS = (
    "pagead2.googlesyndication.com",
    "fundingchoicesmessages.google.com",
    "googleads.g.doubleclick.net",
    "tpc.googlesyndication.com",
    "adtrafficquality.google",
    "www.googletagmanager.com",
    "www.google-analytics.com",
    "fonts.googleapis.com",
    "fonts.gstatic.com",
)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def start_server():
    handler = functools.partial(QuietHandler, directory=str(DIST))
    httpd = ThreadedHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, f"http://127.0.0.1:{port}"


def is_external_network_noise(text: str) -> bool:
    low = text.lower()
    if any(h in low for h in THIRD_PARTY_HOSTS):
        return True
    if ("failed to load resource" in low or "loading failed for the <script>" in low) and "127.0.0.1" not in low:
        return True
    return False


# ===== Firefox WebDriver BiDi Lightweight Playwright-Compatible Adapter =====
class BiDiDownloadValue:
    def __init__(self, path: Path):
        self._path = path
        self.suggested_filename = path.name

    def path(self) -> str:
        return str(self._path)


class BiDiDownloadBox:
    def __init__(self):
        self.value = None


class BiDiKeyboard:
    def __init__(self, page):
        self._page = page

    def press(self, key: str):
        self._page.evaluate(
            f"document.dispatchEvent(new KeyboardEvent('keydown', {{ key: {json.dumps(key)}, bubbles: true }}))"
        )
        time.sleep(0.05)


class BiDiLocator:
    def __init__(self, page, selector: str, index: int = None):
        self._page = page
        self._sel = selector
        self._index = index

    def _pick_js(self) -> str:
        idx_js = "0" if self._index is None else (f"els.length - 1" if self._index == -1 else str(self._index))
        return f"""(() => {{
            const els = Array.from(document.querySelectorAll({json.dumps(self._sel)}));
            const el = els[{idx_js}];
            if (!el) throw new Error('Element not found: ' + {json.dumps(self._sel)});
            return el;
        }})()"""

    def count(self) -> int:
        return int(self._page.evaluate(f"document.querySelectorAll({json.dumps(self._sel)}).length"))

    @property
    def first(self):
        return BiDiLocator(self._page, self._sel, 0)

    @property
    def last(self):
        return BiDiLocator(self._page, self._sel, -1)

    def nth(self, i: int):
        return BiDiLocator(self._page, self._sel, i)

    def click(self):
        self._page.evaluate(f"""(() => {{
            const el = {self._pick_js()};
            el.scrollIntoView({{ block: 'center' }});
            el.click();
        }})()""")
        time.sleep(0.05)

    def fill(self, value: str):
        self._page.evaluate(f"""(() => {{
            const el = {self._pick_js()};
            el.scrollIntoView({{ block: 'center' }});
            el.focus();
            el.value = {json.dumps(value)};
            el.dispatchEvent(new Event('input', {{ bubbles: true }}));
            el.dispatchEvent(new Event('change', {{ bubbles: true }}));
        }})()""")
        time.sleep(0.05)

    def check(self):
        self._page.evaluate(f"""(() => {{
            const el = {self._pick_js()};
            if (!el.checked) el.click();
        }})()""")
        time.sleep(0.05)

    def is_checked(self) -> bool:
        return bool(self._page.evaluate(f"({self._pick_js()}).checked"))

    def inner_text(self) -> str:
        return str(self._page.evaluate(f"({self._pick_js()}).innerText || ({self._pick_js()}).textContent || ''"))

    def get_attribute(self, name: str):
        return self._page.evaluate(f"({self._pick_js()}).getAttribute({json.dumps(name)})")


class BiDiSession:
    def __init__(self, width: int, height: int):
        from websockets.sync.client import connect

        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        self.prof = Path(tempfile.mkdtemp(prefix="ffbidi_prof_"))
        self.dl_dir = Path(tempfile.mkdtemp(prefix="ffbidi_dl_"))
        (self.prof / "user.js").write_text(
            "\n".join([
                'user_pref("browser.download.folderList", 2);',
                f'user_pref("browser.download.dir", {json.dumps(str(self.dl_dir))});',
                'user_pref("browser.download.useDownloadDir", true);',
                'user_pref("browser.helperApps.neverAsk.saveToDisk", "text/csv,text/plain,text/markdown,application/json,application/octet-stream");',
                'user_pref("dom.events.testing.asyncClipboard", true);',
            ]),
            encoding="utf-8",
        )
        env = dict(os.environ, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS="1", MOZ_HEADLESS="1")
        self.proc = subprocess.Popen(
            [FIREFOX_PATH, "--headless", "--no-remote", "--profile", str(self.prof), f"--remote-debugging-port={port}"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            env=env,
        )
        ws_url = f"ws://127.0.0.1:{port}/session"
        self.ws = None
        for _ in range(50):
            try:
                self.ws = connect(ws_url, open_timeout=1, legacy=True)
                break
            except Exception:
                time.sleep(0.15)
        if not self.ws:
            raise RuntimeError("Could not connect to Firefox WebDriver BiDi")

        self._id = 0
        self.errors = []
        self.base_url = ""
        self.current_url = ""
        self.cmd("session.new", {"capabilities": {"acceptInsecureCerts": True}})
        self.cmd("session.subscribe", {"events": ["log.entryAdded", "network.responseCompleted", "network.fetchError"]})
        tree = self.cmd("browsingContext.getTree", {})
        self.ctx = tree["result"]["contexts"][0]["context"]
        self.cmd("browsingContext.navigate", {"context": self.ctx, "url": "data:text/html,<!doctype html><html><body>ready</body></html>", "wait": "complete"})
        self.cmd("browsingContext.setViewport", {"context": self.ctx, "viewport": {"width": width, "height": height}})

    def _handle_event(self, msg: dict):
        method = msg.get("method")
        p = msg.get("params") or {}
        if method == "log.entryAdded":
            level = p.get("level")
            text = str(p.get("text") or "")
            frames = (p.get("stackTrace") or {}).get("callFrames") or []
            frame_urls = [str(f.get("url") or "") for f in frames if f.get("url")]
            has_local_frame = any(self.base_url and u.startswith(self.base_url) for u in frame_urls)
            if level == "error":
                if not has_local_frame and (
                    is_external_network_noise(text)
                    or (frame_urls and any(is_external_network_noise(u) for u in frame_urls))
                ):
                    return
                self.errors.append(f"console.error [{self.current_url}]: {text}")
        elif method == "network.responseCompleted":
            resp = p.get("response") or {}
            url = str(resp.get("url") or "")
            status = int(resp.get("status") or 0)
            if self.base_url and url.startswith(self.base_url) and status >= 400:
                self.errors.append(f"HTTP {status} [{url}]")
        elif method == "network.fetchError":
            req = p.get("request") or {}
            url = str(req.get("url") or "")
            if self.base_url and url.startswith(self.base_url):
                self.errors.append(f"requestfailed [{url}]: {p.get('errorText')}")

    def cmd(self, method: str, params: dict = None) -> dict:
        self._id += 1
        mid = self._id
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == mid:
                if msg.get("type") == "error":
                    raise RuntimeError(f"BiDi {method} failed: {msg.get('error')}: {msg.get('message')}")
                return msg
            if "method" in msg:
                self._handle_event(msg)

    def drain_events(self):
        while True:
            try:
                raw = self.ws.recv(timeout=0.05)
            except TimeoutError:
                break
            except Exception:
                break
            msg = json.loads(raw)
            if "method" in msg:
                self._handle_event(msg)

    def close(self):
        try:
            if self.ws:
                self.ws.close()
        except Exception:
            pass
        try:
            self.proc.terminate()
            self.proc.wait(timeout=5)
        except Exception:
            try:
                self.proc.kill()
            except Exception:
                pass
        shutil.rmtree(self.prof, ignore_errors=True)
        shutil.rmtree(self.dl_dir, ignore_errors=True)


def _bidi_val(v):
    if not isinstance(v, dict):
        return v
    t = v.get("type")
    if t in ("string", "number", "boolean"):
        return v.get("value")
    if t in ("undefined", "null"):
        return None
    if t == "array":
        return [_bidi_val(x) for x in v.get("value", [])]
    if t == "object":
        return {k: _bidi_val(val) for k, val in v.get("value", [])}
    return v.get("value")


class BiDiPage:
    def __init__(self, session: BiDiSession, errors: list, base_url: str):
        self._s = session
        self._s.errors = errors
        self._s.base_url = base_url
        self.keyboard = BiDiKeyboard(self)

    @property
    def url(self) -> str:
        return self._s.current_url

    def goto(self, url: str, wait_until: str = "load"):
        self._s.current_url = url
        self._s.cmd("browsingContext.navigate", {"context": self._s.ctx, "url": url, "wait": "complete"})
        self._s.drain_events()

    def wait_for_timeout(self, ms: int):
        time.sleep(ms / 1000.0)
        self._s.drain_events()

    def evaluate(self, expr: str):
        trimmed = expr.strip()
        is_fn = bool(
            re.match(r"^(?:async\s+)?\(\s*\)\s*=>", trimmed)
            or re.match(r"^(?:async\s+)?function\s*\(", trimmed)
        )
        if is_fn:
            res = self._s.cmd(
                "script.callFunction",
                {"functionDeclaration": trimmed, "target": {"context": self._s.ctx}, "awaitPromise": True},
            )
        else:
            res = self._s.cmd(
                "script.evaluate",
                {"expression": trimmed, "target": {"context": self._s.ctx}, "awaitPromise": True},
            )
        r = res.get("result") or {}
        if r.get("type") == "exception":
            exc = (r.get("exceptionDetails") or {}).get("text") or "JS exception"
            raise RuntimeError(f"Page JS error: {exc}")
        self._s.drain_events()
        return _bidi_val(r.get("result"))

    def title(self) -> str:
        return str(self.evaluate("document.title") or "")

    def locator(self, selector: str) -> BiDiLocator:
        return BiDiLocator(self, selector)

    def wait_for_selector(self, selector: str, state: str = "visible", timeout: int = 6000):
        deadline = time.time() + timeout / 1000.0
        while time.time() < deadline:
            ok = self.evaluate(f"""(() => {{
                const el = document.querySelector({json.dumps(selector)});
                if (!el) return false;
                if ({json.dumps(state)} !== 'visible') return true;
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden') return false;
                const rect = el.getBoundingClientRect();
                return rect.width > 0 || rect.height > 0 || el.offsetParent !== null;
            }})()""")
            if ok:
                return
            time.sleep(0.05)
        raise AssertionError(f"Timed out waiting for selector {selector} ({state}) on {self.url}")

    def fill(self, selector: str, value: str):
        self.locator(selector).first.fill(value)

    def select_option(self, selector: str, value: str):
        self.evaluate(f"""(() => {{
            const el = document.querySelector({json.dumps(selector)});
            if (!el) throw new Error('Select not found: ' + {json.dumps(selector)});
            el.value = {json.dumps(value)};
            el.dispatchEvent(new Event('input', {{ bubbles: true }}));
            el.dispatchEvent(new Event('change', {{ bubbles: true }}));
        }})()""")
        time.sleep(0.05)

    def click(self, selector: str):
        self.locator(selector).first.click()

    def inner_text(self, selector: str) -> str:
        return self.locator(selector).first.inner_text()

    def inner_html(self, selector: str) -> str:
        return str(self.evaluate(f"""(() => {{
            const el = document.querySelector({json.dumps(selector)});
            if (!el) throw new Error('Not found: ' + {json.dumps(selector)});
            return el.innerHTML;
        }})()"""))

    def input_value(self, selector: str) -> str:
        return str(self.evaluate(f"""(() => {{
            const el = document.querySelector({json.dumps(selector)});
            if (!el) throw new Error('Not found: ' + {json.dumps(selector)});
            return el.value || '';
        }})()"""))

    def get_attribute(self, selector: str, name: str):
        return self.locator(selector).first.get_attribute(name)

    def set_input_files(self, selector: str, file_path: str):
        p = Path(file_path)
        content = p.read_text(encoding="utf-8")
        self.evaluate(f"""(() => {{
            const el = document.querySelector({json.dumps(selector)});
            if (!el) throw new Error('File input not found: ' + {json.dumps(selector)});
            const dt = new DataTransfer();
            const file = new File([{json.dumps(content)}], {json.dumps(p.name)}, {{ type: 'application/json' }});
            dt.items.add(file);
            el.files = dt.files;
            el.dispatchEvent(new Event('change', {{ bubbles: true }}));
        }})()""")
        time.sleep(0.15)

    @contextmanager
    def expect_download(self):
        before = {p.name for p in self._s.dl_dir.iterdir()}
        box = BiDiDownloadBox()
        yield box
        deadline = time.time() + 6.0
        found = None
        while time.time() < deadline:
            candidates = [
                p for p in self._s.dl_dir.iterdir()
                if p.name not in before and not p.name.endswith(".part") and p.stat().st_size > 0
            ]
            if candidates:
                found = candidates[0]
                break
            time.sleep(0.08)
        if not found:
            raise AssertionError("Expected file download did not appear in Firefox download dir")
        box.value = BiDiDownloadValue(found)


# ===== Shared Test Suite (Works identically on Playwright Chrome or Firefox BiDi) =====
def check_overflow(page, label: str, errors: list):
    dims = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })")
    if dims["sw"] > dims["iw"] + 2:
        errors.append(f"Horizontal overflow on {label}: scrollWidth={dims['sw']} > innerWidth={dims['iw']}")


def collect_perf(page):
    return page.evaluate("""() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const paints = performance.getEntriesByType('paint');
        const fcp = paints.find(p => p.name === 'first-contentful-paint');
        return {
            domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
            loadMs: nav ? Math.round(nav.loadEventEnd) : null,
            fcpMs: fcp ? Math.round(fcp.startTime) : null,
        };
    }""")


def goto(page, base_url: str, path: str, label: str, errors: list, perf_map: dict = None):
    page.goto(f"{base_url}{path}", wait_until="load")
    page.wait_for_timeout(120)
    check_overflow(page, label, errors)
    if perf_map is not None:
        perf_map[label] = collect_perf(page)


def run_tool_checks(page, base_url: str, errors: list, perf_map: dict) -> list:
    verified_tools = []

    # 1. /builder/
    goto(page, base_url, "/builder/", "tool:/builder/", errors, perf_map)
    page.fill("#bIdea", "Audit a SaaS landing page hero for clarity and conversion")
    page.select_option("#bTool", "Claude")
    page.click("#builderForm button[type='submit']")
    page.wait_for_selector("#builderResultCard", state="visible")
    out = page.inner_text("#builderOutput")
    assert "<role_and_goal>" in out and "SaaS landing page" in out, f"Builder output invalid: {out[:120]}"
    verified_tools.append("/builder/")

    # 2. /grader/ (modes + sample chips + Builder handoff)
    goto(page, base_url, "/grader/", "tool:/grader/", errors, perf_map)
    samples = page.locator("[data-grader-sample]")
    assert samples.count() >= 3, "Missing [data-grader-sample] buttons on /grader/"
    samples.nth(1).click()
    page.select_option("#gMode", "image")
    page.click("#graderForm button[type='submit']")
    page.wait_for_selector("#graderResult .score-badge strong", state="visible")
    score_val = int(page.inner_text("#graderResult .score-badge strong").strip())
    assert 0 <= score_val <= 100, f"Invalid grader score: {score_val}"
    handoff = page.locator("#graderToBuilderBtn")
    assert handoff.count() == 1, "Missing #graderToBuilderBtn on /grader/ result"
    href = handoff.get_attribute("href") or ""
    assert "/builder/" in href and "idea=" in href, f"Invalid Builder handoff href: {href}"
    verified_tools.append("/grader/")

    # 3. /tools/token-estimator/
    goto(page, base_url, "/tools/token-estimator/", "tool:/tools/token-estimator/", errors, perf_map)
    page.fill("#tokInput", "In today's fast-paced world, delve into a concise 3-bullet cloud cost audit.")
    assert page.locator("#tokStats .stat-tile").count() == 4
    assert page.locator("#tokTableBody tr").count() >= 5
    before_len = len(page.input_value("#tokInput"))
    page.click("#tokTrimBtn")
    assert len(page.input_value("#tokInput")) < before_len, "tokTrimBtn did not trim filler"
    verified_tools.append("/tools/token-estimator/")

    # 4. /tools/compare/
    goto(page, base_url, "/tools/compare/", "tool:/tools/compare/", errors, perf_map)
    page.fill("#cmpA", "Write a blog post about Kubernetes")
    page.fill("#cmpB", "Act as a staff SRE. Audit [service] latency logs for [team]. Output a 4-column Markdown table. Must cite only provided logs; mark gaps [uncertain].")
    page.click("#cmpRunBtn")
    page.wait_for_selector("#cmpResult", state="visible")
    cmp_txt = page.inner_text("#cmpResult")
    assert "Prompt B Wins" in cmp_txt, f"Expected Prompt B to win, got: {cmp_txt[:120]}"
    verified_tools.append("/tools/compare/")

    # 5. /tools/formatter/
    goto(page, base_url, "/tools/formatter/", "tool:/tools/formatter/", errors, perf_map)
    page.fill("#fmtRaw", "Summarize Q3 customer churn interviews for product leaders.")
    page.select_option("#fmtTarget", "claude-xml")
    page.click("#fmtForm button[type='submit']")
    page.wait_for_selector("#fmtResultWrap", state="visible")
    fmt_out = page.inner_text("#fmtOutput")
    assert "<role>" in fmt_out and "<task>" in fmt_out, f"Formatter output unexpected: {fmt_out[:120]}"
    verified_tools.append("/tools/formatter/")

    # 6. /tools/ai-finder/
    goto(page, base_url, "/tools/ai-finder/", "tool:/tools/ai-finder/", errors, perf_map)
    page.select_option("#fnGoal", "coding")
    page.click("#finderForm button[type='submit']")
    page.wait_for_selector("#finderResult", state="visible")
    assert "Cursor" in page.inner_text("#finderResult")
    verified_tools.append("/tools/ai-finder/")

    # 7. /tools/llms-txt/
    goto(page, base_url, "/tools/llms-txt/", "tool:/tools/llms-txt/", errors, perf_map)
    page.fill("#lmName", "Acme Docs")
    page.fill("#lmUrl", "https://acme.example")
    page.fill("#lmDesc", "Fast developer docs for Acme.")
    page.click("#llmsForm button[type='submit']")
    page.wait_for_selector("#llmsResultWrap", state="visible")
    llms_out = page.inner_text("#llmsOutput")
    assert "# Acme Docs" in llms_out and "[Sitemap](" in llms_out and "sitemap.xml" in llms_out
    verified_tools.append("/tools/llms-txt/")

    # 8. /tools/checklist/
    goto(page, base_url, "/tools/checklist/", "tool:/tools/checklist/", errors, perf_map)
    page.select_option("#chkType", "coding")
    checks = page.locator("#chkList input[type='checkbox']")
    assert checks.count() >= 5
    checks.first.check()
    assert checks.first.is_checked()
    verified_tools.append("/tools/checklist/")

    # 9. /tools/json-prompt-validator/
    goto(page, base_url, "/tools/json-prompt-validator/", "tool:/tools/json-prompt-validator/", errors, perf_map)
    page.fill("#jsonValInput", '{"role":"senior reviewer","task":"audit PR","rules":["cite lines"],"output_format":"markdown"}')
    page.click("#jsonValBtn")
    page.wait_for_selector("#jsonOutWrap", state="visible")
    assert "Valid JSON object" in page.inner_text("#jsonValStatus")
    assert '"role": "senior reviewer"' in page.inner_text("#jsonValOut")
    verified_tools.append("/tools/json-prompt-validator/")

    # 10. /tools/role-generator/
    goto(page, base_url, "/tools/role-generator/", "tool:/tools/role-generator/", errors, perf_map)
    page.fill("#rgDomain", "PostgreSQL query optimization")
    page.click("#roleGenForm button[type='submit']")
    page.wait_for_selector("#roleGenWrap", state="visible")
    rg_out = page.inner_text("#roleGenOut")
    assert "<role>" in rg_out and "PostgreSQL query optimization" in rg_out
    verified_tools.append("/tools/role-generator/")

    # 11. /tools/negative-prompt/ (check non-empty --no & no trailing empty "--no ")
    goto(page, base_url, "/tools/negative-prompt/", "tool:/tools/negative-prompt/", errors, perf_map)
    neg_initial = page.inner_text("#negOutput")
    assert neg_initial.startswith("--no ") and len(neg_initial.strip()) > 6
    page.evaluate("() => document.querySelectorAll('#negCheckboxes input:checked').forEach(cb => cb.click())")
    neg_empty = page.inner_text("#negOutput")
    assert neg_empty.strip() != "--no" and not neg_empty.startswith("--no "), f"Negative prompt emitted empty '--no': {repr(neg_empty)}"
    page.locator("#negCheckboxes input").first.click()
    neg_after = page.inner_text("#negOutput")
    assert neg_after.startswith("--no ") and len(neg_after.strip()) > 6
    verified_tools.append("/tools/negative-prompt/")

    # 12. /tools/word-to-token/
    goto(page, base_url, "/tools/word-to-token/", "tool:/tools/word-to-token/", errors, perf_map)
    page.fill("#ctxInput", "alpha " * 120)
    assert "120" in page.inner_text("#ctxStats")
    assert "Fits cleanly" in page.inner_text("#ctxTableBody")
    verified_tools.append("/tools/word-to-token/")

    # 13. /tools/robots-ai/
    goto(page, base_url, "/tools/robots-ai/", "tool:/tools/robots-ai/", errors, perf_map)
    page.fill("#robSitemap", "https://example.com/sitemap.xml")
    page.select_option("select[data-bot='CCBot']", "Disallow")
    rob_out = page.inner_text("#robOut")
    assert "User-agent: CCBot\nDisallow: /" in rob_out
    verified_tools.append("/tools/robots-ai/")

    # 14. /tools/prompt-diff/ (>400-word warning notice + diff output)
    goto(page, base_url, "/tools/prompt-diff/", "tool:/tools/prompt-diff/", errors, perf_map)
    long_a = "oldtoken " + " ".join(f"w{i}" for i in range(420))
    long_b = "newtoken " + " ".join(f"w{i}" for i in range(415))
    page.fill("#diffA", long_a)
    page.fill("#diffB", long_b)
    page.click("#diffRunBtn")
    page.wait_for_selector("#diffResultWrap", state="visible")
    diff_stats = page.inner_text("#diffStats")
    diff_html = page.inner_html("#diffOut")
    assert "400" in diff_stats, f"Expected >400-word cap notice in #diffStats, got: {diff_stats}"
    assert "<del" in diff_html and "<ins" in diff_html
    verified_tools.append("/tools/prompt-diff/")

    # 15. /tools/meta-preview/
    goto(page, base_url, "/tools/meta-preview/", "tool:/tools/meta-preview/", errors, perf_map)
    page.fill("#mpTitle", "Free AI Prompt Guide 2026")
    page.fill("#mpDesc", "Practical prompt engineering checklists for ChatGPT and Claude.")
    assert "Free AI Prompt Guide 2026" in page.inner_text("#mpPreview")
    assert page.inner_text("#mpSlugOut").strip() == "/free-ai-prompt-guide-2026/"
    verified_tools.append("/tools/meta-preview/")

    # 16. /tools/schema-generator/ (strict multi-Q&A FAQPage)
    goto(page, base_url, "/tools/schema-generator/", "tool:/tools/schema-generator/", errors, perf_map)
    page.select_option("#schType", "FAQPage")
    page.fill("#schUrl", "https://aipromptbook.store/faq/")
    page.fill("#schName", "Is Promptsbook free?")
    page.fill("#schDesc", "Yes, 100% free with zero login.")
    add_q = page.locator("#schAddFaqBtn")
    assert add_q.count() >= 1, "Missing #schAddFaqBtn on /tools/schema-generator/"
    add_q.first.click()
    page.locator(".sch-faq-q").last.fill("Do I need an account?")
    page.locator(".sch-faq-a").last.fill("No account or password is required.")
    page.click("#schForm button[type='submit']")
    page.wait_for_selector("#schWrap", state="visible")
    sch_raw = page.inner_text("#schOut")
    sch_json_str = re.sub(r"</?script[^>]*>", "", sch_raw).strip()
    sch_obj = json.loads(sch_json_str)
    assert sch_obj["@type"] == "FAQPage" and len(sch_obj.get("mainEntity", [])) >= 2, f"Expected >=2 FAQ questions, got {len(sch_obj.get('mainEntity', []))}"
    verified_tools.append("/tools/schema-generator/")

    # 17. /tools/utm-builder/
    goto(page, base_url, "/tools/utm-builder/", "tool:/tools/utm-builder/", errors, perf_map)
    page.fill("#utmUrl", "https://aipromptbook.store/tools/")
    page.locator("[data-utm-preset]").first.click()
    page.fill("#utmCampaign", "v5_launch")
    page.click("#utmForm button[type='submit']")
    page.wait_for_selector("#utmWrap", state="visible")
    utm_out = page.inner_text("#utmOut").strip()
    assert "utm_source=" in utm_out and "utm_campaign=v5_launch" in utm_out
    assert "utm_source=" in (page.get_attribute("#utmTestLink", "href") or "")
    verified_tools.append("/tools/utm-builder/")

    # 18. /tools/readability/ (strict input mutation assertion)
    goto(page, base_url, "/tools/readability/", "tool:/tools/readability/", errors, perf_map)
    page.click("#rdSampleBtn")
    assert page.locator("#rdStats .stat-tile").count() >= 3
    assert len(page.inner_text("#rdHighlight").strip()) > 20
    assert len(page.inner_text("#rdClicheCount").strip()) > 0
    before_rd = page.input_value("#rdInput")
    page.click("#rdStripBtn")
    assert page.input_value("#rdInput") != before_rd, "#rdStripBtn did not strip clichés from #rdInput"
    verified_tools.append("/tools/readability/")

    # 19. /tools/prompt-compressor/
    goto(page, base_url, "/tools/prompt-compressor/", "tool:/tools/prompt-compressor/", errors, perf_map)
    page.click("#pcSampleBtn")
    page.click("#pcRunBtn")
    assert page.locator("#pcStats .stat-tile").count() >= 3
    pc_out = page.inner_text("#pcOut").strip()
    assert len(pc_out) > 20 and len(pc_out) <= len(page.input_value("#pcInput"))
    assert "[" in page.inner_text("#pcVarsOut")
    verified_tools.append("/tools/prompt-compressor/")

    # 20. /tools/thread-splitter/
    goto(page, base_url, "/tools/thread-splitter/", "tool:/tools/thread-splitter/", errors, perf_map)
    page.click("#tsSampleBtn")
    page.select_option("#tsLimit", "260")
    posts = page.locator("#tsList .prompt-box")
    assert posts.count() >= 2, f"Expected >=2 split posts in #tsList, got {posts.count()}"
    verified_tools.append("/tools/thread-splitter/")

    return verified_tools


def run_desktop_and_mobile(desktop_page, mobile_page, base_url: str, errors: list, perf_map: dict):
    # Homepage + Theme toggle + Cmd+K Search
    goto(desktop_page, base_url, "/", "desktop:/", errors, perf_map)
    assert "Promptsbook" in desktop_page.title()
    desktop_page.click("[data-action='theme']")
    assert desktop_page.evaluate("() => document.documentElement.dataset.theme") == "dark", "Theme toggle failed"
    desktop_page.click("[data-action='theme']")
    assert desktop_page.evaluate("() => document.documentElement.dataset.theme") == "light"

    desktop_page.click("[data-action='open-search']")
    desktop_page.wait_for_selector("#cmdBackdrop.open", state="visible")
    desktop_page.fill("#cmdInput", "debug")
    desktop_page.wait_for_selector("#cmdResults .cmd-item", state="visible")
    assert desktop_page.locator("#cmdResults .cmd-item").count() >= 1
    desktop_page.keyboard.press("Escape")

    # Explore filtering
    goto(desktop_page, base_url, "/explore/", "desktop:/explore/", errors, perf_map)
    desktop_page.select_option("#filterCat", "coding-development")
    desktop_page.fill("#filterQuery", "review")
    desktop_page.wait_for_timeout(200)
    assert desktop_page.locator("#exploreGrid .prompt-card").count() >= 1

    # Vault progressive shard loading + search across all categories
    goto(desktop_page, base_url, "/vault/", "desktop:/vault/", errors, perf_map)
    desktop_page.wait_for_selector("#vaultGrid .prompt-card", state="visible")
    assert desktop_page.locator("#vaultGrid .prompt-card").count() >= 1
    desktop_page.fill("#vaultQuery", "python")
    desktop_page.wait_for_timeout(450)
    assert desktop_page.locator("#vaultGrid .prompt-card").count() >= 1

    # Prompt detail: live [VARIABLE] fill + copy + Save to Library + folder assignment
    goto(desktop_page, base_url, "/prompt/the-clear-thinking-coach/", "desktop:/prompt/sample/", errors, perf_map)
    var_inputs = desktop_page.locator("#varPanel input[data-var]")
    if var_inputs.count() > 0:
        first_val = "Remote async onboarding checklist"
        var_inputs.first.fill(first_val)
        assert first_val in desktop_page.inner_text("#promptText"), "Live variable replacement did not update #promptText"
    desktop_page.locator("[data-copy-prompt='promptText']").first.click()
    desktop_page.locator(".prompt-box-head [data-save-btn]").first.click()
    assert desktop_page.inner_text("[data-saved-count]").strip() == "1", "Saved count did not increment to 1"
    desktop_page.click("[data-add-folder]")

    # Library: verify saved prompt + Anki CSV export + real JSON export & DOM-verified restore
    goto(desktop_page, base_url, "/library/", "desktop:/library/", errors, perf_map)
    desktop_page.wait_for_selector("#libraryApp .prompt-card", state="visible")
    assert desktop_page.locator("#libraryApp .prompt-card").count() >= 1
    desktop_page.click("[data-lib-tab='folders']")
    desktop_page.wait_for_selector("#expFolderAnkiBtn", state="visible")
    with desktop_page.expect_download() as anki_dl:
        desktop_page.click("#expFolderAnkiBtn")
    assert anki_dl.value.suggested_filename.endswith("-anki.csv")
    with desktop_page.expect_download() as json_dl:
        desktop_page.click("#expLibBtn")
    exported_path = Path(json_dl.value.path())
    exported_payload = json.loads(exported_path.read_text(encoding="utf-8"))
    exported_payload["saved"] = ["a-better-first-draft"]
    exported_payload["folders"] = {"Favorites": ["the-clear-thinking-coach"], "Imported E2E Pack": ["a-better-first-draft"]}
    restore_file = Path(tempfile.mkstemp(prefix="pb_restore_", suffix=".json")[1])
    try:
        restore_file.write_text(json.dumps(exported_payload), encoding="utf-8")
        desktop_page.evaluate("() => window.PBStore.clearAll()")
        desktop_page.goto(f"{base_url}/library/", wait_until="load")
        desktop_page.wait_for_timeout(150)
        assert desktop_page.locator("#libraryApp .prompt-card").count() == 0, "Expected 0 saved cards after clearAll()"
        desktop_page.set_input_files("#impLibInput", str(restore_file))
        desktop_page.wait_for_selector("#libraryApp .prompt-card", state="visible")
        lib_txt = desktop_page.inner_text("#libraryApp")
        assert "A Better First Draft" in lib_txt, f"Imported saved prompt did not render in /library/ DOM: {lib_txt[:200]}"
        desktop_page.click("[data-lib-tab='folders']")
        assert "Imported E2E Pack (1)" in desktop_page.inner_text("#libraryApp"), "Imported folder did not render in /library/ DOM"
    finally:
        restore_file.unlink(missing_ok=True)

    # Offline fallback page
    goto(desktop_page, base_url, "/offline/", "desktop:/offline/", errors, perf_map)
    assert desktop_page.locator("h1").count() == 1

    # Tools hub + ALL 20 free tools
    goto(desktop_page, base_url, "/tools/", "desktop:/tools/", errors, perf_map)
    assert desktop_page.locator(".tool-hub-card").count() == 20, f"Expected 20 tool cards on /tools/, got {desktop_page.locator('.tool-hub-card').count()}"
    verified_tools = run_tool_checks(desktop_page, base_url, errors, perf_map)
    assert len(verified_tools) == 20, f"Expected 20 verified tools, got {len(verified_tools)}"

    # Mobile Viewport (390x844)
    mobile_routes = [
        "/", "/explore/", "/vault/", "/library/", "/tools/",
        "/builder/", "/grader/", "/tools/utm-builder/",
        "/tools/readability/", "/tools/prompt-compressor/",
        "/tools/thread-splitter/", "/prompt/the-clear-thinking-coach/",
    ]
    for r in mobile_routes:
        goto(mobile_page, base_url, r, f"mobile:{r}", errors, perf_map)
    mobile_page.goto(f"{base_url}/", wait_until="load")
    mobile_page.wait_for_timeout(120)
    mobile_page.click("#menuBtn")
    assert mobile_page.locator("#mainNav.open").count() == 1, "Mobile menu toggle failed"
    return verified_tools, len(mobile_routes)


def attach_playwright_guards(page, errors: list, base_url: str):
    def on_console(msg):
        if msg.type == "error":
            loc = (msg.location or {}).get("url", "")
            txt = msg.text or ""
            if loc and not loc.startswith(base_url) and is_external_network_noise(loc + " " + txt):
                return
            if is_external_network_noise(txt):
                return
            errors.append(f"console.error [{page.url}]: {txt}")

    def on_pageerror(err):
        errors.append(f"pageerror [{page.url}]: {err}")

    def on_response(res):
        if res.url.startswith(base_url) and res.status >= 400:
            errors.append(f"HTTP {res.status} [{res.url}]")

    def on_req_failed(req):
        if req.url.startswith(base_url):
            errors.append(f"requestfailed [{req.url}]: {req.failure}")

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    page.on("response", on_response)
    page.on("requestfailed", on_req_failed)


def try_playwright_chromium(base_url: str, errors: list, perf_map: dict):
    with sync_playwright() as p:
        launch_opts = {"headless": True}
        if os.path.exists(CHROME_PATH):
            launch_opts["executable_path"] = CHROME_PATH
        browser = p.chromium.launch(**launch_opts)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, permissions=["clipboard-read", "clipboard-write"])
        dpage = ctx.new_page()
        attach_playwright_guards(dpage, errors, base_url)
        mctx = browser.new_context(viewport={"width": 390, "height": 844})
        mpage = mctx.new_page()
        attach_playwright_guards(mpage, errors, base_url)
        try:
            verified_tools, mobile_count = run_desktop_and_mobile(dpage, mpage, base_url, errors, perf_map)
        finally:
            ctx.close()
            mctx.close()
            browser.close()
        return (CHROME_PATH if os.path.exists(CHROME_PATH) else "playwright-chromium"), verified_tools, mobile_count


def run_firefox_bidi(base_url: str, errors: list, perf_map: dict):
    if not os.path.exists(FIREFOX_PATH):
        raise RuntimeError(f"Firefox binary not found at {FIREFOX_PATH}")
    dsess = BiDiSession(1440, 900)
    msess = BiDiSession(390, 844)
    try:
        dpage = BiDiPage(dsess, errors, base_url)
        mpage = BiDiPage(msess, errors, base_url)
        verified_tools, mobile_count = run_desktop_and_mobile(dpage, mpage, base_url, errors, perf_map)
    finally:
        dsess.close()
        msess.close()
    return f"firefox-bidi ({FIREFOX_PATH})", verified_tools, mobile_count


def main():
    if not DIST.exists():
        print("❌ dist/ directory does not exist. Run `node build.js` first.", file=sys.stderr)
        sys.exit(1)

    httpd, base_url = start_server()
    errors = []
    perf_map = {}

    try:
        force_ff = os.environ.get("E2E_BROWSER", "").lower() == "firefox"
        runner_used = None
        if not force_ff:
            try:
                runner_used, verified_tools, mobile_count = try_playwright_chromium(base_url, errors, perf_map)
            except Exception as chrome_err:
                errors.clear()
                perf_map.clear()
                print(f"ℹ️  Chromium/Chrome CDP unavailable ({str(chrome_err).splitlines()[0]}); falling back to Firefox WebDriver BiDi…", file=sys.stderr)
                runner_used, verified_tools, mobile_count = run_firefox_bidi(base_url, errors, perf_map)
        else:
            runner_used, verified_tools, mobile_count = run_firefox_bidi(base_url, errors, perf_map)
    finally:
        httpd.shutdown()

    summary = {
        "baseUrl": base_url,
        "browserUsed": runner_used,
        "verifiedToolsCount": len(verified_tools),
        "mobileRoutesChecked": mobile_count,
        "errorsCount": len(errors),
        "errors": errors,
        "perfSample": {
            "desktopHome": perf_map.get("desktop:/"),
            "desktopVault": perf_map.get("desktop:/vault/"),
            "mobileHome": perf_map.get("mobile:/"),
        },
    }
    print(json.dumps(summary, indent=2))
    if errors:
        print(f"\n❌ E2E FAILED with {len(errors)} error(s).", file=sys.stderr)
        sys.exit(1)
    print("\n✅ Headless Browser E2E suite PASSED (Desktop + Mobile + all 20 free tools)!")


if __name__ == "__main__":
    main()
