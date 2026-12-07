@echo off
rem Drag MOV/MP4 files or a folder onto this file to convert to WebM (alpha kept).
node "%~dp0convert-webm.js" %*
pause
