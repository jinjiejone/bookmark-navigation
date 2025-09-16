/**
 * 书签管理页面
 * 提供书签的增删改查功能
 */
"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NavigationCard } from '@/components/navigation-card'
import { LoadingSpinner } from '@/components/loading-spinner'
import { ErrorAlert } from '@/components/error-alert'
import AdminLayout from '@/components/admin-layout'

interface Bookmark {
  id: string
  name: string
  url: string
  icon: string
  description?: string
  category: {
    id: string
    name: string
    icon: string
  }
}

interface Category {
  id: string
  name: string
  icon: string
}

/**
 * 书签管理页面组件
 */
export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null)
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    icon: '', // 移除默认图标
    description: '',
    categoryId: ''
  })

  // 获取书签数据
  const fetchBookmarks = async () => {
    setLoading(true)
    setError(null)
    
    try {
      let url = '/api/bookmarks?'
      const params = new URLSearchParams()
      
      if (selectedCategory) {
        params.append('categoryId', selectedCategory)
      }
      
      if (searchQuery) {
        params.append('search', searchQuery)
      }
      
      url += params.toString()
      
      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error('获取书签失败')
      }
      
      const data = await response.json()
      setBookmarks(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取书签失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取分类数据
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      
      if (!response.ok) {
        throw new Error('获取分类失败')
      }
      
      const data = await response.json()
      setCategories(data)
      
      // 如果有分类数据，设置默认选中的分类
      if (data.length > 0 && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: data[0].id }))
      }
    } catch (err) {
      console.error('获取分类失败:', err)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchBookmarks()
  }, [selectedCategory, searchQuery])

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // 重置表单
  const resetForm = () => {
    setFormData({
      name: '',
      url: '',
      icon: 'fas fa-link',
      description: '',
      categoryId: categories.length > 0 ? categories[0].id : ''
    })
    setEditingBookmark(null)
    setShowAddForm(false)
  }

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingBookmark ? '/api/bookmarks' : '/api/bookmarks'
      const method = editingBookmark ? 'PUT' : 'POST'
      
      const body = editingBookmark 
        ? { ...formData, id: editingBookmark.id }
        : formData
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })
      
      if (!response.ok) {
        throw new Error(editingBookmark ? '更新书签失败' : '创建书签失败')
      }
      
      resetForm()
      fetchBookmarks()
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败')
    }
  }

  // 编辑书签
  const handleEdit = (bookmark: Bookmark) => {
    setFormData({
      name: bookmark.name,
      url: bookmark.url,
      icon: bookmark.icon,
      description: bookmark.description || '',
      categoryId: bookmark.category.id
    })
    setEditingBookmark(bookmark)
    setShowAddForm(true)
  }

  // 删除书签
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个书签吗？')) {
      return
    }
    
    try {
      const response = await fetch(`/api/bookmarks?id=${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('删除书签失败')
      }
      
      fetchBookmarks()
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除书签失败')
    }
  }

  // 打开书签链接
  const handleBookmarkClick = (url: string) => {
    window.open(url, '_blank')
  }

  return (
    <AdminLayout title="书签管理" activeModule="bookmarks">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">书签管理</h1>
          <Button onClick={() => setShowAddForm(true)}>
            添加书签
          </Button>
        </div>

        {/* 搜索和筛选区域 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">搜索书签</label>
              <Input
                type="text"
                placeholder="输入关键词搜索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">选择分类</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">所有分类</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={fetchBookmarks}
                className="w-full"
              >
                搜索
              </Button>
            </div>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6">
            <ErrorAlert 
              message={error} 
              onRetry={fetchBookmarks} 
            />
          </div>
        )}

        {/* 添加/编辑表单 */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">
              {editingBookmark ? '编辑书签' : '添加新书签'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">书签名称</label>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                  <Input
                    type="url"
                    name="url"
                    value={formData.url}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">图标类名</label>
                  <Input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                ></textarea>
              </div>
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={resetForm}
                >
                  取消
                </Button>
                <Button type="submit">
                  {editingBookmark ? '更新' : '添加'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* 书签列表 */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {loading ? (
            <LoadingSpinner text="加载书签中..." />
          ) : bookmarks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              暂无书签，点击上方按钮添加
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {bookmarks.map(bookmark => (
                <div key={bookmark.id} className="relative group">
                  <NavigationCard
                    icon={bookmark.icon}
                    label={bookmark.name}
                    url={bookmark.url}
                    onClick={handleBookmarkClick}
                  />
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(bookmark)}
                      className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-1 hover:bg-blue-600"
                      title="编辑"
                    >
                      <i className="fas fa-edit text-xs"></i>
                    </button>
                    <button
                      onClick={() => handleDelete(bookmark.id)}
                      className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                      title="删除"
                    >
                      <i className="fas fa-trash text-xs"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}