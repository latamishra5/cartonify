from __future__ import annotations

import os
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent


class Config:
    JWT_SECRET = os.getenv("JWT_SECRET", "dev-toonify-secret-change-me-32-bytes")
    DATABASE_PATH = BASE_DIR / "toonify.db"
    UPLOAD_FOLDER = str(BASE_DIR / "uploads")
    OUTPUT_FOLDER = str(BASE_DIR / "outputs")
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    MAX_CONTENT_LENGTH = 12 * 1024 * 1024
    RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "rzp_test_demo_key")
    RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "demo_secret")
