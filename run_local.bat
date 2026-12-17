@echo off
cd /d "%~dp0market_pulse_app"
docker compose up -d
venv\Scripts\python.exe -m webapp.cli.import_dataset
venv\Scripts\python.exe -m webapp
