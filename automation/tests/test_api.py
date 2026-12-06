"""Backend contract checks for the local CreamByte API (no browser needed)."""

from __future__ import annotations

import re

import pytest

from utils.helpers import api_request, unique_member_id


@pytest.mark.scenario(
    "TS-030",
    "API contract",
    "TC-030",
    "Verify the local API serves health, menu, auth, and order endpoints correctly",
    "Health, menu, next-id, register/login/me, order create/list/get, and 404/400 errors all respond as expected.",
)
def test_api_contract(base_url):
    status, health = api_request(base_url, "/api/health")
    assert status == 200, health
    assert health.get("status") == "ok", health

    status, menu = api_request(base_url, "/api/menu")
    assert status == 200, menu
    options = menu.get("options", {})
    assert {"Flavor", "Size", "Toppings", "Sauce", "Extra"} <= set(options)
    assert all(options[step] for step in options), options

    status, next_id = api_request(base_url, "/api/auth/next-id")
    assert status == 200, next_id
    assert re.match(r"^MBR-\d{5}$", next_id.get("id", "")), next_id

    member_id = unique_member_id(base_url)
    name = "API Tester"
    pin = "1357"
    status, registered = api_request(
        base_url,
        "/api/auth/register",
        method="POST",
        body={"id": member_id, "name": name, "pin": pin},
    )
    assert status == 201, registered
    assert registered["member"]["id"] == member_id, registered
    assert registered["member"]["points"] == 10, registered  # welcome bonus
    token = registered.get("token")
    assert isinstance(token, str) and token, registered

    status, logged_in = api_request(
        base_url,
        "/api/auth/login",
        method="POST",
        body={"id": member_id, "pin": pin},
    )
    assert status == 200, logged_in
    assert logged_in["member"]["id"] == member_id, logged_in
    assert logged_in.get("token"), logged_in

    status, verified = api_request(
        base_url, "/api/auth/me", token=logged_in["token"]
    )
    assert status == 200, verified
    assert verified["member"]["id"] == member_id, verified

    status, unauthorized = api_request(base_url, "/api/auth/me")
    assert status == 401, unauthorized

    status, created = api_request(
        base_url,
        "/api/orders",
        method="POST",
        body={
            "orderType": "Dine-in",
            "items": [
                {
                    "flavor": "Vanilla",
                    "size": "Classic Cone",
                    "topping": "No Topping",
                    "sauce": "No Sauce",
                    "extra": "No Extra",
                    "quantity": 1,
                }
            ],
            "memberId": member_id,
            "redeemedPoints": 0,
            "paymentMethod": "counter",
        },
    )
    assert status == 201, created
    order = created["order"]
    assert re.match(r"^\d{5}$", order["orderNumber"]), order
    assert len(order["items"]) == 1, order
    assert order["items"][0]["flavor"] == "Vanilla", order["items"]
    assert order["paymentMethod"] == "counter", order
    assert order["pointsEarned"] == 5, order
    assert order["total"] == pytest.approx(134.4), order
    assert created["member"]["points"] == 15, created["member"]

    status, listed = api_request(
        base_url, f"/api/orders?memberId={member_id}"
    )
    assert status == 200, listed
    numbers = [entry["orderNumber"] for entry in listed["orders"]]
    assert order["orderNumber"] in numbers, listed

    status, fetched = api_request(
        base_url, f"/api/orders/{order['orderNumber']}"
    )
    assert status == 200, fetched
    assert fetched["order"]["id"] == order["id"], fetched

    status, missing_order = api_request(base_url, "/api/orders/NO-SUCH-ORDER")
    assert status == 404, missing_order

    status, missing_member = api_request(
        base_url, f"/api/members/{unique_member_id(base_url)}"
    )
    assert status == 404, missing_member

    status, empty_order = api_request(
        base_url,
        "/api/orders",
        method="POST",
        body={"orderType": "Dine-in", "items": []},
    )
    assert status == 400, empty_order
    assert empty_order.get("error") == "EMPTY_ORDER", empty_order
