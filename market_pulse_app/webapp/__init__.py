from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from webapp.config import CORS_ORIGINS
from webapp.routes.api import router


def create_app() -> FastAPI:
    app = FastAPI(title="App web")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_methods=["*"],
        allow_headers=["*"]
    )

    app.include_router(router)
    return app
