"""Appwrite Function entrypoint for Toonify image processing & payments."""

from __future__ import annotations

import io
import json
import uuid

from appwrite.id import ID
from appwrite.input_file import InputFile
from appwrite.permission import Permission
from appwrite.role import Role
from PIL import Image

from .appwrite_client import AppwriteConfig, build_services
from .image_processing import (
    EffectSettings,
    apply_cartoon_effect,
    create_watermarked_preview,
)
from .payment_service import (
    create_payment_order,
    generate_transaction_id,
    verify_payment_signature,
)


def _field(obj, key: str, default=None):
    """Safely read a field from either an Appwrite dict or a Pydantic model."""
    if isinstance(obj, dict):
        if key in obj:
            return obj[key]
        data = obj.get("data")
        return data.get(key, default) if isinstance(data, dict) else default
    if hasattr(obj, "model_dump"):
        dumped = obj.model_dump(by_alias=True)
        if key in dumped:
            return dumped[key]
        data = dumped.get("data")
        if isinstance(data, dict) and key in data:
            return data[key]
    attr = key.lstrip("$")
    return getattr(obj, attr, getattr(obj, key, default))


def _parse_body(req) -> dict:
    raw = getattr(req, "body_json", None)
    if isinstance(raw, dict):
        return raw
    body_text = getattr(req, "body", "") or "{}"
    if isinstance(body_text, dict):
        return body_text
    try:
        parsed = json.loads(body_text)
        return parsed if isinstance(parsed, dict) else {}
    except json.JSONDecodeError:
        return {}


def _resolve_route(req, payload: dict) -> str:
    action = str(payload.get("action") or "").strip().lower()
    if action:
        return action
    path = str(getattr(req, "path", "/") or "/").strip("/").lower()
    if path in {"", "health"}:
        return "health"
    return path


def _require_user_id(headers: dict[str, str]) -> str:
    user_id = headers.get("x-appwrite-user-id", "").strip()
    if not user_id:
        raise PermissionError("Authentication required. Please sign in first.")
    return user_id


def _handle_cartoonify(context, user_id: str, payload: dict, config: AppwriteConfig) -> tuple[dict, int]:
    original_file_id = str(payload.get("originalFileId") or "").strip()
    style = str(payload.get("style") or "Classic Cartoon").strip()
    if not original_file_id:
        return {"error": "originalFileId is required."}, 400

    databases, storage = build_services(config)

    try:
        raw_bytes = storage.get_file_download(
            bucket_id=config.bucket_id,
            file_id=original_file_id,
        )
    except Exception as exc:
        context.error(f"Failed to download source file {original_file_id}: {exc}")
        return {"error": "Uploaded image was not found in Appwrite Storage."}, 404

    settings = EffectSettings.from_payload(payload.get("settings"))

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            cartoon_img = apply_cartoon_effect(img, style, settings)
    except ValueError as exc:
        return {"error": str(exc)}, 400
    except Exception as exc:
        context.error(f"Image processing failed: {exc}")
        return {"error": f"Unable to process image: {exc}"}, 400

    output_buffer = io.BytesIO()
    cartoon_img.save(output_buffer, format="PNG")
    output_bytes = output_buffer.getvalue()

    preview_img = create_watermarked_preview(cartoon_img)
    preview_buffer = io.BytesIO()
    preview_img.save(preview_buffer, format="PNG")
    preview_bytes = preview_buffer.getvalue()

    output_filename = f"toonify-{uuid.uuid4().hex}.png"
    preview_filename = f"toonify-preview-{uuid.uuid4().hex}.png"
    user_read_perm = [Permission.read(Role.user(user_id))]

    # Full-resolution output stays locked (no client read permission) until payment succeeds.
    uploaded_output = storage.create_file(
        bucket_id=config.bucket_id,
        file_id=ID.unique(),
        file=InputFile.from_bytes(output_bytes, filename=output_filename, mime_type="image/png"),
        permissions=[],
    )
    output_file_id = _field(uploaded_output, "$id")

    uploaded_preview = storage.create_file(
        bucket_id=config.bucket_id,
        file_id=ID.unique(),
        file=InputFile.from_bytes(preview_bytes, filename=preview_filename, mime_type="image/png"),
        permissions=user_read_perm,
    )
    preview_file_id = _field(uploaded_preview, "$id")

    creation_doc = databases.create_document(
        database_id=config.database_id,
        collection_id=config.creations_collection_id,
        document_id=ID.unique(),
        data={
            "userId": user_id,
            "originalFileId": original_file_id,
            "outputFileId": output_file_id,
            "previewFileId": preview_file_id,
            "style": style,
            "edgeIntensity": settings.edge,
            "colorVibrance": settings.vibrance,
            "smoothing": settings.smoothing,
            "downloadUnlocked": False,
        },
        permissions=[
            Permission.read(Role.user(user_id)),
            Permission.update(Role.user(user_id)),
            Permission.delete(Role.user(user_id)),
        ],
    )

    return {
        "creationId": _field(creation_doc, "$id"),
        "style": style,
        "originalFileId": original_file_id,
        "previewFileId": preview_file_id,
        "outputFileId": preview_file_id,
        "downloadUnlocked": False,
    }, 200


