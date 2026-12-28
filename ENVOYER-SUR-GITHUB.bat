@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Envoi de CACAO sur GitHub
set "PATH=%PATH%;C:\Program Files\Git\cmd"
if not exist ".git" git init
git config user.name >nul || git config user.name "worksara124-coder"
git config user.email >nul || git config user.email "worksara124-coder@users.noreply.github.com"
git add -A
git commit -m "Site CACAO" 
git branch -M main
git remote get-url origin >nul 2>nul || git remote add origin https://github.com/worksara124-coder/cacao.git
echo.
echo Envoi vers GitHub. Si une fenetre s'ouvre, connectez-vous a votre compte GitHub.
git push -u origin main > envoi.log 2>&1
if errorlevel 1 (echo ECHEC>> envoi.log) else (echo REUSSI>> envoi.log)
type envoi.log
pause
