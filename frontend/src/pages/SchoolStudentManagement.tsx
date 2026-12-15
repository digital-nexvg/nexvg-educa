import { useCallback, useEffect, useState } from 'react'
import { isClass, load } from './school-data'
import type { SchoolClass } from './school-data'

type Student = {
  id: string; registrationNumber: string; fullName: string; birthDate: string
  cpf: string | null; sex: string | null; address: string | null; guardianContact: string | null; shift: string | null
  birthCertificate: boolean; addressProof: boolean; guardianIdentity: boolean
  status: string; departureDate: string | null; erasureRequests: { createdAt: string }[]
  enrollments: { classEnrollments: { class: SchoolClass }[] }[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStudent(obj: unknown): obj is Student {
  if (!isRecord(obj)) return false
  const nullable = (v: unknown) => v === null || typeof v === 'string'
  return typeof obj.id === 'string' && typeof obj.registrationNumber === 'string' &&
    typeof obj.fullName === 'string' && typeof obj.birthDate === 'string' &&
    nullable(obj.cpf) && nullable(obj.sex) && nullable(obj.address) && nullable(obj.guardianContact) && nullable(obj.shift) &&
    typeof obj.birthCertificate === 'boolean' && typeof obj.addressProof === 'boolean' && typeof obj.guardianIdentity === 'boolean' &&
    typeof obj.status === 'string' && nullable(obj.departureDate) &&
    Array.isArray(obj.erasureRequests) && obj.erasureRequests.every((entry: unknown) =>
      isRecord(entry) && typeof entry.createdAt === 'string') &&
    Array.isArray(obj.enrollments) && obj.enrollments.every((enrollment: unknown) =>
      typeof enrollment === 'object' && enrollment !== null && 'classEnrollments' in enrollment &&
      Array.isArray(enrollment.classEnrollments) && enrollment.classEnrollments.every((entry: unknown) =>
        typeof entry === 'object' && entry !== null && 'class' in entry && isClass(entry.class)))
}

export function SchoolStudentManagement() {
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<Student | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [action, setAction] = useState<{ student: Student; type: 'departure' | 'erasure' } | null>(null)

  const refresh = useCallback(async () => {
    const [studentData, classData] = await Promise.all([load('/api/v1/school/students'), load('/api/v1/school/classes')])
    if (typeof studentData !== 'object' || studentData === null || !('students' in studentData) ||
        !Array.isArray(studentData.students) || !studentData.students.every(isStudent) ||
        typeof classData !== 'object' || classData === null || !('classes' in classData) ||
        !Array.isArray(classData.classes) || !classData.classes.every(isClass)) throw new Error('Resposta inválida ao carregar os dados.')
    return { students: studentData.students, classes: classData.classes }
  }, [])

  useEffect(() => {
    let active = true
    refresh().then((data) => {
      if (active) { setStudents(data.students); setClasses(data.classes) }
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Erro ao carregar dados.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [refresh])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const classId = editing?.enrollments.flatMap((item) => item.classEnrollments)[0]?.class.id
    const body = {
      fullName: fields.get('fullName'), birthDate: fields.get('birthDate'), cpf: fields.get('cpf'),
      sex: fields.get('sex'), address: fields.get('address'), guardianContact: fields.get('guardianContact'),
      shift: fields.get('shift'), classId: classId ?? fields.get('classId'),
      birthCertificate: fields.has('birthCertificate'), addressProof: fields.has('addressProof'),
      guardianIdentity: fields.has('guardianIdentity'),
    }
    setError(''); setNotice(''); setBusy(true)
    try {
      const response = await fetch(`/api/v1/school/students${editing ? `/${encodeURIComponent(editing.id)}` : ''}`, {
        method: editing ? 'PUT' : 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      if (!response.ok) {
        const data: unknown = await response.json()
        throw new Error(typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
          ? data.error : 'Não foi possível salvar o cadastro.')
      }
      setShowForm(false); setEditing(null); setNotice(editing ? 'Cadastro atualizado.' : 'Aluno cadastrado.')
      try {
        const data = await refresh()
        setStudents(data.students); setClasses(data.classes)
      } catch { setError('Cadastro salvo, mas não foi possível atualizar a lista. Recarregue a página.') }
    } catch (failure: unknown) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível salvar o cadastro.')
    } finally { setBusy(false) }
  }

  async function submitAction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!action) return
    const fields = new FormData(event.currentTarget)
    const path = action.type === 'departure' ? 'departure' : 'erasure-requests'
    const body = action.type === 'departure' ? { date: fields.get('date'), reason: fields.get('reason') } : {}
    setError(''); setNotice(''); setBusy(true)
    try {
      const response = await fetch(`/api/v1/school/students/${encodeURIComponent(action.student.id)}/${path}`, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      if (!response.ok) {
        const data: unknown = await response.json()
        throw new Error(typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
          ? data.error : 'Não foi possível registrar a operação.')
      }
      setAction(null)
      setNotice(action.type === 'departure' ? 'Saída registrada.' : 'Solicitação registrada para análise. Nenhum dado foi excluído.')
      try {
        const data = await refresh()
        setStudents(data.students); setClasses(data.classes)
      } catch { setError('Operação concluída, mas não foi possível atualizar a lista. Recarregue a página.') }
    } catch (failure: unknown) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível registrar a operação.')
    } finally { setBusy(false) }
  }

  const currentClass = editing?.enrollments.flatMap((item) => item.classEnrollments)[0]?.class
  return <section className="admin-card admin-school-form">
    <p role="status"><strong>Ambiente de testes:</strong> use apenas dados fictícios de alunos. A exclusão definitiva ainda não está disponível.</p>
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {loading ? <p role="status">Carregando...</p> : <>
      <button type="button" className="admin-primary-button" onClick={() => { setEditing(null); setShowForm(!showForm); setError(''); setNotice('') }}>
        {showForm ? 'Cancelar' : 'Cadastrar aluno'}
      </button>
      {showForm && <form onSubmit={submit} key={editing?.id ?? 'new'}>
        <h2>Identificação</h2>
        <div className="admin-form-grid">
          <label>Nome completo<input name="fullName" required maxLength={200} defaultValue={editing?.fullName} /></label>
          <label>Data de nascimento<input name="birthDate" type="date" required defaultValue={editing?.birthDate.slice(0, 10)} /></label>
          <label>CPF (opcional)<input name="cpf" maxLength={20} defaultValue={editing?.cpf ?? ''} /></label>
          <label>Sexo<select name="sex" defaultValue={editing?.sex ?? ''}><option value="">Não informado</option><option value="MASCULINO">Masculino</option><option value="FEMININO">Feminino</option><option value="OUTRO">Outro</option></select></label>
        </div>
        <h2>Endereço e contato</h2>
        <div className="admin-form-grid">
          <label>Endereço<input name="address" maxLength={500} defaultValue={editing?.address ?? ''} /></label>
          <label>Contato do responsável<input name="guardianContact" maxLength={200} defaultValue={editing?.guardianContact ?? ''} /></label>
        </div>
        <h2>Dados escolares</h2>
        <div className="admin-form-grid">
          <label>Turma<select name="classId" defaultValue={currentClass?.id ?? ''} disabled={!!currentClass}>
            <option value="">Sem turma</option>
            {classes.map((item) => <option key={item.id} value={item.id}>{item.name} — {item.gradeLevel.name} — {item.academicYear.name}</option>)}
          </select></label>
          <label>Turno<select name="shift" defaultValue={editing?.shift ?? ''}><option value="">Não informado</option><option value="MANHA">Manhã</option><option value="TARDE">Tarde</option><option value="NOITE">Noite</option><option value="INTEGRAL">Integral</option></select></label>
        </div>
        {currentClass && <p>A alteração de turma será disponibilizada em outra etapa.</p>}
        <fieldset><legend>Documentos entregues</legend>
          <label><input type="checkbox" name="birthCertificate" defaultChecked={editing?.birthCertificate} /> Certidão de nascimento</label><br />
          <label><input type="checkbox" name="addressProof" defaultChecked={editing?.addressProof} /> Comprovante de residência</label><br />
          <label><input type="checkbox" name="guardianIdentity" defaultChecked={editing?.guardianIdentity} /> Cópia da identidade do responsável</label>
        </fieldset>
        <p>Os documentos são apenas sinalizados; não há envio de arquivos.</p>
        <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Salvar'}</button>
      </form>}
      {students.length ? <ul>{students.map((student) => <li key={student.id}>
        {student.fullName} — matrícula {student.registrationNumber}
        {student.departureDate && ' — saída registrada'}
        {student.erasureRequests.length > 0 && ' — solicitação de exclusão pendente'}{' '}
        <button type="button" className="admin-secondary-button" onClick={() => { setAction(null); setEditing(student); setShowForm(true); setError(''); setNotice('') }}>Editar</button>{' '}
        {!student.departureDate && <button type="button" className="admin-secondary-button" onClick={() => { setShowForm(false); setAction({ student, type: 'departure' }); setError(''); setNotice('') }}>Registrar saída</button>}{' '}
        {student.erasureRequests.length === 0 && <button type="button" className="admin-secondary-button" onClick={() => { setShowForm(false); setAction({ student, type: 'erasure' }); setError(''); setNotice('') }}>Solicitar exclusão</button>}
      </li>)}</ul> : <p>Nenhum aluno cadastrado.</p>}
      {action && <form onSubmit={submitAction}>
        <h2>{action.type === 'departure' ? 'Registrar saída' : 'Solicitar exclusão'}</h2>
        <p>Aluno: {action.student.fullName}</p>
        {action.type === 'departure' ? <>
          <p>Esta ação encerrará a matrícula ativa e iniciará o prazo de guarda de 10 anos. O histórico será preservado.</p>
          <div className="admin-form-grid">
            <label>Data da saída<input type="date" name="date" required /></label>
            <label>Motivo da saída<select name="reason" required defaultValue=""><option value="">Selecione</option>
              <option value="TRANSFERRED">Transferência</option><option value="CANCELLED">Cancelamento</option>
              <option value="COMPLETED">Conclusão</option>
            </select></label>
          </div>
        </> : <p>O pedido será encaminhado para análise. O prazo de guarda será verificado pela NEXVG; nenhum dado será excluído agora.</p>}
        <button type="button" className="admin-secondary-button" disabled={busy} onClick={() => setAction(null)}>Cancelar</button>{' '}
        <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Registrando...' : 'Confirmar'}</button>
      </form>}
    </>}
  </section>
}
