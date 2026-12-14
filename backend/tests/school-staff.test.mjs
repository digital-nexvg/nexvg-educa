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
let assignments
const transaction = {
  async $queryRaw(_strings, schoolId) { assert.equal(schoolId, alpha); return [] },
  schoolClass: {
    async count({ where }) {
      assert.equal(where.schoolId, alpha)
      return where.id.in.filter((id) => id === alphaClass).length
    },
  },
  subject: { async upsert() { return { id: 'subject' } } },
  user: { async create({ data }) { createdUser = data; return { id: 'user' } } },
  membership: { async create() { return { id: 'membership' } } },
  teacher: { async create() { return { id: 'teacher' } } },
  teachingAssignment: {
    async createMany({ data }) { assignments = data },
    async findMany({ where }) {
      assert.equal(where.schoolId, alpha)
      assert.equal(where.teacher.membershipId, 'teacher-membership')
      return [{ id: 'assignment' }]
    },
  },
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
