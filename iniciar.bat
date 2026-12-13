@echo off
cd /d "%~dp0"
start "" http://localhost:3030
node server.js
pause
