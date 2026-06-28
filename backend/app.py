from __future__ import annotations

from pathlib import Path

from flask import Flask, send_from_directory
from flask_cors import CORS

from config import Config
from db import init_db
from routes.auth import auth_bp
from routes.image import image_bp
from routes.payment import payment_bp


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    Path(app.config["UPLOAD_FOLDER"]).mkdir(parents=True, exist_ok=True)
    Path(app.config["OUTPUT_FOLDER"]).mkdir(parents=True, exist_ok=True)
    init_db()

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(image_bp, url_prefix="/api/image")
    app.register_blueprint(payment_bp, url_prefix="/api/payment")

    @app.get("/uploads/<path:filename>")
    def uploaded_file(filename: str):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    @app.get("/outputs/<path:filename>")
    def output_file(filename: str):
        return send_from_directory(app.config["OUTPUT_FOLDER"], filename)

    @app.get("/api/health")
    def health():
        return {"status": "ok", "app": "Toonify"}

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
