@echo off
cd /d "%~dp0"
title CACAO - serveur React
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n'est pas installe. Installez la version LTS depuis https://nodejs.org puis relancez ce fichier.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installation des dependances, une seule fois...
  call npm install
  if errorlevel 1 ( pause & exit /b 1 )
)
call npm run dev
pause
