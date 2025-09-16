"use client"

import { useEffect, useState } from "react"
import AdminLayout from "@/components/admin-layout"
import { SearchBar } from "@/components/search-bar"
import { NavigationSection } from "@/components/navigation-section"
import { BackToTop } from "@/components/back-to-top"

/**
 * 主页组件
 * 实现了导航网站的主要功能，包括顶部导航、搜索、分类导航等
 * 针对移动设备进行了响应式优化
 */
export default function Home() {
  const [activeSection, setActiveSection] = useState("common")
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [currentTime, setCurrentTime] = useState("")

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

  // 处理侧边栏折叠
  const handleSidebarToggleCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed)
  }

  // 处理侧边栏点击
  const handleSidebarClick = (section: string) => {
    setActiveSection(section)
    setIsSidebarOpen(false) // 移动端点击后关闭侧边栏
    const element = document.getElementById(`${section}-section`)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  // 处理工具项点击
  const handleToolClick = (url: string) => {
    window.open(url, "_blank")
  }

  // 处理顶部导航点击
  const handleTopNavClick = (page: string) => {
    alert(`导航到: ${page}`)
  }

  // 常用链接板块数据
  const commonLinksItems = [
    { id: "google", icon: "fab fa-google", label: "Google", url: "https://google.com" },
    { id: "baidu", icon: "fab fa-baidu", label: "百度", url: "https://baidu.com" },
    { id: "github", icon: "fab fa-github", label: "GitHub", url: "https://github.com" },
    { id: "stackoverflow", icon: "fab fa-stack-overflow", label: "Stack Overflow", url: "https://stackoverflow.com" },
    { id: "youtube", icon: "fab fa-youtube", label: "YouTube", url: "https://youtube.com" },
    { id: "wikipedia", icon: "fab fa-wikipedia-w", label: "维基百科", url: "https://wikipedia.org" }
  ]

  // 运维工具板块数据
  const opsToolsItems = [
    { id: "terminal", icon: "fas fa-terminal", label: "终端模拟器", url: "#" },
    { id: "network", icon: "fas fa-network-wired", label: "网络监控", url: "#" },
    { id: "performance", icon: "fas fa-chart-line", label: "性能监控", url: "#" },
    { id: "database", icon: "fas fa-database", label: "数据库管理", url: "#" },
    { id: "security", icon: "fas fa-shield-alt", label: "安全扫描", url: "#" },
    { id: "backup", icon: "fas fa-sync-alt", label: "同步备份", url: "#" }
  ]

  // 站长工具板块数据
  const webmasterToolsItems = [
    { id: "seo", icon: "fas fa-search", label: "SEO查询", url: "#" },
    { id: "whois", icon: "fas fa-globe", label: "WHOIS查询", url: "#" },
    { id: "speed", icon: "fas fa-tachometer-alt", label: "网站测速", url: "#" },
    { id: "sitemap", icon: "fas fa-sitemap", label: "网站地图", url: "#" },
    { id: "keywords", icon: "fas fa-file-alt", label: "关键词分析", url: "#" },
    { id: "analytics", icon: "fas fa-chart-pie", label: "流量统计", url: "#" }
  ]

  // 开发工具板块数据
  const devToolsItems = [
    { id: "js-format", icon: "fab fa-js-square", label: "JS格式化", url: "#" },
    { id: "css-format", icon: "fab fa-css3-alt", label: "CSS格式化", url: "#" },
    { id: "html-format", icon: "fab fa-html5", label: "HTML格式化", url: "#" },
    { id: "code-diff", icon: "fas fa-code-branch", label: "代码对比", url: "#" },
    { id: "debug", icon: "fas fa-bug", label: "代码调试", url: "#" },
    { id: "color-picker", icon: "fas fa-palette", label: "颜色选择器", url: "#" }
  ]

  // 设计工具板块数据
  const designToolsItems = [
    { id: "vector", icon: "fas fa-vector-square", label: "矢量图形", url: "#" },
    { id: "image-edit", icon: "fas fa-image", label: "图片编辑", url: "#" },
    { id: "icons", icon: "fas fa-icons", label: "图标库", url: "#" },
    { id: "color-scheme", icon: "fas fa-palette", label: "配色方案", url: "#" },
    { id: "fonts", icon: "fas fa-font", label: "字体工具", url: "#" },
    { id: "ui-design", icon: "fas fa-magic", label: "UI设计", url: "#" }
  ]

  // 多媒体工具板块数据
  const mediaToolsItems = [
    { id: "video-convert", icon: "fas fa-video", label: "视频转换", url: "#" },
    { id: "audio-convert", icon: "fas fa-music", label: "音频转换", url: "#" },
    { id: "video-edit", icon: "fas fa-film", label: "视频剪辑", url: "#" },
    { id: "audio-edit", icon: "fas fa-headphones", label: "音频编辑", url: "#" },
    { id: "video-compress", icon: "fas fa-file-video", label: "视频压缩", url: "#" },
    { id: "audio-compress", icon: "fas fa-file-audio", label: "音频压缩", url: "#" }
  ]

  // 其他工具板块数据
  const otherToolsItems = [
    { id: "calculator", icon: "fas fa-calculator", label: "计算器", url: "#" },
    { id: "qrcode", icon: "fas fa-qrcode", label: "二维码生成", url: "#" },
    { id: "translate", icon: "fas fa-language", label: "翻译工具", url: "#" },
    { id: "pdf", icon: "fas fa-file-pdf", label: "PDF工具", url: "#" },
    { id: "excel", icon: "fas fa-file-excel", label: "表格工具", url: "#" },
    { id: "random", icon: "fas fa-random", label: "随机生成器", url: "#" }
  ]

  

  // 侧边栏导航区块配置
  const navigationSections = [
    { id: "common", icon: "fas fa-star", label: "常用链接" },
    { id: "ops", icon: "fas fa-server", label: "运维工具" },
    { id: "webmaster", icon: "fas fa-cog", label: "站长工具" },
    { id: "dev", icon: "fas fa-code", label: "开发工具" },
    { id: "design", icon: "fas fa-paint-brush", label: "设计工具" },
    { id: "media", icon: "fas fa-photo-video", label: "多媒体工具" },
    { id: "other", icon: "fas fa-ellipsis-h", label: "其他工具" }
  ]

  return (
    <AdminLayout 
      title="XiangxingNav" 
      useFrontendSidebar={true}
      activeSection={activeSection}
      onSectionClick={handleSidebarClick}
      onItemClick={handleToolClick}
    >
      <div className="flex-1 overflow-y-auto p-5 lg:p-5 md:p-3 sm:p-2">
        <div className="max-w-6xl mx-auto">
          {/* 搜索栏区域 - 优化移动端体验 */}
          <section className="bg-white rounded-lg shadow-sm p-8 mb-6 text-center lg:p-8 md:p-6 sm:p-4">
            <h1 className="mb-6 text-gray-800 whitespace-normal leading-loose py-2 lg:text-2xl md:text-xl sm:text-lg">探索您的网络世界</h1>
            <SearchBar />
          </section>

          {/* 常用链接板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="common"
              title="常用链接"
              icon="fas fa-star"
              items={commonLinksItems}
              onItemClick={handleToolClick}
            />
          </div>

          {/* 运维工具板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="ops"
              title="运维工具"
              icon="fas fa-server"
              items={opsToolsItems}
              onItemClick={handleToolClick}
            />
          </div>

          {/* 站长工具板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="webmaster"
              title="站长工具"
              icon="fas fa-cog"
              items={webmasterToolsItems}
              onItemClick={handleToolClick}
            />
          </div>

          {/* 开发工具板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="dev"
              title="开发工具"
              icon="fas fa-code"
              items={devToolsItems}
              onItemClick={handleToolClick}
            />
          </div>

          {/* 设计工具板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="design"
              title="设计工具"
              icon="fas fa-paint-brush"
              items={designToolsItems}
              onItemClick={handleToolClick}
            />
          </div>

          {/* 多媒体工具板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="media"
              title="多媒体工具"
              icon="fas fa-photo-video"
              items={mediaToolsItems}
              onItemClick={handleToolClick}
            />
          </div>

          {/* 其他工具板块 - 优化移动端体验 */}
          <div className="relative z-10 mb-8 lg:mb-8 md:mb-6 sm:mb-4">
            <NavigationSection
              id="other"
              title="其他工具"
              icon="fas fa-ellipsis-h"
              items={otherToolsItems}
              onItemClick={handleToolClick}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}