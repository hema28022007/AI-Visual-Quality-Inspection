@echo off
title AI Visual Quality Inspection - Automated Test Suite
cd /d "%~dp0"
echo ========================================================
echo   Running Automated Test Suite
echo ========================================================
call venv\Scripts\activate.bat
python manage.py test quality_inspection --noinput -v 2
pause
