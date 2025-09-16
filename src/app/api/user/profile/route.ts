/**
 * 用户资料API路由
 * 处理用户信息的获取和更新
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { userSchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'
import bcrypt from 'bcryptjs'

/**
 * 获取当前用户信息
 */
export async function GET(request: NextRequest) {
  try {
    // 验证用户身份
    const auth = await authMiddleware(request)
    if (!auth.success) {
      return auth.response
    }
    
    const user = auth.user
    
    // 返回用户信息
    return NextResponse.json(user)
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return NextResponse.json(
      { error: '获取用户信息失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新用户信息
 */
export async function PUT(request: NextRequest) {
  try {
    // 验证用户身份
    const auth = await authMiddleware(request)
    if (!auth.success) {
      return auth.response
    }
    
    const user = auth.user
    
    // 验证请求体
    const validation = await validateRequestBody(request, userSchema.update)
    if (!validation.success) {
      return validation.response
    }
    
    const { id, password, ...updateData } = validation.data
    
    // 确保用户只能更新自己的信息，除非是管理员
    if (id !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: '权限不足' },
        { status: 403 }
      )
    }
    
    // 获取当前用户信息用于审计日志
    const currentUser = await db.user.findUnique({
      where: { id: id || user.id }
    })
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }
    
    // 如果提供了密码，则加密
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }
    
    // 更新用户信息
    const updatedUser = await db.user.update({
      where: { id: id || user.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        status: true,
        avatar: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true
      }
    })
    
    // 记录审计日志
    await logAudit(
      user.id,
      'update',
      'user',
      updatedUser.id,
      JSON.stringify({
        username: currentUser.username,
        email: currentUser.email,
        name: currentUser.name,
        role: currentUser.role,
        status: currentUser.status,
        avatar: currentUser.avatar
      }),
      JSON.stringify({
        username: updatedUser.username,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        status: updatedUser.status,
        avatar: updatedUser.avatar
      }),
      request
    )
    
    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('更新用户信息失败:', error)
    return NextResponse.json(
      { error: '更新用户信息失败' },
      { status: 500 }
    )
  }
}