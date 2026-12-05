"""Reusable Selenium actions for the CreamByte kiosk pages."""

from __future__ import annotations

import json
import random
import time
import urllib.error
import urllib.request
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

    steps = (
        ("flavor", flavor, "size"),
        ("size", size, "toppings"),
        ("toppings", topping, "sauce"),
        ("sauce", sauce, "extra"),
        ("extra", extra, "cart"),
    )
    for _page, option, next_page in steps:
        choose_option(driver, option)
        click(driver, "#continue-step")
        wait_url(driver, f"/{next_page}.html")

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
