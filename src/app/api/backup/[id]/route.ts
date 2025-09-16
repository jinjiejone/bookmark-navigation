/**
 * 单个备份API路由
 * 提供单个备份的获取、恢复和删除功能
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authMiddleware, logAudit } from '@/lib/auth'
import fs from 'fs/promises'

/**
 * 获取单个备份
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和查看权限
    const auth = await authMiddleware(request, 'viewer')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = params
    
    // 获取备份
    const backup = await db.backup.findUnique({
      where: { id }
    })
    
    if (!backup) {
      return NextResponse.json(
        { error: '备份不存在' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(backup)
  } catch (error) {
    console.error('获取备份失败:', error)
    return NextResponse.json(
      { error: '获取备份失败' },
      { status: 500 }
    )
  }
}

/**
 * 恢复数据备份
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = params
    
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
    const { exec } = require('child_process')
    const { promisify } = require('util')
    const execAsync = promisify(exec)
    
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
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份和管理员权限
    const auth = await authMiddleware(request, 'admin')
    if (!auth.success) {
      return auth.response
    }
    
    const { id } = params
    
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