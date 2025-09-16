#!/bin/bash

# 书签导航应用部署脚本
# 用于自动化部署应用到生产环境

set -e  # 遇到错误立即退出

echo "🚀 开始部署书签导航应用..."

# 检查必要的命令是否存在
check_commands() {
    echo "🔍 检查必要的命令..."
    commands=("node" "npm" "git" "docker")
    for cmd in "${commands[@]}"; do
        if ! command -v $cmd &> /dev/null; then
            echo "❌ 错误: 未找到命令 '$cmd'，请先安装"
            exit 1
        fi
    done
    echo "✅ 所有必要命令已安装"
}

# 备份数据库
backup_database() {
    echo "💾 备份数据库..."
    if [ -f "db/custom.db" ]; then
        mkdir -p backups
        cp db/custom.db backups/custom-$(date +%Y%m%d%H%M%S).db
        echo "✅ 数据库备份完成"
    else
        echo "⚠️  警告: 未找到数据库文件，跳过备份"
    fi
}

# 安装依赖
install_dependencies() {
    echo "📦 安装依赖..."
    npm ci --production
    echo "✅ 依赖安装完成"
}

# 构建应用
build_application() {
    echo "🔨 构建应用..."
    npm run build
    echo "✅ 应用构建完成"
}

# 运行数据库迁移
run_migrations() {
    echo "🔄 运行数据库迁移..."
    npx prisma generate
    npx prisma db push
    echo "✅ 数据库迁移完成"
}

# 运行测试
run_tests() {
    echo "🧪 运行测试..."
    npm test
    echo "✅ 测试通过"
}

# 构建Docker镜像
build_docker_image() {
    echo "🐳 构建Docker镜像..."
    docker build -t bookmark-navigation:latest .
    echo "✅ Docker镜像构建完成"
}

# 停止并删除现有容器
stop_existing_container() {
    echo "🛑 停止现有容器..."
    if docker ps -q --filter "name=bookmark-navigation-app" | grep -q .; then
        docker stop bookmark-navigation-app
        docker rm bookmark-navigation-app
        echo "✅ 现有容器已停止并删除"
    else
        echo "ℹ️  未找到运行中的容器"
    fi
}

# 启动新容器
start_new_container() {
    echo "🚀 启动新容器..."
    docker run -d \
        --name bookmark-navigation-app \
        --restart unless-stopped \
        -p 3000:3000 \
        -v $(pwd)/db:/app/db \
        bookmark-navigation:latest
    echo "✅ 新容器已启动"
}

# 检查应用健康状态
check_health() {
    echo "🩺 检查应用健康状态..."
    sleep 10  # 等待应用启动
    if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
        echo "✅ 应用运行正常"
    else
        echo "❌ 应用启动失败，请检查日志"
        docker logs bookmark-navigation-app
        exit 1
    fi
}

# 显示部署信息
show_deployment_info() {
    echo ""
    echo "🎉 部署完成！"
    echo ""
    echo "📋 部署信息:"
    echo "   - 应用地址: http://localhost:3000"
    echo "   - 容器名称: bookmark-navigation-app"
    echo "   - 部署时间: $(date)"
    echo ""
    echo "🔧 有用的命令:"
    echo "   - 查看日志: docker logs bookmark-navigation-app"
    echo "   - 进入容器: docker exec -it bookmark-navigation-app sh"
    echo "   - 停止容器: docker stop bookmark-navigation-app"
    echo ""
}

# 主函数
main() {
    check_commands
    backup_database
    install_dependencies
    build_application
    run_migrations
    run_tests
    build_docker_image
    stop_existing_container
    start_new_container
    check_health
    show_deployment_info
}

# 检查是否以root用户运行
if [ "$EUID" -eq 0 ]; then
    echo "⚠️  警告: 不建议以root用户运行此脚本"
    read -p "是否继续? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 执行主函数
main