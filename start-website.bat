@echo off
cd /d "%~dp0"
title TradeSphere website
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org, install it, then run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo First run: installing. This needs the internet and happens once.
  call npm install
  if errorlevel 1 (
    echo The installation failed. Check your internet connection and run this file again.
    pause
    exit /b 1
  )
)
echo.
echo Website:   http://localhost:3000
echo Dashboard: http://localhost:3000/admin
echo Keep this window open. Close it to stop the website.
echo.
start "" cmd /c "timeout /t 6 >nul & start http://localhost:3000"
call npm run dev
pause
