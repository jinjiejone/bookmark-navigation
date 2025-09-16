import { PrismaClient } from '@prisma/client'
import { db as configuredDb } from './db-config'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  configuredDb

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db