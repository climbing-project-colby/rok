"""The worker's entry point: a FastAPI app, plus how Modal runs it.

Locally:  uv run uvicorn app:web --reload
On Modal: uv run modal serve app.py   (needs a Modal account: `uv run modal setup` once)

The worker returns data and the app draws it (rule 3). Jobs arrive in step 18.
"""

import modal
from fastapi import FastAPI

web = FastAPI(title="Rok worker")


@web.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


# No ML libraries yet: each model step adds what it needs.
image = (
    modal.Image.debian_slim(python_version="3.12")
    .uv_sync(extra_options="--no-dev")
    .add_local_python_source("body", "beta", "coach", "ghost", "holds", "pose", "technique")
)

app = modal.App("rok-worker", image=image)


@app.function()
@modal.asgi_app()
def fastapi_app() -> FastAPI:
    return web
