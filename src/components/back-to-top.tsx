/**
 * 返回顶部按钮组件
 * 当页面滚动超过一定距离时显示，点击可平滑滚动到页面顶部
 */
import React, { useState, useEffect } from 'react'

/**
 * 返回顶部按钮组件属性接口
 */
interface BackToTopProps {
  scrollThreshold?: number
  scrollDuration?: number
}

/**
 * 返回顶部按钮组件
 * @param scrollThreshold - 显示按钮的滚动阈值（像素）
 * @param scrollDuration - 滚动到顶部的持续时间（毫秒）
 */
export function BackToTop({ 
  scrollThreshold = 300, 
  scrollDuration = 500 
}: BackToTopProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  // 监听滚动事件
  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.pageYOffset > scrollThreshold)
    }

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [scrollThreshold])

  // 滚动到顶部
  const scrollToTop = () => {
    const startTime = performance.now()
    const startPosition = window.pageYOffset
    
    const animateScroll = (currentTime: number) => {
      const elapsedTime = currentTime - startTime
      const progress = Math.min(elapsedTime / scrollDuration, 1)
      
      // 缓动函数
      const easeInOutQuad = (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
      const easeProgress = easeInOutQuad(progress)
      
      window.scrollTo(0, startPosition * (1 - easeProgress))
      
      if (progress < 1) {
        requestAnimationFrame(animateScroll)
      }
    }
    
    requestAnimationFrame(animateScroll)
  }

  return (
    <button
      onClick={scrollToTop}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        fixed bottom-6 right-6 z-50
        w-12 h-12 rounded-full bg-blue-600 text-white
        flex items-center justify-center
        transition-all duration-300 transform
        shadow-lg hover:shadow-xl
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
        ${isHovered ? 'bg-blue-700 scale-110' : ''}
      `}
      aria-label="返回顶部"
      title="返回顶部"
    >
      <i className={`fas fa-arrow-up transition-transform duration-300 ${isHovered ? '-translate-y-1' : ''}`}></i>
    </button>
  )
}