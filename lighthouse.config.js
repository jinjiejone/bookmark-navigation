/**
 * Lighthouse CI配置文件
 * 用于配置性能测试和优化
 */
module.exports = {
  ci: {
    collect: {
      // 收集性能数据的URL
      url: ['http://localhost:3000'],
      // 收集的次数
      numberOfRuns: 3,
    },
    assert: {
      // 性能断言
      assertions: {
        'categories:performance': ['warn', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: {
      // 上传结果到Lighthouse CI服务器
      target: 'temporary-public-storage',
    },
  },
}