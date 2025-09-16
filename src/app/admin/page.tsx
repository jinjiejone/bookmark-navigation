/**
 * 后台管理主页面
 * 提供统一的后台管理界面，整合所有管理功能
 */
"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import AdminLayout from '@/components/admin-layout'

/**
 * 后台管理页面组件
 */
export default function AdminPage() {
  // 管理模块数据
  const adminModules = [
    {
      id: 'bookmarks',
      title: '书签管理',
      description: '管理网站书签和分类',
      icon: '🔖',
      link: '/admin/bookmarks',
      color: 'bg-blue-50 hover:bg-blue-100',
      textColor: 'text-blue-700'
    },
    {
      id: 'categories',
      title: '分类管理',
      description: '管理书签分类',
      icon: '📁',
      link: '/admin/categories',
      color: 'bg-green-50 hover:bg-green-100',
      textColor: 'text-green-700'
    },
    {
      id: 'settings',
      title: '系统设置',
      description: '管理系统配置和参数',
      icon: '⚙️',
      link: '/admin/settings',
      color: 'bg-purple-50 hover:bg-purple-100',
      textColor: 'text-purple-700'
    },
    {
      id: 'logs',
      title: '系统日志',
      description: '查看系统操作记录',
      icon: '📋',
      link: '/admin/logs',
      color: 'bg-yellow-50 hover:bg-yellow-100',
      textColor: 'text-yellow-700'
    },
    {
      id: 'backup',
      title: '数据备份',
      description: '备份和恢复系统数据',
      icon: '💾',
      link: '/admin/backup',
      color: 'bg-red-50 hover:bg-red-100',
      textColor: 'text-red-700'
    },
    {
      id: 'users',
      title: '用户管理',
      description: '管理系统用户和权限',
      icon: '👥',
      link: '/admin/users',
      color: 'bg-indigo-50 hover:bg-indigo-100',
      textColor: 'text-indigo-700'
    },
    {
      id: 'analytics',
      title: '数据分析',
      description: '查看网站访问和统计',
      icon: '📊',
      link: '/admin/analytics',
      color: 'bg-pink-50 hover:bg-pink-100',
      textColor: 'text-pink-700'
    },
    {
      id: 'themes',
      title: '主题管理',
      description: '管理网站主题和样式',
      icon: '🎨',
      link: '/admin/themes',
      color: 'bg-teal-50 hover:bg-teal-100',
      textColor: 'text-teal-700'
    }
  ]

  return (
    <AdminLayout title="后台管理" activeModule="dashboard">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">后台管理中心</h1>
        <p className="text-gray-600">管理系统各项功能和设置</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总书签数</CardTitle>
            <span className="text-2xl">🔖</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              +12% 较上月
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总访问量</CardTitle>
            <span className="text-2xl">👁️</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24,568</div>
            <p className="text-xs text-muted-foreground">
              +19% 较上月
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">活跃用户</CardTitle>
            <span className="text-2xl">👥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,456</div>
            <p className="text-xs text-muted-foreground">
              +8% 较上月
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">系统状态</CardTitle>
            <span className="text-2xl">✅</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">正常</div>
            <p className="text-xs text-muted-foreground">
              所有系统运行正常
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 管理模块网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {adminModules.map((module) => (
          <Card 
            key={module.id} 
            className={`${module.color} cursor-pointer transition-all duration-200 border-0 shadow-sm hover:shadow-md`}
            onClick={() => window.location.href = module.link}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{module.icon}</span>
                <div>
                  <CardTitle className={`text-lg ${module.textColor}`}>{module.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CardDescription className="text-gray-600">
                {module.description}
              </CardDescription>
              <Button 
                variant="ghost" 
                className={`mt-3 p-0 h-auto ${module.textColor} hover:${module.textColor}`}
              >
                进入管理 →
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 快速操作区域 */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">快速操作</h2>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <div className="font-medium">添加新书签</div>
                <div className="text-sm text-gray-500 mt-1">快速添加新的书签</div>
              </div>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <div className="font-medium">创建备份</div>
                <div className="text-sm text-gray-500 mt-1">立即创建系统数据备份</div>
              </div>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <div className="font-medium">查看日志</div>
                <div className="text-sm text-gray-500 mt-1">查看最近的系统操作记录</div>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}