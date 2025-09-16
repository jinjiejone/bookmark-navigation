/**
 * 搜索API路由
 * 提供书签和分类的搜索功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * 搜索书签和分类
 */
export async function GET(request: NextRequest) {
  try {
    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    const type = searchParams.get('type') || 'all' // 'all', 'bookmarks', 'categories'
    
    if (!query || query.trim() === '') {
      return NextResponse.json(
        { error: '搜索关键词不能为空' },
        { status: 400 }
      )
    }
    
    const results: any = {
      bookmarks: [],
      categories: []
    }
    
    // 搜索书签
    if (type === 'all' || type === 'bookmarks') {
      results.bookmarks = await db.navigation.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { url: { contains: query, mode: 'insensitive' } }
          ]
        },
        include: {
          category: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
    }
    
    // 搜索分类
    if (type === 'all' || type === 'categories') {
      results.categories = await db.category.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        },
        include: {
          navigations: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
    }
    
    return NextResponse.json(results)
  } catch (error) {
    console.error('搜索失败:', error)
    return NextResponse.json(
      { error: '搜索失败' },
      { status: 500 }
    )
  }
}