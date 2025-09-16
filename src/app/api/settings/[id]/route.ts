/**
 * 系统设置ID路由API
 * 提供系统设置的获取、更新和删除功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authMiddleware, logAudit } from '@/lib/auth'
import { validateRequestBody } from '@/lib/validation'
import { systemSettingSchema } from '@/lib/schemas'

/**
 * 获取单个系统设置
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和查看权限
    const auth = await authMiddleware(request, 'viewer')
    if (!auth.success) {
      return auth.response
    }
    
    const setting = await db.systemSetting.findUnique({
      where: { id: params.id }
    })
    
    if (!setting) {
      return NextResponse.json(
        { error: '设置不存在' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(setting)
  } catch (error) {
    console.error('获取系统设置失败:', error)
    return NextResponse.json(
      { error: '获取系统设置失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新系统设置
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
    const validation = await validateRequestBody(request, systemSettingSchema.update)
    if (!validation.success) {
      return validation.response
    }
    
    const data = validation.data
    
    // 检查设置是否存在
    const existingSetting = await db.systemSetting.findUnique({
      where: { id: params.id }
    })
    
    if (!existingSetting) {
      return NextResponse.json(
        { error: '设置不存在' },
        { status: 404 }
      )
    }
    
    // 更新设置
    const updatedSetting = await db.systemSetting.update({
      where: { id: params.id },
      data
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'update',
      'system_setting',
      params.id,
      JSON.stringify(existingSetting),
      JSON.stringify(updatedSetting),
      request
    )
    
    return NextResponse.json(updatedSetting)
  } catch (error) {
    console.error('更新系统设置失败:', error)
    return NextResponse.json(
      { error: '更新系统设置失败' },
      { status: 500 }
    )
  }
}

/**
 * 删除系统设置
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
    
    // 检查设置是否存在
    const setting = await db.systemSetting.findUnique({
      where: { id: params.id }
    })
    
    if (!setting) {
      return NextResponse.json(
        { error: '设置不存在' },
        { status: 404 }
      )
    }
    
    // 删除设置
    await db.systemSetting.delete({
      where: { id: params.id }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'delete',
      'system_setting',
      params.id,
      JSON.stringify(setting),
      null,
      request
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除系统设置失败:', error)
    return NextResponse.json(
      { error: '删除系统设置失败' },
      { status: 500 }
    )
  }
}