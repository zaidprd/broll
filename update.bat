@echo off
setlocal

REM ============================================================
REM ZAID PRD Motion Engine — Update dari GitHub
REM ============================================================

set "ROOT=%~dp0"
cd /d "%ROOT%"

echo.
echo ============================================================
echo   ZAID PRD Motion Engine — Update
echo ============================================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Git belum terinstall atau belum masuk PATH.
  echo Install Git dari https://git-scm.com/download/win
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js belum ditemukan.
  echo Install Node.js 18+ dari https://nodejs.org
  pause
  exit /b 1
)

echo Mengambil update dari GitHub...
git pull origin main
if errorlevel 1 goto fail

echo.
echo Menyinkronkan dependencies engine...
call npm install
if errorlevel 1 goto fail

echo.
echo Menyinkronkan dependencies Web UI...
call npm --prefix web install
if errorlevel 1 goto fail

echo.
echo ============================================================
echo   Update selesai.
echo.
echo   Klik start.bat untuk menjalankan versi terbaru.
echo ============================================================
pause
exit /b 0

:fail
echo.
echo [ERROR] Update gagal.
echo Jika ada file yang kamu edit sendiri, jangan hapus file tersebut.
echo Hubungi saya dengan screenshot pesan errornya.
pause
exit /b 1
