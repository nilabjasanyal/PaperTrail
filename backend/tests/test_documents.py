from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete

from app.database.session import SessionLocal
from app.main import app
from app.models import Document, DocumentVersion

client = TestClient(app)

BASE_URL = "/api/v1/documents"


@pytest.fixture
def document():
    response = client.post(
        f"{BASE_URL}/upload",
        files={
            "file": (
                f"test_{uuid4().hex}.md",
                b"# Test Document\n\nDatabase: MongoDB",
                "text/markdown",
            )
        },
        data={"title": "API Test Document"},
    )

    assert response.status_code == 201

    data = response.json()
    document_id = data["id"]

    yield data

    with SessionLocal() as db:
        db.execute(
            delete(DocumentVersion).where(DocumentVersion.document_id == document_id)
        )

        db.execute(delete(Document).where(Document.id == document_id))

        db.commit()


def test_upload_document(document):
    assert document["current_version"] == 1
    assert document["file_type"] == "markdown"
    assert document["latest_version"]["source"] == "upload"
    assert len(document["latest_version"]["content_hash"]) == 64


def test_list_documents(document):
    response = client.get(BASE_URL)

    assert response.status_code == 200

    ids = [item["id"] for item in response.json()["items"]]

    assert document["id"] in ids


def test_retrieve_document(document):
    response = client.get(f"{BASE_URL}/{document['id']}")

    assert response.status_code == 200
    assert response.json()["current_version"] == 1


def test_update_document(document):
    response = client.put(
        f"{BASE_URL}/{document['id']}",
        json={
            "content": "Database: PostgreSQL",
            "base_version": 1,
            "change_summary": "Database migration",
        },
    )

    assert response.status_code == 200
    assert response.json()["current_version"] == 2
    assert response.json()["latest_version"]["source"] == "manual"


def test_version_conflict(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.put(
        url,
        json={
            "content": "Database: PostgreSQL",
            "base_version": 1,
        },
    )

    assert response.status_code == 200

    response = client.put(
        url,
        json={
            "content": "Database: MySQL",
            "base_version": 1,
        },
    )

    assert response.status_code == 409
    assert response.json()["detail"]["current_version"] == 2


def test_duplicate_content(document):
    response = client.put(
        f"{BASE_URL}/{document['id']}",
        json={
            "content": document["latest_version"]["content"],
            "base_version": 1,
        },
    )

    assert response.status_code == 200
    assert response.json()["current_version"] == 1


def test_version_history(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.put(
        url,
        json={
            "content": "Database: PostgreSQL",
            "base_version": 1,
        },
    )

    assert response.status_code == 200

    response = client.get(f"{url}/versions")

    assert response.status_code == 200
    assert response.json()["total"] == 2

    versions = response.json()["items"]

    assert versions[0]["version_number"] == 2
    assert versions[1]["version_number"] == 1


def test_retrieve_old_version(document):
    response = client.get(f"{BASE_URL}/{document['id']}/versions/1")

    assert response.status_code == 200
    assert response.json()["content"] == (document["latest_version"]["content"])


def test_restore_version(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.put(
        url,
        json={
            "content": "Database: PostgreSQL",
            "base_version": 1,
        },
    )

    assert response.status_code == 200

    response = client.post(
        f"{url}/restore/1",
        json={"base_version": 2},
    )

    assert response.status_code == 200

    restored = response.json()

    assert restored["current_version"] == 3
    assert restored["latest_version"]["source"] == "restore"
    assert (
        restored["latest_version"]["content"] == (document["latest_version"]["content"])
    )

    assert (
        restored["latest_version"]["restored_from_version_id"]
        == (document["latest_version"]["id"])
    )


def test_archive_document(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.post(f"{url}/archive")

    assert response.status_code == 200
    assert response.json()["is_archived"] is True

    response = client.get(BASE_URL)

    ids = [item["id"] for item in response.json()["items"]]

    assert document["id"] not in ids

    response = client.get(
        BASE_URL,
        params={"include_archived": True},
    )

    ids = [item["id"] for item in response.json()["items"]]

    assert document["id"] in ids


def test_archived_document_cannot_be_updated(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.post(f"{url}/archive")

    assert response.status_code == 200

    response = client.put(
        url,
        json={
            "content": "Updated content",
            "base_version": 1,
        },
    )

    assert response.status_code == 409


def test_document_not_found():
    response = client.get(f"{BASE_URL}/{uuid4()}")

    assert response.status_code == 404


def test_version_not_found(document):
    response = client.get(f"{BASE_URL}/{document['id']}/versions/999")

    assert response.status_code == 404


def test_invalid_file_type():
    response = client.post(
        f"{BASE_URL}/upload",
        files={
            "file": (
                "invalid.exe",
                b"Invalid document",
                "application/octet-stream",
            )
        },
    )

    assert response.status_code == 400


def test_empty_document():
    response = client.post(
        f"{BASE_URL}/upload",
        files={
            "file": (
                "empty.md",
                b"",
                "text/markdown",
            )
        },
    )

    assert response.status_code == 400


def test_invalid_base_version(document):
    response = client.put(
        f"{BASE_URL}/{document['id']}",
        json={
            "content": "Updated content",
            "base_version": 0,
        },
    )

    assert response.status_code == 422


def test_invalid_encoding():
    response = client.post(
        f"{BASE_URL}/upload",
        files={
            "file": (
                "invalid.txt",
                b"\xff\xfe\xff",
                "text/plain",
            )
        },
    )

    assert response.status_code == 400


def test_unarchive_document(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.post(f"{url}/archive")
    assert response.status_code == 200
    assert response.json()["is_archived"] is True

    response = client.post(f"{url}/unarchive")
    assert response.status_code == 200
    assert response.json()["is_archived"] is False

    response = client.get(BASE_URL)
    assert response.status_code == 200

    ids = [item["id"] for item in response.json()["items"]]
    assert document["id"] in ids


def test_unarchive_preserves_versions(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.put(
        url,
        json={
            "content": "Database: PostgreSQL",
            "base_version": 1,
        },
    )
    assert response.status_code == 200

    before = client.get(f"{url}/versions").json()

    assert client.post(f"{url}/archive").status_code == 200
    assert client.post(f"{url}/unarchive").status_code == 200

    after = client.get(f"{url}/versions").json()

    assert before == after
    assert after["total"] == 2


def test_unarchived_document_can_be_updated(document):
    url = f"{BASE_URL}/{document['id']}"

    assert client.post(f"{url}/archive").status_code == 200
    assert client.post(f"{url}/unarchive").status_code == 200

    response = client.put(
        url,
        json={
            "content": "Updated after unarchiving",
            "base_version": 1,
        },
    )

    assert response.status_code == 200
    assert response.json()["current_version"] == 2


def test_unarchive_active_document(document):
    url = f"{BASE_URL}/{document['id']}"

    response = client.post(f"{url}/unarchive")

    assert response.status_code == 200
    assert response.json()["is_archived"] is False
    assert response.json()["current_version"] == 1


def test_unarchive_document_not_found():
    response = client.post(f"{BASE_URL}/{uuid4()}/unarchive")

    assert response.status_code == 404
