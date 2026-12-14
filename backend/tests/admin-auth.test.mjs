import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import express from 'express'
import { hash, argon2id } from 'argon2'
import { createAuthRouter } from '../dist/auth.js'
import { isValidPasswordLength } from '../dist/password-policy.js'
import { isProvisionEnvironmentAllowed } from '../dist/provision-environment.js'

const origin = 'https://development.example.test'
const attempts = new Map()
const sessions = new Map()
const user = {
  id: 'synthetic-user',
  username: 'admin-test',
  passwordHash: '',
  status: 'ACTIVE',
  globalRoles: [{ role: 'SUPER_ADMIN' }],
}
const database = {
  async $queryRaw(_strings, key) {
    const count = (attempts.get(key) ?? 0) + 1
    attempts.set(key, count)
    return [{ count }]
  },
  user: {
    async findUnique({ where }) { return where.username === user.username ? user : null },
  },
  session: {
    async create({ data }) { sessions.set(data.tokenHash, { ...data, revokedAt: null }); return data },
    async findFirst({ where }) {
      const session = sessions.get(where.tokenHash)
      return session && !session.revokedAt && session.expiresAt > where.expiresAt.gt &&
        user.status === 'ACTIVE' && user.globalRoles.some(({ role }) => role === 'SUPER_ADMIN')
        ? { id: 'session' } : null
    },
    async updateMany({ where, data }) {
      const session = sessions.get(where.tokenHash)
      if (session) session.revokedAt = data.revokedAt
    },
  },
  loginAttempt: {
    async deleteMany({ where }) { attempts.delete(where.key) },
  },
}
const app = express()
app.use('/api/v1/admin/auth', createAuthRouter(() => database))
const server = createServer(app)
let base

before(async () => {
  process.env.APP_ORIGIN = origin
  user.passwordHash = await hash('synthetic-password-for-tests', { type: argon2id })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${server.address().port}/api/v1/admin/auth`
})

after(async () => {
  delete process.env.APP_ORIGIN
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

function login(username, password, requestOrigin = origin) {
  return fetch(`${base}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: requestOrigin },
    body: JSON.stringify({ username, password }),
  })
}

test('provisionamento de produção exige confirmação e ambiente corretos', () => {
  assert.equal(isProvisionEnvironmentAllowed('production', false), false)
  assert.equal(isProvisionEnvironmentAllowed('production', true), true)
  assert.equal(isProvisionEnvironmentAllowed('development', false), true)
  assert.equal(isProvisionEnvironmentAllowed('development', true), false)
  assert.equal(isProvisionEnvironmentAllowed(undefined, true), false)
  assert.equal(isProvisionEnvironmentAllowed('staging', false), false)
})

test('política aceita a partir de oito caracteres, respeitando o limite da autenticação', () => {
  assert.equal(isValidPasswordLength('1234567'), false)
  assert.equal(isValidPasswordLength('12345678'), true)
  assert.equal(isValidPasswordLength('😀'.repeat(4)), false)
  assert.equal(isValidPasswordLength('a'.repeat(256)), true)
  assert.equal(isValidPasswordLength('a'.repeat(257)), false)
})

test('login cria sessão protegida e logout revoga o acesso', async () => {
  const response = await login(' ADMIN-TEST ', 'synthetic-password-for-tests')
  assert.equal(response.status, 204)
  const cookie = response.headers.get('set-cookie')
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/)
  const sessionCookie = cookie.split(';')[0]
  assert.equal((await fetch(`${base}/session`, { headers: { Cookie: sessionCookie } })).status, 200)
  assert.equal((await fetch(`${base}/logout`, { method: 'POST', headers: { Origin: origin, Cookie: sessionCookie } })).status, 204)
  assert.equal((await fetch(`${base}/session`, { headers: { Cookie: sessionCookie } })).status, 401)
})

test('nega senha inválida, usuário sem papel e origem não autorizada', async () => {
  assert.equal((await login('admin-test', 'wrong')).status, 401)
  user.globalRoles = []
  assert.equal((await login('admin-test', 'synthetic-password-for-tests')).status, 401)
  user.globalRoles = [{ role: 'SUPER_ADMIN' }]
  user.status = 'SUSPENDED'
  assert.equal((await login('admin-test', 'synthetic-password-for-tests')).status, 401)
  user.status = 'ACTIVE'
  assert.equal((await login('admin-test', 'synthetic-password-for-tests', 'https://other.example.test')).status, 403)
})

test('acessos válidos não acumulam bloqueio; tentativas inválidas continuam limitadas', async () => {
  attempts.clear()
  for (let i = 0; i < 11; i++) {
    assert.equal((await login('admin-test', 'synthetic-password-for-tests')).status, 204)
  }
  for (let i = 0; i < 10; i++) {
    assert.equal((await login('admin-test', 'wrong')).status, 401)
  }
  assert.equal((await login('admin-test', 'synthetic-password-for-tests')).status, 429)
  attempts.clear()
})

test('nega sessão expirada e limita tentativas repetidas', async () => {
  const response = await login('admin-test', 'synthetic-password-for-tests')
  const cookie = response.headers.get('set-cookie').split(';')[0]
  for (const session of sessions.values()) session.expiresAt = new Date(0)
  assert.equal((await fetch(`${base}/session`, { headers: { Cookie: cookie } })).status, 401)
  let status
  for (let i = 0; i < 11; i++) status = (await login('missing-user', 'wrong')).status
  assert.equal(status, 429)
})
