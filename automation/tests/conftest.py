"""Pytest fixtures and Excel report plugin for the CreamByte kiosk suite.

The suite always starts its own backend locally on a free port with a throwaway
SQLite database. Tests never touch ``backend/data/creambyte.sqlite``, never call
a remote environment, and you do not need a second terminal running ``npm
start``.

Set ``CREAMBYTE_HEADED=1`` to watch Chrome while the tests run.
"""

from __future__ import annotations

import os
import re
import shutil
import socket
import subprocess
import sys
import time
import traceback
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

AUTOMATION_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = AUTOMATION_DIR.parent
sys.path.insert(0, str(AUTOMATION_DIR))

from utils.report import ReportRecord, write_report  # noqa: E402

REPORT_DIR = AUTOMATION_DIR / "report"
SCREENSHOT_DIR = REPORT_DIR / "screenshots"
TEMPLATE_PATH = REPORT_DIR / "templates" / "test-execution-report-template.xlsx"
REPORT_PATH = REPORT_DIR / "test-execution-report.xlsx"

HEADED_ENV = "CREAMBYTE_HEADED"

_state: dict[str, dict] = {}
_records: list[ReportRecord] = []
_base_url = ""
_managed_server: subprocess.Popen | None = None


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def _wait_for_server(url: str, process: subprocess.Popen, log_path: Path) -> None:
    deadline = time.time() + 45
    while time.time() < deadline:
        if process.poll() is not None:
            log = log_path.read_text(encoding="utf-8", errors="replace")[-3000:]
            raise RuntimeError(
                f"CreamByte server exited with code {process.returncode}.\n{log}"
            )
        try:
            with urllib.request.urlopen(f"{url}/api/health", timeout=2) as response:
                if response.status == 200:
                    return
        except (urllib.error.URLError, OSError):
            time.sleep(0.4)
    raise RuntimeError(
        f"CreamByte server did not become healthy within 45s. "
        f"See {log_path} for details."
    )


@pytest.fixture(scope="session")
def db_path():
    """Throwaway SQLite database used by the managed local server."""
    tmp_dir = AUTOMATION_DIR / ".tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    path = tmp_dir / f"creambyte-test-{os.getpid()}-{int(time.time())}.sqlite"
    yield path
    # The Node process can release its file handle a moment after exiting.
    for suffix in ("", "-wal", "-shm"):
        target = Path(f"{path}{suffix}")
        for _attempt in range(40):
            try:
                target.unlink(missing_ok=True)
                break
            except PermissionError:
                time.sleep(0.25)


@pytest.fixture(scope="session")
def base_url(db_path):
    """URL of the local application server managed by the test suite."""
    global _base_url, _managed_server

    port = _free_port()
    log_path = AUTOMATION_DIR / ".tmp" / "server.log"
    log_handle = open(log_path, "w", encoding="utf-8")

    env = os.environ.copy()
    env.update(
        {
            "PORT": str(port),
            "DB_PATH": str(db_path),
            "JWT_SECRET": "creambyte-automation-test-secret",
            "AUTH_SECRET": "creambyte-automation-test-secret",
        }
    )
    _managed_server = subprocess.Popen(
        [shutil.which("node") or "node", "backend/server.js"],
        cwd=str(ROOT_DIR),
        env=env,
        stdout=log_handle,
        stderr=subprocess.STDOUT,
    )
    _base_url = f"http://127.0.0.1:{port}"

    try:
        _wait_for_server(_base_url, _managed_server, log_path)
        yield _base_url
    finally:
        log_handle.close()
        if _managed_server.poll() is None:
            _managed_server.terminate()
            try:
                _managed_server.wait(timeout=10)
            except subprocess.TimeoutExpired:
                _managed_server.kill()


@pytest.fixture(scope="session")
def chrome():
    options = Options()
    if os.environ.get(HEADED_ENV, "").strip().lower() not in {"1", "true", "yes"}:
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,1000")
    options.add_argument("--disable-gpu")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--lang=en-US")
    options.add_argument("--disable-notifications")
    options.add_argument(
        "--disable-features=PasswordLeakDetection,AutofillServerCommunication"
    )
    options.page_load_strategy = "eager"
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    options.add_experimental_option(
        "prefs",
        {
            "credentials_enable_service": False,
            "profile.password_manager_enabled": False,
        },
    )

    driver = webdriver.Chrome(options=options)
    driver.set_window_size(1440, 1000)
    driver.implicitly_wait(0)
    yield driver
    driver.quit()


@pytest.fixture
def driver(chrome, base_url):
    """Fresh browser state (cookies + storage) at the kiosk home page."""
    chrome.get(f"{base_url}/frontend/src/index.html")
    try:
        chrome.delete_all_cookies()
        chrome.execute_script(
            "window.localStorage.clear(); window.sessionStorage.clear();"
        )
    except Exception:
        pass
    chrome.get(f"{base_url}/frontend/src/index.html")
    return chrome


def pytest_configure(config):
    config.addinivalue_line(
        "markers",
        "scenario(scenario_id, scenario_description, case_id, case_description, expected): "
        "Attach a test to a report row.",
    )
    SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)


