@echo off
rem Subtitle Builder - Windows installer (runs install-windows.ps1 next to this file)
if not exist "%~dp0install-windows.ps1" (
  echo.
  echo  Please extract the ZIP first: right-click the ZIP file, choose "Extract All",
  echo  then open the extracted folder and double-click Install-Windows.bat again.
  echo.
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-windows.ps1"
