import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { PrismaClient } from '@prisma/client'

/**
 * 简化版安装API路由
 * 处理数据库连接测试、表创建和管理员账户创建
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, dbConfig, adminConfig } = body

    // 根据不同的操作类型处理
    switch (action) {
      case 'testDbConnection':
        return await testDbConnection(dbConfig)
      case 'createDbTables':
        return await createDbTables(dbConfig)
      case 'createAdminAccount':
        return await createAdminAccount(adminConfig, dbConfig)
      case 'completeInstallation':
        return await completeInstallation(dbConfig)
      default:
        return NextResponse.json({ success: false, message: '无效的操作类型' }, { status: 400 })
    }
  } catch (error) {
    console.error('安装API错误:', error)
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    )
  }
}

/**
 * 测试数据库连接
 * @param dbConfig 数据库配置
 */
async function testDbConnection(dbConfig: any) {
  try {
    // 创建临时数据库连接
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: `mysql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`,
        },
      },
    })

    // 测试连接
    await prisma.$connect()
    await prisma.$disconnect()

    return NextResponse.json({
      success: true,
      message: '数据库连接成功',
    })
  } catch (error) {
    console.error('数据库连接测试失败:', error)
    return NextResponse.json({
      success: false,
      message: `数据库连接失败: ${error instanceof Error ? error.message : '未知错误'}`,
    })
  }
}

/**
 * 创建数据库表
 * @param dbConfig 数据库配置
 */
async function createDbTables(dbConfig: any) {
  try {
    // 创建临时数据库连接
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: `mysql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`,
        },
      },
    })

    await prisma.$connect()

    // 创建数据库表
    const createTablesSQL = `
      CREATE TABLE IF NOT EXISTS \`${dbConfig.prefix}users\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`username\` varchar(50) NOT NULL,
        \`email\` varchar(100) NOT NULL,
        \`password\` varchar(255) NOT NULL,
        \`role\` enum('admin','user') NOT NULL DEFAULT 'user',
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`username\` (\`username\`),
        UNIQUE KEY \`email\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`${dbConfig.prefix}categories\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(50) NOT NULL,
        \`icon\` varchar(50) DEFAULT NULL,
        \`sort_order\` int NOT NULL DEFAULT '0',
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`${dbConfig.prefix}navigations\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(100) NOT NULL,
        \`url\` varchar(255) NOT NULL,
        \`icon\` varchar(50) DEFAULT NULL,
        \`sort_order\` int NOT NULL DEFAULT '0',
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`${dbConfig.prefix}system_settings\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`key\` varchar(50) NOT NULL,
        \`value\` text,
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`key\` (\`key\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`${dbConfig.prefix}system_logs\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`level\` enum('info','warning','error') NOT NULL,
        \`message\` text NOT NULL,
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`${dbConfig.prefix}backups\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`filename\` varchar(255) NOT NULL,
        \`size\` int NOT NULL,
        \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `

    // 执行SQL语句
    await prisma.$executeRawUnsafe(createTablesSQL)
    await prisma.$disconnect()

    return NextResponse.json({
      success: true,
      message: '数据库表创建成功',
    })
  } catch (error) {
    console.error('创建数据库表失败:', error)
    return NextResponse.json({
      success: false,
      message: `创建数据库表失败: ${error instanceof Error ? error.message : '未知错误'}`,
    })
  }
}

/**
 * 创建管理员账户
 * @param adminConfig 管理员配置
 * @param dbConfig 数据库配置
 */
async function createAdminAccount(adminConfig: any, dbConfig: any) {
  try {
    // 创建临时数据库连接
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: `mysql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`,
        },
      },
    })

    await prisma.$connect()

    // 检查用户名是否已存在
    const existingUser = await prisma.$queryRaw`
      SELECT id FROM \`${dbConfig.prefix}users\` 
      WHERE username = ${adminConfig.username} OR email = ${adminConfig.email}
      LIMIT 1
    ` as any[]

    if (existingUser.length > 0) {
      await prisma.$disconnect()
      return NextResponse.json({
        success: false,
        message: '用户名或邮箱已存在',
      })
    }

    // 创建管理员账户
    const bcrypt = require('bcryptjs')
    const hashedPassword = await bcrypt.hash(adminConfig.password, 10)

    await prisma.$executeRaw`
      INSERT INTO \`${dbConfig.prefix}users\` 
      (username, email, password, role) 
      VALUES (${adminConfig.username}, ${adminConfig.email}, ${hashedPassword}, 'admin')
    `

    await prisma.$disconnect()

    return NextResponse.json({
      success: true,
      message: '管理员账户创建成功',
    })
  } catch (error) {
    console.error('创建管理员账户失败:', error)
    return NextResponse.json({
      success: false,
      message: `创建管理员账户失败: ${error instanceof Error ? error.message : '未知错误'}`,
    })
  }
}

/**
 * 完成安装
 * @param dbConfig 数据库配置
 */
async function completeInstallation(dbConfig: any) {
  try {
    // 创建安装标记文件
    const installedFlagPath = path.join(process.cwd(), '.installed')
    fs.writeFileSync(installedFlagPath, 'true')

    // 创建环境变量文件
    const envContent = `# 数据库配置
DB_HOST=${dbConfig.host}
DB_PORT=${dbConfig.port}
DB_USER=${dbConfig.username}
DB_PASSWORD=${dbConfig.password}
DB_NAME=${dbConfig.database}
DB_PREFIX=${dbConfig.prefix}

# 应用配置
NEXTAUTH_SECRET=${generateRandomSecret()}
NEXTAUTH_URL=http://localhost:3000
`

    const envPath = path.join(process.cwd(), '.env.local')
    fs.writeFileSync(envPath, envContent)

    return NextResponse.json({
      success: true,
      message: '安装完成',
    })
  } catch (error) {
    console.error('完成安装失败:', error)
    return NextResponse.json({
      success: false,
      message: `完成安装失败: ${error instanceof Error ? error.message : '未知错误'}`,
    })
  }
}

/**
 * 生成随机密钥
 */
function generateRandomSecret() {
  const crypto = require('crypto')
  return crypto.randomBytes(32).toString('hex')
}