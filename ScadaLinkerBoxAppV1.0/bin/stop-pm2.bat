@echo off
REM Shortcut: opens the unified PM2 tool (same as start-pm2.bat and pm2-tool.bat)
start "SCADA Linker - PM2 Tool" cmd /k "%~dp0pm2-tool.bat" keepopen
