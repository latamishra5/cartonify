"""Idempotent Appwrite resource provisioner for Toonify.

Usage:
  $env:APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
  $env:APPWRITE_PROJECT_ID="your_project_id"
  $env:APPWRITE_API_KEY="your_server_api_key"
  python scripts/setup_appwrite.py
"""

from __future__ import annotations

import os
import sys

from appwrite.client import Client
from appwrite.exception import AppwriteException
from appwrite.permission import Permission
from appwrite.role import Role
from appwrite.services.databases import Databases
from appwrite.services.storage import Storage

DATABASE_ID = os.environ.get("APPWRITE_DATABASE_ID", "toonify_db")
CREATIONS_COLLECTION_ID = os.environ.get("APPWRITE_CREATIONS_COLLECTION_ID", "creations")
TRANSACTIONS_COLLECTION_ID = os.environ.get("APPWRITE_TRANSACTIONS_COLLECTION_ID", "transactions")
BUCKET_ID = os.environ.get("APPWRITE_BUCKET_ID", "toonify_images")


def ignore_conflict(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except AppwriteException as exc:
        if exc.code == 409:
            return None
        raise


def main() -> int:
    endpoint = os.environ.get("APPWRITE_ENDPOINT", "https://cloud.appwrite.io/v1")
    project_id = os.environ.get("APPWRITE_PROJECT_ID", "").strip()
    api_key = os.environ.get("APPWRITE_API_KEY", "").strip()

    if not project_id or not api_key:
        print("Error: Set APPWRITE_PROJECT_ID and APPWRITE_API_KEY environment variables.")
        return 1

    client = Client()
    client.set_endpoint(endpoint)
    client.set_project(project_id)
    client.set_key(api_key)

    databases = Databases(client)
    storage = Storage(client)

    print(f"Provisioning Appwrite resources for project '{project_id}'...")

    ignore_conflict(databases.create, database_id=DATABASE_ID, name="Toonify Database")

    ignore_conflict(
        databases.create_collection,
        database_id=DATABASE_ID,
        collection_id=CREATIONS_COLLECTION_ID,
        name="Creations",
        permissions=[Permission.read(Role.users())],
        document_security=True,
    )
    for key, size in [("userId", 64), ("originalFileId", 64), ("outputFileId", 64), ("style", 64)]:
        ignore_conflict(
            databases.create_string_attribute,
            database_id=DATABASE_ID,
            collection_id=CREATIONS_COLLECTION_ID,
            key=key,
            size=size,
            required=True,
        )
    ignore_conflict(
        databases.create_string_attribute,
        database_id=DATABASE_ID,
        collection_id=CREATIONS_COLLECTION_ID,
        key="previewFileId",
        size=64,
        required=False,
    )
    for key, default in [("edgeIntensity", 70), ("colorVibrance", 80), ("smoothing", 60)]:
        ignore_conflict(
            databases.create_integer_attribute,
            database_id=DATABASE_ID,
            collection_id=CREATIONS_COLLECTION_ID,
            key=key,
            required=False,
            min=0,
            max=100,
            default=default,
        )
    ignore_conflict(
        databases.create_boolean_attribute,
        database_id=DATABASE_ID,
        collection_id=CREATIONS_COLLECTION_ID,
        key="downloadUnlocked",
        required=True,
        default=False,
    )
    ignore_conflict(
        databases.create_index,
        database_id=DATABASE_ID,
        collection_id=CREATIONS_COLLECTION_ID,
        key="idx_creations_user",
        type="key",
        attributes=["userId"],
    )

    ignore_conflict(
        databases.create_collection,
        database_id=DATABASE_ID,
        collection_id=TRANSACTIONS_COLLECTION_ID,
        name="Transactions",
        permissions=[Permission.read(Role.users())],
        document_security=True,
    )
    for key in ["userId", "creationId", "transactionId", "orderId"]:
        ignore_conflict(
            databases.create_string_attribute,
            database_id=DATABASE_ID,
            collection_id=TRANSACTIONS_COLLECTION_ID,
            key=key,
            size=64,
            required=True,
        )
    ignore_conflict(
        databases.create_string_attribute,
        database_id=DATABASE_ID,
        collection_id=TRANSACTIONS_COLLECTION_ID,
        key="status",
        size=32,
        required=True,
    )
    ignore_conflict(
        databases.create_integer_attribute,
        database_id=DATABASE_ID,
        collection_id=TRANSACTIONS_COLLECTION_ID,
        key="amount",
        required=True,
        min=1,
        max=10000000,
    )
    ignore_conflict(
        databases.create_boolean_attribute,
        database_id=DATABASE_ID,
        collection_id=TRANSACTIONS_COLLECTION_ID,
        key="downloadAccess",
        required=True,
        default=True,
    )
    ignore_conflict(
        databases.create_index,
        database_id=DATABASE_ID,
        collection_id=TRANSACTIONS_COLLECTION_ID,
        key="idx_transactions_user",
        type="key",
        attributes=["userId"],
    )

    ignore_conflict(
        storage.create_bucket,
        bucket_id=BUCKET_ID,
        name="Toonify Images",
        permissions=[Permission.create(Role.users()), Permission.read(Role.users())],
        file_security=True,
        maximum_file_size=10485760,
        allowed_file_extensions=["jpg", "jpeg", "png", "webp"],
    )

    print("Appwrite database, collections, attributes, indexes, and storage bucket are ready!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
