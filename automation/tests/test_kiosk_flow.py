"""Selenium end-to-end scenarios for the CreamByte kiosk ordering flow."""

from __future__ import annotations

import re

import pytest
from selenium.webdriver.common.by import By

from utils.helpers import (
    build_item,
    cart_totals,
    choose_option,
    click,
    payment_totals,
    text_of,
    wait,
    wait_url,
    wait_visible,
)


@pytest.mark.scenario(
    "TS-001",
    "Kiosk entry page",
    "TC-001",
    "Verify the kiosk home page loads with all entry options",
    "Home page shows the title, guest order, member login, and create account options.",
)
def test_home_page_shows_entry_options(driver):
    assert "CreamByte Kiosk" in driver.title
    assert "A little scoop of happy" in text_of(driver, ".home-content h1")
    assert wait_visible(driver, "#guest-start").is_displayed()
    assert wait_visible(driver, "#member-login").is_displayed()
    assert wait_visible(
        driver, 'a[href="/frontend/src/register.html"]'
    ).is_displayed()


@pytest.mark.scenario(
    "TS-002",
    "Guest ordering",
    "TC-002",
    "Verify a guest can build an order and pay at the counter",
    "Order is created and the confirmation page shows a 5-digit order number and the order total.",
)
def test_guest_order_happy_path_counter_payment(driver, base_url):
    build_item(
        driver,
        base_url,
        flavor="Vanilla",
        size="Classic Cone",
        topping="No Topping",
        sauce="No Sauce",
        extra="No Extra",
        checkout=True,
    )
    assert "/payment.html" in driver.current_url

    totals = payment_totals(driver)
    assert "120.00" in totals.get("Subtotal", "")
    assert "14.40" in totals.get("VAT (12%)", "")
    assert "134.40" in totals.get("Total", "")

    click(driver, '[data-pay="counter"]')
    wait_url(driver, "/confirmed.html")

    order_number = text_of(driver, "#order-number")
    assert re.match(r"^#\s*\d{5}$", order_number), order_number
    ticket = text_of(driver, "#order-ticket-meta")
    assert "Dine-in" in ticket
    assert "134.40" in ticket


@pytest.mark.scenario(
    "TS-003",
    "Flavor selection validation",
    "TC-003",
    "Verify Continue stays disabled until a flavor is chosen",
    "Continue is disabled on arrival and becomes enabled after selecting Chocolate.",
)
def test_continue_is_disabled_until_flavor_selected(driver):
    click(driver, "#guest-start")
    wait_url(driver, "/preference.html")
    click(driver, '[data-order-type="Dine-in"]')
    wait_url(driver, "/flavor.html")

    assert not wait_visible(driver, "#continue-step").is_enabled()
    choose_option(driver, "Chocolate")
    wait(driver).until(
        lambda current: current.find_element(
            By.CSS_SELECTOR, "#continue-step"
        ).is_enabled()
    )
    assert "120.00" in text_of(driver, "#draft-total")


@pytest.mark.scenario(
    "TS-004",
    "Cart pricing",
    "TC-004",
    "Verify subtotal, 12% VAT, total, and quantity updates",
    "Subtotal is 215.00, VAT is 25.80, total is 240.80; increasing quantity doubles the subtotal.",
)
def test_cart_pricing_and_quantity_update(driver, base_url):
    build_item(
        driver,
        base_url,
        flavor="Vanilla",
        size="Medium Cup",
        topping="Oreo",
        sauce="Strawberry",
        extra="Extra Scoop",
    )
    wait_url(driver, "/cart.html")

    totals = cart_totals(driver)
    assert "215.00" in totals.get("Subtotal", ""), totals
    assert "25.80" in totals.get("VAT (12%)", ""), totals
    assert "240.80" in totals.get("Total", ""), totals

    driver.find_element(
        By.CSS_SELECTOR, '#cart-items button[aria-label^="Increase"]'
    ).click()
    wait(driver).until(
        lambda current: "430.00" in cart_totals(current).get("Subtotal", "")
    )
    totals = cart_totals(driver)
    assert "51.60" in totals.get("VAT (12%)", ""), totals
    assert "481.60" in totals.get("Total", ""), totals


@pytest.mark.scenario(
    "TS-005",
    "Empty cart guard",
    "TC-005",
    "Verify payment cannot be opened with an empty cart",
    "Direct navigation to payment redirects the kiosk to preference.html.",
)
def test_empty_cart_is_redirected(driver, base_url):
    driver.get(f"{base_url}/frontend/src/payment.html")
    wait_url(driver, "/preference.html")


@pytest.mark.scenario(
    "TS-006",
    "Cashless payment",
    "TC-006",
    "Verify a guest can complete an order using cashless card payment",
    "Confirmation page shows the order number after the cashless flow.",
)
def test_cashless_card_payment(driver, base_url):
    build_item(driver, base_url, checkout=True)

    click(driver, '[data-pay="cashless"]')
    wait_url(driver, "/cashless.html")

    card = wait(driver).until(
        lambda current: next(
            (
                element
                for element in current.find_elements(
                    By.CSS_SELECTOR, ".cashless-card"
                )
                if "Credit / Debit Card" in element.text
            ),
            None,
        )
    )
    driver.execute_script("arguments[0].click();", card)
    wait_url(driver, "/confirmed.html")

    order_number = text_of(driver, "#order-number")
    assert re.match(r"^#\s*\d{5}$", order_number), order_number
