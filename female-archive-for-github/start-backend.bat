@echo off
chcp 65001 >nul
title 女性档案室 后端服务

set JAVA_EXE=D:\ruanjian\javaEE\jdk\Java\jdk-17.0.18\bin\java.exe
set JAR=D:\zong\woman_idea\female-archive\target\female-archive-0.0.1-SNAPSHOT.jar

echo ============================================
echo   女性档案室 后端服务
echo   地址: http://localhost:8080
echo   手机模拟器通过 10.0.2.2:8080 访问
echo   关闭此窗口即停止服务
echo ============================================
echo.

if not exist "%JAR%" (
  echo [错误] 找不到 jar: %JAR%
  echo 请先在 IDEA 或命令行执行 maven package 打包
  pause
  exit /b 1
)

echo 正在启动，请稍候...
"%JAVA_EXE%" -jar "%JAR%"
pause
