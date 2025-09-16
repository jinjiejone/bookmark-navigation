/**
 * 加载状态组件
 * 用于显示数据加载中的状态
 */
import React from 'react'

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large'
  text?: string
}

/**
 * 加载状态组件
 * @param size - 加载图标大小，默认为medium
 * @param text - 显示的文本，默认为"加载中..."
 */
export function LoadingSpinner({ size = 'medium', text = '加载中...' }: LoadingSpinnerProps) {
  // 根据大小设置样式
  const sizeClasses = {
    small: 'h-6 w-6',
    medium: 'h-12 w-12',
    large: 'h-16 w-16'
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className={`animate-spin rounded-full border-b-2 border-blue-500 ${sizeClasses[size]}`}></div>
      {text && <p className="mt-3 text-gray-600">{text}</p>}
    </div>
  )
}