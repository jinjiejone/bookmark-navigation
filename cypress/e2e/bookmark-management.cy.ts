/**
 * 管理员书签管理端到端测试
 * 测试书签的创建、编辑、删除和搜索功能
 */

describe('书签管理测试', () => {
  beforeEach(() => {
    // 在每个测试之前登录并访问书签管理页面
    cy.login('admin', 'password')
    cy.visit('/admin/bookmarks')
  })

  /**
   * 测试书签列表页面是否正确加载
   */
  it('应该正确加载书签列表页面', () => {
    // 检查页面标题
    cy.get('h1').should('contain', '书签管理')
    
    // 检查书签表格是否可见
    cy.get('table').should('be.visible')
    
    // 检查添加书签按钮是否可见
    cy.get('button').contains('添加书签').should('be.visible')
  })

  /**
   * 测试创建新书签
   */
  it('应该能够创建新书签', () => {
    // 使用自定义命令创建书签
    cy.createBookmark({
      title: '测试书签',
      url: 'https://example.com',
      description: '这是一个测试书签'
    })
    
    // 检查书签是否出现在列表中
    cy.get('table').should('contain', '测试书签')
  })

  /**
   * 测试编辑书签
   */
  it('应该能够编辑书签', () => {
    // 先创建一个书签
    cy.createBookmark({
      title: '编辑测试书签',
      url: 'https://edit-example.com'
    })
    
    // 点击编辑按钮
    cy.contains('tr', '编辑测试书签').within(() => {
      cy.get('button').contains('编辑').click()
    })
    
    // 修改书签信息
    cy.get('input[name="title"]').clear().type('已编辑的书签')
    cy.get('input[name="url"]').clear().type('https://edited-example.com')
    
    // 保存修改
    cy.get('button').contains('保存').click()
    
    // 检查修改是否成功
    cy.get('.success-message').should('be.visible')
    cy.get('table').should('contain', '已编辑的书签')
  })

  /**
   * 测试删除书签
   */
  it('应该能够删除书签', () => {
    // 先创建一个书签
    cy.createBookmark({
      title: '删除测试书签',
      url: 'https://delete-example.com'
    })
    
    // 使用自定义命令删除书签
    cy.deleteBookmark('删除测试书签')
    
    // 检查书签是否已从列表中删除
    cy.get('table').should('not.contain', '删除测试书签')
  })

  /**
   * 测试搜索书签
   */
  it('应该能够搜索书签', () => {
    // 创建多个书签
    cy.createBookmark({
      title: '搜索测试书签1',
      url: 'https://search1-example.com'
    })
    
    cy.createBookmark({
      title: '搜索测试书签2',
      url: 'https://search2-example.com'
    })
    
    // 使用自定义命令搜索书签
    cy.searchBookmarks('搜索测试')
    
    // 检查搜索结果
    cy.get('table tbody tr').should('have.length.at.least', 2)
  })

  /**
   * 测试书签分类筛选
   */
  it('应该能够按分类筛选书签', () => {
    // 检查分类筛选下拉框是否可见
    cy.get('select[name="category"]').should('be.visible')
    
    // 选择一个分类
    cy.get('select[name="category"]').select('技术')
    
    // 点击筛选按钮
    cy.get('button').contains('筛选').click()
    
    // 检查筛选结果
    cy.get('table tbody tr').each(($row) => {
      // 这里可以根据实际实现检查分类列
      cy.wrap($row).find('td').eq(2).should('contain', '技术')
    })
  })

  /**
   * 测试书签分页
   */
  it('应该能够正确分页显示书签', () => {
    // 检查分页控件是否可见
    cy.get('.pagination').should('be.visible')
    
    // 点击下一页
    cy.get('.pagination').contains('下一页').click()
    
    // 检查URL是否包含页码参数
    cy.url().should('include', 'page=2')
  })

  /**
   * 测试表单验证
   */
  it('应该验证书签表单输入', () => {
    // 点击添加书签按钮
    cy.get('button').contains('添加书签').click()
    
    // 尝试提交空表单
    cy.get('button').contains('保存').click()
    
    // 检查验证错误消息
    cy.get('.error-message').should('be.visible')
    
    // 输入无效URL
    cy.get('input[name="title"]').type('测试书签')
    cy.get('input[name="url"]').type('invalid-url')
    cy.get('button').contains('保存').click()
    
    // 检查URL验证错误消息
    cy.get('.error-message').should('contain', 'URL')
  })
})