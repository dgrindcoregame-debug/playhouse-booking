@echo off
title PlayHouseStation Billing - SERVER AKTIF
cd /d "%~dp0"
color 0A

:: Path Python absolut
set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe
if not exist "%PYTHON_EXE%" set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python311\python.exe
if not exist "%PYTHON_EXE%" set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python310\python.exe
if not exist "%PYTHON_EXE%" set PYTHON_EXE=python

echo.
echo  =========================================
echo   PlayHouseStation Billing SERVER
echo  =========================================
echo   Python  : %PYTHON_EXE%
echo   Alamat  : http://localhost:5000
echo.
echo   JANGAN TUTUP JENDELA INI!
echo   Buka browser dan ketik: http://localhost:5000
echo  =========================================
echo.

"%PYTHON_EXE%" server.py

echo.
echo  Server berhenti. Tekan tombol apa saja untuk keluar.
pause >nul
