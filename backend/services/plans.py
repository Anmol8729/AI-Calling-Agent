"""
Subscription plans catalog.

Clarivo offers 3 commercial plans (no free trial tier):
    Starter ->   500 calls / month, 1 number, 1 staff   (INR 7,499/mo + GST)
    Growth  -> 1,200 calls / month, 2 numbers, 5 staff  (INR 15,499/mo + GST)
    Custom  -> Custom allowance & integrations           (Pricing on request)

Per-tenant override: `tenants.monthly_call_limit` (nullable). When set, it wins
over the plan's default allowance, so you can give any client a custom allowance
without adding a new plan.
"""

from typing import Optional

# Internal fallback state for newly signed-up tenants before plan activation.
# Not listed in PLANS / list_plans() and grants 0 free call allowance.
_UNASSIGNED_PLAN = {
    "key": "free",
    "name": "No Active Plan",
    "monthly_call_limit": 0,
    "included_numbers": 1,
    "included_staff": 1,
    "whatsapp_reminders": False,
    "custom_prompt": False,
    "funnel_analytics": False,
    "price_inr": None,
    "description": "Select Starter, Growth, or Custom to activate your AI receptionist.",
    "features": [],
}

PLANS = [
    {
        "key": "starter",
        "name": "Starter",
        "monthly_call_limit": 500,
        "included_numbers": 1,
        "included_staff": 1,
        "whatsapp_reminders": False,
        "custom_prompt": False,
        "funnel_analytics": False,
        "price_inr": 7499,
        "description": "For solo doctors & small clinics getting started with 24/7 AI reception.",
        "features": [
            "500 answered calls / month",
            "1 connected phone number (BYON)",
            "1 staff account",
            "24/7 Hindi & English AI receptionist",
            "Time-slot & queue/token booking",
            "Call transcripts & patient CRM",
        ],
    },
    {
        "key": "growth",
        "name": "Growth",
        "monthly_call_limit": 1200,
        "included_numbers": 2,
        "included_staff": 5,
        "whatsapp_reminders": True,
        "custom_prompt": True,
        "funnel_analytics": True,
        "popular": True,
        "price_inr": 15499,
        "description": "For busy multi-doctor clinics needing team access, multiple lines, and WhatsApp automation.",
        "features": [
            "1,200 answered calls / month",
            "2 connected phone numbers (BYON)",
            "Up to 5 staff accounts",
            "Automated WhatsApp confirmations & 2-hr reminders",
            "Custom AI prompt & greeting",
            "Conversion funnel analytics & priority support",
        ],
    },
    {
        "key": "scale",
        "name": "Custom",
        "monthly_call_limit": 5000,
        "included_numbers": 10,
        "included_staff": 25,
        "whatsapp_reminders": True,
        "custom_prompt": True,
        "funnel_analytics": True,
        "is_custom": True,
        "price_inr": None,  # Negotiated per client
        "description": "Tailored call volume, custom integrations, and dedicated onboarding discussed with your team.",
        "features": [
            "Custom monthly call allowance",
            "Custom phone numbers & branches",
            "Custom staff seats & role permissions",
            "Custom EMR / HMS API integrations",
            "Dedicated account manager & SLA",
        ],
    },
]

_PLANS_BY_KEY = {p["key"]: p for p in PLANS}
_PLANS_BY_KEY[_UNASSIGNED_PLAN["key"]] = _UNASSIGNED_PLAN
_SELLABLE_KEYS = {p["key"] for p in PLANS}

# Fallback key when a tenant has an unknown/empty or unactivated subscription.
DEFAULT_PLAN_KEY = "free"


def list_plans() -> list:
    """All commercial plans, in display order (used by the Billing page)."""
    return PLANS


def get_plan(key: Optional[str]) -> dict:
    """Return the plan for a subscription key, falling back to the unassigned state."""
    if key and key.strip().lower() in _PLANS_BY_KEY:
        return _PLANS_BY_KEY[key.strip().lower()]
    return _PLANS_BY_KEY[DEFAULT_PLAN_KEY]


def is_valid_plan(key: Optional[str]) -> bool:
    return bool(key) and key.strip().lower() in _SELLABLE_KEYS


def effective_call_limit(subscription_key: Optional[str], override: Optional[int]) -> int:
    """The tenant's monthly call allowance.

    A per-tenant `monthly_call_limit` override (any positive integer) takes
    precedence; otherwise the plan's default allowance is used.
    """
    if override is not None and override > 0:
        return int(override)
    return int(get_plan(subscription_key)["monthly_call_limit"])


def included_numbers(subscription_key: Optional[str], override: Optional[int] = None) -> int:
    """How many phone numbers a plan may connect.

    This USED to be a spend control, and the distinction matters for how it is set.
    When Clarivo bought the DIDs, each one cost us roughly ₹100 setup plus ₹500/month
    out of a finite pool, so the cap was protecting a bill that an unbounded loop
    through `POST /phone-numbers/provision` could run up.

    Under the current model the customer holds the number with their own operator and
    pays for it themselves, so connecting one costs us nothing but a row and an entry on
    a LiveKit trunk. It is now a plain FEATURE limit: what a tier is worth, not what we
    can afford. Two consequences worth being deliberate about rather than inheriting:

      * The numbers can be raised freely. Nothing breaks at 5 or 50; the old figures
        were priced against a cost that no longer applies.
      * The cap must be applied to BOTH doors. It once guarded only `/provision`, so a
        tenant could walk straight past it by connecting numbers instead of claiming
        them — while those connected numbers still counted against the cap, which made
        the limit read as arbitrary rather than generous. `POST /phone-numbers/` enforces
        it too now.

    Trial gets exactly one so a client can still evaluate the product end to end.
    A per-tenant `number_limit` override lets you agree a bigger allowance for one
    customer without inventing a new plan, mirroring `monthly_call_limit`.
    """
    if override is not None and override > 0:
        return int(override)
    return int(get_plan(subscription_key).get("included_numbers", 1))


def included_staff(subscription_key: Optional[str]) -> int:
    """Maximum number of staff accounts allowed for the tenant's plan."""
    return int(get_plan(subscription_key).get("included_staff", 1))


def allows_whatsapp_reminders(subscription_key: Optional[str]) -> bool:
    """True when the tenant's plan includes automated pre-appointment WhatsApp reminders."""
    return bool(get_plan(subscription_key).get("whatsapp_reminders", False))


def allows_custom_prompt(subscription_key: Optional[str]) -> bool:
    """True when the tenant's plan allows editing custom AI system prompt and greeting."""
    return bool(get_plan(subscription_key).get("custom_prompt", False))


def allows_funnel_analytics(subscription_key: Optional[str]) -> bool:
    """True when the tenant's plan includes conversion funnel analytics."""
    return bool(get_plan(subscription_key).get("funnel_analytics", False))
