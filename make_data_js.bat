@echo off
cd /d "%~dp0"
echo Rebuilding data\*.js from data\*.json ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\make_data_js.ps1"
pause
