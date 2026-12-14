import { useCallback, useEffect, useState } from 'react'

type SchoolClass = { id: string; name: string; gradeLevel: { name: string }; academicYear: { name: string } }
type Teacher = { id: string; subject: { name: string }; membership: { user: { name: string } } }

function hasName(value: unknown): value is { name: string } {
  return typeof value === 'object' && value !== null && 'name' in value && typeof value.name === 'string'
}

function isClass(value: unknown): value is SchoolClass {
  return hasName(value) && 'id' in value && typeof value.id === 'string' &&
    'gradeLevel' in value && hasName(value.gradeLevel) && 'academicYear' in value && hasName(value.academicYear)
}

function isTeacher(value: unknown): value is Teacher {
  if (typeof value !== 'object' || value === null || !('id' in value) || typeof value.id !== 'string' ||
      !('subject' in value) || !hasName(value.subject) || !('membership' in value) ||
      typeof value.membership !== 'object' || value.membership === null || !('user' in value.membership)) return false
  return hasName(value.membership.user)
}

async function load(path: string): Promise<unknown> {
  const response = await fetch(path, { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) throw new Error('Não foi possível carregar os dados. Verifique sua sessão.')
  return response.json()
}

export function SchoolStaffManagement({ section }: { section: 'turmas' | 'equipe' }) {
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [resetTeacher, setResetTeacher] = useState<Teacher | null>(null)

  const refresh = useCallback(async () => {
    const classData = await load('/api/v1/school/classes')
    if (typeof classData !== 'object' || classData === null || !('classes' in classData) ||
        !Array.isArray(classData.classes) || !classData.classes.every(isClass)) throw new Error('Resposta inválida ao carregar turmas.')
    if (section === 'equipe') {
      const teacherData = await load('/api/v1/school/teachers')
      if (typeof teacherData !== 'object' || teacherData === null || !('teachers' in teacherData) ||
          !Array.isArray(teacherData.teachers) || !teacherData.teachers.every(isTeacher)) throw new Error('Resposta inválida ao carregar professores.')
      return { classes: classData.classes, teachers: teacherData.teachers }
    }
    return { classes: classData.classes, teachers: [] }
  }, [section])

  useEffect(() => {
    let active = true
    refresh().then((data) => {
      if (active) {
        setClasses(data.classes)
        setTeachers(data.teachers)
      }
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Erro ao carregar dados.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [refresh])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const body = section === 'turmas'
      ? { name: fields.get('name'), grade: fields.get('grade'), year: fields.get('year'), startDate: fields.get('startDate'), endDate: fields.get('endDate') }
      : { name: fields.get('name'), email: fields.get('email'), contact: fields.get('contact'), subject: fields.get('subject'), username: fields.get('username'), password: fields.get('password'), classIds: fields.getAll('classIds') }
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const response = await fetch(`/api/v1/school/${section === 'turmas' ? 'classes' : 'teachers'}`, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      if (!response.ok) {
        const data: unknown = await response.json()
        throw new Error(typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
          ? data.error : 'Não foi possível salvar. Tente novamente.')
      }
      form.reset()
      setShowForm(false)
      setNotice(section === 'turmas' ? 'Turma cadastrada.' : 'Professor cadastrado. Entregue a senha provisória por um canal seguro.')
      try {
        const data = await refresh()
        setClasses(data.classes)
        setTeachers(data.teachers)
      } catch {
        setError('Cadastro concluído, mas não foi possível atualizar a lista. Recarregue a página.')
      }
    } catch (failure: unknown) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível salvar.')
    } finally {
      setBusy(false)
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resetTeacher) return
    const form = event.currentTarget
    const fields = new FormData(form)
    if (fields.get('password') !== fields.get('confirmation')) {
      setError('As senhas provisórias não coincidem.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`/api/v1/school/teachers/${encodeURIComponent(resetTeacher.id)}/temporary-password`, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: fields.get('password') }),
      })
      if (!response.ok) throw new Error('Não foi possível emitir a senha provisória. Verifique a sessão e o vínculo do professor.')
      form.reset()
      setResetTeacher(null)
      setNotice('Nova senha provisória criada. Entregue-a por um canal seguro; ela é válida por 48 horas.')
    } catch (failure: unknown) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível emitir a senha provisória.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin-card admin-school-form">
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {loading ? <p role="status">Carregando...</p> : (
        <>
          <button type="button" className="admin-primary-button" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancelar' : section === 'turmas' ? 'Cadastrar turma' : 'Cadastrar professor'}
          </button>
          {showForm && (
            <form onSubmit={submit}>
              <div className="admin-form-grid">
                <label>{section === 'turmas' ? 'Nome da turma' : 'Nome completo'}<input name="name" required maxLength={section === 'turmas' ? 120 : 200} /></label>
                {section === 'turmas' ? (
                  <>
                    <label>Série ou etapa<input name="grade" required maxLength={120} /></label>
                    <label>Ano letivo<input name="year" required maxLength={120} placeholder="Ex.: 2027" /></label>
                    <label>Início do ano letivo<input type="date" name="startDate" required /></label>
                    <label>Fim do ano letivo<input type="date" name="endDate" required /></label>
                  </>
                ) : (
                  <>
                    <label>E-mail<input type="email" name="email" required maxLength={254} /></label>
                    <label>Contato<input type="tel" name="contact" required maxLength={50} /></label>
                    <label>Matéria<input name="subject" required maxLength={120} /></label>
                    <label>Login<input name="username" required minLength={3} maxLength={64} pattern="[A-Za-z0-9._\-]{3,64}" autoComplete="off" /></label>
                    <label>Senha provisória<input name="password" type="password" required minLength={8} maxLength={256} autoComplete="new-password" /></label>
                    <fieldset>
                      <legend>Turmas</legend>
                      {classes.length === 0 ? <p>Cadastre uma turma para poder vinculá-la.</p> : classes.map((item) => (
                        <label key={item.id}><input type="checkbox" name="classIds" value={item.id} /> {item.name} — {item.academicYear.name}</label>
                      ))}
                    </fieldset>
                  </>
                )}
              </div>
              <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Salvar'}</button>
            </form>
          )}
          {section === 'turmas'
            ? classes.length ? <ul>{classes.map((item) => <li key={item.id}>{item.name} — {item.gradeLevel.name} — {item.academicYear.name}</li>)}</ul> : <p>Nenhuma turma cadastrada.</p>
            : teachers.length ? <ul>{teachers.map((item) => <li key={item.id}>
              {item.membership.user.name} — {item.subject.name}{' '}
              <button type="button" className="admin-secondary-button" onClick={() => { setResetTeacher(item); setError(''); setNotice('') }}>Emitir nova senha provisória</button>
            </li>)}</ul> : <p>Nenhum professor cadastrado.</p>}
          {resetTeacher && <form onSubmit={resetPassword}>
            <h2>Nova senha provisória</h2>
            <p>Para {resetTeacher.membership.user.name}. As sessões existentes serão encerradas.</p>
            <div className="admin-form-grid">
              <label>Senha provisória<input name="password" type="password" required minLength={8} maxLength={256} autoComplete="new-password" /></label>
              <label>Confirme a senha<input name="confirmation" type="password" required minLength={8} maxLength={256} autoComplete="new-password" /></label>
            </div>
            <button type="button" className="admin-secondary-button" onClick={() => setResetTeacher(null)} disabled={busy}>Cancelar</button>{' '}
            <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Confirmar nova senha'}</button>
          </form>}
        </>
      )}
    </section>
  )
}
