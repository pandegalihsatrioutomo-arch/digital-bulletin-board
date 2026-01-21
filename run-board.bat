@echo off
title Digital Bulletin Board

REM === SET ROOT PROJECT (WAJIB) ===
cd /d C:\ProtoProject\digital-bulletin-board

REM === Backend ===
start "Backend" cmd /k "cd backend && node index.js"

REM === Frontend (SPA mode) ===
start "Frontend" cmd /k "npx serve -s dist -l 4173"

REM === Open Browser ===
timeout /t 4 > nul
start http://localhost:4173

exit
