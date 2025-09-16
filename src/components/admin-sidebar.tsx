/**
 * 后台管理侧边栏组件
 * 提供后台管理功能模块的导航
 * 针对移动设备进行了响应式优化
 */
import React, { useState } from 'react'
import Link from 'next/link'

/**
 * 管理模块配置接口
 */
interface AdminModule {
  id: string
  title: string
  icon: string
  link: string
  badge?: string
}

/**
 * 后台管理侧边栏组件属性接口
 */
interface AdminSidebarProps {
  activeModule?: string
  isMobile?: boolean
  isOpen?: boolean
  onClose?: () => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
}

/**
 * 后台管理侧边栏组件
 * @param activeModule - 当前激活的模块ID
 * @param isMobile - 是否为移动端视图
 * @param isOpen - 侧边栏是否打开（移动端）
 * @param onClose - 关闭侧边栏事件处理函数（移动端）
 * @param isCollapsed - 侧边栏是否折叠
 * @param onToggleCollapse - 切换侧边栏折叠状态的事件处理函数
 */
export function AdminSidebar({ 
  activeModule, 
  isMobile = false, 
  isOpen = true, 
  onClose,
  isCollapsed = false,
  onToggleCollapse
}: AdminSidebarProps) {
  // 管理模块配置
  const adminModules: AdminModule[] = [
    {
      id: 'dashboard',
      title: '管理控制台',
      icon: 'fas fa-tachometer-alt',
      link: '/admin',
      badge: '概览'
    },
    {
      id: 'bookmarks',
      title: '书签管理',
      icon: 'fas fa-bookmark',
      link: '/admin/bookmarks'
    },
    {
      id: 'categories',
      title: '分类管理',
      icon: 'fas fa-folder',
      link: '/admin/categories'
    },
    {
      id: 'users',
      title: '用户管理',
      icon: 'fas fa-users',
      link: '/admin/users'
    },
    {
      id: 'settings',
      title: '系统设置',
      icon: 'fas fa-cog',
      link: '/admin/settings'
    },
    {
      id: 'logs',
      title: '系统日志',
      icon: 'fas fa-file-alt',
      link: '/admin/logs'
    },
    {
      id: 'backup',
      title: '数据备份',
      icon: 'fas fa-database',
      link: '/admin/backup'
    },
    {
      id: 'monitoring',
      title: '系统监控',
      icon: 'fas fa-chart-line',
      link: '/admin/monitoring'
    },
    {
      id: 'stats',
      title: '数据统计',
      icon: 'fas fa-chart-pie',
      link: '/admin/stats'
    },
    {
      id: 'themes',
      title: '主题管理',
      icon: 'fas fa-palette',
      link: '/admin/themes'
    }
  ]

  // 处理模块点击
  const handleModuleClick = (module: AdminModule) => {
    // 移动端点击后关闭侧边栏
    if (isMobile && onClose) {
      onClose()
    }
  }

  return (
    <>
      {/* 移动端遮罩层 - 优化移动端体验 */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}
      
      {/* 侧边栏 - 优化移动端体验 */}
      <aside className={`
        fixed lg:sticky top-16 bottom-0 left-0 z-50 lg:z-auto
        ${isCollapsed ? 'w-14 sm:w-16' : 'w-56 sm:w-64'} bg-gray-900 text-gray-200 
        shadow-lg lg:shadow-none transform transition-all duration-300
        ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        overflow-y-auto
      `}>
        {/* 移动端菜单按钮 - 优化移动端体验 */}
        <button
          onClick={() => onToggleCollapse && onToggleCollapse()}
          className="lg:hidden flex items-center justify-center p-3 sm:p-4 text-gray-300 hover:bg-gray-800 w-full border-b border-gray-800"
        >
          <i className={`fas ${isCollapsed ? 'fa-bars' : 'fa-times'} text-lg`}></i>
        </button>
        
        {/* 系统Logo/标题 - 优化移动端体验 */}
        <div className="p-3 sm:p-4 border-b border-gray-800">
          {!isCollapsed ? (
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <i className="fas fa-bookmark text-white"></i>
              </div>
              <div>
                <h1 className="font-bold text-lg sm:text-xl">书签导航</h1>
                <p className="text-xs sm:text-sm text-gray-400">后台管理</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-bookmark text-white"></i>
              </div>
            </div>
          )}
        </div>
        
        {/* 管理模块列表 - 优化移动端体验 */}
        <div className="p-2 sm:p-3">
          <div className="mb-3 sm:mb-4 px-2 sm:px-3 py-1 sm:py-2">
            {!isCollapsed && <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">管理功能</p>}
          </div>
          
          {adminModules.map((module) => (
            <Link
              key={module.id}
              href={module.link}
              onClick={() => handleModuleClick(module)}
              className={`
                flex items-center p-2 sm:p-3 mb-1 rounded-lg cursor-pointer transition-colors group
                ${activeModule === module.id 
                  ? "bg-blue-600 text-white" 
                  : "hover:bg-gray-800 text-gray-300 hover:text-white"
                }
              `}
            >
              <i className={`${module.icon} w-5 text-center ${activeModule === module.id ? "text-white" : "text-gray-400 group-hover:text-white"}`}></i>
              
              {!isCollapsed && (
                <>
                  <span className="ml-3 flex-1 truncate text-sm sm:text-base">{module.title}</span>
                  {module.badge && (
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      activeModule === module.id 
                        ? "bg-blue-500 text-white" 
                        : "bg-gray-700 text-gray-300 group-hover:bg-gray-600"
                    }`}>
                      {module.badge}
                    </span>
                  )}
                </>
              )}
              
              {isCollapsed && module.badge && (
                <span className={`absolute top-2 right-2 text-xs w-2 h-2 rounded-full ${
                  activeModule === module.id ? "bg-blue-400" : "bg-gray-600"
                }`}></span>
              )}
            </Link>
          ))}
        </div>
        
        {/* 底部操作区 - 仅在非折叠状态下显示 */}
        {!isCollapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 border-t border-gray-800">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                <i className="fas fa-user text-gray-300 text-sm"></i>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">管理员</p>
                <p className="text-xs text-gray-400">admin@example.com</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}