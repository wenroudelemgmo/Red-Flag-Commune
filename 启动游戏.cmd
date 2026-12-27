@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title 红旗公社：生产大队 (http://localhost:5179)

echo ==================================================
echo   《红旗公社：生产大队》 一键启动器
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 并配置环境变量。
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [提示] 首次运行，正在安装依赖，请稍候...
  call npm.cmd install
  if errorlevel 1 (
    echo [错误] 依赖安装失败，请检查网络或 npm 配置。
    pause
    exit /b 1
  )
)

rem 若 5179 端口已在运行，直接打开浏览器即可
powershell -NoProfile -Command "if (Test-NetConnection -ComputerName 127.0.0.1 -Port 5179 -InformationLevel Quiet -WarningAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>&1
if %errorlevel%==0 (
  echo [提示] 游戏服务已在 http://localhost:5179 运行中，正在打开浏览器...
  start "" "http://localhost:5179"
  exit /b 0
)

echo [提示] 正在启动本地游戏服务 http://localhost:5179 ...
echo [提示] 游戏运行期间请勿关闭本窗口；按 Ctrl+C 可停止服务。
echo.

start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" http://localhost:5179"
call npm.cmd run dev

if errorlevel 1 (
  echo.
  echo [错误] 服务启动异常退出，请查看上方报错信息。
  pause
)
endlocal
