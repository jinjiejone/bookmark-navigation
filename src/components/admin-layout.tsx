/**
 * 后台管理布局组件
 * 为所有后台管理页面提供统一的布局结构
 * 针对移动设备进行了响应式优化
 */
import React, { useState } from 'react'
import { TopNav } from '@/components/top-nav'
import { AdminSidebar } from '@/components/admin-sidebar'
import { Sidebar } from '@/components/sidebar'

/**
 * 后台管理布局组件属性接口
 */
interface AdminLayoutProps {
  children: React.ReactNode
  title?: string
  activeModule?: string
  useFrontendSidebar?: boolean
  activeSection?: string
  onSectionClick?: (section: string) => void
  onItemClick?: (item: any) => void
}

/**
 * 后台管理布局组件
 * @param children - 子组件
 * @param title - 页面标题
 * @param activeModule - 当前激活的管理模块ID
 * @param useFrontendSidebar - 是否使用前端侧边栏
 * @param activeSection - 当前激活的前端区块ID
 * @param onSectionClick - 区块点击事件处理函数
 * @param onItemClick - 导航项点击事件处理函数
 */
export default function AdminLayout({ 
  children, 
  title = "后台管理", 
  activeModule = "dashboard",
  useFrontendSidebar = false,
  activeSection,
  onSectionClick,
  onItemClick
}: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  // 处理侧边栏折叠
  const handleSidebarToggleCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed)
  }

  // 处理移动端侧边栏关闭
  const handleSidebarClose = () => {
    setIsSidebarOpen(false)
  }

  // 处理顶部导航点击
  const handleTopNavClick = (page: string) => {
    console.log(`导航到: ${page}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* 移动端菜单按钮 - 优化移动端体验 */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-16 left-2 sm:left-4 z-40 bg-white p-2 sm:p-2.5 rounded-full shadow-md"
      >
        <i className="fas fa-bars text-gray-700 text-sm sm:text-base"></i>
      </button>
      
      {/* 桌面端折叠按钮 - 优化移动端体验 */}
      <button
        onClick={handleSidebarToggleCollapse}
        className="hidden lg:flex fixed top-16 left-4 z-40 bg-white p-2 sm:p-2.5 rounded-full shadow-md items-center justify-center"
        style={{ marginLeft: isSidebarCollapsed ? '0' : '256px' }}
      >
        <i className={`fas ${isSidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-gray-700 text-sm sm:text-base`}></i>
      </button>
      
      {/* 侧边栏 - 优化移动端体验 */}
      <div className={`${isSidebarOpen ? 'block' : 'hidden'} lg:block`}>
        {useFrontendSidebar ? (
          <Sidebar 
            activeSection={activeSection}
            onSectionClick={onSectionClick}
            onItemClick={onItemClick}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={handleSidebarToggleCollapse}
            onClose={handleSidebarClose}
          />
        ) : (
          <AdminSidebar 
            activeModule={activeModule}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={handleSidebarToggleCollapse}
            onClose={handleSidebarClose}
          />
        )}
      </div>
      
      {/* 移动端遮罩层 - 优化移动端体验 */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-20"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部导航 */}
        <TopNav 
          title={title}
          onNavClick={handleTopNavClick}
          navItems={[
            { id: "settings", label: "系统设置" },
            { id: "help", label: "帮助文档" },
            { id: "about", label: "关于我们" }
          ]}
        />
        
        {/* 主内容区域 - 优化移动端体验 */}
        <div className="flex-1 overflow-y-auto p-5 lg:p-5 md:p-3 sm:p-2">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}