/**
 * 分类ID API路由
 * 处理单个分类的获取、更新和删除操作
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { categorySchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'

/**
 * 获取单个分类
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const category = await db.category.findUnique({
      where: { id: params.id },
      include: {
        navigations: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })
    
    if (!category) {
      return NextResponse.json(
        { error: '分类不存在' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(category)
  } catch (error) {
    console.error('获取分类失败:', error)
    return NextResponse.json(
      { error: '获取分类失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新分类
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和编辑权限
    const auth = await authMiddleware(request, 'editor')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, categorySchema.update)
    if (!validation.success) {
      return validation.response
    }
    
    const { name, icon, description } = validation.data
    
    // 获取当前分类信息用于审计日志
    const currentCategory = await db.category.findUnique({
      where: { id: params.id }
    })
    
    if (!currentCategory) {
      return NextResponse.json(
        { error: '分类不存在' },
        { status: 404 }
      )
    }
    
    // 更新分类
    const updatedCategory = await db.category.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(icon && { icon }),
        ...(description !== undefined && { description: description || null })
      },
      include: {
        navigations: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'update',
      'category',
      params.id,
      JSON.stringify({
        name: currentCategory.name,
        icon: currentCategory.icon,
        description: currentCategory.description
      }),
      JSON.stringify({
        name: updatedCategory.name,
        icon: updatedCategory.icon,
        description: updatedCategory.description
      }),
      request
    )
    
    return NextResponse.json(updatedCategory)
  } catch (error) {
    console.error('更新分类失败:', error)
    return NextResponse.json(
      { error: '更新分类失败' },
      { status: 500 }
    )
  }
}

/**
 * 删除分类
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和编辑权限
    const auth = await authMiddleware(request, 'editor')
    if (!auth.success) {
      return auth.response
    }
    
    // 获取分类信息用于审计日志
    const category = await db.category.findUnique({
      where: { id: params.id },
      include: {
        navigations: true
      }
    })
    
    if (!category) {
      return NextResponse.json(
        { error: '分类不存在' },
        { status: 404 }
      )
    }
    
    // 删除分类（关联的导航链接会自动删除，因为设置了onDelete: Cascade）
    await db.category.delete({
      where: { id: params.id }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'delete',
      'category',
      params.id,
      JSON.stringify({
        name: category.name,
        icon: category.icon,
        description: category.description,
        navigationCount: category.navigations.length
      }),
      null,
      request
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除分类失败:', error)
    return NextResponse.json(
      { error: '删除分类失败' },
      { status: 500 }
    )
  }
}