import { stdin, stdout } from 'node:process'
import { createInterface, emitKeypressEvents } from 'node:readline'
import { hash, argon2id } from 'argon2'
import { getDatabase } from './database.ts'
import { isValidPasswordLength } from './password-policy.ts'
import { isProvisionEnvironmentAllowed } from './provision-environment.ts'

class ProvisionError extends Error {}
let database: ReturnType<typeof getDatabase> | undefined

async function askSecret(question: string): Promise<string> {
  stdout.write(question)
  emitKeypressEvents(stdin)
  stdin.setRawMode(true)
  stdin.resume()
  return new Promise((resolve, reject) => {
    let value = ''
    const cleanup = () => {
      stdin.off('keypress', onKey)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\n')
    }
    const onKey = (text: string, key: { name?: string; ctrl?: boolean }) => {
      if (key.ctrl && key.name === 'c') {
        cleanup()
        reject(new ProvisionError('Operação cancelada.'))
      } else if (key.name === 'return' || key.name === 'enter') {
        cleanup()
        resolve(value)
      } else if (key.name === 'backspace') {
        value = Array.from(value).slice(0, -1).join('')
      } else if (!key.ctrl && text && !text.startsWith('\u001b')) {
        value += text
      }
    }
    stdin.on('keypress', onKey)
  })
}

async function provision(): Promise<void> {
  if (!stdin.isTTY || !stdout.isTTY) throw new ProvisionError('É necessário um terminal interativo.')
  if (!isProvisionEnvironmentAllowed(process.env.RAILWAY_ENVIRONMENT_NAME, process.argv.includes('--production'))) {
    throw new ProvisionError('Ambiente não autorizado. Para produção, informe --production no ambiente Railway correto.')
  }
  const prompt = createInterface({ input: stdin, output: stdout })
  const ask = (question: string) => new Promise<string>((resolve) => prompt.question(question, resolve))
  let username: string
  let name: string
  let email: string
  try {
    username = (await ask('Usuário: ')).trim().toLowerCase()
    name = (await ask('Nome: ')).trim()
    email = (await ask('E-mail: ')).trim().toLowerCase()
  } finally {
    prompt.close()
  }
  if (!/^[a-z0-9._-]{3,64}$/.test(username) || !name || name.length > 200 ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ProvisionError('Identificação inválida.')
  }
  const password = await askSecret('Nova senha (mínimo 8 caracteres, não aparece na tela): ')
  const confirmation = await askSecret('Confirme a senha: ')
  if (!isValidPasswordLength(password) || password !== confirmation) {
    throw new ProvisionError('As senhas não coincidem ou não atendem ao comprimento exigido.')
  }
  const passwordHash = await hash(password, { type: argon2id })
  database = getDatabase()
  await database.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(705316209)::text AS locked`
    if (await transaction.userGlobalRole.count({ where: { role: 'SUPER_ADMIN' } })) {
      throw new ProvisionError('Já existe um administrador global. Nenhuma conta foi criada.')
    }
    await transaction.user.create({
      data: {
        username, name, email, passwordHash, status: 'ACTIVE',
        globalRoles: { create: { role: 'SUPER_ADMIN' } },
      },
    })
  })
  console.log('Administrador criado.')
}

try {
  await provision()
} catch (error: unknown) {
  console.error(error instanceof ProvisionError ? error.message : 'Falha ao criar administrador.')
  process.exitCode = 1
} finally {
  if (database) await database.$disconnect()
}
