import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { argon2id, hash } from 'argon2'
import { app } from '../../dist/app.js'
import { getDatabase } from '../../dist/database.js'

if (process.env.RAILWAY_ENVIRONMENT_NAME !== 'development' || process.env.ALLOW_DEV_INTEGRATION_TESTS !== '1') {
  throw new Error('Teste permitido somente no ambiente de desenvolvimento explicitamente autorizado.')
}

const origin = 'https://integration.example.test'
process.env.APP_ORIGIN = origin
const database = getDatabase()
const username = `test-${randomBytes(12).toString('hex')}`
const password = 'synthetic-integration-password'
let userId
let server

try {
  const user = await database.user.create({
    data: {
      username,
      email: `${username}@example.test`,
      name: 'Synthetic Test',
      passwordHash: await hash(password, { type: argon2id }),
      status: 'ACTIVE',
      globalRoles: { create: { role: 'SUPER_ADMIN' } },
    },
  })
  userId = user.id
  server = createServer(app)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}/api/v1/admin/auth`
  const login = async (value) => fetch(`${base}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ username, password: value }),
  })
  assert.equal((await login('wrong')).status, 401)
  const response = await login(password)
  assert.equal(response.status, 204)
  const cookie = response.headers.get('set-cookie').split(';')[0]
  assert.equal((await fetch(`${base}/session`, { headers: { Cookie: cookie } })).status, 200)
  assert.equal((await fetch(`${base}/logout`, { method: 'POST', headers: { Origin: origin, Cookie: cookie } })).status, 204)
  assert.equal((await fetch(`${base}/session`, { headers: { Cookie: cookie } })).status, 401)
  console.log('Integração de autenticação com PostgreSQL aprovada.')
} catch (error) {
  console.error('Falha no teste de integração:', error instanceof Error ? error.name : 'erro desconhecido')
  process.exitCode = 1
} finally {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  if (userId) {
    await database.session.deleteMany({ where: { userId } })
    await database.userGlobalRole.deleteMany({ where: { userId } })
    await database.user.delete({ where: { id: userId } })
    const key = createHash('sha256').update(username).digest('hex')
    await database.loginAttempt.deleteMany({ where: { key: `account:${key}` } })
  }
  await database.$disconnect()
}
