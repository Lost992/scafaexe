@echo off
setlocal
title SCADA Linker - PM2 Tool

set "arg1=%~1"
if not "%arg1%"=="keepopen" (
  start "SCADA Linker - PM2 Tool" cmd /k "%~f0" keepopen
  exit /b 0
)

cd /d "%~dp0"
echo SCADA Linker - PM2 Tool. Working dir: %CD%
echo;

if not exist "ecosystem.config.cjs" goto no_ecosystem
goto ecosystem_ok
:no_ecosystem
echo Error: ecosystem.config.cjs not found. Run this from the bin folder.
goto end
:ecosystem_ok

where node >nul 2>nul
if errorlevel 1 goto no_node
goto node_ok
:no_node
echo Node.js not found. Install from https://nodejs.org
goto end
:node_ok

set "PM2=npx --yes pm2"

if not exist "..\api\.venv\Scripts\python.exe" goto install_deps
if not exist "..\webapp\frontend\node_modules" goto install_frontend_deps
goto menu
:install_frontend_deps
echo Frontend node_modules not found. Installing...
cd /d "%~dp0\..\webapp\frontend"
call npm install
cd /d "%~dp0"
echo Done.
echo;
goto menu
:install_deps
echo API venv not found. Installing dependencies automatically...
cd /d "%~dp0\.."
if not exist "api\.venv\Scripts\python.exe" goto create_venv
goto do_pip
:create_venv
echo Creating api\.venv ...
python -m venv api\.venv
if errorlevel 1 goto venv_fail
:do_pip
echo Installing api\requirements.txt ...
api\.venv\Scripts\python.exe -m pip install --no-cache-dir -r api\requirements.txt -q
if errorlevel 1 goto pip_fail
echo Installing deps for service-readtag - requests pytz ...
api\.venv\Scripts\python.exe -m pip install --no-cache-dir requests pytz -q
if errorlevel 1 goto pip_fail
cd /d "%~dp0"
echo Done. You can start services now.
echo;
goto menu
:venv_fail
echo Failed. Is Python installed? Try: py -m venv api\.venv
cd /d "%~dp0"
goto end
:pip_fail
echo Pip install failed.
cd /d "%~dp0"
goto end

:menu
echo;
echo  === Start ===
echo  [1] Start all - service-readtag webapp-api webbackoffice frontend
echo  [2] Start service-readtag only
echo  [3] Start webapp-api only (port 5000)
echo  [4] Start webbackoffice only (port 5001)
echo  [5] Start frontend only (port 8081)
echo  === Stop ===
echo  [6] Stop all
echo  [7] Stop service-readtag only
echo  [8] Stop webapp-api only
echo  [9] Stop webbackoffice only
echo  [10] Stop frontend only
echo  === PM2 ===
echo  [S] Status / Debug
echo  [M] Monitor (real-time CPU/memory, q to quit)
echo  [L] Logs (stream, Ctrl+C to exit)
echo  [R] Restart all
echo  [0] Exit
echo;
set "choice="
set /p choice="Choice: "

if "%choice%"=="" goto menu
if /i "%choice%"=="0" goto end
if /i "%choice%"=="1" goto do_start_all
if /i "%choice%"=="2" goto do_start_readtag
if /i "%choice%"=="3" goto do_start_api
if /i "%choice%"=="4" goto do_start_backoffice
if /i "%choice%"=="5" goto do_start_frontend
if /i "%choice%"=="6" goto do_stop_all
if /i "%choice%"=="7" goto do_stop_readtag
if /i "%choice%"=="8" goto do_stop_api
if /i "%choice%"=="9" goto do_stop_backoffice
if /i "%choice%"=="10" goto do_stop_frontend
if /i "%choice%"=="S" goto debug
if /i "%choice%"=="M" goto do_monitor
if /i "%choice%"=="L" goto do_logs
if /i "%choice%"=="R" goto do_restart_all
echo Invalid choice. Try again.
goto menu

:do_start_all
echo Starting all...
call %PM2% delete service-readtag webapp-api webbackoffice frontend 2>nul
call %PM2% start ecosystem.config.cjs
goto done
:do_start_readtag
echo Starting service-readtag...
call %PM2% delete service-readtag 2>nul
call %PM2% start ecosystem.config.cjs --only service-readtag
goto done
:do_start_api
echo Starting webapp-api (port 5000)...
call %PM2% delete webapp-api 2>nul
call %PM2% start ecosystem.config.cjs --only webapp-api
goto done
:do_start_backoffice
echo Starting webbackoffice (port 5001)...
call %PM2% delete webbackoffice 2>nul
call %PM2% start ecosystem.config.cjs --only webbackoffice
goto done
:do_start_frontend
echo Starting frontend (port 8081)...
call %PM2% delete frontend 2>nul
call %PM2% start ecosystem.config.cjs --only frontend
goto done

:do_stop_all
echo Stopping all...
call %PM2% delete service-readtag webapp-api webbackoffice frontend 2>nul
goto done
:do_stop_readtag
call %PM2% delete service-readtag 2>nul
echo Stopped service-readtag
goto done
:do_stop_api
call %PM2% delete webapp-api 2>nul
echo Stopped webapp-api
goto done
:do_stop_backoffice
call %PM2% delete webbackoffice 2>nul
echo Stopped webbackoffice
goto done
:do_stop_frontend
call %PM2% delete frontend 2>nul
echo Stopped frontend
goto done

:do_restart_all
echo Restarting all...
call %PM2% delete service-readtag webapp-api webbackoffice frontend 2>nul
call %PM2% start ecosystem.config.cjs
goto done

:do_monitor
echo Opening PM2 Monitor (press q to quit)...
echo;
call %PM2% monit
echo;
echo Press any key to return to menu...
pause >nul
goto menu

:do_logs
echo Streaming PM2 logs (Ctrl+C to exit)...
echo;
call %PM2% logs
goto menu

:debug
echo;
echo --- Debug ---
echo Current dir: %CD%
echo Bin dir:     %~dp0
echo;
echo Node:
node -v 2>nul
if errorlevel 1 echo not found
echo;
echo PM2 status:
call %PM2% status
echo;
if not exist "logs" mkdir logs
echo Logs dir: %CD%\logs
echo;
echo Press any key to return to menu...
pause >nul
goto menu

:done
if not exist "logs" mkdir logs
call %PM2% save
echo;
call %PM2% status
echo;
echo Press any key to return to menu...
pause >nul
goto menu

:end
echo;
echo Exiting. Press any key to close this window...
pause >nul
exit /b 0
