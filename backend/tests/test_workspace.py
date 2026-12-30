from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete

from app.database.session import SessionLocal
from app.main import app
from app.models import Document, DocumentVersion

client = TestClient(app)
DOCS = "/api/v1/documents"
HISTORY = "/api/v1/history"
STATS = "/api/v1/dashboard/stats"


def read_json(path, **kwargs):
    response = client.get(path, **kwargs)
    assert response.status_code == 200
    return response.json()


@pytest.fixture
def workspace_documents():
    token = f"workspace-{uuid4().hex}"
    baseline = read_json(STATS)
    ids = []
    try:
        for name in ("active", "archived"):
            response = client.post(
                f"{DOCS}/upload",
                files={"file": (f"{token}-{name}.md", b"# Original", "text/markdown")},
                data={"title": f"{token} {name}"},
            )
            assert response.status_code == 201
            ids.append(response.json()["id"])

        first, second = ids
        response = client.put(
            f"{DOCS}/{first}",
            json={
                "content": "# Updated",
                "base_version": 1,
                "change_summary": "Revised workspace requirements",
            },
        )
        assert response.status_code == 200
        response = client.post(
            f"{DOCS}/{first}/restore/1",
            json={"base_version": 2, "change_summary": "Restored original"},
        )
        assert response.status_code == 200
        assert response.json()["current_version"] == 3
        assert client.post(f"{DOCS}/{second}/archive").status_code == 200
        yield token, first, second, baseline
    finally:
        if ids:
            uuid_ids = [UUID(value) for value in ids]
            with SessionLocal() as db:
                db.execute(
                    delete(DocumentVersion).where(
                        DocumentVersion.document_id.in_(uuid_ids)
                    )
                )
                db.execute(delete(Document).where(Document.id.in_(uuid_ids)))
                db.commit()


def test_history_versions_and_restoration(workspace_documents):
    token, first, second, _ = workspace_documents
    result = read_json(HISTORY, params={"search": token.upper()})
    assert result["total"] == 4
    entries = result["items"]
    assert {item["document_id"] for item in entries} == {first, second}
    active = [item for item in entries if item["document_id"] == first]
    assert [item["version_number"] for item in active] == [3, 2, 1]
    assert active[0]["restored_from_version_number"] == 1
    assert active[0]["source"] == "restore"
    assert all(item["current_version"] == 3 for item in active)
    assert all("content" not in item for item in entries)


def test_history_search_and_filter(workspace_documents):
    token, first, _, _ = workspace_documents
    result = read_json(HISTORY, params={"search": token, "include_archived": False})
    assert result["total"] == 3
    assert all(not item["is_archived"] for item in result["items"])
    result = read_json(HISTORY, params={"search": token, "source": "manual"})
    assert result["total"] == 1
    assert result["items"][0]["version_number"] == 2
    result = read_json(
        HISTORY,
        params={"search": "Revised workspace requirements", "document_id": first},
    )
    assert result["total"] == 1
    assert result["items"][0]["source"] == "manual"


def test_history_pagination_and_order(workspace_documents):
    token, _, _, _ = workspace_documents
    params = {"search": token, "limit": 2, "sort": "oldest"}
    first_page = read_json(HISTORY, params=params)
    second_page = read_json(HISTORY, params={**params, "offset": 2})
    assert first_page["total"] == second_page["total"] == 4
    ids = [row["id"] for row in first_page["items"] + second_page["items"]]
    assert len(set(ids)) == 4
    newest = read_json(HISTORY, params={"search": token, "sort": "newest"})
    assert [row["id"] for row in newest["items"]] == ids[::-1]
    empty = read_json(HISTORY, params={**params, "offset": 4})
    assert empty == {"items": [], "total": 4}


def test_workspace_stats(workspace_documents):
    _, _, second, baseline = workspace_documents
    stats = read_json(STATS)
    assert stats["active_documents"] == baseline["active_documents"] + 1
    assert stats["archived_documents"] == baseline["archived_documents"] + 1
    assert stats["total_versions"] == baseline["total_versions"] + 4
    assert stats["restored_versions"] == baseline["restored_versions"] + 1

    assert client.post(f"{DOCS}/{second}/unarchive").status_code == 200
    updated = read_json(STATS)
    assert updated["active_documents"] == stats["active_documents"] + 1
    assert updated["archived_documents"] == stats["archived_documents"] - 1
    assert updated["total_versions"] == stats["total_versions"]
    assert updated["restored_versions"] == stats["restored_versions"]


@pytest.mark.parametrize(
    "params",
    [
        {"limit": 0},
        {"limit": 101},
        {"offset": -1},
        {"source": "unknown"},
        {"sort": "unknown"},
    ],
)
def test_history_invalid_filters(params):
    assert client.get(HISTORY, params=params).status_code == 422
