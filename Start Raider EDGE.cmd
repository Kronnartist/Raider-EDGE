@echo off
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)" 2>nul
if errorlevel 1 (
 echo Install Node.js 24 or newer from https://nodejs.org/ and reopen this file.
 pause
 exit /b 1
)
node -e "fetch('http://127.0.0.1:8793/widget').catch(()=>process.exit(1))"
if errorlevel 1 start "Raider EDGE" /min node server.cjs
timeout /t 1 /nobreak >nul
start "" http://127.0.0.1:8793/widget
