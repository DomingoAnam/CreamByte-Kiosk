"""Reusable Selenium actions for the CreamByte kiosk pages."""

from __future__ import annotations

import json
import random
import sqlite3
import time
import urllib.error
import urllib.request
from datetime import datetime
from typing import Optional

from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

DEFAULT_TIMEOUT = 20


def wait(driver, timeout: int = DEFAULT_TIMEOUT) -> WebDriverWait:
    return WebDriverWait(driver, timeout)


def wait_url(driver, fragment: str, timeout: int = DEFAULT_TIMEOUT) -> str:
    """Wait until the current URL contains ``fragment``."""
    wait(driver, timeout).until(lambda current: fragment in current.current_url)
    return driver.current_url


def wait_visible(driver, css: str, timeout: int = DEFAULT_TIMEOUT):
    return wait(driver, timeout).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, css))
    )


def text_of(driver, css: str, timeout: int = DEFAULT_TIMEOUT) -> str:
    return wait_visible(driver, css, timeout).text.strip()


def click(driver, css: str, timeout: int = DEFAULT_TIMEOUT):
    element = wait(driver, timeout).until(
        EC.element_to_be_clickable((By.CSS_SELECTOR, css))
    )
    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center'});", element
    )
    try:
        element.click()
    except Exception:
        driver.execute_script("arguments[0].click();", element)
    return element


def choose_option(driver, name: str) -> None:
    """Click an option card (flavor/size/topping/sauce/extra) by its label."""
    wait(driver).until(
        lambda current: current.execute_script(
            "return document.querySelectorAll('.option-card').length;"
        )
        > 0
    )
    clicked = driver.execute_script(
        """
        const wanted = arguments[0];
        const card = Array.from(document.querySelectorAll('.option-card')).find((entry) => {
          const label = entry.querySelector('.option-name span');
          return label && label.textContent.trim() === wanted;
        });
        if (!card) return false;
        card.click();
        return true;
        """,
        name,
    )
    if not clicked:
        raise AssertionError(
            f"Option '{name}' was not found on {driver.current_url}"
        )
    wait(driver).until(
        lambda current: name
        in [
            element.text.strip()
            for element in current.find_elements(
                By.CSS_SELECTOR,
                ".option-card.selected .option-name > span:first-child",
            )
        ]
    )


def start_guest_order(driver, base_url: str, order_type: str = "Dine-in") -> None:
    driver.get(f"{base_url.rstrip('/')}/frontend/src/index.html")
    click(driver, "#guest-start")
    wait_url(driver, "/preference.html")
    click(driver, f'[data-order-type="{order_type}"]')
    wait_url(driver, "/flavor.html")


def complete_builder(
    driver,
    *,
    flavor: str = "Vanilla",
    size: str = "Classic Cone",
    topping: str = "No Topping",
    sauce: str = "No Sauce",
    extra: str = "No Extra",
) -> None:
    """Walk the five customization steps starting from flavor.html."""
    steps = (
        (flavor, "size"),
        (size, "toppings"),
        (topping, "sauce"),
        (sauce, "extra"),
        (extra, "cart"),
    )
    for option, next_page in steps:
        choose_option(driver, option)
        click(driver, "#continue-step")
        wait_url(driver, f"/{next_page}.html")


def build_item(
    driver,
    base_url: str,
    *,
    order_type: str = "Dine-in",
    flavor: str = "Vanilla",
    size: str = "Classic Cone",
    topping: str = "No Topping",
    sauce: str = "No Sauce",
    extra: str = "No Extra",
    start: bool = True,
    checkout: bool = False,
) -> None:
    """Walk the five customization steps and land on the cart (or payment).

    ``start=False`` is used when the kiosk is already on preference.html
    (for example right after a member logs in).
    """
    if start:
        start_guest_order(driver, base_url, order_type)
    else:
        click(driver, f'[data-order-type="{order_type}"]')
        wait_url(driver, "/flavor.html")

    complete_builder(
        driver,
        flavor=flavor,
        size=size,
        topping=topping,
        sauce=sauce,
        extra=extra,
    )

    if checkout:
        click(driver, "#checkout")
        wait_url(driver, "/payment.html")


def _totals(driver, container: str) -> dict[str, str]:
    wait_visible(driver, f"{container} .total-row")
    totals: dict[str, str] = {}
    for row in driver.find_elements(By.CSS_SELECTOR, f"{container} .total-row"):
        label = row.find_element(By.CSS_SELECTOR, "span").text.strip()
        amount = row.find_element(By.CSS_SELECTOR, "strong").text.strip()
        totals[label] = amount
    return totals


def cart_totals(driver) -> dict[str, str]:
    return _totals(driver, "#cart-totals")


def payment_totals(driver) -> dict[str, str]:
    return _totals(driver, "#payment-totals")


