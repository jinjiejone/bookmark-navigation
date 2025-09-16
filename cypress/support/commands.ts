/**
 * Cypress自定义命令
 * 添加自定义命令以简化测试
 */

// 登录命令
Cypress.Commands.add('login', (username, password) => {
  cy.session([username, password], () => {
    cy.visit('/login')
    cy.get('input[name="username"]').type(username)
    cy.get('input[name="password"]').type(password)
    cy.get('button[type="submit"]').click()
    cy.url().should('not.include', '/login')
  })
})

// 创建书签命令
Cypress.Commands.add('createBookmark', (bookmarkData) => {
  cy.visit('/admin/bookmarks')
  cy.get('button').contains('添加书签').click()
  cy.get('input[name="title"]').type(bookmarkData.title)
  cy.get('input[name="url"]').type(bookmarkData.url)
  if (bookmarkData.description) {
    cy.get('textarea[name="description"]').type(bookmarkData.description)
  }
  cy.get('button').contains('保存').click()
  cy.get('.success-message').should('be.visible')
})

// 删除书签命令
Cypress.Commands.add('deleteBookmark', (bookmarkTitle) => {
  cy.visit('/admin/bookmarks')
  cy.contains('tr', bookmarkTitle).within(() => {
    cy.get('button').contains('删除').click()
  })
  cy.get('.confirm-dialog').should('be.visible')
  cy.get('.confirm-dialog button').contains('确认').click()
  cy.get('.success-message').should('be.visible')
})

// 搜索书签命令
Cypress.Commands.add('searchBookmarks', (searchTerm) => {
  cy.visit('/admin/bookmarks')
  cy.get('input[placeholder*="搜索"]').type(searchTerm)
  cy.get('button').contains('搜索').click()
  cy.get('table tbody tr').each(($row) => {
    cy.wrap($row).should('contain', searchTerm)
  })
})

// 验证响应式布局命令
Cypress.Commands.add('testResponsiveLayout', (url) => {
  const viewports = ['iphone-x', 'ipad-2', 'macbook-13']
  
  viewports.forEach((viewport) => {
    cy.viewport(viewport)
    cy.visit(url)
    
    // 检查主要内容是否可见
    cy.get('main').should('be.visible')
    
    // 检查导航是否可见或可访问
    if (viewport === 'iphone-x') {
      cy.get('.mobile-menu-button').should('be.visible').click()
      cy.get('.sidebar').should('be.visible')
    } else {
      cy.get('.sidebar').should('be.visible')
    }
  })
})