@echo off
title ForensicAI Launcher
cd /d "%~dp0"

echo ===================================
echo       Starting ForensicAI
echo ===================================

start "ForensicAI Backend" cmd /k "cd /d backend && npm.cmd run dev"

start "ForensicAI Engine" cmd /k "cd /d forensic-engine && .venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload"

start "ForensicAI Frontend" cmd /k "cd /d frontend && npm.cmd run dev -- --port 5173 --strictPort"

timeout /t 10 /nobreak >nul

start "" "http://localhost:5173"
