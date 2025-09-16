/**
 * Cypress端到端测试支持文件
 * 在所有测试之前运行，用于设置测试环境
 */

// 导入Cypress命令
import './commands'

// 添加全局beforeEach钩子
beforeEach(() => {
  // 在每个测试之前重置会话
  cy.session([], () => {
    // 可以在这里添加登录逻辑
  })
  
  // 拦截未处理的异常
  cy.on('uncaught:exception', (err, runnable) => {
    // 返回false以防止测试失败
    return false
  })
})