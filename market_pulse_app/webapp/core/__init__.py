from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from webapp.core.config import CORS_ORIGIN_REGEX, CORS_ORIGINS
from webapp.routes import router
from webapp.spa import mount_spa


def create_app() -> FastAPI:
    app = FastAPI(title="App web")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_origin_regex=CORS_ORIGIN_REGEX,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(router)
    mount_spa(app)
    return app
