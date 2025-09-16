/**
 * 书签管理API路由
 * 处理书签的增删改查操作
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateRequestBody } from '@/lib/validation'
import { navigationSchema } from '@/lib/validation'
import { authMiddleware, logAudit } from '@/lib/auth'

/**
 * 获取所有书签
 */
export async function GET(request: NextRequest) {
  try {
    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const search = searchParams.get('search')
    
    // 构建查询条件
    const where: any = {}
    
    if (categoryId) {
      where.categoryId = categoryId
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { url: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    // 从数据库获取书签
    const bookmarks = await db.navigation.findMany({
      where,
      include: {
        category: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(bookmarks)
  } catch (error) {
    console.error('获取书签失败:', error)
    return NextResponse.json(
      { error: '获取书签失败' },
      { status: 500 }
    )
  }
}

/**
 * 创建新书签
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份和编辑权限
    const auth = await authMiddleware(request, 'editor')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, navigationSchema.create)
    if (!validation.success) {
      return validation.response
    }
    
    const { name, url, icon, description, categoryId } = validation.data
    
    // 创建新书签
    const newBookmark = await db.navigation.create({
      data: {
        name,
        url,
        icon: icon || 'fas fa-link',
        description: description || null,
        categoryId
      },
      include: {
        category: true
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'create',
      'bookmark',
      newBookmark.id,
      null,
      JSON.stringify({
        name: newBookmark.name,
        url: newBookmark.url,
        icon: newBookmark.icon,
        description: newBookmark.description,
        categoryId: newBookmark.categoryId
      }),
      request
    )
    
    return NextResponse.json(newBookmark, { status: 201 })
  } catch (error) {
    console.error('创建书签失败:', error)
    return NextResponse.json(
      { error: '创建书签失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新书签
 */
export async function PUT(request: NextRequest) {
  try {
    // 验证用户身份和编辑权限
    const auth = await authMiddleware(request, 'editor')
    if (!auth.success) {
      return auth.response
    }
    
    // 验证请求体
    const validation = await validateRequestBody(request, navigationSchema.update)
    if (!validation.success) {
      return validation.response
    }
    
    const { id, name, url, icon, description, categoryId } = validation.data
    
    // 获取当前书签信息用于审计日志
    const currentBookmark = await db.navigation.findUnique({
      where: { id }
    })
    
    if (!currentBookmark) {
      return NextResponse.json(
        { error: '书签不存在' },
        { status: 404 }
      )
    }
    
    // 更新书签
    const updatedBookmark = await db.navigation.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(url !== undefined && { url }),
        ...(icon !== undefined && { icon }),
        ...(description !== undefined && { description: description || null }),
        ...(categoryId !== undefined && { categoryId })
      },
      include: {
        category: true
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'update',
      'bookmark',
      id,
      JSON.stringify({
        name: currentBookmark.name,
        url: currentBookmark.url,
        icon: currentBookmark.icon,
        description: currentBookmark.description,
        categoryId: currentBookmark.categoryId
      }),
      JSON.stringify({
        name: updatedBookmark.name,
        url: updatedBookmark.url,
        icon: updatedBookmark.icon,
        description: updatedBookmark.description,
        categoryId: updatedBookmark.categoryId
      }),
      request
    )
    
    return NextResponse.json(updatedBookmark)
  } catch (error) {
    console.error('更新书签失败:', error)
    return NextResponse.json(
      { error: '更新书签失败' },
      { status: 500 }
    )
  }
}

/**
 * 删除书签
 */
export async function DELETE(request: NextRequest) {
  try {
    // 验证用户身份和编辑权限
    const auth = await authMiddleware(request, 'editor')
    if (!auth.success) {
      return auth.response
    }
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: '书签ID为必填项' },
        { status: 400 }
      )
    }
    
    // 获取书签信息用于审计日志
    const bookmark = await db.navigation.findUnique({
      where: { id },
      include: {
        category: true
      }
    })
    
    if (!bookmark) {
      return NextResponse.json(
        { error: '书签不存在' },
        { status: 404 }
      )
    }
    
    // 删除书签
    await db.navigation.delete({
      where: { id }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'delete',
      'bookmark',
      id,
      JSON.stringify({
        name: bookmark.name,
        url: bookmark.url,
        icon: bookmark.icon,
        description: bookmark.description,
        categoryId: bookmark.categoryId,
        categoryName: bookmark.category.name
      }),
      null,
      request
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除书签失败:', error)
    return NextResponse.json(
      { error: '删除书签失败' },
      { status: 500 }
    )
  }
}