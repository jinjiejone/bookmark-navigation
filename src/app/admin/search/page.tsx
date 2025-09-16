/**
 * 搜索结果页面
 * 提供搜索功能并展示搜索结果
 */
"use client"

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { NavigationCard } from '@/components/navigation-card'
import { LoadingSpinner } from '@/components/loading-spinner'
import { ErrorAlert } from '@/components/error-alert'
import AdminLayout from '@/components/admin-layout'

interface SearchResult {
  type: 'bookmark' | 'category'
  id: string
  name: string
  url?: string
  icon: string
  description?: string
  category?: {
    id: string
    name: string
    icon: string
  }
}

/**
 * 搜索结果页面组件
 */
export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 获取搜索结果
  const fetchSearchResults = async () => {
    if (!query) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)

      if (!response.ok) {
        throw new Error('搜索失败')
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '搜索失败')
    } finally {
      setLoading(false)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchSearchResults()
  }, [query])

  // 打开书签链接
  const handleBookmarkClick = (url: string) => {
    window.open(url, '_blank')
  }

  return (
    <AdminLayout title="搜索结果" activeModule="search">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">搜索结果</h1>
          <p className="text-gray-600">
            搜索关键词: <span className="font-semibold">"{query}"</span>
          </p>
        </div>

            {/* 错误提示 */}
            {error && (
              <div className="mb-6">
                <ErrorAlert 
                  message={error} 
                  onRetry={fetchSearchResults} 
                />
              </div>
            )}

            {/* 搜索结果 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              {loading ? (
                <LoadingSpinner text="搜索中..." />
              ) : results.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  没有找到与 "<span className="font-semibold">{query}</span>" 相关的结果
                </div>
              ) : (
                <div>
                  {/* 书签结果 */}
                  {results.filter(r => r.type === 'bookmark').length > 0 && (
                    <div className="mb-8">
                      <h2 className="text-xl font-bold mb-4 text-gray-800">书签</h2>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {results
                          .filter(r => r.type === 'bookmark')
                          .map(result => (
                            <NavigationCard
                              key={result.id}
                              icon={result.icon}
                              label={result.name}
                              url={result.url || ''}
                              onClick={handleBookmarkClick}
                            />
                          ))}
                      </div>
                    </div>
                  )}

                  {/* 分类结果 */}
                  {results.filter(r => r.type === 'category').length > 0 && (
                    <div>
                      <h2 className="text-xl font-bold mb-4 text-gray-800">分类</h2>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {results
                          .filter(r => r.type === 'category')
                          .map(result => (
                            <NavigationCard
                              key={result.id}
                              icon={result.icon}
                              label={result.name}
                              url={`/bookmarks?category=${result.id}`}
                              onClick={(url) => window.location.href = url}
                            />
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </AdminLayout>
    )
  }
}