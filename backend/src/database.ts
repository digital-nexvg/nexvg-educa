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
  const results = await getDatabase().$queryRaw<{ safe: boolean }[]>`
    SELECT (
      NOT role.rolsuper AND NOT role.rolbypassrls AND NOT role.rolcreaterole
      AND NOT role.rolcreatedb AND NOT role.rolreplication
      AND table_info.relrowsecurity AND table_info.relforcerowsecurity
      AND NOT pg_has_role(current_user, table_info.relowner, 'MEMBER')
      AND NOT EXISTS (
        SELECT 1 FROM unnest(ARRAY['students', 'enrollments', 'class_enrollments', 'student_erasure_requests', 'student_guardians']) AS required(name)
        LEFT JOIN pg_class AS protected_table ON protected_table.oid = to_regclass('public.' || required.name)
        WHERE protected_table.oid IS NULL OR NOT protected_table.relrowsecurity OR NOT protected_table.relforcerowsecurity
          OR pg_has_role(current_user, protected_table.relowner, 'MEMBER')
      )
      AND NOT EXISTS (
        SELECT 1 FROM pg_roles AS privileged
        WHERE (privileged.rolsuper OR privileged.rolbypassrls OR privileged.rolcreaterole
          OR privileged.rolcreatedb OR privileged.rolreplication)
          AND pg_has_role(current_user, privileged.oid, 'MEMBER')
      )
    ) AS safe
    FROM pg_roles AS role
    JOIN pg_class AS table_info ON table_info.oid = to_regclass('public.audit_logs')
    WHERE role.rolname = current_user
  `
  if (results.length !== 1 || !results[0]?.safe) {
    throw new Error('A conexão precisa de um papel restrito e RLS ativo para auditoria.')
  }
}
