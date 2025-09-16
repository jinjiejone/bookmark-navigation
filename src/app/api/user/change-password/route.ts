/**
 * 密码更改API路由
 * 处理用户密码更改
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { userSchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'
import bcrypt from 'bcryptjs'

/**
 * 更改用户密码
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份
    const auth = await authMiddleware(request)
    if (!auth.success) {
      return auth.response
    }
    
    const user = auth.user
    
    // 验证请求体
    const validation = await validateRequestBody(request, userSchema.changePassword)
    if (!validation.success) {
      return validation.response
    }
    
    const { currentPassword, newPassword } = validation.data
    
    // 获取用户当前信息
    const currentUser = await db.user.findUnique({
      where: { id: user.id }
    })
    
    if (!currentUser || !currentUser.password) {
      return NextResponse.json(
        { error: '用户不存在或密码未设置' },
        { status: 404 }
      )
    }
    
    // 验证当前密码
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, currentUser.password)
    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        { error: '当前密码错误' },
        { status: 400 }
      )
    }
    
    // 加密新密码
    const hashedNewPassword = await bcrypt.hash(newPassword, 10)
    
    // 更新密码
    await db.user.update({
      where: { id: user.id },
      data: { password: hashedNewPassword }
    })
    
    // 删除用户的所有刷新令牌，强制重新登录
    await db.refreshToken.deleteMany({
      where: { userId: user.id }
    })
    
    // 删除用户的所有会话
    await db.session.deleteMany({
      where: { userId: user.id }
    })
    
    // 记录审计日志
    await logAudit(user.id, 'update', 'user', user.id, null, 'password_changed', request)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('更改密码失败:', error)
    return NextResponse.json(
      { error: '更改密码失败，请稍后重试' },
      { status: 500 }
    )
  }
}