@echo off
cd /d "%~dp0"
call npm install
call npm install-scripts approve esbuild
call npm rebuild esbuild
call npm run dev
pause
