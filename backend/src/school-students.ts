import { randomInt } from 'node:crypto'
import { Router } from 'express'
import { argon2id, hash } from 'argon2'
import type { DatabaseProvider } from './auth.ts'
import { isValidPasswordLength } from './password-policy.ts'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const shifts = ['MANHA', 'TARDE', 'NOITE', 'INTEGRAL']
const sexes = ['MASCULINO', 'FEMININO', 'OUTRO']

function validCpf(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false
  for (let length = 9; length <= 10; length++) {
    let sum = 0
    for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i)
    if ((sum * 10) % 11 % 10 !== Number(cpf[length])) return false
  }
  return true
}

function optionalText(value: unknown, maximum: number): string | null | undefined {
  if (value === null || value === '') return null
  if (typeof value !== 'string') return undefined
  const result = value.trim()
  return result.length <= maximum ? result || null : undefined
}

function parseStudent(value: unknown) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const body = value as Record<string, unknown>
  const fullName = optionalText(body.fullName, 200)
  const address = optionalText(body.address, 500)
  const guardianContact = optionalText(body.guardianContact, 200)
  const sex = optionalText(body.sex, 20)
  const shift = optionalText(body.shift, 20)
  const cpfText = optionalText(body.cpf, 20)
  const classId = optionalText(body.classId, 36)
  if (!fullName || address === undefined || guardianContact === undefined || sex === undefined ||
      shift === undefined || cpfText === undefined || classId === undefined ||
      (sex !== null && !sexes.includes(sex)) || (shift !== null && !shifts.includes(shift)) ||
      (classId !== null && !uuid.test(classId)) || typeof body.birthDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.birthDate) ||
      typeof body.birthCertificate !== 'boolean' || typeof body.addressProof !== 'boolean' ||
      typeof body.guardianIdentity !== 'boolean') return null
  const birthDate = new Date(`${body.birthDate}T00:00:00.000Z`)
  if (!Number.isFinite(birthDate.getTime()) || birthDate.toISOString().slice(0, 10) !== body.birthDate ||
      birthDate.getTime() > Date.now()) return null
  const cpf = cpfText?.replace(/[.\- ]/g, '') ?? null
  if (cpf !== null && !validCpf(cpf)) return null
  return {
    classId,
    data: { fullName, birthDate, cpf, sex, address, guardianContact, shift,
      birthCertificate: body.birthCertificate, addressProof: body.addressProof, guardianIdentity: body.guardianIdentity },
  }
}

