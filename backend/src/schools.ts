import { Router, json } from 'express'
import { hash, argon2id } from 'argon2'
import { getDatabase } from './database.ts'
import { originAllowed, superAdminSession } from './auth.ts'
import type { DatabaseProvider } from './auth.ts'
import { isValidPasswordLength } from './password-policy.ts'

const TEMPORARY_PASSWORD_MS = 48 * 60 * 60 * 1000
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const usernamePattern = /^[a-z0-9._-]{3,64}$/
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDuplicate(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}

export function createSchoolsRouter(database: DatabaseProvider = getDatabase): Router {
  const router = Router()
  router.use(json({ limit: '4kb' }))
  router.use(async (request, response, next) => {
    response.setHeader('Cache-Control', 'no-store')
    if (request.method !== 'GET' && !originAllowed(request)) {
      response.status(403).json({ error: 'Origem não autorizada.' })
      return
    }
    const session = await superAdminSession(request, database)
    if (!session) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    response.locals.actorId = session.userId
    next()
  })

  router.get('/', async (_request, response) => {
    const schools = await database().school.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true, name: true, slug: true, email: true, status: true,
        memberships: {
          where: { status: 'ACTIVE', roles: { some: { role: 'SCHOOL_ADMIN' } } },
          select: { user: { select: { id: true, name: true, username: true } } },
        },
      },
    })
    response.json({ schools })
  })

  router.post('/', async (request, response) => {
    const body: unknown = request.body
    if (!isRecord(body) || typeof body.name !== 'string' || typeof body.slug !== 'string' ||
        typeof body.email !== 'string' || typeof body.adminName !== 'string' ||
        typeof body.adminEmail !== 'string' || typeof body.username !== 'string' ||
        typeof body.password !== 'string') {
      response.status(400).json({ error: 'Preencha todos os campos.' })
      return
    }
    const name = body.name.trim()
    const slug = body.slug.trim().toLowerCase()
    const email = body.email.trim().toLowerCase()
    const adminName = body.adminName.trim()
    const adminEmail = body.adminEmail.trim().toLowerCase()
    const username = body.username.trim().toLowerCase()
    if (!name || name.length > 200 || slug.length > 64 || !slugPattern.test(slug) ||
        email.length > 254 || !emailPattern.test(email) || !adminName || adminName.length > 200 ||
        adminEmail.length > 254 || !emailPattern.test(adminEmail) ||
        !usernamePattern.test(username) || !isValidPasswordLength(body.password)) {
      response.status(400).json({ error: 'Confira os dados e use uma senha de pelo menos oito caracteres.' })
      return
    }
    const passwordHash = await hash(body.password, { type: argon2id })
    try {
      const school = await database().$transaction(async (transaction) => {
        const createdSchool = await transaction.school.create({
          data: { name, slug, email, status: 'ACTIVE' },
        })
        const user = await transaction.user.create({
          data: {
            name: adminName, email: adminEmail, username, passwordHash, status: 'ACTIVE',
            mustChangePassword: true, temporaryPasswordExpiresAt: new Date(Date.now() + TEMPORARY_PASSWORD_MS),
          },
        })
        await transaction.membership.create({
          data: {
            schoolId: createdSchool.id, userId: user.id, status: 'ACTIVE',
            roles: { create: { role: 'SCHOOL_ADMIN' } },
          },
        })
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${createdSchool.id}, true)`
        await transaction.auditLog.create({
          data: { actorId: response.locals.actorId, targetUserId: user.id, schoolId: createdSchool.id, event: 'SCHOOL_CREATED' },
        })
        return createdSchool
      })
      response.status(201).json({ id: school.id })
    } catch (error: unknown) {
      if (!isDuplicate(error)) throw error
      response.status(409).json({ error: 'Código, login ou e-mail do administrador já está em uso.' })
    }
  })

  router.post('/:schoolId/administrators/:userId/temporary-password', async (request, response) => {
    const body: unknown = request.body
    if (!isRecord(body) || typeof body.password !== 'string' || !isValidPasswordLength(body.password) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(request.params.schoolId) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(request.params.userId)) {
      response.status(400).json({ error: 'Dados inválidos.' })
      return
    }
    const passwordHash = await hash(body.password, { type: argon2id })
    const changed = await database().$transaction(async (transaction) => {
      const { userId, schoolId } = request.params
      await transaction.$queryRaw`SELECT id FROM "users" WHERE id = ${userId}::uuid FOR UPDATE`
      const membership = await transaction.membership.findFirst({
        where: {
          userId, schoolId, status: 'ACTIVE', school: { status: 'ACTIVE' },
          roles: { some: { role: 'SCHOOL_ADMIN' } },
          user: { status: 'ACTIVE', globalRoles: { none: {} } },
        },
        select: { id: true },
      })
      if (!membership) return false
      await transaction.user.update({
        where: { id: userId },
        data: { passwordHash, mustChangePassword: true, temporaryPasswordExpiresAt: new Date(Date.now() + TEMPORARY_PASSWORD_MS) },
      })
      await transaction.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } })
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      await transaction.auditLog.create({
        data: { actorId: response.locals.actorId, targetUserId: userId, schoolId, event: 'SCHOOL_ADMIN_PASSWORD_RESET' },
      })
      return true
    })
    if (!changed) {
      response.status(404).json({ error: 'Administrador escolar não encontrado.' })
      return
    }
    response.status(204).end()
  })

  return router
}
