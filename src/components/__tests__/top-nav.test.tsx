/**
 * TopNav组件测试
 * 测试顶部导航组件的渲染和交互功能
 */
import { render, screen, fireEvent } from '@testing-library/react'
import { TopNav } from '../top-nav'

// 模拟点击处理函数
const mockHandleClick = jest.fn()

describe('TopNav组件', () => {
  beforeEach(() => {
    // 清除所有模拟函数的调用记录
    mockHandleClick.mockClear()
  })

  /**
   * 测试组件是否正确渲染标题
   */
  test('应该正确渲染标题', () => {
    render(<TopNav title="测试标题" onNavClick={mockHandleClick} />)
    
    // 检查标题是否正确渲染
    expect(screen.getByText('测试标题')).toBeInTheDocument()
  })

  /**
   * 测试组件是否正确渲染导航项
   */
  test('应该正确渲染导航项', () => {
    const navItems = [
      { id: 'home', label: '首页' },
      { id: 'about', label: '关于' }
    ]
    
    render(
      <TopNav 
        title="测试标题" 
        onNavClick={mockHandleClick}
        navItems={navItems}
      />
    )
    
    // 检查导航项是否正确渲染
    expect(screen.getByText('首页')).toBeInTheDocument()
    expect(screen.getByText('关于')).toBeInTheDocument()
  })

  /**
   * 测试点击导航项时是否调用正确的处理函数
   */
  test('点击导航项时应该调用处理函数', () => {
    const navItems = [
      { id: 'home', label: '首页' },
      { id: 'about', label: '关于' }
    ]
    
    render(
      <TopNav 
        title="测试标题" 
        onNavClick={mockHandleClick}
        navItems={navItems}
      />
    )
    
    // 点击首页导航项
    fireEvent.click(screen.getByText('首页'))
    
    // 检查处理函数是否被调用，并且传入了正确的参数
    expect(mockHandleClick).toHaveBeenCalledTimes(1)
    expect(mockHandleClick).toHaveBeenCalledWith('首页')
  })

  /**
   * 测试组件在没有导航项时是否正常渲染
   */
  test('没有导航项时应该正常渲染', () => {
    render(<TopNav title="测试标题" onNavClick={mockHandleClick} />)
    
    // 检查标题是否正确渲染
    expect(screen.getByText('测试标题')).toBeInTheDocument()
    
    // 检查是否有导航项
    const navItems = screen.queryAllByRole('link')
    expect(navItems.length).toBe(0)
  })
})