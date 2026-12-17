"""Unit tests for the Toonify Appwrite Function."""

from __future__ import annotations

import importlib.util
import io
import json
import sys
from pathlib import Path
from types import SimpleNamespace

from PIL import Image

FUNCTION_DIR = Path(__file__).resolve().parents[1] / "functions" / "toonify-api"
if str(FUNCTION_DIR) not in sys.path:
    sys.path.insert(0, str(FUNCTION_DIR))

from src.image_processing import EffectSettings, apply_cartoon_effect  # noqa: E402
from src.payment_service import create_payment_order, verify_payment_signature  # noqa: E402


def test_apply_cartoon_effect_all_styles():
    source = Image.new("RGB", (64, 64), color=(120, 180, 220))
    settings = EffectSettings(edge=80, vibrance=90, smoothing=50)

    for style in ("Classic Cartoon", "Sketch", "Pencil Color"):
        result = apply_cartoon_effect(source, style, settings)
        assert result.size == (64, 64)


def test_payment_order_and_demo_verification():
    order = create_payment_order(2000, "creation_123")
    assert order["amount"] == 2000
    assert order["creationId"] == "creation_123"
    assert order["orderId"].startswith("order_demo_")
    assert verify_payment_signature(order["orderId"], "pay_demo", "sig_demo") is True


def test_function_health_and_auth_guard():
    if importlib.util.find_spec("appwrite") is None:
        return

    from src.main import main

    class FakeRes:
        def json(self, data, status_code=200):
            return {"status": status_code, "body": data}

    health = main(
        SimpleNamespace(
            req=SimpleNamespace(path="/health", headers={}, body="{}"),
            res=FakeRes(),
            log=lambda *_: None,
            error=lambda *_: None,
        )
    )
    assert health["status"] == 200
    assert health["body"]["status"] == "ok"

    unauth = main(
        SimpleNamespace(
            req=SimpleNamespace(
                path="/",
                headers={},
                body=json.dumps({"action": "cartoonify", "originalFileId": "abc"}),
            ),
            res=FakeRes(),
            log=lambda *_: None,
            error=lambda *_: None,
        )
    )
    assert unauth["status"] == 401
