@echo off
setlocal

if not exist "%~dp0backend\node_modules" (
  echo First run: installing backend packages...
  cd /d "%~dp0backend"
  call npm.cmd install
  if errorlevel 1 (
    echo Installation failed. Please check the error above.
    pause
    exit /b 1
  )
)

echo Starting FESEKAA Backend...
start "FESEKAA Backend" /D "%~dp0backend" cmd /k "npm.cmd start"

echo Waiting for FESEKAA API and database to become ready...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ready = $false; for ($i = 0; $i -lt 60; $i++) { try { $health = Invoke-RestMethod -Uri 'http://localhost:5000/api/health' -TimeoutSec 2; if ($health.ok -eq $true -and $health.dbConnected -eq $true) { $ready = $true; break } } catch { }; Start-Sleep -Seconds 1 }; if ($ready) { exit 0 } else { exit 1 }"

if errorlevel 1 goto server_timeout

echo FESEKAA is ready! Opening the website...
start "" "http://localhost:5000"
goto finish

:server_timeout
echo.
echo ERROR: FESEKAA did not become ready within 60 seconds.
echo Check the backend window and make sure MongoDB is running.
pause

:finish
endlocal
