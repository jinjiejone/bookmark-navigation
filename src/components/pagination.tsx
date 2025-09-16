/**
 * 分页加载组件
 * 实现书签的分页加载功能
 */
'use client'

import React, { useState, useEffect } from 'react'

interface PaginationProps {
  totalItems: number
  itemsPerPage: number
  currentPage: number
  onPageChange: (page: number) => void
}

/**
 * 分页加载组件
 * @param totalItems - 总项目数
 * @param itemsPerPage - 每页项目数
 * @param currentPage - 当前页码
 * @param onPageChange - 页码变化回调函数
 */
export function Pagination({ 
  totalItems, 
  itemsPerPage, 
  currentPage, 
  onPageChange 
}: PaginationProps) {
  const [totalPages, setTotalPages] = useState(0)
  const [pageNumbers, setPageNumbers] = useState<number[]>([])

  // 计算总页数
  useEffect(() => {
    const pages = Math.ceil(totalItems / itemsPerPage)
    setTotalPages(pages)
    
    // 生成页码数组
    const numbers = []
    const maxVisiblePages = 5 // 最多显示5个页码按钮
    
    if (pages <= maxVisiblePages) {
      // 如果总页数小于等于最大可见页数，显示所有页码
      for (let i = 1; i <= pages; i++) {
        numbers.push(i)
      }
    } else {
      // 否则，显示当前页附近的页码
      let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
      let endPage = startPage + maxVisiblePages - 1
      
      if (endPage > pages) {
        endPage = pages
        startPage = Math.max(1, endPage - maxVisiblePages + 1)
      }
      
      // 添加第一页和省略号（如果需要）
      if (startPage > 1) {
        numbers.push(1)
        if (startPage > 2) {
          numbers.push(-1) // 使用-1表示省略号
        }
      }
      
      // 添加中间页码
      for (let i = startPage; i <= endPage; i++) {
        numbers.push(i)
      }
      
      // 添加最后一页和省略号（如果需要）
      if (endPage < pages) {
        if (endPage < pages - 1) {
          numbers.push(-1) // 使用-1表示省略号
        }
        numbers.push(pages)
      }
    }
    
    setPageNumbers(numbers)
  }, [totalItems, itemsPerPage, currentPage])

  // 处理页码点击
  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page)
      // 滚动到顶部
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // 处理上一页
  const handlePrevClick = () => {
    if (currentPage > 1) {
      handlePageClick(currentPage - 1)
    }
  }

  // 处理下一页
  const handleNextClick = () => {
    if (currentPage < totalPages) {
      handlePageClick(currentPage + 1)
    }
  }

  // 如果总页数为0或1，不显示分页
  if (totalPages <= 1) {
    return null
  }

  // 计算当前显示的项目范围
  const startItem = (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  return (
    <div className="flex flex-col items-center space-y-4 my-6">
      {/* 显示项目范围信息 */}
      <div className="text-sm text-gray-600">
        显示 {startItem} - {endItem} 项，共 {totalItems} 项
      </div>
      
      {/* 分页按钮 */}
      <div className="flex justify-center items-center space-x-1">
        {/* 上一页按钮 */}
        <button
          onClick={handlePrevClick}
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded-md ${
            currentPage === 1
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          } transition-colors`}
        >
          <i className="fas fa-chevron-left mr-1"></i>
          上一页
        </button>

        {/* 页码按钮 */}
        {pageNumbers.map((number, index) => (
          <React.Fragment key={`page-${number}-${index}`}>
            {number === -1 ? (
              // 省略号
              <span className="px-2 py-1 text-gray-500">...</span>
            ) : (
              // 页码按钮
              <button
                onClick={() => handlePageClick(number)}
                className={`w-10 h-10 rounded-md transition-colors ${
                  currentPage === number
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                {number}
              </button>
            )}
          </React.Fragment>
        ))}

        {/* 下一页按钮 */}
        <button
          onClick={handleNextClick}
          disabled={currentPage === totalPages}
          className={`px-3 py-1 rounded-md ${
            currentPage === totalPages
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          } transition-colors`}
        >
          下一页
          <i className="fas fa-chevron-right ml-1"></i>
        </button>
      </div>
      
      {/* 页面跳转输入框（仅在页数较多时显示） */}
      {totalPages > 10 && (
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-gray-600">跳转到</span>
          <input
            type="number"
            min="1"
            max={totalPages}
            defaultValue={currentPage}
            className="w-16 px-2 py-1 border border-gray-300 rounded-md text-center"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const page = parseInt((e.target as HTMLInputElement).value)
                if (page >= 1 && page <= totalPages && page !== currentPage) {
                  handlePageClick(page)
                }
              }
            }}
          />
          <span className="text-gray-600">页</span>
        </div>
      )}
    </div>
  )
}