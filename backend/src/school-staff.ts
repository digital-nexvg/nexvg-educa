import { Router, json } from 'express'
import { argon2id, hash } from 'argon2'
import { getDatabase } from './database.ts'
import type { DatabaseProvider } from './auth.ts'
import { originAllowed } from './auth.ts'
import { schoolSession } from './school-auth.ts'
import { isValidPasswordLength } from './password-policy.ts'
import { createSchoolStudentsRouter } from './school-students.ts'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const username = /^[a-z0-9._-]{3,64}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, maximum: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const result = value.trim()
  return result.length > 0 && result.length <= maximum ? result : undefined
}

function date(value: unknown): Date | undefined {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const result = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(result.getTime()) && result.toISOString().slice(0, 10) === value ? result : undefined
}

function duplicate(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}

export function createSchoolStaffRouter(database: DatabaseProvider = getDatabase): Router {
  const router = Router()
  router.use(json({ limit: '16kb' }))
  router.use(async (request, response, next) => {
    response.setHeader('Cache-Control', 'no-store')
    if (request.method !== 'GET' && !originAllowed(request)) {
      response.status(403).json({ error: 'Origem não autorizada.' })
      return
    }
    const session = await schoolSession(request, database)
    if (!session) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    if (session.user.mustChangePassword) {
      response.status(403).json({ error: 'Altere sua senha antes de continuar.' })
      return
    }
    response.locals.schoolId = session.membership.schoolId
    response.locals.actorId = session.userId
    next()
  })

  router.get('/dashboard', async (_request, response) => {
    const schoolId: string = response.locals.schoolId
    const totals = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      const teachers = await transaction.teacher.count({ where: { schoolId } })
      const classes = await transaction.schoolClass.count({ where: { schoolId } })
      const students = await transaction.student.count({ where: { schoolId } })
      return { students, teachers, classes }
    })
    response.json(totals)
  })

  router.use('/students', createSchoolStudentsRouter(database))

  router.get('/classes', async (_request, response) => {
    const schoolId: string = response.locals.schoolId
    const classes = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      return transaction.schoolClass.findMany({
        where: { schoolId }, orderBy: { name: 'asc' },
        select: { id: true, name: true, gradeLevel: { select: { name: true } }, academicYear: { select: { name: true } } },
      })
    })
    response.json({ classes })
  })

  router.post('/classes', async (request, response) => {
    const body: unknown = request.body
    if (!isRecord(body)) {
      response.status(400).json({ error: 'Confira os dados da turma.' })
      return
    }
    const name = text(body.name, 120)
    const grade = text(body.grade, 120)
    const year = text(body.year, 120)
    const start = date(body.startDate)
    const end = date(body.endDate)
    if (!name || !grade || !year || !start || !end || end < start) {
      response.status(400).json({ error: 'Informe turma, série, ano letivo e datas válidas.' })
      return
    }
    const schoolId: string = response.locals.schoolId
    try {
      const created = await database().$transaction(async (transaction) => {
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
        const academicYear = await transaction.academicYear.upsert({
          where: { schoolId_name: { schoolId, name: year } },
          create: { schoolId, name: year, startDate: start, endDate: end },
          update: {},
        })
        if (academicYear.startDate.getTime() !== start.getTime() || academicYear.endDate.getTime() !== end.getTime()) {
          throw new Error('ACADEMIC_YEAR_DATES')
        }
        const gradeLevel = await transaction.gradeLevel.upsert({
          where: { schoolId_name: { schoolId, name: grade } }, create: { schoolId, name: grade }, update: {},
        })
        const schoolClass = await transaction.schoolClass.create({
          data: { schoolId, name, academicYearId: academicYear.id, gradeLevelId: gradeLevel.id },
          select: { id: true },
        })
        await transaction.auditLog.create({
          data: { schoolId, actorId: response.locals.actorId, event: 'SCHOOL_CLASS_CREATED' },
        })
        return schoolClass
      })
      response.status(201).json(created)
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'ACADEMIC_YEAR_DATES') {
        response.status(409).json({ error: 'As datas não coincidem com o ano letivo já cadastrado.' })
      } else if (duplicate(error)) {
        response.status(409).json({ error: 'A turma já está cadastrada nesse ano letivo.' })
      } else {
        throw error
      }
    }
  })

  router.get('/teachers', async (_request, response) => {
    const schoolId: string = response.locals.schoolId
    const teachers = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      return transaction.teacher.findMany({
        where: { schoolId }, orderBy: { membership: { user: { name: 'asc' } } },
        select: {
          id: true, contact: true, subject: { select: { name: true } },
          membership: { select: { user: { select: { name: true, email: true, username: true } } } },
          assignments: { select: { class: { select: { id: true, name: true } } } },
        },
      })
    })
    response.json({ teachers })
  })

  router.post('/teachers', async (request, response) => {
    const body: unknown = request.body
    if (!isRecord(body)) {
      response.status(400).json({ error: 'Confira os dados do professor.' })
      return
    }
    const name = text(body.name, 200)
    const contact = text(body.contact, 50)
    const subject = text(body.subject, 120)
    const normalizedEmail = text(body.email, 254)?.toLowerCase()
    const normalizedUsername = text(body.username, 64)?.toLowerCase()
    const classIds = body.classIds
    if (!name || !contact || !subject || !normalizedEmail || !email.test(normalizedEmail) ||
        !normalizedUsername || !username.test(normalizedUsername) || typeof body.password !== 'string' ||
        !isValidPasswordLength(body.password) || !Array.isArray(classIds) || classIds.length > 100 ||
        !classIds.every((id) => typeof id === 'string' && uuid.test(id)) || new Set(classIds).size !== classIds.length) {
      response.status(400).json({ error: 'Confira os dados e use uma senha de pelo menos oito caracteres.' })
      return
    }
    const schoolId: string = response.locals.schoolId
    const passwordHash = await hash(body.password, { type: argon2id })
    try {
      const teacher = await database().$transaction(async (transaction) => {
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
        const count = await transaction.schoolClass.count({ where: { schoolId, id: { in: classIds } } })
        if (count !== classIds.length) throw new Error('INVALID_CLASSES')
        const schoolSubject = await transaction.subject.upsert({
          where: { schoolId_name: { schoolId, name: subject } }, create: { schoolId, name: subject }, update: {},
        })
        const user = await transaction.user.create({
          data: {
            name, email: normalizedEmail, username: normalizedUsername, passwordHash, status: 'ACTIVE',
            mustChangePassword: true, temporaryPasswordExpiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
          },
        })
        const membership = await transaction.membership.create({
          data: { userId: user.id, schoolId, status: 'ACTIVE', roles: { create: { role: 'TEACHER' } } },
        })
        const created = await transaction.teacher.create({
          data: { schoolId, membershipId: membership.id, subjectId: schoolSubject.id, contact },
          select: { id: true },
        })
        if (classIds.length) {
          await transaction.teachingAssignment.createMany({
            data: classIds.map((classId) => ({ schoolId, teacherId: created.id, classId, subjectId: schoolSubject.id })),
          })
        }
        await transaction.auditLog.create({
          data: { actorId: response.locals.actorId, targetUserId: user.id, schoolId, event: 'TEACHER_CREATED' },
        })
        return created
      })
      response.status(201).json(teacher)
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CLASSES') {
        response.status(400).json({ error: 'Selecione apenas turmas da sua escola.' })
      } else if (duplicate(error)) {
        response.status(409).json({ error: 'Login ou e-mail já cadastrado.' })
      } else {
        throw error
      }
    }
  })

  router.post('/teachers/:teacherId/temporary-password', async (request, response) => {
    const body: unknown = request.body
    if (!uuid.test(request.params.teacherId) || !isRecord(body) || typeof body.password !== 'string' ||
        !isValidPasswordLength(body.password)) {
      response.status(400).json({ error: 'Informe uma senha de pelo menos oito caracteres.' })
      return
    }
    const schoolId: string = response.locals.schoolId
    const passwordHash = await hash(body.password, { type: argon2id })
    const changed = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      const teacher = await transaction.teacher.findFirst({
        where: { id: request.params.teacherId, schoolId },
        select: { membership: { select: { userId: true } } },
      })
      if (!teacher) return false
      const userId = teacher.membership.userId
      await transaction.$queryRaw`SELECT id FROM "users" WHERE id = ${userId}::uuid FOR UPDATE`
      const authorized = await transaction.teacher.findFirst({
        where: {
          id: request.params.teacherId, schoolId,
          membership: {
            userId, status: 'ACTIVE', school: { status: 'ACTIVE' },
            roles: { some: { role: 'TEACHER' }, every: { role: 'TEACHER' } },
            user: {
              status: 'ACTIVE', globalRoles: { none: {} },
              memberships: { none: { schoolId: { not: schoolId } } },
            },
          },
        },
        select: { id: true },
      })
      if (!authorized) return false
      await transaction.user.update({
        where: { id: userId },
        data: { passwordHash, mustChangePassword: true, temporaryPasswordExpiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000) },
      })
      await transaction.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } })
      await transaction.auditLog.create({
        data: { actorId: response.locals.actorId, targetUserId: userId, schoolId, event: 'TEACHER_PASSWORD_RESET' },
      })
      return true
    })
    if (!changed) {
      response.status(404).json({ error: 'Professor não encontrado ou acesso indisponível.' })
      return
    }
    response.status(204).end()
  })

  return router
}

export function createTeacherClassesRouter(database: DatabaseProvider = getDatabase): Router {
  const router = Router()
  router.get('/', async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    const session = await schoolSession(request, database, 'TEACHER')
    if (!session) {
      response.status(401).json({ error: 'Sessão inválida ou expirada.' })
      return
    }
    if (session.user.mustChangePassword) {
      response.status(403).json({ error: 'Altere sua senha antes de continuar.' })
      return
    }
    const schoolId = session.membership.schoolId
    const assignments = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      return transaction.teachingAssignment.findMany({
        where: { schoolId, teacher: { membershipId: session.membership.id } },
        select: {
          id: true, subject: { select: { name: true } },
          class: { select: { name: true, academicYear: { select: { name: true } } } },
        },
      })
    })
    response.json({ assignments })
  })
  return router
}
