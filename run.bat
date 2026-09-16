@echo off
title APEX FAB: From Atoms to AI
echo ========================================================
echo APEX FAB: From Atoms to AI - Local Launcher
echo ========================================================
echo Starting local web server on port 8085...
echo Opening your default browser...
start "" "http://localhost:8085"
python -m http.server 8085
pause
