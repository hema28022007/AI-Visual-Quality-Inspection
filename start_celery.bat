@echo off
title AI Visual Quality Inspection - Celery Worker
cd /d "%~dp0"
echo ========================================================
echo   Starting Celery Background Worker (Solo Pool)
echo ========================================================
echo Note: Ensure Redis is running before starting this worker.
call venv\Scripts\activate.bat
celery -A vq_project worker -l info -P solo
pause
