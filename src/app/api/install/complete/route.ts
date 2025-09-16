/**
 * 安装完成API路由
 * 标记系统安装完成，创建安装标记文件
 */
import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import { join } from 'path'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dbConfig, adminAccount } = body
    
    // 创建安装标记文件
    const installFlagPath = join(process.cwd(), '.installed')
    const installData = {
      installedAt: new Date().toISOString(),
      dbConfig: {
        host: dbConfig.host,
        port: dbConfig.port,
        database: dbConfig.database,
        username: dbConfig.username,
        prefix: dbConfig.prefix
      },
      adminAccount: {
        username: adminAccount.username,
        email: adminAccount.email
      }
    }
    
    await writeFile(installFlagPath, JSON.stringify(installData, null, 2))
    
    // 创建.env文件，保存数据库配置
    const envPath = join(process.cwd(), '.env')
    const envContent = `# 数据库配置
DATABASE_URL="mysql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}"

# 应用配置
NODE_ENV="production"
NEXT_TELEMETRY_DISABLED="1"

# 安全配置
SESSION_SECRET="${generateRandomSecret()}"
JWT_SECRET="${generateRandomSecret()}"

# 日志配置
LOG_LEVEL="info"

# 性能优化配置
ENABLE_COMPRESSION="true"
ENABLE_CACHING="true"

# API配置
API_RATE_LIMIT="100"
API_TIMEOUT="30000"

# 备份配置
BACKUP_ENABLED="true"
BACKUP_SCHEDULE="0 2 * * *"
BACKUP_RETENTION_DAYS="30"
`
    
    await writeFile(envPath, envContent)
    
    return NextResponse.json({
      success: true,
      message: '系统安装完成'
    })
  } catch (error) {
    console.error('标记安装完成失败:', error)
    return NextResponse.json({ 
      success: false, 
      error: '标记安装完成失败' 
    }, { status: 500 })
  }
}

/**
 * 生成随机密钥
 */
function generateRandomSecret() {
  const crypto = require('crypto')
  return crypto.randomBytes(32).toString('hex')
}