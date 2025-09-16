/**
 * 单个书签API路由
 * 提供单个书签的获取、更新和删除功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authMiddleware, logAudit } from '@/lib/auth'
import { validateRequestBody } from '@/lib/validation'
import { bookmarkSchema } from '@/lib/schemas'

/**
 * 获取单个书签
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
    
    const { id } = params
    
    // 获取书签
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
    
    return NextResponse.json(bookmark)
  } catch (error) {
    console.error('获取书签失败:', error)
    return NextResponse.json(
      { error: '获取书签失败' },
      { status: 500 }
    )
  }
}

/**
 * 更新书签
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
    
    const { id } = params
    
    // 验证请求体
    const validation = await validateRequestBody(request, bookmarkSchema.update)
    if (!validation.success) {
      return validation.response
    }
    
    const data = validation.data
    
    // 检查书签是否存在
    const existingBookmark = await db.navigation.findUnique({
      where: { id }
    })
    
    if (!existingBookmark) {
      return NextResponse.json(
        { error: '书签不存在' },
        { status: 404 }
      )
    }
    
    // 更新书签
    const updatedBookmark = await db.navigation.update({
      where: { id },
      data,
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
      JSON.stringify(existingBookmark),
      JSON.stringify(updatedBookmark),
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
    
    const { id } = params
    
    // 检查书签是否存在
    const bookmark = await db.navigation.findUnique({
      where: { id }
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
      JSON.stringify(bookmark),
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