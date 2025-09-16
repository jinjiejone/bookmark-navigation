import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * 分类API路由
 * 处理分类的获取和创建操作
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { categorySchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'

/**
 * 获取所有分类及其导航链接
 */
export async function GET(request: NextRequest) {
  try {
    // 从数据库获取所有分类，并包含关联的导航链接
    const categories = await db.category.findMany({
      include: {
        navigations: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(categories)
  } catch (error) {
    console.error('获取分类失败:', error)
    return NextResponse.json(
      { error: '获取分类失败' },
      { status: 500 }
    )
  }
}

/**
 * 创建新分类
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份和编辑权限
    const auth = await authMiddleware(request, 'editor')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, categorySchema.create)
    if (!validation.success) {
      return validation.response
    }
    
    const { name, icon, description } = validation.data
    
    // 创建新分类
    const newCategory = await db.category.create({
      data: {
        name,
        icon,
        description: description || null
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'create',
      'category',
      newCategory.id,
      null,
      JSON.stringify({
        name: newCategory.name,
        icon: newCategory.icon,
        description: newCategory.description
      }),
      request
    )
    
    return NextResponse.json(newCategory, { status: 201 })
  } catch (error) {
    console.error('创建分类失败:', error)
    return NextResponse.json(
      { error: '创建分类失败' },
      { status: 500 }
    )
  }
}