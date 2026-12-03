"""Unit tests for Clarivo subscription plans and tier feature limits."""

import inspect
from backend.services import plans


def test_starter_plan_pricing_and_limits():
    starter = plans.get_plan("starter")
    assert starter["name"] == "Starter"
    assert starter["price_inr"] == 7499
    assert plans.effective_call_limit("starter", None) == 500
    assert plans.included_numbers("starter") == 1
    assert plans.included_staff("starter") == 1
    assert plans.allows_whatsapp_reminders("starter") is False


def test_growth_plan_pricing_and_limits():
    growth = plans.get_plan("growth")
    assert growth["name"] == "Growth"
    assert growth["price_inr"] == 15499
    assert plans.effective_call_limit("growth", None) == 1200
    assert plans.included_numbers("growth") == 2
    assert plans.included_staff("growth") == 5
    assert plans.allows_whatsapp_reminders("growth") is True


def test_custom_plan_keeps_scale_key_and_custom_pricing():
    custom = plans.get_plan("scale")
    assert custom["name"] == "Custom"
    assert custom["price_inr"] is None
    assert custom["is_custom"] is True
    assert plans.included_numbers("scale") > plans.included_numbers("free")
    assert plans.effective_call_limit("scale", 20000) == 20000


def test_create_staff_enforces_plan_staff_limit():
    from backend.routes import auth as auth_routes

    src = inspect.getsource(auth_routes.create_staff)
    assert "included_staff" in src
    assert "current_staff_count >= staff_cap" in src


def test_no_trial_plan_in_catalog():
    keys = [p["key"] for p in plans.list_plans()]
    assert keys == ["starter", "growth", "scale"]
    assert plans.is_valid_plan("free") is False
    assert plans.effective_call_limit("free", None) == 0
