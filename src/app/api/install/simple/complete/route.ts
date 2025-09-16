import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

/**
 * 简化版安装完成API路由
 * 创建安装标记文件和环境变量文件
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dbConfig } = body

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