"""Selenium scenarios for member registration, login, and reward points."""

from __future__ import annotations

import json
import random

import pytest
from selenium.webdriver.common.by import By

from utils.helpers import (
    api_login,
    build_item,
    click,
    create_member,
    keypad_login,
    modal_text,
    order_state,
    payment_totals,
    set_member_points,
    text_of,
    unique_member_id,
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


@pytest.mark.scenario(
    "TS-016",
    "Registration validation",
    "TC-016",
    "Verify registration rejects missing required details",
    "An error modal is shown and the user remains on register.html.",
)
def test_registration_rejects_invalid_details(driver, base_url):
    member_id = f"MBR-{random.randint(10000, 99999)}"

    driver.get(f"{base_url}/frontend/src/register.html")
    wait_visible(driver, "#member-id")
    driver.execute_script(
        "const field = document.getElementById('member-id');"
        "field.value = arguments[0];"
        "field.dispatchEvent(new Event('input', {bubbles: true}));",
        member_id,
    )
    driver.find_element(By.ID, "member-pin").send_keys("1234")

    # Submit through the app handler so the missing name is validated.
    driver.execute_script(
        "document.getElementById('member-form').dispatchEvent("
        "new Event('submit', {bubbles: true, cancelable: true}));"
    )
    message = modal_text(driver)
    assert "valid Member ID" in message, message
    assert "/register.html" in driver.current_url


@pytest.mark.scenario(
    "TS-017",
    "Duplicate registration",
    "TC-017",
    "Verify registering an existing Member ID with a different PIN is rejected",
    "An error modal explains the Member ID already exists and the user stays on register.html.",
)
def test_duplicate_member_id_is_rejected(driver, base_url):
    member_id, _pin, _name = create_member(base_url)

    driver.get(f"{base_url}/frontend/src/register.html")
    wait_visible(driver, "#member-id")
    driver.execute_script(
        "const field = document.getElementById('member-id');"
        "field.value = arguments[0];"
        "field.dispatchEvent(new Event('input', {bubbles: true}));",
        member_id,
    )
    driver.find_element(By.ID, "member-name").send_keys("Duplicate Tester")
    driver.find_element(By.ID, "member-pin").send_keys("9999")
    driver.find_element(
        By.CSS_SELECTOR, "#member-form button[type='submit']"
    ).click()

    message = modal_text(driver)
    assert "already exists" in message, message
    assert "/register.html" in driver.current_url


@pytest.mark.scenario(
    "TS-018",
    "Unknown member login",
    "TC-018",
    "Verify login with an unregistered Member ID is rejected",
    "An error modal reports that no member was found.",
)
def test_unknown_member_login_is_rejected(driver, base_url):
    unknown_id = unique_member_id(base_url)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, unknown_id, "1234")

    message = modal_text(driver)
    assert "No member found" in message, message
    assert "/login.html" in driver.current_url


@pytest.mark.scenario(
    "TS-019",
    "Login rate limiting",
    "TC-019",
    "Verify five failed PIN attempts lock the Member ID temporarily",
    "The next login attempt shows the cooldown modal instead of logging in.",
)
def test_login_rate_limit_after_failed_attempts(driver, base_url):
    member_id, pin, _name = create_member(base_url, pin="2468")

    for _attempt in range(4):
        status, payload = api_login(base_url, member_id, "0000")
        assert status == 401, payload
        assert payload.get("error") == "INCORRECT_PIN", payload

    status, payload = api_login(base_url, member_id, "0000")
    assert status == 429, payload
    assert payload.get("error") == "TOO_MANY_ATTEMPTS", payload

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    message = modal_text(driver)
    assert "Too many failed PIN attempts" in message, message
    assert "/login.html" in driver.current_url


@pytest.mark.scenario(
    "TS-020",
    "Points redemption",
    "TC-020",
    "Verify a member can apply points to reduce an order total",
    "Points reduce the subtotal, the confirmation shows -100 points used, +5 earned, and a 5-point balance.",
)
def test_member_can_redeem_points(driver, base_url, db_path):
    member_id, pin, _name = create_member(base_url, pin="1357")
    set_member_points(db_path, member_id, 100)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    build_item(driver, base_url, start=False)
    wait_url(driver, "/cart.html")

    assert wait_visible(driver, "#apply-points").is_displayed()
    click(driver, "#apply-points")
    wait(driver).until(
        lambda current: "100.00"
        in current.find_element(By.CSS_SELECTOR, "#cart-totals").text
    )

    click(driver, "#checkout")
    wait_url(driver, "/payment.html")
    click(driver, '[data-pay="counter"]')
    wait_url(driver, "/confirmed.html")

    used = text_of(driver, "#points-used")
    earned = text_of(driver, "#points-earned")
    balance = text_of(driver, "#points-balance")
    assert "100" in used, used
    assert "5" in earned, earned
    assert "5" in balance, balance


