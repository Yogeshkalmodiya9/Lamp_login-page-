@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>nul
if %errorlevel% neq 0 (
  start "" "%~dp0index.html"
  exit /b
)

start "" http://127.0.0.1:5173
python -m http.server 5173 --bind 127.0.0.1
