# 测试指南

本指南提供了如何使用项目中配置的各种测试工具进行单元测试、集成测试、端到端测试和性能测试的说明。

## 目录

1. [单元测试](#单元测试)
2. [集成测试](#集成测试)
3. [端到端测试](#端到端测试)
4. [性能测试](#性能测试)
5. [测试覆盖率](#测试覆盖率)
6. [CI/CD集成](#cicd集成)

## 单元测试

单元测试用于测试单个函数、组件或模块的功能。我们使用Jest和React Testing Library进行单元测试。

### 运行单元测试

```bash
# 运行所有测试
npm test

# 以监视模式运行测试
npm run test:watch

# 生成测试覆盖率报告
npm run test:coverage
```

### 编写单元测试

单元测试文件应放在与被测试文件相同的目录下的`__tests__`子目录中，或者与被测试文件同名并添加`.test.ts`或`.spec.ts`后缀。

#### 示例：组件测试

```tsx
// src/components/__tests__/top-nav.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { TopNav } from '../top-nav'

describe('TopNav组件', () => {
  test('应该正确渲染标题', () => {
    render(<TopNav title="测试标题" onNavClick={jest.fn()} />)
    expect(screen.getByText('测试标题')).toBeInTheDocument()
  })
})
```

#### 示例：工具函数测试

```ts
// src/lib/__tests__/utils.test.ts
import { formatDate, generateSlug } from '../utils'

describe('工具函数', () => {
  test('应该从文本生成URL友好的slug', () => {
    const slug = generateSlug('Hello World & Good Morning!')
    expect(slug).toBe('hello-world-good-morning')
  })
})
```

## 集成测试

集成测试用于测试多个模块或组件之间的交互。我们使用Jest进行集成测试。

### 运行集成测试

集成测试与单元测试使用相同的命令：

```bash
npm test
```

### 编写集成测试

#### 示例：API路由测试

```ts
// src/__tests__/bookmarks-api.test.ts
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/bookmarks/route'

// 模拟数据库模块
jest.mock('@/lib/db')

describe('书签API路由', () => {
  test('应该返回书签列表', async () => {
    const mockBookmarks = [
      { id: 1, title: '测试书签1', url: 'https://example1.com' }
    ]
    
    // 设置模拟函数的返回值
    const { prisma } = require('@/lib/db')
    prisma.bookmark.findMany.mockResolvedValue(mockBookmarks)
    
    // 创建模拟请求
    const request = new NextRequest('http://localhost:3000/api/bookmarks')
    
    // 调用API路由
    const response = await GET(request)
    const data = await response.json()
    
    // 验证响应
    expect(response.status).toBe(200)
    expect(data).toEqual({ success: true, data: mockBookmarks })
  })
})
```

## 端到端测试

端到端测试用于模拟真实用户操作，测试整个应用程序的工作流程。我们使用Cypress进行端到端测试。

### 运行端到端测试

```bash
# 打开Cypress测试运行器
npm run cypress:open

# 运行所有端到端测试
npm run cypress:run

# 运行组件测试
npm run cypress:component

# 启动开发服务器并运行端到端测试
npm run e2e
```

### 编写端到端测试

端到端测试文件应放在`cypress/e2e`目录中。

#### 示例：主页测试

```ts
// cypress/e2e/homepage.cy.ts
describe('主页测试', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('应该正确加载主页', () => {
    cy.title().should('include', '书签导航')
    cy.get('main').should('be.visible')
  })

  it('应该能够搜索书签', () => {
    cy.get('input[placeholder*="搜索"]').type('测试')
    cy.get('button').contains('搜索').click()
    cy.get('.search-results').should('be.visible')
  })
})
```

#### 示例：书签管理测试

```ts
// cypress/e2e/bookmark-management.cy.ts
describe('书签管理测试', () => {
  beforeEach(() => {
    cy.login('admin', 'password')
    cy.visit('/admin/bookmarks')
  })

  it('应该能够创建新书签', () => {
    cy.createBookmark({
      title: '测试书签',
      url: 'https://example.com',
      description: '这是一个测试书签'
    })
    
    cy.get('table').should('contain', '测试书签')
  })
})
```

### 自定义命令

我们在`cypress/support/commands.ts`中定义了一些自定义命令，以简化测试：

```ts
// 登录命令
cy.login('admin', 'password')

// 创建书签命令
cy.createBookmark({
  title: '测试书签',
  url: 'https://example.com'
})

// 删除书签命令
cy.deleteBookmark('测试书签')

// 搜索书签命令
cy.searchBookmarks('测试')

// 测试响应式布局命令
cy.testResponsiveLayout('/admin/bookmarks')
```

## 性能测试

性能测试用于评估应用程序的性能指标，如加载时间、响应速度等。我们使用Lighthouse进行性能测试。

### 运行性能测试

```bash
# 运行基本Lighthouse测试
npm run lighthouse

# 运行自定义性能测试脚本
npm run performance:test

# 在CI环境中运行Lighthouse测试
npm run lighthouse:ci
```

### 性能测试脚本

我们创建了一个自定义的性能测试脚本`scripts/performance-test.js`，它可以：

1. 测试多个URL
2. 生成详细的HTML和JSON报告
3. 提供优化建议

### 性能指标

我们关注以下性能指标：

- **性能得分**：衡量页面加载速度和响应能力
- **可访问性得分**：衡量页面对所有用户的可访问性
- **最佳实践得分**：衡量页面是否遵循Web开发最佳实践
- **SEO得分**：衡量页面的搜索引擎优化程度

### 性能优化建议

根据Lighthouse测试结果，我们可能会收到以下优化建议：

1. **优化图片**：压缩图片、使用现代图片格式
2. **减少JavaScript包大小**：代码分割、懒加载
3. **优化CSS**：移除未使用的CSS、内联关键CSS
4. **利用浏览器缓存**：设置适当的缓存头
5. **减少服务器响应时间**：优化数据库查询、使用CDN

## 测试覆盖率

测试覆盖率是衡量测试代码覆盖源代码程度的指标。

### 生成测试覆盖率报告

```bash
npm run test:coverage
```

测试覆盖率报告将生成在`coverage`目录中，可以通过浏览器打开`coverage/lcov-report/index.html`查看。

### 目标覆盖率

我们建议以下覆盖率目标：

- **语句覆盖率**：≥80%
- **分支覆盖率**：≥80%
- **函数覆盖率**：≥80%
- **行覆盖率**：≥80%

## CI/CD集成

测试可以集成到CI/CD流程中，确保每次代码提交都经过测试。

### GitHub Actions示例

```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: 设置Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: 安装依赖
      run: npm ci
      
    - name: 运行单元测试
      run: npm test
      
    - name: 生成测试覆盖率报告
      run: npm run test:coverage
      
    - name: 上传测试覆盖率报告
      uses: codecov/codecov-action@v1
      with:
        file: ./coverage/lcov.info
        
    - name: 运行端到端测试
      run: npm run e2e
      
    - name: 运行性能测试
      run: npm run lighthouse:ci
```

## 最佳实践

1. **测试金字塔**：保持单元测试、集成测试和端到端测试的平衡
2. **测试独立性**：每个测试应该独立运行，不依赖于其他测试
3. **测试可读性**：测试应该清晰、易于理解
4. **测试维护**：定期更新测试，确保它们与应用程序保持同步
5. **测试性能**：避免编写过于复杂的测试，影响测试执行速度

## 故障排除

### 常见问题

1. **Jest测试失败**
   - 检查模拟设置是否正确
   - 确保测试环境配置正确
   - 检查依赖项是否已安装

2. **Cypress测试失败**
   - 确保应用程序正在运行
   - 检查选择器是否正确
   - 增加等待时间或使用适当的等待命令

3. **Lighthouse测试失败**
   - 确保应用程序正在运行
   - 检查网络连接
   - 确保Chrome浏览器已安装

### 调试技巧

1. **Jest调试**
   - 使用`console.log`输出调试信息
   - 使用`--verbose`标志运行测试以获取更多信息
   - 使用`--testNamePattern`运行特定测试

2. **Cypress调试**
   - 使用`cy.debug()`和`cy.pause()`暂停测试执行
   - 使用Cypress测试运行器的开发者工具
   - 检查命令日志和网络请求

3. **Lighthouse调试**
   - 检查浏览器控制台是否有错误
   - 使用Lighthouse的审计结果查看具体问题
   - 使用Chrome开发者工具分析性能瓶颈

## 资源

- [Jest文档](https://jestjs.io/docs/getting-started)
- [React Testing Library文档](https://testing-library.com/docs/react-testing-library/intro/)
- [Cypress文档](https://docs.cypress.io/guides/overview/why-cypress)
- [Lighthouse文档](https://developers.google.com/web/tools/lighthouse)