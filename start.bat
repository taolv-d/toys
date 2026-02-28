@echo off
chcp 65001 >nul
echo 正在启动游戏合集开发服务器...
echo.

REM 检查 node 是否安装
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

REM 检查依赖是否安装
if not exist "node_modules\phaser" (
    echo [提示] 首次运行，正在安装依赖...
    call npm install
    echo.
)

echo [提示] 启动开发服务器...
echo [提示] 服务器将在 http://localhost:5173 运行
echo [提示] 按 Ctrl+C 可停止服务器
echo.

start http://localhost:5173
call npm run dev

pause
