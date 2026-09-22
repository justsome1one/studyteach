import pytest
import os
import sys

# Ensure backend directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app.config import get_settings
from app.services.telegram_auth import generate_test_init_data
from app.models.teacher import Teacher
from app.models.user import User

from sqlalchemy.pool import StaticPool

# Test database in memory with StaticPool to retain tables across sessions
TEST_DB_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DB_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

TEST_BOT_TOKEN = "123456789:ABCdefGHI-TestBotTokenForStudyTeach"
ADMIN_TELEGRAM_ID = 777888999
STUDENT_TELEGRAM_ID = 111222333


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

# Configure settings for test
settings = get_settings()
settings.BOT_TOKEN = TEST_BOT_TOKEN
settings.ADMIN_TELEGRAM_IDS = str(ADMIN_TELEGRAM_ID)
settings.ENVIRONMENT = "test"

client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()

    # Pre-seed test teachers
    t1 = Teacher(
        name="Aziz Rakhimov",
        username="aziz_math",
        telegram_username="aziz_math",
        subject="Mathematics",
        description="Math teacher with 5 years experience",
        price_per_hour=50000,
        currency="UZS",
        rating=4.9,
        rating_count=20,
        is_published=True,
    )
    t2 = Teacher(
        name="Madina Karimova",
        username="madina_ielts",
        telegram_username="madina_ielts",
        subject="English",
        description="IELTS instructor CELTA holder",
        price_per_hour=60000,
        currency="UZS",
        rating=5.0,
        rating_count=35,
        is_published=True,
    )
    t3 = Teacher(
        name="Farrukh Shodiev",
        username="farrukh_ai",
        telegram_username="farrukh_ai",
        subject="Computer Science",
        description="Machine Learning draft profile",
        price_per_hour=80000,
        currency="UZS",
        rating=5.0,
        rating_count=3,
        is_published=False,  # Unpublished
    )
    db.add_all([t1, t2, t3])
    db.commit()
    db.close()

    yield

    Base.metadata.drop_all(bind=test_engine)


def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "healthy"}


def test_telegram_auth_student_valid_hmac():
    user_payload = {
        "id": STUDENT_TELEGRAM_ID,
        "first_name": "TestStudent",
        "last_name": "User",
        "username": "test_student",
    }
    init_data = generate_test_init_data(user_payload, TEST_BOT_TOKEN)

    res = client.post("/api/auth/telegram", json={"init_data": init_data})
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["telegram_id"] == STUDENT_TELEGRAM_ID
    assert data["user"]["role"] == "student"

    token = data["access_token"]
    # Verify /api/me
    me_res = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["telegram_id"] == STUDENT_TELEGRAM_ID


def test_telegram_auth_admin_role():
    user_payload = {
        "id": ADMIN_TELEGRAM_ID,
        "first_name": "TestAdmin",
        "last_name": "Supervisor",
        "username": "test_admin",
    }
    init_data = generate_test_init_data(user_payload, TEST_BOT_TOKEN)

    res = client.post("/api/auth/telegram", json={"init_data": init_data})
    assert res.status_code == 200
    data = res.json()
    assert data["user"]["role"] == "admin"


def test_telegram_auth_tampered_rejected():
    user_payload = {"id": 12345, "first_name": "Hacker"}
    valid_data = generate_test_init_data(user_payload, TEST_BOT_TOKEN)
    # Tamper with the data
    tampered_data = valid_data.replace("12345", "99999")

    res = client.post("/api/auth/telegram", json={"init_data": tampered_data})
    assert res.status_code == 401


def test_public_teachers_visibility():
    # Only published teachers should appear for public
    res = client.get("/api/teachers")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] == 2
    names = [t["name"] for t in data["items"]]
    assert "Aziz Rakhimov" in names
    assert "Madina Karimova" in names
    assert "Farrukh Shodiev" not in names


def test_public_teachers_filter_and_search():
    # Filter by subject
    res = client.get("/api/teachers?subject=English")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] == 1
    assert data["items"][0]["subject"] == "English"

    # Search by query
    res = client.get("/api/teachers?search=aziz")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] == 1
    assert data["items"][0]["name"] == "Aziz Rakhimov"


def test_unpublished_teacher_detail_hidden():
    # ID 3 is Farrukh (unpublished)
    res = client.get("/api/teachers/3")
    assert res.status_code == 404


def test_admin_endpoints_forbidden_for_student():
    # Student login
    user_payload = {"id": STUDENT_TELEGRAM_ID, "first_name": "Student"}
    init_data = generate_test_init_data(user_payload, TEST_BOT_TOKEN)
    token = client.post("/api/auth/telegram", json={"init_data": init_data}).json()["access_token"]

    res = client.get("/api/admin/teachers", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 403
    assert "Admin privilege required" in res.json()["detail"]


def test_admin_crud_workflow():
    # Admin login
    admin_payload = {"id": ADMIN_TELEGRAM_ID, "first_name": "Admin"}
    init_data = generate_test_init_data(admin_payload, TEST_BOT_TOKEN)
    token = client.post("/api/auth/telegram", json={"init_data": init_data}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Admin can list all teachers, including unpublished
    res = client.get("/api/admin/teachers", headers=headers)
    assert res.status_code == 200
    body = res.json()
    assert body["stats"]["total"] == 3
    assert body["stats"]["published"] == 2
    assert body["stats"]["unpublished"] == 1

    # 2. Admin can create a teacher
    new_tutor = {
        "name": "Bekzod Umarov",
        "telegram_username": "bekzod_phys",
        "subject": "Physics",
        "description": "Physics teacher for olympiads",
        "price_per_hour": 45000,
        "currency": "UZS",
        "rating": 4.8,
        "rating_count": 10,
        "is_published": True,
    }
    create_res = client.post("/api/admin/teachers", json=new_tutor, headers=headers)
    assert create_res.status_code == 201
    created_id = create_res.json()["id"]

    # 3. Admin can update teacher
    update_res = client.put(
        f"/api/admin/teachers/{created_id}",
        json={"price_per_hour": 48000, "description": "Updated description with more details"},
        headers=headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["price_per_hour"] == 48000

    # 4. Admin can unpublish and publish
    unpub_res = client.post(f"/api/admin/teachers/{created_id}/unpublish", headers=headers)
    assert unpub_res.status_code == 200
    assert unpub_res.json()["is_published"] is False

    pub_res = client.post(f"/api/admin/teachers/{created_id}/publish", headers=headers)
    assert pub_res.status_code == 200
    assert pub_res.json()["is_published"] is True

    # 5. Admin can delete teacher
    del_res = client.delete(f"/api/admin/teachers/{created_id}", headers=headers)
    assert del_res.status_code == 200

    # Confirm deletion
    get_res = client.get(f"/api/teachers/{created_id}")
    assert get_res.status_code == 404
