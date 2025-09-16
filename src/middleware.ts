/**
 * 安装检测中间件
 * 检测系统是否已安装，如果未安装则重定向到安装页面
 */
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 检查系统是否已安装
async function isSystemInstalled() {
  try {
    // 这里应该检查数据库中是否存在管理员账户或系统设置
    // 简化处理，检查是否存在.env文件或安装标记文件
    const fs = require('fs')
    const path = require('path')
    
    // 检查是否存在安装完成标记文件
    const installFlagPath = path.join(process.cwd(), '.installed')
    return fs.existsSync(installFlagPath)
  } catch (error) {
    console.error('检查系统安装状态失败:', error)
    return false
  }
}

export async function middleware(request: NextRequest) {
  // 获取当前路径
  const { pathname } = request.nextUrl
  
  // 如果是安装页面或安装API，不进行重定向
  if (pathname.startsWith('/install') || pathname.startsWith('/api/install')) {
    return NextResponse.next()
  }
  
  // 检查系统是否已安装
  const installed = await isSystemInstalled()
  
  // 如果系统未安装，重定向到简化版安装页面
  if (!installed) {
    const installUrl = new URL('/install/simple', request.url)
    return NextResponse.redirect(installUrl)
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    // 排除静态资源、API路由和安装页面
    '/((?!api|_next/static|_next/image|favicon.ico|install).*)',
  ],
}