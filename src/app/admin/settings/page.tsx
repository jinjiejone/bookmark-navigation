/**
 * 系统设置页面
 * 提供系统配置管理功能
 */
"use client"

import { useState, useEffect } from 'react'
import { ErrorAlert } from '@/components/error-alert'
import { LoadingSpinner } from '@/components/loading-spinner'
import AdminLayout from '@/components/admin-layout'

interface Setting {
  id: string
  key: string
  value: string
  description?: string
  updatedAt: string
}

/**
 * 设置页面组件
 */
export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    key: '',
    value: '',
    description: ''
  })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // 获取设置列表
  const fetchSettings = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/settings')

      if (!response.ok) {
        throw new Error('获取设置失败')
      }

      const data = await response.json()
      setSettings(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取设置失败')
    } finally {
      setLoading(false)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchSettings()
  }, [])

  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // 重置表单
  const resetForm = () => {
    setFormData({
      key: '',
      value: '',
      description: ''
    })
    setEditingId(null)
  }

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.key || !formData.value) {
      setError('键和值不能为空')
      return
    }

    try {
      const url = editingId ? `/api/settings/${editingId}` : '/api/settings'
      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error(editingId ? '更新设置失败' : '创建设置失败')
      }

      await fetchSettings()
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败')
    }
  }

  // 编辑设置
  const handleEdit = (setting: Setting) => {
    setFormData({
      key: setting.key,
      value: setting.value,
      description: setting.description || ''
    })
    setEditingId(setting.id)
  }

  // 删除设置
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个设置吗？')) {
      return
    }

    try {
      const response = await fetch(`/api/settings/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('删除设置失败')
      }

      await fetchSettings()
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败')
    }
  }

  // 过滤设置
  const filteredSettings = settings.filter(setting => 
    setting.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
    setting.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (setting.description && setting.description.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <AdminLayout title="系统设置" activeModule="settings">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">系统设置</h1>
          <p className="text-gray-600">管理系统配置参数</p>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6">
            <ErrorAlert 
              message={error} 
              onRetry={() => setError(null)} 
            />
          </div>
        )}

            {/* 添加/编辑表单 */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">
                {editingId ? '编辑设置' : '添加设置'}
              </h2>
              
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      键名
                    </label>
                    <input
                      type="text"
                      name="key"
                      value={formData.key}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={!!editingId}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      键值
                    </label>
                    <input
                      type="text"
                      name="value"
                      value={formData.value}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    描述
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      取消
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {editingId ? '更新' : '添加'}
                  </button>
                </div>
              </form>
            </div>

            {/* 设置列表 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">设置列表</h2>
                <div className="w-64">
                  <input
                    type="text"
                    placeholder="搜索设置..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              {loading ? (
                <LoadingSpinner text="加载中..." />
              ) : filteredSettings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm ? '没有找到匹配的设置' : '暂无设置'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          键名
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          键值
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          描述
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          更新时间
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredSettings.map(setting => (
                        <tr key={setting.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {setting.key}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {setting.value}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {setting.description || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(setting.updatedAt).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(setting)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                            >
                              编辑
                            </button>
                            <button
                              onClick={() => handleDelete(setting.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              删除
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </AdminLayout>
    )
  }