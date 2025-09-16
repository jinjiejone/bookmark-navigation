/**
 * 数据验证工具
 * 提供API请求数据验证功能
 */
import { z } from 'zod'
import { NextRequest, NextResponse } from 'next/server'

// 用户验证模式
export const userSchema = {
  // 创建用户
  create: z.object({
    username: z.string().min(3, '用户名至少需要3个字符').max(20, '用户名不能超过20个字符'),
    email: z.string().email('请输入有效的邮箱地址'),
    password: z.string().min(6, '密码至少需要6个字符'),
    name: z.string().optional(),
    role: z.enum(['user', 'editor', 'admin']).optional().default('user'),
    status: z.enum(['active', 'inactive', 'banned']).optional().default('active')
  }),
  
  // 更新用户
  update: z.object({
    id: z.string().cuid(),
    username: z.string().min(3, '用户名至少需要3个字符').max(20, '用户名不能超过20个字符').optional(),
    email: z.string().email('请输入有效的邮箱地址').optional(),
    password: z.string().min(6, '密码至少需要6个字符').optional(),
    name: z.string().optional(),
    role: z.enum(['user', 'editor', 'admin']).optional(),
    status: z.enum(['active', 'inactive', 'banned']).optional(),
    avatar: z.string().url('请输入有效的头像URL').optional()
  }),
  
  // 登录
  login: z.object({
    username: z.string().min(1, '请输入用户名'),
    password: z.string().min(1, '请输入密码')
  }),
  
  // 更改密码
  changePassword: z.object({
    currentPassword: z.string().min(1, '请输入当前密码'),
    newPassword: z.string().min(6, '新密码至少需要6个字符'),
    confirmPassword: z.string().min(1, '请确认新密码')
  }).refine(data => data.newPassword === data.confirmPassword, {
    message: '两次输入的密码不一致',
    path: ['confirmPassword']
  })
}

// 分类验证模式
export const categorySchema = {
  // 创建分类
  create: z.object({
    name: z.string().min(1, '分类名称不能为空').max(50, '分类名称不能超过50个字符'),
    icon: z.string().min(1, '图标不能为空'),
    description: z.string().max(200, '描述不能超过200个字符').optional()
  }),
  
  // 更新分类
  update: z.object({
    id: z.string().cuid(),
    name: z.string().min(1, '分类名称不能为空').max(50, '分类名称不能超过50个字符').optional(),
    icon: z.string().min(1, '图标不能为空').optional(),
    description: z.string().max(200, '描述不能超过200个字符').optional()
  })
}

// 导航链接验证模式
export const navigationSchema = {
  // 创建导航链接
  create: z.object({
    name: z.string().min(1, '链接名称不能为空').max(100, '链接名称不能超过100个字符'),
    url: z.string().url('请输入有效的URL'),
    icon: z.string().min(1, '图标不能为空'),
    description: z.string().max(200, '描述不能超过200个字符').optional(),
    categoryId: z.string().cuid('请选择有效的分类')
  }),
  
  // 更新导航链接
  update: z.object({
    id: z.string().cuid(),
    name: z.string().min(1, '链接名称不能为空').max(100, '链接名称不能超过100个字符').optional(),
    url: z.string().url('请输入有效的URL').optional(),
    icon: z.string().min(1, '图标不能为空').optional(),
    description: z.string().max(200, '描述不能超过200个字符').optional(),
    categoryId: z.string().cuid('请选择有效的分类').optional()
  })
}

// 系统设置验证模式
export const settingSchema = {
  // 创建或更新设置
  createOrUpdate: z.object({
    key: z.string().min(1, '设置键不能为空').max(50, '设置键不能超过50个字符'),
    value: z.string(),
    description: z.string().max(200, '描述不能超过200个字符').optional()
  })
}

// API密钥验证模式
export const apiKeySchema = {
  // 创建API密钥
  create: z.object({
    name: z.string().min(1, '名称不能为空').max(50, '名称不能超过50个字符'),
    permissions: z.string().min(1, '权限不能为空'),
    expiresAt: z.string().datetime('请输入有效的过期时间').optional()
  }),
  
  // 更新API密钥
  update: z.object({
    id: z.string().cuid(),
    name: z.string().min(1, '名称不能为空').max(50, '名称不能超过50个字符').optional(),
    permissions: z.string().min(1, '权限不能为空').optional(),
    expiresAt: z.string().datetime('请输入有效的过期时间').optional()
  })
}

// 验证数据
export function validateData<T>(schema: z.ZodSchema<T>, data: any): { success: true; data: T } | { success: false; error: string } {
  try {
    const validatedData = schema.parse(data)
    return { success: true, data: validatedData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessage = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ')
      return { success: false, error: errorMessage }
    }
    return { success: false, error: '数据验证失败' }
  }
}

// 验证请求体
export async function validateRequestBody<T>(request: NextRequest, schema: z.ZodSchema<T>): Promise<{ success: true; data: T } | { success: false; error: string; response: NextResponse }> {
  try {
    const body = await request.json()
    const validation = validateData(schema, body)
    
    if (!validation.success) {
      return {
        success: false,
        error: validation.error,
        response: new NextResponse(
          JSON.stringify({ error: validation.error }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
      }
    }
    
    return { success: true, data: validation.data }
  } catch (error) {
    return {
      success: false,
      error: '无效的请求体',
      response: new NextResponse(
        JSON.stringify({ error: '无效的请求体' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }
  }
}