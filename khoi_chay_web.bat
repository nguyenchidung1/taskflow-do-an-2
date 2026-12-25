@echo off
chcp 65001 >nul
cd /d D:\Do_An_02
echo ==================================================================
echo   KHOI CHAY HE THONG QUAN LY CONG VIEC KANBAN - TASKFLOW (DA2)
echo ==================================================================
echo.
start "" "http://localhost:3000"
node may_chu.js
pause