@pytest.mark.scenario(
    "TS-025",
    "Register during an order",
    "TC-025",
    "Verify a guest can create a points card mid-order and keep the cart",
    "After registering, the kiosk opens payment with the same subtotal and the new member is signed in.",
)
def test_guest_can_register_mid_order(driver, base_url):
    build_item(driver, base_url)
    wait_url(driver, "/cart.html")
    assert wait_visible(driver, "#guest-create-points").is_displayed()

    click(driver, "#guest-create-points")
    wait_url(driver, "/register.html")

    member_id = unique_member_id(base_url)
    name = "Mid Order Tester"
    pin = "2468"
    member_id_field = wait_visible(driver, "#member-id")
    member_id_field.clear()
    member_id_field.send_keys(member_id)
    driver.find_element(By.ID, "member-name").send_keys(name)
    driver.find_element(By.ID, "member-pin").send_keys(pin)
    driver.find_element(
        By.CSS_SELECTOR, "#member-form button[type='submit']"
    ).click()

    wait_url(driver, "/payment.html")
    totals = payment_totals(driver)
    assert "120.00" in totals.get("Subtotal", ""), totals

    stored = _stored_member(driver)
    assert stored["id"] == member_id, stored
    assert stored["name"] == name, stored

    click(driver, '[data-pay="counter"]')
    wait_url(driver, "/confirmed.html")
    assert wait_visible(driver, "#points-card").is_displayed()
    assert member_id in text_of(driver, "#points-card-member")
    assert "5" in text_of(driver, "#points-earned")
    assert "15" in text_of(driver, "#points-balance")


@pytest.mark.scenario(
    "TS-026",
    "Points minimum",
    "TC-026",
    "Verify points below 50 cannot be applied at checkout",
    "The minimum-points note is shown while the Apply points button is hidden and disabled.",
)
def test_points_below_minimum_are_not_applicable(driver, base_url, db_path):
    member_id, pin, _name = create_member(base_url, pin="8642")
    set_member_points(db_path, member_id, 10)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    build_item(driver, base_url, start=False)
    wait_url(driver, "/cart.html")

    wait(driver).until(
        lambda current: "50 points or more"
        in current.find_element(By.CSS_SELECTOR, "#points-note").text
    )
    note = text_of(driver, "#points-note")
    assert "You need 50 points or more" in note, note

    apply_button = driver.find_element(By.ID, "apply-points")
    assert not apply_button.is_displayed()
    assert apply_button.get_attribute("disabled") is not None


@pytest.mark.scenario(
    "TS-027",
    "Full points payment",
    "TC-027",
    "Verify an order can be paid entirely with points",
    "Checkout skips the payment page, the order is recorded as points, and the balance is 385.",
)
def test_member_can_pay_entirely_with_points(driver, base_url, db_path):
    member_id, pin, _name = create_member(base_url, pin="9753")
    set_member_points(db_path, member_id, 500)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    build_item(driver, base_url, start=False)
    wait_url(driver, "/cart.html")

    click(driver, "#apply-points")
    wait(driver).until(
        lambda current: "120.00"
        in current.find_element(By.CSS_SELECTOR, "#cart-totals").text
    )
    totals = {
        row.find_element(By.CSS_SELECTOR, "span").text.strip(): row.find_element(
            By.CSS_SELECTOR, "strong"
        ).text.strip()
        for row in driver.find_elements(
            By.CSS_SELECTOR, "#cart-totals .total-row"
        )
    }
    assert "120.00" in totals.get("Points", ""), totals
    assert "0.00" in totals.get("Total", ""), totals

    click(driver, "#checkout")
    wait_url(driver, "/confirmed.html")

    assert "0.00" in text_of(driver, "#order-ticket-meta")
    assert "120" in text_of(driver, "#points-used")
    assert "5" in text_of(driver, "#points-earned")
    assert "385" in text_of(driver, "#points-balance")

    state = order_state(driver)
    assert state["lastOrder"]["paymentMethod"] == "points", state["lastOrder"]
    assert float(state["lastOrder"]["total"]) == 0.0
