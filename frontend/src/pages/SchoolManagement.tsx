import { useEffect, useState } from 'react'

interface School {
  id: string
  name: string
  slug: string
  email: string | null
  status: string
  memberships: { user: { id: string; name: string; username: string | null } }[]
}

function isSchoolList(value: unknown): value is { schools: School[] } {
  if (typeof value !== 'object' || value === null || !('schools' in value) || !Array.isArray(value.schools)) return false
  return value.schools.every((school: unknown) =>
    typeof school === 'object' && school !== null &&
    'id' in school && typeof school.id === 'string' &&
    'name' in school && typeof school.name === 'string' &&
    'slug' in school && typeof school.slug === 'string' &&
    'email' in school && (typeof school.email === 'string' || school.email === null) &&
    'status' in school && typeof school.status === 'string' &&
    'memberships' in school && Array.isArray(school.memberships) &&
    school.memberships.every((membership: unknown) => {
      if (typeof membership !== 'object' || membership === null || !('user' in membership)) return false
      const user = membership.user
      return typeof user === 'object' && user !== null &&
        'id' in user && typeof user.id === 'string' && 'name' in user && typeof user.name === 'string' &&
        'username' in user && (typeof user.username === 'string' || user.username === null)
    }))
}

async function loadSchools(): Promise<School[]> {
  const response = await fetch('/api/v1/admin/schools', { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) throw new Error('Não foi possível carregar as escolas. Verifique sua sessão.')
  const data: unknown = await response.json()
  if (!isSchoolList(data)) throw new Error('Resposta inválida ao carregar escolas.')
  return data.schools
}

export function SchoolManagement({ showForm, closeForm }: { showForm: boolean; closeForm: () => void }) {
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [resetTarget, setResetTarget] = useState<{ schoolId: string; userId: string; name: string } | null>(null)
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [resetConfirmation, setResetConfirmation] = useState('')

  useEffect(() => {
    let active = true
    loadSchools()
      .then((result) => { if (active) setSchools(result) })
      .catch(() => { if (active) setError('Não foi possível carregar as escolas. Verifique sua sessão e tente novamente.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function createSchool(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form).entries())
    const passwordInput = form.elements.namedItem('password')
    const confirmationInput = form.elements.namedItem('passwordConfirmation')
    if (fields.password !== fields.passwordConfirmation) {
      setError('As senhas provisórias não coincidem.')
      return
    }
    delete fields.passwordConfirmation
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/v1/admin/schools', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      if (response.status === 409) throw new Error('Código, login ou e-mail do administrador já está em uso.')
      if (response.status === 400) throw new Error('Confira os campos informados.')
      if (!response.ok) throw new Error('Não foi possível cadastrar a escola. Verifique sua sessão e tente novamente.')
      form.reset()
      closeForm()
      setNotice('Escola cadastrada. Entregue a senha provisória por um canal seguro; ela é válida por 48 horas.')
      try {
        setSchools(await loadSchools())
      } catch {
        setError('A escola foi cadastrada, mas não foi possível atualizar a lista. Recarregue a página.')
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível cadastrar a escola.')
    } finally {
      if (passwordInput instanceof HTMLInputElement) passwordInput.value = ''
      if (confirmationInput instanceof HTMLInputElement) confirmationInput.value = ''
      setBusy(false)
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resetTarget) return
    if (temporaryPassword !== resetConfirmation) {
      setError('As senhas provisórias não coincidem.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`/api/v1/admin/schools/${encodeURIComponent(resetTarget.schoolId)}/administrators/${encodeURIComponent(resetTarget.userId)}/temporary-password`, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: temporaryPassword }),
      })
      if (!response.ok) throw new Error('Não foi possível emitir a senha provisória. Verifique os dados e sua sessão.')
      setResetTarget(null)
      setNotice('Nova senha provisória criada. Entregue-a por um canal seguro; ela é válida por 48 horas.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível emitir a senha provisória.')
    } finally {
      setTemporaryPassword('')
      setResetConfirmation('')
      setBusy(false)
    }
  }

  return (
    <>
      {showForm && (
        <form id="nova-escola" className="admin-card admin-school-form" onSubmit={createSchool}>
          <p className="admin-eyebrow">INSTITUIÇÕES</p>
          <h2>Nova escola</h2>
          <p className="admin-muted">A senha provisória é válida por 48 horas e deverá ser trocada no primeiro acesso.</p>
          <div className="admin-form-grid">
            <label>Nome da escola<input name="name" required maxLength={200} /></label>
            <label>Código da escola<input name="slug" required maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" autoCapitalize="none" spellCheck={false} placeholder="Ex.: colegio-alfa" /></label>
            <label>E-mail da escola<input name="email" required type="email" maxLength={254} /></label>
            <label>Nome do administrador<input name="adminName" required maxLength={200} /></label>
            <label>E-mail do administrador<input name="adminEmail" required type="email" maxLength={254} /></label>
            <label>Login do administrador<input name="username" required minLength={3} maxLength={64} pattern="([A-Za-z0-9._]|-)+" autoCapitalize="none" spellCheck={false} autoComplete="off" /></label>
            <label>Senha provisória<input name="password" required type="password" minLength={8} maxLength={256} autoComplete="new-password" /></label>
            <label>Confirme a senha provisória<input name="passwordConfirmation" required type="password" minLength={8} maxLength={256} autoComplete="new-password" /></label>
          </div>
          <div className="admin-form-footer">
            <p>Envie a senha à escola por um canal seguro. Ela não será exibida novamente.</p>
            <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Salvar escola'}</button>
          </div>
        </form>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      <section className="admin-card admin-schools" id="escolas">
        <div className="admin-section-heading"><div><p className="admin-eyebrow">SUAS INSTITUIÇÕES</p><h2>Escolas</h2></div></div>
        {loading ? <div className="admin-empty" role="status">Carregando escolas...</div> : schools.length === 0
          ? <div className="admin-empty"><h3>Nenhuma escola cadastrada</h3></div>
          : <div className="admin-school-list">
              {schools.map((school) => (
                <article key={school.id} className="admin-school-entry">
                  <div><strong>{school.name}</strong><p>Código: {school.slug} · {school.status === 'ACTIVE' ? 'Ativa' : school.status}</p></div>
                  {school.memberships.map(({ user }) => (
                    <div key={user.id}>
                      <p>Administrador: {user.name} ({user.username})</p>
                      <button type="button" className="admin-secondary-button" onClick={() => { setTemporaryPassword(''); setResetConfirmation(''); setResetTarget({ schoolId: school.id, userId: user.id, name: user.name }); setNotice(''); setError('') }}>
                        Emitir nova senha provisória
                      </button>
                    </div>
                  ))}
                </article>
              ))}
            </div>}
      </section>
      {resetTarget && (
        <form className="admin-card admin-school-form" onSubmit={resetPassword}>
          <h2>Nova senha provisória</h2>
          <p className="admin-muted">Para {resetTarget.name}. As sessões existentes serão encerradas.</p>
          <div className="admin-form-grid">
            <label>Senha provisória<input required type="password" minLength={8} maxLength={256} autoComplete="new-password" value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)} /></label>
            <label>Confirme a senha provisória<input required type="password" minLength={8} maxLength={256} autoComplete="new-password" value={resetConfirmation} onChange={(event) => setResetConfirmation(event.target.value)} /></label>
          </div>
          <div className="admin-form-footer">
            <button type="button" className="admin-secondary-button" onClick={() => { setResetTarget(null); setTemporaryPassword(''); setResetConfirmation('') }} disabled={busy}>Cancelar</button>
            <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Confirmar nova senha'}</button>
          </div>
        </form>
      )}
    </>
  )
}
