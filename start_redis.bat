@echo off
title AI Visual Quality Inspection - Redis Service
echo ========================================================
echo   Starting Redis In-Memory Service (Port 6379)
echo ========================================================
set REDIS_PATH=%LOCALAPPDATA%\Microsoft\WinGet\Packages\taizod1024.redis-windows-fork_Microsoft.Winget.Source_8wekyb3d8bbwe\redis-server.exe
if exist "%REDIS_PATH%" (
    "%REDIS_PATH%"
) else (
    where redis-server >nul 2>nul
    if %errorlevel%==0 (
        redis-server
    ) else (
        echo [INFO] redis-server.exe was not found on this PC.
        echo Install Redis on Windows via: winget install taizod1024.redis-windows-fork
        echo Note: The web app still processes batches inline if Redis is not running.
    )
)
pause
