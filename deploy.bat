@echo off
echo 🚀 部署到 Vercel...
echo.

echo 📋 检查 Vercel CLI...
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Vercel CLI 未安装
    echo 📦 正在安装 Vercel CLI...
    npm install -g vercel
    if %errorlevel% neq 0 (
        echo ❌ 安装失败，请手动安装：npm install -g vercel
        pause
        exit /b 1
    )
)

echo ✅ Vercel CLI 已安装
echo.

echo 🔐 检查登录状态...
vercel whoami >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔑 请先登录 Vercel...
    vercel login
)

echo.
echo 🚀 开始部署...
echo 📋 选择部署方式：
echo 1. 连接Git仓库部署
echo 2. 直接部署（不连接Git）
set /p choice="请选择 (1 或 2): "

if "%choice%"=="1" (
    echo 🔗 连接Git仓库部署...
    vercel --prod
) else if "%choice%"=="2" (
    echo 📦 直接部署（不连接Git）...
    vercel --prod --no-git
) else (
    echo ❌ 无效选择，使用默认方式...
    vercel --prod --no-git
)

echo.
echo ✅ 部署完成！
echo 🌐 您的应用已部署到 Vercel
echo.
pause
