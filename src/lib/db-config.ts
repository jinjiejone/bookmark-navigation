/**
 * 数据库配置API路由
 * 动态配置数据库连接，支持安装过程中的数据库配置
 */
import { PrismaClient } from '@prisma/client'

// 全局变量存储Prisma客户端
let prisma: PrismaClient

/**
 * 获取数据库连接URL
 */
function getDatabaseUrl() {
  // 优先使用环境变量中的配置
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL
  }
  
  // 如果没有环境变量，尝试从安装标记文件中读取
  try {
    const fs = require('fs')
    const path = require('path')
    const installFlagPath = path.join(process.cwd(), '.installed')
    
    if (fs.existsSync(installFlagPath)) {
      const installData = JSON.parse(fs.readFileSync(installFlagPath, 'utf8'))
      const { dbConfig } = installData
      
      // 注意：这里无法获取密码，因为密码没有保存在标记文件中
      // 在实际应用中，应该使用环境变量或加密存储密码
      return `mysql://${dbConfig.username}:password@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`
    }
  } catch (error) {
    console.error('读取安装配置失败:', error)
  }
  
  // 默认使用SQLite
  return 'file:./db/custom.db'
}

/**
 * 初始化Prisma客户端
 */
function initPrismaClient() {
  if (!prisma) {
    const databaseUrl = getDatabaseUrl()
    
    prisma = new PrismaClient({
      log: ['query'],
      datasources: {
        db: {
          url: databaseUrl
        }
      }
    })
  }
  
  return prisma
}

/**
 * 导出数据库连接
 */
export const db = initPrismaClient()