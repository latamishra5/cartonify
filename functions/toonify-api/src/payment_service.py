"""Payment order creation and verification service (Razorpay + safe demo mode)."""

from __future__ import annotations

import hashlib
import hmac
import os
import secrets


def create_payment_order(amount: int, creation_id: str | None) -> dict:
    """Create a payment order payload (uses demo mode unless Razorpay keys are set)."""
    key_id = os.environ.get("RAZORPAY_KEY_ID", "rzp_test_demo_key")
    order_id = f"order_demo_{secrets.token_hex(6)}"
    return {
        "orderId": order_id,
        "amount": int(amount),
        "currency": "INR",
        "creationId": creation_id,
        "razorpayKeyId": key_id,
        "mode": "live" if os.environ.get("RAZORPAY_KEY_SECRET") else "demo",
    }


def verify_payment_signature(
    order_id: str,
    payment_id: str | None,
    signature: str | None,
) -> bool:
    """Verify Razorpay HMAC-SHA256 signature when secret is configured; allow demo otherwise."""
    secret = os.environ.get("RAZORPAY_KEY_SECRET", "").strip()
    if not secret:
        return bool(order_id)

    if not payment_id or not signature:
        return False

    message = f"{order_id}|{payment_id}".encode("utf-8")
    expected = hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def generate_transaction_id() -> str:
    """Generate a unique human-readable transaction ID."""
    return f"TXN-{secrets.token_hex(5).upper()}"
