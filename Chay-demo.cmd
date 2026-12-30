@echo off
setlocal
cd /d "%~dp0"
title AOP Lab
set "JAVACMD=java.exe"
if exist "%JAVA_HOME%\bin\java.exe" set "JAVACMD=%JAVA_HOME%\bin\java.exe"
"%JAVACMD%" -version
if errorlevel 1 (
    echo Can cai Java 17 hoac 21. Kiem tra JAVA_HOME va PATH.
    pause
    exit /b 1
)
if not exist "target\aop-lab-1.0.0.jar" (
    echo Dang dong goi ung dung. Lan dau can Internet va JDK.
    call mvnw.cmd package
    if errorlevel 1 goto failed
)
echo.
echo AOP Lab - Lap trinh huong lat cat
echo Khi thay Started AopLabApplication, mo http://127.0.0.1:8090/
echo Giu cua so nay mo va nhan Ctrl+C de dung.
echo.
"%JAVACMD%" -jar "target\aop-lab-1.0.0.jar"
if not errorlevel 1 exit /b 0
:failed
echo Khong the khoi dong. Xem loi phia tren va README.md.
pause
exit /b 1
