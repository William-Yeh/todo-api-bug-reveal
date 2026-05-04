#!/usr/bin/env -S uv run --script
"""Run the Todo API with uv.

Usage:
    ./run_api.py
    uv run run_api.py
"""

import uvicorn

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
