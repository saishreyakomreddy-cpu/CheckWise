@echo off
setlocal
set "WRAPPER_HOME=%~dp0"
set "JAVA_EXE=java.exe"
if defined JAVA_HOME set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
"%JAVA_EXE%" -version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Java is unavailable. Set JAVA_HOME to your JDK 20 installation.
    exit /b 1
)
"%JAVA_EXE%" -classpath "%WRAPPER_HOME%gradle\wrapper\gradle-wrapper.jar" org.gradle.wrapper.GradleWrapperMain %*
exit /b %ERRORLEVEL%
