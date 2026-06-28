from __future__ import annotations

import re

from flask import Blueprint, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from db import get_db
from utils.auth import create_token, token_required


auth_bp = Blueprint("auth", __name__)
EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


def serialize_user(row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "credits": row["credits"],
        "accessRights": row["access_rights"],
    }


def validate_signup(data: dict) -> str | None:
    if not data.get("name", "").strip():
        return "Name is required."
    if not EMAIL_RE.match(data.get("email", "").strip()):
        return "Valid email is required."
    password = data.get("password", "")
    if len(password) < 8:
        return "Password must be at least 8 characters."
    if not re.search(r"[A-Z]", password) or not re.search(r"\d", password):
        return "Password must include one uppercase letter and one number."
    return None


@auth_bp.post("/signup")
def signup():
    data = request.get_json(silent=True) or {}
    error = validate_signup(data)
    if error:
        return jsonify({"error": error}), 400
    email = data["email"].strip().lower()
    try:
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                (data["name"].strip(), email, generate_password_hash(data["password"])),
            )
            user = db.execute("SELECT * FROM users WHERE id = ?", (cursor.lastrowid,)).fetchone()
    except Exception:
        return jsonify({"error": "An account with this email already exists."}), 409
    return jsonify({"token": create_token(user["id"]), "user": serialize_user(user)}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    with get_db() as db:
        user = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if user is None or not check_password_hash(user["password_hash"], password):
            return jsonify({"error": "Invalid email or password."}), 401
        db.execute("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?", (user["id"],))
    return jsonify({"token": create_token(user["id"]), "user": serialize_user(user)})


@auth_bp.get("/profile")
@token_required
def profile(current_user):
    return jsonify({"user": serialize_user(current_user)})
