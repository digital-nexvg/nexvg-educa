import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/prisma/client.ts'

let client: PrismaClient | undefined

export function getDatabase(): PrismaClient {
  if (!client) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error('DATABASE_URL não foi configurada.')
    }

    client = new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
  }

  return client
}

export async function checkDatabase(): Promise<void> {
  await getDatabase().$queryRaw`SELECT 1`
}
