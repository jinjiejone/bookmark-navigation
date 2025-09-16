/**
 * 排序组件
 * 实现书签的排序功能
 */
'use client'

import React, { useState } from 'react'

interface SortOption {
  id: string
  label: string
  icon: string
}

interface SortProps {
  options: SortOption[]
  currentSort: string
  onSortChange: (sortId: string) => void
}

/**
 * 排序组件
 * @param options - 排序选项
 * @param currentSort - 当前排序方式
 * @param onSortChange - 排序变化回调函数
 */
export function Sort({ options, currentSort, onSortChange }: SortProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // 处理排序选择
  const handleSortSelect = (sortId: string) => {
    onSortChange(sortId)
    setIsDropdownOpen(false)
  }

  // 获取当前选中的排序选项
  const currentOption = options.find(option => option.id === currentSort) || options[0]

  return (
    <div className="relative">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 transition-colors"
      >
        <i className={`${currentOption.icon} mr-2 text-gray-500`}></i>
        <span className="text-gray-700">排序: {currentOption.label}</span>
        <i className={`fas ml-2 text-gray-500 ${isDropdownOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
      </button>

      {/* 下拉菜单 */}
      {isDropdownOpen && (
        <div className="absolute z-10 mt-1 w-48 bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="py-1">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleSortSelect(option.id)}
                className={`w-full text-left px-4 py-2 flex items-center transition-colors ${
                  currentSort === option.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <i className={`${option.icon} mr-3`}></i>
                <span>{option.label}</span>
                {currentSort === option.id && (
                  <i className="fas fa-check ml-auto"></i>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 点击外部关闭下拉菜单 */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsDropdownOpen(false)}
        ></div>
      )}
    </div>
  )
}

// 预定义的排序选项
export const defaultSortOptions: SortOption[] = [
  { id: 'name-asc', label: '名称 (A-Z)', icon: 'fas fa-sort-alpha-down' },
  { id: 'name-desc', label: '名称 (Z-A)', icon: 'fas fa-sort-alpha-up' },
  { id: 'date-asc', label: '日期 (旧到新)', icon: 'fas fa-sort-amount-down' },
  { id: 'date-desc', label: '日期 (新到旧)', icon: 'fas fa-sort-amount-up' },
  { id: 'visits-desc', label: '访问次数 (多到少)', icon: 'fas fa-sort-numeric-down' },
  { id: 'visits-asc', label: '访问次数 (少到多)', icon: 'fas fa-sort-numeric-up' }
]