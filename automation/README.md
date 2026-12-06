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
| TS-011 Takeaway ordering | TC-011 | Takeaway order completes and is labelled correctly |
| TS-012 Cart removal | TC-012 | Removing the last item clears the cart and returns to the builder |
| TS-013 Order editing | TC-013 | Editing updates the existing item instead of adding a new one |
| TS-014 Builder gating | TC-014 | Opening a locked build step redirects to flavor |
| TS-015 InstaPay QR | TC-015 | Guest completes payment through the QR page |
| TS-016 Registration validation | TC-016 | Missing name is rejected with an error modal |
| TS-017 Duplicate registration | TC-017 | Existing Member ID with a different PIN is rejected |
| TS-018 Unknown member | TC-018 | Login with an unregistered Member ID is rejected |
| TS-019 Login rate limiting | TC-019 | Five wrong PINs lock the Member ID temporarily |
| TS-020 Points redemption | TC-020 | Points reduce the total and the balance is updated |
| TS-021 Attract screen | TC-021 | Tap to start opens the kiosk home page |
| TS-022 Language toggle | TC-022 | Filipino translation persists after a reload |
| TS-023 Multiple items | TC-023 | Adding a second order keeps both items and totals |
| TS-024 Quantity removal | TC-024 | Quantity decreases and one item can be removed |
| TS-025 Register mid-order | TC-025 | Creating a points card keeps the cart and signs the member in |
| TS-026 Points minimum | TC-026 | Below 50 points the Apply button is hidden with a note |
| TS-027 Full points payment | TC-027 | An order can be paid entirely with points |
| TS-028 Confirmation actions | TC-028 | Order Again keeps the member; Done resets the order |
| TS-029 Reload persistence | TC-029 | Cart and member session survive a page reload |
| TS-030 API contract | TC-030 | Health, menu, auth, and order endpoints behave correctly |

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
- the temporary database is removed afterwards; `automation/.tmp/server.log` is
  kept (and overwritten each run) for troubleshooting.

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

> If `test-execution-report.xlsx` is open in Excel when you run the suite,
> Windows locks the file. The run still succeeds, but the new results are saved
> to a timestamped copy such as `test-execution-report-20261205-190000.xlsx`.
> Close the workbook and run again to update the main report.

## Structure

```
automation/
├── pytest.ini                 # pytest config, marker, HTML report path
├── run_tests.py               # runner that keeps reports inside automation/
├── requirements.txt
├── tests/
│   ├── conftest.py            # server + Chrome fixtures, Excel report plugin
│   ├── test_api.py            # backend contract checks (no browser)
│   ├── test_kiosk_flow.py     # ordering and payment scenarios
│   ├── test_member_accounts.py# registration, login, points scenarios
│   └── test_ui_behaviors.py   # attract, language, reload, confirmation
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
    "TS-031", "Order history", "TC-031",
    "Verify a completed order can be looked up by number",
    "The confirmation number resolves to the same order.",
)
def test_order_history_lookup(driver, base_url):
    ...
```

## Troubleshooting

- **First run is slow / needs internet** — Selenium Manager downloads the
  matching ChromeDriver once into `%USERPROFILE%\.cache\selenium`.
- **`No module named utils`** — run pytest from the repository root with
  `python -m pytest automation`, or from inside `automation/` with
  `python -m pytest`.
- **Server did not become healthy** — inspect `automation/.tmp/server.log`.
- **Excel report not updated** — close `test-execution-report.xlsx` in Excel and
  re-run. While it is open, results go to a timestamped copy instead.
- **Need a clean slate for reports** — delete
  `automation/report/test-execution-report.xlsx`,
  `automation/report/test-execution-report.html`, and
  `automation/report/screenshots/`; the next run recreates them.
