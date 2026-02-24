@echo off
setlocal
title Build main.exe (Nuitka onefile)
cd /d "%~dp0"

echo ========================================
echo  Build main.exe with Nuitka (onefile)
echo ========================================
echo.

REM Find Python: venv first, then python, then py (Windows launcher)
set "PY="
if exist "api\.venv\Scripts\python.exe" (
    set "PY=api\.venv\Scripts\python.exe"
)
if not defined PY where python >nul 2>nul && set "PY=python"
if not defined PY where py >nul 2>nul && set "PY=py -3"
if not defined PY (
    echo Error: Python not found.
    echo.
    echo Do one of:
    echo  1. Install Python from https://www.python.org and add to PATH
    echo  2. Create venv:  py -3 -m venv api\.venv   then  api\.venv\Scripts\pip install -r api\requirements.txt
    echo  3. Or run from a terminal where "python" or "py" works
    goto end
)

echo Using: %PY%
%PY% -c "import sys; print('Python', sys.version)"
echo.

REM Install Nuitka if missing
%PY% -c "import nuitka" 2>nul
if errorlevel 1 (
    echo Installing Nuitka...
    %PY% -m pip install --upgrade nuitka
    if errorlevel 1 goto end
)
echo Nuitka found.
echo.

REM Zig required for Python 3.13 (--zig). Check if zig.exe is available.
where zig >nul 2>nul
if errorlevel 1 (
    echo Zig not in PATH. Nuitka will try to download it.
    echo If build fails, install Zig and add to PATH:
    echo   https://ziglang.org/download/  - extract and add the folder with zig.exe to PATH
    echo.
) else (
    zig version
    echo.
)

REM Build: standalone onefile, no Python needed on target
echo Building (this may take several minutes)...
echo Output: dist\main.exe
echo.

REM Use --zig for Python 3.13 (MinGW64 not supported); needs zig.exe in PATH or Nuitka downloads it
%PY% -m nuitka ^
  --standalone ^
  --onefile ^
  --output-filename=main.exe ^
  --output-dir=dist ^
  --assume-yes-for-downloads ^
  --zig ^
  main.py

if errorlevel 1 (
    echo.
    echo Build failed. If error was about zig.exe:
    echo  - Install Zig: https://ziglang.org/download/  extract and add folder with zig.exe to PATH
    echo  - Or install "Visual Studio Build Tools" and remove --zig from this script
    goto end
)

echo.
echo ========================================
echo  Build OK: dist\main.exe
echo ========================================
echo.
echo On target PC (no Python needed):
echo   main.exe           ^= API (port 5000)
echo   main.exe backoffice ^= Backoffice (port 5001)
echo   main.exe service-readtag ^= Service read tag
echo.
echo Put config, certs, etc. next to main.exe or set working dir.
echo.

:end
pause
