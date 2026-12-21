"""Scheduled Appwrite Function to delete unpaid previews older than N days."""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone

from appwrite.client import Client
from appwrite.query import Query
from appwrite.services.databases import Databases
from appwrite.services.storage import Storage


def _field(obj, key: str, default=None):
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
    return getattr(obj, key.lstrip("$"), default)


def _delete_file_safe(storage: Storage, bucket_id: str, file_id: str | None) -> bool:
    if not file_id:
        return False
    try:
        storage.delete_file(bucket_id=bucket_id, file_id=file_id)
        return True
    except Exception:
        return False


def main(context):
    """Delete unpaid creations and their storage files older than CLEANUP_DAYS."""
    headers = {str(k).lower(): str(v) for k, v in (getattr(context.req, "headers", None) or {}).items()}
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
    api_key = os.environ.get("APPWRITE_API_KEY") or headers.get("x-appwrite-key") or ""

    if not project_id or not api_key:
        return context.res.json({"error": "Missing project_id or api_key."}, 500)

    database_id = os.environ.get("APPWRITE_DATABASE_ID", "toonify_db")
    collection_id = os.environ.get("APPWRITE_CREATIONS_COLLECTION_ID", "creations")
    bucket_id = os.environ.get("APPWRITE_BUCKET_ID", "toonify_images")
    cleanup_days = max(1, int(os.environ.get("CLEANUP_DAYS", "7")))

    cutoff_dt = datetime.now(timezone.utc) - timedelta(days=cleanup_days)
    cutoff_iso = cutoff_dt.isoformat()

    client = Client()
    client.set_endpoint(endpoint)
    client.set_project(project_id)
    client.set_key(api_key)

    databases = Databases(client)
    storage = Storage(client)

    deleted_creations = 0
    deleted_files = 0

    result = databases.list_documents(
        database_id=database_id,
        collection_id=collection_id,
        queries=[
            Query.equal("downloadUnlocked", False),
            Query.less_than("$createdAt", cutoff_iso),
            Query.limit(100),
        ],
    )
    docs = _field(result, "documents", []) or []

    for doc in docs:
        doc_id = _field(doc, "$id")
        preview_id = _field(doc, "previewFileId")
        output_id = _field(doc, "outputFileId")
        original_id = _field(doc, "originalFileId")

        if _delete_file_safe(storage, bucket_id, preview_id):
            deleted_files += 1
        if output_id and output_id != preview_id and _delete_file_safe(storage, bucket_id, output_id):
            deleted_files += 1

        if original_id:
            refs = databases.list_documents(
                database_id=database_id,
                collection_id=collection_id,
                queries=[Query.equal("originalFileId", original_id), Query.limit(2)],
            )
            ref_docs = _field(refs, "documents", []) or []
            if len(ref_docs) <= 1 and _delete_file_safe(storage, bucket_id, original_id):
                deleted_files += 1

        if doc_id:
            databases.delete_document(
                database_id=database_id,
                collection_id=collection_id,
                document_id=doc_id,
            )
            deleted_creations += 1

    context.log(
        f"Cleanup complete: deleted {deleted_creations} unpaid creations and {deleted_files} files."
    )
    return context.res.json(
        {
            "status": "ok",
            "deletedCreations": deleted_creations,
            "deletedFiles": deleted_files,
            "cutoff": cutoff_iso,
        },
        200,
    )
