/**
 * 统计页面组件
 * 展示网站数据统计和分析功能
 */
'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin-layout'
import { LoadingSpinner } from '@/components/loading-spinner'

// 定义统计数据接口
interface StatsData {
  totalUsers: number
  activeUsers: number
  totalBookmarks: number
  totalCategories: number
  userGrowth: Array<{ date: string; count: number }>
  bookmarkGrowth: Array<{ date: string; count: number }>
  popularCategories: Array<{ name: string; count: number }>
  topBookmarks: Array<{ id: string; title: string; url: string; clicks: number }>
}

// 定义时间范围接口
interface TimeRange {
  value: string
  label: string
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('7d') // 默认7天
  const [chartType, setChartType] = useState('line') // 默认折线图

  // 时间范围选项
  const timeRanges: TimeRange[] = [
    { value: '1d', label: '今天' },
    { value: '7d', label: '近7天' },
    { value: '30d', label: '近30天' },
    { value: '90d', label: '近90天' },
    { value: '1y', label: '近1年' }
  ]

  // 格式化数字
  const formatNumber = (num: number): string => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万'
    }
    return num.toString()
  }

  // 计算增长率
  const calculateGrowthRate = (current: number, previous: number): number => {
    if (previous === 0) return 0
    return ((current - previous) / previous) * 100
  }

  // 获取增长率样式
  const getGrowthRateStyle = (rate: number): string => {
    if (rate > 0) return 'text-green-600'
    if (rate < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  // 获取增长率图标
  const getGrowthRateIcon = (rate: number): string => {
    if (rate > 0) return '↑'
    if (rate < 0) return '↓'
    return '→'
  }

  // 模拟获取统计数据
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true)
      try {
        // 这里应该是API调用，现在使用模拟数据
        setTimeout(() => {
          const mockData: StatsData = {
            totalUsers: 12456,
            activeUsers: 8321,
            totalBookmarks: 45678,
            totalCategories: 128,
            userGrowth: [
              { date: '2023-01-01', count: 10000 },
              { date: '2023-01-02', count: 10200 },
              { date: '2023-01-03', count: 10500 },
              { date: '2023-01-04', count: 11000 },
              { date: '2023-01-05', count: 11500 },
              { date: '2023-01-06', count: 12000 },
              { date: '2023-01-07', count: 12456 }
            ],
            bookmarkGrowth: [
              { date: '2023-01-01', count: 40000 },
              { date: '2023-01-02', count: 41000 },
              { date: '2023-01-03', count: 42000 },
              { date: '2023-01-04', count: 43000 },
              { date: '2023-01-05', count: 44000 },
              { date: '2023-01-06', count: 45000 },
              { date: '2023-01-07', count: 45678 }
            ],
            popularCategories: [
              { name: '开发工具', count: 856 },
              { name: '设计资源', count: 742 },
              { name: '学习资料', count: 635 },
              { name: '新闻资讯', count: 521 },
              { name: '娱乐休闲', count: 487 }
            ],
            topBookmarks: [
              { id: '1', title: 'GitHub', url: 'https://github.com', clicks: 1245 },
              { id: '2', title: 'Stack Overflow', url: 'https://stackoverflow.com', clicks: 987 },
              { id: '3', title: 'MDN Web Docs', url: 'https://developer.mozilla.org', clicks: 856 },
              { id: '4', title: 'YouTube', url: 'https://youtube.com', clicks: 743 },
              { id: '5', title: 'Twitter', url: 'https://twitter.com', clicks: 632 }
            ]
          }
          setStats(mockData)
          setLoading(false)
        }, 1000)
      } catch (error) {
        console.error('获取统计数据失败:', error)
        setLoading(false)
      }
    }

    fetchStats()
  }, [timeRange])

  // 刷新数据
  const refreshData = () => {
    setLoading(true)
    // 重新获取数据
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }

  return (
    <AdminLayout title="数据统计" activeModule="stats">
      <div className="container mx-auto px-4 py-6">
        {/* 页面标题和操作区域 */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">数据统计</h1>
            <p className="text-gray-600">查看网站使用情况和用户行为分析</p>
          </div>
          <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
            <div className="flex items-center">
              <label htmlFor="timeRange" className="mr-2 text-gray-700">时间范围:</label>
              <select
                id="timeRange"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {timeRanges.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center">
              <label htmlFor="chartType" className="mr-2 text-gray-700">图表类型:</label>
              <select
                id="chartType"
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="line">折线图</option>
                <option value="bar">柱状图</option>
              </select>
            </div>
            <button
              onClick={refreshData}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              刷新数据
            </button>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总用户数</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatNumber(stats.totalUsers) : '--'}
                </p>
                {stats && stats.userGrowth.length >= 2 && (
                  <p className={`text-sm ${getGrowthRateStyle(calculateGrowthRate(
                    stats.userGrowth[stats.userGrowth.length - 1].count,
                    stats.userGrowth[stats.userGrowth.length - 2].count
                  ))}`}>
                    {getGrowthRateIcon(calculateGrowthRate(
                      stats.userGrowth[stats.userGrowth.length - 1].count,
                      stats.userGrowth[stats.userGrowth.length - 2].count
                    ))} {Math.abs(calculateGrowthRate(
                      stats.userGrowth[stats.userGrowth.length - 1].count,
                      stats.userGrowth[stats.userGrowth.length - 2].count
                    )).toFixed(1)}%
                  </p>
                )}
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">活跃用户</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatNumber(stats.activeUsers) : '--'}
                </p>
                {stats && (
                  <p className="text-sm text-gray-600">
                    占比 {((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}%
                  </p>
                )}
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总书签数</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatNumber(stats.totalBookmarks) : '--'}
                </p>
                {stats && stats.bookmarkGrowth.length >= 2 && (
                  <p className={`text-sm ${getGrowthRateStyle(calculateGrowthRate(
                    stats.bookmarkGrowth[stats.bookmarkGrowth.length - 1].count,
                    stats.bookmarkGrowth[stats.bookmarkGrowth.length - 2].count
                  ))}`}>
                    {getGrowthRateIcon(calculateGrowthRate(
                      stats.bookmarkGrowth[stats.bookmarkGrowth.length - 1].count,
                      stats.bookmarkGrowth[stats.bookmarkGrowth.length - 2].count
                    ))} {Math.abs(calculateGrowthRate(
                      stats.bookmarkGrowth[stats.bookmarkGrowth.length - 1].count,
                      stats.bookmarkGrowth[stats.bookmarkGrowth.length - 2].count
                    )).toFixed(1)}%
                  </p>
                )}
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总分类数</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatNumber(stats.totalCategories) : '--'}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* 用户增长图表 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">用户增长趋势</h2>
            {loading ? (
              <div className="flex justify-center py-4">
                <LoadingSpinner text="加载中..." />
              </div>
            ) : stats && stats.userGrowth.length > 0 ? (
              <div className="h-64">
                {/* 这里应该使用图表库如 Chart.js 或 Recharts 来渲染图表 */}
                {/* 由于没有安装这些库，这里只显示一个占位符 */}
                <div className="h-full flex items-center justify-center border border-gray-200 rounded">
                  <div className="text-center">
                    <p className="text-gray-500 mb-2">用户增长趋势图</p>
                    <p className="text-sm text-gray-400">
                      {chartType === 'line' ? '折线图' : '柱状图'} - {timeRanges.find(r => r.value === timeRange)?.label}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">暂无数据</p>
            )}
          </div>

          {/* 书签增长图表 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">书签增长趋势</h2>
            {loading ? (
              <div className="flex justify-center py-4">
                <LoadingSpinner text="加载中..." />
              </div>
            ) : stats && stats.bookmarkGrowth.length > 0 ? (
              <div className="h-64">
                {/* 这里应该使用图表库如 Chart.js 或 Recharts 来渲染图表 */}
                {/* 由于没有安装这些库，这里只显示一个占位符 */}
                <div className="h-full flex items-center justify-center border border-gray-200 rounded">
                  <div className="text-center">
                    <p className="text-gray-500 mb-2">书签增长趋势图</p>
                    <p className="text-sm text-gray-400">
                      {chartType === 'line' ? '折线图' : '柱状图'} - {timeRanges.find(r => r.value === timeRange)?.label}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">暂无数据</p>
            )}
          </div>
        </div>

        {/* 热门分类和热门书签 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 热门分类 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">热门分类</h2>
            {loading ? (
              <div className="flex justify-center py-4">
                <LoadingSpinner text="加载中..." />
              </div>
            ) : stats && stats.popularCategories.length > 0 ? (
              <div className="space-y-3">
                {stats.popularCategories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        <span className="text-blue-800 font-medium">{index + 1}</span>
                      </div>
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-600 mr-2">{category.count} 个书签</span>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(category.count / stats.popularCategories[0].count) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">暂无数据</p>
            )}
          </div>

          {/* 热门书签 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">热门书签</h2>
            {loading ? (
              <div className="flex justify-center py-4">
                <LoadingSpinner text="加载中..." />
              </div>
            ) : stats && stats.topBookmarks.length > 0 ? (
              <div className="space-y-3">
                {stats.topBookmarks.map((bookmark, index) => (
                  <div key={bookmark.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                        <span className="text-purple-800 font-medium">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{bookmark.title}</p>
                        <p className="text-sm text-gray-500 truncate max-w-xs">{bookmark.url}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-600 mr-2">{bookmark.clicks} 次点击</span>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full" 
                          style={{ width: `${(bookmark.clicks / stats.topBookmarks[0].clicks) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">暂无数据</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}