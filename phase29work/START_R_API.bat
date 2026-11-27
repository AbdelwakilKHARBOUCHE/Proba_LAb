@echo off
cd /d "%~dp0"
Rscript backend/start-api.R
pause
