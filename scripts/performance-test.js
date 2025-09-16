/**
 * 性能测试脚本
 * 使用Lighthouse进行性能测试和优化
 */
const lighthouse = require('lighthouse')
const chromeLauncher = require('chrome-launcher')
const fs = require('fs')
const path = require('path')

/**
 * 启动Chrome浏览器
 */
async function launchChrome() {
  return await chromeLauncher.launch({
    chromeFlags: ['--headless', '--disable-gpu', '--no-sandbox'],
  })
}

/**
 * 运行Lighthouse测试
 * @param {string} url - 要测试的URL
 * @param {Object} options - Lighthouse选项
 * @param {Object} chrome - Chrome实例
 */
async function runLighthouse(url, options = {}, chrome) {
  const defaultOptions = {
    logLevel: 'info',
    output: 'html',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  }

  const config = {
    extends: 'lighthouse:default',
    settings: {
      onlyCategories: defaultOptions.onlyCategories,
    },
  }

  const results = await lighthouse(url, { ...defaultOptions, ...options, port: chrome.port }, config)
  return results
}

/**
 * 保存测试结果
 * @param {Object} results - Lighthouse测试结果
 * @param {string} outputPath - 输出路径
 */
function saveResults(results, outputPath) {
  // 确保输出目录存在
  const dir = path.dirname(outputPath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  // 保存HTML报告
  fs.writeFileSync(outputPath, results.report)

  // 保存JSON数据
  const jsonPath = outputPath.replace('.html', '.json')
  fs.writeFileSync(jsonPath, JSON.stringify(results.lhr, null, 2))

  console.log(`测试结果已保存到: ${outputPath}`)
}

/**
 * 分析测试结果并提供建议
 * @param {Object} results - Lighthouse测试结果
 */
function analyzeResults(results) {
  const lhr = results.lhr
  const categories = lhr.categories

  console.log('\n=== 性能测试结果 ===')
  
  // 输出各分类得分
  Object.keys(categories).forEach(category => {
    const score = categories[category].score * 100
    console.log(`${category}: ${score.toFixed(0)}/100`)
  })

  // 输出性能建议
  console.log('\n=== 优化建议 ===')
  
  // 性能建议
  const performanceAudits = lhr.audits
  const opportunities = Object.values(performanceAudits)
    .filter(audit => audit.details && audit.details.type === 'opportunity')
    .sort((a, b) => (b.numericValue || 0) - (a.numericValue || 0))

  opportunities.forEach(audit => {
    if (audit.score < 1) {
      console.log(`- ${audit.title}: ${audit.description}`)
    }
  })

  // 输出诊断信息
  const diagnostics = Object.values(performanceAudits)
    .filter(audit => audit.details && audit.details.type === 'diagnostic')

  diagnostics.forEach(audit => {
    if (audit.score < 0.9) {
      console.log(`- ${audit.title}: ${audit.description}`)
    }
  })
}

/**
 * 主函数
 */
async function main() {
  const urls = [
    'http://localhost:3000',
    'http://localhost:3000/admin',
    'http://localhost:3000/admin/bookmarks',
  ]

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const reportsDir = path.join(__dirname, '..', 'reports', `lighthouse-${timestamp}`)

  console.log('开始性能测试...')

  for (const url of urls) {
    console.log(`\n测试URL: ${url}`)
    
    try {
      // 启动Chrome
      const chrome = await launchChrome()
      
      // 运行Lighthouse测试
      const results = await runLighthouse(url, {}, chrome)
      
      // 生成输出文件名
      const urlName = url.replace(/https?:\/\//, '').replace(/[:/]/g, '-')
      const outputPath = path.join(reportsDir, `${urlName}.html`)
      
      // 保存结果
      saveResults(results, outputPath)
      
      // 分析结果
      analyzeResults(results)
      
      // 关闭Chrome
      await chrome.kill()
    } catch (error) {
      console.error(`测试 ${url} 时出错:`, error)
    }
  }

  console.log('\n性能测试完成！')
}

// 如果直接运行此脚本，则执行主函数
if (require.main === module) {
  main().catch(console.error)
}

module.exports = {
  launchChrome,
  runLighthouse,
  saveResults,
  analyzeResults,
}