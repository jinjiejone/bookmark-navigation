/**
 * 主页端到端测试
 * 测试主页的基本功能和响应式布局
 */

describe('主页测试', () => {
  beforeEach(() => {
    // 在每个测试之前访问主页
    cy.visit('/')
  })

  /**
   * 测试主页是否正确加载
   */
  it('应该正确加载主页', () => {
    // 检查标题是否正确
    cy.title().should('include', '书签导航')
    
    // 检查主要内容是否可见
    cy.get('main').should('be.visible')
    
    // 检查搜索栏是否可见
    cy.get('input[placeholder*="搜索"]').should('be.visible')
  })

  /**
   * 测试搜索功能
   */
  it('应该能够搜索书签', () => {
    // 输入搜索词
    cy.get('input[placeholder*="搜索"]').type('测试')
    
    // 点击搜索按钮
    cy.get('button').contains('搜索').click()
    
    // 检查搜索结果
    cy.get('.search-results').should('be.visible')
  })

  /**
   * 测试导航链接
   */
  it('应该能够点击导航链接', () => {
    // 点击第一个导航链接
    cy.get('.nav-link').first().click()
    
    // 检查URL是否改变
    cy.url().should('not.eq', Cypress.config().baseUrl)
  })

  /**
   * 测试响应式布局
   */
  it('应该在移动设备上正确显示', () => {
    // 设置移动设备视口
    cy.viewport('iphone-x')
    
    // 检查移动菜单按钮是否可见
    cy.get('.mobile-menu-button').should('be.visible')
    
    // 点击移动菜单按钮
    cy.get('.mobile-menu-button').click()
    
    // 检查侧边栏是否可见
    cy.get('.sidebar').should('be.visible')
  })

  /**
   * 测试主题切换
   */
  it('应该能够切换主题', () => {
    // 检查主题切换按钮是否可见
    cy.get('.theme-toggle').should('be.visible')
    
    // 点击主题切换按钮
    cy.get('.theme-toggle').click()
    
    // 检查主题是否切换（可以通过检查body类或其他主题相关元素）
    cy.get('body').should('have.class', 'dark')
  })
})