export function createSchoolStudentsRouter(database: DatabaseProvider): Router {
  const router = Router()
  const select = {
    id: true, registrationNumber: true, fullName: true, birthDate: true, cpf: true, sex: true, address: true,
    guardianContact: true, shift: true, birthCertificate: true, addressProof: true, guardianIdentity: true, status: true,
    departureDate: true, erasureRequests: { where: { status: 'PENDING' }, select: { createdAt: true } },
    membershipId: true,
    guardians: { where: { active: true }, select: { membershipId: true,
      membership: { select: { user: { select: { name: true, email: true } } } } } },
    enrollments: { select: { classEnrollments: { where: { endDate: null }, select: {
      class: { select: { id: true, name: true, gradeLevel: { select: { name: true } }, academicYear: { select: { name: true } } } },
    } } } },
  } as const

  router.get('/', async (_request, response) => {
    const schoolId: string = response.locals.schoolId
    const students = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      return transaction.student.findMany({ where: { schoolId }, orderBy: { fullName: 'asc' }, select })
    })
    response.json({ students })
  })

  async function save(request: import('express').Request, response: import('express').Response) {
    const parsed = parseStudent(request.body)
    const rawId = request.params.studentId
    const id = typeof rawId === 'string' ? rawId : undefined
    if (!parsed || (rawId !== undefined && (!id || !uuid.test(id)))) {
      response.status(400).json({ error: 'Confira os dados do aluno.' })
      return
    }
    const body = request.body as Record<string, unknown>
    const guardianName = optionalText(body.guardianName, 200)
    const guardianEmail = optionalText(body.guardianEmail, 254)?.toLowerCase()
    const existingGuardian = body.existingGuardian === true
    const studentPassword = body.studentPassword
    const guardianPassword = body.guardianPassword
    if (!id && (!guardianName || !guardianEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail) ||
        typeof studentPassword !== 'string' || !isValidPasswordLength(studentPassword) ||
        (!existingGuardian && (typeof guardianPassword !== 'string' || !isValidPasswordLength(guardianPassword) ||
          guardianPassword === studentPassword)) || body.guardianValidated !== true)) {
      response.status(400).json({ error: 'Informe o responsável validado e senhas provisórias individuais válidas.' })
      return
    }
    const schoolId: string = response.locals.schoolId
    const studentHash = !id && typeof studentPassword === 'string' ? await hash(studentPassword, { type: argon2id }) : undefined
    const guardianHash = !id && !existingGuardian && typeof guardianPassword === 'string'
      ? await hash(guardianPassword, { type: argon2id }) : undefined
    try {
      const student = await database().$transaction(async (transaction) => {
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
        if (id) {
          await transaction.$queryRaw`SELECT id FROM students WHERE id = ${id}::uuid AND school_id = ${schoolId}::uuid FOR UPDATE`
        }
        const current = id ? await transaction.student.findFirst({ where: { id, schoolId }, select }) : null
        if (id && !current) throw new Error('NOT_FOUND')
        if (current?.departureDate && parsed.data.birthDate > current.departureDate) throw new Error('INVALID_BIRTH_DATE')
        const existingClass = current?.enrollments.flatMap((item) => item.classEnrollments)[0]?.class
        if (existingClass && parsed.classId && existingClass.id !== parsed.classId) throw new Error('TRANSFER_NOT_AVAILABLE')
        const schoolClass = parsed.classId && !existingClass
          ? await transaction.schoolClass.findFirst({ where: { id: parsed.classId, schoolId } }) : null
        if (parsed.classId && !existingClass && !schoolClass) throw new Error('INVALID_CLASS')
        if (schoolClass && current?.enrollments.length) throw new Error('TRANSFER_NOT_AVAILABLE')
        if (schoolClass && current?.departureDate) throw new Error('STUDENT_DEPARTED')
        let studentMembershipId: string | undefined
        let guardianMembershipId: string | undefined
        let registrationNumber: string | undefined
        if (!id) {
          if (!guardianName || !guardianEmail || !studentHash || (!existingGuardian && !guardianHash)) throw new Error('INVALID_ACCOUNT')
          registrationNumber = randomInt(100000000000, 1000000000000).toString()
          const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000)
          const user = await transaction.user.create({ data: {
            name: parsed.data.fullName, username: registrationNumber, passwordHash: studentHash, status: 'ACTIVE',
            mustChangePassword: true, temporaryPasswordExpiresAt: expiresAt,
          } })
          const studentMembership = await transaction.membership.create({
            data: { userId: user.id, schoolId, status: 'ACTIVE', roles: { create: { role: 'STUDENT' } } },
          })
          studentMembershipId = studentMembership.id
          if (existingGuardian) {
            const guardian = await transaction.membership.findFirst({
              where: { schoolId, status: 'ACTIVE', user: { email: guardianEmail, status: 'ACTIVE' },
                roles: { some: { role: 'GUARDIAN' } } }, select: { id: true },
            })
            if (!guardian) throw new Error('GUARDIAN_NOT_FOUND')
            guardianMembershipId = guardian.id
          } else {
            const guardianUser = await transaction.user.create({ data: {
              name: guardianName, email: guardianEmail, passwordHash: guardianHash!, status: 'ACTIVE',
              mustChangePassword: true, temporaryPasswordExpiresAt: expiresAt,
            } })
            const guardianMembership = await transaction.membership.create({
              data: { userId: guardianUser.id, schoolId, status: 'ACTIVE', roles: { create: { role: 'GUARDIAN' } } },
            })
            guardianMembershipId = guardianMembership.id
          }
        }
        const saved = id
          ? await transaction.student.update({ where: { id }, data: parsed.data })
          : await transaction.student.create({ data: {
            ...parsed.data, schoolId, registrationNumber: registrationNumber!, membershipId: studentMembershipId ?? null,
          } })
        if (!id && guardianMembershipId) {
          await transaction.studentGuardian.create({ data: { schoolId, studentId: saved.id, membershipId: guardianMembershipId } })
        }
        if (schoolClass) {
          const enrollment = await transaction.enrollment.create({ data: {
            schoolId, studentId: saved.id, academicYearId: schoolClass.academicYearId,
            gradeLevelId: schoolClass.gradeLevelId, enrollmentNumber: saved.registrationNumber,
          } })
          await transaction.classEnrollment.create({ data: {
            schoolId, enrollmentId: enrollment.id, academicYearId: schoolClass.academicYearId, classId: schoolClass.id,
          } })
        }
        await transaction.auditLog.create({ data: { schoolId, actorId: response.locals.actorId, targetStudentId: saved.id,
          event: id ? 'STUDENT_UPDATED' : 'STUDENT_CREATED' } })
        return { id: saved.id, registrationNumber: saved.registrationNumber }
      })
      response.status(id ? 200 : 201).json(student)
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        response.status(404).json({ error: 'Aluno não encontrado.' })
      } else if (error instanceof Error && error.message === 'INVALID_CLASS') {
        response.status(400).json({ error: 'Selecione uma turma da sua escola.' })
      } else if (error instanceof Error && error.message === 'TRANSFER_NOT_AVAILABLE') {
        response.status(409).json({ error: 'A mudança de turma ainda não está disponível.' })
      } else if (error instanceof Error && error.message === 'STUDENT_DEPARTED') {
        response.status(409).json({ error: 'Não é possível vincular uma turma após a saída do aluno.' })
      } else if (error instanceof Error && error.message === 'INVALID_BIRTH_DATE') {
        response.status(400).json({ error: 'O nascimento não pode ser posterior à saída do aluno.' })
      } else if (error instanceof Error && error.message === 'GUARDIAN_NOT_FOUND') {
        response.status(409).json({ error: 'Responsável ativo não encontrado nesta escola.' })
      } else if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        response.status(409).json({ error: 'Não foi possível criar o acesso. Verifique o e-mail ou tente novamente.' })
      } else {
        throw error
      }
    }
  }

  router.post('/', save)
  router.put('/:studentId', save)

  router.post('/:studentId/temporary-password', async (request, response) => {
    const id = request.params.studentId
    const body: unknown = request.body
    if (typeof id !== 'string' || !uuid.test(id) || typeof body !== 'object' || body === null ||
        !('password' in body) || typeof body.password !== 'string' || !isValidPasswordLength(body.password) ||
        !('role' in body) || (body.role !== 'STUDENT' && body.role !== 'GUARDIAN') ||
        (body.role === 'GUARDIAN' && (!('membershipId' in body) || typeof body.membershipId !== 'string' || !uuid.test(body.membershipId)))) {
      response.status(400).json({ error: 'Informe um acesso e uma senha válidos.' })
      return
    }
    const role = body.role
    const guardianMembershipId = role === 'GUARDIAN' && 'membershipId' in body && typeof body.membershipId === 'string'
      ? body.membershipId : null
    const passwordHash = await hash(body.password, { type: argon2id })
    const schoolId: string = response.locals.schoolId
    const changed = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      await transaction.$queryRaw`SELECT id FROM students WHERE id = ${id}::uuid AND school_id = ${schoolId}::uuid FOR UPDATE`
      const student = await transaction.student.findFirst({
        where: { id, schoolId, status: 'ACTIVE' },
        select: { membershipId: true, guardians: { where: { active: true,
          ...(guardianMembershipId ? { membershipId: guardianMembershipId } : {}) }, select: { membershipId: true } } },
      })
      const membershipId = role === 'STUDENT' ? student?.membershipId : student?.guardians[0]?.membershipId
      if (!membershipId) return false
      const membership = await transaction.membership.findFirst({
        where: { id: membershipId, schoolId, status: 'ACTIVE', school: { status: 'ACTIVE' },
          roles: { some: { role }, every: { role } },
          user: { status: 'ACTIVE', globalRoles: { none: {} }, memberships: { none: { schoolId: { not: schoolId } } } } },
        select: { userId: true },
      })
      if (!membership) return false
      await transaction.$queryRaw`SELECT id FROM "users" WHERE id = ${membership.userId}::uuid FOR UPDATE`
      const eligible = await transaction.membership.findFirst({
        where: { id: membershipId, schoolId, status: 'ACTIVE', school: { status: 'ACTIVE' },
          roles: { some: { role }, every: { role } },
          user: { id: membership.userId, status: 'ACTIVE', globalRoles: { none: {} },
            memberships: { none: { schoolId: { not: schoolId } } } } }, select: { userId: true },
      })
      if (!eligible) return false
      await transaction.user.update({ where: { id: membership.userId }, data: {
        passwordHash, mustChangePassword: true, temporaryPasswordExpiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      } })
      await transaction.session.updateMany({ where: { userId: membership.userId, revokedAt: null }, data: { revokedAt: new Date() } })
      await transaction.auditLog.create({ data: { schoolId, actorId: response.locals.actorId,
        targetUserId: membership.userId, targetStudentId: id, event: `${role}_PASSWORD_RESET` } })
      return true
    })
    if (!changed) response.status(404).json({ error: 'Acesso não encontrado ou indisponível nesta escola.' })
    else response.status(204).end()
  })

  router.post('/:studentId/departure', async (request, response) => {
    const id = request.params.studentId
    const body: unknown = request.body
    if (typeof id !== 'string' || !uuid.test(id) || typeof body !== 'object' || body === null ||
        !('date' in body) || typeof body.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) ||
        !('reason' in body) || (body.reason !== 'TRANSFERRED' && body.reason !== 'CANCELLED' && body.reason !== 'COMPLETED')) {
      response.status(400).json({ error: 'Informe a data e o motivo da saída.' })
      return
    }
    const date = new Date(`${body.date}T00:00:00.000Z`)
    const today = new Date()
    const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== body.date || date > todayUtc) {
      response.status(400).json({ error: 'Informe uma data de saída válida, que não esteja no futuro.' })
      return
    }
    const schoolId: string = response.locals.schoolId
    const reason = body.reason
    const result = await database().$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
      await transaction.$queryRaw`SELECT id FROM students WHERE id = ${id}::uuid AND school_id = ${schoolId}::uuid FOR UPDATE`
      const student = await transaction.student.findFirst({
        where: { id, schoolId },
        select: { birthDate: true, departureDate: true, membership: { select: { id: true, userId: true } }, enrollments: { where: { status: 'ACTIVE' },
          select: { id: true, enrollmentDate: true, classEnrollments: { where: { endDate: null }, select: { startDate: true } } } } },
      })
      if (!student) return 'NOT_FOUND'
      if (student.departureDate) return 'ALREADY_DEPARTED'
      if (student.birthDate > date || student.enrollments.some((item) => item.enrollmentDate > date ||
          item.classEnrollments.some((entry) => entry.startDate > date))) return 'INVALID_DATE'
      const enrollmentIds = student.enrollments.map((item) => item.id)
      const classEnd = new Date(date)
      classEnd.setUTCDate(classEnd.getUTCDate() + 1)
      if (enrollmentIds.length) {
        await transaction.classEnrollment.updateMany({
          where: { schoolId, enrollmentId: { in: enrollmentIds }, endDate: null }, data: { endDate: classEnd },
        })
        await transaction.enrollment.updateMany({
          where: { schoolId, id: { in: enrollmentIds }, status: 'ACTIVE' }, data: { endDate: date, status: reason },
        })
      }
      await transaction.student.update({ where: { id }, data: { departureDate: date, status: 'INACTIVE' } })
      if (student.membership) {
        await transaction.membership.updateMany({ where: { id: student.membership.id, schoolId }, data: { status: 'INACTIVE' } })
        await transaction.session.updateMany({ where: { membershipId: student.membership.id, revokedAt: null }, data: { revokedAt: new Date() } })
      }
      await transaction.auditLog.create({ data: { schoolId, actorId: response.locals.actorId,
        targetStudentId: id, event: 'STUDENT_DEPARTED' } })
      return 'OK'
    })
    if (result === 'NOT_FOUND') response.status(404).json({ error: 'Aluno não encontrado.' })
    else if (result === 'ALREADY_DEPARTED') response.status(409).json({ error: 'A saída deste aluno já foi registrada.' })
    else if (result === 'INVALID_DATE') response.status(400).json({ error: 'A saída não pode ser anterior ao nascimento ou ao início da matrícula ou turma.' })
    else response.status(204).end()
  })

  router.post('/:studentId/erasure-requests', async (request, response) => {
    const id = request.params.studentId
    if (typeof id !== 'string' || !uuid.test(id)) {
      response.status(400).json({ error: 'Aluno inválido.' })
      return
    }
    const schoolId: string = response.locals.schoolId
    try {
      const found = await database().$transaction(async (transaction) => {
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
        await transaction.$queryRaw`SELECT id FROM students WHERE id = ${id}::uuid AND school_id = ${schoolId}::uuid FOR UPDATE`
        const student = await transaction.student.findFirst({ where: { id, schoolId }, select: { id: true } })
        if (!student) return false
        await transaction.studentErasureRequest.create({ data: { schoolId, studentId: id, requestedById: response.locals.actorId } })
        await transaction.auditLog.create({ data: { schoolId, actorId: response.locals.actorId,
          targetStudentId: id, event: 'STUDENT_ERASURE_REQUESTED' } })
        return true
      })
      if (!found) response.status(404).json({ error: 'Aluno não encontrado.' })
      else response.status(201).json({ message: 'Solicitação registrada para análise. Nenhum dado foi excluído.' })
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        response.status(409).json({ error: 'Já existe uma solicitação pendente para este aluno.' })
      } else {
        throw error
      }
    }
  })

  return router
}
