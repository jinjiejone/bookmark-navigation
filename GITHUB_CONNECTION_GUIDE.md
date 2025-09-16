# GitHub 连接指南

## 步骤 1: 配置 Git 用户信息

在连接GitHub之前，您需要先配置Git的用户名和邮箱。这些信息将用于您的Git提交记录。

```bash
# 设置您的Git用户名（替换为您的GitHub用户名）
git config --global user.name "您的GitHub用户名"

# 设置您的Git邮箱（替换为您的GitHub注册邮箱）
git config --global user.email "您的GitHub邮箱"
```

## 步骤 2: 创建 GitHub 仓库

1. 访问 [GitHub](https://github.com) 并登录您的账户
2. 点击右上角的 "+" 号，选择 "New repository"
3. 填写仓库信息：
   - Repository name: 书签导航 (或您喜欢的名称)
   - Description: 书签导航系统
   - 设置为 Public 或 Private（根据您的需求）
   - **不要** 勾选 "Add a README file"、".gitignore" 或 "license"（因为我们已经有了）
4. 点击 "Create repository" 按钮

## 步骤 3: 连接本地项目到 GitHub

创建仓库后，GitHub会显示仓库页面。复制仓库的HTTPS或SSH URL（推荐HTTPS，格式如：`https://github.com/您的用户名/书签导航.git`）

然后在本地项目目录中运行：

```bash
# 添加远程仓库（替换URL为您复制的仓库URL）
git remote add origin https://github.com/您的用户名/书签导航.git

# 验证远程仓库是否添加成功
git remote -v
```

## 步骤 4: 提交并推送代码到 GitHub

```bash
# 添加所有文件到暂存区
git add .

# 提交更改
git commit -m "初始提交：书签导航系统"

# 推送到GitHub仓库
git branch -M main  # 确保分支名为main
git push -u origin main
```

## 步骤 5: 验证连接

刷新GitHub仓库页面，您应该能看到您的代码已经上传到GitHub。

## 可选：配置 GitHub 认证

为了避免每次推送时都输入用户名和密码，您可以配置GitHub认证：

### 方法 1: 使用 GitHub CLI（推荐）

```bash
# 下载并安装 GitHub CLI: https://cli.github.com/
# 然后运行
gh auth login
```

### 方法 2: 使用个人访问令牌 (Personal Access Token)

1. 访问 GitHub -> Settings -> Developer settings -> Personal access tokens
2. 点击 "Generate new token"
3. 设置令牌名称，选择权限（至少需要 `repo` 权限）
4. 生成令牌并复制保存
5. 在推送代码时，使用令牌作为密码

## 常见问题解决

### 如果推送时遇到认证错误

1. 检查您的GitHub用户名和邮箱是否正确
2. 确保您有仓库的推送权限
3. 如果使用HTTPS，可能需要配置个人访问令牌

### 如果推送被拒绝

```bash
# 先拉取远程仓库的更改（如果有）
git pull origin main --allow-unrelated-histories

# 然后再次推送
git push origin main
```

## 后续操作

连接GitHub后，您可以：

1. 使用GitHub Pages托管您的网站
2. 设置GitHub Actions实现自动部署
3. 与其他开发者协作开发
4. 使用Issues和Projects管理项目进度

---

**注意：** 如果您在操作过程中遇到任何问题，请检查每一步的输出信息，或参考GitHub官方文档。