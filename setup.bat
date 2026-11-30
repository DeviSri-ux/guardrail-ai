@echo off
setlocal
echo Running GuardRail AI Automated Setup...
call npm install
if %errorlevel% neq 0 exit /b %errorlevel%
node scripts\setup.js
if %errorlevel% neq 0 exit /b %errorlevel%
echo.
echo GuardRail AI setup succeeded. Start both services with: npm run dev
endlocal
