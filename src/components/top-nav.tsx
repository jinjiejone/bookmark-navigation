/**
 * 顶部导航栏组件
 * 显示网站标题、时间、天气和顶部导航链接
 * 针对移动设备进行了响应式优化
 */
import React, { useState, useEffect } from 'react'
import { ThemeToggle } from './theme-toggle'

interface NavItem {
  id: string
  label: string
}

interface TopNavProps {
  onNavClick?: (page: string) => void
  title?: string
  navItems?: NavItem[]
}

/**
 * 顶部导航栏组件
 * @param onNavClick - 导航链接点击事件处理函数
 */
export function TopNav({ onNavClick, title, navItems }: TopNavProps) {
  const [currentTime, setCurrentTime] = useState("")
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // 更新时间
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, "0")
      const day = String(now.getDate()).padStart(2, "0")
      const hours = String(now.getHours()).padStart(2, "0")
      const minutes = String(now.getMinutes()).padStart(2, "0")
      const seconds = String(now.getSeconds()).padStart(2, "0")
      setCurrentTime(`${year}-${month}-${day} ${hours}:${minutes}:${seconds}`)
    }

    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  // 顶部导航链接
  const topNavItems = navItems || [
    { id: "ai-tutorial", label: "AI教程中心" },
    { id: "ai-model", label: "AI大模型" },
    { id: "ai-tools", label: "AI工具评测" },
    { id: "about-us", label: "关于我们" },
    { id: "contact-us", label: "联系我们" }
  ]

  // 处理导航点击
  const handleNavClick = (page: string) => {
    setIsMenuOpen(false) // 移动端点击导航后关闭菜单
    if (onNavClick) {
      onNavClick(page)
    } else {
      alert(`导航到: ${page}`)
    }
  }

  return (
    <header className="bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4 sm:px-6 transition-all duration-300">
      <div className="flex items-center min-w-0">
        <div className="logo-text text-white mr-2 sm:mr-6 truncate flex items-center">
          <span className="mr-1 sm:mr-2 text-lg sm:text-xl">🚀</span>
          <span className="text-base sm:text-xl truncate">{title || "XiangxingNav"}</span>
        </div>
        {/* 桌面端显示时间和天气 */}
        <div className="datetime-weather text-white min-w-0 hidden sm:flex">
          <i className="far fa-clock mr-2"></i>
          <span className="whitespace-nowrap text-sm">{currentTime}</span>
          <i className="fas fa-sun ml-4 mr-2"></i>
          <span className="whitespace-nowrap text-sm">成都 14° 晴</span>
        </div>
      </div>
      
      {/* 移动端菜单按钮 */}
      <button 
        className="sm:hidden text-white p-2"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
      </button>
      
      {/* 桌面端导航 */}
      <nav className="hidden sm:flex items-center min-w-0">
        {topNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.label)}
            className="ml-4 text-white hover:text-blue-200 hover:bg-white/10 px-3 py-1 rounded-md top-nav-link transition-all duration-200 whitespace-nowrap transform hover:scale-105 text-sm"
          >
            {item.label}
          </button>
        ))}
        <div className="ml-4">
          <ThemeToggle />
        </div>
      </nav>
      
      {/* 移动端下拉菜单 */}
      {isMenuOpen && (
        <div className="absolute top-16 left-0 right-0 bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg z-50 sm:hidden">
          <div className="px-4 py-3 border-b border-white/10">
            <div className="datetime-weather text-white flex items-center text-sm mb-2">
              <i className="far fa-clock mr-2"></i>
              <span className="whitespace-nowrap">{currentTime}</span>
            </div>
            <div className="datetime-weather text-white flex items-center text-sm">
              <i className="fas fa-sun mr-2"></i>
              <span className="whitespace-nowrap">成都 14° 晴</span>
            </div>
          </div>
          <nav className="py-2">
            {topNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.label)}
                className="block w-full text-left text-white hover:text-blue-200 hover:bg-white/10 px-4 py-3 transition-all duration-200 text-sm"
              >
                {item.label}
              </button>
            ))}
            <div className="px-4 py-3 border-t border-white/10 mt-2">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}