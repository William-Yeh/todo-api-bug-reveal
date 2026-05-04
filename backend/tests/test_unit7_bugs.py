"""Expected behavior tests for Todo API bugs.

These tests describe the behavior learners should eventually reach. The initial
backend is intentionally buggy, so some tests should fail before debugging.
"""

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def setup_function():
    client.post("/reset")


def test_bug_a_create_todo_rejects_invalid_priority():
    response = client.post(
        "/todos",
        json={"title": "Buy milk", "priority": "urgent"},
    )

    assert response.status_code == 400
    assert "priority" in response.text.lower()


def test_bug_b_completed_true_returns_only_completed_todos():
    client.post("/todos", json={"title": "Done task", "completed": True, "priority": "medium"})
    client.post("/todos", json={"title": "Pending task", "completed": False, "priority": "low"})

    response = client.get("/todos?completed=true")

    assert response.status_code == 200
    todos = response.json()
    assert todos
    assert all(todo["completed"] is True for todo in todos)


def test_bug_c_patch_priority_preserves_title():
    created = client.post(
        "/todos",
        json={"title": "Keep this title", "completed": False, "priority": "low"},
    ).json()

    response = client.patch(f"/todos/{created['id']}", json={"priority": "high"})

    assert response.status_code == 200
    updated = response.json()
    assert updated["priority"] == "high"
    assert updated["title"] == "Keep this title"


def test_bug_d_sort_priority_uses_business_order():
    client.post("/todos", json={"title": "Low priority task", "priority": "low"})
    client.post("/todos", json={"title": "High priority task", "priority": "high"})
    client.post("/todos", json={"title": "Medium priority task", "priority": "medium"})

    response = client.get("/todos?sort=priority")

    assert response.status_code == 200
    priorities = [todo["priority"] for todo in response.json()]
    assert priorities == ["high", "medium", "low"]
