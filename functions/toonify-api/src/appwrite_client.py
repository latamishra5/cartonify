"""Appwrite server SDK helper for Toonify Function."""

from __future__ import annotations

import os
from dataclasses import dataclass

from appwrite.client import Client
from appwrite.services.databases import Databases
from appwrite.services.storage import Storage


@dataclass(frozen=True)
class AppwriteConfig:
    """Runtime configuration resolved from Appwrite Function environment."""

    endpoint: str
    project_id: str
    api_key: str
    database_id: str
    creations_collection_id: str
    transactions_collection_id: str
    bucket_id: str

    @classmethod
    def from_context(cls, headers: dict[str, str]) -> "AppwriteConfig":
        endpoint = (
            os.environ.get("APPWRITE_FUNCTION_API_ENDPOINT")
            or os.environ.get("APPWRITE_ENDPOINT")
            or "https://cloud.appwrite.io/v1"
        )
        project_id = (
            os.environ.get("APPWRITE_FUNCTION_PROJECT_ID")
            or os.environ.get("APPWRITE_PROJECT_ID")
            or ""
        )
        api_key = (
            os.environ.get("APPWRITE_API_KEY")
            or headers.get("x-appwrite-key")
            or ""
        )
        return cls(
            endpoint=endpoint,
            project_id=project_id,
            api_key=api_key,
            database_id=os.environ.get("APPWRITE_DATABASE_ID", "toonify_db"),
            creations_collection_id=os.environ.get(
                "APPWRITE_CREATIONS_COLLECTION_ID", "creations"
            ),
            transactions_collection_id=os.environ.get(
                "APPWRITE_TRANSACTIONS_COLLECTION_ID", "transactions"
            ),
            bucket_id=os.environ.get("APPWRITE_BUCKET_ID", "toonify_images"),
        )


def build_services(config: AppwriteConfig) -> tuple[Databases, Storage]:
    """Create authenticated Databases and Storage service clients."""
    if not config.project_id:
        raise RuntimeError("Missing APPWRITE_FUNCTION_PROJECT_ID.")
    if not config.api_key:
        raise RuntimeError("Missing APPWRITE_API_KEY or dynamic x-appwrite-key.")

    client = Client()
    client.set_endpoint(config.endpoint)
    client.set_project(config.project_id)
    client.set_key(config.api_key)

    return Databases(client), Storage(client)
