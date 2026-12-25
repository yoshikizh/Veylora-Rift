@echo off
cd /d "%~dp0.."
node tools/preview.mjs --lan
if errorlevel 1 pause
