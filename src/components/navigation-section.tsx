/**
 * 导航区块组件
 * 显示工具分类和对应的工具卡片
 * 针对移动设备进行了响应式优化
 */
import React, { useState } from 'react'
import { NavigationCard } from './navigation-card'

/**
 * 导航项接口
 */
interface NavigationItem {
  id: string
  label: string
  icon?: string
  url?: string
  description?: string
  color?: string
}

/**
 * 导航区块组件属性接口
 */
interface NavigationSectionProps {
  id: string
  title: string
  icon: string
  items: NavigationItem[]
  onItemClick?: (item: NavigationItem) => void
  color?: string
}

/**
 * 导航区块组件
 * @param id - 区块ID
 * @param title - 区块标题
 * @param icon - 区块图标
 * @param items - 导航项列表
 * @param onItemClick - 导航项点击事件处理函数
 * @param color - 区块主题色
 */
export function NavigationSection({ 
  id, 
  title, 
  icon, 
  items, 
  onItemClick, 
  color = "blue" 
}: NavigationSectionProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // 处理导航项点击
  const handleItemClick = async (item: NavigationItem) => {
    setIsLoading(true)
    
    try {
      if (onItemClick) {
        await onItemClick(item)
      } else {
        // 默认行为：在新窗口打开链接
        if (item.url && item.url !== "#") {
          window.open(item.url, "_blank")
        } else {
          alert(`点击了: ${item.label}`)
        }
      }
    } catch (error) {
      console.error("导航项点击错误:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // 主题色映射
  const colorClasses = {
    blue: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-700",
      icon: "text-blue-500",
      hover: "hover:bg-blue-100",
      badge: "bg-blue-500"
    },
    green: {
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-700",
      icon: "text-green-500",
      hover: "hover:bg-green-100",
      badge: "bg-green-500"
    },
    purple: {
      bg: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-700",
      icon: "text-purple-500",
      hover: "hover:bg-purple-100",
      badge: "bg-purple-500"
    },
    red: {
      bg: "bg-red-50",
      border: "border-red-200",
      text: "text-red-700",
      icon: "text-red-500",
      hover: "hover:bg-red-100",
      badge: "bg-red-500"
    },
    yellow: {
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      text: "text-yellow-700",
      icon: "text-yellow-500",
      hover: "hover:bg-yellow-100",
      badge: "bg-yellow-500"
    },
    indigo: {
      bg: "bg-indigo-50",
      border: "border-indigo-200",
      text: "text-indigo-700",
      icon: "text-indigo-500",
      hover: "hover:bg-indigo-100",
      badge: "bg-indigo-500"
    }
  }

  const theme = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue

  return (
    <section 
      id={id}
      className={`mb-8 rounded-xl border ${theme.border} ${theme.bg} overflow-hidden transition-all duration-300 ${
        isHovered ? 'shadow-lg' : 'shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 区块标题 */}
      <div className={`px-6 py-4 border-b ${theme.border} flex items-center justify-between`}>
        <div className="flex items-center">
          <div className={`w-10 h-10 rounded-full ${theme.badge} flex items-center justify-center mr-3`}>
            <i className={`fas ${icon} text-white`}></i>
          </div>
          <h2 className={`category-title ${theme.text}`}>{title}</h2>
        </div>
        <div className={`xsmall-text ${theme.text} opacity-70`}>
          {items.length} 项
        </div>
      </div>

      {/* 导航项网格 */}
      <div className="p-4">
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-[15px]">
            {items.map((item) => (
              <div key={item.id} className="flex justify-center">
                <NavigationCard
                  icon={item.icon || "fa-link"}
                  label={item.label}
                  url={item.url}
                  color={item.color || color}
                  onClick={() => handleItemClick(item)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}