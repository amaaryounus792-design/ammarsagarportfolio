@echo off
setlocal
set "PATH=%ProgramFiles%\nodejs;%PATH%"
cd /d "%~dp0"
call "%ProgramFiles%\nodejs\npm.cmd" run dev
endlocal
