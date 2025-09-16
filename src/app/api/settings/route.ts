/**
 * 系统设置API路由
 * 处理系统设置的获取、创建、更新和删除操作
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { systemSettingSchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'

/**
 * 获取系统设置
 * 可以获取单个设置或所有设置
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const key = searchParams.get('key')
    
    if (key) {
      // 获取单个设置
      const setting = await db.systemSetting.findUnique({
        where: { key }
      })
      
      if (!setting) {
        return NextResponse.json(
          { error: '设置不存在' },
          { status: 404 }
        )
      }
      
      return NextResponse.json(setting)
    } else {
      // 获取所有设置
      const settings = await db.systemSetting.findMany({
        orderBy: {
          key: 'asc'
        }
      })
      
      return NextResponse.json(settings)
    }
  } catch (error) {
    console.error('获取系统设置失败:', error)
    return NextResponse.json(
      { error: '获取系统设置失败' },
      { status: 500 }
    )
  }
}

/**
 * 创建或更新系统设置
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, systemSettingSchema.create)
    if (!validation.success) {
      return validation.response
    }
    
    const { key, value, description } = validation.data
    
    // 尝试更新现有设置
    const existingSetting = await db.systemSetting.findUnique({
      where: { key }
    })
    
    let setting
    
    if (existingSetting) {
      // 更新现有设置
      setting = await db.systemSetting.update({
        where: { key },
        data: {
          value: String(value),
          description: description || null
        }
      })
      
      // 记录审计日志
      await logAudit(
        auth.user.id,
        'update',
        'systemSetting',
        setting.key,
        JSON.stringify({
          key: existingSetting.key,
          value: existingSetting.value,
          description: existingSetting.description
        }),
        JSON.stringify({
          key: setting.key,
          value: setting.value,
          description: setting.description
        }),
        request
      )
    } else {
      // 创建新设置
      setting = await db.systemSetting.create({
        data: {
          key,
          value: String(value),
          description: description || null
        }
      })
      
      // 记录审计日志
      await logAudit(
        auth.user.id,
        'create',
        'systemSetting',
        setting.key,
        null,
        JSON.stringify({
          key: setting.key,
          value: setting.value,
          description: setting.description
        }),
        request
      )
    }
    
    return NextResponse.json(setting)
  } catch (error) {
    console.error('保存系统设置失败:', error)
    return NextResponse.json(
      { error: '保存系统设置失败' },
      { status: 500 }
    )
  }
}

/**
 * 删除系统设置
 */
export async function DELETE(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { searchParams } = new URL(request.url)
    const key = searchParams.get('key')
    
    if (!key) {
      return NextResponse.json(
        { error: '设置键为必填项' },
        { status: 400 }
      )
    }
    
    // 检查设置是否存在
    const setting = await db.systemSetting.findUnique({
      where: { key }
    })
    
    if (!setting) {
      return NextResponse.json(
        { error: '设置不存在' },
        { status: 404 }
      )
    }
    
    // 删除设置
    await db.systemSetting.delete({
      where: { key }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'delete',
      'systemSetting',
      key,
      JSON.stringify({
        key: setting.key,
        value: setting.value,
        description: setting.description
      }),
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