def _capture_screenshot(driver, item) -> Path | None:
    safe_name = re.sub(r"[^A-Za-z0-9_.-]+", "_", item.nodeid)[:120]
    path = SCREENSHOT_DIR / f"{safe_name}_{datetime.now():%Y%m%d_%H%M%S}.png"
    try:
        driver.save_screenshot(str(path))
        return path
    except Exception:
        return None


def _failure_summary(longrepr: str) -> str:
    lines = [line.strip() for line in longrepr.splitlines() if line.strip()]
    for line in lines:
        if line.startswith("E ") and len(line) > 2:
            return line[2:].strip()[:300]
    for line in lines:
        if "AssertionError" in line or "Error:" in line:
            return line[:300]
    return (lines[0] if lines else "Test failed.")[:300]


def _finalize(item, state: dict) -> None:
    if state.get("recorded"):
        return
    state["recorded"] = True

    marker = item.get_closest_marker("scenario")
    if marker and len(marker.args) >= 5:
        scenario_id, scenario_description, case_id, case_description, expected = [
            str(value) for value in marker.args[:5]
        ]
    else:
        scenario_id = "TS-000"
        scenario_description = getattr(item.module, "__name__", "tests")
        case_id = item.name
        case_description = item.name
        expected = ""

    raw_status = state.get("status") or "passed"
    status = {
        "passed": "Pass",
        "failed": "Fail",
        "skipped": "Skipped",
    }.get(raw_status, raw_status)
    longrepr = (state.get("longrepr") or "").strip()

    comments: list[str] = []
    if raw_status == "passed":
        actual = f"Verified: {expected}" if expected else "Test completed successfully."
    elif raw_status == "skipped":
        actual = longrepr.splitlines()[0] if longrepr else "Test skipped."
    else:
        actual = _failure_summary(longrepr)
        comments.append(re.sub(r"\s+", " ", longrepr)[:900])

    screenshot = state.get("screenshot")
    if screenshot:
        try:
            relative = Path(screenshot).relative_to(ROOT_DIR)
        except ValueError:
            relative = Path(screenshot)
        comments.append(f"Screenshot: {relative}")

    finished_at = state.get("finished_at") or datetime.now()
    _records.append(
        ReportRecord(
            scenario_id=scenario_id,
            scenario_description=scenario_description,
            case_id=case_id,
            case_description=case_description,
            actual_result=actual,
            status=status,
            executed_by="Selenium (Chrome)",
            location=state.get("location", ""),
            executed_date=finished_at.strftime("%Y-%m-%d %H:%M:%S"),
            comments=" | ".join(comments),
        )
    )


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    report = outcome.get_result()
    state = _state.setdefault(
        item.nodeid,
        {
            "status": None,
            "longrepr": "",
            "location": "",
            "screenshot": None,
            "started_at": datetime.now(),
        },
    )

    if report.when == "call":
        if report.failed:
            state["status"] = "failed"
            state["longrepr"] = str(report.longrepr or "")
        elif report.skipped:
            state["status"] = "skipped"
            state["longrepr"] = str(report.longrepr or "")
        else:
            state["status"] = "passed"
        state["finished_at"] = datetime.now()

        current_driver = item.funcargs.get("driver")
        if current_driver is not None:
            try:
                state["location"] = current_driver.current_url
            except Exception:
                pass
            if report.failed:
                screenshot = _capture_screenshot(current_driver, item)
                if screenshot:
                    state["screenshot"] = screenshot
    elif report.when == "setup" and report.failed:
        state["status"] = "failed"
        state["longrepr"] = str(report.longrepr or "")
        state["finished_at"] = datetime.now()
        _finalize(item, state)
    elif report.when == "teardown":
        if report.failed and state.get("status") in (None, "passed"):
            state["status"] = "failed"
            state["longrepr"] = str(report.longrepr or "")
        if state.get("status") is None:
            state["status"] = "passed"
        state["finished_at"] = datetime.now()
        _finalize(item, state)


def pytest_sessionfinish(session, exitstatus):
    if not _records:
        return

    report_options = {
        "template_path": TEMPLATE_PATH,
        "project": "CreamByte Kiosk",
        "module": _base_url or "local test server",
        "created_by": "Automation (Selenium)",
    }
    try:
        path = write_report(_records, output_path=REPORT_PATH, **report_options)
        print(f"\n[report] Excel report written to {path}")
    except PermissionError:
        fallback = (
            REPORT_DIR
            / f"test-execution-report-{datetime.now():%Y%m%d-%H%M%S}.xlsx"
        )
        try:
            path = write_report(
                _records, output_path=fallback, **report_options
            )
        except Exception:
            print("\n[report] Could not write the Excel report:")
            traceback.print_exc()
            return
        print(
            f"\n[report] {REPORT_PATH.name} is open in another program (Excel?)."
        )
        print(f"[report] Saved this run to {path} instead.")
        print("[report] Close the workbook and re-run to update the main report.")
    except Exception:
        print("\n[report] Could not write the Excel report:")
        traceback.print_exc()
