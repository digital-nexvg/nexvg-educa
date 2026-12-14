import { createHash, randomBytes } from 'node:crypto'
import { Router, json } from 'express'
import type { Request, Response } from 'express'
import { hash, verify, argon2id } from 'argon2'
import { getDatabase } from './database.ts'

export const COOKIE_NAME = '__Host-nexvg_session'
export const SESSION_MS = 8 * 60 * 60 * 1000
export const dummyHash = hash(randomBytes(32).toString('hex'), { type: argon2id })

export function digest(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export function originAllowed(request: Request): boolean {
  const allowedOrigin = process.env.APP_ORIGIN
  return Boolean(allowedOrigin && request.get('origin') === allowedOrigin)
}

export function sessionToken(request: Request): string | undefined {
  const cookies = (request.headers.cookie ?? '').split(';')
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie.startsWith(`${COOKIE_NAME}=`))
  if (cookies.length !== 1) return undefined
  const token = cookies[0]?.slice(COOKIE_NAME.length + 1)
  return token && /^[a-f0-9]{64}$/.test(token) ? token : undefined
}

export function clearSession(response: Response): void {
  response.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`)
}

export type DatabaseProvider = () => ReturnType<typeof getDatabase>

export async function superAdminSession(request: Request, database: DatabaseProvider) {
  const token = sessionToken(request)
  if (!token) return null
  return database().session.findFirst({
    where: {
      tokenHash: digest(token),
      revokedAt: null,
      expiresAt: { gt: new Date() },
      membershipId: null,
      user: { status: 'ACTIVE', globalRoles: { some: { role: 'SUPER_ADMIN' } } },
    },
    select: { userId: true },
  })
}

export async function consumeLimit(database: DatabaseProvider, key: string, maximum: number): Promise<boolean> {
  const results = await database().$queryRaw<{ count: number }[]>`
    INSERT INTO "login_attempts" ("key", "count", "expires_at")
    VALUES (${key}, 1, NOW() + INTERVAL '15 minutes')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "login_attempts"."expires_at" <= NOW()
        THEN 1 ELSE "login_attempts"."count" + 1 END,
      "expires_at" = CASE WHEN "login_attempts"."expires_at" <= NOW()
        THEN NOW() + INTERVAL '15 minutes' ELSE "login_attempts"."expires_at" END
    RETURNING "count"
  `
  const result = results[0]
  if (!result) throw new Error('Não foi possível registrar a tentativa.')
  return result.count <= maximum
}

export function createAuthRouter(database: DatabaseProvider = getDatabase): Router {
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
    if (!/^[a-z0-9._-]{3,64}$/.test(username) || body.password.length < 1 || body.password.length > 256) {
      response.status(400).json({ error: 'Informe usuário e senha válidos.' })
      return
    }

    const accountKey = `account:${digest(username)}`
    const globallyAllowed = await consumeLimit(database, 'global', 120)
    if (!globallyAllowed || !await consumeLimit(database, accountKey, 10)) {
      response.status(429).json({ error: 'Muitas tentativas. Tente novamente mais tarde.' })
      return
    }

    const user = await database().user.findUnique({
      where: { username },
      select: { id: true, passwordHash: true, status: true, globalRoles: { select: { role: true } } },
    })
    const validPassword = await verify(user?.passwordHash ?? await dummyHash, body.password)
    if (!validPassword || !user || user.status !== 'ACTIVE' || !user.globalRoles.some(({ role }) => role === 'SUPER_ADMIN')) {
      response.status(401).json({ error: 'Usuário ou senha inválidos.' })
      return
    }

    const token = randomBytes(32).toString('hex')
    await database().session.create({
      data: { userId: user.id, tokenHash: digest(token), expiresAt: new Date(Date.now() + SESSION_MS) },
    })
    await database().loginAttempt.deleteMany({ where: { key: accountKey } })
    response.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict`)
    response.status(204).end()
  })

  router.get('/session', async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    if (!await superAdminSession(request, database)) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    response.json({ authenticated: true })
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
        where: { tokenHash: digest(token), revokedAt: null },
        data: { revokedAt: new Date() },
      })
    }
    clearSession(response)
    response.status(204).end()
  })

  return router
}
