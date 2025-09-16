@echo off
REM 书签导航应用部署脚本 (Windows版本)
REM 用于自动化部署应用到生产环境

echo 🚀 开始部署书签导航应用...

REM 检查必要的命令是否存在
:check_commands
echo 🔍 检查必要的命令...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到命令 'node'，请先安装
    exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到命令 'npm'，请先安装
    exit /b 1
)

where git >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到命令 'git'，请先安装
    exit /b 1
)

where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到命令 'docker'，请先安装
    exit /b 1
)

echo ✅ 所有必要命令已安装

REM 备份数据库
:backup_database
echo 💾 备份数据库...
if exist "db\custom.db" (
    if not exist "backups" mkdir backups
    copy "db\custom.db" "backups\custom-%date:~0,4%%date:~5,2%%date:~8,2%%time:~0,2%%time:~3,2%.db"
    echo ✅ 数据库备份完成
) else (
    echo ⚠️  警告: 未找到数据库文件，跳过备份
)

REM 安装依赖
:install_dependencies
echo 📦 安装依赖...
npm ci --production
echo ✅ 依赖安装完成

REM 构建应用
:build_application
echo 🔨 构建应用...
npm run build
echo ✅ 应用构建完成

REM 运行数据库迁移
:run_migrations
echo 🔄 运行数据库迁移...
npx prisma generate
npx prisma db push
echo ✅ 数据库迁移完成

REM 运行测试
:run_tests
echo 🧪 运行测试...
npm test
echo ✅ 测试通过

REM 构建Docker镜像
:build_docker_image
echo 🐳 构建Docker镜像...
docker build -t bookmark-navigation:latest .
echo ✅ Docker镜像构建完成

REM 停止并删除现有容器
:stop_existing_container
echo 🛑 停止现有容器...
docker ps -q --filter "name=bookmark-navigation-app" >nul
if %errorlevel% equ 0 (
    docker stop bookmark-navigation-app
    docker rm bookmark-navigation-app
    echo ✅ 现有容器已停止并删除
) else (
    echo ℹ️  未找到运行中的容器
)

REM 启动新容器
:start_new_container
echo 🚀 启动新容器...
docker run -d ^
    --name bookmark-navigation-app ^
    --restart unless-stopped ^
    -p 3000:3000 ^
    -v %cd%\db:/app/db ^
    bookmark-navigation:latest
echo ✅ 新容器已启动

REM 检查应用健康状态
:check_health
echo 🩺 检查应用健康状态...
timeout /t 10 /nobreak >nul
curl -f http://localhost:3000/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ 应用运行正常
) else (
    echo ❌ 应用启动失败，请检查日志
    docker logs bookmark-navigation-app
    exit /b 1
)

REM 显示部署信息
:show_deployment_info
echo.
echo 🎉 部署完成！
echo.
echo 📋 部署信息:
echo    - 应用地址: http://localhost:3000
echo    - 容器名称: bookmark-navigation-app
echo    - 部署时间: %date% %time%
echo.
echo 🔧 有用的命令:
echo    - 查看日志: docker logs bookmark-navigation-app
echo    - 进入容器: docker exec -it bookmark-navigation-app sh
echo    - 停止容器: docker stop bookmark-navigation-app
echo.

echo 部署完成！
pause