/**
 * 单个审计日志API路由
 * 提供单个审计日志的获取功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authMiddleware } from '@/lib/auth'

/**
 * 获取单个审计日志
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = params
    
    // 获取审计日志
    const auditLog = await db.auditLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            email: true
          }
        }
      }
    })
    
    if (!auditLog) {
      return NextResponse.json(
        { error: '审计日志不存在' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(auditLog)
  } catch (error) {
    console.error('获取审计日志失败:', error)
    return NextResponse.json(
      { error: '获取审计日志失败' },
      { status: 500 }
    )
  }
}