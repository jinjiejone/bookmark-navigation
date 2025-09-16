/**
 * 用户管理API路由
 * 提供用户数据的增删改查功能
 */
import { NextRequest, NextResponse } from 'next/server'

// 用户数据接口
interface User {
  id: string
  username: string
  email: string
  password: string
  role: string
  status: 'active' | 'inactive' | 'banned'
  lastLoginAt?: string
  createdAt: string
}

// 模拟用户数据存储
let users: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    lastLoginAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    username: 'user1',
    email: 'user1@example.com',
    password: 'user123',
    role: 'user',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    username: 'moderator',
    email: 'moderator@example.com',
    password: 'moderator123',
    role: 'moderator',
    status: 'active',
    createdAt: new Date().toISOString()
  }
]

/**
 * GET /api/users
 * 获取所有用户
 */
export async function GET(request: NextRequest) {
  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 返回用户列表（不包含密码）
    const usersWithoutPassword = users.map(user => {
      const { password, ...userWithoutPassword } = user
      return userWithoutPassword
    })
    
    return NextResponse.json(usersWithoutPassword)
  } catch (error) {
    console.error('获取用户列表失败:', error)
    return NextResponse.json(
      { error: '获取用户列表失败' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/users
 * 创建新用户
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, password, role, status } = body
    
    // 验证必填字段
    if (!username || !email || !password || !role || !status) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      )
    }
    
    // 检查用户名是否已存在
    if (users.some(user => user.username === username)) {
      return NextResponse.json(
        { error: '用户名已存在' },
        { status: 400 }
      )
    }
    
    // 检查邮箱是否已存在
    if (users.some(user => user.email === email)) {
      return NextResponse.json(
        { error: '邮箱已存在' },
        { status: 400 }
      )
    }
    
    // 创建新用户
    const newUser: User = {
      id: Date.now().toString(),
      username,
      email,
      password,
      role,
      status,
      createdAt: new Date().toISOString()
    }
    
    // 添加到用户列表
    users.push(newUser)
    
    // 返回新创建的用户（不包含密码）
    const { password: _, ...userWithoutPassword } = newUser
    
    return NextResponse.json(userWithoutPassword, { status: 201 })
  } catch (error) {
    console.error('创建用户失败:', error)
    return NextResponse.json(
      { error: '创建用户失败' },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/users
 * 更新用户信息
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, username, email, password, role, status } = body
    
    // 验证必填字段
    if (!id || !username || !email || !role || !status) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      )
    }
    
    // 查找用户索引
    const userIndex = users.findIndex(user => user.id === id)
    
    if (userIndex === -1) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }
    
    // 检查用户名是否已被其他用户使用
    if (users.some(user => user.username === username && user.id !== id)) {
      return NextResponse.json(
        { error: '用户名已存在' },
        { status: 400 }
      )
    }
    
    // 检查邮箱是否已被其他用户使用
    if (users.some(user => user.email === email && user.id !== id)) {
      return NextResponse.json(
        { error: '邮箱已存在' },
        { status: 400 }
      )
    }
    
    // 更新用户信息
    const updatedUser: User = {
      ...users[userIndex],
      username,
      email,
      role,
      status,
      // 如果提供了新密码，则更新密码
      ...(password && { password })
    }
    
    // 替换用户
    users[userIndex] = updatedUser
    
    // 返回更新后的用户（不包含密码）
    const { password: _, ...userWithoutPassword } = updatedUser
    
    return NextResponse.json(userWithoutPassword)
  } catch (error) {
    console.error('更新用户失败:', error)
    return NextResponse.json(
      { error: '更新用户失败' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/users
 * 删除用户
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: '缺少用户ID' },
        { status: 400 }
      )
    }
    
    // 查找用户索引
    const userIndex = users.findIndex(user => user.id === id)
    
    if (userIndex === -1) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }
    
    // 删除用户
    users.splice(userIndex, 1)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除用户失败:', error)
    return NextResponse.json(
      { error: '删除用户失败' },
      { status: 500 }
    )
  }
}