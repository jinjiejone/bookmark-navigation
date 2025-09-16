/**
 * 数据备份页面
 * 提供数据备份和恢复功能
 */
"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingSpinner } from '@/components/loading-spinner'
import { ErrorAlert } from '@/components/error-alert'
import AdminLayout from '@/components/admin-layout'

interface Backup {
  id: string
  filename: string
  path: string
  size: number
  description: string
  createdAt: string
  restoredAt: string | null
}

/**
 * 数据备份页面组件
 */
export default function BackupPage() {
  const [backups, setBackups] = useState<Backup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isRestoring, setIsRestoring] = useState<string | null>(null)
  
  // 表单状态
  const [formData, setFormData] = useState({
    description: ''
  })

  // 获取备份数据
  const fetchBackups = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/backup')
      
      if (!response.ok) {
        throw new Error('获取备份列表失败')
      }
      
      const data = await response.json()
      setBackups(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取备份列表失败')
    } finally {
      setLoading(false)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchBackups()
  }, [])

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // 重置表单
  const resetForm = () => {
    setFormData({
      description: ''
    })
    setShowCreateForm(false)
  }

  // 创建备份
  const handleCreateBackup = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)
    
    try {
      const response = await fetch('/api/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      if (!response.ok) {
        throw new Error('创建备份失败')
      }
      
      resetForm()
      fetchBackups()
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建备份失败')
    } finally {
      setIsCreating(false)
    }
  }

  // 恢复备份
  const handleRestoreBackup = async (id: string) => {
    if (!confirm('确定要恢复此备份吗？此操作将覆盖当前数据。')) {
      return
    }
    
    setIsRestoring(id)
    
    try {
      const response = await fetch('/api/backup', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id })
      })
      
      if (!response.ok) {
        throw new Error('恢复备份失败')
      }
      
      fetchBackups()
    } catch (err) {
      setError(err instanceof Error ? err.message : '恢复备份失败')
    } finally {
      setIsRestoring(null)
    }
  }

  // 删除备份
  const handleDeleteBackup = async (id: string) => {
    if (!confirm('确定要删除此备份吗？此操作不可撤销。')) {
      return
    }
    
    try {
      const response = await fetch(`/api/backup?id=${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('删除备份失败')
      }
      
      fetchBackups()
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除备份失败')
    }
  }

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // 格式化日期时间
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  return (
    <AdminLayout title="数据备份" activeModule="backup">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">数据备份</h1>
          <Button onClick={() => setShowCreateForm(true)}>
            创建备份
          </Button>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6">
            <ErrorAlert 
              message={error} 
              onRetry={fetchBackups} 
            />
          </div>
        )}

            {/* 创建备份表单 */}
            {showCreateForm && (
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold mb-4">创建新备份</h2>
                <form onSubmit={handleCreateBackup}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">备份描述</label>
                    <Input
                      type="text"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="输入备份描述（可选）"
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={resetForm}
                    >
                      取消
                    </Button>
                    <Button type="submit" disabled={isCreating}>
                      {isCreating ? '创建中...' : '创建备份'}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* 备份列表 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {loading ? (
                <div className="p-8">
                  <LoadingSpinner text="加载备份中..." />
                </div>
              ) : backups.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  暂无备份，点击上方按钮创建
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          文件名
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          描述
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          大小
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          创建时间
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          恢复时间
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {backups.map(backup => (
                        <tr key={backup.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {backup.filename}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {backup.description}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatFileSize(backup.size)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDateTime(backup.createdAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {backup.restoredAt ? formatDateTime(backup.restoredAt) : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleRestoreBackup(backup.id)}
                              disabled={isRestoring === backup.id}
                              className="text-blue-600 hover:text-blue-900 mr-3 disabled:opacity-50"
                            >
                              {isRestoring === backup.id ? '恢复中...' : '恢复'}
                            </button>
                            <button
                              onClick={() => handleDeleteBackup(backup.id)}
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