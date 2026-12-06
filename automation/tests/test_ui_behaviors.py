"""Selenium scenarios for kiosk screens and browser-state behaviour."""

from __future__ import annotations

import pytest
from selenium.webdriver.common.by import By

from utils.helpers import (
    build_item,
    click,
    create_member,
    keypad_login,
    order_state,
    switch_language,
    text_of,
    wait,
    wait_url,
    wait_visible,
)

ATTRACT_TITLES = {
    "Choco-Straw Twirl",
    "Watermelon",
    "Winter Cane",
    "Banana Caramel",
}


@pytest.mark.scenario(
    "TS-021",
    "Attract screen",
    "TC-021",
    "Verify the attract screen shows a featured flavour and starts the kiosk",
    "Tapping 'Tap to start' opens the kiosk home page.",
)
def test_attract_screen_starts_kiosk(driver, base_url):
    driver.get(f"{base_url}/frontend/src/attract.html")

    assert "CreamByte Kiosk" in driver.title
    assert text_of(driver, "#attract-title") in ATTRACT_TITLES
    assert text_of(driver, "#attract-start") == "Tap to start"

    click(driver, "#attract-start")
    wait_url(driver, "/index.html")
    assert wait_visible(driver, "#guest-start").is_displayed()


@pytest.mark.scenario(
    "TS-022",
    "Language toggle",
    "TC-022",
    "Verify the kiosk language can be switched to Filipino and persists",
    "Home page text changes to Filipino, localStorage stores 'fil', and the choice survives a reload.",
)
def test_language_toggle_persists_after_reload(driver):
    assert "Order as guest" in text_of(driver, "#guest-start")

    switch_language(driver, "Filipino")
    wait(driver).until(
        lambda current: "Umorder bilang guest"
        in current.find_element(By.ID, "guest-start").text
    )

    stored = driver.execute_script(
        "return window.localStorage.getItem('creambyte.language.v1');"
    )
    assert stored == "fil", stored

    driver.refresh()
    wait_visible(driver, "#guest-start")
    wait(driver).until(
        lambda current: "Umorder bilang guest"
        in current.find_element(By.ID, "guest-start").text
    )


@pytest.mark.scenario(
    "TS-028",
    "Confirmation actions",
    "TC-028",
    "Verify Order Again and Done reset the kiosk differently",
    "Order Again keeps the signed-in member on preference; Done clears the member from the new order.",
)
def test_confirmation_order_again_and_done(driver, base_url):
    member_id, pin, _name = create_member(base_url)

    driver.get(f"{base_url}/frontend/src/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    build_item(driver, base_url, start=False, checkout=True)
    click(driver, '[data-pay="counter"]')
    wait_url(driver, "/confirmed.html")

    click(driver, "#back-home")
    wait_url(driver, "/preference.html")
    greeting = text_of(driver, "#preference-points")
    assert member_id in greeting, greeting

    state = order_state(driver)
    assert state["items"] == [], state
    assert state["activeMember"]["id"] == member_id, state

    build_item(driver, base_url, start=False, checkout=True)
    click(driver, '[data-pay="counter"]')
    wait_url(driver, "/confirmed.html")

    click(driver, "#done")
    wait_url(driver, "/index.html")
    state = order_state(driver)
    assert state["items"] == [], state
    assert state["activeMember"] is None, state


@pytest.mark.scenario(
    "TS-029",
    "Reload persistence",
    "TC-029",
    "Verify the cart and member session survive a page reload",
    "Reloading the cart keeps the item; reloading preference keeps the member greeting.",
)
def test_cart_and_member_survive_reload(driver, base_url):
    build_item(driver, base_url)
    wait_url(driver, "/cart.html")

    driver.refresh()
    wait_url(driver, "/cart.html")
    assert len(driver.find_elements(By.CSS_SELECTOR, ".cart-item")) == 1
    assert "120.00" in text_of(driver, "#cart-totals")

    member_id, pin, name = create_member(base_url)
    driver.get(f"{base_url}/frontend/src/index.html")
    click(driver, "#member-login")
    wait_url(driver, "/login.html")
    keypad_login(driver, member_id, pin)
    wait_url(driver, "/preference.html")

    assert name in text_of(driver, "#preference-points")

    driver.refresh()
    wait_url(driver, "/preference.html")
    greeting = text_of(driver, "#preference-points")
    assert name in greeting, greeting
    assert member_id in greeting, greeting
