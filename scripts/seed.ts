import { db } from '../src/lib/db'

/**
 * 数据库初始化脚本
 * 创建默认分类和导航链接
 */

async function main() {
  console.log('开始初始化数据库...')

  // 创建默认分类
  const categories = await Promise.all([
    db.category.upsert({
      where: { id: 'design-category' },
      update: {},
      create: {
        id: 'design-category',
        name: '设计',
        icon: 'fas fa-palette',
        description: '设计资源和工具'
      }
    }),
    db.category.upsert({
      where: { id: 'devtools-category' },
      update: {},
      create: {
        id: 'devtools-category',
        name: '开发工具',
        icon: 'fas fa-tools',
        description: '开发者常用工具'
      }
    }),
    db.category.upsert({
      where: { id: 'learning-category' },
      update: {},
      create: {
        id: 'learning-category',
        name: '学习资源',
        icon: 'fas fa-book',
        description: '在线学习平台和资源'
      }
    })
  ])

  console.log('已创建默认分类:', categories.map(c => c.name))

  // 为每个分类创建默认导航链接
  const designNavigations = await Promise.all([
    db.navigation.upsert({
      where: { id: 'dribbble-nav' },
      update: {},
      create: {
        id: 'dribbble-nav',
        name: 'Dribbble',
        url: 'https://dribbble.com',
        icon: 'fab fa-dribbble',
        description: '设计师作品展示平台',
        categoryId: categories[0].id
      }
    }),
    db.navigation.upsert({
      where: { id: 'behance-nav' },
      update: {},
      create: {
        id: 'behance-nav',
        name: 'Behance',
        url: 'https://behance.net',
        icon: 'fab fa-behance',
        description: '创意作品展示平台',
        categoryId: categories[0].id
      }
    })
  ])

  const devToolsNavigations = await Promise.all([
    db.navigation.upsert({
      where: { id: 'vscode-nav' },
      update: {},
      create: {
        id: 'vscode-nav',
        name: 'Visual Studio Code',
        url: 'https://code.visualstudio.com',
        icon: 'fas fa-code',
        description: '免费开源的代码编辑器',
        categoryId: categories[1].id
      }
    }),
    db.navigation.upsert({
      where: { id: 'git-nav' },
      update: {},
      create: {
        id: 'git-nav',
        name: 'Git',
        url: 'https://git-scm.com',
        icon: 'fab fa-git-alt',
        description: '分布式版本控制系统',
        categoryId: categories[1].id
      }
    })
  ])

  const learningNavigations = await Promise.all([
    db.navigation.upsert({
      where: { id: 'coursera-nav' },
      update: {},
      create: {
        id: 'coursera-nav',
        name: 'Coursera',
        url: 'https://coursera.org',
        icon: 'fas fa-graduation-cap',
        description: '在线课程平台',
        categoryId: categories[2].id
      }
    }),
    db.navigation.upsert({
      where: { id: 'udemy-nav' },
      update: {},
      create: {
        id: 'udemy-nav',
        name: 'Udemy',
        url: 'https://udemy.com',
        icon: 'fas fa-book-open',
        description: '在线学习平台',
        categoryId: categories[2].id
      }
    })
  ])

  console.log('已创建默认导航链接')
  console.log('设计分类:', designNavigations.map(n => n.name))
  console.log('开发工具分类:', devToolsNavigations.map(n => n.name))
  console.log('学习资源分类:', learningNavigations.map(n => n.name))

  // 创建默认系统设置
  const defaultSettings = await Promise.all([
    db.systemSetting.upsert({
      where: { key: 'site_name' },
      update: {},
      create: {
        key: 'site_name',
        value: '书签导航',
        description: '网站名称'
      }
    }),
    db.systemSetting.upsert({
      where: { key: 'site_description' },
      update: {},
      create: {
        key: 'site_description',
        value: '个人书签导航网站',
        description: '网站描述'
      }
    }),
    db.systemSetting.upsert({
      where: { key: 'theme' },
      update: {},
      create: {
        key: 'theme',
        value: 'light',
        description: '网站主题'
      }
    })
  ])

  console.log('已创建默认系统设置')

  // 创建默认管理员用户
  const adminUser = await db.user.upsert({
    where: { id: 'admin-user' },
    update: {},
    create: {
      id: 'admin-user',
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123', // 实际应用中应该使用加密密码
      role: 'admin',
      status: 'active'
    }
  })

  console.log('已创建默认管理员用户:', adminUser.username)

  console.log('数据库初始化完成!')
}

main()
  .catch((e) => {
    console.error('数据库初始化失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })