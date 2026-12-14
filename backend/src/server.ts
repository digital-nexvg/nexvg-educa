import { app } from './app.ts'
import { checkDatabase } from './database.ts'

const portValue = process.env.PORT ?? '3001'

if (!/^\d+$/.test(portValue) || Number(portValue) < 1 || Number(portValue) > 65535) {
  throw new Error('PORT deve ser um número inteiro entre 1 e 65535.')
}

const port = Number(portValue)

try {
  await checkDatabase()
} catch (error: unknown) {
  console.error('Não foi possível conectar ao banco:', error instanceof Error ? error.name : 'erro desconhecido')
  process.exit(1)
}

app.listen(port, () => {
  console.log(`API disponível na porta ${port}.`)
})
