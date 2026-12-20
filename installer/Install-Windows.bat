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
rem if PowerShell stopped with an error, keep the window open so the message can be read
if errorlevel 1 (
  echo.
  echo  The installer stopped with an error. Please send a photo of this window to the person who gave you the tool.
  pause
)
