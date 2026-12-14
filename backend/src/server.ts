import { app } from './app.ts'

const portValue = process.env.PORT ?? '3001'

if (!/^\d+$/.test(portValue) || Number(portValue) < 1 || Number(portValue) > 65535) {
  throw new Error('PORT deve ser um número inteiro entre 1 e 65535.')
}

const port = Number(portValue)

app.listen(port, () => {
  console.log(`API disponível na porta ${port}.`)
})