def create_member(
    base_url: str, name: Optional[str] = None, pin: str = "1234"
) -> tuple[str, str, str]:
    """Create a member through the API and return (member_id, pin, name)."""
    name = name or f"Auto Tester {random.randint(100, 999)}"
    last_error: Optional[Exception] = None
    for _attempt in range(8):
        member_id = f"MBR-{random.randint(10000, 99999)}"
        body = json.dumps(
            {"id": member_id, "name": name, "pin": pin}
        ).encode("utf-8")
        request = urllib.request.Request(
            f"{base_url.rstrip('/')}/api/auth/register",
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                payload = json.loads(response.read().decode("utf-8"))
            return payload["member"]["id"], pin, name
        except urllib.error.HTTPError as error:
            last_error = error
            if error.code == 409:
                continue
            detail = error.read().decode("utf-8", "replace")
            raise AssertionError(
                f"Member registration API failed ({error.code}): {detail}"
            ) from error
    raise AssertionError(f"Could not allocate a unique Member ID: {last_error}")


def unique_member_id(base_url: str) -> str:
    """Return a Member ID that does not exist in the local test database."""
    for _attempt in range(20):
        member_id = f"MBR-{random.randint(10000, 99999)}"
        request = urllib.request.Request(
            f"{base_url.rstrip('/')}/api/members/{member_id}"
        )
        try:
            with urllib.request.urlopen(request, timeout=10):
                continue
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return member_id
            raise
        except urllib.error.URLError as error:
            raise AssertionError(
                f"Could not reach the local API at {base_url}: {error}"
            ) from error
    raise AssertionError("Could not allocate an unused Member ID.")


def api_login(base_url: str, member_id: str, pin: str) -> tuple[int, dict]:
    """Call the login API directly and return (status_code, payload)."""
    body = json.dumps({"id": member_id, "pin": pin}).encode("utf-8")
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}/api/auth/login",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return response.status, json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", "replace")
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            payload = {"message": raw}
        return error.code, payload


def api_request(
    base_url: str,
    path: str,
    *,
    method: str = "GET",
    body: Optional[dict] = None,
    token: Optional[str] = None,
) -> tuple[int, dict]:
    """Call a local API endpoint and return (status_code, payload)."""
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}{path}",
        data=data,
        headers=headers,
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            raw = response.read().decode("utf-8")
            return response.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", "replace")
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            payload = {"message": raw}
        return error.code, payload


def set_member_points(db_path, member_id: str, points: int) -> None:
    """Test setup: grant points directly in the throwaway database."""
    updated_at = datetime.now().astimezone().isoformat()
    connection = sqlite3.connect(str(db_path), timeout=15)
    try:
        cursor = connection.execute(
            "UPDATE members SET points = ?, updated_at = ? WHERE id = ?",
            (int(points), updated_at, member_id),
        )
        connection.commit()
    finally:
        # sqlite3's context manager only commits; it does not close the file.
        connection.close()
    if cursor.rowcount != 1:
        raise AssertionError(f"Member {member_id} was not found in {db_path}.")


def _keypad_press(driver, key: str) -> None:
    button = driver.find_element(
        By.CSS_SELECTOR, f'#keypad-grid [data-key="{key}"]'
    )
    driver.execute_script("arguments[0].click();", button)
    time.sleep(0.05)


def keypad_login(driver, member_id: str, pin: str) -> None:
    """Enter the 5-digit member number and PIN on the on-screen keypad."""
    digits = member_id.split("-")[-1]
    for digit in digits:
        _keypad_press(driver, digit)
    for digit in pin:
        _keypad_press(driver, digit)
    click(driver, "#keypad-login")


def modal_text(driver, timeout: int = DEFAULT_TIMEOUT) -> str:
    element = wait(driver, timeout).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, ".cb-modal-overlay"))
    )
    return element.text.strip()


def switch_language(driver, label: str) -> None:
    """Open the language menu and choose an option by its visible label."""
    click(driver, ".language-pill")
    clicked = driver.execute_script(
        """
        const wanted = arguments[0];
        const option = Array.from(
          document.querySelectorAll('.cb-language-option')
        ).find((entry) => entry.textContent.trim() === wanted);
        if (!option) return false;
        option.click();
        return true;
        """,
        label,
    )
    if not clicked:
        raise AssertionError(f"Language option '{label}' was not found.")


def order_state(driver) -> dict:
    """Return the kiosk order stored in sessionStorage."""
    raw = driver.execute_script(
        "return window.sessionStorage.getItem('creambyte.order.v1');"
    )
    return json.loads(raw) if raw else {}


def member_state(driver) -> Optional[dict]:
    """Return the member stored in localStorage, or None."""
    raw = driver.execute_script(
        "return window.localStorage.getItem('creambyte.member.v1');"
    )
    return json.loads(raw) if raw else None
