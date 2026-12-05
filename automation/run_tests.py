"""Run the CreamByte Selenium suite from anywhere.

Ensures the HTML report and Excel report always land in ``automation/report/``
no matter which directory the command is launched from.

Usage:
    python automation/run_tests.py
    python automation/run_tests.py -k login -v
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

AUTOMATION_DIR = Path(__file__).resolve().parent
ROOT_DIR = AUTOMATION_DIR.parent
HTML_REPORT = AUTOMATION_DIR / "report" / "test-execution-report.html"

command = [
    sys.executable,
    "-m",
    "pytest",
    str(AUTOMATION_DIR),
    f"--html={HTML_REPORT}",
    "--self-contained-html",
    *sys.argv[1:],
]
raise SystemExit(subprocess.call(command, cwd=str(ROOT_DIR)))
