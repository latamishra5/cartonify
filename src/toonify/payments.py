from __future__ import annotations

import secrets
import sqlite3
from dataclasses import dataclass


@dataclass(frozen=True)
class PaymentReceipt:
    transaction_id: str
    amount: int
    status: str


def init_db(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            transaction_id TEXT NOT NULL UNIQUE,
            amount INTEGER NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
        """
    )
    conn.commit()


def validate_demo_payment(card_name: str, card_number: str, cvv: str) -> tuple[bool, str]:
    digits = "".join(ch for ch in card_number if ch.isdigit())
    if not card_name.strip():
        return False, "Card holder name is required."
    if len(digits) < 12:
        return False, "Enter at least 12 card digits for the demo payment."
    if not cvv.isdigit() or len(cvv) not in {3, 4}:
        return False, "CVV must be 3 or 4 digits."
    return True, ""


def create_payment(
    conn: sqlite3.Connection,
    user_id: int,
    amount: int = 49,
) -> PaymentReceipt:
    init_db(conn)
    receipt = PaymentReceipt(
        transaction_id=f"TOON-{secrets.token_hex(5).upper()}",
        amount=amount,
        status="success",
    )
    conn.execute(
        "INSERT INTO payments (user_id, transaction_id, amount, status) VALUES (?, ?, ?, ?)",
        (user_id, receipt.transaction_id, receipt.amount, receipt.status),
    )
    conn.commit()
    return receipt
