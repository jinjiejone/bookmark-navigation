/**
 * 系统监控指标API路由
 * 提供系统性能指标和状态信息
 */
import { NextRequest, NextResponse } from 'next/server'

// 系统指标接口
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

/**
 * GET /api/monitoring/metrics
 * 获取系统性能指标
 */
export async function GET(request: NextRequest) {
  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // 模拟系统指标数据
    // 在实际应用中，这些数据应该从系统监控工具或API获取
    const metrics: SystemMetrics = {
      cpuUsage: Math.floor(Math.random() * 100),
      memoryUsage: Math.floor(Math.random() * 100),
      diskUsage: Math.floor(Math.random() * 100),
      uptime: Math.floor(Math.random() * 86400 * 30), // 最多30天
      loadAverage: [
        Math.random() * 2,
        Math.random() * 2,
        Math.random() * 2
      ],
      activeConnections: Math.floor(Math.random() * 1000),
      requestCount: Math.floor(Math.random() * 100000),
      errorRate: Math.random() * 5,
      timestamp: new Date().toISOString()
    }
    
    return NextResponse.json(metrics)
  } catch (error) {
    console.error('获取系统指标失败:', error)
    return NextResponse.json(
      { error: '获取系统指标失败' },
      { status: 500 }
    )
  }
}