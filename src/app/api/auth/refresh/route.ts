/**
 * 令牌刷新API路由
 * 处理访问令牌刷新
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateToken, logAudit } from '@/lib/auth'

/**
 * 刷新访问令牌
 */
export async function POST(request: NextRequest) {
  try {
    const { refreshToken } = await request.json()
    
    if (!refreshToken) {
      return NextResponse.json(
        { error: '缺少刷新令牌' },
        { status: 400 }
      )
    }
    
    // 查找刷新令牌
    const tokenRecord = await db.refreshToken.findUnique({
      where: { token: refreshToken },
      include: {
        user: true
      }
    })
    
    // 检查刷新令牌是否存在
    if (!tokenRecord) {
      return NextResponse.json(
        { error: '无效的刷新令牌' },
        { status: 401 }
      )
    }
    
    // 检查刷新令牌是否过期
    if (tokenRecord.expiresAt < new Date()) {
      // 删除过期的刷新令牌
      await db.refreshToken.delete({
        where: { id: tokenRecord.id }
      })
      
      return NextResponse.json(
        { error: '刷新令牌已过期，请重新登录' },
        { status: 401 }
      )
    }
    
    // 检查用户状态
    if (tokenRecord.user.status !== 'active') {
      return NextResponse.json(
        { error: '账户已被禁用，请联系管理员' },
        { status: 403 }
      )
    }
    
    // 生成新的访问令牌
    const newToken = generateToken(tokenRecord.userId)
    
    // 生成新的刷新令牌
    const newRefreshToken = require('crypto').randomBytes(40).toString('hex')
    const newRefreshTokenExpiry = new Date()
    newRefreshTokenExpiry.setDate(newRefreshTokenExpiry.getDate() + 7) // 7天后过期
    
    // 更新刷新令牌
    await db.refreshToken.update({
      where: { id: tokenRecord.id },
      data: {
        token: newRefreshToken,
        expiresAt: newRefreshTokenExpiry
      }
    })
    
    // 记录审计日志
    await logAudit(tokenRecord.userId, 'refresh', 'token', tokenRecord.id, null, null, request)
    
    // 返回新的令牌
    return NextResponse.json({
      token: newToken,
      refreshToken: newRefreshToken,
      expiresIn: 86400 // 24小时，单位秒
    })
  } catch (error) {
    console.error('令牌刷新失败:', error)
    return NextResponse.json(
      { error: '令牌刷新失败，请稍后重试' },
      { status: 500 }
    )
  }
}