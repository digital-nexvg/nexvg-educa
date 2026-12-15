import { randomInt } from 'node:crypto'
import { Router } from 'express'
import type { DatabaseProvider } from './auth.ts'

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
    const schoolId: string = response.locals.schoolId
    try {
      const student = await database().$transaction(async (transaction) => {
        await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
        if (id) {
          await transaction.$queryRaw`SELECT id FROM students WHERE id = ${id}::uuid AND school_id = ${schoolId}::uuid FOR UPDATE`
        }
        const current = id ? await transaction.student.findFirst({ where: { id, schoolId }, select }) : null
        if (id && !current) throw new Error('NOT_FOUND')
        const existingClass = current?.enrollments.flatMap((item) => item.classEnrollments)[0]?.class
        if (existingClass && parsed.classId && existingClass.id !== parsed.classId) throw new Error('TRANSFER_NOT_AVAILABLE')
        const schoolClass = parsed.classId && !existingClass
          ? await transaction.schoolClass.findFirst({ where: { id: parsed.classId, schoolId } }) : null
        if (parsed.classId && !existingClass && !schoolClass) throw new Error('INVALID_CLASS')
        if (schoolClass && current?.enrollments.length) throw new Error('TRANSFER_NOT_AVAILABLE')
        const saved = id
          ? await transaction.student.update({ where: { id }, data: parsed.data })
          : await transaction.student.create({ data: {
            ...parsed.data, schoolId, registrationNumber: randomInt(100000000000, 1000000000000).toString(),
          } })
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
      } else if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        response.status(409).json({ error: 'Não foi possível gerar a matrícula. Tente novamente.' })
      } else {
        throw error
      }
    }
  }

  router.post('/', save)
  router.put('/:studentId', save)
  return router
}
