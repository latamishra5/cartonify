"""Unit tests for the Toonify Appwrite Function."""

from __future__ import annotations

import hashlib
import hmac
import importlib.util
import json
import sys
from pathlib import Path
from types import SimpleNamespace

from PIL import Image

FUNCTION_DIR = Path(__file__).resolve().parents[1] / "functions" / "toonify-api"
if str(FUNCTION_DIR) not in sys.path:
    sys.path.insert(0, str(FUNCTION_DIR))

from src.image_processing import (  # noqa: E402
    EffectSettings,
    apply_cartoon_effect,
    create_watermarked_preview,
)
from src.payment_service import create_payment_order, verify_payment_signature  # noqa: E402


def test_apply_cartoon_effect_all_styles():
    source = Image.new("RGB", (64, 64), color=(120, 180, 220))
    settings = EffectSettings(edge=80, vibrance=90, smoothing=50)

    styles = (
        "Classic Cartoon",
        "Sketch",
        "Pencil Color",
        "Watercolor",
        "Comic Pop",
        "Anime Cel",
        "Oil Painting",
        "Pixel Art",
        "Neon Glow",
        "Vintage Sepia",
    )
    for style in styles:
        result = apply_cartoon_effect(source, style, settings)
        assert result.size == (64, 64)


def test_effect_settings_clamping():
    settings = EffectSettings.from_payload({"edge": -25, "vibrance": 250, "smoothing": "invalid"})
    assert settings.edge == 0
    assert settings.vibrance == 100
    assert settings.smoothing == 60


def test_watermarked_preview_downscales_and_converts_to_rgb():
    large = Image.new("RGBA", (1440, 960), color=(90, 140, 200, 255))
    preview = create_watermarked_preview(large, max_side=720)
    assert preview.mode == "RGB"
    assert max(preview.size) == 720


def test_payment_order_and_signature_verification(monkeypatch):
    monkeypatch.delenv("RAZORPAY_KEY_SECRET", raising=False)
    order = create_payment_order(2000, "creation_123")
    assert order["amount"] == 2000
    assert order["creationId"] == "creation_123"
    assert order["orderId"].startswith("order_demo_")
    assert verify_payment_signature(order["orderId"], "pay_demo", "sig_demo") is True

    monkeypatch.setenv("RAZORPAY_KEY_SECRET", "test_secret_123")
    valid_sig = hmac.new(
        b"test_secret_123",
        b"order_live_1|pay_live_1",
        hashlib.sha256,
    ).hexdigest()
    assert verify_payment_signature("order_live_1", "pay_live_1", valid_sig) is True
    assert verify_payment_signature("order_live_1", "pay_live_1", "wrong_sig") is False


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
