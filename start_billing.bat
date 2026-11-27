@echo off
title PlayHouseStation Billing System
cd /d "%~dp0"
color 0B

echo.
echo  =========================================
echo   PlayHouseStation Billing - MEMULAI...
echo  =========================================
echo.

:: ==============================================
:: CARI PYTHON - pakai path absolut dulu
:: ==============================================
set PYTHON_EXE=

:: Lokasi paling umum Python di Windows
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe
    goto found_python
)
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
    set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python311\python.exe
    goto found_python
)
if exist "%LOCALAPPDATA%\Programs\Python\Python310\python.exe" (
    set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python310\python.exe
    goto found_python
)
if exist "%LOCALAPPDATA%\Programs\Python\Python39\python.exe" (
    set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python39\python.exe
    goto found_python
)
if exist "C:\Python312\python.exe" (
    set PYTHON_EXE=C:\Python312\python.exe
    goto found_python
)
if exist "C:\Python311\python.exe" (
    set PYTHON_EXE=C:\Python311\python.exe
    goto found_python
)
if exist "C:\Python310\python.exe" (
    set PYTHON_EXE=C:\Python310\python.exe
    goto found_python
)

:: Terakhir coba dari PATH
where python >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON_EXE=python
    goto found_python
)

:: Python tidak ditemukan sama sekali
echo  [ERROR] Python tidak ditemukan di komputer ini!
echo.
echo  Silakan install Python dari: https://www.python.org/downloads/
echo  Centang "Add Python to PATH" saat install.
echo.
pause
exit

:found_python
echo  [OK] Python ditemukan: %PYTHON_EXE%
echo.

:: ==============================================
:: MATIKAN PORT 5000 YANG LAMA
:: ==============================================
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000 "') do (
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 1 /nobreak >nul

:: ==============================================
:: JALANKAN SERVER
:: ==============================================
echo  [..] Menjalankan server lokal...
start /b "" "%PYTHON_EXE%" server.py > server_log.txt 2>&1

:: ==============================================
:: TUNGGU SERVER SIAP (maks 15 detik)
:: ==============================================
set /a tries=0
:waitloop
timeout /t 1 /nobreak >nul
netstat -aon | findstr /R ":5000.*LISTEN" >nul 2>&1
if %errorlevel% equ 0 goto ready
set /a tries=tries+1
echo  [..] Menunggu server... (%tries%/15)
if %tries% lss 15 goto waitloop

:: ==============================================
:: GAGAL - tampilkan log error
:: ==============================================
echo.
echo  [ERROR] Server tidak mau start!
echo  Log error:
echo  ------------------------------------------
type server_log.txt
echo  ------------------------------------------
echo.
pause
exit

:ready
echo.
echo  [OK] Server berjalan di http://localhost:5000
echo  [->] Membuka browser...
timeout /t 1 /nobreak >nul
start http://localhost:5000
echo.
echo  =========================================
echo   JANGAN TUTUP JENDELA INI!
echo   Server berjalan di background.
echo   Tekan Ctrl+C untuk matikan server.
echo  =========================================
echo.
