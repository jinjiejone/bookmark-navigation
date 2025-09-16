/**
 * 侧边导航栏组件
 * 提供网站导航功能
 * 针对移动设备进行了响应式优化
 */
import React, { useState } from 'react'

/**
 * 导航区块配置接口
 */
interface NavBlock {
  id: string
  title: string
  icon: string
  items: {
    id: string
    label: string
    icon?: string
    url?: string
  }[]
}

/**
 * 侧边栏组件属性接口
 */
interface SidebarProps {
  activeSection?: string
  onSectionClick?: (section: string) => void
  onItemClick?: (item: any) => void
  isMobile?: boolean
  isOpen?: boolean
  onClose?: () => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
}

/**
 * 侧边栏组件
 * @param activeSection - 当前激活的区块ID
 * @param onSectionClick - 区块点击事件处理函数
 * @param onItemClick - 导航项点击事件处理函数
 * @param isMobile - 是否为移动端视图
 * @param isOpen - 侧边栏是否打开（移动端）
 * @param onClose - 关闭侧边栏事件处理函数（移动端）
 * @param isCollapsed - 侧边栏是否折叠
 * @param onToggleCollapse - 切换侧边栏折叠状态的事件处理函数
 */
export function Sidebar({ 
  activeSection, 
  onSectionClick, 
  onItemClick, 
  isMobile = false, 
  isOpen = true, 
  onClose,
  isCollapsed = false,
  onToggleCollapse
}: SidebarProps) {
  // 在折叠状态下，默认所有区块都是折叠的
  const [collapsedBlocks, setCollapsedBlocks] = useState<Record<string, boolean>>(
    isCollapsed ? 
      Object.fromEntries([
        "common", "ops", "webmaster", "dev", "design", "media", "other"
      ].map(id => [id, true])) 
      : {}
  )

  // 导航区块配置
  const navBlocks: NavBlock[] = [
    {
      id: "common",
      title: "常用链接",
      icon: "fa-star",
      items: [
        { id: "google", label: "Google", icon: "fab fa-google", url: "https://google.com" },
        { id: "baidu", label: "百度", icon: "fab fa-baidu", url: "https://baidu.com" },
        { id: "github", label: "GitHub", icon: "fab fa-github", url: "https://github.com" },
        { id: "stackoverflow", label: "Stack Overflow", icon: "fab fa-stack-overflow", url: "https://stackoverflow.com" },
        { id: "youtube", label: "YouTube", icon: "fab fa-youtube", url: "https://youtube.com" },
        { id: "wikipedia", label: "维基百科", icon: "fab fa-wikipedia-w", url: "https://wikipedia.org" }
      ]
    },
    {
      id: "ops",
      title: "运维工具",
      icon: "fa-server",
      items: [
        { id: "terminal", label: "终端模拟器", icon: "fa-terminal", url: "#" },
        { id: "network", label: "网络监控", icon: "fa-network-wired", url: "#" },
        { id: "performance", label: "性能监控", icon: "fa-chart-line", url: "#" },
        { id: "database", label: "数据库管理", icon: "fa-database", url: "#" },
        { id: "security", label: "安全扫描", icon: "fa-shield-alt", url: "#" },
        { id: "backup", label: "同步备份", icon: "fa-sync-alt", url: "#" }
      ]
    },
    {
      id: "webmaster",
      title: "站长工具",
      icon: "fa-cog",
      items: [
        { id: "seo", label: "SEO查询", icon: "fa-search", url: "#" },
        { id: "whois", label: "WHOIS查询", icon: "fa-globe", url: "#" },
        { id: "speed", label: "网站测速", icon: "fa-tachometer-alt", url: "#" },
        { id: "sitemap", label: "网站地图", icon: "fa-sitemap", url: "#" },
        { id: "keywords", label: "关键词分析", icon: "fa-file-alt", url: "#" },
        { id: "analytics", label: "流量统计", icon: "fa-chart-pie", url: "#" }
      ]
    },
    {
      id: "dev",
      title: "开发工具",
      icon: "fa-code",
      items: [
        { id: "js-format", label: "JS格式化", icon: "fab fa-js-square", url: "#" },
        { id: "css-format", label: "CSS格式化", icon: "fab fa-css3-alt", url: "#" },
        { id: "html-format", label: "HTML格式化", icon: "fab fa-html5", url: "#" },
        { id: "code-diff", label: "代码对比", icon: "fa-code-branch", url: "#" },
        { id: "debug", label: "代码调试", icon: "fa-bug", url: "#" },
        { id: "color-picker", label: "颜色选择器", icon: "fa-palette", url: "#" }
      ]
    },
    {
      id: "design",
      title: "设计工具",
      icon: "fa-paint-brush",
      items: [
        { id: "vector", label: "矢量图形", icon: "fa-vector-square", url: "#" },
        { id: "image-edit", label: "图片编辑", icon: "fa-image", url: "#" },
        { id: "icons", label: "图标库", icon: "fa-icons", url: "#" },
        { id: "color-scheme", label: "配色方案", icon: "fa-palette", url: "#" },
        { id: "fonts", label: "字体工具", icon: "fa-font", url: "#" },
        { id: "ui-design", label: "UI设计", icon: "fa-magic", url: "#" }
      ]
    },
    {
      id: "media",
      title: "多媒体工具",
      icon: "fa-photo-video",
      items: [
        { id: "video-convert", label: "视频转换", icon: "fa-video", url: "#" },
        { id: "audio-convert", label: "音频转换", icon: "fa-music", url: "#" },
        { id: "video-edit", label: "视频剪辑", icon: "fa-film", url: "#" },
        { id: "audio-edit", label: "音频编辑", icon: "fa-headphones", url: "#" },
        { id: "video-compress", label: "视频压缩", icon: "fa-file-video", url: "#" },
        { id: "audio-compress", label: "音频压缩", icon: "fa-file-audio", url: "#" }
      ]
    },
    {
      id: "other",
      title: "其他工具",
      icon: "fa-ellipsis-h",
      items: [
        { id: "calculator", label: "计算器", icon: "fa-calculator", url: "#" },
        { id: "qrcode", label: "二维码生成", icon: "fa-qrcode", url: "#" },
        { id: "translate", label: "翻译工具", icon: "fa-language", url: "#" },
        { id: "pdf", label: "PDF工具", icon: "fa-file-pdf", url: "#" },
        { id: "excel", label: "表格工具", icon: "fa-file-excel", url: "#" },
        { id: "random", label: "随机生成器", icon: "fa-random", url: "#" }
      ]
    }
  ]

  // 直接使用预定义的导航区块，不再处理动态分类
  const allBlocks = [...navBlocks];

  // 去重
  const uniqueBlocks = allBlocks.filter((block, index, self) =>
    index === self.findIndex(b => b.id === block.id)
  );

  // 切换区块折叠状态
  const toggleBlock = (blockId: string) => {
    setCollapsedBlocks(prev => ({
      ...prev,
      [blockId]: !prev[blockId]
    }))
  }

  // 处理侧边栏折叠状态变化
  React.useEffect(() => {
    if (isCollapsed) {
      // 当侧边栏折叠时，折叠所有区块
      setCollapsedBlocks(Object.fromEntries([
        "common", "ops", "webmaster", "dev", "design", "media", "other"
      ].map(id => [id, true])))
    } else {
      // 当侧边栏展开时，展开所有区块
      setCollapsedBlocks({})
    }
  }, [isCollapsed])

  // 处理导航项点击
  const handleItemClick = (item: any) => {
    if (onItemClick) {
      onItemClick(item)
    } else {
      if (item.url && item.url !== "#") {
        window.open(item.url, "_blank")
      } else {
        // 如果有onSectionClick，则调用它
        if (onSectionClick) {
          onSectionClick(item.id)
        }
      }
    }
    
    // 移动端点击后关闭侧边栏
    if (isMobile && onClose) {
      onClose()
    }
  }

  return (
    <>
      {/* 移动端遮罩层 - 增强移动端体验 */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}
      
      {/* 侧边栏 - 优化移动端体验 */}
      <aside className={`
        fixed lg:sticky top-16 bottom-0 left-0 z-50 lg:z-auto
        ${isCollapsed ? 'w-14 sm:w-16' : 'w-56 sm:w-64'} bg-gray-800 text-gray-200 
        shadow-lg lg:shadow-none transform transition-all duration-300
        ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        overflow-y-auto
      `}>
        {/* 移动端菜单按钮 - 优化移动端体验 */}
        <button
          onClick={() => onToggleCollapse && onToggleCollapse()}
          className="lg:hidden flex items-center justify-center p-3 sm:p-4 text-gray-300 hover:bg-gray-700 w-full border-b border-gray-700"
        >
          <i className={`fas ${isCollapsed ? 'fa-bars' : 'fa-times'} text-lg`}></i>
        </button>
        
        {/* 导航区块 - 优化移动端体验 */}
        <div className="p-2 sm:p-3">
          {uniqueBlocks.map((block) => (
            <div key={block.id} className="mb-2 sm:mb-3">
              {/* 区块标题 - 优化移动端体验 */}
              <div 
                className="flex items-center justify-between p-2 sm:p-3 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors"
                onClick={() => toggleBlock(block.id)}
              >
                <div className="flex items-center">
                  <i className={`fas ${block.icon} text-blue-400 ${isCollapsed ? '' : 'mr-2'} text-base sm:text-lg`}></i>
                  {!isCollapsed && <span className="sidebar-category text-gray-200 text-sm sm:text-base">{block.title}</span>}
                </div>
                {!isCollapsed && (
                  <i className={`fas ${collapsedBlocks[block.id] ? 'fa-chevron-down' : 'fa-chevron-up'} text-gray-400 xsmall-text`}></i>
                )}
              </div>
              
              {/* 导航项列表 - 优化移动端体验 */}
              {(!isCollapsed && !collapsedBlocks[block.id]) && (
                <div className="mt-1 space-y-1 ml-1 sm:ml-2">
                  {block.items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleItemClick(item)}
                      className={`flex items-center p-2 sm:p-3 pl-4 sm:pl-6 rounded-md cursor-pointer transition-colors group ${
                        activeSection === item.id
                          ? "bg-blue-600 text-white"
                          : "hover:bg-gray-700"
                      }`}
                    >
                      {item.icon && (
                        <i className={`fas ${item.icon} mr-2 w-4 text-center ${
                          activeSection === item.id ? "text-white" : "text-gray-400 group-hover:text-blue-400"
                        }`}></i>
                      )}
                      <span className={`${
                        activeSection === item.id ? "text-white" : "text-gray-300 group-hover:text-blue-300"
                      } sidebar-tool text-sm`}>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {/* 折叠状态下的导航项图标列表 - 优化移动端体验 */}
              {isCollapsed && !collapsedBlocks[block.id] && (
                <div className="mt-1 space-y-1 flex flex-col items-center">
                  {block.items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleItemClick(item)}
                      className={`flex items-center justify-center p-2 sm:p-3 rounded-md cursor-pointer transition-colors group ${
                        activeSection === item.id
                          ? "bg-blue-600 text-white"
                          : "hover:bg-gray-700"
                      }`}
                      title={item.label}
                    >
                      {item.icon && (
                        <i className={`fas ${item.icon} w-4 text-center ${
                          activeSection === item.id ? "text-white" : "text-gray-400 group-hover:text-blue-400"
                        }`}></i>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* 侧边栏底部 - 仅在非折叠状态下显示 */}
        {!isCollapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-700 bg-gray-800">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                © 2023 XiangxingNav
              </div>
              <div className="flex space-x-2">
                <button className="p-1.5 rounded-md hover:bg-gray-700 transition-colors">
                  <i className="fas fa-cog text-gray-400"></i>
                </button>
                <button className="p-1.5 rounded-md hover:bg-gray-700 transition-colors">
                  <i className="fas fa-moon text-gray-400"></i>
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}