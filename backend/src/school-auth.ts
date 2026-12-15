import { randomBytes } from 'node:crypto'
import { Router, json } from 'express'
import type { Request } from 'express'
import { argon2id, hash, verify } from 'argon2'
import {
  COOKIE_NAME, SESSION_MS, clearSession, consumeLimit, digest, dummyHash,
  originAllowed, sessionToken,
} from './auth.ts'
import type { DatabaseProvider } from './auth.ts'
import { getDatabase } from './database.ts'
import { isValidPasswordLength } from './password-policy.ts'
import type { SchoolRole } from './generated/prisma/enums.ts'

export async function schoolSession(request: Request, database: DatabaseProvider, role: SchoolRole = 'SCHOOL_ADMIN') {
  const token = sessionToken(request)
  if (!token) return null
  const session = await database().session.findFirst({
    where: {
      tokenHash: digest(token), revokedAt: null, expiresAt: { gt: new Date() },
      user: { status: 'ACTIVE' },
      membership: {
        status: 'ACTIVE', school: { status: 'ACTIVE' },
        roles: { some: { role } },
      },
    },
    select: {
      id: true, userId: true,
      user: { select: { mustChangePassword: true, temporaryPasswordExpiresAt: true, passwordHash: true } },
      membership: { select: { id: true, userId: true, schoolId: true, school: { select: { name: true } } } },
    },
  })
  if (!session?.membership || session.membership.userId !== session.userId) return null
  if (session.user.mustChangePassword &&
      (!session.user.temporaryPasswordExpiresAt || session.user.temporaryPasswordExpiresAt <= new Date())) return null
  if (role === 'STUDENT') {
    const membership = session.membership
    const active = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${membership.schoolId}, true)`
      return transaction.student.findFirst({
        where: { schoolId: membership.schoolId, membershipId: membership.id, status: 'ACTIVE' },
        select: { id: true },
      })
    })
    if (!active) return null
  }
  return { ...session, membership: session.membership }
}

export function createSchoolAuthRouter(database: DatabaseProvider = getDatabase, role: SchoolRole = 'SCHOOL_ADMIN'): Router {
  const router = Router()
  router.use(json({ limit: '2kb' }))

  router.post('/login', async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    if (!originAllowed(request)) {
      response.status(403).json({ error: 'Origem não autorizada.' })
      return
    }
    const body: unknown = request.body
    if (typeof body !== 'object' || body === null || !('username' in body) || !('password' in body) ||
        typeof body.username !== 'string' || typeof body.password !== 'string') {
      response.status(400).json({ error: 'Informe usuário e senha.' })
      return
    }
    const username = body.username.trim().toLowerCase()
    const guardianLogin = role === 'GUARDIAN'
    const schoolRequired = role !== 'SCHOOL_ADMIN'
    const schoolIdentifier = 'schoolIdentifier' in body && typeof body.schoolIdentifier === 'string'
      ? body.schoolIdentifier.trim().toLowerCase() : ''
    if (!(guardianLogin ? username.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)
      : /^[a-z0-9._-]{3,64}$/.test(username)) || body.password.length < 1 || body.password.length > 256 ||
        (schoolRequired && (schoolIdentifier.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(schoolIdentifier)))) {
      response.status(400).json({ error: 'Informe usuário e senha válidos.' })
      return
    }
    const accountKey = `account:${digest(username)}`
    if (!await consumeLimit(database, 'global', 120) || !await consumeLimit(database, accountKey, 10)) {
      response.status(429).json({ error: 'Muitas tentativas. Tente novamente mais tarde.' })
      return
    }
    const user = await database().user.findUnique({
      where: guardianLogin ? { email: username } : { username },
      select: {
        id: true, status: true, passwordHash: true, mustChangePassword: true, temporaryPasswordExpiresAt: true,
        memberships: {
          where: {
            status: 'ACTIVE',
            school: { status: 'ACTIVE', ...(schoolRequired ? { slug: schoolIdentifier } : {}) },
            roles: { some: { role } },
          },
          select: { id: true, schoolId: true },
        },
      },
    })
    const valid = await verify(user?.passwordHash ?? await dummyHash, body.password)
    if (!valid || !user || user.status !== 'ACTIVE' || user.memberships.length !== 1 ||
        (user.mustChangePassword && (!user.temporaryPasswordExpiresAt || user.temporaryPasswordExpiresAt <= new Date()))) {
      response.status(401).json({ error: 'Credenciais inválidas ou acesso indisponível.' })
      return
    }
    const membership = user.memberships[0]
    if (!membership) throw new Error('Vínculo não encontrado.')
    const token = randomBytes(32).toString('hex')
    const created = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT id FROM "users" WHERE id = ${user.id}::uuid FOR UPDATE`
      const current = await transaction.user.findFirst({
        where: {
          id: user.id, status: 'ACTIVE', passwordHash: user.passwordHash,
          OR: [
            { mustChangePassword: false },
            { mustChangePassword: true, temporaryPasswordExpiresAt: { gt: new Date() } },
          ],
          memberships: {
            some: { id: membership.id, status: 'ACTIVE', school: { status: 'ACTIVE' }, roles: { some: { role } } },
          },
        },
        select: { id: true },
      })
      if (!current) return false
      if (role === 'STUDENT') {
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${membership.schoolId}, true)`
        const student = await transaction.student.findFirst({
          where: { schoolId: membership.schoolId, membershipId: membership.id, status: 'ACTIVE' }, select: { id: true },
        })
        if (!student) return false
      }
      await transaction.session.create({
        data: { userId: user.id, membershipId: membership.id, tokenHash: digest(token), expiresAt: new Date(Date.now() + SESSION_MS) },
      })
      await transaction.loginAttempt.deleteMany({ where: { key: accountKey } })
      return true
    })
    if (!created) {
      response.status(401).json({ error: 'Credenciais inválidas ou acesso indisponível.' })
      return
    }
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict`)
    response.status(204).end()
  })

  router.get('/session', async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    const session = await schoolSession(request, database, role)
    if (!session) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    response.json(session.user.mustChangePassword
      ? { authenticated: true, changeRequired: true }
      : { authenticated: true, changeRequired: false, school: { name: session.membership.school.name } })
  })

  router.post('/change-password', async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    if (!originAllowed(request)) {
      response.status(403).json({ error: 'Origem não autorizada.' })
      return
    }
    const session = await schoolSession(request, database, role)
    if (!session) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    const body: unknown = request.body
    if (typeof body !== 'object' || body === null || !('password' in body) ||
        typeof body.password !== 'string' || !isValidPasswordLength(body.password)) {
      response.status(400).json({ error: 'Informe uma senha de pelo menos oito caracteres.' })
      return
    }
    if (!session.user.mustChangePassword) {
      response.status(409).json({ error: 'Troca de senha não solicitada.' })
      return
    }
    if (await verify(session.user.passwordHash, body.password)) {
      response.status(400).json({ error: 'A nova senha deve ser diferente da provisória.' })
      return
    }
    const passwordHash = await hash(body.password, { type: argon2id })
    const token = sessionToken(request)
    if (!token) throw new Error('Sessão não encontrada.')
    const newToken = randomBytes(32).toString('hex')
    const changed = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT id FROM "users" WHERE id = ${session.userId}::uuid FOR UPDATE`
      const current = await transaction.session.findFirst({
        where: {
          id: session.id, tokenHash: digest(token), revokedAt: null, expiresAt: { gt: new Date() },
          user: {
            status: 'ACTIVE', mustChangePassword: true, passwordHash: session.user.passwordHash,
            temporaryPasswordExpiresAt: { gt: new Date() },
          },
          membership: {
            userId: session.userId, status: 'ACTIVE', school: { status: 'ACTIVE' },
            roles: { some: { role } },
          },
        },
        select: { id: true },
      })
      if (!current) return false
      await transaction.user.update({
        where: { id: session.userId },
        data: { passwordHash, mustChangePassword: false, temporaryPasswordExpiresAt: null },
      })
      await transaction.session.updateMany({ where: { userId: session.userId, revokedAt: null }, data: { revokedAt: new Date() } })
      await transaction.session.create({
        data: {
          userId: session.userId, membershipId: session.membership.id,
          tokenHash: digest(newToken), expiresAt: new Date(Date.now() + SESSION_MS),
        },
      })
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${session.membership.schoolId}, true)`
      await transaction.auditLog.create({
        data: { actorId: session.userId, targetUserId: session.userId, schoolId: session.membership.schoolId,
          event: `${role}_PASSWORD_CHANGED` },
      })
      return true
    })
    if (!changed) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${newToken}; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict`)
    response.status(204).end()
  })

  router.post('/logout', async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    if (!originAllowed(request)) {
      response.status(403).json({ error: 'Origem não autorizada.' })
      return
    }
    const token = sessionToken(request)
    if (token) {
      await database().session.updateMany({
        where: { tokenHash: digest(token), membershipId: { not: null }, revokedAt: null },
        data: { revokedAt: new Date() },
      })
    }
    clearSession(response)
    response.status(204).end()
  })

  return router
}
