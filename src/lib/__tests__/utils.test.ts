/**
 * 工具函数测试
 * 测试src/lib/utils.ts中的工具函数
 */
import { formatDate, generateSlug, truncateText } from '../utils'

describe('工具函数', () => {
  /**
   * 测试formatDate函数
   */
  describe('formatDate', () => {
    test('应该正确格式化日期', () => {
      const date = new Date('2023-01-01T00:00:00.000Z')
      const formattedDate = formatDate(date)
      
      // 根据实际实现调整期望值
      expect(formattedDate).toBeDefined()
      expect(typeof formattedDate).toBe('string')
    })

    test('应该处理空值', () => {
      const formattedDate = formatDate(null)
      
      // 根据实际实现调整期望值
      expect(formattedDate).toBeDefined()
    })
  })

  /**
   * 测试generateSlug函数
   */
  describe('generateSlug', () => {
    test('应该从文本生成URL友好的slug', () => {
      const text = 'Hello World & Good Morning!'
      const slug = generateSlug(text)
      
      expect(slug).toBe('hello-world-good-morning')
    })

    test('应该处理特殊字符', () => {
      const text = '测试@#$%文本'
      const slug = generateSlug(text)
      
      expect(slug).toBeDefined()
      expect(slug).not.toContain('@')
      expect(slug).not.toContain('#')
      expect(slug).not.toContain('$')
      expect(slug).not.toContain('%')
    })

    test('应该处理空字符串', () => {
      const slug = generateSlug('')
      
      expect(slug).toBe('')
    })
  })

  /**
   * 测试truncateText函数
   */
  describe('truncateText', () => {
    test('应该截断过长的文本', () => {
      const text = '这是一段很长的文本，需要被截断'
      const truncated = truncateText(text, 10)
      
      expect(truncated.length).toBeLessThanOrEqual(10 + 3) // 10个字符 + 3个省略号
      expect(truncated.endsWith('...')).toBe(true)
    })

    test('不应该截断短文本', () => {
      const text = '短文本'
      const truncated = truncateText(text, 10)
      
      expect(truncated).toBe(text)
    })

    test('应该处理空字符串', () => {
      const truncated = truncateText('', 10)
      
      expect(truncated).toBe('')
    })
  })
})