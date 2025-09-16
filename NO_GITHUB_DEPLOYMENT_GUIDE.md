# 书签导航系统 - 无需GitHub的部署指南

## 前言

本指南专为不想使用GitHub或对Git不熟悉的用户设计，提供了不依赖GitHub的部署方案。您可以直接上传代码文件完成部署，无需了解Git或版本控制。

## 部署方式选择

对于不想使用GitHub的用户，我们推荐以下三种部署方式：

1. **Vercel 直接上传部署**（最简单，推荐新手）
2. **Render 直接上传部署**（简单，功能强大）
3. **宝塔面板部署**（稍复杂，但最灵活）

---

## 方式一：Vercel 直接上传部署（最简单，推荐新手）

### 优点

- 完全免费（有使用限制，但对个人使用足够）
- 无需GitHub账户
- 操作简单，只需拖拽文件
- 自动配置SSL证书（HTTPS安全连接）

### 部署步骤

#### 第一步：注册Vercel账户

1. 打开浏览器，访问 [vercel.com](https://vercel.com)
2. 点击右上角的 "Sign Up"（注册）按钮
3. 您可以使用邮箱直接注册（不需要GitHub）
   - 点击 "Sign up with Email"
   - 输入您的邮箱地址和密码
   - 完成邮箱验证
4. 按照提示完成Vercel账户注册

#### 第二步：准备项目文件

1. 在您的电脑上，找到书签导航系统的所有文件
2. 确保包含以下重要文件和文件夹：
   - `package.json`（项目依赖配置）
   - `next.config.ts`（Next.js配置）
   - `tailwind.config.ts`（Tailwind CSS配置）
   - `src/` 文件夹（源代码）
   - `public/` 文件夹（静态资源）
   - `prisma/` 文件夹（数据库相关）
   - `.env.example`（环境变量示例）

3. 将所有文件和文件夹压缩为一个ZIP文件
   - Windows：右键点击文件夹 -> "发送到" -> "压缩(zipped)文件夹"
   - Mac：右键点击文件夹 -> "压缩"

#### 第三步：创建新项目

1. 登录Vercel后，点击页面上的 "New Project"（新建项目）
2. 不要选择Git仓库，而是向下滚动找到 "Import" 部分
3. 点击 "Upload"（上传）按钮
4. 将刚才创建的ZIP文件拖拽到上传区域，或点击选择文件
5. 等待文件上传完成

#### 第四步：配置项目

1. 文件上传完成后，Vercel会自动检测项目类型
2. 在项目配置页面，您需要设置以下内容：

   **环境变量设置**：
   - 在 "Environment Variables"（环境变量）部分，点击 "Add"（添加）
   - 添加以下环境变量：
     - Name（名称）：`DATABASE_URL`
       Value（值）：`file:./db/custom.db`
     - Name（名称）：`SESSION_SECRET`
       Value（值）：`your-strong-session-secret-here`
     - Name（名称）：`JWT_SECRET`
       Value（值）：`your-strong-jwt-secret-here`
   
   **注意**：`SESSION_SECRET` 和 `JWT_SECRET` 的值应该是随机字符串，您可以：
   - 访问 [random.org](https://www.random.org/strings/?num=1&len=32&digits=on&upperalpha=on&loweralpha=on&unique=on&format=html&rnd=new) 生成随机字符串
   - 或者自己输入一串无规律的字符，如 `aB3fG7hJ9kL2mN4pQ6rS8tU1vW3xY5z`

3. 在 "Build & Development Settings"（构建和开发设置）中：
   - Build Command（构建命令）：`npm run build`
   - Output Directory（输出目录）：`.next`
   - Install Command（安装命令）：`npm install`

#### 第五步：部署项目

1. 点击页面底部的 "Deploy"（部署）按钮
2. Vercel会自动开始构建和部署您的项目
3. 这个过程通常需要2-5分钟，请耐心等待
4. 部署完成后，您会看到一个绿色的 "Complete"（完成）提示

#### 第六步：访问您的网站

1. 部署完成后，Vercel会为您分配一个默认域名，格式为 `your-project-name.vercel.app`
2. 点击这个链接，即可访问您的书签导航系统
3. 首次访问时，系统会引导您完成初始化设置

#### 第七步：更新网站（可选）

如果您需要更新网站内容：

1. 在Vercel项目页面，点击 "Settings"（设置）
2. 在左侧菜单中，点击 "General"
3. 向下滚动找到 "Git" 部分
4. 点击 "Disconnect"（断开连接）
5. 返回项目列表，点击您的项目
6. 点击 "Deployments"（部署）
7. 点击右上角的三个点，选择 "Redeploy"（重新部署）
8. 再次上传您的新ZIP文件（包含更新后的代码）

---

## 方式二：Render 直接上传部署（简单，功能强大）

### 优点

- 免费额度充足
- 无需GitHub账户
- 支持多种应用类型
- 自动配置SSL证书
- 提供数据库服务

### 部署步骤

#### 第一步：注册Render账户

1. 打开浏览器，访问 [render.com](https://render.com)
2. 点击右上角的 "Sign Up"（注册）按钮
3. 您可以使用Google账户或邮箱直接注册
   - 点击 "Sign up with Google" 或 "Sign up with Email"
   - 如果选择邮箱，输入您的邮箱地址和密码
   - 完成邮箱验证
4. 按照提示完成账户注册

#### 第二步：准备项目文件

1. 在您的电脑上，找到书签导航系统的所有文件
2. 确保包含所有必要的文件和文件夹（参考Vercel部署中的文件列表）
3. 将所有文件和文件夹压缩为一个ZIP文件

#### 第三步：创建新服务

1. 登录Render后，点击右上角的 "New +" 按钮
2. 选择 "Web Service"（网络服务）
3. 不要选择Git仓库，而是向下滚动找到 "Build and deploy from a source archive"（从源代码归档文件构建和部署）
4. 点击 "Upload"（上传）按钮
5. 选择您刚才创建的ZIP文件
6. 点击 "Upload and Continue"（上传并继续）

#### 第四步：配置服务

1. 在服务配置页面，填写以下信息：

   **基本信息**：
   - Name（名称）：输入一个易于识别的名称，如 `bookmark-navigation`
   - Region（区域）：选择离您最近的区域（如 Singapore 或 Oregon）

   **环境变量**：
   - 在 "Environment"（环境）选项卡中，添加以下环境变量：
     - Key（键）：`DATABASE_URL`
       Value（值）：`file:./db/custom.db`
     - Key（键）：`SESSION_SECRET`
       Value（值）：`your-strong-session-secret-here`
     - Key（键）：`JWT_SECRET`
       Value（值）：`your-strong-jwt-secret-here`
     - Key（键）：`NODE_ENV`
       Value（值）：`production`

   **构建设置**：
   - Build Command（构建命令）：`npm run build`
   - Start Command（启动命令）：`npm start`
   - Runtime（运行时）：选择 `Node` 或保持默认

2. 在 "Advanced"（高级）选项卡中：
   - 确保实例类型为 "Free"（免费）

#### 第五步：部署服务

1. 点击页面底部的 "Create Web Service"（创建网络服务）按钮
2. Render会自动开始构建和部署您的项目
3. 这个过程通常需要3-8分钟，请耐心等待
4. 部署完成后，您会看到服务状态变为 "Live"（运行中）

#### 第六步：访问您的网站

1. 部署完成后，Render会为您分配一个默认域名，格式为 `your-service-name.onrender.com`
2. 点击这个链接，即可访问您的书签导航系统
3. 首次访问时，系统会引导您完成初始化设置

#### 第七步：更新网站（可选）

如果您需要更新网站内容：

1. 在Render服务页面，点击 "Deploy"（部署）选项卡
2. 点击 "Manual Deploy"（手动部署）
3. 点击 "Choose a file"（选择文件）
4. 选择您的新ZIP文件（包含更新后的代码）
5. 点击 "Deploy Now"（立即部署）

---

## 方式三：宝塔面板部署（无需GitHub）

宝塔面板部署方式本身就不需要GitHub，具体步骤请参考原部署指南中的"宝塔面板部署"部分。您只需要使用文件上传功能将项目文件上传到服务器即可。

### 主要区别

在原指南的"第五步：上传项目文件"中，您只需要：

1. 在宝塔面板左侧菜单中，点击"文件"
2. 进入 `/www/wwwroot` 目录
3. 点击"上传"，选择书签导航系统的所有文件并上传
   - 将所有文件和文件夹压缩为一个ZIP文件
   - 上传ZIP文件
   - 在宝塔面板中解压ZIP文件

不需要使用Git命令克隆项目。

---

## 如何选择适合您的部署方式？

### 如果您是：
- **完全不懂技术**：选择 **Vercel 直接上传部署**，最简单，只需拖拽文件
- **有一点技术基础**：选择 **Render 直接上传部署**，功能更强大，但操作仍然简单
- **愿意学习新知识**：选择 **宝塔面板部署**，最灵活，但需要学习一些基本概念

### 如果您的需求是：
- **快速上线**：选择 **Vercel 直接上传部署**，最快可以在10分钟内完成
- **长期使用**：选择 **宝塔面板部署**，可以完全控制服务器
- **功能丰富**：选择 **Render 直接上传部署**，提供更多高级功能

### 如果您的预算是：
- **零预算**：选择 **Vercel 直接上传部署** 或 **Render 直接上传部署**，都有免费额度
- **愿意投入**：选择 **宝塔面板部署**，需要购买服务器（通常每月50-100元）

## 部署后的维护

无论您选择哪种部署方式，都需要进行一些基本的维护工作：

### 定期备份

- **Vercel/Render**：平台会自动备份，但您也应该定期导出数据
- **宝塔面板**：可以设置自动备份计划

### 更新系统

- **Vercel/Render**：需要手动上传新的ZIP文件来更新网站
- **宝塔面板**：需要手动更新文件并重启容器

### 监控网站状态

- 定期访问网站，确保正常运行
- 关注平台提供的监控数据

## 总结

本指南提供了三种不需要GitHub的部署方式，从最简单的Vercel直接上传到功能更强大的宝塔面板部署。您可以根据自己的技术水平和需求选择合适的方式。

这些方式特别适合：
- 不想学习Git的用户
- 不想公开代码的用户
- 只是想快速部署一个简单网站的用户

记住，部署网站并不像看起来那么复杂。只要按照本指南一步步操作，即使您没有任何技术背景，也能成功部署书签导航系统。

如果您在部署过程中遇到任何问题，可以参考各平台提供的帮助文档，或者寻求技术支持。祝您部署顺利！