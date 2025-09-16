/**
 * 身份验证API路由
 * 处理用户登录、注册和令牌管理
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { validateRequestBody } from '@/lib/validation'
import { userSchema } from '@/lib/validation'
import { generateToken, generateRefreshToken, logAudit } from '@/lib/auth'

/**
 * 用户登录
 */
export async function POST(request: NextRequest) {
  try {
    // 验证请求体
    const validation = await validateRequestBody(request, userSchema.login)
    if (!validation.success) {
      return validation.response
    }
    
    const { username, password } = validation.data
    
    // 查找用户
    const user = await db.user.findUnique({
      where: {
        OR: [
          { username },
          { email: username }
        ]
      }
    })
    
    // 检查用户是否存在
    if (!user) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      )
    }
    
    // 检查用户状态
    if (user.status !== 'active') {
      return NextResponse.json(
        { error: '账户已被禁用，请联系管理员' },
        { status: 403 }
      )
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password || '')
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      )
    }
    
    // 生成JWT令牌
    const token = generateToken(user.id)
    
    // 生成刷新令牌
    const refreshToken = generateRefreshToken()
    const refreshTokenExpiry = new Date()
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7) // 7天后过期
    
    // 保存刷新令牌到数据库
    await db.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: refreshTokenExpiry
      }
    })
    
    // 更新用户最后登录时间
    await db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    })
    
    // 记录审计日志
    await logAudit(user.id, 'login', 'user', user.id, null, null, request)
    
    // 返回用户信息和令牌
    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({
      user: userWithoutPassword,
      token,
      refreshToken,
      expiresIn: 86400 // 24小时，单位秒
    })
  } catch (error) {
    console.error('用户登录失败:', error)
    return NextResponse.json(
      { error: '登录失败，请稍后重试' },
      { status: 500 }
    )
  }
}