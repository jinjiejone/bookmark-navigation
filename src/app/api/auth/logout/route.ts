/**
 * 用户登出API路由
 * 处理用户登出和令牌失效
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyToken, logAudit } from '@/lib/auth'

/**
 * 用户登出
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户令牌
    const user = await verifyToken(request)
    
    if (!user) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      )
    }
    
    const { refreshToken } = await request.json()
    
    // 如果提供了刷新令牌，则删除它
    if (refreshToken) {
      await db.refreshToken.deleteMany({
        where: {
          userId: user.id,
          token: refreshToken
        }
      })
    }
    
    // 删除用户的所有会话
    await db.session.deleteMany({
      where: {
        userId: user.id
      }
    })
    
    // 记录审计日志
    await logAudit(user.id, 'logout', 'user', user.id, null, null, request)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('用户登出失败:', error)
    return NextResponse.json(
      { error: '登出失败，请稍后重试' },
      { status: 500 }
    )
  }
}