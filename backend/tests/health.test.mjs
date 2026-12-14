import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { app } from '../dist/app.js'

const server = createServer(app)
let baseUrl

before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

test('a rota de saúde responde sem expor detalhes de infraestrutura', async () => {
  const response = await fetch(`${baseUrl}/api/v1/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok' })
  assert.equal(response.headers.get('x-powered-by'), null)
})

test('rotas não implementadas retornam 404', async () => {
  const response = await fetch(`${baseUrl}/api/v1/schools`)
  assert.equal(response.status, 404)
  assert.deepEqual(await response.json(), { error: 'Rota não encontrada.' })
})
