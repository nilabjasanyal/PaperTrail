from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.database.session import get_db
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "PaperTrail"
    assert response.json()["version"] == "0.1.0"


def test_health():
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_database_health():
    response = client.get("/api/v1/health/database")

    assert response.status_code == 200
    assert response.json()["connection"] == "successful"


def test_database_unavailable():

    class FailingDatabase:
        def execute(self, *args, **kwargs):
            raise OperationalError(
                "SELECT 1",
                {},
                Exception("Database unavailable"),
            )

    def override_get_db():
        yield FailingDatabase()

    app.dependency_overrides[get_db] = override_get_db

    try:
        response = client.get("/api/v1/health/database")

        assert response.status_code == 503
        assert response.json()["detail"] == ("Database connection failed")

    finally:
        app.dependency_overrides.pop(get_db, None)


def test_openapi_schema():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert response.json()["info"]["title"] == "PaperTrail"


def test_invalid_endpoint():
    response = client.get("/invalid-endpoint")

    assert response.status_code == 404
