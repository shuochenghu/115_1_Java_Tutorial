@echo off
cd /d "%~dp0"
python -B app.py --open-teacher
if errorlevel 1 pause
