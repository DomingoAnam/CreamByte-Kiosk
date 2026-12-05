# CreamByte Kiosk — Selenium Test Automation

End-to-end UI tests for the CreamByte kiosk, plus automated reports in the
`automation/report/` folder.

## What is covered

| Scenario | Test case | What it verifies |
|---|---|---|
| TS-001 Kiosk entry page | TC-001 | Home page loads with guest, login, and register options |
| TS-002 Guest ordering | TC-002 | Full order build and "Pay at the counter" flow |
| TS-003 Flavor validation | TC-003 | Continue is disabled until a flavor is selected |
| TS-004 Cart pricing | TC-004 | Subtotal, 12% VAT, total, and quantity updates |
| TS-005 Empty cart guard | TC-005 | Payment page redirects when the cart is empty |
| TS-006 Cashless payment | TC-006 | Guest completes an order with card payment |
| TS-007 Member registration | TC-007 | New member is created and greeted on preference |
| TS-008 Member login | TC-008 | Keypad login succeeds with valid credentials |
| TS-009 Login rejection | TC-009 | Wrong PIN shows the "Incorrect PIN" modal |
| TS-010 Member rewards | TC-010 | Member earns points and balance updates |

## Install

Only needed once:

```powershell
python -m pip install -r automation/requirements.txt
```

This installs `selenium`, `openpyxl`, `pytest`, and `pytest-html`. Chrome must
already be installed (it is on this machine). ChromeDriver is downloaded
automatically by Selenium Manager on the first run.

## Run

From the repository root:

```powershell
python automation/run_tests.py
```

Or plain pytest (reports to `automation/report/` when run from the repo root):

```powershell
python -m pytest automation
```

The suite starts its own backend on a free port with a throwaway SQLite
database. It is **local-only by design** — there is no option to point it at a
remote or deployed site. This also means:

- you do **not** need to run `npm start` in another terminal;
- your real `backend/data/creambyte.sqlite` is never modified;
- the temporary database and server log are removed afterwards.

Useful options:

```powershell
# Watch the browser
$env:CREAMBYTE_HEADED = "1"; python automation/run_tests.py

# Run one file / one test
python automation/run_tests.py automation/tests/test_kiosk_flow.py -v
python automation/run_tests.py -k "login"
```

An npm shortcut is available too:

```powershell
npm run test:e2e
```

## Reports

Every run writes:

| File | Contents |
|---|---|
| `automation/report/test-execution-report.xlsx` | Main report in the provided sample layout (`Test Execution Result` + `TC-Template` sheets) |
| `automation/report/test-execution-report.html` | Self-contained HTML report from pytest-html |
| `automation/report/screenshots/` | Full-page screenshots captured for failed tests |

The pristine layout is kept at
`automation/report/templates/test-execution-report-template.xlsx` and is the
source for every generated workbook. Edit the template if you want to change
headers, colours, or column widths, then re-run the tests.

## Structure

```
automation/
├── pytest.ini                 # pytest config, marker, HTML report path
├── run_tests.py               # runner that keeps reports inside automation/
├── requirements.txt
├── tests/
│   ├── conftest.py            # server + Chrome fixtures, Excel report plugin
│   ├── test_kiosk_flow.py     # ordering and payment scenarios
│   └── test_member_accounts.py# registration, login, points scenarios
├── utils/
│   ├── helpers.py             # page actions (click, choose option, keypad login)
│   └── report.py              # openpyxl writer for the sample workbook
└── report/
    ├── templates/             # pristine sample layout
    ├── screenshots/           # generated on failures
    ├── test-execution-report.xlsx
    └── test-execution-report.html
```

## Adding a test

Decorate the test with the `scenario` marker; the Excel report picks it up
automatically:

```python
@pytest.mark.scenario(
    "TS-011", "Order editing", "TC-011",
    "Verify an item can be removed from the cart",
    "Cart becomes empty and the kiosk returns to the builder.",
)
def test_remove_item(driver, base_url):
    ...
```

## Troubleshooting

- **First run is slow / needs internet** — Selenium Manager downloads the
  matching ChromeDriver once into `%USERPROFILE%\.cache\selenium`.
- **`No module named utils`** — run pytest from the repository root with
  `python -m pytest automation`, or from inside `automation/` with
  `python -m pytest`.
- **Server did not become healthy** — inspect `automation/.tmp/server.log`.
- **Need a clean slate for reports** — delete
  `automation/report/test-execution-report.xlsx`,
  `automation/report/test-execution-report.html`, and
  `automation/report/screenshots/`; the next run recreates them.
