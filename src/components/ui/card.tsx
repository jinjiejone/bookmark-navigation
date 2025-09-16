/**
 * 卡片组件
 * 提供卡片容器、标题、描述和内容区域
 */
import React from 'react'

/**
 * 卡片容器组件
 */
export function Card({ className = '', children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) {
  return (
    <div
      className={`rounded-lg border bg-white shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * 卡片头部组件
 */
export function CardHeader({ className = '', children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) {
  return (
    <div
      className={`flex flex-col space-y-1.5 p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * 卡片标题组件
 */
export function CardTitle({ className = '', children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) {
  return (
    <h3
      className={`text-lg font-semibold leading-none tracking-tight ${className}`}
      {...props}
    >
      {children}
    </h3>
  )
}

/**
 * 卡片描述组件
 */
export function CardDescription({ className = '', children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) {
  return (
    <p
      className={`text-sm text-gray-600 ${className}`}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * 卡片内容组件
 */
export function CardContent({ className = '', children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) {
  return (
    <div className={`p-6 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}

/**
 * 卡片底部组件
 */
export function CardFooter({ className = '', children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) {
  return (
    <div className={`flex items-center p-6 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}