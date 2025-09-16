/**
 * 导航卡片组件
 * 显示网站导航链接，支持图标、标题和描述
 * 针对移动设备进行了响应式优化
 */
import React from 'react'

/**
 * 导航卡片属性接口
 */
interface NavigationCardProps {
  title?: string
  label?: string
  description?: string
  icon: string
  url: string
  color?: string
  onClick?: () => void
}

/**
 * 主题色映射
 */
const colorClasses = {
  blue: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
  green: 'bg-green-100 text-green-600 hover:bg-green-200',
  yellow: 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200',
  red: 'bg-red-100 text-red-600 hover:bg-red-200',
  purple: 'bg-purple-100 text-purple-600 hover:bg-purple-200',
  indigo: 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200',
  pink: 'bg-pink-100 text-pink-600 hover:bg-pink-200',
  gray: 'bg-gray-100 text-gray-600 hover:bg-gray-200',
}

/**
 * 导航卡片组件
 * @param title - 卡片标题（可选）
 * @param label - 卡片标签（可选，优先级高于title）
 * @param description - 卡片描述（可选）
 * @param icon - 卡片图标
 * @param url - 卡片链接
 * @param color - 卡片主题色（可选，默认为蓝色）
 * @param onClick - 点击事件处理函数（可选）
 */
export function NavigationCard({ 
  title, 
  label,
  description, 
  icon, 
  url, 
  color = 'blue',
  onClick 
}: NavigationCardProps) {
  // 处理卡片点击
  const handleClick = () => {
    if (onClick) {
      onClick()
    } else if (url) {
      window.open(url, '_blank')
    }
  }

  // 获取主题色类
  const colorClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue
  
  // 获取显示文本，优先使用label，其次使用title
  const displayText = label || title || ''

  return (
    <div 
      className={`nav-card group cursor-pointer rounded-xl p-4 sm:p-6 transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-lg flex flex-col items-center justify-center text-center h-full ${colorClass}`}
      onClick={handleClick}
      style={{ minWidth: '120px' }}
    >
      {/* 卡片图标 */}
      <div className="mb-3 sm:mb-4 flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white shadow-sm group-hover:shadow-md transition-shadow">
        <i className={`fas ${icon} text-xl sm:text-2xl nav-card-icon`}></i>
      </div>
      
      {/* 卡片标题 */}
      <h3 className="font-bold text-base sm:text-lg mb-1 sm:mb-2 truncate w-full px-1 nav-card-label">{displayText}</h3>
      
      {/* 卡片描述 - 在移动设备上默认隐藏，在桌面设备上显示 */}
      {description && (
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 line-clamp-2 hidden sm:block">
          {description}
        </p>
      )}
      
      {/* 移动端触摸提示 */}
      <div className="sm:hidden mt-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
        <i className="fas fa-arrow-up mr-1"></i>
        点击访问
      </div>
    </div>
  )
}