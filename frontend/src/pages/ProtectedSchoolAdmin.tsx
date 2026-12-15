import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PortalPreview } from './PortalPreview'
import './NexAdminPreview.css'

type Status =
  | { kind: 'loading' }
  | { kind: 'unauthorized' }
  | { kind: 'error' }
  | { kind: 'change' }
  | { kind: 'allowed'; schoolName: string }

export function ProtectedSchoolAdmin({ teacher = false, student = false, guardian = false }: { teacher?: boolean; student?: boolean; guardian?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' })
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sessionVersion, setSessionVersion] = useState(0)
  const navigate = useNavigate()
  const authPath = student ? '/api/v1/student/auth' : guardian ? '/api/v1/guardian/auth' : teacher ? '/api/v1/teacher/auth' : '/api/v1/school/auth'
  const loginPath = student ? '/login/alunos' : guardian ? '/login/responsavel' : teacher ? '/login/professor' : '/login/admin'

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${authPath}/session`, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) return setStatus({ kind: 'unauthorized' })
        if (!response.ok) return setStatus({ kind: 'error' })
        const data: unknown = await response.json()
        if (typeof data !== 'object' || data === null || !('authenticated' in data) || data.authenticated !== true ||
            !('changeRequired' in data) || typeof data.changeRequired !== 'boolean') return setStatus({ kind: 'error' })
        if (data.changeRequired) return setStatus({ kind: 'change' })
        if (!('school' in data) || typeof data.school !== 'object' || data.school === null ||
            !('name' in data.school) || typeof data.school.name !== 'string') return setStatus({ kind: 'error' })
        setStatus({ kind: 'allowed', schoolName: data.school.name })
      })
      .catch(() => { if (!controller.signal.aborted) setStatus({ kind: 'error' }) })
    return () => controller.abort()
  }, [authPath, sessionVersion])

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (password !== confirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setBusy(true)
    try {
      const response = await fetch(`${authPath}/change-password`, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (response.status === 401) return setStatus({ kind: 'unauthorized' })
      if (response.status === 400) throw new Error('Use uma senha válida e diferente da provisória.')
      if (!response.ok) throw new Error('Não foi possível alterar a senha. Tente novamente.')
      setStatus({ kind: 'loading' })
      setSessionVersion((version) => version + 1)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível alterar a senha.')
    } finally {
      setPassword('')
      setConfirmation('')
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`${authPath}/logout`, { method: 'POST', credentials: 'same-origin' })
      if (response.status !== 204) throw new Error('Não foi possível sair. Tente novamente.')
      navigate(loginPath, { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível sair.')
    } finally {
      setBusy(false)
    }
  }

  if (status.kind === 'unauthorized') return <Navigate to={loginPath} replace />
  if (status.kind === 'loading') return <main role="status">Verificando acesso...</main>
  if (status.kind === 'error') return <main role="alert">Não foi possível verificar a sessão. Tente novamente.</main>
  if (status.kind === 'allowed') {
    return <PortalPreview profile={student ? 'alunos' : guardian ? 'responsavel' : teacher ? 'professor' : 'admin'} schoolName={status.schoolName} onLogout={logout} busy={busy} error={error} />
  }
  return (
    <main className="admin-content">
        <form className="admin-card admin-school-form" onSubmit={changePassword}>
          <h1>Crie sua senha</h1>
          <p>Para concluir o primeiro acesso, escolha uma senha diferente da provisória.</p>
          <div className="admin-form-grid">
            <label>Nova senha<input required type="password" minLength={8} maxLength={256} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <label>Confirme a nova senha<input required type="password" minLength={8} maxLength={256} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
          </div>
          <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Salvar nova senha'}</button>
        </form>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
