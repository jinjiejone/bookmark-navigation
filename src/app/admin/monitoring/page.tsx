/**
 * 系统监控页面
 * 提供系统状态、性能指标和资源使用情况监控
 */
"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/loading-spinner'
import { ErrorAlert } from '@/components/error-alert'
import AdminLayout from '@/components/admin-layout'

interface SystemMetrics {
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  uptime: number
  loadAverage: number[]
  activeConnections: number
  requestCount: number
  errorRate: number
  timestamp: string
}

interface LogEntry {
  id: string
  level: 'info' | 'warn' | 'error'
  message: string
  timestamp: string
  source: string
}

/**
 * 系统监控页面组件
 */
export default function MonitoringPage() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null)
  const [logLevelFilter, setLogLevelFilter] = useState<'all' | 'info' | 'warn' | 'error'>('all')

  // 获取系统指标
  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/monitoring/metrics')
      
      if (!response.ok) {
        throw new Error('获取系统指标失败')
      }
      
      const data = await response.json()
      setMetrics(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取系统指标失败')
    }
  }

  // 获取系统日志
  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/monitoring/logs')
      
      if (!response.ok) {
        throw new Error('获取系统日志失败')
      }
      
      const data = await response.json()
      setLogs(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取系统日志失败')
    }
  }

  // 获取所有数据
  const fetchData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      await Promise.all([fetchMetrics(), fetchLogs()])
    } finally {
      setLoading(false)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchData()
  }, [])

  // 设置自动刷新
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchMetrics()
        fetchLogs()
      }, 5000) // 每5秒刷新一次
      
      setRefreshInterval(interval)
      
      return () => {
        if (interval) clearInterval(interval)
      }
    } else if (refreshInterval) {
      clearInterval(refreshInterval)
      setRefreshInterval(null)
    }
  }, [autoRefresh])

  // 组件卸载时清除定时器
  useEffect(() => {
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval)
      }
    }
  }, [refreshInterval])

  // 格式化运行时间
  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    return `${days}天 ${hours}小时 ${minutes}分钟 ${secs}秒`
  }

  // 获取日志级别样式
  const getLogLevelStyle = (level: string) => {
    switch (level) {
      case 'error':
        return 'bg-red-100 text-red-800'
      case 'warn':
        return 'bg-yellow-100 text-yellow-800'
      case 'info':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // 获取使用率状态
  const getUsageStatus = (usage: number) => {
    if (usage >= 90) return { text: '高', color: 'text-red-600' }
    if (usage >= 70) return { text: '中', color: 'text-yellow-600' }
    return { text: '低', color: 'text-green-600' }
  }

  // 过滤日志
  const filteredLogs = logLevelFilter === 'all' 
    ? logs 
    : logs.filter(log => log.level === logLevelFilter)

  return (
    <AdminLayout title="系统监控" activeModule="monitoring">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">系统监控</h1>
            <p className="text-gray-600">监控系统状态和性能指标</p>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant={autoRefresh ? "default" : "outline"}
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              {autoRefresh ? '停止自动刷新' : '开启自动刷新'}
            </Button>
            <Button onClick={fetchData}>
              刷新数据
            </Button>
          </div>
        </div>

            {/* 错误提示 */}
            {error && (
              <div className="mb-6">
                <ErrorAlert 
                  message={error} 
                  onRetry={fetchData} 
                />
              </div>
            )}

            {/* 系统指标卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">CPU 使用率</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics ? `${metrics.cpuUsage}%` : '--'}
                    </p>
                    {metrics && (
                      <p className={`text-sm ${getUsageStatus(metrics.cpuUsage).color}`}>
                        {getUsageStatus(metrics.cpuUsage).text}
                      </p>
                    )}
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">内存使用率</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics ? `${metrics.memoryUsage}%` : '--'}
                    </p>
                    {metrics && (
                      <p className={`text-sm ${getUsageStatus(metrics.memoryUsage).color}`}>
                        {getUsageStatus(metrics.memoryUsage).text}
                      </p>
                    )}
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">磁盘使用率</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics ? `${metrics.diskUsage}%` : '--'}
                    </p>
                    {metrics && (
                      <p className={`text-sm ${getUsageStatus(metrics.diskUsage).color}`}>
                        {getUsageStatus(metrics.diskUsage).text}
                      </p>
                    )}
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">系统运行时间</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {metrics ? formatUptime(metrics.uptime) : '--'}
                    </p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* 系统详细信息 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4">系统性能</h2>
                {loading ? (
                  <div className="flex justify-center py-4">
                    <LoadingSpinner text="加载中..." />
                  </div>
                ) : metrics ? (
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-600">CPU 使用率</span>
                        <span className="text-sm font-medium text-gray-600">{metrics.cpuUsage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            metrics.cpuUsage >= 90 ? 'bg-red-600' : 
                            metrics.cpuUsage >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${metrics.cpuUsage}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-600">内存使用率</span>
                        <span className="text-sm font-medium text-gray-600">{metrics.memoryUsage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            metrics.memoryUsage >= 90 ? 'bg-red-600' : 
                            metrics.memoryUsage >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${metrics.memoryUsage}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-600">磁盘使用率</span>
                        <span className="text-sm font-medium text-gray-600">{metrics.diskUsage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            metrics.diskUsage >= 90 ? 'bg-red-600' : 
                            metrics.diskUsage >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${metrics.diskUsage}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-gray-600">负载平均值</p>
                        <p className="text-lg font-bold text-gray-900">
                          {metrics.loadAverage[0].toFixed(2)}, {metrics.loadAverage[1].toFixed(2)}, {metrics.loadAverage[2].toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-gray-600">活跃连接数</p>
                        <p className="text-lg font-bold text-gray-900">{metrics.activeConnections}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">暂无数据</p>
                )}
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4">请求统计</h2>
                {loading ? (
                  <div className="flex justify-center py-4">
                    <LoadingSpinner text="加载中..." />
                  </div>
                ) : metrics ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-blue-600">总请求数</p>
                        <p className="text-2xl font-bold text-blue-900">{metrics.requestCount}</p>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-red-600">错误率</p>
                        <p className="text-2xl font-bold text-red-900">{metrics.errorRate.toFixed(2)}%</p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <h3 className="text-md font-medium text-gray-700 mb-2">最近更新时间</h3>
                      <p className="text-gray-600">
                        {metrics.timestamp ? new Date(metrics.timestamp).toLocaleString() : '--'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">暂无数据</p>
                )}
              </div>
            </div>

            {/* 系统日志 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800">系统日志</h2>
                <div>
                  <select
                    className="px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={logLevelFilter}
                    onChange={(e) => setLogLevelFilter(e.target.value as any)}
                  >
                    <option value="all">所有级别</option>
                    <option value="error">错误</option>
                    <option value="warn">警告</option>
                    <option value="info">信息</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center py-4">
                  <LoadingSpinner text="加载日志中..." />
                </div>
              ) : filteredLogs.length === 0 ? (
                <p className="text-gray-500 text-center py-4">暂无日志</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          时间
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          级别
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          来源
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          消息
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredLogs.map(log => (
                        <tr key={log.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getLogLevelStyle(log.level)}`}>
                              {log.level === 'error' ? '错误' : log.level === 'warn' ? '警告' : '信息'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {log.source}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {log.message}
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