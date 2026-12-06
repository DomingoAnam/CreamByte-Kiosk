"""Write Selenium test results into the CreamByte Excel report layout.

The formatting comes from ``automation/report/templates/test-execution-report-template.xlsx``
(a copy of the sample workbook that shipped with the project). Each pytest test
is written as one row on the "Test Execution Result" sheet, and the first test
is summarised on the "TC-Template" sheet.
"""

from __future__ import annotations

import re
from copy import copy
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, Optional

from openpyxl import load_workbook
from openpyxl.styles import Alignment, Font, PatternFill

PASS_FILL = PatternFill("solid", fgColor="C6EFCE")
FAIL_FILL = PatternFill("solid", fgColor="FFC7CE")
SKIP_FILL = PatternFill("solid", fgColor="FFEB9C")
PASS_FONT = Font(color="006100")
FAIL_FONT = Font(color="9C0006")
SKIP_FONT = Font(color="9C6500")


@dataclass
class ReportRecord:
    """One row of the test execution report."""

    scenario_id: str
    scenario_description: str
    case_id: str
    case_description: str
    actual_result: str
    status: str
    executed_by: str
    location: str
    executed_date: str
    comments: str = ""


def _order_key(record: "ReportRecord"):
    """Sort records by scenario ID, comparing numeric parts as numbers."""
    parts = re.split(r"(\d+)", record.scenario_id or "")
    return tuple(int(part) if part.isdigit() else part for part in parts)


def _status_label(status: str) -> str:
    return {
        "pass": "Pass",
        "passed": "Pass",
        "fail": "Fail",
        "failed": "Fail",
        "skip": "Skipped",
        "skipped": "Skipped",
    }.get((status or "").strip().lower(), status or "")


def _status_style(status: str):
    label = _status_label(status).lower()
    if label == "pass":
        return PASS_FILL, PASS_FONT
    if label == "fail":
        return FAIL_FILL, FAIL_FONT
    if label == "skipped":
        return SKIP_FILL, SKIP_FONT
    return None, None


def write_report(
    records: Iterable[ReportRecord],
    output_path: Path,
    template_path: Path,
    *,
    project: str = "CreamByte Kiosk",
    module: str = "",
    created_by: str = "Automation (Selenium)",
) -> Path:
    """Fill the sample workbook with ``records`` and save it to ``output_path``."""

    records = sorted(records, key=_order_key)
    template_path = Path(template_path)
    output_path = Path(output_path)
    if not template_path.exists():
        raise FileNotFoundError(
            f"Report template not found: {template_path}. "
            "Restore automation/report/templates/test-execution-report-template.xlsx."
        )

    workbook = load_workbook(template_path)
    sheet = (
        workbook["Test Execution Result"]
        if "Test Execution Result" in workbook.sheetnames
        else workbook.worksheets[0]
    )

    # Cover block (matches the sample layout).
    sheet["A1"] = "Project Name:"
    sheet["B1"] = project
    sheet["A2"] = "Module Name:"
    sheet["B2"] = module
    sheet["A3"] = "Created By:"
    sheet["B3"] = created_by

    # The sample templates B2 with a hyperlink to the old project; drop it.
    module_cell = sheet["B2"]
    module_cell.hyperlink = None
    module_cell.font = Font(color="000000")

    # Clear the sample rows while keeping their formatting.
    last_row = max(sheet.max_row, 6)
    for row in sheet.iter_rows(min_row=6, max_row=last_row, min_col=1, max_col=10):
        for cell in row:
            cell.value = None

    base_styles = {
        column: copy(sheet.cell(row=6, column=column)._style)
        for column in range(1, 11)
    }

    for index, record in enumerate(records):
        row = 6 + index
        values = [
            record.scenario_id,
            record.scenario_description,
            record.case_id,
            record.case_description,
            record.actual_result,
            _status_label(record.status),
            record.executed_by,
            record.location,
            record.executed_date,
            record.comments,
        ]
        for column, value in enumerate(values, start=1):
            cell = sheet.cell(row=row, column=column, value=value)
            cell._style = copy(base_styles[column])
            cell.alignment = Alignment(wrap_text=True, vertical="top")

        fill, font = _status_style(record.status)
        status_cell = sheet.cell(row=row, column=6)
        if fill is not None:
            status_cell.fill = copy(fill)
        if font is not None:
            status_cell.font = copy(font)

        sheet.row_dimensions[row].height = 48

    data_end = 5 + max(len(records), 1)
    sheet.auto_filter.ref = f"A5:J{data_end}"

    # The template carries a defined name for the old filter range; let Excel
    # rebuild it from the auto_filter above.
    try:
        del workbook.defined_names["_xlnm._FilterDatabase"]
    except Exception:
        pass

    # Keep a short summary on the second sheet as well.
    if "TC-Template" in workbook.sheetnames:
        summary = workbook["TC-Template"]
        summary["B1"] = project
        summary["B2"] = module
        if records:
            first = records[0]
            summary["B3"] = first.case_id
            summary["B4"] = first.case_description
            summary["B5"] = _status_label(first.status)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    workbook.save(output_path)
    return output_path
