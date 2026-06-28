from __future__ import annotations

import uuid
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request
from PIL import Image
from werkzeug.utils import secure_filename

from db import get_db
from utils.auth import token_required
from utils.image_processing import apply_cartoon_effect


image_bp = Blueprint("image", __name__)
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def file_url(folder: str, filename: str) -> str:
    return f"/{folder}/{filename}"


@image_bp.post("/upload")
@token_required
def upload(current_user):
    file = request.files.get("image")
    if file is None or file.filename == "":
        return jsonify({"error": "Image file is required."}), 400
    if not allowed_file(file.filename):
        return jsonify({"error": "Only JPG, PNG, and WEBP files are allowed."}), 400

    extension = file.filename.rsplit(".", 1)[1].lower()
    filename = secure_filename(f"{uuid.uuid4().hex}.{extension}")
    path = Path(current_app.config["UPLOAD_FOLDER"]) / filename
    file.save(path)
    return jsonify({"filename": filename, "url": file_url("uploads", filename), "size": path.stat().st_size})


@image_bp.post("/cartoonify")
@token_required
def cartoonify(current_user):
    data = request.get_json(silent=True) or {}
    filename = data.get("filename")
    style = data.get("style", "Classic Cartoon")
    if not filename:
        return jsonify({"error": "Uploaded filename is required."}), 400

    input_path = Path(current_app.config["UPLOAD_FOLDER"]) / secure_filename(filename)
    if not input_path.exists():
        return jsonify({"error": "Uploaded image was not found."}), 404

    try:
        with Image.open(input_path) as image:
            result = apply_cartoon_effect(image, style)
    except Exception as exc:
        return jsonify({"error": f"Unable to process image: {exc}"}), 400

    output_name = f"{uuid.uuid4().hex}.png"
    output_path = Path(current_app.config["OUTPUT_FOLDER"]) / output_name
    result.save(output_path, format="PNG")

    with get_db() as db:
        cursor = db.execute(
            """
            INSERT INTO creations (user_id, original_filename, output_filename, style)
            VALUES (?, ?, ?, ?)
            """,
            (current_user["id"], filename, output_name, style),
        )
        creation_id = cursor.lastrowid

    return jsonify(
        {
            "creationId": creation_id,
            "style": style,
            "originalUrl": file_url("uploads", filename),
            "cartoonUrl": file_url("outputs", output_name),
            "downloadUnlocked": False,
        }
    )


@image_bp.get("/creations")
@token_required
def creations(current_user):
    with get_db() as db:
        rows = db.execute(
            """
            SELECT id, original_filename, output_filename, style, download_unlocked, created_at
            FROM creations
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (current_user["id"],),
        ).fetchall()
    return jsonify(
        {
            "creations": [
                {
                    "id": row["id"],
                    "originalUrl": file_url("uploads", row["original_filename"]),
                    "cartoonUrl": file_url("outputs", row["output_filename"]),
                    "style": row["style"],
                    "date": row["created_at"],
                    "downloadUnlocked": bool(row["download_unlocked"]),
                }
                for row in rows
            ]
        }
    )
