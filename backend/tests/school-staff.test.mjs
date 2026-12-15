import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import express from 'express'
import { createSchoolStaffRouter, createTeacherClassesRouter } from '../dist/school-staff.js'
import { digest } from '../dist/auth.js'

const origin = 'https://development.example.test'
const alpha = '11111111-1111-4111-8111-111111111111'
const beta = '22222222-2222-4222-8222-222222222222'
const alphaClass = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const betaClass = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const tokens = {
  admin: 'a'.repeat(64),
  teacher: 'b'.repeat(64),
  changing: 'c'.repeat(64),
}
let createdUser
let studentAccountUsers = []
let assignments
let resetData
let revoked
const teacherId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
const userId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'
const transaction = {
  async $queryRaw(strings, value) {
    if (strings[0].includes('set_config')) assert.equal(value, alpha)
    else assert.equal(value, userId)
    return []
  },
  schoolClass: {
    async count({ where }) {
      assert.equal(where.schoolId, alpha)
      if (!where.id) return 3
      return where.id.in.filter((id) => id === alphaClass).length
    },
    async findFirst({ where }) {
      assert.equal(where.schoolId, alpha)
      return where.id === alphaClass ? { id: alphaClass, academicYearId: 'year', gradeLevelId: 'grade' } : null
    },
  },
  subject: { async upsert() { return { id: 'subject' } } },
  user: {
    async create({ data }) { createdUser = data; studentAccountUsers.push(data); return { id: 'user' } },
    async update({ where, data }) { assert.equal(where.id, userId); resetData = data },
  },
  session: { async updateMany({ where }) { assert.equal(where.userId, userId); revoked = true } },
  membership: { async create() { return { id: 'membership' } } },
  studentGuardian: { async create({ data }) { assert.equal(data.schoolId, alpha) } },
  teacher: {
    async count({ where }) { assert.equal(where.schoolId, alpha); return 2 },
    async create() { return { id: 'teacher' } },
    async findFirst({ where, select }) {
      assert.equal(where.schoolId, alpha)
      if (where.id !== teacherId) return null
      if (!select.membership) {
        assert.equal(where.membership.roles.some.role, 'TEACHER')
        assert.equal(where.membership.roles.every.role, 'TEACHER')
        assert.equal(where.membership.user.memberships.none.schoolId.not, alpha)
      }
      return select.membership ? { membership: { userId } } : { id: teacherId }
    },
  },
  teachingAssignment: {
    async createMany({ data }) { assignments = data },
    async findMany({ where }) {
      assert.equal(where.schoolId, alpha)
      assert.equal(where.teacher.membershipId, 'teacher-membership')
      return [{ id: 'assignment' }]
    },
  },
  student: {
    async count({ where }) { assert.equal(where.schoolId, alpha); return 1 },
    async create({ data }) { assert.equal(data.schoolId, alpha); return { id: 'student', registrationNumber: data.registrationNumber } },
    async findMany({ where }) { assert.equal(where.schoolId, alpha); return [] },
  },
  enrollment: { async create({ data }) { assert.equal(data.schoolId, alpha); return { id: 'enrollment' } } },
  classEnrollment: { async create({ data }) { assert.equal(data.schoolId, alpha); assert.equal(data.classId, alphaClass) } },
  auditLog: { async create() {} },
}
const database = {
  session: {
    async findFirst({ where }) {
      const role = where.membership.roles.some.role
      const token = Object.entries(tokens).find(([, value]) => digest(value) === where.tokenHash)?.[0]
      if (!token || (token === 'teacher' ? role !== 'TEACHER' : role !== 'SCHOOL_ADMIN')) return null
      return {
        id: 'session', userId: 'user', user: { mustChangePassword: token === 'changing', temporaryPasswordExpiresAt: new Date(Date.now() + 60000) },
        membership: { id: token === 'teacher' ? 'teacher-membership' : 'admin-membership', userId: 'user', schoolId: alpha },
      }
    },
  },
  async $transaction(callback) { return callback(transaction) },
}
const app = express()
app.use('/school', createSchoolStaffRouter(() => database))
app.use('/teacher/classes', createTeacherClassesRouter(() => database))
const server = createServer(app)
let base

