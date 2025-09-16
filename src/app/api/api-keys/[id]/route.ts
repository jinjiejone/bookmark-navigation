/**
 * 单个API密钥API路由
 * 提供单个API密钥的获取、更新和删除功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authMiddleware, logAudit } from '@/lib/auth'
import { validateRequestBody } from '@/lib/validation'
import { apiKeySchema } from '@/lib/schemas'

/**
 * 获取单个API密钥
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = params
    
    // 获取API密钥
    const apiKey = await db.apiKey.findUnique({
      where: { id }
    })
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API密钥不存在' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(apiKey)
  } catch (error) {
    console.error('获取API密钥失败:', error)
    return NextResponse.json(
      { error: '获取API密钥失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新API密钥
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, apiKeySchema.update)
    if (!validation.success) {
      return validation.response
    }
    
    const data = validation.data
    const { id } = params
    
    // 检查API密钥是否存在
    const existingApiKey = await db.apiKey.findUnique({
      where: { id }
    })
    
    if (!existingApiKey) {
      return NextResponse.json(
        { error: 'API密钥不存在' },
        { status: 404 }
      )
    }
    
    // 更新API密钥
    const updatedApiKey = await db.apiKey.update({
      where: { id },
      data
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'update',
      'api_key',
      id,
      JSON.stringify(existingApiKey),
      JSON.stringify(updatedApiKey),
      request
    )
    
    return NextResponse.json(updatedApiKey)
  } catch (error) {
    console.error('更新API密钥失败:', error)
    return NextResponse.json(
      { error: '更新API密钥失败' },
      { status: 500 }
    )
  }
}

/**
 * 删除API密钥
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = params
    
    // 检查API密钥是否存在
    const apiKey = await db.apiKey.findUnique({
      where: { id }
    })
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API密钥不存在' },
        { status: 404 }
      )
    }
    
    // 删除API密钥
    await db.apiKey.delete({
      where: { id }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'delete',
      'api_key',
      id,
      JSON.stringify(apiKey),
      null,
      request
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除API密钥失败:', error)
    return NextResponse.json(
      { error: '删除API密钥失败' },
      { status: 500 }
    )
  }
}