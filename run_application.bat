@echo off
title AI Visual Quality Inspection - Server
cd /d "%~dp0"
echo ========================================================
echo   AI Visual Quality Inspection - Web Server
echo ========================================================

if not exist "venv\Scripts\python.exe" (
    echo [ERROR] Virtual environment not found at venv\Scripts\python.exe
    echo Run: python -m venv venv ^&^& venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)

call venv\Scripts\activate.bat

echo Applying database migrations...
python manage.py migrate --noinput
if errorlevel 1 (
    echo [ERROR] Database migration failed.
    pause
    exit /b 1
)

python -c "import os, django; os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'vq_project.settings'); django.setup(); from django.contrib.auth.models import User; exit(0 if User.objects.exists() else 1)" >nul 2>nul
if errorlevel 1 (
    echo No user accounts found. Seeding initial product and role accounts...
    python manage.py seed_data
)

echo.
echo Starting Django Web Server at http://127.0.0.1:8080/ ...
echo Press Ctrl+C in this window to stop the server.
echo.
python manage.py runserver 127.0.0.1:8080
pause
