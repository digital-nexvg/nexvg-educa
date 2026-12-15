import assert from 'node:assert/strict'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { spawnSync } from 'node:child_process'
import { argon2id, hash, verify } from 'argon2'
import { PrismaPg } from '@prisma/adapter-pg'
import { app } from '../../dist/app.js'
import { checkDatabase, getDatabase } from '../../dist/database.js'
import { PrismaClient } from '../../dist/generated/prisma/client.js'

if (process.env.RAILWAY_ENVIRONMENT_NAME !== 'development' || process.env.ALLOW_DEV_INTEGRATION_TESTS !== '1') {
  throw new Error('Teste permitido somente no ambiente de desenvolvimento explicitamente autorizado.')
}
if (!process.env.DATABASE_URL || !process.env.TEST_ADMIN_DATABASE_URL) {
  throw new Error('São necessárias conexões separadas para a aplicação e para a administração do teste.')
}
if (process.env.TEST_ADMIN_DATABASE_URL) {
  const runtime = new URL(process.env.DATABASE_URL)
  const admin = new URL(process.env.TEST_ADMIN_DATABASE_URL)
  if (runtime.hostname !== 'postgres.railway.internal' || admin.hostname !== runtime.hostname ||
      admin.port !== runtime.port || admin.pathname !== runtime.pathname) {
    throw new Error('As conexões de teste devem apontar para o mesmo banco de desenvolvimento.')
  }
}

const origin = 'https://integration.example.test'
process.env.APP_ORIGIN = origin
const db = process.env.TEST_ADMIN_DATABASE_URL
  ? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.TEST_ADMIN_DATABASE_URL }) })
  : getDatabase()
const suffix = randomBytes(10).toString('hex')
const username = `test-admin-${suffix}`
const password = 'synthetic-temporary-password'
const permanentPassword = 'synthetic-permanent-password'
const usernames = [username, `alpha-${suffix}`, `beta-${suffix}`, `teacher-${suffix}`]
const schoolIds = []
const userIds = []
let server
const rlsRole = `test_school_rls_${suffix}`
let rlsRoleCreated = false

