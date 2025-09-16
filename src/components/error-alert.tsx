/**
 * 错误提示组件
 * 用于显示错误信息
 */
import React from 'react'

interface ErrorAlertProps {
  message: string
  onRetry?: () => void
  retryText?: string
}

/**
 * 错误提示组件
 * @param message - 错误信息
 * @param onRetry - 重试函数
 * @param retryText - 重试按钮文本，默认为"重试"
 */
export function ErrorAlert({ message, onRetry, retryText = '重试' }: ErrorAlertProps) {
  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <i className="fas fa-exclamation-circle text-red-500"></i>
        </div>
        <div className="ml-3">
          <p className="text-sm text-red-700">{message}</p>
        </div>
        {onRetry && (
          <div className="ml-auto pl-3">
            <button
              onClick={onRetry}
              className="text-sm bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded transition-colors"
            >
              {retryText}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}