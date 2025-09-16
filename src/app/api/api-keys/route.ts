/**
 * API密钥管理API路由
 * 处理API密钥的创建、获取、更新和删除
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { apiKeySchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'
import { generateRefreshToken } from '@/lib/auth'

/**
 * 获取所有API密钥
 */
export async function GET(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    // 获取所有API密钥
    const apiKeys = await db.apiKey.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json(apiKeys)
  } catch (error) {
    console.error('获取API密钥失败:', error)
    return NextResponse.json(
      { error: '获取API密钥失败' },
      { status: 500 }
    )
  }
}

/**
 * 创建新API密钥
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, apiKeySchema.create)
    if (!validation.success) {
      return validation.response
    }
    
    const { name, permissions, expiresAt } = validation.data
    
    // 生成API密钥
    const key = generateRefreshToken()
    
    // 创建API密钥记录
    const newApiKey = await db.apiKey.create({
      data: {
        name,
        key,
        permissions,
        expiresAt: expiresAt ? new Date(expiresAt) : null
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'create',
      'apiKey',
      newApiKey.id,
      null,
      JSON.stringify({
        name: newApiKey.name,
        permissions: newApiKey.permissions,
        expiresAt: newApiKey.expiresAt
      }),
      request
    )
    
    // 返回API密钥（只在创建时显示密钥值）
    return NextResponse.json(newApiKey, { status: 201 })
  } catch (error) {
    console.error('创建API密钥失败:', error)
    return NextResponse.json(
      { error: '创建API密钥失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新API密钥
 */
export async function PUT(request: NextRequest) {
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
    
    const { id, name, permissions, expiresAt } = validation.data
    
    // 获取当前API密钥信息
    const currentApiKey = await db.apiKey.findUnique({
      where: { id }
    })
    
    if (!currentApiKey) {
      return NextResponse.json(
        { error: 'API密钥不存在' },
        { status: 404 }
      )
    }
    
    // 更新API密钥
    const updatedApiKey = await db.apiKey.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(permissions && { permissions }),
        ...(expiresAt !== undefined && { expiresAt: expiresAt ? new Date(expiresAt) : null })
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'update',
      'apiKey',
      id,
      JSON.stringify({
        name: currentApiKey.name,
        permissions: currentApiKey.permissions,
        expiresAt: currentApiKey.expiresAt
      }),
      JSON.stringify({
        name: updatedApiKey.name,
        permissions: updatedApiKey.permissions,
        expiresAt: updatedApiKey.expiresAt
      }),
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
export async function DELETE(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: '缺少API密钥ID' },
        { status: 400 }
      )
    }
    
    // 获取API密钥信息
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
      'apiKey',
      id,
      JSON.stringify({
        name: apiKey.name,
        permissions: apiKey.permissions,
        expiresAt: apiKey.expiresAt
      }),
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