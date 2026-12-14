import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "webapp:create_app",
        factory = True,
        reload = True,
        reload_dirs = ["webapp", "analytics"],
        port = 8000,
    )
