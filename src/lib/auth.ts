/**
 * 身份验证中间件
 * 提供JWT令牌验证和用户权限检查功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import jwt from 'jsonwebtoken'

// JWT密钥（在生产环境中应使用环境变量）
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

/**
 * 验证JWT令牌并获取用户信息
 * @param request Next.js请求对象
 * @returns 用户对象或null
 */
export async function verifyToken(request: NextRequest) {
  try {
    // 从请求头获取Authorization令牌
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7) // 移除"Bearer "前缀
    
    // 验证JWT令牌
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    
    // 查找用户
    const user = await db.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        status: true,
        avatar: true,
        emailVerified: true
      }
    })
    
    // 检查用户状态
    if (!user || user.status !== 'active') {
      return null
    }
    
    return user
  } catch (error) {
    console.error('令牌验证失败:', error)
    return null
  }
}

/**
 * 检查用户权限
 * @param user 用户对象
 * @param requiredRole 所需角色
 * @returns 是否有权限
 */
export function checkPermission(user: any, requiredRole: string) {
  const roleHierarchy = {
    'user': 0,
    'editor': 1,
    'admin': 2
  }
  
  const userRoleLevel = roleHierarchy[user.role as keyof typeof roleHierarchy] || 0
  const requiredRoleLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0
  
  return userRoleLevel >= requiredRoleLevel
}

/**
 * 身份验证中间件
 * @param request Next.js请求对象
 * @param requiredRole 所需角色（可选）
 * @returns 用户对象或错误响应
 */
export async function authMiddleware(request: NextRequest, requiredRole?: string) {
  const user = await verifyToken(request)
  
  if (!user) {
    return {
      success: false,
      response: NextResponse.json(
        { error: '未授权访问，请先登录' },
        { status: 401 }
      )
    }
  }
  
  if (requiredRole && !checkPermission(user, requiredRole)) {
    return {
      success: false,
      response: NextResponse.json(
        { error: '权限不足' },
        { status: 403 }
      )
    }
  }
  
  return {
    success: true,
    user
  }
}

/**
 * 记录审计日志
 * @param userId 用户ID
 * @param action 操作类型
 * @param entityType 实体类型
 * @param entityId 实体ID
 * @param oldValues 旧值（JSON字符串）
 * @param newValues 新值（JSON字符串）
 * @param request Next.js请求对象
 */
export async function logAudit(
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  oldValues: string | null,
  newValues: string | null,
  request: NextRequest
) {
  try {
    await db.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        oldValues,
        newValues,
        ipAddress: request.headers.get('x-forwarded-for') || 
                   request.headers.get('x-real-ip') || 
                   'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })
  } catch (error) {
    console.error('记录审计日志失败:', error)
  }
}

/**
 * 生成JWT令牌
 * @param userId 用户ID
 * @returns JWT令牌
 */
export function generateToken(userId: string) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' })
}

/**
 * 生成刷新令牌
 * @param userId 用户ID
 * @returns 刷新令牌
 */
export function generateRefreshToken() {
  return require('crypto').randomBytes(40).toString('hex')
}