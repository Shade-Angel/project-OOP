"""REST API, агрегирует доменные роутеры"""

from fastapi import APIRouter

from webapp.routes import assets, health, market, reports, watchlist

router = APIRouter()
router.include_router(health.router)
router.include_router(assets.router)
router.include_router(market.router)
router.include_router(watchlist.router)
router.include_router(reports.router)
