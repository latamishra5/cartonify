from __future__ import annotations

from datetime import datetime, timedelta, timezone
from functools import wraps
from typing import Any

import jwt
from flask import current_app, jsonify, request

from db import get_db


def create_token(user_id: int) -> str:
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(days=2),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, current_app.config["JWT_SECRET"], algorithm="HS256")


def token_required(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        token = header.replace("Bearer ", "", 1).strip()
        if not token:
            return jsonify({"error": "Missing authorization token"}), 401
        try:
            payload = jwt.decode(token, current_app.config["JWT_SECRET"], algorithms=["HS256"])
            user_id = int(payload["sub"])
        except jwt.PyJWTError:
            return jsonify({"error": "Invalid or expired token"}), 401

        with get_db() as db:
            user = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if user is None:
            return jsonify({"error": "User not found"}), 401
        return func(dict(user), *args, **kwargs)

    return wrapper
