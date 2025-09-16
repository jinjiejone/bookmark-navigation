/**
 * API路由集成测试
 * 测试书签API路由的功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { GET, POST, PUT, DELETE } from '@/app/api/bookmarks/route'

// 模拟书签数据
const mockBookmarks = [
  {
    id: 1,
    name: '测试书签1',
    url: 'https://example1.com',
    description: '这是一个测试书签1',
    categoryId: 1,
    category: { id: 1, name: '测试分类1' },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    name: '测试书签2',
    url: 'https://example2.com',
    description: '这是一个测试书签2',
    categoryId: 2,
    category: { id: 2, name: '测试分类2' },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

// 模拟验证模块
jest.mock('@/lib/validation', () => ({
  validateRequestBody: jest.fn().mockImplementation(async (request, schema) => {
    const body = await request.json()
    
    // 模拟ID验证
    if (schema === require('@/lib/validation').navigationSchema.update) {
      if (!body.id) {
        const response = {
          status: 400,
          json: () => Promise.resolve({ error: '书签ID为必填项' })
        }
        return {
          success: false,
          response
        }
      }
    }
    
    return {
      success: true,
      data: body
    }
  }),
  navigationSchema: {
    create: {},
    update: {}
  }
}))

// 模拟身份验证中间件
jest.mock('@/lib/auth', () => ({
  authMiddleware: jest.fn().mockResolvedValue({
    success: true,
    user: { id: 1, username: 'testuser', role: 'editor' }
  }),
  logAudit: jest.fn().mockResolvedValue({})
}))

// 模拟数据库模块
jest.mock('@/lib/db', () => ({
  db: {
    navigation: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    },
    category: {
      findMany: jest.fn(),
      findUnique: jest.fn()
    }
  }
}))

// 模拟Next.js Request和Response
jest.mock('next/server', () => ({
  NextRequest: jest.fn().mockImplementation((url, options) => ({
    url,
    method: options?.method || 'GET',
    json: jest.fn().mockResolvedValue(options?.body ? JSON.parse(options.body) : {}),
    nextUrl: {
      searchParams: new URL(url).searchParams,
    },
  })),
  NextResponse: {
    json: jest.fn().mockImplementation((data, init) => ({
      status: init?.status || 200,
      json: () => Promise.resolve(data),
    })),
  },
}))

// 导入模拟的模块
const { db } = require('@/lib/db')
const { authMiddleware, logAudit } = require('@/lib/auth')
const { validateRequestBody, navigationSchema } = require('@/lib/validation')

describe('书签API路由', () => {
  /**
   * 测试GET方法
   */
  describe('GET', () => {
    test('应该返回书签列表', async () => {
      // 模拟数据库返回的书签数据
      const mockBookmarks = [
        { 
          id: 1, 
          name: '测试书签1', 
          url: 'https://example1.com',
          icon: 'fas fa-link',
          description: '测试描述1',
          categoryId: 1,
          category: { id: 1, name: '测试分类1' }
        },
        { 
          id: 2, 
          name: '测试书签2', 
          url: 'https://example2.com',
          icon: 'fas fa-link',
          description: '测试描述2',
          categoryId: 2,
          category: { id: 2, name: '测试分类2' }
        },
      ]
      
      // 设置模拟函数的返回值
      db.navigation.findMany.mockResolvedValue(mockBookmarks)
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks')
      
      // 调用API路由
      const response = await GET(request)
      const data = await response.json()
      
      // 验证响应
      expect(response.status).toBe(200)
      expect(data).toEqual(mockBookmarks)
      expect(db.navigation.findMany).toHaveBeenCalled()
    })

    test('应该处理查询参数', async () => {
      // 设置模拟函数的返回值
      db.navigation.findMany.mockResolvedValue([])
      
      // 创建带查询参数的模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks?categoryId=1&search=test')
      
      // 调用API路由
      await GET(request)
      
      // 验证数据库查询是否使用了正确的参数
      expect(db.navigation.findMany).toHaveBeenCalledWith({
        where: {
          categoryId: '1',
          OR: [
            { name: { contains: 'test', mode: 'insensitive' } },
            { description: { contains: 'test', mode: 'insensitive' } },
            { url: { contains: 'test', mode: 'insensitive' } },
          ],
        },
        include: {
          category: true
        },
        orderBy: {
          createdAt: 'desc',
        },
      })
    })

    test('应该处理数据库错误', async () => {
      // 设置模拟函数抛出错误
      db.navigation.findMany.mockRejectedValue(new Error('数据库错误'))
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks')
      
      // 调用API路由
      const response = await GET(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(500)
      expect(data).toEqual({ error: '获取书签失败' })
    })
  })

  /**
   * 测试POST方法
   */
  describe('POST', () => {
    test('应该创建新书签', async () => {
      // 设置模拟函数的返回值
      const newBookmark = {
        id: 3,
        name: '新书签',
        url: 'https://new.example.com',
        description: '这是一个新书签',
        categoryId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      db.navigation.create.mockResolvedValue(newBookmark)
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'POST',
        body: JSON.stringify({
          name: '新书签',
          url: 'https://new.example.com',
          description: '这是一个新书签',
          categoryId: 1,
        }),
      })
      
      // 调用API路由
      const response = await POST(request)
      const data = await response.json()
      
      // 验证响应
      expect(response.status).toBe(201)
      expect(data).toEqual(newBookmark)
      
      // 验证数据库操作
      expect(db.navigation.create).toHaveBeenCalledWith({
        data: {
          name: '新书签',
          url: 'https://new.example.com',
          icon: 'fas fa-link',
          description: '这是一个新书签',
          categoryId: 1,
        },
        include: {
          category: true
        }
      })
      
      // 验证审计日志
      expect(logAudit).toHaveBeenCalledWith(
        1,
        'create',
        'bookmark',
        3,
        null,
        JSON.stringify({
          name: '新书签',
          url: 'https://new.example.com',
          description: '这是一个新书签',
          categoryId: 1,
        }),
        request
      )
    })

    test('应该验证请求数据', async () => {
      // 设置验证函数返回错误
      validateRequestBody.mockResolvedValue({
        success: false,
        response: {
          status: 400,
          json: () => Promise.resolve({ error: '无效的请求数据' })
        }
      })
      
      // 创建无效的模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'POST',
        body: JSON.stringify({
          name: '', // 无效的标题
          url: 'invalid-url', // 无效的URL
        }),
      })
      
      // 调用API路由
      const response = await POST(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(400)
      expect(data).toEqual({
        error: '无效的请求数据',
      })
    })

    test('应该处理数据库错误', async () => {
      // 设置验证函数返回成功
      validateRequestBody.mockResolvedValue({
        success: true,
        data: {
          name: '测试书签',
          url: 'https://test.com',
          description: '测试描述',
          categoryId: 1,
        }
      })
      
      // 设置模拟函数抛出错误
      db.navigation.create.mockRejectedValue(new Error('数据库错误'))
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'POST',
        body: JSON.stringify({
          name: '测试书签',
          url: 'https://test.com',
          description: '测试描述',
          categoryId: 1,
        }),
      })
      
      // 调用API路由
      const response = await POST(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(500)
      expect(data).toEqual({
        error: '创建书签失败',
      })
    })
  })

  /**
   * 测试PUT方法
   */
  describe('PUT', () => {
    test('应该更新书签', async () => {
      // 设置验证函数返回成功
      validateRequestBody.mockResolvedValue({
        success: true,
        data: {
          id: 1,
          name: '更新后的书签',
          url: 'https://updated.example.com',
          description: '这是一个更新后的书签',
          categoryId: 2,
        }
      })
      
      // 设置模拟函数的返回值
      const currentBookmark = {
        id: 1,
        name: '测试书签1',
        url: 'https://example1.com',
        description: '这是一个测试书签1',
        categoryId: 1,
        category: { id: 1, name: '测试分类1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      const updatedBookmark = {
        id: 1,
        name: '更新后的书签',
        url: 'https://updated.example.com',
        description: '这是一个更新后的书签',
        categoryId: 2,
        category: { id: 2, name: '测试分类2' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      db.navigation.findUnique.mockResolvedValue(currentBookmark)
      db.navigation.update.mockResolvedValue(updatedBookmark)
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'PUT',
        body: JSON.stringify({
          id: 1,
          name: '更新后的书签',
          url: 'https://updated.example.com',
          description: '这是一个更新后的书签',
          categoryId: 2,
        }),
      })
      
      // 调用API路由
      const response = await PUT(request)
      const data = await response.json()
      
      // 验证响应
      expect(response.status).toBe(200)
      expect(data).toEqual(updatedBookmark)
      
      // 验证数据库操作
      expect(db.navigation.findUnique).toHaveBeenCalledWith({
        where: { id: 1 }
      })
      
      expect(db.navigation.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          name: '更新后的书签',
          url: 'https://updated.example.com',
          description: '这是一个更新后的书签',
          categoryId: 2,
        },
        include: {
          category: true
        }
      })
      
      // 验证审计日志
      expect(logAudit).toHaveBeenCalledWith(
        1,
        'update',
        'bookmark',
        1,
        JSON.stringify({
          name: '测试书签1',
          url: 'https://example1.com',
          icon: currentBookmark.icon,
          description: '这是一个测试书签1',
          categoryId: 1
        }),
        JSON.stringify({
          name: '更新后的书签',
          url: 'https://updated.example.com',
          icon: updatedBookmark.icon,
          description: '这是一个更新后的书签',
          categoryId: 2
        }),
        request
      )
    })

    test('应该验证书签ID', async () => {
      // 设置验证函数返回错误（缺少ID）
      validateRequestBody.mockResolvedValue({
        success: false,
        response: {
          status: 400,
          json: () => Promise.resolve({ error: '书签ID为必填项' })
        }
      })
      
      // 创建不带ID的模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'PUT',
        body: JSON.stringify({
          name: '更新后的书签',
          url: 'https://updated-example.com',
          categoryId: 1
        })
      })
      
      // 调用API路由
      const response = await PUT(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(400)
      expect(data).toEqual({
        error: '书签ID为必填项'
      })
    })

    test('应该验证书签是否存在', async () => {
      // 设置验证函数返回成功
      validateRequestBody.mockResolvedValue({
        success: true,
        data: {
          id: 999,
          name: '更新后的书签',
          url: 'https://updated-example.com',
          categoryId: 1
        }
      })
      
      // 设置模拟函数返回null（书签不存在）
      db.navigation.findUnique.mockResolvedValue(null)
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'PUT',
        body: JSON.stringify({
          id: 999,
          name: '更新后的书签',
          url: 'https://updated-example.com',
          categoryId: 1
        })
      })
      
      // 调用API路由
      const response = await PUT(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(404)
      expect(data).toEqual({
        error: '书签不存在'
      })
    })

    test('应该验证请求数据', async () => {
      // 设置验证函数返回错误
      validateRequestBody.mockResolvedValue({
        success: false,
        response: {
          status: 400,
          json: () => Promise.resolve({ error: '请求数据验证失败' })
        }
      })
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'PUT',
        body: JSON.stringify({
          id: 1,
          name: '', // 无效数据
          url: 'invalid-url', // 无效URL
          categoryId: 1
        })
      })
      
      // 调用API路由
      const response = await PUT(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(400)
      expect(data).toEqual({
        error: '请求数据验证失败'
      })
    })

    test('应该处理数据库错误', async () => {
      // 设置验证函数返回成功
      validateRequestBody.mockResolvedValue({
        success: true,
        data: {
          id: 1,
          name: '更新后的书签',
          url: 'https://updated-example.com',
          categoryId: 1
        }
      })
      
      // 设置模拟函数的返回值
      const bookmark = {
        id: 1,
        name: '测试书签1',
        url: 'https://example1.com',
        description: '这是一个测试书签1',
        categoryId: 1,
        category: { id: 1, name: '测试分类1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      db.navigation.findUnique.mockResolvedValue(bookmark)
      db.navigation.update.mockRejectedValue(new Error('数据库错误'))
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'PUT',
        body: JSON.stringify({
          id: 1,
          name: '更新后的书签',
          url: 'https://updated-example.com',
          categoryId: 1
        })
      })
      
      // 调用API路由
      const response = await PUT(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(500)
      expect(data).toEqual({
        error: '更新书签失败'
      })
    })
  })

  /**
   * 测试DELETE方法
   */
  describe('DELETE', () => {
    test('应该删除书签', async () => {
      // 设置模拟函数的返回值
      const bookmark = {
        id: 1,
        name: '测试书签1',
        url: 'https://example1.com',
        description: '这是一个测试书签1',
        categoryId: 1,
        category: { id: 1, name: '测试分类1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      db.navigation.findUnique.mockResolvedValue(bookmark)
      db.navigation.delete.mockResolvedValue({})
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks?id=1', {
        method: 'DELETE',
      })
      
      // 调用API路由
      const response = await DELETE(request)
      const data = await response.json()
      
      // 验证响应
      expect(response.status).toBe(200)
      expect(data).toEqual({ success: true })
      
      // 验证数据库操作
      expect(db.navigation.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          category: true
        }
      })
      
      expect(db.navigation.delete).toHaveBeenCalledWith({
        where: { id: '1' }
      })
      
      // 验证审计日志
      expect(logAudit).toHaveBeenCalledWith(
        1,
        'delete',
        'bookmark',
        '1',
        JSON.stringify({
          name: '测试书签1',
          url: 'https://example1.com',
          icon: bookmark.icon,
          description: '这是一个测试书签1',
          categoryId: 1,
          categoryName: '测试分类1'
        }),
        null,
        request
      )
    })

    test('应该验证书签ID', async () => {
      // 创建不带ID的模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks', {
        method: 'DELETE',
      })
      
      // 调用API路由
      const response = await DELETE(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(400)
      expect(data).toEqual({
        error: '书签ID为必填项'
      })
    })

    test('应该验证书签是否存在', async () => {
      // 设置模拟函数返回null（书签不存在）
      db.navigation.findUnique.mockResolvedValue(null)
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks?id=999', {
        method: 'DELETE',
      })
      
      // 调用API路由
      const response = await DELETE(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(404)
      expect(data).toEqual({
        error: '书签不存在'
      })
       
      // 验证数据库查询是否包含了关联的分类信息
      expect(db.navigation.findUnique).toHaveBeenCalledWith({
        where: { id: '999' },
        include: {
          category: true
        }
      })
    })

    test('应该处理数据库错误', async () => {
      // 设置模拟函数抛出错误
      const bookmark = {
        id: 1,
        name: '测试书签1',
        url: 'https://example1.com',
        description: '这是一个测试书签1',
        categoryId: 1,
        category: { id: 1, name: '测试分类1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      db.navigation.findUnique.mockResolvedValue(bookmark)
      db.navigation.delete.mockRejectedValue(new Error('数据库错误'))
      
      // 创建模拟请求
      const request = new NextRequest('http://localhost:3000/api/bookmarks?id=1', {
        method: 'DELETE',
      })
      
      // 调用API路由
      const response = await DELETE(request)
      const data = await response.json()
      
      // 验证错误响应
      expect(response.status).toBe(500)
      expect(data).toEqual({
        error: '删除书签失败'
      })
      
      // 验证数据库查询是否包含了关联的分类信息
      expect(db.navigation.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          category: true
        }
      })
    })
  })
})