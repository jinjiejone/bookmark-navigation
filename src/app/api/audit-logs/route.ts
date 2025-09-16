/**
 * 审计日志API路由
 * 处理审计日志的获取和查询
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authMiddleware } from '@/lib/auth'

/**
 * 获取审计日志
 */
export async function GET(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const userId = searchParams.get('userId')
    const action = searchParams.get('action')
    const entityType = searchParams.get('entityType')
    const entityId = searchParams.get('entityId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    
    // 计算分页偏移量
    const offset = (page - 1) * limit
    
    // 构建查询条件
    const where: any = {}
    
    if (userId) {
      where.userId = userId
    }
    
    if (action) {
      where.action = action
    }
    
    if (entityType) {
      where.entityType = entityType
    }
    
    if (entityId) {
      where.entityId = entityId
    }
    
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    } else if (startDate) {
      where.createdAt = {
        gte: new Date(startDate)
      }
    } else if (endDate) {
      where.createdAt = {
        lte: new Date(endDate)
      }
    }
    
    // 获取审计日志总数
    const total = await db.auditLog.count({ where })
    
    // 获取审计日志列表
    const auditLogs = await db.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip: offset,
      take: limit
    })
    
    // 返回分页数据
    return NextResponse.json({
      data: auditLogs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('获取审计日志失败:', error)
    return NextResponse.json(
      { error: '获取审计日志失败' },
      { status: 500 }
    )
  }
}