/**
 * 系统日志API路由
 * 提供系统日志记录和查询功能
 */
import { NextRequest, NextResponse } from 'next/server'

// 日志条目接口
interface LogEntry {
  id: string
  level: 'info' | 'warn' | 'error'
  message: string
  timestamp: string
  source: string
}

// 模拟日志数据
const generateLogs = (): LogEntry[] => {
  const logs: LogEntry[] = []
  const sources = ['系统', '数据库', 'API', '用户管理', '认证', '缓存']
  const messages = [
    '系统启动成功',
    '数据库连接已建立',
    'API请求处理完成',
    '用户登录成功',
    '缓存已刷新',
    '系统资源使用率正常',
    '定时任务执行完成',
    '数据备份成功',
    '系统配置已更新',
    '用户权限已更新',
    '数据库查询执行',
    '文件上传成功',
    '邮件发送成功',
    '系统安全检查通过',
    '性能优化完成',
    '警告：内存使用率较高',
    '警告：磁盘空间不足',
    '错误：数据库连接失败',
    '错误：API请求超时',
    '错误：用户认证失败'
  ]
  
  // 生成最近50条日志
  for (let i = 0; i < 50; i++) {
    const level = Math.random() > 0.8 ? 'error' : Math.random() > 0.5 ? 'warn' : 'info'
    const source = sources[Math.floor(Math.random() * sources.length)]
    const message = messages[Math.floor(Math.random() * messages.length)]
    
    // 生成随机时间戳（最近24小时内）
    const timestamp = new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString()
    
    logs.push({
      id: `log-${i}`,
      level,
      message,
      timestamp,
      source
    })
  }
  
  // 按时间倒序排序
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

/**
 * GET /api/monitoring/logs
 * 获取系统日志
 */
export async function GET(request: NextRequest) {
  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const level = searchParams.get('level') as 'info' | 'warn' | 'error' | null
    const limit = parseInt(searchParams.get('limit') || '50')
    
    // 生成日志数据
    let logs = generateLogs()
    
    // 根据级别过滤
    if (level && level !== 'all') {
      logs = logs.filter(log => log.level === level)
    }
    
    // 限制返回数量
    logs = logs.slice(0, limit)
    
    return NextResponse.json(logs)
  } catch (error) {
    console.error('获取系统日志失败:', error)
    return NextResponse.json(
      { error: '获取系统日志失败' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/monitoring/logs
 * 添加新的日志条目
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { level, message, source } = body
    
    // 验证必填字段
    if (!level || !message || !source) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      )
    }
    
    // 验证日志级别
    if (!['info', 'warn', 'error'].includes(level)) {
      return NextResponse.json(
        { error: '无效的日志级别' },
        { status: 400 }
      )
    }
    
    // 在实际应用中，这里应该将日志保存到数据库或日志文件中
    // 这里只是模拟成功响应
    
    return NextResponse.json({ 
      success: true,
      message: '日志已添加'
    })
  } catch (error) {
    console.error('添加日志失败:', error)
    return NextResponse.json(
      { error: '添加日志失败' },
      { status: 500 }
    )
  }
}