/**
 * 导航网站主页组件
 * 实现了导航网站的主要功能，包括顶部导航、搜索、分类导航等
 */
"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SearchBar } from "@/components/search-bar"
import { NavigationSection } from "@/components/navigation-section"
import { BackToTop } from "@/components/back-to-top"
import { Sort, defaultSortOptions } from "@/components/sort"
import { AccessStats } from "@/components/access-stats"
import AdminLayout from "@/components/admin-layout"

export default function NavigationPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [activeSection, setActiveSection] = useState("common")
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [currentSort, setCurrentSort] = useState("name-asc")
  const [isLoading, setIsLoading] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const pathname = usePathname()

  // 获取分类数据
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true)
      try {
        const response = await fetch("/api/categories")
        if (response.ok) {
          const data = await response.json()
          setCategories(data)
        }
      } catch (error) {
        console.error("获取分类失败:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()
  }, [])

  // 处理排序变化
  const handleSortChange = (sortId: string) => {
    setCurrentSort(sortId)
    // 这里可以添加实际的排序逻辑
    console.log("排序方式变更为:", sortId)
  }

  // 切换访问统计显示
  const toggleStats = () => {
    setShowStats(!showStats)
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

  // 监听滚动事件，更新侧边栏活动状态
  useEffect(() => {
    const handleScroll = () => {
      // 基础section ID列表
      const sections = ["common"]
      
      // 添加动态分类的section ID，排除"技术"分类
      const dynamicSections = categories.filter(category => category.name !== '技术').map(category => {
        if (category.name === '设计') return 'design';
        else if (category.name === '开发工具') return 'dev';
        else if (category.name === '学习资源') return 'other';
        return category.name;
      });
      
      // 合并所有section ID并去重
      const allSections = [...new Set([...sections, ...dynamicSections])];
      
      for (const section of allSections) {
        const element = document.getElementById(`${section}-section`)
        if (element) {
          const rect = element.getBoundingClientRect()
          if (rect.top <= 100 && rect.bottom >= 100) {
            setActiveSection(section)
            break
          }
        }
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [categories])

  // 常用链接板块数据
  const commonLinksItems = [
    { id: "google", icon: "fab fa-google", label: "Google", url: "https://google.com" },
    { id: "baidu", icon: "fab fa-baidu", label: "百度", url: "https://baidu.com" },
    { id: "github", icon: "fab fa-github", label: "GitHub", url: "https://github.com" },
    { id: "stackoverflow", icon: "fab fa-stack-overflow", label: "Stack Overflow", url: "https://stackoverflow.com" },
    { id: "youtube", icon: "fab fa-youtube", label: "YouTube", url: "https://youtube.com" },
    { id: "wikipedia", icon: "fab fa-wikipedia-w", label: "维基百科", url: "https://wikipedia.org" }
  ]

  return (
    <AdminLayout title="导航管理" activeModule="navigation">
      <div className="max-w-6xl mx-auto">
        {/* 搜索栏区域 */}
        <section className="bg-white rounded-lg shadow-sm p-8 mb-6 text-center lg:p-8 md:p-6 sm:p-4">
          <h2 className="text-3xl font-bold mb-6 text-gray-800 whitespace-normal leading-loose py-2 lg:text-3xl md:text-2xl sm:text-xl">探索您的网络世界</h2>
          <SearchBar />
        </section>

        {/* 工具栏区域 */}
        <div className="flex justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center space-x-4">
            <Sort 
              options={defaultSortOptions}
              currentSort={currentSort}
              onSortChange={handleSortChange}
            />
            <button
              onClick={toggleStats}
              className={`px-4 py-2 rounded-md transition-colors ${
                showStats
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <i className="fas fa-chart-bar mr-2"></i>
              访问统计
            </button>
          </div>
        </div>

        {/* 访问统计区域 */}
        {showStats && (
          <div className="mb-6">
            <AccessStats 
              bookmarks={[]} // 这里应该传入实际的书签统计数据
              onBookmarkClick={handleToolClick}
            />
          </div>
        )}

        {/* 常用链接板块 */}
        <div className="relative z-10 mb-8">
          <NavigationSection
            id="common"
            title="常用链接"
            icon="fas fa-star"
            items={commonLinksItems}
            onItemClick={handleToolClick}
          />
        </div>

        {/* 分类板块 - 从后端API获取，排除"技术"分类 */}
        <div className="relative z-10">
          {categories.filter(category => category.name !== '技术').map((category) => {
            // 根据分类名称确定对应的section ID
            let sectionId = category.name;
            if (category.name === '设计') sectionId = 'design';
            else if (category.name === '开发工具') sectionId = 'dev';
            else if (category.name === '学习资源') sectionId = 'other';
            
            return (
              <NavigationSection
                key={category.id}
                id={sectionId}
                title={category.name}
                icon={category.icon}
                items={category.navigations || []}
                onItemClick={handleToolClick}
              />
            );
          })}
        </div>
      </div>

      {/* 返回顶部按钮 */}
      <BackToTop />
    </AdminLayout>
  )
}