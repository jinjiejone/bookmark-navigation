import { NextRequest, NextResponse } from 'next/server';

/**
 * 健康检查API端点
 * 用于监控应用运行状态
 * 
 * @param {NextRequest} request - 传入的请求对象
 * @returns {NextResponse} 返回健康状态响应
 */
export async function GET(request: NextRequest) {
  try {
    // 检查数据库连接
    // 这里可以添加实际的数据库连接检查逻辑
    
    // 返回健康状态
    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0'
    }, { status: 200 });
  } catch (error) {
    console.error('健康检查失败:', error);
    
    return NextResponse.json({
      status: 'error',
      message: '健康检查失败',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}