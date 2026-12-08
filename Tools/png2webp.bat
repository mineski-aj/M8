@echo off
setlocal EnableDelayedExpansion
rem PNG -> WebP converter (alpha kept). Drag PNG files and/or folders onto this file,
rem or run:  png2webp.bat <file|folder> [...]
rem Folders are searched recursively. WebP is written next to each PNG.
rem Edit the settings below.
set QUALITY=90
set LOSSLESS=0
set OVERWRITE=0
set DELETE_PNG=0

set "FF=%~dp0ffmpeg\ffmpeg.exe"
if not exist "%FF%" set "FF=ffmpeg"
if "%~1"=="" (
  echo Drag PNG files or folders onto this file, or: png2webp.bat ^<file^|folder^> [...]
  pause
  exit /b 1
)
set OK=0
set FAIL=0
set SKIP=0
:next
if "%~1"=="" goto done
if exist "%~1\*" (
  for /r "%~1" %%F in (*.png) do call :conv "%%~fF"
) else (
  call :conv "%~f1"
)
shift
goto next

:conv
set "SRC=%~1"
set "DST=%~dpn1.webp"
if exist "!DST!" if "%OVERWRITE%"=="0" ( set /a SKIP+=1 & echo skip ^(exists^): !DST! & exit /b )
set OPTS=-quality %QUALITY%
if "%LOSSLESS%"=="1" set OPTS=-lossless 1
"%FF%" -y -v error -i "!SRC!" -c:v libwebp %OPTS% -compression_level 6 "!DST!"
if errorlevel 1 ( set /a FAIL+=1 & echo FAILED: !SRC! & exit /b )
set /a OK+=1
echo OK: !DST!
if "%DELETE_PNG%"=="1" del "!SRC!"
exit /b

:done
echo.
echo Done: %OK% converted, %SKIP% skipped, %FAIL% failed.
pause