try {
  if (process.env.TEST_ADMIN_DATABASE_URL) {
    await checkDatabase()
    const unsafeCheck = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import { checkDatabase, getDatabase } from './dist/database.js'
      try {
        await checkDatabase()
        process.exitCode = 1
      } catch (error) {
        if (error.message !== 'A conexão precisa de um papel restrito e RLS ativo para auditoria.') throw error
      } finally {
        await getDatabase().$disconnect()
      }
    `], {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: process.env.TEST_ADMIN_DATABASE_URL },
      encoding: 'utf8',
    })
    assert.equal(unsafeCheck.status, 0, `Credencial administrativa não foi rejeitada: ${unsafeCheck.stderr}`)
  }
  const globalAdmin = await db.user.create({
    data: {
      username, name: 'Synthetic Global Admin', email: `${username}@example.test`,
      passwordHash: await hash('synthetic-admin-password', { type: argon2id }),
      status: 'ACTIVE', globalRoles: { create: { role: 'SUPER_ADMIN' } },
    },
  })
  userIds.push(globalAdmin.id)
  server = createServer(app)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}/api/v1`
  const request = (path, method = 'GET', body, cookie, requestOrigin = origin) => fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(method === 'GET' ? {} : { Origin: requestOrigin }),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const login = async (path, user, secret) => request(path, 'POST', { username: user, password: secret })
  const cookie = (response) => response.headers.get('set-cookie').split(';')[0]
  const adminLogin = await login('/admin/auth/login', username, 'synthetic-admin-password')
  assert.equal(adminLogin.status, 204)
  const adminCookie = cookie(adminLogin)
  const createBody = (key, user) => ({
    name: `Synthetic ${key}`, slug: `${key}-${suffix}`, email: `${key}-school-${suffix}@example.test`,
    adminName: `Synthetic ${key} Admin`, adminEmail: `${key}-admin-${suffix}@example.test`,
    username: user, password,
  })
  assert.equal((await request('/admin/schools', 'POST', createBody('alpha', usernames[1]))).status, 401)
  assert.equal((await request('/admin/schools', 'POST', createBody('alpha', usernames[1]), adminCookie, 'https://other.example.test')).status, 403)
  for (const [key, user] of [['alpha', usernames[1]], ['beta', usernames[2]]]) {
    const before = Date.now()
    const response = await request('/admin/schools', 'POST', createBody(key, user), adminCookie)
    const after = Date.now()
    assert.equal(response.status, 201)
    const created = await response.json()
    schoolIds.push(created.id)
    const createdUser = await db.user.findUniqueOrThrow({ where: { username: user } })
    userIds.push(createdUser.id)
    assert.equal(createdUser.mustChangePassword, true)
    assert.ok(createdUser.temporaryPasswordExpiresAt.getTime() >= before + 48 * 60 * 60 * 1000)
    assert.ok(createdUser.temporaryPasswordExpiresAt.getTime() <= after + 48 * 60 * 60 * 1000)
    assert.notEqual(createdUser.passwordHash, password)
    assert.equal(await verify(createdUser.passwordHash, password), true)
  }
  assert.equal((await request('/admin/schools', 'POST', createBody('alpha', usernames[1]), adminCookie)).status, 409)
  const listed = await request('/admin/schools', 'GET', undefined, adminCookie)
  assert.equal(listed.status, 200)
  const schools = (await listed.json()).schools.filter((item) => schoolIds.includes(item.id))
  assert.equal(schools.length, 2)
  assert.equal(JSON.stringify(schools).includes(password), false)
  await db.$executeRawUnsafe(`CREATE ROLE "${rlsRole}" NOLOGIN NOSUPERUSER NOBYPASSRLS`)
  rlsRoleCreated = true
  await db.$executeRawUnsafe(`GRANT USAGE ON SCHEMA public TO "${rlsRole}"`)
  await db.$executeRawUnsafe(`GRANT SELECT, INSERT ON public.audit_logs TO "${rlsRole}"`)
  const schoolAudit = (schoolId) => db.$transaction(async (transaction) => {
    await transaction.$executeRawUnsafe(`SET LOCAL ROLE "${rlsRole}"`)
    if (schoolId) await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
    return transaction.auditLog.findMany({
      where: { schoolId: { in: schoolIds } },
      select: { schoolId: true },
    })
  })
  assert.equal((await schoolAudit()).length, 0)
  const alphaAudit = await schoolAudit(schoolIds[0])
  const betaAudit = await schoolAudit(schoolIds[1])
  assert.ok(alphaAudit.length > 0 && alphaAudit.every((entry) => entry.schoolId === schoolIds[0]))
  assert.ok(betaAudit.length > 0 && betaAudit.every((entry) => entry.schoolId === schoolIds[1]))
  await assert.rejects(db.$transaction(async (transaction) => {
    await transaction.$executeRawUnsafe(`SET LOCAL ROLE "${rlsRole}"`)
    await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolIds[0]}, true)`
    await transaction.$executeRaw`
      INSERT INTO "audit_logs" ("id", "actor_id", "school_id", "event")
      VALUES (${randomUUID()}::uuid, ${globalAdmin.id}::uuid, ${schoolIds[1]}::uuid, 'RLS_TEST')
    `
  }), (error) => error.meta?.driverAdapterError?.cause?.originalCode === '42501' &&
    /row.level security/i.test(error.meta?.driverAdapterError?.cause?.originalMessage ?? ''))
  const alphaLogin = await login('/school/auth/login', usernames[1], password)
  const betaLogin = await login('/school/auth/login', usernames[2], password)
  assert.equal(alphaLogin.status, 204)
  assert.equal(betaLogin.status, 204)
  let alphaCookie = cookie(alphaLogin)
  let betaCookie = cookie(betaLogin)
  assert.deepEqual(await (await request('/school/auth/session', 'GET', undefined, alphaCookie)).json(),
    { authenticated: true, changeRequired: true })
  assert.equal((await request('/admin/schools', 'GET', undefined, alphaCookie)).status, 401)
  assert.equal((await request('/admin/auth/session', 'GET', undefined, alphaCookie)).status, 401)
  assert.equal((await request('/school/auth/change-password', 'POST', { password }, alphaCookie)).status, 400)
  const anotherAlphaLogin = await login('/school/auth/login', usernames[1], password)
  assert.equal(anotherAlphaLogin.status, 204)
  const anotherAlphaCookie = cookie(anotherAlphaLogin)
  const changeResponse = await request('/school/auth/change-password', 'POST', { password: permanentPassword }, alphaCookie)
  assert.equal(changeResponse.status, 204)
  const rotatedCookie = cookie(changeResponse)
  assert.notEqual(rotatedCookie, alphaCookie)
  assert.equal((await request('/school/auth/session', 'GET', undefined, alphaCookie)).status, 401)
  assert.equal((await request('/school/auth/session', 'GET', undefined, anotherAlphaCookie)).status, 401)
  assert.deepEqual(await (await request('/school/auth/session', 'GET', undefined, rotatedCookie)).json(),
    { authenticated: true, changeRequired: false, school: { name: 'Synthetic alpha' } })
  assert.deepEqual(await (await request('/school/auth/session', 'GET', undefined, betaCookie)).json(),
    { authenticated: true, changeRequired: true })
  assert.equal((await login('/school/auth/login', usernames[1], password)).status, 401)
  const alphaPermanentLogin = await login('/school/auth/login', usernames[1], permanentPassword)
  assert.equal(alphaPermanentLogin.status, 204)
  alphaCookie = cookie(alphaPermanentLogin)
  assert.deepEqual(await (await request('/school/auth/session', 'GET', undefined, alphaCookie)).json(),
    { authenticated: true, changeRequired: false, school: { name: 'Synthetic alpha' } })
  const betaChange = await request('/school/auth/change-password', 'POST', { password: permanentPassword }, betaCookie)
  assert.equal(betaChange.status, 204)
  betaCookie = cookie(betaChange)
  const dashboard = async (session) => {
    const response = await request('/school/dashboard', 'GET', undefined, session)
    assert.equal(response.status, 200)
    return response.json()
  }
  assert.deepEqual(await dashboard(alphaCookie), { students: 0, teachers: 0, classes: 0 })
  assert.deepEqual(await dashboard(betaCookie), { students: 0, teachers: 0, classes: 0 })
  const classBody = { grade: 'Synthetic grade', year: '2026', startDate: '2026-01-01', endDate: '2026-12-31' }
  const makeClass = async (name, adminCookie) => {
    const response = await request('/school/classes', 'POST', { ...classBody, name }, adminCookie)
    assert.equal(response.status, 201)
    return (await response.json()).id
  }
  const alphaClass = await makeClass('Synthetic assigned', alphaCookie)
  await makeClass('Synthetic unassigned', alphaCookie)
  const betaClass = await makeClass('Synthetic beta', betaCookie)
  const studentBody = {
    fullName: 'Synthetic Student', birthDate: '2015-01-01', cpf: '', sex: '', address: 'Synthetic address',
    guardianContact: 'Synthetic contact', shift: 'MANHA', classId: betaClass,
    birthCertificate: true, addressProof: false, guardianIdentity: true,
    guardianName: 'Synthetic Guardian', guardianEmail: `guardian-${suffix}@example.test`,
    guardianValidated: true, studentPassword: 'synthetic-student-password',
    guardianPassword: 'synthetic-guardian-password',
  }
  assert.equal((await request('/school/students', 'POST', studentBody, alphaCookie)).status, 400)
  const createdStudent = await request('/school/students', 'POST', { ...studentBody, classId: '' }, alphaCookie)
  assert.equal(createdStudent.status, 201)
  const { id: studentId, registrationNumber } = await createdStudent.json()
  const studentLogin = (schoolIdentifier, secret) => request('/student/auth/login', 'POST', {
    schoolIdentifier, username: registrationNumber, password: secret,
  })
  const guardianLogin = (schoolIdentifier, secret) => request('/guardian/auth/login', 'POST', {
    schoolIdentifier, username: studentBody.guardianEmail, password: secret,
  })
  assert.equal((await studentLogin(`beta-${suffix}`, studentBody.studentPassword)).status, 401)
  assert.equal((await guardianLogin(`beta-${suffix}`, studentBody.guardianPassword)).status, 401)
  assert.equal((await guardianLogin(`alpha-${suffix}`, studentBody.studentPassword)).status, 401)
  const studentSession = await studentLogin(`alpha-${suffix}`, studentBody.studentPassword)
  const guardianSession = await guardianLogin(`alpha-${suffix}`, studentBody.guardianPassword)
  assert.equal(studentSession.status, 204)
  assert.equal(guardianSession.status, 204)
  let studentCookie = cookie(studentSession)
  let guardianCookie = cookie(guardianSession)
  assert.equal((await request('/school/students', 'GET', undefined, studentCookie)).status, 401)
  assert.equal((await request('/school/students', 'GET', undefined, guardianCookie)).status, 401)
  assert.equal((await request('/student/auth/change-password', 'POST', { password: permanentPassword }, studentCookie)).status, 204)
  const studentLoginPermanent = await studentLogin(`alpha-${suffix}`, permanentPassword)
  assert.equal(studentLoginPermanent.status, 204)
  studentCookie = cookie(studentLoginPermanent)
  const guardianChange = await request('/guardian/auth/change-password', 'POST', { password: permanentPassword }, guardianCookie)
  assert.equal(guardianChange.status, 204)
  guardianCookie = cookie(guardianChange)
  assert.deepEqual(await dashboard(alphaCookie), { students: 1, teachers: 0, classes: 2 })
  assert.deepEqual(await dashboard(betaCookie), { students: 0, teachers: 0, classes: 1 })
  assert.equal((await (await request('/school/students', 'GET', undefined, betaCookie)).json()).students.length, 0)
  assert.equal((await request(`/school/students/${studentId}`, 'PUT', { ...studentBody, classId: alphaClass }, betaCookie)).status, 404)
  assert.equal((await request(`/school/students/${studentId}`, 'PUT', { ...studentBody, classId: alphaClass }, alphaCookie)).status, 200)
  const listedStudent = (await (await request('/school/students', 'GET', undefined, alphaCookie)).json()).students[0]
  assert.equal(listedStudent.guardians.length, 1)
  const resetPathStudent = `/school/students/${studentId}/temporary-password`
  assert.equal((await request(resetPathStudent, 'POST', { role: 'STUDENT', password }, betaCookie)).status, 404)
  assert.equal((await request(resetPathStudent, 'POST', { role: 'STUDENT', password }, alphaCookie)).status, 204)
  assert.equal((await request('/student/auth/session', 'GET', undefined, studentCookie)).status, 401)
  assert.equal((await studentLogin(`alpha-${suffix}`, password)).status, 204)
  assert.equal((await request(resetPathStudent, 'POST', { role: 'GUARDIAN', membershipId: listedStudent.guardians[0].membershipId, password }, betaCookie)).status, 404)
  assert.equal((await request(resetPathStudent, 'POST', { role: 'GUARDIAN', membershipId: listedStudent.guardians[0].membershipId, password }, alphaCookie)).status, 204)
  assert.equal((await request('/guardian/auth/session', 'GET', undefined, guardianCookie)).status, 401)
  assert.equal((await guardianLogin(`alpha-${suffix}`, password)).status, 204)
  assert.equal(listedStudent.enrollments[0].classEnrollments[0].class.id, alphaClass)
  assert.equal(listedStudent.birthCertificate, true)
  assert.equal((await request(`/school/students/${studentId}`, 'PUT', { ...studentBody, classId: betaClass }, alphaCookie)).status, 409)
  const erasurePath = `/school/students/${studentId}/erasure-requests`
  const departurePath = `/school/students/${studentId}/departure`
  assert.equal((await request(erasurePath, 'POST', {}, betaCookie)).status, 404)
  assert.equal((await request(erasurePath, 'POST', {}, alphaCookie)).status, 201)
  assert.equal((await request(erasurePath, 'POST', {}, alphaCookie)).status, 409)
  assert.equal((await request(departurePath, 'POST', { date: '2999-01-01', reason: 'TRANSFERRED' }, alphaCookie)).status, 400)
  const departure = { date: new Date().toISOString().slice(0, 10), reason: 'TRANSFERRED' }
  assert.equal((await request(departurePath, 'POST', departure, betaCookie)).status, 404)
  assert.equal((await request(departurePath, 'POST', departure, alphaCookie)).status, 204)
  assert.equal((await studentLogin(`alpha-${suffix}`, password)).status, 401)
  assert.equal((await request(departurePath, 'POST', departure, alphaCookie)).status, 409)
  const departedStudent = (await (await request('/school/students', 'GET', undefined, alphaCookie)).json()).students[0]
  assert.equal(departedStudent.status, 'INACTIVE')
  assert.equal(departedStudent.departureDate.slice(0, 10), departure.date)
  assert.equal(departedStudent.erasureRequests.length, 1)
  assert.equal(departedStudent.enrollments[0].classEnrollments.length, 0)
  const teacherBody = {
    name: 'Synthetic Teacher', email: `${usernames[3]}@example.test`, contact: '123456789',
    subject: 'Synthetic subject', username: usernames[3], password, classIds: [betaClass],
  }
  assert.equal((await request('/school/teachers', 'POST', teacherBody, alphaCookie)).status, 400)
  const teacherResponse = await request('/school/teachers', 'POST', { ...teacherBody, classIds: [alphaClass] }, alphaCookie)
  assert.equal(teacherResponse.status, 201)
  const teacherId = (await teacherResponse.json()).id
  assert.deepEqual(await dashboard(alphaCookie), { students: 1, teachers: 1, classes: 2 })
  assert.deepEqual(await dashboard(betaCookie), { students: 0, teachers: 0, classes: 1 })
  const secondStudent = { ...studentBody, fullName: 'Synthetic sibling', classId: '', existingGuardian: true }
  assert.equal((await request('/school/students', 'POST', secondStudent, betaCookie)).status, 409)
  assert.equal((await request('/school/students', 'POST', secondStudent, alphaCookie)).status, 201)
  assert.equal((await guardianLogin(`alpha-${suffix}`, password)).status, 204)
  const betaTeachers = await request('/school/teachers', 'GET', undefined, betaCookie)
  assert.equal(betaTeachers.status, 200)
  assert.equal((await betaTeachers.json()).teachers.some((item) => item.id === teacherId), false)
  const runtime = getDatabase()
  const visibleGuardians = (schoolId) => runtime.$transaction(async (transaction) => {
    if (schoolId) await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
    return transaction.studentGuardian.findMany({ where: { studentId } })
  })
  assert.equal((await visibleGuardians()).length, 0)
  assert.equal((await visibleGuardians(schoolIds[0])).length, 1)
  assert.equal((await visibleGuardians(schoolIds[1])).length, 0)
  const visibleStudents = (schoolId) => runtime.$transaction(async (transaction) => {
    if (schoolId) await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
    return transaction.student.findMany({ where: { id: studentId } })
  })
  assert.equal((await visibleStudents()).length, 0)
  assert.equal((await visibleStudents(schoolIds[0])).length, 1)
  assert.equal((await visibleStudents(schoolIds[1])).length, 0)
  await assert.rejects(runtime.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolIds[0]}, true)`
    await transaction.$executeRaw`
      INSERT INTO "students" ("id", "school_id", "registration_number", "full_name", "birth_date", "updated_at")
      VALUES (${randomUUID()}::uuid, ${schoolIds[1]}::uuid, 'synthetic', 'Synthetic', '2015-01-01', now())
    `
  }), (error) => error.meta?.driverAdapterError?.cause?.originalCode === '42501')
  const visibleSubjects = (schoolId) => runtime.$transaction(async (transaction) => {
    if (schoolId) await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolId}, true)`
    return transaction.subject.findMany({ where: { schoolId: { in: schoolIds } } })
  })
  assert.equal((await visibleSubjects()).length, 0)
  const alphaSubjects = await visibleSubjects(schoolIds[0])
  assert.equal(alphaSubjects.length, 1)
  assert.ok(alphaSubjects.every((item) => item.schoolId === schoolIds[0]))
  assert.equal((await visibleSubjects(schoolIds[1])).length, 0)
  await assert.rejects(runtime.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT set_config('app.school_id', ${schoolIds[0]}, true)`
    await transaction.$executeRaw`
      INSERT INTO "subjects" ("id", "school_id", "name")
      VALUES (${randomUUID()}::uuid, ${schoolIds[1]}::uuid, 'Synthetic cross-school')
    `
  }), (error) => error.meta?.driverAdapterError?.cause?.originalCode === '42501')
  const teacherLogin = (schoolIdentifier, secret) => request('/teacher/auth/login', 'POST', {
    schoolIdentifier, username: usernames[3], password: secret,
  })
  assert.equal((await teacherLogin(`beta-${suffix}`, password)).status, 401)
  const teacherSession = await teacherLogin(`alpha-${suffix}`, password)
  assert.equal(teacherSession.status, 204)
  let teacherCookie = cookie(teacherSession)
  assert.equal((await request('/teacher/classes', 'GET', undefined, teacherCookie)).status, 403)
  const teacherChange = await request('/teacher/auth/change-password', 'POST', { password: permanentPassword }, teacherCookie)
  assert.equal(teacherChange.status, 204)
  teacherCookie = cookie(teacherChange)
  const teacherClasses = await request('/teacher/classes', 'GET', undefined, teacherCookie)
  assert.equal(teacherClasses.status, 200)
  const assignedClasses = (await teacherClasses.json()).assignments
  assert.equal(assignedClasses.length, 1)
  assert.equal(assignedClasses[0].class.name, 'Synthetic assigned')
  assert.equal((await request(`/school/teachers/${teacherId}/temporary-password`, 'POST', { password }, betaCookie)).status, 404)
  assert.equal((await request(`/school/teachers/${teacherId}/temporary-password`, 'POST', { password }, alphaCookie)).status, 204)
  assert.equal((await request('/teacher/classes', 'GET', undefined, teacherCookie)).status, 401)
  assert.equal((await teacherLogin(`alpha-${suffix}`, permanentPassword)).status, 401)
  assert.equal((await teacherLogin(`alpha-${suffix}`, password)).status, 204)
  const resetPath = `/admin/schools/${schoolIds[0]}/administrators/${userIds[1]}/temporary-password`
  assert.equal((await request(resetPath, 'POST', { password }, betaCookie)).status, 401)
  assert.equal((await request(`/admin/schools/${schoolIds[1]}/administrators/${userIds[1]}/temporary-password`, 'POST', { password }, adminCookie)).status, 404)
  const forgedToken = randomBytes(32).toString('hex')
  const betaMembership = await db.membership.findFirstOrThrow({ where: { schoolId: schoolIds[1], userId: userIds[2] } })
  await db.session.create({
    data: { userId: userIds[1], membershipId: betaMembership.id, tokenHash: createHash('sha256').update(forgedToken).digest('hex'), expiresAt: new Date(Date.now() + 60000) },
  })
  assert.equal((await request('/school/auth/session', 'GET', undefined, `__Host-nexvg_session=${forgedToken}`)).status, 401)
  assert.equal((await request(resetPath, 'POST', { password }, adminCookie)).status, 204)
  assert.equal((await request('/school/auth/session', 'GET', undefined, alphaCookie)).status, 401)
  assert.equal((await login('/school/auth/login', usernames[1], permanentPassword)).status, 401)
  await db.user.update({ where: { id: userIds[1] }, data: { temporaryPasswordExpiresAt: new Date(0) } })
  assert.equal((await login('/school/auth/login', usernames[1], password)).status, 401)
  assert.equal((await request(resetPath, 'POST', { password }, adminCookie)).status, 204)
  const renewedLogin = await login('/school/auth/login', usernames[1], password)
  assert.equal(renewedLogin.status, 204)
  const renewedCookie = cookie(renewedLogin)
  await db.user.update({ where: { id: userIds[1] }, data: { temporaryPasswordExpiresAt: new Date(0) } })
  assert.equal((await request('/school/auth/session', 'GET', undefined, renewedCookie)).status, 401)
  assert.equal((await request('/school/auth/change-password', 'POST', { password: permanentPassword }, renewedCookie)).status, 401)
  await db.school.update({ where: { id: schoolIds[1] }, data: { status: 'SUSPENDED' } })
  assert.equal((await request('/school/auth/session', 'GET', undefined, betaCookie)).status, 401)
  assert.equal((await login('/school/auth/login', usernames[2], password)).status, 401)
  console.log('Integração escolar e isolamento entre duas escolas aprovados.')
} finally {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  const createdUsers = await db.user.findMany({ where: { username: { in: usernames } }, select: { id: true } })
  const createdSchools = await db.school.findMany({ where: { slug: { in: [`alpha-${suffix}`, `beta-${suffix}`] } }, select: { id: true } })
  for (const user of createdUsers) if (!userIds.includes(user.id)) userIds.push(user.id)
  for (const school of createdSchools) if (!schoolIds.includes(school.id)) schoolIds.push(school.id)
  if (schoolIds.length) {
    const schoolUsers = await db.membership.findMany({ where: { schoolId: { in: schoolIds } }, select: { userId: true } })
    for (const user of schoolUsers) if (!userIds.includes(user.userId)) userIds.push(user.userId)
    await db.auditLog.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.studentGuardian.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.studentErasureRequest.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.classEnrollment.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.enrollment.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.student.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.teachingAssignment.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.teacher.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.schoolClass.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.subject.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.gradeLevel.deleteMany({ where: { schoolId: { in: schoolIds } } })
    await db.academicYear.deleteMany({ where: { schoolId: { in: schoolIds } } })
  }
  if (userIds.length) {
    await db.session.deleteMany({ where: { userId: { in: userIds } } })
    await db.userGlobalRole.deleteMany({ where: { userId: { in: userIds } } })
    await db.membershipRole.deleteMany({ where: { membership: { userId: { in: userIds } } } })
    await db.membership.deleteMany({ where: { userId: { in: userIds } } })
    await db.user.deleteMany({ where: { id: { in: userIds } } })
  }
  if (schoolIds.length) await db.school.deleteMany({ where: { id: { in: schoolIds } } })
  if (rlsRoleCreated) {
    await db.$executeRawUnsafe(`REVOKE SELECT, INSERT ON public.audit_logs FROM "${rlsRole}"`)
    await db.$executeRawUnsafe(`REVOKE USAGE ON SCHEMA public FROM "${rlsRole}"`)
    await db.$executeRawUnsafe(`DROP ROLE "${rlsRole}"`)
  }
  const accountKeys = usernames.map((value) => `account:${createHash('sha256').update(value).digest('hex')}`)
  await db.loginAttempt.deleteMany({ where: { key: { in: accountKeys } } })
  await db.$disconnect()
  if (process.env.TEST_ADMIN_DATABASE_URL) await getDatabase().$disconnect()
}
