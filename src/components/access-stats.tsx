/**
 * 访问统计组件
 * 显示书签访问次数和热门书签
 */
'use client'

import React, { useState, useEffect } from 'react'

interface BookmarkStats {
  id: string
  title: string
  url: string
  icon: string
  visits: number
  lastVisited: string
}

interface AccessStatsProps {
  bookmarks: BookmarkStats[]
  onBookmarkClick?: (url: string) => void
}

/**
 * 访问统计组件
 * @param bookmarks - 书签数据
 * @param onBookmarkClick - 书签点击回调函数
 */
export function AccessStats({ bookmarks, onBookmarkClick }: AccessStatsProps) {
  const [popularBookmarks, setPopularBookmarks] = useState<BookmarkStats[]>([])
  const [recentBookmarks, setRecentBookmarks] = useState<BookmarkStats[]>([])
  const [activeTab, setActiveTab] = useState<'popular' | 'recent'>('popular')

  // 处理书签点击
  const handleBookmarkClick = (url: string) => {
    if (onBookmarkClick) {
      onBookmarkClick(url)
    } else {
      window.open(url, '_blank')
    }
  }

  // 初始化数据
  useEffect(() => {
    // 按访问次数排序，获取热门书签
    const sortedByVisits = [...bookmarks]
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 10)
    
    // 按最后访问时间排序，获取最近访问的书签
    const sortedByDate = [...bookmarks]
      .sort((a, b) => new Date(b.lastVisited).getTime() - new Date(a.lastVisited).getTime())
      .slice(0, 10)
    
    setPopularBookmarks(sortedByVisits)
    setRecentBookmarks(sortedByDate)
  }, [bookmarks])

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      return '今天'
    } else if (diffDays === 1) {
      return '昨天'
    } else if (diffDays < 7) {
      return `${diffDays}天前`
    } else if (diffDays < 30) {
      return `${Math.floor(diffDays / 7)}周前`
    } else if (diffDays < 365) {
      return `${Math.floor(diffDays / 30)}个月前`
    } else {
      return `${Math.floor(diffDays / 365)}年前`
    }
  }

  // 渲染书签列表
  const renderBookmarkList = (bookmarks: BookmarkStats[]) => {
    return (
      <div className="space-y-2">
        {bookmarks.length > 0 ? (
          bookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              onClick={() => handleBookmarkClick(bookmark.url)}
              className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-blue-50 rounded-md mr-3">
                <i className={`${bookmark.icon} text-blue-500`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-900 truncate">{bookmark.title}</h4>
                  <span className="text-xs text-gray-500 ml-2">#{bookmarks.indexOf(bookmark) + 1}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500 truncate">{bookmark.url}</span>
                  <div className="flex items-center text-xs text-gray-500">
                    <i className="fas fa-eye mr-1"></i>
                    <span>{bookmark.visits}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500">
            暂无数据
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 relative z-10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">访问统计</h3>
        <div className="flex border border-gray-200 rounded-md overflow-hidden">
          <button
            onClick={() => setActiveTab('popular')}
            className={`px-3 py-1 text-sm transition-colors ${
              activeTab === 'popular'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            热门书签
          </button>
          <button
            onClick={() => setActiveTab('recent')}
            className={`px-3 py-1 text-sm transition-colors ${
              activeTab === 'recent'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            最近访问
          </button>
        </div>
      </div>

      <div className="mt-4">
        {activeTab === 'popular' ? (
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">最受欢迎的书签</h4>
              <p className="text-xs text-gray-500">根据访问次数排序</p>
            </div>
            {renderBookmarkList(popularBookmarks)}
          </div>
        ) : (
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">最近访问的书签</h4>
              <p className="text-xs text-gray-500">根据最后访问时间排序</p>
            </div>
            {renderBookmarkList(recentBookmarks)}
          </div>
        )}
      </div>
    </div>
  )
}