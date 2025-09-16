/**
 * 数据统计API路由
 * 提供网站数据统计和分析功能
 */
import { NextRequest, NextResponse } from 'next/server'

// 统计数据接口
interface StatsData {
  totalUsers: number
  activeUsers: number
  totalBookmarks: number
  totalCategories: number
  totalViews: number
  totalClicks: number
  userGrowth: {
    date: string
    count: number
  }[]
  bookmarkGrowth: {
    date: string
    count: number
  }[]
  popularCategories: {
    name: string
    count: number
  }[]
  topBookmarks: {
    id: string
    title: string
    url: string
    clicks: number
    categoryId: string
  }[]
}

// 生成日期范围
const generateDateRange = (days: number): string[] => {
  const dates: string[] = []
  const today = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    dates.push(date.toISOString().split('T')[0])
  }
  
  return dates
}

// 生成用户增长数据
const generateUserGrowth = (days: number) => {
  const dates = generateDateRange(days)
  let userCount = Math.floor(Math.random() * 100) + 50 // 初始用户数
  
  return dates.map(date => {
    // 每天随机增长一些用户
    userCount += Math.floor(Math.random() * 20) + 1
    return {
      date,
      count: userCount
    }
  })
}

// 生成书签增长数据
const generateBookmarkGrowth = (days: number) => {
  const dates = generateDateRange(days)
  let bookmarkCount = Math.floor(Math.random() * 500) + 200 // 初始书签数
  
  return dates.map(date => {
    // 每天随机增长一些书签
    bookmarkCount += Math.floor(Math.random() * 50) + 5
    return {
      date,
      count: bookmarkCount
    }
  })
}

// 生成热门分类数据
const generatePopularCategories = () => {
  const categories = [
    '技术开发', '设计资源', '学习资料', '新闻资讯', 
    '娱乐休闲', '生活服务', '购物优惠', '社交媒体',
    '工具软件', '视频平台', '音乐网站', '游戏网站'
  ]
  
  return categories
    .map(name => ({
      name,
      count: Math.floor(Math.random() * 200) + 10
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8) // 取前8个
}

// 生成热门书签数据
const generateTopBookmarks = () => {
  const titles = [
    'GitHub - 全球最大的代码托管平台',
    'Stack Overflow - 程序员问答社区',
    'MDN Web Docs - Web开发文档',
    'YouTube - 全球最大的视频分享平台',
    'Google - 全球最大的搜索引擎',
    'Twitter - 社交媒体平台',
    'Reddit - 社交新闻网站',
    'LinkedIn - 职业社交平台',
    'Wikipedia - 自由百科全书',
    'Amazon - 全球最大的电商平台'
  ]
  
  const urls = [
    'https://github.com',
    'https://stackoverflow.com',
    'https://developer.mozilla.org',
    'https://youtube.com',
    'https://google.com',
    'https://twitter.com',
    'https://reddit.com',
    'https://linkedin.com',
    'https://wikipedia.org',
    'https://amazon.com'
  ]
  
  return titles.map((title, index) => ({
    id: `bookmark-${index}`,
    title,
    url: urls[index],
    clicks: Math.floor(Math.random() * 10000) + 100,
    categoryId: `category-${Math.floor(Math.random() * 12)}`
  }))
  .sort((a, b) => b.clicks - a.clicks)
  .slice(0, 8) // 取前8个
}

/**
 * GET /api/stats
 * 获取统计数据
 */
export async function GET(request: NextRequest) {
  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get('timeRange') || '7d'
    
    // 根据时间范围确定天数
    let days = 7
    switch (timeRange) {
      case '1d':
        days = 1
        break
      case '7d':
        days = 7
        break
      case '30d':
        days = 30
        break
      case '90d':
        days = 90
        break
      case '1y':
        days = 365
        break
    }
    
    // 生成统计数据
    const userGrowth = generateUserGrowth(days)
    const bookmarkGrowth = generateBookmarkGrowth(days)
    const popularCategories = generatePopularCategories()
    const topBookmarks = generateTopBookmarks()
    
    // 计算总数
    const totalUsers = userGrowth[userGrowth.length - 1].count
    const activeUsers = Math.floor(totalUsers * (0.3 + Math.random() * 0.4)) // 活跃用户占总用户的30%-70%
    const totalBookmarks = bookmarkGrowth[bookmarkGrowth.length - 1].count
    const totalCategories = Math.floor(Math.random() * 20) + 10
    const totalViews = Math.floor(Math.random() * 100000) + 50000
    const totalClicks = Math.floor(Math.random() * 50000) + 20000
    
    const stats: StatsData = {
      totalUsers,
      activeUsers,
      totalBookmarks,
      totalCategories,
      totalViews,
      totalClicks,
      userGrowth,
      bookmarkGrowth,
      popularCategories,
      topBookmarks
    }
    
    return NextResponse.json(stats)
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return NextResponse.json(
      { error: '获取统计数据失败' },
      { status: 500 }
    )
  }
}