def _handle_create_order(payload: dict) -> tuple[dict, int]:
    amount = int(payload.get("amount", 2000))
    creation_id = payload.get("creationId")
    if amount <= 0:
        return {"error": "Amount must be greater than zero."}, 400
    return create_payment_order(amount=amount, creation_id=creation_id), 200


def _handle_verify_payment(user_id: str, payload: dict, config: AppwriteConfig) -> tuple[dict, int]:
    order_id = str(payload.get("orderId") or "").strip()
    creation_id = str(payload.get("creationId") or "").strip()
    amount = int(payload.get("amount", 2000))
    payment_id = payload.get("razorpayPaymentId")
    signature = payload.get("razorpaySignature")

    if not order_id:
        return {"error": "orderId is required."}, 400
    if not creation_id:
        return {"error": "creationId is required."}, 400

    if not verify_payment_signature(order_id, payment_id, signature):
        return {"error": "Invalid payment signature."}, 400

    databases, storage = build_services(config)

    creation_doc = databases.get_document(
        database_id=config.database_id,
        collection_id=config.creations_collection_id,
        document_id=creation_id,
    )
    if _field(creation_doc, "userId") != user_id:
        return {"error": "You do not own this creation."}, 403

    output_file_id = _field(creation_doc, "outputFileId")
    if output_file_id:
        storage.update_file(
            bucket_id=config.bucket_id,
            file_id=output_file_id,
            permissions=[Permission.read(Role.user(user_id))],
        )

    transaction_id = generate_transaction_id()

    databases.create_document(
        database_id=config.database_id,
        collection_id=config.transactions_collection_id,
        document_id=ID.unique(),
        data={
            "userId": user_id,
            "creationId": creation_id,
            "transactionId": transaction_id,
            "orderId": order_id,
            "amount": amount,
            "status": "success",
            "downloadAccess": True,
        },
        permissions=[Permission.read(Role.user(user_id))],
    )

    databases.update_document(
        database_id=config.database_id,
        collection_id=config.creations_collection_id,
        document_id=creation_id,
        data={"downloadUnlocked": True},
    )

    return {
        "status": "success",
        "transactionId": transaction_id,
        "downloadAccess": True,
        "outputFileId": output_file_id,
    }, 200


def main(context):
    """Appwrite Function HTTP handler."""
    headers = {str(k).lower(): str(v) for k, v in (context.req.headers or {}).items()}
    payload = _parse_body(context.req)
    route = _resolve_route(context.req, payload)

    if route == "health":
        return context.res.json({"status": "ok", "service": "toonify-api"}, 200)

    try:
        user_id = _require_user_id(headers)
        config = AppwriteConfig.from_context(headers)

        if route in {"cartoonify", "image/cartoonify"}:
            body, status = _handle_cartoonify(context, user_id, payload, config)
            return context.res.json(body, status)

        if route in {"create-order", "payment/create-order"}:
            body, status = _handle_create_order(payload)
            return context.res.json(body, status)

        if route in {"verify-payment", "verify", "payment/verify"}:
            body, status = _handle_verify_payment(user_id, payload, config)
            return context.res.json(body, status)

        return context.res.json({"error": f"Unknown route: {route}"}, 404)
    except PermissionError as exc:
        return context.res.json({"error": str(exc)}, 401)
    except Exception as exc:
        context.error(f"Unhandled error in toonify-api: {exc}")
        return context.res.json({"error": str(exc)}, 500)
