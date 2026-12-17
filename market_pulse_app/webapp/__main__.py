import os

import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "webapp:create_app",
        factory=True,
        reload=True,
        reload_dirs=["webapp", "analytics"],
        host=os.environ.get("HOST", "0.0.0.0"),
        port=int(os.environ.get("PORT", "8000")),
    )
