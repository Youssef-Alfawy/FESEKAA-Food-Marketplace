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
start "FESEKAA Backend" /D "%~dp0backend" cmd /k npm.cmd start
timeout /t 5 /nobreak >nul
start "" "http://localhost:5000"
endlocal
