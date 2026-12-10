from fastapi import APIRouter

router = APIRouter(prefix="/api")

@router.get("/helth")
def health() -> dict[str, str]:
    return {"status": "ok"}