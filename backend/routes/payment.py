from __future__ import annotations

import secrets

from flask import Blueprint, jsonify, request

from db import get_db
from utils.auth import token_required


payment_bp = Blueprint("payment", __name__)


@payment_bp.post("/create-order")
@token_required
def create_order(current_user):
    data = request.get_json(silent=True) or {}
    amount = int(data.get("amount", 2000))
    creation_id = data.get("creationId")
    order_id = f"order_demo_{secrets.token_hex(6)}"
    return jsonify(
        {
            "orderId": order_id,
            "amount": amount,
            "currency": "INR",
            "creationId": creation_id,
            "razorpayKeyId": "rzp_test_demo_key",
        }
    )


@payment_bp.post("/verify")
@token_required
def verify_payment(current_user):
    data = request.get_json(silent=True) or {}
    order_id = data.get("orderId")
    creation_id = data.get("creationId")
    if not order_id:
        return jsonify({"error": "Order ID is required."}), 400
    transaction_id = f"TXN-{secrets.token_hex(5).upper()}"
    amount = int(data.get("amount", 2000))
    with get_db() as db:
        db.execute(
            """
            INSERT INTO transactions (user_id, creation_id, transaction_id, order_id, amount, status, download_access)
            VALUES (?, ?, ?, ?, ?, 'success', 1)
            """,
            (current_user["id"], creation_id, transaction_id, order_id, amount),
        )
        if creation_id:
            db.execute("UPDATE creations SET download_unlocked = 1 WHERE id = ? AND user_id = ?", (creation_id, current_user["id"]))
    return jsonify({"status": "success", "transactionId": transaction_id, "downloadAccess": True})


@payment_bp.get("/transactions")
@token_required
def transactions(current_user):
    with get_db() as db:
        rows = db.execute(
            """
            SELECT transaction_id, order_id, amount, status, download_access, created_at
            FROM transactions
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (current_user["id"],),
        ).fetchall()
    return jsonify(
        {
            "transactions": [
                {
                    "transactionId": row["transaction_id"],
                    "orderId": row["order_id"],
                    "amount": row["amount"],
                    "status": row["status"],
                    "downloadAccess": bool(row["download_access"]),
                    "date": row["created_at"],
                }
                for row in rows
            ]
        }
    )
