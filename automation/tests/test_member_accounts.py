"""Selenium scenarios for member registration, login, and reward points."""

from __future__ import annotations

import json
import random

import pytest
from selenium.webdriver.common.by import By

from utils.helpers import (
    build_item,
    click,
    create_member,
    keypad_login,
    modal_text,
    text_of,
    wait,
    wait_url,
    wait_visible,
)


def _stored_member(driver) -> dict:
    raw = driver.execute_script(
        "return window.localStorage.getItem('creambyte.member.v1');"
    )
    assert raw, "No member was saved to localStorage."
    return json.loads(raw)


@pytest.mark.scenario(
    "TS-007",
    "Member registration",
    "TC-007",
    "Verify a new member can register with Member ID, name, and PIN",
    "Member is saved locally and the kiosk shows the preference page with a greeting.",
)
def test_member_can_register(driver, base_url):
    member_id = f"MBR-{random.randint(10000, 99999)}"
    name = "Auto Tester"
    pin = "4321"

    driver.get(f"{base_url}/frontend/src/register.html")
    wait_visible(driver, "#member-id")

    # Set the ID explicitly so the asynchronous "next id" call cannot replace it.
    driver.execute_script(
        "const field = document.getElementById('member-id');"
        "field.value = arguments[0];"
        "field.dispatchEvent(new Event('input', {bubbles: true}));",
        member_id,
    )
    wait(driver).until(
        lambda current: current.find_element(
            By.ID, "member-id"
        ).get_attribute("value")
        == member_id
    )
    driver.find_element(By.ID, "member-name").send_keys(name)
    driver.find_element(By.ID, "member-pin").send_keys(pin)
    driver.find_element(
        By.CSS_SELECTOR, "#member-form button[type='submit']"
    ).click()

    wait_url(driver, "/preference.html")
    stored = _stored_member(driver)
    assert stored["id"] == member_id
    assert stored["name"] == name

    greeting = text_of(driver, "#preference-points")
    assert name in greeting
    assert "10" in greeting  # new members receive a 10-point welcome bonus


@pytest.mark.scenario(
    "TS-008",
    "Member login",
    "TC-008",
    "Verify a registered member can log in using the keypad",
    "Member session is stored and the kiosk shows the preference page with a greeting.",
)
def test_member_can_log_in(driver, base_url):
    member_id, pin, name = create_member(base_url)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    stored = _stored_member(driver)
    assert stored["id"] == member_id
    assert name in text_of(driver, "#preference-points")


@pytest.mark.scenario(
    "TS-009",
    "Member login rejection",
    "TC-009",
    "Verify login with an incorrect PIN is rejected",
    "An error modal shows 'Incorrect PIN' and the user stays on the login page.",
)
def test_member_login_rejects_incorrect_pin(driver, base_url):
    member_id, pin, _name = create_member(base_url)
    wrong_pin = "9999" if pin != "9999" else "8888"

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, wrong_pin)

    message = modal_text(driver)
    assert "Incorrect PIN" in message, message
    assert "/login.html" in driver.current_url


@pytest.mark.scenario(
    "TS-010",
    "Member rewards",
    "TC-010",
    "Verify a logged-in member earns points after completing an order",
    "Confirmation shows +5 points earned and an updated balance of 15 points.",
)
def test_member_earns_points_after_order(driver, base_url):
    member_id, pin, name = create_member(base_url)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    # Already on preference.html after login, so do not restart as a guest.
    build_item(driver, base_url, start=False, checkout=True)
    click(driver, '[data-pay="counter"]')
    wait_url(driver, "/confirmed.html")

    assert wait_visible(driver, "#points-card").is_displayed()
    member_line = text_of(driver, "#points-card-member")
    assert member_id in member_line
    assert name in member_line

    earned = text_of(driver, "#points-earned")
    balance = text_of(driver, "#points-balance")
    assert "5" in earned, earned
    assert "15" in balance, balance
