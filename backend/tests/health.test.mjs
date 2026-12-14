import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { app, createApp } from '../dist/app.js'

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

test('a prontidão informa se a conexão com o banco está disponível', async () => {
  for (const [check, status, body] of [
    [async () => {}, 200, { status: 'ok' }],
    [async () => { throw new Error('detalhe privado') }, 503, { error: 'Serviço indisponível.' }],
  ]) {
    const readinessServer = createServer(createApp(check))
    await new Promise((resolve) => readinessServer.listen(0, '127.0.0.1', resolve))
    try {
      const response = await fetch(`http://127.0.0.1:${readinessServer.address().port}/api/v1/ready`)
      assert.equal(response.status, status)
      assert.deepEqual(await response.json(), body)
    } finally {
      await new Promise((resolve, reject) => readinessServer.close((error) => error ? reject(error) : resolve()))
    }
  }
})
