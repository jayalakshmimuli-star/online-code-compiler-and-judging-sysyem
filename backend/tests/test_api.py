import sys
import os
import pytest
from fastapi.testclient import TestClient

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../"))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_user_registration_and_login():
    import uuid
    uid = uuid.uuid4().hex[:6]
    username = f"tester_{uid}"
    email = f"{username}@test.com"
    password = "TestPassword123!"

    # 1. Register
    reg_res = client.post("/api/auth/register", json={
        "username": username,
        "email": email,
        "password": password,
        "full_name": "Test User"
    })
    assert reg_res.status_code == 200
    reg_data = reg_res.json()
    assert "access_token" in reg_data
    token = reg_data["access_token"]

    # 2. Login
    login_res = client.post("/api/auth/login", json={
        "email_or_username": username,
        "password": password
    })
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert "access_token" in login_data

    # 3. Get /me
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["username"] == username

def test_problems_api():
    res = client.get("/api/problems")
    assert res.status_code == 200
    data = res.json()
    assert "problems" in data
    assert len(data["problems"]) > 0

    first_prob = data["problems"][0]
    prob_id = first_prob["id"]

    # Get Problem Detail
    detail_res = client.get(f"/api/problems/{prob_id}")
    assert detail_res.status_code == 200
    detail_data = detail_res.json()
    assert detail_data["title"] == first_prob["title"]
    assert "sample_test_cases" in detail_data

def test_leetcode_style_search_and_filtering():
    # 1. Search by problem number (e.g. "1" or "#1" like LeetCode)
    res_id = client.get("/api/problems?search=1")
    assert res_id.status_code == 200
    data_id = res_id.json()
    assert any(p["id"] == 1 for p in data_id["problems"])

    # 2. Search by title keyword (e.g. "two sum")
    res_title = client.get("/api/problems?search=two+sum")
    assert res_title.status_code == 200
    data_title = res_title.json()
    assert any("Two Sum" in p["title"] for p in data_title["problems"])

    # 3. Search multi-word phrase (e.g. "reverse string")
    res_phrase = client.get("/api/problems?search=reverse+string")
    assert res_phrase.status_code == 200
    data_phrase = res_phrase.json()
    assert any("Reverse" in p["title"] for p in data_phrase["problems"])

    # 4. Search by tag name (e.g. "hash table")
    res_tag = client.get("/api/problems?search=hash+table")
    assert res_tag.status_code == 200
    data_tag = res_tag.json()
    assert len(data_tag["problems"]) > 0
    # Every problem returned must either match title/topic or have Hash Table tag
    assert any(
        any("hash" in t["name"].lower() for t in p["tags"]) or "hash" in p["title"].lower()
        for p in data_tag["problems"]
    )

    # 5. Filter by difficulty
    res_diff = client.get("/api/problems?difficulty=easy")
    assert res_diff.status_code == 200
    data_diff = res_diff.json()
    assert len(data_diff["problems"]) > 0
    assert all(p["difficulty"].lower() == "easy" for p in data_diff["problems"])

    # 6. Combined Search + Difficulty Filter
    res_combo = client.get("/api/problems?search=sum&difficulty=easy")
    assert res_combo.status_code == 200
    data_combo = res_combo.json()
    assert len(data_combo["problems"]) > 0
    for p in data_combo["problems"]:
        assert p["difficulty"].lower() == "easy"
        assert "sum" in p["title"].lower() or "sum" in p["topic"].lower()

    # 7. Combined Topic + Difficulty Filter
    res_topic_diff = client.get("/api/problems?topic=arrays&difficulty=medium")
    assert res_topic_diff.status_code == 200
    data_topic_diff = res_topic_diff.json()
    assert len(data_topic_diff["problems"]) > 0
    for p in data_topic_diff["problems"]:
        assert p["difficulty"].lower() == "medium"
        # Check topic or tag matches array
        matches_topic = "array" in p["topic"].lower() or any("array" in t["name"].lower() for t in p["tags"])
        assert matches_topic

def test_code_run_api():
    res = client.post("/api/submissions/run", json={
        "language": "python",
        "source_code": "import sys\nprint('CodeArena Output')",
        "custom_input": ""
    })
    assert res.status_code == 200
    data = res.json()
    assert data["verdict"] == "Success"
    assert "CodeArena Output" in data["stdout"]

def test_ai_hint_api():
    # Login as admin to get auth token
    login_res = client.post("/api/auth/login", json={
        "email_or_username": "admin",
        "password": "Admin123!"
    })
    token = login_res.json()["access_token"]

    res = client.post(
        "/api/ai/hint",
        json={"problem_id": 1, "hint_level": 1},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res.status_code == 200
    assert "content" in res.json()
