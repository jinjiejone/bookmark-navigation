/**
 * 系统日志API路由
 * 提供日志记录的查询功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * 获取系统日志列表
 * 支持分页查询
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    // 获取日志总数
    const totalCount = await db.systemLog.count()
    
    // 获取分页日志数据
    const logs = await db.systemLog.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      skip: offset,
      take: limit
    })

    // 计算总页数
    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      logs,
      totalCount,
      totalPages,
      currentPage: page
    })
  } catch (error) {
    console.error('获取系统日志失败:', error)
    return NextResponse.json(
      { error: '获取系统日志失败' },
      { status: 500 }
    )
  }
}

/**
 * 创建系统日志记录
 */
export async function POST(request: NextRequest) {
  try {
    const { level, message, metadata, ip, userAgent } = await request.json()

    // 验证必填字段
    if (!level || !message) {
      return NextResponse.json(
        { error: '日志级别和消息为必填项' },
        { status: 400 }
      )
    }

    // 创建日志记录
    const log = await db.systemLog.create({
      data: {
        level,
        message,
        metadata: metadata ? JSON.stringify(metadata) : null,
        ip: ip || '',
        userAgent: userAgent || ''
      }
    })

    return NextResponse.json(log, { status: 201 })
  } catch (error) {
    console.error('创建系统日志失败:', error)
    return NextResponse.json(
      { error: '创建系统日志失败' },
      { status: 500 }
    )
  }
}