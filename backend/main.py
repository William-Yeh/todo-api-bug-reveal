"""Intentionally buggy Todo API for AI-assisted debugging practice.

This file is small on purpose. It is not a production architecture example.
The bugs are placed in common beginner-facing API scenarios so learners can
practice Reproduce → Classify → Inspect → Hypothesize → Fix → Verify.
"""

from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


app = FastAPI(title="Todo API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_PRIORITIES = {"low", "medium", "high"}

# In-memory storage keeps the lab simple. Restart the process or call /reset to clear state.
todos: list[dict[str, Any]] = []
_next_id = 1


class TodoCreate(BaseModel):
    title: str
    completed: bool = False
    priority: str = "medium"


class TodoPatch(BaseModel):
    title: str | None = None
    completed: bool | None = None
    priority: str | None = None


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/reset")
def reset() -> dict[str, str]:
    global _next_id
    todos.clear()
    _next_id = 1
    return {"status": "reset"}


@app.post("/todos", status_code=201)
def create_todo(payload: TodoCreate) -> dict[str, Any]:
    """Create a todo.

    Intentional Bug A:
    Invalid priority values are accepted instead of returning 400.

    Correct behavior should be:
    - If priority is not low / medium / high, return 400 with a clear error.
    """
    global _next_id

    # BUG A: priority validation is missing here.
    todo = {
        "id": _next_id,
        "title": payload.title,
        "completed": payload.completed,
        "priority": payload.priority,
    }
    _next_id += 1
    todos.append(todo)
    return todo


@app.get("/todos")
def list_todos(completed: str | None = None, sort: str | None = None) -> list[dict[str, Any]]:
    """List todos.

    Intentional Bug B:
    completed=true does not filter incomplete todos.

    Intentional Bug D:
    sort=priority uses alphabetical ordering instead of business ordering:
    high → medium → low.
    """
    result = list(todos)

    # BUG B: completed filter is ignored.
    # Correct behavior should parse completed=true/false and filter result.
    _ = completed

    if sort == "priority":
        # BUG D: alphabetical order is wrong for business priority ordering.
        # Correct behavior should use explicit rank: high=0, medium=1, low=2.
        result = sorted(result, key=lambda item: item.get("priority", ""))

    return result


@app.patch("/todos/{todo_id}")
def update_todo(todo_id: int, payload: TodoPatch) -> dict[str, Any]:
    """Partially update a todo.

    Intentional Bug C:
    PATCH with only priority clears title.

    Correct behavior should be:
    - Only fields explicitly provided in the request body should be changed.
    - Missing fields should preserve existing values.
    """
    todo = _find_todo(todo_id)
    data = payload.model_dump()

    # BUG C: missing title becomes None, then gets converted to empty string.
    # This violates PATCH semantics.
    todo["title"] = data.get("title") or ""

    if data.get("completed") is not None:
        todo["completed"] = data["completed"]

    if data.get("priority") is not None:
        # This also intentionally does not validate priority yet.
        todo["priority"] = data["priority"]

    return todo


def _find_todo(todo_id: int) -> dict[str, Any]:
    for todo in todos:
        if todo["id"] == todo_id:
            return todo
    raise HTTPException(status_code=404, detail="Todo not found")
