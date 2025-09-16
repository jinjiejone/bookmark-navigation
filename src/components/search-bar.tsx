/**
 * 搜索栏组件
 * 提供多种搜索引擎选择和搜索功能
 * 针对移动设备进行了响应式优化
 */
import React, { useState, useEffect, useRef } from 'react'

/**
 * 搜索引擎配置接口
 */
interface SearchEngine {
  id: string
  name: string
  url: string
  icon: string
  placeholder: string
}

/**
 * 搜索栏组件属性接口
 */
interface SearchBarProps {
  onSearch?: (query: string, engine: string) => void
}

/**
 * 搜索栏组件
 * @param onSearch - 搜索事件处理函数
 */
export function SearchBar({ onSearch }: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeEngine, setActiveEngine] = useState("baidu")
  const [isEngineMenuOpen, setIsEngineMenuOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // 搜索引擎配置
  const searchEngines: SearchEngine[] = [
    {
      id: "site",
      name: "站内搜索",
      url: "",
      icon: "fa-search",
      placeholder: "搜索本站内容..."
    },
    {
      id: "baidu",
      name: "百度",
      url: "https://www.baidu.com/s?wd=",
      icon: "fa-search",
      placeholder: "百度一下，你就知道"
    },
    {
      id: "google",
      name: "Google",
      url: "https://www.google.com/search?q=",
      icon: "fa-google",
      placeholder: "Google 搜索"
    },
    {
      id: "sogou",
      name: "搜狗",
      url: "https://www.sogou.com/web?query=",
      icon: "fa-search",
      placeholder: "搜狗搜索"
    },
    {
      id: "bing",
      name: "必应",
      url: "https://www.bing.com/search?q=",
      icon: "fa-search",
      placeholder: "必应搜索"
    }
  ]

  // 处理搜索
  const handleSearch = () => {
    if (!searchQuery.trim()) return

    const engine = searchEngines.find(e => e.id === activeEngine)
    if (engine) {
      if (engine.id === "site") {
        // 站内搜索
        if (onSearch) {
          onSearch(searchQuery, engine.id)
        } else {
          alert(`站内搜索: ${searchQuery}`)
        }
      } else {
        // 外部搜索引擎
        window.open(`${engine.url}${encodeURIComponent(searchQuery)}`, "_blank")
      }
    }
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  // 初始化时聚焦搜索框
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [])

  // 获取当前搜索引擎
  const currentEngine = searchEngines.find(e => e.id === activeEngine) || searchEngines[0]

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
      {/* 搜索引擎选择器 - 移动端下拉菜单，桌面端选项卡 */}
      <div className="relative">
        {/* 桌面端选项卡 */}
        <div className="hidden sm:flex border-b border-gray-200 bg-gray-50">
          {searchEngines.map((engine) => (
            <button
              key={engine.id}
              onClick={() => setActiveEngine(engine.id)}
              className={`flex-1 py-3 px-2 text-center small-text font-medium transition-colors duration-200 ${
                activeEngine === engine.id
                  ? "text-blue-600 border-b-2 border-blue-600 bg-white"
                  : "text-gray-600 hover:text-blue-500 hover:bg-gray-100"
              }`}
            >
              <i className={`fas ${engine.icon} mr-1`}></i>
              {engine.name}
            </button>
          ))}
        </div>
        
        {/* 移动端搜索引擎选择器 */}
        <div className="sm:hidden border-b border-gray-200 bg-gray-50 p-3">
          <button 
            className="w-full flex items-center justify-between text-left py-2 px-3 bg-white rounded-lg border border-gray-200"
            onClick={() => setIsEngineMenuOpen(!isEngineMenuOpen)}
          >
            <div className="flex items-center">
              <i className={`fas ${currentEngine.icon} mr-2 text-blue-600`}></i>
              <span className="font-medium">{currentEngine.name}</span>
            </div>
            <i className={`fas ${isEngineMenuOpen ? 'fa-chevron-up' : 'fa-chevron-down'} text-gray-500`}></i>
          </button>
          
          {/* 移动端搜索引擎下拉菜单 */}
          {isEngineMenuOpen && (
            <div className="absolute z-10 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200">
              {searchEngines.map((engine) => (
                <button
                  key={engine.id}
                  onClick={() => {
                    setActiveEngine(engine.id)
                    setIsEngineMenuOpen(false)
                  }}
                  className={`w-full flex items-center px-4 py-3 text-left ${
                    activeEngine === engine.id
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <i className={`fas ${engine.icon} mr-3`}></i>
                  <span>{engine.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 搜索框 */}
      <div className="p-3 sm:p-4">
        <div className="flex items-center">
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={currentEngine.placeholder}
            className="flex-1 h-12 px-4 py-2 search-input text-gray-700 bg-gray-50 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
          />
          <button
            onClick={handleSearch}
            className="h-12 px-4 sm:px-6 bg-blue-600 text-white small-text font-medium rounded-r-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 flex items-center"
          >
            <i className="fas fa-search mr-1 sm:mr-2"></i>
            <span className="hidden sm:inline">搜索</span>
          </button>
        </div>
      </div>
    </div>
  )
}