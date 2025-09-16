/**
 * Cypress配置文件
 * 用于配置端到端测试环境
 */
import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    // 基础URL
    baseUrl: 'http://localhost:3000',
    
    // 测试文件模式
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    
    // 支持文件
    supportFile: 'cypress/support/e2e.{js,jsx,ts,tsx}',
    
    // 视频录制设置
    video: true,
    
    // 截图设置
    screenshotOnRunFailure: true,
    
    // 测试超时时间
    defaultCommandTimeout: 10000,
    
    // 请求超时时间
    requestTimeout: 10000,
    
    // 响应超时时间
    responseTimeout: 10000,
    
    // 重试次数
    retries: {
      runMode: 2,
      openMode: 0,
    },
    
    // 设置Node.js版本
    nodeVersion: 'system',
    
    // 开发服务器
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
    
    // 环境变量
    env: {
      // 自定义环境变量
    },
  },
  
  // 组件测试配置
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
    specPattern: 'cypress/component/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/component.{js,jsx,ts,tsx}',
  },
})