before(async () => {
  process.env.APP_ORIGIN = origin
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${server.address().port}`
})
after(async () => {
  delete process.env.APP_ORIGIN
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

function request(path, token, body) {
  return fetch(`${base}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Origin: origin, Cookie: `__Host-nexvg_session=${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
}
const teacher = {
  name: 'Professor Fictício', email: 'teacher@example.test', contact: '123456789',
  subject: 'Matemática', username: 'teacher.test', password: 'synthetic-password',
}

test('indicadores exigem administrador autenticado e usam a escola da sessão', async () => {
  assert.equal((await request('/school/dashboard', tokens.teacher)).status, 401)
  assert.equal((await request('/school/dashboard', tokens.changing)).status, 403)
  const response = await request('/school/dashboard', tokens.admin)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { students: 1, teachers: 2, classes: 3 })
})

test('cadastro de aluno exige autorização e valida dados e turma da escola', async () => {
  const student = {
    fullName: 'Aluno Fictício', birthDate: '2015-01-01', cpf: '', sex: '', address: '',
    guardianContact: '', shift: '', classId: alphaClass,
    birthCertificate: false, addressProof: false, guardianIdentity: false,
    guardianName: 'Responsável Fictício', guardianEmail: 'guardian@example.test', guardianValidated: true,
    studentPassword: 'student-synthetic-password', guardianPassword: 'guardian-synthetic-password',
  }
  assert.equal((await request('/school/students', tokens.teacher, student)).status, 401)
  assert.equal((await request('/school/students', tokens.changing, student)).status, 403)
  assert.equal((await request('/school/students', tokens.admin, { ...student, cpf: '11111111111' })).status, 400)
  assert.equal((await request('/school/students', tokens.admin, { ...student, guardianValidated: false })).status, 400)
  assert.equal((await request('/school/students', tokens.admin, { ...student, guardianPassword: student.studentPassword })).status, 400)
  assert.equal((await request('/school/students', tokens.admin, { ...student, classId: betaClass })).status, 400)
  studentAccountUsers = []
  const response = await request('/school/students', tokens.admin, student)
  assert.equal(response.status, 201)
  const result = await response.json()
  assert.match(result.registrationNumber, /^\d{12}$/)
  assert.equal(JSON.stringify(result).includes('synthetic-password'), false)
  assert.equal(studentAccountUsers.length, 2)
  assert.equal(studentAccountUsers[0].username, result.registrationNumber)
  assert.equal(studentAccountUsers[1].email, student.guardianEmail)
  assert.ok(studentAccountUsers.every((user) => user.mustChangePassword && user.temporaryPasswordExpiresAt > new Date()))
  assert.notEqual(studentAccountUsers[0].passwordHash, student.studentPassword)
  assert.notEqual(studentAccountUsers[1].passwordHash, student.guardianPassword)
})

test('impede cadastro por professor e antes da troca de senha', async () => {
  assert.equal((await request('/school/teachers', tokens.teacher, { ...teacher, classIds: [] })).status, 401)
  assert.equal((await request('/school/teachers', tokens.changing, { ...teacher, classIds: [] })).status, 403)
})

test('rejeita turma de outra escola e cadastra vínculo autorizado', async () => {
  createdUser = undefined
  assert.equal((await request('/school/teachers', tokens.admin, { ...teacher, classIds: [betaClass] })).status, 400)
  assert.equal(createdUser, undefined)
  assert.equal((await request('/school/teachers', tokens.admin, { ...teacher, classIds: [alphaClass] })).status, 201)
  assert.notEqual(createdUser.passwordHash, teacher.password)
  assert.equal(createdUser.mustChangePassword, true)
  assert.equal(assignments[0].schoolId, alpha)
  assert.equal(assignments[0].classId, alphaClass)
})

test('lista apenas atribuições do professor autenticado', async () => {
  assert.equal((await request('/teacher/classes', tokens.admin)).status, 401)
  assert.equal((await request('/teacher/classes', tokens.teacher)).status, 200)
})

test('reemite senha apenas para professor da escola e revoga sessões', async () => {
  resetData = undefined
  revoked = false
  const reset = (id, token) => request(`/school/teachers/${id}/temporary-password`, token, { password: 'synthetic-new-password' })
  assert.equal((await reset(teacherId, tokens.teacher)).status, 401)
  assert.equal((await reset(betaClass, tokens.admin)).status, 404)
  assert.equal(resetData, undefined)
  assert.equal((await reset(teacherId, tokens.admin)).status, 204)
  assert.equal(resetData.mustChangePassword, true)
  assert.notEqual(resetData.passwordHash, 'synthetic-new-password')
  assert.equal(revoked, true)
})
