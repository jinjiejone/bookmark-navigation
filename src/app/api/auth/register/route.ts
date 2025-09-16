/**
 * 用户注册API路由
 * 处理新用户注册
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { validateRequestBody } from '@/lib/validation'
import { userSchema } from '@/lib/validation'
import { logAudit } from '@/lib/auth'

/**
 * 用户注册
 */
export async function POST(request: NextRequest) {
  try {
    // 验证请求体
    const validation = await validateRequestBody(request, userSchema.create)
    if (!validation.success) {
      return validation.response
    }
    
    const { username, email, password, name, role, status } = validation.data
    
    // 检查用户名是否已存在
    const existingUserByUsername = await db.user.findUnique({
      where: { username }
    })
    
    if (existingUserByUsername) {
      return NextResponse.json(
        { error: '用户名已存在' },
        { status: 400 }
      )
    }
    
    // 检查邮箱是否已存在
    const existingUserByEmail = await db.user.findUnique({
      where: { email }
    })
    
    if (existingUserByEmail) {
      return NextResponse.json(
        { error: '邮箱已被注册' },
        { status: 400 }
      )
    }
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10)
    
    // 创建新用户
    const newUser = await db.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        name,
        role,
        status
      }
    })
    
    // 记录审计日志
    await logAudit(null, 'create', 'user', newUser.id, null, JSON.stringify({
      username: newUser.username,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      status: newUser.status
    }), request)
    
    // 返回新创建的用户（不包含密码）
    const { password: _, ...userWithoutPassword } = newUser
    return NextResponse.json(userWithoutPassword, { status: 201 })
  } catch (error) {
    console.error('用户注册失败:', error)
    return NextResponse.json(
      { error: '注册失败，请稍后重试' },
      { status: 500 }
    )
  }
}