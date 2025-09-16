/**
 * 数据备份API路由
 * 提供数据备份和恢复功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'
import { authMiddleware, logAudit } from '@/lib/auth'

const execAsync = promisify(exec)

/**
 * 获取备份列表
 */
export async function GET(request: NextRequest) {
  try {
    // 验证用户身份和查看权限
    const auth = await authMiddleware(request, 'viewer')
    if (!auth.success) {
      return auth.response
    }
    
    // 获取所有备份记录
    const backups = await db.backup.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(backups)
  } catch (error) {
    console.error('获取备份列表失败:', error)
    return NextResponse.json(
      { error: '获取备份列表失败' },
      { status: 500 }
    )
  }
}

/**
 * 创建数据备份
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { description } = await request.json()
    
    // 创建备份目录（如果不存在）
    const backupDir = path.join(process.cwd(), 'backups')
    await fs.mkdir(backupDir, { recursive: true })
    
    // 生成备份文件名
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `backup-${timestamp}.sql`
    const filePath = path.join(backupDir, filename)
    
    // 执行数据库备份命令（SQLite）
    const { stdout, stderr } = await execAsync(`sqlite3 db/custom.db ".dump" > ${filePath}`)
    
    if (stderr) {
      console.error('备份命令错误:', stderr)
    }
    
    // 获取备份文件大小
    const stats = await fs.stat(filePath)
    const size = stats.size
    
    // 创建备份记录
    const backup = await db.backup.create({
      data: {
        fileName: filename,
        filePath: filePath,
        fileSize: size,
        description: description || '手动备份'
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'create',
      'backup',
      backup.id,
      null,
      JSON.stringify({
        fileName: backup.fileName,
        fileSize: backup.fileSize,
        description: backup.description
      }),
      request
    )
    
    return NextResponse.json(backup, { status: 201 })
  } catch (error) {
    console.error('创建备份失败:', error)
    return NextResponse.json(
      { error: '创建备份失败' },
      { status: 500 }
    )
  }
}

/**
 * 恢复数据备份
 */
export async function PUT(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = await request.json()
    
    // 获取备份记录
    const backup = await db.backup.findUnique({
      where: { id }
    })
    
    if (!backup) {
      return NextResponse.json(
        { error: '备份记录不存在' },
        { status: 404 }
      )
    }
    
    // 检查备份文件是否存在
    try {
      await fs.access(backup.filePath)
    } catch {
      return NextResponse.json(
        { error: '备份文件不存在' },
        { status: 404 }
      )
    }
    
    // 执行恢复命令（SQLite）
    const { stdout, stderr } = await execAsync(`sqlite3 db/custom.db < ${backup.filePath}`)
    
    if (stderr) {
      console.error('恢复命令错误:', stderr)
    }
    
    // 更新备份记录
    const updatedBackup = await db.backup.update({
      where: { id },
      data: {
        restoredAt: new Date(),
        restoredBy: auth.user.username
      }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'restore',
      'backup',
      id,
      JSON.stringify({
        fileName: backup.fileName,
        restoredAt: backup.restoredAt,
        restoredBy: backup.restoredBy
      }),
      JSON.stringify({
        fileName: updatedBackup.fileName,
        restoredAt: updatedBackup.restoredAt,
        restoredBy: updatedBackup.restoredBy
      }),
      request
    )
    
    return NextResponse.json(updatedBackup)
  } catch (error) {
    console.error('恢复备份失败:', error)
    return NextResponse.json(
      { error: '恢复备份失败' },
      { status: 500 }
    )
  }
}

/**
 * 删除备份
 */
export async function DELETE(request: NextRequest) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: '缺少备份ID' },
        { status: 400 }
      )
    }
    
    // 获取备份记录
    const backup = await db.backup.findUnique({
      where: { id }
    })
    
    if (!backup) {
      return NextResponse.json(
        { error: '备份记录不存在' },
        { status: 404 }
      )
    }
    
    // 删除备份文件
    try {
      await fs.unlink(backup.filePath)
    } catch (error) {
      console.error('删除备份文件失败:', error)
    }
    
    // 删除备份记录
    await db.backup.delete({
      where: { id }
    })
    
    // 记录审计日志
    await logAudit(
      auth.user.id,
      'delete',
      'backup',
      id,
      JSON.stringify({
        fileName: backup.fileName,
        fileSize: backup.fileSize,
        description: backup.description
      }),
      null,
      request
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除备份失败:', error)
    return NextResponse.json(
      { error: '删除备份失败' },
      { status: 500 }
    )
  }
}